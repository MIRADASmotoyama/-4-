// v6 解決パズル：推理ボードの「原因」ごとに解決枠がある。ミラモン（または住民の協力カード）を、形の合う枠にだけはめられる。
// 1つの枠に合うピースは複数（ミラモン2体＋住民）→ 解き方は1つではない。予算（チップ）内で、予想してから実行 → 結果 → 別の日 → 理由 → 決定。
import { useState } from 'react';
import { MODEL, simulate } from '../../core/v6/sim';
import { checkPlan, fitOption, MON_TAGS, pieces, reachablePlans, SHAPES, whyNot, type Piece, type Placed } from '../../core/v6/puzzle';
import type { Stage6 } from '../../content/v6';
import type { PuzzleRun } from '../../core/v6/state';
import { sfx } from '../../core/audio';
import { MonImg } from '../components/common';
import type { MonsterId } from '../../core/types';
import { fmtVal, Mira, monLabel } from './kit6';

export function Puzzle6({ st, owned, placed, runs, found, onPlaced, onRun, onApprove, approved }: {
  st: Stage6; owned: string[]; placed: Placed; runs: PuzzleRun[]; found: string[];
  onPlaced: (p: Placed) => void; onRun: (r: PuzzleRun) => void; onApprove: (reason: string) => void; approved: boolean;
}) {
  const k = st.key;
  const model = MODEL[k];
  const [sel, setSel] = useState<Piece | null>(null);
  const [msg, setMsg] = useState('');
  const [pred, setPred] = useState<'yes' | 'no' | null>(null);
  const [reason, setReason] = useState('');
  const unit = st.metrics[0][2];
  const all = pieces(k, owned);
  const check = checkPlan(k, placed, owned);
  const last = runs[runs.length - 1];
  const same = (r: PuzzleRun) => JSON.stringify(r.placed) === JSON.stringify(clean(placed));
  const lastNormal = [...runs].reverse().find((r) => !r.variant);
  const lastOk = !!lastNormal && lastNormal.success && same(lastNormal);
  const variantRun = runs.filter((r) => r.variant && same(r)).pop();
  const plans = reachablePlans(k, owned).length;
  const causeBody = (slot: string) => st.board.nodes.find((n) => n.id === st.slotCause[slot])?.body ?? '';
  const facts = st.board.nodes.filter((n) => n.column === 'fact' && found.includes(n.id));
  const put = (slotId: string) => {
    if (!sel) { if (placed[slotId]) { sfx('click'); onPlaced({ ...placed, [slotId]: undefined }); setMsg('ピースを外した'); } return; }
    const o = fitOption(k, slotId, sel);
    if (!o) { sfx('ng'); setMsg(whyNot(k, slotId, sel)); return; }
    sfx('ok');
    // a Miramon can only be in one slot: move it
    const next: Placed = { ...placed };
    for (const s of model.slots) { const cur = s.options.find((x) => x.id === next[s.id]); if (cur && !sel.resident && cur.monster === sel.monster) next[s.id] = undefined; }
    next[slotId] = o.id;
    onPlaced(next);
    setSel(null);
    setPred(null);
    setMsg(`${sel.resident ? sel.label : monLabel(sel.monster)}が「${o.label}」をする（${o.cost}チップ）`);
  };
  const run = (variant: boolean) => {
    if (!variant && !pred) { setMsg('実行する前に、成功すると思うか予想しよう'); return; }
    const r = simulate(k, check.options, variant);
    sfx(r.success ? 'fanfare' : 'ng');
    onRun({ at: Date.now(), placed: clean(placed), success: r.success, variant, predicted: variant ? undefined : pred ?? undefined, metrics: r.metrics as Record<string, unknown> });
  };
  const usedMon = new Set(model.slots.map((s) => s.options.find((o) => o.id === placed[s.id])?.monster).filter(Boolean));
  return (
    <div className="p6" data-testid="puzzle6">
      <Mira>{approved ? '作戦は決まった！ ボス戦では、この作戦で整えたしくみが力をかしてくれるぞ。' : msg || `原因に合う枠に、ピースをはめよう。形（${SHAPES.join(' ')}）が合う所にしか入らない。1つの枠に合うピースは1つじゃないぞ。`}</Mira>
      <div className="p6-units" data-testid="p6-units"><b>数え方</b>{st.units.main}<br /><b>目標</b>{st.units.goal}</div>
      <div className="p6-slots">
        {model.slots.map((s, i) => {
          const o = s.options.find((x) => x.id === placed[s.id]);
          const fits = sel ? !!fitOption(k, s.id, sel) : null;
          return (
            <button type="button" key={s.id} className={`p6-slot ${o ? 'filled' : ''} ${fits === true ? 'fit' : fits === false ? 'nofit' : ''}`} onClick={() => put(s.id)} data-testid={`p6-slot-${s.id}`}>
              <span className="p6-shape">{SHAPES[i]}</span>
              <small>原因：{causeBody(s.id)}</small>
              <b>{s.label}</b>
              {o ? (
                <span className="p6-in" data-testid={`p6-in-${s.id}`}>
                  {o.monster === 'resident' ? <span className="p6-res">住民</span> : <MonImg id={o.monster as MonsterId} />}
                  <span>{o.label}<em>{o.cost}チップ・{fmtVal(o.value, unit)}</em></span>
                </span>
              ) : <span className="p6-empty">ここに はめる</span>}
            </button>
          );
        })}
      </div>
      <div className={`p6-budget ${check.overBudget ? 'over' : ''}`} data-testid="p6-budget">
        予算 {check.cost} / {check.budget} チップ {Array.from({ length: Math.max(check.budget, check.cost) }, (_, i) => <i key={i} className={i < check.cost ? (i < check.budget ? 'u' : 'x') : ''} />)}
        {check.overBudget && <span>予算をこえている（実行はできるが、成功にはならない）</span>}
      </div>
      <div className="p6-tray" data-testid="p6-tray">
        {all.map((p) => {
          const shapes = model.slots.map((s, i) => (fitOption(k, s.id, p) ? SHAPES[i] : '')).join('');
          return (
            <button type="button" key={p.id} className={`p6-piece ${sel?.id === p.id ? 'sel' : ''} ${!p.resident && usedMon.has(p.monster) ? 'used' : ''} ${shapes ? '' : 'none'}`} onClick={() => { sfx('click'); setSel(sel?.id === p.id ? null : p); setMsg(''); }} data-testid={`p6-piece-${p.id}`}>
              {p.resident ? <span className="p6-res">住民</span> : <MonImg id={p.monster as MonsterId} />}
              <span>{p.resident ? p.label : monLabel(p.monster)}<small>{p.resident ? '町の人の協力' : (MON_TAGS[p.monster] ?? []).join('・')}</small></span>
              <em className="p6-fits">{shapes || '—'}</em>
            </button>
          );
        })}
      </div>
      {check.complete && !approved && (
        <div className="p6-run">
          <div className="p6-pred" data-testid="p6-pred">予想：この作戦は目標にとどく？
            <button type="button" className={`q5-pick ${pred === 'yes' ? 'sel' : ''}`} onClick={() => setPred('yes')} data-testid="p6-pred-yes">とどく</button>
            <button type="button" className={`q5-pick ${pred === 'no' ? 'sel' : ''}`} onClick={() => setPred('no')} data-testid="p6-pred-no">とどかない</button>
          </div>
          <button type="button" className="btn gold" disabled={!pred} onClick={() => run(false)} data-testid="p6-run">作戦を実行する</button>
        </div>
      )}
      {last && <Result st={st} run={last} />}
      {lastOk && !approved && (
        <div className="p6-after" data-testid="p6-after">
          <div>成功！ ほかにも、今の仲間で成功する組み合わせが <b>{plans}通り</b> あるよ。{plans > 1 ? '別の組み合わせもためしてみてもいい。' : ''}</div>
          <div><b>別の日</b>：{st.units.transfer}{' '}<button type="button" className="q5-pick" onClick={() => run(true)} data-testid="p6-variant">この作戦で別の日をためす</button>{variantRun && <span data-testid="p6-variant-res">{variantRun.success ? '→ 別の日もとどいた！' : '→ 別の日はとどかなかった。それでも今日の作戦は使える（よりよい作戦を考えるヒントになる）'}</span>}</div>
          <div className="p6-reason" data-testid="p6-reason"><b>この作戦にした理由（いちばん大事な事実）</b>
            {facts.map((f) => <button type="button" key={f.id} className={`q5-pick ${reason === f.id ? 'sel' : ''}`} onClick={() => setReason(f.id)} data-testid={`p6-reason-${f.id}`}>{f.body}</button>)}
          </div>
          <button type="button" className="btn gold" disabled={!reason} onClick={() => { sfx('fanfare'); onApprove(reason); }} data-testid="p6-approve">この作戦に決める（作戦の鍵）</button>
        </div>
      )}
    </div>
  );
}

const clean = (p: Placed) => Object.fromEntries(Object.entries(p).filter(([, v]) => !!v)) as Record<string, string>;

function Result({ st, run }: { st: Stage6; run: PuzzleRun }) {
  return (
    <div className={`p6-result ${run.success ? 'ok' : 'ng'}`} data-testid="p6-result" data-success={run.success ? '1' : '0'}>
      <b>{run.variant ? '別の日の結果' : '結果'}：{run.success ? '目標にとどいた！' : 'まだとどかない'}</b>
      {!run.variant && run.predicted && <span className="p6-predres">（予想：{run.predicted === 'yes' ? 'とどく' : 'とどかない'} → {(run.predicted === 'yes') === run.success ? '予想どおり' : '予想とちがった！ なぜだろう？'}）</span>}
      <div className="p6-metrics">
        {st.metrics.map(([key, label, unit]) => <span key={key} data-testid={`p6-m-${key}`}>{label}<b>{String(run.metrics[key] ?? '-')}</b>{unit}</span>)}
      </div>
      {!run.success && <div className="p6-why">目標：{st.units.goal}。いちばん足りない数字の枠を見直そう。予算をこえていないかも確かめよう。</div>}
    </div>
  );
}
