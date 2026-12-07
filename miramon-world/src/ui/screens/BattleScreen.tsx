// Boss battle + party select (2026-12-07). Rules: core/rules/battle.ts (pure). Nothing is lost on defeat:
// the battle never writes to the save until the result (first-trial event / final victory) is confirmed.
import { useEffect, useMemo, useState } from 'react';
import { Btn, CloseBtn, MonImg, Panel, useGame } from '../components/common';
import { Icon } from '../components/Icon';
import { MONSTER_MAP } from '../../content/monsters';
import { closeOverlay, openScreen, toast } from '../../core/engine';
import { store } from '../../core/store';
import { sfx } from '../../core/audio';
import type { MonsterId } from '../../core/types';
import { hasKey, v4, type RegionId } from '../../core/v4';
import { REGION_NAME, finalVictory, firstTrialDone } from '../../core/region';
import {
  BATTLE, PARTY_MAX, GAUGE_MAX, SPECIALS, LINKS, actLabel, actPreview, autoActs, bossForStage, bossMove, resolveTurn,
  retryHint, startBattle, usableLinks, type Act, type BattleState,
} from '../../core/rules/battle';
import { storyScene } from '../../content/pack';

const ownedIds = (): MonsterId[] => {
  const s = store.get().save;
  return (Object.keys(s.monsters) as MonsterId[]).filter((id) => !s.monsters[id]?.borrowed);
};
const monName = (id: MonsterId) => {
  const m = store.get().save.monsters[id];
  return MONSTER_MAP[id].evolutions[(m?.form ?? 1) - 1]?.name ?? MONSTER_MAP[id].name;
};
const FX: Record<string, string> = { damage: 'slash', interrupt: 'lightning', heal: 'heal', shield: 'shield', link: 'miralink' };

export function PartyScreen() {
  const g = useGame();
  const stage = g.ui.overlayParams.stage as RegionId;
  const mode = (g.ui.overlayParams.mode as 'initial' | 'final') ?? 'final';
  const ids = ownedIds();
  const last = (g.save.v4?.party ?? []).filter((x) => ids.includes(x));
  const [sel, setSel] = useState<MonsterId[]>(last.length ? last : [g.save.partner, ...ids].filter((x, i, a): x is MonsterId => !!x && a.indexOf(x) === i).slice(0, PARTY_MAX));
  const boss = bossForStage(stage);
  const key = hasKey(g.save, stage);
  const toggle = (id: MonsterId) => {
    sfx('click');
    setSel((p) => (p.includes(id) ? p.filter((x) => x !== id) : p.length >= PARTY_MAX ? p : [...p, id]));
  };
  const links = LINKS.filter((l) => g.save.techs.includes(l.id) && l.monsters.every((m) => sel.includes(m as MonsterId)));
  const start = () => {
    if (!sel.length) return;
    store.setSave((s) => { v4(s).party = sel; });
    openScreen('battle', { stage, mode, party: sel });
  };
  return (
    <div className="screen" style={{ background: 'linear-gradient(180deg,#2a3f8f,#9fb7e8)' }} data-testid="party">
      <div className="sheet">
        <div className="sheet-head"><span className="panel-title"><Icon name="monster" size={30} />ボス戦のなかま（最大{PARTY_MAX}体）</span><div className="chip">{REGION_NAME[stage]}：{boss.name}</div></div>
        <CloseBtn onClick={closeOverlay} />
        <div className="sheet-body" style={{ flexDirection: 'column', gap: 10 }}>
          {mode === 'final' && !key && <div className="b5-key" data-testid="party-nokey"><Icon name="lock" size={34} />バリアを開く「作戦の鍵」がまだない。課題解決ボードで成功する作戦を立てよう。</div>}
          {mode === 'final' && key && <div className="b5-key" data-testid="party-key"><img src="assets/v4/icons/boss_key.webp" alt="" style={{ width: 48, height: 48 }} />作戦の鍵でバリアを開ける！ 予告を見て、守る・止める・回復するを選ぼう。</div>}
          <div className="party-grid">
            {ids.map((id) => {
              const i = sel.indexOf(id);
              const sp = SPECIALS[id];
              return (
                <div key={id} className={`party-card ${i >= 0 ? 'sel' : ''}`} onClick={() => toggle(id)} data-testid={`pmon-${id}`}>
                  {i >= 0 && <span className="no">{i + 1}</span>}
                  <MonImg id={id} form={g.save.monsters[id]?.form} />
                  <div>{monName(id)}</div>
                  <div style={{ fontSize: 12, fontWeight: 800 }}>Lv.{g.save.monsters[id]?.level}・{sp?.name}</div>
                  <div className="muted" style={{ fontSize: 12 }}>{sp ? actPreview(id, { kind: 'special' }) : ''}</div>
                </div>
              );
            })}
          </div>
          <Panel style={{ padding: 10 }}>
            <b>このメンバーで使えるミラリンク連携技：</b>{links.length ? links.map((l) => <span key={l.id} className="chip" style={{ margin: 3 }}>{l.battleMove}（{l.technology}）</span>) : <span className="muted">なし（発見した技術の2体を入れると、ゲージがたまった時に使える）</span>}
          </Panel>
          <div className="row" style={{ justifyContent: 'flex-end' }}>
            <Btn onClick={closeOverlay}>もどる</Btn>
            <Btn variant="gold" size="big" disabled={!sel.length || (mode === 'final' && !key)} onClick={start} testId="btn-party-go">この{sel.length}体で挑む！</Btn>
          </div>
        </div>
      </div>
    </div>
  );
}

