// v5.1 第1地域：物流ラインで作戦 → 実行（箱が流れる）→ 結果 → 別の日（転用）。
// 予想（食べられる量・最初につまる所）と根拠の記録1枚以上で実行できる。前回からの変更は自動で記録する（入力させない）。
import { useMemo, useState } from 'react';
import { WriteBox } from '../components/Quiz';
import { Btn } from '../components/common';
import { Art } from '../components/Art';
import { sfx } from '../../core/audio';
import { toast } from '../../core/engine';
import { MONSTER_MAP } from '../../content/monsters';
import type { MonsterId } from '../../core/types';
import { S1_BASE, S1_CARD_MAP, S1_CARDS, S1_DATA, S1_GOAL, S1_NODE_LABEL, s1Evaluate, s1Simulate, s1Stakeholders, s1Valid, type S1Node } from '../../core/v5/s1';
import { S1_TRANSFER, planNodes, referenceFor, summarize } from '../../core/v5/s1field';
import { FIT_LABEL, evidenceFit, type Attempt } from '../../core/v5/attempts';
import { predGap, runBlock } from '../../core/v5/state';
import { EvalPanel, Hint5, Msg, ReasonPicker, Stepper, Voices } from './common5';
import { FlowLine } from './FlowLine';
import { AttemptLog } from './AttemptLog';
import { doRun, recordAttempt } from './questKit';

const NODES: S1Node[] = ['water', 'farm', 'store', 'truck', 'market'];
const cardLabel = (id: string) => S1_CARD_MAP[id]?.label.split('：').pop() ?? id;
const nodeLabel = (n: string) => S1_NODE_LABEL[n as S1Node] ?? n;
const costOf = (ids: string[]) => ids.reduce((a, id) => a + (S1_CARD_MAP[id]?.cost ?? 0), 0);
export const marksOf = (ids: string[]) => {
  const m: Partial<Record<S1Node, string[]>> = {};
  for (const id of ids) { const c = S1_CARD_MAP[id]; if (c) (m[c.node] ??= []).push(cardLabel(id)); }
  return m;
};

