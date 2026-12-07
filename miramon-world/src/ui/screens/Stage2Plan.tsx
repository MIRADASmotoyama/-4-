// Stage 2 (Aqua Valley) project screen = strategy board: short parts glow red, budget vs effect, failure story, retry focus.
import { useEffect, useMemo, useRef, useState } from 'react';
import { Btn, CloseBtn, MonImg, Panel, useGame } from '../components/common';
import { Icon } from '../components/Icon';
import { Art } from '../components/Art';
import { STAGE02, S2_SLOTS, options02, simulate02, growth02, partChecks02, weakPart02, failStory02, breakdown02, type S2Plan, type S2Slot, type S2Part } from '../../core/rules/stage02';
import { MONSTER_MAP } from '../../content/monsters';
import { usedActionIds } from '../../content/actions';
import { MonsterWorkButton } from '../components/MonsterWork';
import { RECRUIT_MAP, METHOD_LABEL } from '../../core/rules/recruit';
import { evoJobFor, evoUnlocked } from '../../core/rules/evojobs';
import { closeOverlay, runActions, startDialogue } from '../../core/engine';
import { store } from '../../core/store';
import type { MonsterId } from '../../core/types';
import { sfx } from '../../core/audio';
import { BackToBoard, CompareMini, Meter, boardTeam, giveWorkExp, growthOf, ownedNonBorrowed } from './placementParts';

/** Aqua Valley water-flow diorama: source → purifier → tank → pipes → village.
 *  Facility pictures are separate images (art slots); every label and number is drawn here, not baked into the art. */
function WaterFlow({ plan, result }: { plan: S2Plan; result: ReturnType<typeof simulate02> | null }) {
  const ran = !!result;
  const clean = !!plan.purifier;
  const leaky = result ? result.leak > 0.12 : false;
  const xs = [11.5, 31, 50, 69, 88.5]; // station centres (%)
  const seg = (i: number, cls: string) => <path key={i} d={`M${xs[i] * 10 + 50} 124 L${xs[i + 1] * 10 - 50} 124`} className={`wf-seg ${cls} ${ran ? 'run' : ''}`} />;
  const st = (i: number, key: string, art: string | string[], label: string, value: string | undefined, ok?: boolean, mon?: string, extra?: React.ReactNode) => (
    <div key={key} className="wf-st" style={{ left: `${xs[i]}%` }} data-testid={`wf-${key}`}>
      <Art slot={art} size={124} iconScale={0.55} className="wf-art" />
      {mon && <MonImg id={mon as MonsterId} className={`wf-mon ${ran ? 'working' : ''}`} />}
      {extra}
      <div className="wf-nm">{label}</div>
      {value && <div className={`wf-val ${ok === false ? 'bad' : ok ? 'good' : ''}`}>{value}</div>}
    </div>
  );
  return (
    <div className={`waterflow ${ran ? 'ran' : ''}`} data-testid="diorama">
      <div className="wf-title">水の流れ：どこから来て、どうやって安全になり、どこへ届く？</div>
      <svg className="wf-pipes" viewBox="0 0 1000 220" preserveAspectRatio="none">
        <defs>
          <marker id="wf-arrow" viewBox="0 0 10 10" refX="6" refY="5" markerWidth="4" markerHeight="4" orient="auto"><path d="M0 0 L10 5 L0 10 Z" fill="#1d2b53" /></marker>
        </defs>
        {seg(0, 'muddy')}
        {seg(1, clean ? 'clean' : 'muddy')}
        {seg(2, clean ? 'clean' : 'muddy')}
        {seg(3, clean ? (leaky ? 'clean thin' : 'clean') : 'muddy')}
        {[0, 1, 2, 3].map((i) => <path key={`a${i}`} d={`M${(xs[i] + xs[i + 1]) * 5 - 8} 124 L${(xs[i] + xs[i + 1]) * 5 + 8} 124`} className="wf-arrow" markerEnd="url(#wf-arrow)" />)}
      </svg>
      {st(0, 'source', ['fac.spring', 'card.ev.spring'], '水源（わき水・川）', `わき水${STAGE02.springClean}・にごった川${STAGE02.riverDirty}`, undefined, undefined,
        <Art slot="card.ev.river" size={50} iconScale={0.6} className="wf-river" style={{ position: 'absolute', left: 14, top: 70 }} />)}
      {st(1, 'purifier', ['fac.purifier', 'card.sol.purify'], '浄水場', result ? `きれいにした水 ${result.purified}` : plan.purifier ? 'にごった川の水をきれいに' : 'まだだれもいない', plan.purifier ? undefined : false, plan.purifier)}
      {st(2, 'tank', 'fac.tank', '貯水タンク', result ? `ためた水 ${result.total}` : `わき水＋きれいにした水`)}
      {st(3, 'pipe', ['fac.pipe', 'card.sol.pipe'], `水道管（ルート${plan.route}）`, result ? `とちゅうでもれる ${Math.round(result.leak * 100)}%` : plan.route === 'A' ? '森をぬける近道' : '川ぞいの遠回り', result ? !leaky : undefined, plan.pipe,
        <>
          {plan.monitor && <MonImg id={plan.monitor as MonsterId} className="wf-mon2" />}
          {leaky && <div className="wf-drips">{[0, 1, 2].map((k) => <Icon key={k} name="drop" size={18} style={{ animationDelay: `${k * 0.25}s` }} />)}</div>}
        </>)}
      {st(4, 'village', ['fac.village', 'stake.residents'], '村（とどけ先）', result ? `とどいた安全な水 ${result.delivered}/100` : '目標 90以上', result ? result.delivered >= STAGE02.targets.delivered : undefined)}
    </div>
  );
}

