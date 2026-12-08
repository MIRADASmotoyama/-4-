// v5 第2ステージ「水の道をつくれ」— experiment + infrastructure design + allocation, then advanced missions
// (population growth / a week without rain). Different play from stage 1: test water, order purification, design the network.
import { useState } from 'react';
import { WriteBox } from '../components/Quiz';
import { Btn } from '../components/common';
import { sfx } from '../../core/audio';
import { toast } from '../../core/engine';
import { store } from '../../core/store';
import { MONSTER_MAP } from '../../content/monsters';
import type { MonsterId } from '../../core/types';
import { S2_BASE, S2_CARDS, S2_PART_LABEL, S2_SAMPLES, S2_SCENARIO, S2_STEPS, purifyOrder, s2Evaluate, s2Simulate, s2Solved, s2Stakeholders, s2Valid, type S2Flow, type S2Order, type S2Part, type S2Scenario } from '../../core/v5/s2';
import { predGap, runBlock } from '../../core/v5/state';
import { ChangePicker, EvalPanel, Hint5, Msg, OrderList, RegionLinkCards, ReasonPicker, Stepper, Voices } from './common5';
import { doRun, giveKey, QuestShell, useQuest, usePlanInputs } from './questKit';

const LABELS = ['問題', '水の実験', '使う人', '水の道の設計', '結果', '発展ミッション'];
const HYPOS = [
  { id: 'amount', label: '川の水の量が足りない' },
  { id: 'quality', label: '水がにごっていて飲めない' },
  { id: 'leak', label: '運ぶとちゅうでもれている' },
  { id: 'use', label: 'みんなが水を使いすぎている' },
];
/** Evidence cards for the reason picker (found in this quest). */
const EVID: Record<string, { title: string; text: string }> = {
  x_river: { title: '川の水', text: '120 あるが にごっている' },
  x_spring: { title: 'わき水', text: '40・すきとおっている' },
  x_rain: { title: '雨水', text: '雨の日だけ 20・畑や工場なら使える' },
  x_order: { title: '浄水の実験', text: 'しずめる→こす→消毒 で飲める水に' },
  x_leak: { title: '古い水道管', text: '送った水の半分がもれる' },
  x_need: { title: '使う人の調査', text: '家庭40（飲める水）・畑30・工場20' },
};
const PARTS: S2Part[] = ['source', 'clean', 'pipe', 'tank', 'reuse', 'use'];