/** Cards on each station of the line; owned Miramon / known links only; budget 120. `lockTo` limits edits to one change. */
export function CardBoard({ plan, owned, links, onPlan, base }: { plan: string[]; owned: (id: string) => boolean; links: string[]; onPlan: (p: string[]) => void; base?: string[] }) {
  const cost = costOf(plan);
  const toggle = (id: string) => {
    const c = S1_CARD_MAP[id];
    if (plan.includes(id)) { sfx('click'); onPlan(plan.filter((x) => x !== id)); return; }
    const next = [...plan, id];
    const v = s1Valid(next, owned, links);
    if (!v.ok) { sfx('ng'); toast(v.why ?? 'えらべない'); return; }
    if (c.cost + cost > S1_BASE.budget) { sfx('ng'); toast(`予算 ${S1_BASE.budget}ミラ をこえてしまう`); return; }
    if (base) {
      const added = next.filter((x) => !base.includes(x)).length;
      const removed = base.filter((x) => !next.includes(x)).length;
      if (added > 1 || removed > 1) { sfx('ng'); toast('この日は「1か所だけ」変えよう（1枚はずして1枚足す まで）'); return; }
    }
    sfx('click'); onPlan(next);
  };
  return (
    <>
      <div className="row" style={{ gap: 8, alignItems: 'center' }}>
        <span style={{ fontWeight: 900 }} data-testid="s1-budget">予算 {cost}/{S1_BASE.budget}ミラ</span>
        <div className={`q5-budget ${cost > S1_BASE.budget ? 'over' : ''}`} style={{ flex: 1 }}><div style={{ width: `${Math.min(100, (cost / S1_BASE.budget) * 100)}%` }} /></div>
      </div>
      <div className="row" style={{ gap: 8, alignItems: 'flex-start' }}>
        {NODES.map((n) => (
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
    </>
  );
}

export function S1Plan({ owned, links, found, plan, runs, onPlan, onRan }: { owned: (id: string) => boolean; links: string[]; found: string[]; plan: string[]; runs: number; onPlan: (p: string[]) => void; onRan: () => void }) {
  const [pred, setPred] = useState<number | null>(null);
  const [jam, setJam] = useState<S1Node | null>(null);
  const [reasons, setReasons] = useState<string[]>([]);
  const base = useMemo(() => s1Simulate([]), []);
  const cards = S1_DATA.filter((d) => found.includes(d.id)).map((d) => ({ id: d.id, title: d.title, text: d.value ?? d.text }));
  const fit = evidenceFit('stage01', reasons, planNodes(plan));
  const block = runBlock({ runs: [] }, { pred, reasons, change: null }) ?? (!jam ? '最初につまりそうな所を、ラインの上でタップしよう' : !plan.length ? '作戦カードを1枚以上置こう' : null);
  const run = () => {
    if (block) return;
    const ev = s1Evaluate(plan);
    const f = ev.flow;
    const ok = doRun('stage01', { at: Date.now(), plan: [...plan], pred: { value: pred!, weak: jam! }, reasons, result: { value: f.eaten, pass: ev.pass, weak: f.bottleneck, stars: ev.axes.map((a) => a.stars) } });
    if (!ok) return;
    recordAttempt({ kind: 'region', scenarioId: 'stage01', planIds: [...plan], evidenceIds: reasons, predictedValue: pred!, predictedBottleneck: jam!, selectedReason: reasons[0], hintPrefix: 's1.',
      actualMetrics: { value: f.eaten, jam: f.bottleneck, loss: f.lossStore + f.lossTruck + f.lossMarket, cost: f.cost, upkeep: f.upkeep, fit: fit.fit } });
    sfx('fanfare'); onRan();
  };
  return (
    <>
      <div className="q5-prompt">調べたことをもとに、物流ラインに作戦カードを置こう。実行すると、箱が本当に流れる。</div>
      <FlowLine f={base} play={0} still goal={S1_GOAL} title={runs ? '今の流れ（何もしないとき）' : '今の流れ（何もしないとき）。最初につまりそうな所をタップして予想'} pick={jam} onPick={(n) => { sfx('click'); setJam(n); }} marks={marksOf(plan)} />
      <CardBoard plan={plan} owned={owned} links={links} onPlan={onPlan} />
      <div className="q5-card" data-testid="s1-predict">
        <h3>実行する前に予想しよう</h3>
        <div className="row" style={{ gap: 16, flexWrap: 'wrap', alignItems: 'center' }}>
          <span style={{ fontWeight: 900 }}>食べられる量は？ <Stepper value={pred} onChange={setPred} step={5} max={100} unit="人分" testId="s1-pred" /></span>
          <span style={{ fontWeight: 900 }} data-testid="s1-pred-jam">最初につまる所：{jam ? S1_NODE_LABEL[jam] : '（ラインをタップ）'}</span>
        </div>
        <ReasonPicker cards={cards} sel={reasons} onChange={setReasons} label="この作戦の根拠にする記録" />
        {reasons.length > 0 && plan.length > 0 && (
          <div className={`v51-fit ${fit.fit}`} data-testid="s1-fit" data-fit={fit.fit}>
            <b>{FIT_LABEL[fit.fit]}</b>
            {fit.per.map((p) => <small key={p.id}>・{S1_DATA.find((d) => d.id === p.id)?.title}：{p.fit === 'fit' ? '作戦が変える場所を指している' : p.fit === 'mismatch' ? 'この記録は「そこが原因ではない」と言っている' : 'この作戦が変える場所とは別の所を指している'}</small>)}
          </div>
        )}
        <div className="row" style={{ justifyContent: 'space-between', marginTop: 6 }}>
          <span className="q5-muted" data-testid="s1-block">{block ?? '準備OK！ 実行してみよう（何回でもためせる）'}</span>
          <Btn variant="gold" disabled={!!block} onClick={run} testId="s1-run">この作戦で実行！</Btn>
        </div>
      </div>
      <Hint5 id="s1.plan" />
    </>
  );
}

export function S1Result({ plan, lastRun, history, owned, priority, onPriority, onRetry, passed, onNext }: {
  plan: string[]; lastRun?: { pred: { value: number; weak?: string }; result: { value: number; pass: boolean; weak: string } }; history: Attempt[]; owned: (id: string) => boolean;
  priority?: string; onPriority: (a: string) => void; onRetry: () => void; passed: boolean; onNext: () => void;
}) {
  const ev = s1Evaluate(plan);
  const f = ev.flow;
  const [done, setDone] = useState(false);
  if (!lastRun) return <Msg kind="info">まだ実行していないよ。</Msg>;
  const gap = predGap(lastRun.pred.value, lastRun.result.value);
  const losses = [{ n: '倉庫で傷んだ', v: f.lossStore }, { n: '運べず待った', v: f.lossTruck }, { n: '市場ですてた', v: f.lossMarket }].sort((a, b) => b.v - a.v);
  const mine = summarize(plan);
  const otherMine = history.filter((h) => h.kind === 'region' && Number(h.actualMetrics.value) >= S1_GOAL && [...h.planIds].sort().join() !== [...plan].sort().join());
  const other = otherMine.length ? summarize(otherMine[otherMine.length - 1].planIds) : referenceFor(plan, owned);
  return (
    <>
      <div className="q5-prompt" data-testid="s1-result">{!done ? '箱が流れていく……' : ev.pass ? '食卓に食べ物が届きはじめた！' : 'まだ足りない。どこで止まった？'}</div>
      <FlowLine f={f} play={lastRun ? history.length : 0} goal={S1_GOAL} title="この作戦で1日を動かした" marks={marksOf(plan)} pick={(lastRun.pred.weak as S1Node) ?? null} />
      <div className="row" style={{ justifyContent: 'flex-end' }}>{!done && <Btn onClick={() => setDone(true)} testId="s1-see">結果をくらべる</Btn>}</div>
      {done && (
        <>
          <div className="q5-cmp">
            <div data-testid="s1-cmp-pred">予想：<span className="big">{lastRun.pred.value}</span>人分・最初につまる所「{nodeLabel(lastRun.pred.weak ?? '')}」</div>
            <div data-testid="s1-cmp-real">結果：<span className="big">{f.eaten}</span>人分（目標 {S1_GOAL}）・つまった所「{S1_NODE_LABEL[f.bottleneck]}」<br /><span className="q5-muted">{gap.label}{lastRun.pred.weak === f.bottleneck ? '・つまる所の予想が当たった' : '・つまる所は予想とちがった'}</span></div>
          </div>
          <Msg kind={ev.pass ? 'ok' : 'info'} testId="s1-remain">残った問題：いちばん大きいへり方は「{losses[0].n} {losses[0].v}人分」。{ev.pass ? 'それでも目標に届いた。' : `つまった「${S1_NODE_LABEL[f.bottleneck]}」の前後に、カードを置くと変わるかな？`}</Msg>
          <AttemptLog list={history.filter((h) => h.scenarioId.startsWith('stage01'))} label={cardLabel} valueName="食べられた" unit="人分" bottleneck={nodeLabel} />
          {ev.pass && other && (
            <div className="q5-card" data-testid="s1-compare">
              <h3>{otherMine.length ? 'きみの別の作戦とくらべる' : 'ドクター・ミラの例とくらべる'}（どちらも目標クリア）</h3>
              <table className="v51-log-table"><thead><tr><th></th><th>食べられた</th><th>とちゅうで失われた</th><th>維持費</th><th>費用</th></tr></thead>
                <tbody>
                  <tr><td>この作戦</td><td>{mine.eaten}</td><td>{mine.loss}</td><td>{mine.upkeep}</td><td>{mine.cost}</td></tr>
                  <tr><td>{other.ids.map(cardLabel).join('・')}</td><td>{other.eaten}</td><td>{other.loss}</td><td>{other.upkeep}</td><td>{other.cost}</td></tr>
                </tbody></table>
              <div className="q5-muted">同じくらい食べられても、失われる量や続けるお金がちがう。どちらがこの地域に合うかは、何を大切にするかで変わる。</div>
            </div>
          )}
          <div className="q5-card"><h3>立場ごとの声</h3><Voices list={s1Stakeholders(f, plan)} /></div>
          <EvalPanel ev={ev} priority={priority} onPriority={onPriority} />
          <WriteBox eventId="write:stage01.choose" stage="stage01" prompt="なぜこの作戦にした？ 予想とちがったところは、なぜだと思う？" compact />
          <div className="row" style={{ justifyContent: 'space-between' }}>
            <Btn icon="back" onClick={onRetry} testId="s1-retry">作戦を直す</Btn>
            {(ev.pass || passed) && <Btn variant="gold" disabled={!ev.pass} onClick={onNext} testId="s1-to-transfer">次へ：別の日でもためす</Btn>}
          </div>
        </>
      )}
    </>
  );
}

/** The one-time transfer: a broken truck. Predict with the same plan → run → change one card → run again. Then the key. */
export function S1Transfer({ plan, owned, links, transfer, history, hasKey, onSave, onKey }: {
  plan: string[]; owned: (id: string) => boolean; links: string[]; transfer?: { pred: number; same: number; changed?: string[]; after?: number; done: boolean };
  history: Attempt[]; hasKey: boolean; onSave: (t: { pred: number; same: number; changed?: string[]; after?: number; done: boolean }) => void; onKey: () => void;
}) {
  const cond = S1_TRANSFER.cond;
  const [pred, setPred] = useState<number | null>(transfer?.pred ?? null);
  const [mine, setMine] = useState<string[]>(plan);
  const [play, setPlay] = useState(0);
  const same = s1Simulate(plan, cond);
  const after = s1Simulate(mine, cond);
  const changed = [...mine.filter((x) => !plan.includes(x)), ...plan.filter((x) => !mine.includes(x))];
  const runSame = () => {
    if (pred === null) return;
    sfx('fanfare'); setPlay((p) => p + 1);
    onSave({ pred, same: same.eaten, done: false });
    recordAttempt({ kind: 'transfer', scenarioId: 'stage01@truck-broken', planIds: [...plan], evidenceIds: [], predictedValue: pred, hintPrefix: 's1.', actualMetrics: { value: same.eaten, jam: same.bottleneck } });
  };
  const runAfter = () => {
    sfx('fanfare'); setPlay((p) => p + 1);
    onSave({ pred: transfer!.pred, same: transfer!.same, changed, after: after.eaten, done: true });
    recordAttempt({ kind: 'transfer', scenarioId: 'stage01@truck-broken', planIds: [...mine], evidenceIds: [], hintPrefix: 's1.', actualMetrics: { value: after.eaten, jam: after.bottleneck } });
  };
  const stage = !transfer ? 0 : !transfer.done ? 1 : 2;
  return (
    <>
      <div className="row" style={{ gap: 12, alignItems: 'stretch' }}>
        <div className="v51-scene-thumb"><Art slot="v5.s1.site.truck" fit="cover" /></div>
        <div className="q5-prompt" style={{ flex: 1 }} data-testid="s1-transfer">{S1_TRANSFER.label}：{S1_TRANSFER.text}</div>
      </div>
      {stage === 0 && (
        <div className="q5-card">
          <h3>同じ作戦のままだと、食べられる量は？</h3>
          <div className="row" style={{ gap: 12, alignItems: 'center' }}><Stepper value={pred} onChange={setPred} step={5} max={100} unit="人分" testId="s1-tr-pred" /><Btn variant="gold" disabled={pred === null} onClick={runSame} testId="s1-tr-run">同じ作戦で動かす</Btn></div>
        </div>
      )}
      {stage >= 1 && <FlowLine f={stage === 1 ? same : after} play={play} goal={S1_GOAL} title={stage === 1 ? 'トラックがこわれた日（同じ作戦）' : 'トラックがこわれた日（1か所変えた作戦）'} marks={marksOf(stage === 1 ? plan : mine)} />}
      {stage === 1 && (
        <>
          <Msg kind="info" testId="s1-tr-same">予想 {transfer!.pred}人分 → 結果 {same.eaten}人分。つまった所は「{S1_NODE_LABEL[same.bottleneck]}」。1か所だけ変えて、もう一度動かそう。</Msg>
          <CardBoard plan={mine} owned={owned} links={links} onPlan={setMine} base={plan} />
          <div className="row" style={{ justifyContent: 'space-between' }}>
            <span className="q5-muted" data-testid="s1-tr-diff">{changed.length ? `変えた：${changed.map(cardLabel).join('・')}` : 'まだ何も変えていない'}</span>
            <Btn variant="gold" disabled={!changed.length || costOf(mine) > S1_BASE.budget} onClick={runAfter} testId="s1-tr-run2">変えた作戦で動かす</Btn>
          </div>
        </>
      )}
      {stage === 2 && (
        <>
          <Msg kind={transfer!.after! >= S1_GOAL ? 'ok' : 'info'} testId="s1-tr-res">同じ作戦 {transfer!.same}人分 → 1か所変えて {transfer!.after}人分。{transfer!.after! > transfer!.same ? '変えた場所が、この日の弱いところに合っていた。' : transfer!.after! === transfer!.same ? '数は変わらなかった。この日につまったのは、どこだった？' : 'へってしまった。外したカードは、別の場所を支えていたのかも。'}</Msg>
          <AttemptLog list={history.filter((h) => h.scenarioId === 'stage01@truck-broken')} label={cardLabel} valueName="食べられた" unit="人分" testId="s1-tr-log" />
          <div className="row" style={{ justifyContent: 'space-between' }}>
            <Btn onClick={() => { setMine(plan); onSave({ pred: transfer!.pred, same: transfer!.same, done: false }); }} testId="s1-tr-again">別の1か所でためす</Btn>
            {!hasKey ? <Btn variant="gold" onClick={onKey} testId="s1-key">ふだんの日の作戦で 鍵を受けとる</Btn> : <Msg kind="ok" testId="s1-keyed">作戦の鍵を持っている。本部から「つるをほどきに行く（決戦）」へ。</Msg>}
          </div>
        </>
      )}
      <Hint5 id="s1.transfer" steps={['この日にへったのは、どこの力？', 'この日のラインで、箱がへった所・つまった所を見よう。', 'へった量がいちばん大きい場所に、カードを1枚足すか入れかえよう。', 'トラックが少ない日は、配送のカード（トラック・ロジモン）や、倉庫で待つ間に傷ませない工夫が効くことが多い。でも作戦によってつまる所はちがうので、ラインで確かめよう。']} />
    </>
  );
}