const SLOT2: Record<S2Slot, { label: string; icon: string; what: string; part: S2Part }> = {
  purifier: { label: '浄水場', icon: 'drop', what: '川のにごった水をきれいにする（水の「質」）', part: 'purifier' },
  pipe: { label: '水道管の整備', icon: 'wrench', what: '古い管を直して、もれを減らす（水の「量」）', part: 'pipe' },
  monitor: { label: '見回り・センサー', icon: 'signal', what: 'もれを早く見つけて、さらに減らす（なくてもOK）', part: 'pipe' },
};

export function Stage2() {
  const g = useGame();
  const s = g.save;
  const owned = ownedNonBorrowed();
  const growth = useMemo(() => growthOf(), [s.monsters]); // eslint-disable-line react-hooks/exhaustive-deps
  const [plan, setPlan] = useState<S2Plan>(() => {
    const pre = boardTeam();
    const p: S2Plan = { route: pre?.route === 'A' ? 'A' : 'B' };
    if (pre) for (const sl of S2_SLOTS) { const id = pre[sl]; if (id && STAGE02.slots[sl].some((o) => o.id === id) && owned.includes(id as MonsterId)) p[sl] = id; }
    return p;
  });
  const [result, setResult] = useState<ReturnType<typeof simulate02> | null>(null);
  const [focus, setFocus] = useState<S2Part | null>(null);
  const [tries, setTries] = useState(0);
  // retry → show the weak part; run → show the flow / lights at the top
  useEffect(() => { if (focus) document.querySelector('.plan-card.focus, .route-row.focus')?.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); }, [focus]);
  const toTop = () => document.querySelector('.plan-scroll')?.scrollTo({ top: 0, behavior: 'smooth' });
  const r = simulate02(plan, growth);
  const checks = partChecks02(plan, r);
  const chk = (p: S2Part) => checks.find((c) => c.part === p)!;
  const rows = breakdown02(plan, r, growth);
  const change = (fn: (p: S2Plan) => S2Plan) => { setPlan(fn); setResult(null); setFocus(null); };
  const finished = useRef(false);
  const finish = () => {
    if (finished.current) return;
    finished.current = true;
    const team = [plan.purifier, plan.pipe, plan.monitor].filter(Boolean) as string[];
    store.setSave((sv) => { sv.stageBest.stage02 = { success: true, team, score: { 届いた水: r.delivered, 環境: r.environment, 費用: r.cost }, at: Date.now() }; sv.usedActions.stage02 = usedActionIds({ stage: 'stage02', plan }); sv.flags['stage02.cleared'] = true; sv.stages.stage02 = 'cleared'; sv.stages.stage03 = sv.stages.stage03 === 'cleared' ? 'cleared' : 'open'; });
    giveWorkExp(team);
    closeOverlay();
    runActions([{ type: 'fx', kind: 'restore' }, { type: 'save' }]);
    startDialogue('s2_clear');
  };
  const badge = (p: S2Part, opt?: boolean) => { const c = chk(p); return <span className={`need-badge inline ${c.ok ? "ok" : opt ? "optional" : "ng"}`} data-testid={`need2-${p}`}><Icon name={c.ok ? 'check' : 'hint'} size={16} />{c.label}{c.ok ? '' : '・足りない'}</span>; };
  return (
    <div className="screen" style={{ background: 'linear-gradient(180deg,#f6e2b0,#e8c98a)' }} data-testid="placement2">
      <div className="sheet">
        <div className="sheet-head"><span className="panel-title"><Icon name="drop" size={30} />作戦ボード：アクアバレーの水</span><div className="chip">目標：安全な水 90以上・予算{STAGE02.budget}・環境80以上</div></div>
        <CloseBtn onClick={closeOverlay} />
        <div className="sheet-body">
          <Panel className="scroll plan-scroll" style={{ flex: 1, padding: 14 }}>
            <WaterFlow plan={plan} result={result} />
            <div className="proj-sub2"><span className="need-ng">赤い所</span>がまだ足りない所。水の「質」（にごり）と「量」（もれ）は別の問題だよ。</div>
            <div className="row" style={{ gap: 12, alignItems: 'stretch' }}>
              {S2_SLOTS.map((sl) => {
                const info = SLOT2[sl];
                return (
                  <div key={sl} className={`card plan-card ${focus === info.part && sl !== 'monitor' ? 'focus' : ''}`} style={{ flex: 1 }} data-testid={`s2card-${sl}`}>
                    <div className="row" style={{ gap: 6 }}><Icon name={info.icon} size={28} /><b style={{ fontSize: 18 }}>{info.label}</b></div>
                    <div className="badge-row">{sl !== 'monitor' ? badge(info.part) : <span className="need-badge inline optional">なくてもOK</span>}</div>
                    <div className="muted" style={{ fontSize: 13, fontWeight: 800 }}>{info.what}</div>
                    <div className="opt-list">
                      {(options02(sl) as { id: string; cost: number; evo?: boolean; capacity?: number; leak?: number; leakCut?: number }[]).filter((o) => !o.evo || owned.includes(o.id as MonsterId)).map((o) => {
                        const job = o.evo ? evoJobFor('stage02', sl, o.id) : undefined;
                        const locked = !!job && !evoUnlocked(job, growth);
                        const have = owned.includes(o.id as MonsterId) && !locked;
                        const used = Object.entries(plan).some(([k, v]) => k !== sl && v === o.id);
                        const bonus = growth02(sl, o.id, growth);
                        const eff = sl === 'purifier' ? `きれいに ${Math.min(STAGE02.riverDirty, o.capacity! + bonus)}` : sl === 'pipe' ? `もれ ${Math.round(Math.max(0.01, o.leak! - bonus) * 100)}%` : `もれ −${Math.round((o.leakCut! + bonus) * 100)}%`;
                        const rec = RECRUIT_MAP[o.id as MonsterId];
                        return (
                          <div key={o.id} className={`opt ${plan[sl] === o.id ? 'sel' : ''} ${have && !used ? '' : 'off'} ${job ? 'evo-opt' : ''}`} data-testid={`s2-${sl}-${o.id}`}
                            onClick={() => have && !used && change((p) => ({ ...p, [sl]: p[sl] === o.id ? undefined : o.id }))}>
                            <MonImg id={o.id as MonsterId} form={s.monsters[o.id as MonsterId]?.form} silhouette={!have} />
                            <div className="opt-txt">
                              <b>{have || locked ? MONSTER_MAP[o.id as MonsterId].name : '？？？'}{job ? `：${job.name}` : ''}</b>
                              {have ? <span>{eff}・{o.cost}ミラ</span> : locked ? <span className="evo-job" data-testid={`evojob2-${o.id}`}>進化すると使える専門能力（第{job!.form}形態）</span> : <span className="muted">{rec ? `${rec.place}（${METHOD_LABEL[rec.method]}）` : 'まだ仲間じゃない'}</span>}
                              {have && job && <span className="evo-job">進化で使える専門能力</span>}
                              {have && bonus > 0 && <span className="lv-bonus" data-testid={`bonus2-${o.id}`}>Lv・進化で強化</span>}
                              {used && <span className="muted">ほかで働いている</span>}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
            <div className={`row route-row ${focus === 'route' ? 'focus' : ''}`} style={{ marginTop: 10 }}>
              <b style={{ fontSize: 18 }}>水道のルート：</b>
              {(['A', 'B'] as const).map((k) => (
                <button key={k} className={`tab ${plan.route === k ? 'on' : ''}`} onClick={() => change((p) => ({ ...p, route: k }))} data-testid={`s2-route-${k}`}>{k}：{STAGE02.routes[k].label}（{STAGE02.routes[k].cost}ミラ・環境{STAGE02.routes[k].ecoDelta}）</button>
              ))}
              {badge('route')}
            </div>
          </Panel>
          <div className="col" style={{ width: 360 }}>
            <div className="panel budget-box" data-testid="budget-breakdown">
              <b><Icon name="coin" size={20} />事業予算と効果</b>
              <table><tbody>{rows.map((x) => <tr key={x.key}><th>{x.label}{x.who ? `（${MONSTER_MAP[x.who as MonsterId]?.name ?? x.who}）` : ''}</th><td>{x.cost}</td><td className="eff">{x.effect}</td></tr>)}</tbody></table>
              <Meter label="合計" value={r.cost} max={160} goal={STAGE02.budget} color={r.overBudget ? '#ff7a4a' : 'linear-gradient(90deg,#ffe680,#ffb300)'} suffix={` / ${STAGE02.budget}`} />
              <div className="muted" style={{ fontSize: 12 }}>事業予算はおさいふとは別。何回でも試せるよ。</div>
            </div>
            <Btn variant="gold" size="big" disabled={r.overBudget} onClick={() => { setResult(r); setTries((t) => t + 1); toTop(); sfx(r.success ? 'fanfare' : 'ng'); }} testId="btn-run2">実行！</Btn>
            <BackToBoard stage="stage02" />
            {result && (() => { const b0 = simulate02({ route: 'B' }); const cmp = <CompareMini rows={[['村に届いた水', b0.delivered, result.delivered, result.delivered >= STAGE02.targets.delivered], ['環境指標', 90, result.environment, result.environment >= STAGE02.targets.environment], ['費用', '0ミラ', `${result.cost}ミラ`, !result.overBudget]]} />; return result.success
              ? <Panel className="pop" style={{ textAlign: 'center' }}><div className="ribbon">安全な水が届いた！</div>{cmp}<div style={{ fontSize: 14, fontWeight: 800, marginTop: 6 }} data-testid="fail-story2">{failStory02(plan, result)}</div><div style={{ margin: 10, flexWrap: "wrap", justifyContent: "center", gap: 8 }} className="row"><MonsterWorkButton plan={{ stage: 'stage02', plan }} /><Btn variant="gold" onClick={finish} testId="btn-finish2">アクアバレーへ</Btn></div></Panel>
              : <Panel className="pop"><div className="fail-story" data-testid="fail-story2"><Icon name="hint" size={22} />{failStory02(plan, result)}</div>{tries > 1 && <ul style={{ paddingLeft: 20, margin: '6px 0' }}>{result.hints.map((h, i) => <li key={i}>{h}</li>)}</ul>}{cmp}<Btn variant="gold" onClick={() => { setFocus(weakPart02(plan, result)); setResult(null); }} testId="btn-retry2">作戦ボードで見直す</Btn></Panel>; })()}
            <div className="muted">※架空の学習モデルです。</div>
          </div>
        </div>
      </div>
    </div>
  );
}
