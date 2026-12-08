// v5 shared UI: Dr. Mira's staged hints, number stepper, reason/evidence cards, change reasons, 6-axis panel, voices, order list.
import { useEffect, useState, type ReactNode } from 'react';
import { linksOpen } from '../../core/v5/regionlinks';
import { REGION_NAME } from '../../core/region';
import type { RegionId } from '../../core/v4';
import { Icon } from '../components/Icon';
import { useGame } from '../components/common';
import { store } from '../../core/store';
import { sfx } from '../../core/audio';
import { hintSteps, HINT_LEVEL_LABEL } from '../../core/v5/hints';
import { v5 } from '../../core/v5/state';
import { AXES, AXIS_HELP, AXIS_LABEL, type Axis, type Evaluation } from '../../core/v5/eval';
import { CHANGE_WHAT, CHANGE_WHY } from '../../core/v5/state';

/** Dr. Mira: question → where to look → picture/example → explanation, one step per press. */
export function Hint5({ id, steps }: { id: string; steps?: [string, string, string, string] }) {
  const g = useGame();
  const used = g.save.v5?.hints?.[id] ?? 0;
  const [open, setOpen] = useState(used > 0);
  const list = steps ?? hintSteps(id);
  const more = () => {
    sfx('click');
    setOpen(true);
    if (used < 4) store.setSave((s) => { v5(s).hints[id] = Math.min(4, used + 1); });
  };
  return (
    <div className="q5-hint" data-testid={`hint-${id}`}>
      <div className="row" style={{ justifyContent: 'space-between', gap: 8 }}>
        <b><Icon name="hint" size={22} />ドクター・ミラ</b>
        {used < 4 && <button type="button" className="q5-pick" style={{ minHeight: 44, padding: '2px 10px' }} onClick={more} data-testid={`hint-more-${id}`}>{used === 0 ? '問いかけを聞く' : `つぎのヒント（${HINT_LEVEL_LABEL[used]}）`}</button>}
      </div>
      {open && used > 0 && <ol>{list.slice(0, used).map((t, i) => <li key={i}><span>{HINT_LEVEL_LABEL[i]}</span>{t}</li>)}</ol>}
      {used === 0 && <div className="q5-muted" style={{ fontSize: 14 }}>まずは自分で考えてみよう。こまったら、少しずつヒントが出るよ（答えはさいごに）。</div>}
    </div>
  );
}

export function Stepper({ value, onChange, step = 5, min = 0, max = 200, unit = '', testId }: { value: number | null; onChange: (v: number) => void; step?: number; min?: number; max?: number; unit?: string; testId?: string }) {
  const v = value ?? Math.round((min + max) / 2 / step) * step;
  return (
    <span className="q5-stepper" data-testid={testId}>
      <button type="button" onClick={() => { sfx('click'); onChange(Math.max(min, v - step)); }} data-testid={testId ? `${testId}-minus` : undefined} aria-label="へらす">−</button>
      <b data-testid={testId ? `${testId}-value` : undefined}>{value === null ? '？' : v}{unit}</b>
      <button type="button" onClick={() => { sfx('click'); onChange(Math.min(max, value === null ? v : v + step)); }} data-testid={testId ? `${testId}-plus` : undefined} aria-label="ふやす">＋</button>
    </span>
  );
}

export interface ReasonCard { id: string; title: string; text: string }
/** Evidence cards the player chooses as the reason for a plan (only cards already found). */
export function ReasonPicker({ cards, sel, onChange, max = 2, label = 'この作戦にした理由（証拠カード）' }: { cards: ReasonCard[]; sel: string[]; onChange: (ids: string[]) => void; max?: number; label?: string }) {
  return (
    <div>
      <div style={{ fontWeight: 900, fontSize: 17 }}>{label}<span className="q5-muted">（{max}つまで）</span></div>
      <div className="q5-grid" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))' }}>
        {cards.map((c) => {
          const on = sel.includes(c.id);
          return (
            <button type="button" key={c.id} className={`q5-pick ${on ? 'sel' : ''}`} data-testid={`reason-${c.id}`}
              onClick={() => { sfx('click'); onChange(on ? sel.filter((x) => x !== c.id) : [...sel, c.id].slice(-max)); }}>
              {c.title}<small>{c.text}</small>
            </button>
          );
        })}
      </div>
    </div>
  );
}

export function ChangePicker({ value, onChange }: { value: { what: string; why: string } | null; onChange: (v: { what: string; why: string }) => void }) {
  const v = value ?? { what: '', why: '' };
  return (
    <div className="q5-card" data-testid="change-picker">
      <div style={{ fontWeight: 900 }}>前の作戦から、何を変えた？</div>
      <div className="row" style={{ flexWrap: 'wrap', gap: 6 }}>{CHANGE_WHAT.map((c) => <button type="button" key={c.id} className={`q5-pick ${v.what === c.id ? 'sel' : ''}`} onClick={() => onChange({ ...v, what: c.id })} data-testid={`change-what-${c.id}`}>{c.label}</button>)}</div>
      <div style={{ fontWeight: 900, marginTop: 6 }}>なぜ？</div>
      <div className="row" style={{ flexWrap: 'wrap', gap: 6 }}>{CHANGE_WHY.map((c) => <button type="button" key={c.id} className={`q5-pick ${v.why === c.id ? 'sel' : ''}`} onClick={() => onChange({ ...v, why: c.id })} data-testid={`change-why-${c.id}`}>{c.label}</button>)}</div>
    </div>
  );
}