export function S2Quest() {
  const { g, q, set, reach } = useQuest('stage02');
  const [cur, setCur] = useState(g.ui.overlayParams.adv && !!g.save.v4?.approved?.stage02 && q.plan.length ? 5 : Math.min(q.phase, 5));
  const go = (n: number) => { sfx('click'); reach(n); setCur(n); };
  const owned = (id: string) => !!g.save.monsters[id as MonsterId] && !g.save.monsters[id as MonsterId]!.borrowed;
  const addFound = (ids: string[]) => set((x) => { for (const id of ids) if (!x.found.includes(id)) x.found.push(id); });
  return (
    <QuestShell stage="stage02" title="水の道をつくれ" labels={LABELS} cur={cur} reached={q.phase} onGo={setCur}>
      {cur === 0 && (
        <>
          <div className="q5-prompt">アクアバレーの川には水がたっぷりあるのに、村の人は安全な水が飲めない。なぜだろう？</div>
          <div className="q5-card"><h3>わかっていること</h3><div className="q5-muted">・井戸がかれた　・川の水は茶色くにごっている　・おなかをこわす人がいる<br />・水は「水源 → 浄水 → 水道管 → 家・畑・工場」と流れる</div></div>
          <div className="q5-card"><h3>最初の仮説</h3><div className="row" style={{ flexWrap: 'wrap', gap: 6 }}>{HYPOS.map((h) => <button type="button" key={h.id} className={`q5-pick ${q.hypo === h.id ? 'sel' : ''}`} onClick={() => set((x) => { x.hypo = h.id; })} data-testid={`s2-hypo-${h.id}`}>{h.label}</button>)}</div></div>
          <div className="row" style={{ justifyContent: 'flex-end' }}><Btn variant="gold" disabled={!q.hypo} onClick={() => { addFound(['x_leak']); go(1); }} testId="q5-next">水を調べる</Btn></div>
        </>
      )}
      {cur === 1 && <Experiment found={q.found} tried={q.experiment ?? []} onFound={addFound} onTry={(o) => set((x) => { x.experiment = [...(x.experiment ?? []), o].slice(-6); })} onNext={() => { set((x) => { if (!x.discoveries.includes('water:quality')) x.discoveries.push('water:quality'); }); go(2); }} />}
      {cur === 2 && <Users onNext={() => { addFound(['x_need']); store.setSave((s) => { s.flags['s2.board'] = true; }); go(3); }} />}
      {cur === 3 && <Design owned={owned} links={g.save.techs} found={q.found} plan={q.plan} order={(q.order?.[0] as S2Order) ?? 'farm'} runs={q.runs.filter((r) => !r.scenario || r.scenario === 'normal').length} scenario="normal"
        onPlan={(p) => set((x) => { x.plan = p; })} onOrder={(o) => set((x) => { x.order = [o]; })} onRan={() => go(4)} />}
      {cur === 4 && <Result2 plan={q.plan} order={(q.order?.[0] as S2Order) ?? 'farm'} run={q.runs.filter((r) => !r.scenario || r.scenario === 'normal').slice(-1)[0]} priority={q.priority} onPriority={(a) => set((x) => { x.priority = a; })}
        onRetry={() => setCur(3)} onAdvanced={() => go(5)} hasKey={!!g.save.v4?.approved?.stage02} />}
      {cur === 5 && <Advanced owned={owned} links={g.save.techs} found={q.found} plan={q.plan} order={(q.order?.[0] as S2Order) ?? 'farm'} runs={q.runs} cleared={q.advanced}
        onPlan={(p) => set((x) => { x.plan = p; })} onClear={(sc) => set((x) => { if (!x.advanced.includes(sc)) x.advanced.push(sc); if (!x.discoveries.includes(`water:${sc}`)) x.discoveries.push(`water:${sc}`); })} />}
    </QuestShell>
  );
}

function Experiment({ found, tried, onFound, onTry, onNext }: { found: string[]; tried: string[]; onFound: (ids: string[]) => void; onTry: (o: string) => void; onNext: () => void }) {
  const [order, setOrder] = useState<string[]>(['filter', 'settle', 'disinfect']);
  const [res, setRes] = useState<ReturnType<typeof purifyOrder> | null>(null);
  const [pred, setPred] = useState<number | null>(null);
  const tested = S2_SAMPLES.filter((s) => found.includes(`x_${s.id}`));
  return (
    <>
      <div className="q5-prompt">3つの水を調べて、にごった川の水を飲める水にする方法を実験しよう。</div>
      <div className="row" style={{ gap: 8, alignItems: 'stretch' }}>
        {S2_SAMPLES.map((s) => (
          <div key={s.id} className="q5-card" style={{ flex: 1 }}>
            <h3>{s.label}</h3><div className="q5-muted">見た目：{s.look}<br />量：{s.amount}</div>
            {found.includes(`x_${s.id}`) ? <Msg kind="info" testId={`s2-test-${s.id}`}>{s.test}</Msg> : <button type="button" className="q5-pick" onClick={() => { sfx('clue'); onFound([`x_${s.id}`]); }} data-testid={`s2-sample-${s.id}`}>水質を調べる</button>}
          </div>
        ))}
      </div>
      {tested.length === 3 && (
        <div className="q5-card">
          <h3>浄水の実験：川の水をきれいにする順番</h3>
          <div className="row" style={{ gap: 12, alignItems: 'flex-start' }}>
            <div style={{ flex: 1 }}><OrderList items={S2_STEPS.map((x) => ({ id: x.id, label: `${x.label}：${x.why}` }))} order={order} onChange={(o) => { setOrder(o); setRes(null); setPred(null); }} testId="s2-ord" /></div>
            <div style={{ width: 300 }}>
              <div style={{ fontWeight: 900 }}>予想：この順番で、水はどうなる？</div>
              {[{ v: 3, l: '飲める水になる' }, { v: 2, l: '畑なら使える' }, { v: 1, l: 'にごったまま' }].map((o) => <button type="button" key={o.v} className={`q5-pick ${pred === o.v ? 'sel' : ''}`} style={{ width: '100%', marginTop: 4 }} onClick={() => setPred(o.v)} data-testid={`s2-exp-pred-${o.v}`}>{o.l}</button>)}
              <Btn variant="blue" disabled={pred === null} onClick={() => { const r = purifyOrder(order); setRes(r); onTry(order.join('>')); if (r.quality === 3) onFound(['x_order']); sfx(r.quality === 3 ? 'ok' : 'ng'); }} testId="s2-exp-run">実験する</Btn>
            </div>
          </div>
          {res && <Msg kind={res.quality === 3 ? 'ok' : 'ng'} testId="s2-exp-res">{res.text}（予想は{pred === res.quality ? '当たった' : 'はずれた'}）</Msg>}
          <div className="q5-muted">ためした順番：{tried.length ? tried.map((t) => t.split('>').map((x) => S2_STEPS.find((s) => s.id === x)?.label.split('（')[0]).join('→')).join('／') : 'まだない'}</div>
        </div>
      )}
      <Hint5 id="s2.exp" />
      <div className="row" style={{ justifyContent: 'flex-end' }}><Btn variant="gold" disabled={!found.includes('x_order')} onClick={onNext} testId="q5-next">使う人を調べる</Btn></div>
    </>
  );
}

