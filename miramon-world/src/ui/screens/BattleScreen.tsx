// Boss battle + party select (2026-12-07). Rules: core/rules/battle.ts (pure). Nothing is lost on defeat:
// the battle never writes to the save until the result (first-trial event / final victory) is confirmed.
import { TEST_HOOKS } from '../../core/buildFlags';
import { useEffect, useMemo, useState } from 'react';
import { bossSupportFor } from '../../core/v5/bossSupport';
import { Art, artSlot, bgFor, hasOfficialArt } from '../components/Art';
import { Btn, CloseBtn, MonImg, Panel, useGame } from '../components/common';
import { Icon } from '../components/Icon';
import { MONSTER_MAP } from '../../content/monsters';
import { closeOverlay, openScreen, saveNow, toast } from '../../core/engine';
import { store } from '../../core/store';
import { v5 } from '../../core/v5/state';
import { sfx } from '../../core/audio';
import type { MonsterId } from '../../core/types';
import { hasKey, v4, type RegionId } from '../../core/v4';
import { REGION_NAME, finalVictory, firstTrialDone } from '../../core/region';
import {
  BATTLE, PARTY_MAX, WEAK, WEAK_TEXT, canWork, nextMoves, readMove, telegraphVisible, GAUGE_MAX, SPECIALS, LINKS, actLabel, actPreview, autoActs, bossForStage, bossMove, resolveTurn,
  applySupport, retryHint, startBattle, turnAdvice, usableLinks, GAUGE_GAIN, type Act, type BattleState,
  finishBattle,
} from '../../core/rules/battle';
import { storyScene } from '../../content/pack';
import { isV6Stage } from '../../content/v6';
import { V6_GIMMICK } from '../../core/v6/bosses6';
import { encounterDone6, hasKey6, support6, victory6 } from '../../core/v6/flow';
import { region6r, stepIndex } from '../../core/v6/state';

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
  const key = isV6Stage(stage) ? hasKey6(g.save, stage) : hasKey(g.save, stage);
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
          {mode === 'final' && !key && <div className="b5-key" data-testid="party-nokey"><Icon name="lock" size={34} />バリアを開く「作戦の鍵」がまだない。{isV6Stage(stage) ? '解決パズルで成功する作戦を決めよう。' : '課題解決ボードで成功する作戦を立てよう。'}</div>}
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
                  <div className="pc-sub">Lv.{g.save.monsters[id]?.level}・{sp?.name}</div>
                  <div className="muted pc-sub" style={{ fontWeight: 700 }}>{sp ? actPreview(id, { kind: 'special' }) : ''}</div>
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

const WIN_BY: Record<string, string> = {
  hp: 'ボスの力を弱めて しずめた。',
  flow: '畑・倉庫・市場の流れを取りもどして、たたかわずに しずめた！',
  clean: '川の水をすみわたらせて、力をうばった！',
  storm: '病院の電気を守りきって、嵐をのりきった！',
};
const uniqMoves = (stage: string) => bossForStage(stage).moves.filter((m, i, a) => a.findIndex((x) => x.id === m.id) === i);

