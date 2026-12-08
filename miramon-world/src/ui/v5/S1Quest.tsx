// v5 第1ステージ「消えた食料のなぞ」— detective + logistics. Phases: mystery → interviews → conflicting testimony →
// free causal map → budget plan (predict + evidence) → run and compare (6 axes). Several plans pass.
import { useMemo, useState } from 'react';
import { WriteBox } from '../components/Quiz';
import { Btn } from '../components/common';
import { Icon } from '../components/Icon';
import { sfx } from '../../core/audio';
import { toast } from '../../core/engine';
import { store } from '../../core/store';
import { MONSTER_MAP } from '../../content/monsters';
import type { MonsterId } from '../../core/types';
import {
  S1_BASE, S1_CARDS, S1_CONFLICTS, S1_DATA, S1_GOAL, S1_MAP_CARDS, S1_NODE_LABEL, S1_ROOTS, S1_SITES, S1_TESTIMONY, S1_TRUE_ARROWS,
  S1_FUTURE, checkMap, judgeArrow, s1Evaluate, s1Simulate, s1Stakeholders, s1Valid, type S1Flow, type S1Node,
} from '../../core/v5/s1';
import { predGap, runBlock } from '../../core/v5/state';
import { strengths } from '../../core/v5/eval';
import { ChangePicker, EvalPanel, Hint5, Msg, ReasonPicker, RegionLinkCards, Stepper, Voices } from './common5';
import { AFTER_PROBLEMS, S1_FUTURE_GOAL } from '../../core/v5/regionlinks';
import { doRun, giveKey, QuestShell, useQuest, usePlanInputs } from './questKit';

const LABELS = ['なぞ', '聞きこみ', 'くいちがい', '因果マップ', '作戦', '結果', '発展（任意）'];
const HYPOS = [
  { id: 'farm', label: '畑でつくる量が少ない' },
  { id: 'store', label: '倉庫で傷んでいる' },
  { id: 'truck', label: 'トラックが足りない' },
  { id: 'market', label: '市場ですてている' },
  { id: 'eat', label: 'みんなが前よりたくさん食べる' },
];