const USERS = [
  { id: 'homes', label: '家庭', need: 40, note: '飲む・料理・おふろ' },
  { id: 'farm', label: '畑', need: 30, note: '作物の水やり' },
  { id: 'factory', label: '工場', need: 20, note: '機械を冷やす・洗う' },
];
function Users({ onNext }: { onNext: () => void }) {
  const [m, setM] = useState<Record<string, string>>({});
  const [msg, setMsg] = useState<{ ok: boolean; t: string } | null>(null);
  const check = () => {
    const ok = m.homes === 'drink' && m.farm === 'other' && (m.factory === 'other' || m.factory === 'drink');
    setMsg(ok ? { ok, t: '飲む水は「質」が大事。畑や工場は、にごりを少し取った水や再利用の水でも使える。だから水の「質」で分けて送れる。' } : { ok, t: 'それぞれ、何に水を使うかを見よう。のどに入る水は？' });
    sfx(ok ? 'ok' : 'ng');
  };
  return (
    <>
      <div className="q5-prompt">村で水を使う人は3つ。どんな水が必要？</div>
      <div className="row" style={{ gap: 8 }}>
        {USERS.map((u) => (
          <div key={u.id} className="q5-card" style={{ flex: 1 }}>
            <h3>{u.label}：{u.need}</h3><div className="q5-muted">{u.note}</div>
            <div className="col" style={{ gap: 4, marginTop: 6 }}>{[{ id: 'drink', l: '飲める水が必要' }, { id: 'other', l: '畑・工場用の水でもよい' }].map((o) => <button type="button" key={o.id} className={`q5-pick ${m[u.id] === o.id ? 'sel' : ''}`} onClick={() => setM((x) => ({ ...x, [u.id]: o.id }))} data-testid={`s2-user-${u.id}-${o.id}`}>{o.l}</button>)}</div>
          </div>
        ))}
      </div>
      <Btn variant="blue" disabled={Object.keys(m).length < 3} onClick={check} testId="s2-users-check">たしかめる</Btn>
      {msg && <Msg kind={msg.ok ? 'ok' : 'ng'} testId="s2-users-msg">{msg.t}</Msg>}
      <div className="row" style={{ justifyContent: 'flex-end' }}><Btn variant="gold" disabled={!msg?.ok} onClick={onNext} testId="q5-next">水の道を設計する</Btn></div>
    </>
  );
}