/** v5: the region objective (more than one way to win) and the weakness when known. */
/** v5.1: the region objective drawn (vines / river / hospital). The numbers stay in the UI layer. */
const OBJ_ART: Record<string, string> = { stage01: 'v5.boss.s1.vines', stage02: 'v5.boss.s2.river', stage03: 'v5.boss.s3.hospital' };
function BossObjective({ st }: { st: BattleState }) {
  const o = st.obj!;
  // the full explanation shows on the first turn (or when opened) so the panel does not hide the boss afterwards
  const [view, setView] = useState<'auto' | 'open' | 'closed'>('auto');
  // v6: the explanation was shown in the briefing before the battle → the panel starts folded so it never covers the boss
  const more = view === 'open' || (view === 'auto' && st.turn === 0 && !isV6Stage(st.stage));
  const setMore = (v: boolean) => setView(v ? 'open' : 'closed');
  const weakNames = (WEAK[st.stage] ?? []).map((m) => MONSTER_MAP[m as MonsterId]?.name).join('・');
  return (
    <div className="boss5-obj" data-testid="bt-obj">
      <div className="q5-card">
        <div className="row" style={{ justifyContent: 'space-between', gap: 6 }}>{hasOfficialArt(OBJ_ART[st.stage]) && <span className="boss5-objart" data-testid="bt-obj-art"><Art slot={OBJ_ART[st.stage]} fit="cover" style={{ width: '100%', height: '100%' }} /></span>}<b style={{ fontSize: 16, flex: 1 }}>目的：{o.title}</b><button type="button" className="bt-cancel" onClick={() => setMore(!more)} data-testid="bt-obj-more">{more ? 'とじる' : 'くわしく'}</button></div>
        {more && <div style={{ fontSize: 13, fontWeight: 700 }} data-testid="bt-obj-text">{o.text}{st.weakKnown && <><br />{WEAK_TEXT[st.stage]}</>}</div>}
        {o.nodes?.map((n) => <div key={n.id} className="boss5-node" data-testid={`bt-node-${n.id}`}><span>{n.label}（{n.need}）</span><span>{n.work >= n.goal ? 'ほどけた！' : `${n.work}/${n.goal}`}</span></div>)}
        {o.meter !== undefined && <><div className="boss5-meter" data-testid="bt-meter"><div style={{ width: `${Math.min(100, o.meter)}%` }} /></div><div style={{ fontSize: 14, fontWeight: 900 }}>{o.kind === 'clean' ? `水のきれいさ ${o.meter}/${o.goal}` : `病院の電気 ${o.meter}/100（嵐まで あと ${Math.max(0, (o.turnsGoal ?? 8) - st.turn)} ターン）`}</div></>}
        <div style={{ fontSize: 13, fontWeight: 800, marginTop: 4 }} data-testid="bt-weak">{st.weakKnown ? `弱点がわかった：${weakNames}の専門技がよくきく` : '弱点：まだわからない（「ぶんせき」で調べられる）'}</div>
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
  // v5: the weakness is already known when the region investigation reached the planning step
  const v6 = isV6Stage(stage);
  const weakKnown = v6 ? stepIndex(region6r(g.save, stage).step) >= stepIndex('puzzle') : (g.save.v5?.quests?.[stage]?.phase ?? 0) >= 4 /* v6 final: the region's own game step */;
  // v5.1: the region investigation (needed for the key) lets the child see the boss's next move without a forced guess
  const foresight = !g.save.flags['v51.legacy'];
  const support = v6 ? (mode === 'final' ? support6(g.save, stage) : null) : foresight && mode === 'final' ? bossSupportFor(stage, g.save.v5?.quests?.[stage]?.plan ?? []) : null;
  const [st, setSt] = useState<BattleState>(() => startBattle(stage, mode, party, { weakKnown, foresight }));
  const [acts, setActs] = useState<(Act | undefined)[]>([]);
  const [anim, setAnim] = useState<{ fx?: string; cut?: string; hit?: boolean } | null>(null);
  const [ended, setEnded] = useState(false);
  // v4.1 FX: numbers that pop up (damage / heal), allies that step in, barrier break at the start of the final battle
  const [pops, setPops] = useState<{ key: number; who: string; text: string; kind: 'dmg' | 'heal' | 'shield' }[]>([]);
  const [lunge, setLunge] = useState<number[]>([]);
  const [intro, setIntro] = useState(mode === 'final');
  const [showHint, setShowHint] = useState(false);
  const [tipSeen, setTipSeen] = useState(!!g.save.flags['tip.miralink']);
  useEffect(() => { if (!intro) return; sfx('link'); const t = window.setTimeout(() => setIntro(false), 1200); return () => window.clearTimeout(t); }, [intro]);
  const boss = bossForStage(stage);
  const move = bossMove(st);
  const techs = g.save.techs;
  const links = useMemo(() => usableLinks(st, techs), [st, techs]);
  useEffect(() => {
    const w = window as unknown as { __MW?: Record<string, unknown> };
    if (TEST_HOOKS && w.__MW) w.__MW.battle = { state: st, auto: () => setActs(autoActs(st, techs)) };
  }, [st, techs]);
  const restart = () => { recordReads(); setSt(startBattle(stage, mode, party, { weakKnown, foresight })); setActs([]); setEnded(false); setIntro(mode === 'final'); };
  const cancel = (i: number) => { sfx('click'); setActs((prev) => { const next = [...prev]; if (next[i]?.kind === 'link') return next.map((x) => (x?.kind === 'link' ? undefined : x)); next[i] = undefined; return next; }); };
  const nextToPick = st.party.findIndex((f, i) => f.hp > 0 && !acts[i]);
  const dismissTip = () => { setTipSeen(true); store.setSave((sv) => { sv.flags['tip.miralink'] = true; }); };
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
    // FX: who steps in, numbers that change
    const k0 = Date.now();
    const p: typeof pops = [];
    if (next.boss.hp < st.boss.hp) p.push({ key: k0, who: 'boss', text: `-${st.boss.hp - next.boss.hp}`, kind: 'dmg' });
    if (next.boss.hp > st.boss.hp) p.push({ key: k0 + 1, who: 'boss', text: `+${next.boss.hp - st.boss.hp}`, kind: 'heal' });
    next.party.forEach((f, i) => {
      const d = f.hp - st.party[i].hp;
      if (d < 0) p.push({ key: k0 + 10 + i, who: f.id, text: `${d}`, kind: 'dmg' });
      if (d > 0) p.push({ key: k0 + 20 + i, who: f.id, text: `+${d}`, kind: 'heal' });
    });
    setPops(p);
    setLunge(acts.map((a, i) => (a && (a.kind === 'attack' || a.kind === 'special' || a.kind === 'link' || a.kind === 'interrupt') ? i : -1)).filter((i) => i >= 0));
    window.setTimeout(() => { setPops([]); setLunge([]); }, 1100);
    setSt(next);
    setActs([]);
    setShowHint(false);
    if (next.result === 'win') sfx('fanfare');
    if (next.result === 'lose') sfx('ng');
  };
  // v5: keep how often the boss's move was read right (learning record; no score)
  const recordReads = (won?: string) => {
    const r = st.reads;
    if (!r || (!r.tries && !won)) return;
    store.setSave((sv) => { const b = v5(sv).bossReads; const cur = b[stage] ?? { tries: 0, right: 0 }; b[stage] = { tries: cur.tries + r.tries, right: cur.right + r.right, ...(won || cur.won ? { won: won ?? cur.won } : {}) }; });
  };
  const raid = !!g.ui.overlayParams.raid;
  const retreat = () => {
    if (ended) return;
    setEnded(true);
    if (v6) { store.setSave((sv) => encounterDone6(sv, stage)); saveNow(); openScreen('quest6', { stage }); toast('いったん退いた。町の人の話を聞いて、作戦を考えよう'); return; }
    firstTrialDone(stage, party);
    closeOverlay();
    toast(raid ? '実験室を守りきった！ サンドレインは砂にもぐった。本部で、水の道の設計にもどろう' : BATTLE.initialTrial.retreatText);
  };
  const win = () => {
    if (ended) return;
    setEnded(true);
    if (mode === 'initial') { retreat(); return; }
    recordReads(st.winBy ?? 'hp');
    if (v6) { store.setSave((sv) => { victory6(sv, stage, party); }); saveNow(); openScreen('quest6', { stage }); return; }
    if (!finalVictory(stage, party)) closeOverlay();
  };
  const cutLink = anim?.cut ? LINKS.find((l) => l.id === anim.cut) : null;
  const line = mode === 'initial' ? storyScene(stage, 'first_boss')?.line : storyScene(stage, 'rematch')?.line;
  return (
    <div className="bt-screen" data-testid="battle">
      <div className={`bt-bg ${v6 && !hasOfficialArt(`v6.battlebg.${boss.stage}`) ? 'v6' : ''}`} style={v6 ? (hasOfficialArt(`v6.battlebg.${boss.stage}`) ? { background: bgFor(`v6.battlebg.${boss.stage}`, '', 0) } : undefined) : { backgroundImage: `url(assets/v4/battle_bg/${boss.id}.webp)` }} />
      <div className="bt-top">
        <div className="bt-bossbar">
          <div className="row" style={{ justifyContent: 'space-between' }}><b style={{ fontSize: 22 }}>{boss.name}</b><span className="chip">{mode === 'initial' ? (raid ? '襲来：実験室の設備を2ターン守る' : '初戦：バリアあり') : '最終戦：作戦の鍵でバリア解除'}　ターン {st.turn + 1}</span></div>
          <div className="bt-hp boss" data-testid="boss-hp"><i style={{ width: `${(st.boss.hp / st.boss.max) * 100}%` }} /><b>{st.boss.hp} / {st.boss.max}</b></div>
        </div>
        {mode === 'initial' && <Btn size="small" icon="back" onClick={retreat} testId="btn-retreat">てったいする</Btn>}
      </div>
      <div className="bt-field" data-testid="bt-field">
        <div className="bt-allies">
          {st.party.map((f, i) => (
            <div key={f.id} className={`bt-ally ${f.hp <= 0 ? 'ko' : ''} ${lunge.includes(i) ? 'lunge' : ''} ${st.target === i && move.type === 'single' && !st.result ? 'targeted' : ''} ${i === nextToPick && !st.result ? 'picking' : ''}`} data-pos={i} data-testid={`bt-ally-${f.id}`}>
              {st.target === i && move.type === 'single' && !st.result && <div className="bt-aim" data-testid="bt-aim">ねらわれている！</div>}
              <div className="bt-minihp"><i style={{ width: `${(f.hp / f.max) * 100}%` }} /></div>
              <div className="bt-shadow" />
              <MonImg id={f.id} form={g.save.monsters[f.id]?.form} />
              {f.shield > 0 && <div className="bt-shieldfx" />}
              {pops.filter((x) => x.who === f.id).map((x) => <span key={x.key} className={`bt-pop ${x.kind}`}>{x.text}</span>)}
            </div>
          ))}
        </div>
        <div className="bt-foe">
          <div className="bt-shadow big" />
          {(st.boss.barrier || intro) && <div className={`bt-barrier ${intro ? 'breaking' : ''}`} data-testid={intro ? 'bt-barrier-break' : 'bt-barrier'} />}
          {v6 && hasOfficialArt(`v6.boss.${boss.id}`) ? <img className={`bt-boss ${anim?.hit ? 'hit' : ''}`} src={artSlot(`v6.boss.${boss.id}`)!.file} alt={boss.name} /> : v6 ? <div className={`bt-boss bt-emblem ${anim?.hit ? 'hit' : ''}`} data-testid="bt-emblem"><span className="em-k">仮</span><b className="em-n">{boss.name}</b><em className="em-w">ボスのイラスト準備中</em></div> : <img className={`bt-boss ${anim?.hit ? 'hit' : ''}`} src={`assets/v4/bosses/${boss.id}.webp`} alt={boss.name} />}
          {pops.filter((x) => x.who === 'boss').map((x) => <span key={x.key} className={`bt-pop ${x.kind}`}>{x.text}</span>)}
          {intro && <div className="bt-introtext">作戦の鍵でバリアをこわした！</div>}
        </div>
      </div>
      {anim?.fx && <img key={Math.random()} className="bt-fx" src={`assets/v4/fx/${anim.fx}.webp`} alt="" />}
      {cutLink && (
        <div className="bt-cutin" data-testid="bt-cutin">
          <img className="bt-cutfx" src={`assets/v4/link/fx/${cutLink.id}.webp`} alt="" />
          {cutLink.monsters.map((m) => <MonImg key={m} id={m as MonsterId} form={g.save.monsters[m as MonsterId]?.form} />)}
          <b>{cutLink.battleMove}</b>
        </div>
      )}
      {st.obj && <BossObjective st={st} />}
      {st.guardBroken && !st.result && <button type="button" className="bt-finish" onClick={() => { sfx('fanfare'); setSt(finishBattle(st)); }} data-testid="bt-finish">守りがとけた！ みんなで「しあげ」</button>}
      {!st.result && !telegraphVisible(st) && (
        <div className="bt-tele" data-testid="bt-read">
          <div className="lbl row" style={{ justifyContent: 'space-between', gap: 6 }}><span>ボスは次に何をしてくる？ 予想してもいいし、そのまま見てもいい</span><button type="button" className="bt-cancel" onClick={() => { sfx('click'); setSt({ ...st, predicted: true }); }} data-testid="bt-read-skip">そのまま見る</button></div>
          <div className="boss5-read">{uniqMoves(stage).map((m) => <button type="button" key={m.id} className="bt-act" onClick={() => { sfx('click'); setSt(readMove(st, m.id)); }} data-testid={`bt-read-${m.id}`}>{m.label}</button>)}</div>
        </div>
      )}
      {!st.result && telegraphVisible(st) && (
        <div className="bt-tele" data-testid="bt-telegraph">
          <div className="lbl">ボスの次の行動（予告）</div>
          {move.label}：{move.telegraph}
          {move.type === 'single' && st.target !== null && <div data-testid="bt-target">ねらい：{monName(st.party[st.target].id)}</div>}
          {move.type === 'all' && move.ifChargeInterrupted !== undefined && st.weakened && <div style={{ color: '#1f8a3a' }}>蓄電を止めたので弱くなる！</div>}
          {(st.analyzed ?? 0) > 0 && <div style={{ fontSize: 14 }} data-testid="bt-next">ぶんせき：このあと {nextMoves(st, 3).slice(1).map((m) => m.label).join(' → ')}</div>}
        </div>
      )}
      {support && !st.result && (
        <div className="bt-support" data-testid="bt-support">
          <button type="button" className="bt-act" disabled={!!st.supportUsed} onClick={() => { sfx('fanfare'); setSt(applySupport(st, support)); }} data-testid="bt-support-use" title={support.text}>
            {st.supportUsed ? '設備の支援：使った' : `設備の支援：${support.label}`}
          </button>
          <small>{support.text}（1回だけ・ターンを使わない）</small>
        </div>
      )}
      <div className="bt-gauge" data-testid="bt-gauge"><div className="row" style={{ justifyContent: 'space-between' }}><span>ミラリンク</span><span>{st.gauge}/{GAUGE_MAX}</span></div><div className="bt-hp"><i style={{ width: `${st.gauge}%` }} /></div><div style={{ fontSize: 14 }}>1ターンで +{GAUGE_GAIN}。満タンで連携技</div>
        {links.length > 0 && !tipSeen && !st.result && <div className="bt-tip" data-testid="bt-link-tip"><b>ミラリンクが使える！</b> 青い連携技ボタンをおすと、2体が力を合わせる。2体ともそのターンの行動を使うよ。<button type="button" onClick={dismissTip} data-testid="bt-link-tip-ok">わかった</button></div>}</div>
      <div className="bt-log" data-testid="bt-log">{(st.log.length ? st.log.slice(-6) : [line ?? `${boss.name}があらわれた！`]).map((l, i) => <div key={i}>{l}</div>)}</div>
      <div className="bt-party">
        {st.party.map((f, i) => {
          const a = acts[i];
          const sp = SPECIALS[f.id];
          const ko = f.hp <= 0;
          const opts: Act[] = [{ kind: 'attack' }, { kind: 'special' }, { kind: 'guard' }, { kind: 'interrupt' }, { kind: 'firstAid' }, ...(st.obj ? [{ kind: 'work' } as Act, { kind: 'analyze' } as Act] : [])];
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
                    <button key={o.kind} type="button" className={`bt-act ${a?.kind === o.kind ? 'sel' : ''}`} disabled={(o.kind === 'firstAid' && st.firstAidLeft <= 0) || (o.kind === 'special' && !sp) || (o.kind === 'work' && !canWork(st, f.id))}
                      onClick={() => setAct(i, o)} data-testid={`act-${f.id}-${o.kind}`} title={actPreview(f.id, o)}>
                      {actLabel(f.id, o)}{o.kind === 'firstAid' ? `(${st.firstAidLeft})` : ''}
                    </button>
                  ))}
                  {a?.kind === 'link' && <button type="button" className="bt-act sel">連携技</button>}
                </div>
              )}
              <div className="bt-prev">{ko ? 'たおれている（次の戦いでは元気）' : a ? <>→ {actPreview(f.id, a)} <button type="button" className="bt-cancel" onClick={() => cancel(i)} data-testid={`act-cancel-${f.id}`}>{a.kind === 'link' ? '連携をやめる' : 'とりけす'}</button></> : i === nextToPick ? '▶ つぎにえらぶ仲間' : '行動をえらんでね'}</div>
            </div>
          );
        })}
        <div className="bt-side">
          {links.map((l) => <Btn key={l.id} variant="blue" size="small" icon="link" onClick={() => chooseLink(l.id)} testId={`bt-link-${l.id}`}>{l.battleMove}</Btn>)}
          <Btn size="small" icon="hint" onClick={() => setShowHint(!showHint)} testId="bt-hint">作戦のヒント</Btn>
          <Btn variant="gold" size="big" disabled={!ready || !!st.result} onClick={confirm} testId="bt-confirm">決定！</Btn>
          <div className="muted" style={{ fontSize: 14, color: '#fff', textShadow: '0 1px 2px #000' }}>順番：ぼうぎょ → じゃま → 回復 → こうげき → ボス</div>
        </div>
      </div>
      {showHint && !st.result && (
        <div className="bt-hintpanel" data-testid="bt-hintpanel">
          <b>ヒント：まず理由を読んで、自分でえらんでみよう</b>
          <ul>{turnAdvice(st, techs).map((t, i) => <li key={i}>{t}</li>)}</ul>
          <div className="row" style={{ gap: 6 }}><Btn size="small" onClick={() => setShowHint(false)}>自分でえらぶ</Btn><Btn size="small" onClick={() => { setActs(autoActs(st, techs)); setShowHint(false); }} testId="bt-auto">ヒントどおりに入れる</Btn></div>
        </div>
      )}
      {st.result === 'win' && <div className="bt-winburst" data-testid="bt-winfx" />}
      {st.result && (
        <div className="bt-result">
          <Panel className="pop" style={{ width: 720, textAlign: 'center' }}>
            {st.result === 'win' && <><div className="ribbon">{boss.name}をしずめた！</div><div style={{ fontSize: 19, fontWeight: 800, margin: '10px 0' }} data-testid="bt-winby">{v6 ? st.obj?.winText : WIN_BY[st.winBy ?? 'hp']}{st.reads?.tries ? `（行動の読み：${st.reads.right}/${st.reads.tries} 当たり）` : ''}<br />作戦どおりに力を合わせたから勝てた！ これから{REGION_NAME[stage]}を、作戦の計画どおりに復旧するよ。</div><Btn variant="gold" size="big" onClick={win} testId="bt-win-ok">地域を復旧する</Btn></>}
            {st.result === 'retreat' && <><div className="ribbon">{v6 ? `「${V6_GIMMICK[stage]?.name}」に対応できない！` : 'バリアで攻撃が通らない！'}</div><div style={{ fontSize: 19, fontWeight: 800, margin: '10px 0' }} data-testid="bt-retreat-text">{v6 ? <>{V6_GIMMICK[stage]?.text}<br />わかったこと：{V6_GIMMICK[stage]?.learned.join('／')}<br />町を調べて、推理ボードと解決パズルで作戦を決めよう。</> : <>{BATTLE.initialTrial.retreatText}<br />町の人の話を聞いて、課題解決ボードで作戦を立てると「作戦の鍵」が手に入るよ。</>}</div><Btn variant="gold" size="big" onClick={retreat} testId="bt-retreat-ok">町を調べにいく</Btn></>}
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