export function S1Quest() {
  const { g, q, set, reach } = useQuest('stage01');
  const hasKey = g.save.v4?.regions?.stage01 === 'planApproved' || !!g.save.v4?.approved?.stage01;
  // opened from HQ after clearing ("new problem"): start at the advanced phase
  const [cur, setCur] = useState(g.ui.overlayParams.adv && hasKey && q.plan.length ? 6 : Math.min(q.phase, 5));
  const go = (n: number) => { sfx('click'); reach(n); setCur(n); };
  const found = q.found;
  const owned = (id: string) => !!g.save.monsters[id as MonsterId] && !g.save.monsters[id as MonsterId]!.borrowed;
  return (
    <QuestShell stage="stage01" title="消えた食料のなぞ" labels={LABELS} cur={cur} reached={q.phase} onGo={setCur}>
      {cur === 0 && <Mystery hypo={q.hypo} onHypo={(h) => set((x) => { x.hypo = h; })} onNext={() => go(1)} />}
      {cur === 1 && <Interviews talked={q.talked} found={found} onTalk={(t, d) => set((x) => { if (!x.talked.includes(t)) x.talked.push(t); for (const id of d) if (!x.found.includes(id)) x.found.push(id); })} onNext={() => go(2)} />}
      {cur === 2 && <Conflicts found={found} settled={q.settled} onSettle={(c) => set((x) => { if (!x.settled.includes(c)) x.settled.push(c); })} onNext={() => go(3)} />}
      {cur === 3 && <CauseMap found={found} arrows={q.arrows} hypo={q.hypo} hypoAfter={q.hypoAfter} onArrows={(a) => set((x) => { x.arrows = a; })} onHypoAfter={(h) => set((x) => { x.hypoAfter = h; })}
        onNext={() => { set((x) => { if (!x.discoveries.includes('food:many-causes')) x.discoveries.push('food:many-causes'); }); store.setSave((sv) => { sv.flags['s1.board'] = true; }); go(4); }} />}
      {cur === 4 && <Plan owned={owned} links={g.save.techs} found={found} plan={q.plan} runs={q.runs.length} onPlan={(p) => set((x) => { x.plan = p; })} onRan={() => go(5)} />}
      {cur === 5 && <Result plan={q.plan} lastRun={q.runs[q.runs.length - 1]} priority={q.priority} onPriority={(a) => set((x) => { x.priority = a; })} onRetry={() => setCur(4)} passed={q.passed} hasKey={hasKey} onAdvanced={() => go(6)} />}
      {cur === 6 && <Future1 plan={q.plan} cleared={q.advanced.includes('future')} onClear={() => set((x) => { if (!x.advanced.includes('future')) x.advanced.push('future'); })} onEdit={() => setCur(4)} />}
    </QuestShell>
  );
}
function Mystery({ hypo, onHypo, onNext }: { hypo?: string; onHypo: (h: string) => void; onNext: () => void }) {
  return (
    <>
      <div className="q5-prompt">グリーンランドには 100人が暮らしている。でも、市場に届く野菜は 48人分だけ。食べ物はどこへ消えたのだろう？</div>
      <div className="row" style={{ gap: 12, alignItems: 'stretch' }}>
        <div className="q5-card" style={{ flex: 1 }}><h3>わかっていること</h3><div className="q5-muted">・必要：100人分　・市場に届く：48人分<br />・野菜の値段が上がっている<br />・食べ物は 畑 → 倉庫 → 配送センター → 市場 を通って届く</div></div>
        <div className="q5-card" style={{ flex: 1 }}><h3>最初の仮説（予想）</h3><div className="q5-muted">いちばんの原因はどこだと思う？ あとで調べて確かめるよ。</div>
          <div className="col" style={{ gap: 6, marginTop: 6 }}>{HYPOS.map((h) => <button type="button" key={h.id} className={`q5-pick ${hypo === h.id ? 'sel' : ''}`} onClick={() => { sfx('click'); onHypo(h.id); }} data-testid={`s1-hypo-${h.id}`}>{h.label}</button>)}</div>
        </div>
      </div>
      <Hint5 id="s1.hypo" />
      <div className="row" style={{ justifyContent: 'flex-end' }}><Btn variant="gold" disabled={!hypo} onClick={onNext} testId="q5-next">調査に出かける</Btn></div>
    </>
  );
}

function Interviews({ talked, found, onTalk, onNext }: { talked: string[]; found: string[]; onTalk: (t: string, d: string[]) => void; onNext: () => void }) {
  const [site, setSite] = useState<string>('farm');
  const ts = S1_TESTIMONY.filter((t) => t.site === site);
  const ds = S1_DATA.filter((d) => d.site === site);
  const visited = S1_SITES.filter((s) => S1_TESTIMONY.some((t) => t.site === s.id && talked.includes(t.id)) && S1_DATA.filter((d) => d.site === s.id).every((d) => found.includes(d.id)));
  return (
    <>
      <div className="q5-prompt">5か所で話を聞き、記録（数字）を調べよう。人の話と記録、どちらも大事。</div>
      <div className="row" style={{ gap: 6, flexWrap: 'wrap' }}>{S1_SITES.map((s) => <button type="button" key={s.id} className={`q5-pick ${site === s.id ? 'sel' : visited.includes(s) ? 'ok' : ''}`} onClick={() => { sfx('click'); setSite(s.id); }} data-testid={`s1-site-${s.id}`}><Icon name={s.icon} size={24} />{s.label}{visited.includes(s) ? ' ✓' : ''}</button>)}</div>
      <div className="row" style={{ gap: 12, alignItems: 'stretch' }}>
        <div className="q5-card" style={{ flex: 1 }}>
          <h3>話を聞く</h3>
          {ts.map((t) => (
            <div key={t.id} style={{ marginBottom: 6 }}>
              <span className="q5-tag">{t.view}</span><b>{t.who}</b>
              {talked.includes(t.id) ? <div style={{ fontWeight: 800, fontSize: 17 }} data-testid={`s1-say-${t.id}`}>「{t.text}」{t.claim && <div><span className="q5-tag claim">確かめたい話</span>{t.claim}</div>}</div>
                : <div><button type="button" className="q5-pick" onClick={() => { sfx('ok'); onTalk(t.id, []); }} data-testid={`s1-talk-${t.id}`}>話を聞く</button></div>}
            </div>
          ))}
        </div>
        <div className="q5-card" style={{ flex: 1 }}>
          <h3>記録を調べる</h3>
          {ds.map((d) => found.includes(d.id)
            ? <div key={d.id} className="q5-msg info" style={{ marginBottom: 6 }} data-testid={`s1-data-${d.id}`}><b>{d.title}</b>：{d.text}</div>
            : <button type="button" key={d.id} className="q5-pick" style={{ marginBottom: 6 }} onClick={() => { sfx('clue'); onTalk(ts[0]?.id ?? '', [d.id]); }} data-testid={`s1-find-${d.id}`}>「{d.title}」を調べる</button>)}
        </div>
      </div>
      <div className="row" style={{ justifyContent: 'space-between' }}>
        <span className="chip">調べた場所 {visited.length}/5・記録カード {found.length}/{S1_DATA.length}</span>
        <Btn variant="gold" disabled={visited.length < 5} onClick={onNext} testId="q5-next">話をくらべる</Btn>
      </div>
    </>
  );
}