export function FlowS2({ f, title }: { f: S2Flow; title: string }) {
  const W = 900; const H = 200;
  const wid = (v: number) => Math.max(3, Math.min(34, v * 0.3));
  return (
    <div className="q5-card" data-testid="s2-flow">
      <h3>{title}（{S2_SCENARIO[f.scenario].label}）</h3>
      <svg className="q5-flow" viewBox={`0 0 ${W} ${H}`}>
        <line x1={110} y1={70} x2={330} y2={70} stroke="#2a8cff" strokeWidth={wid(f.drink + f.lost / 2)} strokeLinecap="round" />
        <line x1={110} y1={140} x2={330} y2={140} stroke="#a0793d" strokeWidth={wid(f.other)} strokeLinecap="round" />
        <line x1={370} y1={70} x2={600} y2={50} stroke="#2a8cff" strokeWidth={wid(f.homes)} strokeLinecap="round" />
        <line x1={370} y1={90} x2={600} y2={110} stroke="#5bb0ff" strokeWidth={wid(f.farm)} strokeLinecap="round" />
        <line x1={370} y1={140} x2={600} y2={165} stroke="#a0793d" strokeWidth={wid(f.factory)} strokeLinecap="round" />
        <text x={60} y={76} fontSize={18} fontWeight={900} textAnchor="middle">飲める水</text>
        <text x={60} y={146} fontSize={18} fontWeight={900} textAnchor="middle">畑・工場用</text>
        <text x={350} y={40} fontSize={16} fontWeight={900} textAnchor="middle" fill="#e03131">もれ {Math.round(f.leak * 100)}%（{f.lost} むだ）</text>
        {[{ y: 50, l: '家庭', v: f.homes, n: f.homesNeed }, { y: 110, l: '畑', v: f.farm, n: f.farmNeed }, { y: 165, l: '工場', v: f.factory, n: f.factoryNeed }].map((u) => (
          <g key={u.l}><text x={620} y={u.y + 6} fontSize={20} fontWeight={900}>{u.l} {u.v}/{u.n}</text><text x={800} y={u.y + 6} fontSize={20} fontWeight={900} fill={u.v >= u.n ? '#2f9e44' : '#e03131'}>{u.v >= u.n ? '足りた' : '足りない'}</text></g>
        ))}
        {f.reuse > 0 && <text x={470} y={195} fontSize={15} fontWeight={800} textAnchor="middle">再利用の水 {f.reuse}</text>}
        {f.tankUsed > 0 && <text x={220} y={195} fontSize={15} fontWeight={800} textAnchor="middle">タンクから {f.tankUsed}</text>}
      </svg>
    </div>
  );
}

function CardsS2({ owned, links, plan, onPlan }: { owned: (id: string) => boolean; links: string[]; plan: string[]; onPlan: (p: string[]) => void }) {
  const cost = plan.reduce((a, id) => a + (S2_CARDS.find((c) => c.id === id)?.cost ?? 0), 0);
  const toggle = (id: string) => {
    const c = S2_CARDS.find((x) => x.id === id)!;
    if (plan.includes(id)) { onPlan(plan.filter((x) => x !== id)); return; }
    let next = [...plan, id];
    if (c.leakTo !== undefined) next = next.filter((x) => x === id || S2_CARDS.find((y) => y.id === x)?.leakTo === undefined);
    const v = s2Valid(next, owned, links);
    if (!v.ok) { sfx('ng'); toast(v.why ?? 'えらべない'); return; }
    if (next.reduce((a, x) => a + (S2_CARDS.find((y) => y.id === x)?.cost ?? 0), 0) > S2_BASE.budget) { sfx('ng'); toast(`予算 ${S2_BASE.budget}ミラ をこえてしまう`); return; }
    sfx('click'); onPlan(next);
  };
  return (
    <>
      <div className="row" style={{ gap: 8, alignItems: 'center' }}>
        <span style={{ fontWeight: 900 }}>予算 {cost}/{S2_BASE.budget}ミラ</span>
        <div className="q5-budget" style={{ flex: 1 }}><div style={{ width: `${Math.min(100, (cost / S2_BASE.budget) * 100)}%` }} /></div>
      </div>
      <div className="row" style={{ gap: 8, alignItems: 'flex-start' }}>
        {PARTS.map((p) => (
          <div key={p} className="col" style={{ flex: 1, gap: 6, minWidth: 0 }}>
            <b style={{ textAlign: 'center' }}>{S2_PART_LABEL[p]}</b>
            {S2_CARDS.filter((c) => c.part === p && (!c.link || links.includes(c.link))).map((c) => {
              const lock = !!c.mon && !owned(c.mon);
              return <button type="button" key={c.id} className={`q5-pick ${plan.includes(c.id) ? 'sel' : ''}`} disabled={lock} onClick={() => toggle(c.id)} data-testid={`s2-card-${c.id}`} style={{ fontSize: 14 }}>{c.label}<small>{lock ? `${MONSTER_MAP[c.mon as MonsterId]?.name ?? ''}はまだ仲間じゃない` : `${c.effect}／${c.cost}ミラ・維持 ${c.upkeep}`}</small></button>;
            })}
          </div>
        ))}
      </div>
    </>
  );
}