export function BattleScreen() {
  const g = useGame();
  const stage = g.ui.overlayParams.stage as RegionId;
  const mode = (g.ui.overlayParams.mode as 'initial' | 'final') ?? 'final';
  const given = (g.ui.overlayParams.party as MonsterId[] | undefined) ?? [];
  const party = given.length ? given : [g.save.partner, g.save.companion, ...ownedIds()].filter((x, i, a): x is MonsterId => !!x && !g.save.monsters[x]?.borrowed && a.indexOf(x) === i).slice(0, PARTY_MAX);
  const [st, setSt] = useState<BattleState>(() => startBattle(stage, mode, party));
  const [acts, setActs] = useState<(Act | undefined)[]>([]);
  const [anim, setAnim] = useState<{ fx?: string; cut?: string; hit?: boolean } | null>(null);
  const [ended, setEnded] = useState(false);
  const boss = bossForStage(stage);
  const move = bossMove(st);
  const techs = g.save.techs;
  const links = useMemo(() => usableLinks(st, techs), [st, techs]);
  useEffect(() => {
    const w = window as unknown as { __MW?: Record<string, unknown> };
    if (w.__MW) w.__MW.battle = { state: st, auto: () => setActs(autoActs(st, techs)) };
  }, [st, techs]);
  const restart = () => { setSt(startBattle(stage, mode, party)); setActs([]); setEnded(false); };
  const setAct = (i: number, a: Act) => {
    sfx('click');
    setActs((prev) => {
      const next = [...prev];
      // picking a normal action for a member of a chosen link cancels the link for both
      const cur = next[i];
      if (cur?.kind === 'link') next.forEach((x, k) => { if (x?.kind === 'link') next[k] = undefined; });
      next[i] = a;
      return next;
    });
  };
  const chooseLink = (id: string) => {
    const l = LINKS.find((x) => x.id === id)!;
    sfx('link');
    setActs((prev) => {
      const next = [...prev].map((x) => (x?.kind === 'link' ? undefined : x));
      st.party.forEach((f, i) => { if (l.monsters.includes(f.id)) next[i] = { kind: 'link', link: id }; });
      return next;
    });
  };
  const ready = st.party.every((f, i) => f.hp <= 0 || !!acts[i]);
  const confirm = () => {
    if (!ready || st.result) return;
    const link = acts.find((a) => a?.kind === 'link');
    const kinds = acts.filter(Boolean).map((a) => (a!.kind === 'special' ? SPECIALS[st.party[acts.indexOf(a)]?.id]?.effect ?? 'damage' : a!.kind));
    const fx = link ? 'miralink' : kinds.includes('interrupt') && (move.type === 'heal' || move.type === 'charge') ? FX.interrupt : kinds.includes('shield') ? FX.shield : FX.damage;
    setAnim({ fx, cut: link?.link, hit: true });
    sfx(link ? 'fanfare' : 'ok');
    window.setTimeout(() => setAnim(null), link ? 1300 : 700);
    const next = resolveTurn(st, acts);
    setSt(next);
    setActs([]);
    if (next.result === 'win') sfx('fanfare');
    if (next.result === 'lose') sfx('ng');
  };
  const retreat = () => {
    if (ended) return;
    setEnded(true);
    firstTrialDone(stage, party);
    closeOverlay();
    toast(BATTLE.initialTrial.retreatText);
  };
  const win = () => {
    if (ended) return;
    setEnded(true);
    if (mode === 'initial') { retreat(); return; }
    if (!finalVictory(stage, party)) closeOverlay();
  };
  const cutLink = anim?.cut ? LINKS.find((l) => l.id === anim.cut) : null;
  const line = mode === 'initial' ? storyScene(stage, 'first_boss')?.line : storyScene(stage, 'rematch')?.line;
  return (
    <div className="bt-screen" data-testid="battle">
      <div className="bt-bg" style={{ backgroundImage: `url(assets/v4/battle_bg/${boss.id}.webp)` }} />
      <div className="bt-top">
        <div className="bt-bossbar">
          <div className="row" style={{ justifyContent: 'space-between' }}><b style={{ fontSize: 22 }}>{boss.name}</b><span className="chip">{mode === 'initial' ? '初戦：バリアあり' : '最終戦：作戦の鍵でバリア解除'}　ターン {st.turn + 1}</span></div>
          <div className="bt-hp boss" data-testid="boss-hp"><i style={{ width: `${(st.boss.hp / st.boss.max) * 100}%` }} /><b>{st.boss.hp} / {st.boss.max}</b></div>
        </div>
        {mode === 'initial' && <Btn size="small" icon="back" onClick={retreat} testId="btn-retreat">てったいする</Btn>}
      </div>
      {st.boss.barrier && <div className="bt-barrier" />}
      <img className={`bt-boss ${anim?.hit ? 'hit' : ''}`} src={`assets/v4/bosses/${boss.id}.webp`} alt={boss.name} />
      {anim?.fx && <img key={Math.random()} className="bt-fx" src={`assets/v4/fx/${anim.fx}.webp`} alt="" />}
      {cutLink && (
        <div className="bt-cutin" data-testid="bt-cutin">
          <img className="bt-cutfx" src={`assets/v4/link/fx/${cutLink.id}.webp`} alt="" />
          {cutLink.monsters.map((m) => <MonImg key={m} id={m as MonsterId} form={g.save.monsters[m as MonsterId]?.form} />)}
          <b>{cutLink.battleMove}</b>
        </div>
      )}
      {!st.result && (
        <div className="bt-tele" data-testid="bt-telegraph">
          <div className="lbl">ボスの次の行動（予告）</div>
          {move.label}：{move.telegraph}
          {move.type === 'single' && st.target !== null && <div data-testid="bt-target">ねらい：{monName(st.party[st.target].id)}</div>}
          {move.type === 'all' && move.ifChargeInterrupted !== undefined && st.weakened && <div style={{ color: '#1f8a3a' }}>蓄電を止めたので弱くなる！</div>}
        </div>
      )}
      <div className="bt-gauge"><div className="row" style={{ justifyContent: 'space-between' }}><span>ミラリンク</span><span>{st.gauge}/{GAUGE_MAX}</span></div><div className="bt-hp"><i style={{ width: `${st.gauge}%` }} /></div></div>
      <div className="bt-log" data-testid="bt-log">{(st.log.length ? st.log.slice(-6) : [line ?? `${boss.name}があらわれた！`]).map((l, i) => <div key={i}>{l}</div>)}</div>
      <div className="bt-party">
        {st.party.map((f, i) => {
          const a = acts[i];
          const sp = SPECIALS[f.id];
          const ko = f.hp <= 0;
          const opts: Act[] = [{ kind: 'attack' }, { kind: 'special' }, { kind: 'guard' }, { kind: 'interrupt' }, { kind: 'firstAid' }];
          return (
            <div key={f.id} className={`bt-mon ${ko ? 'ko' : ''} ${st.target === i && move.type === 'single' && !st.result ? 'targeted' : ''}`} data-testid={`bt-mon-${f.id}`}>
              <div className="head">
                <MonImg id={f.id} form={g.save.monsters[f.id]?.form} />
                <div style={{ flex: 1, minWidth: 0 }}>
                  <b>{monName(f.id)}</b>
                  <div className="bt-hp"><i style={{ width: `${(f.hp / f.max) * 100}%` }} /><b>{f.hp}/{f.max}</b></div>
                </div>
              </div>
              {!ko && !st.result && (
                <div className="bt-acts">
                  {opts.map((o) => (
                    <button key={o.kind} type="button" className={`bt-act ${a?.kind === o.kind ? 'sel' : ''}`} disabled={(o.kind === 'firstAid' && st.firstAidLeft <= 0) || (o.kind === 'special' && !sp)}
                      onClick={() => setAct(i, o)} data-testid={`act-${f.id}-${o.kind}`} title={actPreview(f.id, o)}>
                      {actLabel(f.id, o)}{o.kind === 'firstAid' ? `(${st.firstAidLeft})` : ''}
                    </button>
                  ))}
                  {a?.kind === 'link' && <button type="button" className="bt-act sel">連携技</button>}
                </div>
              )}
              <div className="bt-prev">{ko ? 'たおれている（次の戦いでは元気）' : a ? `→ ${actPreview(f.id, a)}` : '行動をえらんでね'}</div>
            </div>
          );
        })}
        <div className="bt-side">
          {links.map((l) => <Btn key={l.id} variant="blue" size="small" icon="link" onClick={() => chooseLink(l.id)} testId={`bt-link-${l.id}`}>{l.battleMove}</Btn>)}
          <Btn size="small" onClick={() => setActs(autoActs(st, techs))} testId="bt-auto">おすすめを入れる</Btn>
          <Btn variant="gold" size="big" disabled={!ready || !!st.result} onClick={confirm} testId="bt-confirm">決定！</Btn>
          <div className="muted" style={{ fontSize: 12, color: '#fff', textShadow: '0 1px 2px #000' }}>順番：ぼうぎょ → じゃま → 回復 → こうげき → ボス</div>
        </div>
      </div>
      {st.result && (
        <div className="bt-result">
          <Panel className="pop" style={{ width: 720, textAlign: 'center' }}>
            {st.result === 'win' && <><div className="ribbon">{boss.name}をしずめた！</div><div style={{ fontSize: 19, fontWeight: 800, margin: '10px 0' }}>作戦どおりに力を合わせたから勝てた！ これから{REGION_NAME[stage]}を、作戦の計画どおりに復旧するよ。</div><Btn variant="gold" size="big" onClick={win} testId="bt-win-ok">地域を復旧する</Btn></>}
            {st.result === 'retreat' && <><div className="ribbon">バリアで攻撃が通らない！</div><div style={{ fontSize: 19, fontWeight: 800, margin: '10px 0' }}>{BATTLE.initialTrial.retreatText}<br />町の人の話を聞いて、課題解決ボードで作戦を立てると「作戦の鍵」が手に入るよ。</div><Btn variant="gold" size="big" onClick={retreat} testId="bt-retreat-ok">町を調べにいく</Btn></>}
            {st.result === 'lose' && (
              <>
                <div className="ribbon" style={{ background: 'linear-gradient(180deg,#e6ecff,#b9c6f0)' }}>みんな つかれてしまった……</div>
                <div style={{ fontSize: 19, fontWeight: 800, margin: '10px 0' }} data-testid="bt-hint">ヒント：{retryHint(st)}<br /><span className="muted">お金・経験値・アイテムは何もへっていないよ。</span></div>
                <div className="row" style={{ justifyContent: 'center' }}>
                  <Btn onClick={() => openScreen('party', { stage, mode })} testId="bt-change">なかまを変える</Btn>
                  <Btn variant="gold" onClick={restart} testId="bt-retry">もう一度挑む</Btn>
                  <Btn onClick={closeOverlay}>あとで</Btn>
                </div>
              </>
            )}
          </Panel>
        </div>
      )}
    </div>
  );
}