function Conflicts({ found, settled, onSettle, onNext }: { found: string[]; settled: string[]; onSettle: (c: string) => void; onNext: () => void }) {
  const [msg, setMsg] = useState<Record<string, { ok: boolean; text: string }>>({});
  const name = (id: string) => S1_TESTIMONY.find((t) => t.id === id)!.who;
  return (
    <>
      <div className="q5-prompt">話がくいちがっている！ どの記録を見れば、本当のことがわかる？</div>
      {S1_CONFLICTS.map((c) => (
        <div key={c.id} className="q5-card" data-testid={`s1-conflict-${c.id}`}>
          <div style={{ fontWeight: 900, fontSize: 17 }}>{name(c.a)} ⇔ {name(c.b)}</div>
          <div style={{ fontWeight: 800 }}>{c.question}</div>
          {settled.includes(c.id) ? <Msg kind="ok" testId={`s1-settled-${c.id}`}>{c.answer}</Msg> : (
            <div className="row" style={{ flexWrap: 'wrap', gap: 6, marginTop: 4 }}>
              {S1_DATA.filter((d) => found.includes(d.id)).map((d) => (
                <button type="button" key={d.id} className="q5-pick" data-testid={`s1-settle-${c.id}-${d.id}`} onClick={() => {
                  if (c.settle.includes(d.id)) { sfx('ok'); onSettle(c.id); setMsg((m) => ({ ...m, [c.id]: { ok: true, text: '' } })); }
                  else { sfx('ng'); setMsg((m) => ({ ...m, [c.id]: { ok: false, text: `「${d.title}」だけでは、この2人のどちらが正しいかは決められない。2人が話している「もの」の数字は？` } })); }
                }}>{d.title}<small>{d.value}</small></button>
              ))}
            </div>
          )}
          {msg[c.id] && !msg[c.id].ok && !settled.includes(c.id) && <Msg kind="ng">{msg[c.id].text}</Msg>}
        </div>
      ))}
      <Hint5 id="s1.conflict" />
      <div className="row" style={{ justifyContent: 'flex-end' }}><Btn variant="gold" disabled={settled.length < S1_CONFLICTS.length} onClick={onNext} testId="q5-next">原因をつなげる</Btn></div>
    </>
  );
}