function Design({ owned, links, found, plan, order, runs, scenario, onPlan, onOrder, onRan }: { owned: (id: string) => boolean; links: string[]; found: string[]; plan: string[]; order: S2Order; runs: number; scenario: S2Scenario; onPlan: (p: string[]) => void; onOrder: (o: S2Order) => void; onRan: () => void }) {
  const inp = usePlanInputs();
  const cards = Object.entries(EVID).filter(([id]) => found.includes(id)).map(([id, c]) => ({ id, ...c }));
  const block = runBlock({ runs: new Array(runs).fill(0) as never }, { pred: inp.pred, reasons: inp.reasons, change: inp.change });
  const run = () => {
    if (block) return;
    const ev = s2Evaluate(plan, order, scenario);
    if (doRun('stage02', { at: Date.now(), plan: [...plan], order: [order], scenario, pred: { value: inp.pred! }, reasons: inp.reasons, change: inp.change ?? undefined, result: { value: ev.flow.homes, pass: ev.pass, weak: ev.flow.weak, stars: ev.axes.map((a) => a.stars) } })) { sfx('fanfare'); inp.reset(); onRan(); }
  };
  return (
    <>
      <div className="q5-prompt">水源から家・畑・工場までの「水の道」を設計しよう。設置の費用だけでなく、毎月の維持費も見よう。</div>
      <FlowS2 f={s2Simulate([], scenario)} title="今の水の道（何もしないとき）" />
      <CardsS2 owned={owned} links={links} plan={plan} onPlan={onPlan} />
      <div className="q5-card">
        <div style={{ fontWeight: 900 }}>畑と工場、水が足りないときに先に送るのは？</div>
        <div className="row" style={{ gap: 6 }}>{([['farm', '畑を先に（食べ物）'], ['factory', '工場を先に（仕事）']] as const).map(([id, l]) => <button type="button" key={id} className={`q5-pick ${order === id ? 'sel' : ''}`} onClick={() => onOrder(id)} data-testid={`s2-order-${id}`}>{l}</button>)}</div>
      </div>
      <div className="q5-card" data-testid="s2-predict">
        <h3>実行する前に予想しよう</h3>
        <span style={{ fontWeight: 900 }}>家庭に届く「飲める水」は？（必要 {S2_SCENARIO[scenario].homes}） <Stepper value={inp.pred} onChange={inp.setPred} step={5} max={80} testId="s2-pred" /></span>
        <ReasonPicker cards={cards} sel={inp.reasons} onChange={inp.setReasons} />
        {runs > 0 && <ChangePicker value={inp.change} onChange={inp.setChange} />}
        <div className="row" style={{ justifyContent: 'space-between', marginTop: 6 }}>
          <span className="q5-muted" data-testid="s2-block">{block ?? '準備OK！'}</span>
          <Btn variant="gold" disabled={!!block || !plan.length} onClick={run} testId="s2-run">水を流してみる！</Btn>
        </div>
      </div>
      <Hint5 id={scenario === 'normal' ? 's2.plan' : 's2.adv'} />
    </>
  );
}