/** Six axes. The player marks the axis they put first (reflection; no single right answer). */
export function EvalPanel({ ev, priority, onPriority }: { ev: Evaluation; priority?: string; onPriority?: (a: Axis) => void }) {
  return (
    <div data-testid="eval6">
      <div className="q5-eval">
        {AXES.map((a) => {
          const r = ev.axes.find((x) => x.axis === a)!;
          return (
            <div key={a} className={`q5-axis ${priority === a ? 'sel' : ''}`} title={AXIS_HELP[a]} data-testid={`axis-${a}`}>
              <b>{AXIS_LABEL[a]}</b> <span className="stars">{'★'.repeat(r.stars)}{'☆'.repeat(3 - r.stars)}</span>
              <div>{r.why}</div>
            </div>
          );
        })}
      </div>
      {onPriority && (
        <div style={{ marginTop: 8 }}>
          <div style={{ fontWeight: 900 }}>この作戦で、いちばん大切にしたことは？（正解はないよ）</div>
          <div className="row" style={{ flexWrap: 'wrap', gap: 6 }}>{AXES.map((a) => <button type="button" key={a} className={`q5-pick ${priority === a ? 'sel' : ''}`} onClick={() => { sfx('click'); onPriority(a); }} data-testid={`prio-${a}`}>{AXIS_LABEL[a]}</button>)}</div>
        </div>
      )}
    </div>
  );
}

export function Voices({ list }: { list: { who: string; ok: boolean; text: string }[] }) {
  return (
    <div className="col" style={{ gap: 6 }} data-testid="voices">
      {list.map((p) => <div key={p.who} className="q5-voice"><span className={`face ${p.ok ? 'ok' : 'ng'}`}>{p.ok ? '◎' : '△'}</span><span><b>{p.who}</b>：{p.text}</span></div>)}
    </div>
  );
}

export function PhaseBar({ labels, cur, reached, onGo }: { labels: string[]; cur: number; reached: number; onGo: (i: number) => void }) {
  return (
    <div className="q5-steps" data-testid="q5-steps">
      {labels.map((l, i) => <button type="button" key={l} className={i === cur ? 'on' : i < reached ? 'done' : ''} disabled={i > reached} onClick={() => { sfx('click'); onGo(i); }} data-testid={`q5-phase-${i}`}>{i + 1}.{l}</button>)}
    </div>
  );
}

export function Table5({ head, rows }: { head: string[]; rows: (string | number)[][] }) {
  return <table className="q5-table"><thead><tr>{head.map((h) => <th key={h}>{h}</th>)}</tr></thead><tbody>{rows.map((r, i) => <tr key={i}>{r.map((c, j) => <td key={j}>{c}</td>)}</tr>)}</tbody></table>;
}

export function OrderList({ items, order, onChange, testId = 'ord' }: { items: { id: string; label: string }[]; order: string[]; onChange: (o: string[]) => void; testId?: string }) {
  const move = (i: number, d: number) => { const o = [...order]; const j = i + d; if (j < 0 || j >= o.length) return; [o[i], o[j]] = [o[j], o[i]]; sfx('click'); onChange(o); };
  return (
    <div className="q5-order">
      {order.map((id, i) => (
        <div key={id} className="row5" data-testid={`${testId}-row-${i}`}>
          <span style={{ width: 30 }}>{i + 1}</span>
          <span style={{ flex: 1 }}>{items.find((x) => x.id === id)?.label ?? id}</span>
          <button type="button" onClick={() => move(i, -1)} aria-label="上へ" data-testid={`${testId}-up-${id}`}>▲</button>
          <button type="button" onClick={() => move(i, 1)} aria-label="下へ" data-testid={`${testId}-down-${id}`}>▼</button>
        </div>
      ))}
    </div>
  );
}

export function Msg({ kind, children, testId }: { kind: 'ok' | 'ng' | 'info'; children: ReactNode; testId?: string }) {
  return <div className={`q5-msg ${kind}`} data-testid={testId}>{children}</div>;
}

/** v5 (§6): cross-region cause → effect cards that have opened (cleared regions change other regions). */
export function RegionLinkCards({ stage }: { stage: RegionId }) {
  const g = useGame();
  const list = linksOpen(g.save).filter((l) => l.from === stage || l.to === stage);
  useEffect(() => {
    const ids = list.map((l) => l.id).filter((id) => !(g.save.v5?.links ?? []).includes(id));
    if (ids.length) store.setSave((s) => { const v = v5(s); for (const id of ids) if (!v.links.includes(id)) v.links.push(id); });
  }, [list.length]); // eslint-disable-line react-hooks/exhaustive-deps
  if (!list.length) return null;
  return (
    <div className="q5-card" data-testid="region-links">
      <h3>地域のつながり</h3>
      {list.map((l) => <div key={l.id} style={{ fontWeight: 800, marginBottom: 4 }} data-testid={`rl-${l.id}`}>{REGION_NAME[l.from]}：{l.cause} → {REGION_NAME[l.to]}：{l.effect}<br /><span className="q5-muted">考えてみよう：{l.question}</span></div>)}
    </div>
  );
}