const POS: Record<string, [number, number]> = {
  rain: [10, 14], water: [36, 14], labor: [10, 38], grow: [60, 26], cold: [10, 62], spoil: [36, 62], ugly: [36, 86], few: [76, 52], price: [92, 30], cantbuy: [92, 80], eatmore: [62, 86],
};
const COLOR = { proven: '#2f9e44', shortcut: '#2f9e44', needProof: '#f08c00', noEvidence: '#e03131' } as const;
function CauseMap({ found, arrows, hypo, hypoAfter, onArrows, onHypoAfter, onNext }: { found: string[]; arrows: { from: string; to: string }[]; hypo?: string; hypoAfter?: string; onArrows: (a: { from: string; to: string }[]) => void; onHypoAfter: (h: string) => void; onNext: () => void }) {
  const [from, setFrom] = useState<string | null>(null);
  const chk = checkMap(S1_TRUE_ARROWS, arrows, found, S1_ROOTS, 'few');
  const W = 860; const H = 380;
  const click = (id: string) => {
    if (!from) { setFrom(id); sfx('click'); return; }
    if (from === id) { setFrom(null); return; }
    if (arrows.some((a) => a.from === from && a.to === id)) { setFrom(null); return; }
    sfx('link');
    onArrows([...arrows, { from, to: id }].slice(-30));
    setFrom(null);
  };
  return (
    <>
      <div className="q5-prompt">原因 → 結果 の矢印を自由につなごう。カードを2つ順番にタップすると矢印になるよ（矢印をタップすると消える）。</div>
      <div className="q5-map" style={{ width: W, height: H }} data-testid="s1-map">
        <svg width={W} height={H}>
          <defs>{Object.entries(COLOR).map(([k, c]) => <marker key={k} id={`ah-${k}`} viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0 L10 5 L0 10 z" fill={c} /></marker>)}</defs>
          {arrows.map((a, i) => {
            const [x1, y1] = POS[a.from] ?? [0, 0]; const [x2, y2] = POS[a.to] ?? [0, 0];
            const v = judgeArrow(S1_TRUE_ARROWS, a.from, a.to, found);
            const X1 = (x1 / 100) * W, Y1 = (y1 / 100) * H, X2 = (x2 / 100) * W, Y2 = (y2 / 100) * H;
            const d = Math.hypot(X2 - X1, Y2 - Y1) || 1; const k = 80 / d;
            const ex = X2 - (X2 - X1) * k, ey = Y2 - (Y2 - Y1) * k * 0.4;
            return <g key={i} data-testid={`s1-arrow-${a.from}-${a.to}`} data-verdict={v}>
              <line x1={X1} y1={Y1} x2={ex} y2={ey} stroke={COLOR[v]} strokeWidth={5} strokeDasharray={v === 'proven' ? undefined : '10 6'} markerEnd={`url(#ah-${v})`} />
              <line className="hit" x1={X1} y1={Y1} x2={ex} y2={ey} stroke="transparent" strokeWidth={22} onClick={() => { sfx('click'); onArrows(arrows.filter((_, j) => j !== i)); }} />
            </g>;
          })}
        </svg>
        {S1_MAP_CARDS.map((c) => <button type="button" key={c.id} className={`q5-node ${c.kind} ${from === c.id ? 'from' : ''}`} style={{ left: `${POS[c.id][0]}%`, top: `${POS[c.id][1]}%` }} onClick={() => click(c.id)} data-testid={`s1-node-${c.id}`}>{c.text}</button>)}
      </div>
      <div className="q5-legend"><span><i style={{ borderColor: COLOR.proven }} />証拠がある</span><span><i style={{ borderColor: COLOR.shortcut, borderTopStyle: 'dashed' }} />とちゅうを飛ばした矢印（OK）</span><span><i style={{ borderColor: COLOR.needProof, borderTopStyle: 'dashed' }} />まだ証拠カードがない</span><span><i style={{ borderColor: COLOR.noEvidence, borderTopStyle: 'dashed' }} />調べた記録では説明できない</span></div>
      <Msg kind={chk.ready ? 'ok' : 'info'} testId="s1-map-status">「店に並ぶ量が少ない」につながった原因：{chk.rootsLinked.length}つ（{chk.rootsLinked.map((r) => S1_MAP_CARDS.find((c) => c.id === r)!.text).join('・') || 'まだない'}）。{chk.ready ? '原因が1つではないことが見えてきた！' : '3つ以上の原因を、証拠のある矢印でつなげよう。'}{chk.noEvidence ? `　説明できない矢印が ${chk.noEvidence}本ある。` : ''}</Msg>
      {chk.ready && (
        <div className="q5-card">
          <div style={{ fontWeight: 900 }}>最初の仮説は「{HYPOS.find((h) => h.id === hypo)?.label ?? '—'}」。調べたあとの考えは？</div>
          <div className="row" style={{ flexWrap: 'wrap', gap: 6 }}>
            {[{ id: 'many', label: '原因はいくつもある（流れの何か所かが弱い）' }, ...HYPOS.filter((h) => h.id !== 'eat')].map((h) => <button type="button" key={h.id} className={`q5-pick ${hypoAfter === h.id ? 'sel' : ''}`} onClick={() => onHypoAfter(h.id)} data-testid={`s1-after-${h.id}`}>{h.label}</button>)}
          </div>
        </div>
      )}
      <Hint5 id="s1.map" />
      <div className="row" style={{ justifyContent: 'flex-end' }}><Btn variant="gold" disabled={!chk.ready || !hypoAfter} onClick={onNext} testId="q5-next">作戦を立てる</Btn></div>
    </>
  );
}

const NODE_ORDER: S1Node[] = ['water', 'farm', 'store', 'truck', 'market'];
export function FlowS1({ f, title, goal = S1_GOAL }: { f: S1Flow; title: string; goal?: number }) {
  const W = 900; const H = 170;
  const pts = [
    { label: '水', v: f.water, loss: 0 },
    { label: '畑（つくる）', v: f.produced, loss: 0 },
    { label: '倉庫（保存）', v: f.stored + f.direct, loss: f.lossStore },
    { label: '配送（運ぶ）', v: f.delivered, loss: f.lossTruck },
    { label: '食卓（食べる）', v: f.eaten, loss: f.lossMarket },
  ];
  return (
    <div className="q5-card" data-testid="s1-flow">
      <h3>{title}</h3>
      <svg className="q5-flow" viewBox={`0 0 ${W} ${H}`}>
        {pts.map((p, i) => {
          const x = 90 + i * 180;
          return <g key={i}>
            {i < pts.length - 1 && <line x1={x + 40} y1={60} x2={x + 140} y2={60} stroke="#4aa3ff" strokeWidth={Math.max(4, Math.min(40, pts[i + 1].v * 0.36))} strokeLinecap="round" opacity={0.8} />}
            <circle cx={x} cy={60} r={36} fill="#fffdf6" stroke="#1c2340" strokeWidth={4} />
            <text x={x} y={68} textAnchor="middle" fontSize={26} fontWeight={900}>{p.v}</text>
            <text x={x} y={120} textAnchor="middle" fontSize={17} fontWeight={800}>{p.label}</text>
            {p.loss > 0 && <text x={x} y={148} textAnchor="middle" fontSize={16} fontWeight={900} fill="#e03131">へった {p.loss}</text>}
          </g>;
        })}
      </svg>
      <div className="q5-muted">単位：人分／日。必要 {f.demand}人分・目標 {goal}人分。</div>
    </div>
  );
}

function Plan({ owned, links, found, plan, runs, onPlan, onRan }: { owned: (id: string) => boolean; links: string[]; found: string[]; plan: string[]; runs: number; onPlan: (p: string[]) => void; onRan: () => void }) {
  const inp = usePlanInputs();
  const cost = plan.reduce((a, id) => a + (S1_CARDS.find((c) => c.id === id)?.cost ?? 0), 0);
  const base = useMemo(() => s1Simulate([]), []);
  const cards = S1_DATA.filter((d) => found.includes(d.id)).map((d) => ({ id: d.id, title: d.title, text: d.value ?? d.text }));
  const toggle = (id: string) => {
    const c = S1_CARDS.find((x) => x.id === id)!;
    if (plan.includes(id)) { onPlan(plan.filter((x) => x !== id)); return; }
    const next = [...plan, id];
    const v = s1Valid(next, owned, links);
    if (!v.ok) { sfx('ng'); toast(v.why ?? 'えらべない'); return; }
    if (c.cost + cost > S1_BASE.budget) { sfx('ng'); toast('予算 120ミラ をこえてしまう'); return; }
    sfx('click'); onPlan(next);
  };
  const block = runBlock({ runs: new Array(runs).fill(0) as never }, { pred: inp.pred, reasons: inp.reasons, change: inp.change });
  const run = () => {
    if (block || !inp.weak) return;
    const ev = s1Evaluate(plan);
    const ok = doRun('stage01', { at: Date.now(), plan: [...plan], pred: { value: inp.pred!, weak: inp.weak }, reasons: inp.reasons, change: inp.change ?? undefined, result: { value: ev.flow.eaten, pass: ev.pass, weak: ev.flow.bottleneck, stars: ev.axes.map((a) => a.stars) } });
    if (ok) { sfx('fanfare'); inp.reset(); onRan(); }
  };
  return (
    <>
      <div className="q5-prompt">予算 {S1_BASE.budget}ミラで、流れの弱いところを直そう。いくつ選んでもいい（同じミラモンは1つの仕事だけ）。</div>
      <FlowS1 f={base} title="今の流れ（何もしないとき）" />
      <div className="row" style={{ gap: 8, alignItems: 'center' }}>
        <span style={{ fontWeight: 900 }}>予算 {cost}/{S1_BASE.budget}ミラ</span>
        <div className={`q5-budget ${cost > S1_BASE.budget ? 'over' : ''}`} style={{ flex: 1 }}><div style={{ width: `${Math.min(100, (cost / S1_BASE.budget) * 100)}%` }} /></div>
      </div>
      <div className="row" style={{ gap: 8, alignItems: 'flex-start' }}>
        {NODE_ORDER.map((n) => (
          <div key={n} className="col" style={{ flex: 1, gap: 6, minWidth: 0 }}>
            <b style={{ textAlign: 'center' }}>{S1_NODE_LABEL[n]}</b>
            {S1_CARDS.filter((c) => c.node === n && (!c.link || links.includes(c.link))).map((c) => {
              const lock = !!c.mon && !owned(c.mon);
              return (
                <button type="button" key={c.id} className={`q5-pick ${plan.includes(c.id) ? 'sel' : ''}`} disabled={lock} onClick={() => toggle(c.id)} data-testid={`s1-card-${c.id}`} style={{ fontSize: 15 }}>
                  {c.label}<small>{lock ? `${MONSTER_MAP[c.mon as MonsterId]?.name ?? ''}はまだ仲間じゃない` : `${c.effect}／${c.cost}ミラ・維持 ${c.upkeep}`}</small>
                </button>
              );
            })}
          </div>
        ))}
      </div>
      <div className="q5-card" data-testid="s1-predict">
        <h3>実行する前に予想しよう</h3>
        <div className="row" style={{ gap: 16, flexWrap: 'wrap' }}>
          <span style={{ fontWeight: 900 }}>食べられる量は？ <Stepper value={inp.pred} onChange={inp.setPred} step={5} max={100} unit="人分" testId="s1-pred" /></span>
          <span style={{ fontWeight: 900 }}>まだいちばん弱いところは？</span>
          {NODE_ORDER.map((n) => <button type="button" key={n} className={`q5-pick ${inp.weak === n ? 'sel' : ''}`} onClick={() => inp.setWeak(n)} data-testid={`s1-weak-${n}`}>{S1_NODE_LABEL[n]}</button>)}
        </div>
        <ReasonPicker cards={cards} sel={inp.reasons} onChange={inp.setReasons} />
        {runs > 0 && <ChangePicker value={inp.change} onChange={inp.setChange} />}
        <div className="row" style={{ justifyContent: 'space-between', marginTop: 6 }}>
          <span className="q5-muted" data-testid="s1-block">{block ?? (!inp.weak ? '弱いところの予想も選ぼう' : '準備OK！')}</span>
          <Btn variant="gold" disabled={!!block || !inp.weak || !plan.length} onClick={run} testId="s1-run">この作戦で実行！</Btn>
        </div>
      </div>
      <Hint5 id="s1.plan" />
    </>
  );
}

function Result({ plan, lastRun, priority, onPriority, onRetry, passed, hasKey, onAdvanced }: { plan: string[]; lastRun?: { pred: { value: number; weak?: string }; result: { value: number; pass: boolean; weak: string } }; priority?: string; onPriority: (a: string) => void; onRetry: () => void; passed: boolean; hasKey: boolean; onAdvanced: () => void }) {
  const ev = s1Evaluate(plan);
  const [keyed, setKeyed] = useState(hasKey);
  if (!lastRun) return <Msg kind="info">まだ実行していないよ。</Msg>;
  const gap = predGap(lastRun.pred.value, lastRun.result.value);
  return (
    <>
      <div className="q5-prompt" data-testid="s1-result">{ev.pass ? '食べ物が みんなに届きはじめた！' : 'まだ足りない……。どこで止まっている？'}</div>
      <FlowS1 f={ev.flow} title="この作戦の流れ" />
      <div className="q5-cmp">
        <div data-testid="s1-cmp-pred">予想：<span className="big">{lastRun.pred.value}</span>人分・弱いところ「{S1_NODE_LABEL[(lastRun.pred.weak ?? 'water') as S1Node]}」</div>
        <div data-testid="s1-cmp-real">結果：<span className="big">{lastRun.result.value}</span>人分・弱いところ「{S1_NODE_LABEL[ev.flow.bottleneck]}」<br /><span className="q5-muted">{gap.label}{lastRun.pred.weak === ev.flow.bottleneck ? '・弱いところの予想が当たった' : ''}</span></div>
      </div>
      <div className="q5-card"><h3>立場ごとの声</h3><Voices list={s1Stakeholders(ev.flow, plan)} /></div>
      <EvalPanel ev={ev} priority={priority} onPriority={onPriority} />
      <WriteBox eventId="write:stage01.choose" stage="stage01" prompt="作戦をくらべて、なぜこの作戦にした？ 次に同じ問題が起きたら、どうする？" compact />
      {priority && <Msg kind="info">★が多かったのは：{strengths(ev).map((a) => ({ solve: '解決度', cost: '費用', people: '住民への影響', future: '将来への備え', env: '環境', sustain: '続けやすさ' })[a]).join('・')}。大切にしたことと、結果はそろっていたかな？</Msg>}
      <div className="row" style={{ justifyContent: 'space-between' }}>
        <Btn icon="back" onClick={onRetry} testId="s1-retry">作戦を見直す</Btn>
        {(ev.pass || passed) && !keyed && <Btn variant="gold" disabled={!ev.pass} onClick={() => { if (giveKey('stage01', plan, { 食べられる量: ev.flow.eaten, 費用: ev.flow.cost })) setKeyed(true); }} testId="s1-key">この作戦で鍵を受けとる</Btn>}
        {keyed && <Msg kind="ok" testId="s1-keyed">作戦の鍵を持っている。本部から「作戦の鍵でボスに挑む」へ。ほかの作戦もためして くらべてもいいよ。</Msg>}
        {keyed && <Btn variant="blue" onClick={onAdvanced} testId="s1-adv">発展：未来の年をためす（任意）</Btn>}
      </div>
    </>
  );
}

/** Post-clear / advanced problem: the same plan in a harder year (more people, less rain). Optional. */
function Future1({ plan, cleared, onClear, onEdit }: { plan: string[]; cleared: boolean; onClear: () => void; onEdit: () => void }) {
  const p = AFTER_PROBLEMS.find((x) => x.id === 'ap_s1_future')!;
  const [ran, setRan] = useState(false);
  const f = s1Simulate(plan, S1_FUTURE);
  const ok = f.eaten >= S1_FUTURE_GOAL;
  return (
    <>
      <div className="q5-prompt">{p.title}：{p.text}</div>
      {!ran ? (
        <div className="row" style={{ gap: 8 }}>
          <Btn variant="gold" onClick={() => { setRan(true); if (ok) { sfx('fanfare'); onClear(); } else sfx('ng'); }} testId="s1-fut-run">今の作戦でためす</Btn>
          <Btn icon="back" onClick={onEdit} testId="s1-fut-edit">作戦を見直す</Btn>
        </div>
      ) : (
        <>
          <FlowS1 f={f} title="未来の年の流れ" goal={S1_FUTURE_GOAL} />
          <Msg kind={ok ? 'ok' : 'ng'} testId="s1-fut-res">{ok ? `${f.eaten}人分 食べられた！ 水や品種、保存の工夫が、条件が悪い年のそなえになった。` : `${f.eaten}人分（目標 ${S1_FUTURE_GOAL}）。いちばん弱いのは「${S1_NODE_LABEL[f.bottleneck]}」。雨がへると、どこが先に足りなくなる？`}</Msg>
          <div className="row" style={{ gap: 8 }}><Btn onClick={() => setRan(false)} testId="s1-fut-again">もう一度</Btn><Btn icon="back" onClick={onEdit}>作戦を見直す</Btn></div>
        </>
      )}
      {cleared && <Msg kind="info" testId="s1-fut-cleared">発展ミッション クリアずみ</Msg>}
      <RegionLinkCards stage="stage01" />
    </>
  );
}