function Result2({ plan, order, run, priority, onPriority, onRetry, onAdvanced, hasKey }: { plan: string[]; order: S2Order; run?: { pred: { value: number }; result: { value: number } }; priority?: string; onPriority: (a: string) => void; onRetry: () => void; onAdvanced: () => void; hasKey: boolean }) {
  const ev = s2Evaluate(plan, order);
  const [keyed, setKeyed] = useState(hasKey);
  if (!run) return <Msg kind="info">まだ水を流していないよ。</Msg>;
  return (
    <>
      <div className="q5-prompt" data-testid="s2-result">{ev.pass ? '安全な水が、村に届いた！' : 'まだ足りない。水の道のどこが弱い？'}</div>
      <FlowS2 f={ev.flow} title="この水の道" />
      <div className="q5-cmp">
        <div data-testid="s2-cmp-pred">予想：家庭に <span className="big">{run.pred.value}</span></div>
        <div data-testid="s2-cmp-real">結果：家庭に <span className="big">{ev.flow.homes}</span>／{ev.flow.homesNeed}<br /><span className="q5-muted">{predGap(run.pred.value, ev.flow.homes).label}</span></div>
      </div>
      <div className="q5-card"><h3>使う人の声</h3><Voices list={s2Stakeholders(ev.flow)} /></div>
      <EvalPanel ev={ev} priority={priority} onPriority={onPriority} />
      <WriteBox eventId="write:stage02.choose" stage="stage02" prompt="作戦をくらべて、なぜこの作戦にした？ 次に同じ問題が起きたら、どうする？" compact />
      <div className="row" style={{ justifyContent: 'space-between' }}>
        <Btn icon="back" onClick={onRetry} testId="s2-retry">設計を見直す</Btn>
        {ev.pass && !keyed && <Btn variant="gold" onClick={() => { if (giveKey('stage02', plan, { 家庭の水: ev.flow.homes, 全体: ev.flow.served, 費用: ev.flow.cost }, { order })) setKeyed(true); }} testId="s2-key">この設計で鍵を受けとる</Btn>}
        {keyed && <Btn variant="blue" onClick={onAdvanced} testId="s2-adv">発展ミッションへ（任意）</Btn>}
      </div>
      {keyed && <Msg kind="ok" testId="s2-keyed">作戦の鍵を持っている。条件が変わったときにも使える水の道か、発展ミッションでためせるよ（ボスにはいつでも挑める）。</Msg>}
    </>
  );
}

function Advanced({ owned, links, found, plan, order, runs, cleared, onPlan, onClear }: { owned: (id: string) => boolean; links: string[]; found: string[]; plan: string[]; order: S2Order; runs: { scenario?: string }[]; cleared: string[]; onPlan: (p: string[]) => void; onClear: (sc: string) => void }) {
  const [sc, setSc] = useState<S2Scenario>('drought');
  const [ran, setRan] = useState(false);
  const f = s2Simulate(plan, sc, order);
  return (
    <>
      <div className="q5-prompt">条件が変わった！ 今の水の道で、だいじょうぶ？ 必要なら設計を変えよう。</div>
      <div className="row" style={{ gap: 6 }}>{(['growth', 'drought'] as S2Scenario[]).map((x) => <button type="button" key={x} className={`q5-pick ${sc === x ? 'sel' : cleared.includes(x) ? 'ok' : ''}`} onClick={() => { setSc(x); setRan(false); }} data-testid={`s2-sc-${x}`}>{S2_SCENARIO[x].label}{cleared.includes(x) ? ' ✓' : ''}<small>{S2_SCENARIO[x].text}</small></button>)}</div>
      {!ran ? <Design owned={owned} links={links} found={found} plan={plan} order={order} runs={runs.filter((r) => r.scenario === sc).length} scenario={sc} onPlan={onPlan} onOrder={() => {}} onRan={() => { setRan(true); if (s2Solved(s2Simulate(store.get().save.v5?.quests?.stage02?.plan ?? plan, sc, order))) onClear(sc); }} />
        : (
          <>
            <FlowS2 f={f} title="条件が変わった日の水の道" />
            <Msg kind={s2Solved(f) ? 'ok' : 'ng'} testId="s2-adv-res">{s2Solved(f) ? `${S2_SCENARIO[sc].label}でも、家庭に飲める水が届いた！ 前の作戦から変えたところが、条件の変化へのそなえになったね。` : '足りなくなった。どの水が へった？ タンク・再利用・畑の水の節約などで、弱くなったところを補おう。'}</Msg>
            <Btn onClick={() => setRan(false)} testId="s2-adv-again">設計にもどる</Btn>
          </>
        )}
      <RegionLinkCards stage="stage02" />
    </>
  );
}
