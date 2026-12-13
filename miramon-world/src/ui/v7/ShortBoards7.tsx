// v7: the seven short-game boards (sort / order / evidence / allocate / build / route / schedule). Tap to operate
// (no drag needed), every board shows the live state drawn in code (meters, loads, path cost). The answer fields of
// the data (group / correct / item order) are never rendered.
import { useMemo, useState } from 'react';
import { shuffled, evaluateShort, type AllocateCase, type AnyCase, type Answer, type BuildCase, type EvidenceCase, type GameType, type OrderCase, type RouteCase, type ScheduleCase, type SortCase } from '../../core/v7/engine7';

export interface BoardProps { type: GameType; c: AnyCase; v: Answer; set: (v: Answer) => void; seed: number; marks?: Record<string, unknown> | null }

export function Board7(p: BoardProps) {
  switch (p.type) {
    case 'sort': return <SortBoard {...p} />;
    case 'schedule': return <ScheduleBoard {...p} />;
    case 'order': return <OrderBoard {...p} />;
    case 'evidence': return <EvidenceBoard {...p} />;
    case 'allocate': return <AllocateBoard {...p} />;
    case 'build': return <BuildBoard {...p} />;
    case 'route': return <RouteBoard {...p} />;
  }
}

/** how to play, shown before the board (one line per engine) */
export const HOW7: Record<GameType, string> = {
  sort: 'カードをタップしてえらび、入れたい箱をタップしよう。箱の中のカードをタップすると外せるよ。',
  schedule: '品物をタップしてえらび、置く場所をタップ。場所には入る量の上限があるよ。',
  order: 'はじめにすることから順番にタップしよう。まちがえたら「一つもどす」。',
  evidence: '役に立つと思うカードを全部タップしよう。もう一度タップで外せるよ。',
  allocate: '「−」「＋」で量を決めよう。全部を使い切り、それぞれの「必要な量」に合わせるよ。',
  build: '使うものをタップしてえらぼう。予算の中で、全部の目標メーターをいっぱいにしよう。',
  route: '出発地から、となりの場所を順にタップして道を作ろう。最後の場所をタップすると一つもどるよ。',
};

function SortBoard({ c, v, set, seed, marks }: BoardProps) {
  const k = c as SortCase;
  const a = v as (string | null)[];
  const [sel, setSel] = useState<number | null>(null);
  const order = useMemo(() => shuffled(k.items.map((_, i) => i), seed), [k, seed]);
  const correct = marks?.correct as boolean[] | undefined;
  const put = (g: string) => { if (sel === null) return; const n = [...a]; n[sel] = g; set(n); setSel(null); };
  return (
    <div className="b7-sort" data-testid="b7-sort">
      <div className="b7-pool">
        {order.filter((i) => a[i] === null).map((i) => <button key={i} type="button" className={`b7-card ${sel === i ? 'sel' : ''}`} data-testid={`b7-item-${i}`} onClick={() => setSel(sel === i ? null : i)}>{k.items[i].label}</button>)}
        {order.every((i) => a[i] !== null) && <span className="muted">全部のカードを入れたよ。「ためす」を押そう。</span>}
      </div>
      <div className="b7-bins">
        {k.groups.map((g, gi) => (
          <div key={g} className={`b7-bin ${sel !== null ? 'target' : ''}`} data-testid={`b7-bin-${gi}`} role="button" tabIndex={0} onClick={() => put(g)} onKeyDown={(e) => { if (e.key === 'Enter') put(g); }}>
            <b>{g}</b>
            {order.filter((i) => a[i] === g).map((i) => <button key={i} type="button" className={`b7-card small ${correct ? (correct[i] ? 'good' : 'bad') : ''}`} data-testid={`b7-placed-${i}`} onClick={(e) => { e.stopPropagation(); if (sel !== null) { put(g); return; } const n = [...a]; n[i] = null; set(n); }}>{k.items[i].label}</button>)}
          </div>
        ))}
      </div>
    </div>
  );
}

function ScheduleBoard({ c, v, set, seed, marks }: BoardProps) {
  const k = c as ScheduleCase;
  const a = v as (string | null)[];
  const [sel, setSel] = useState<number | null>(null);
  const order = useMemo(() => shuffled(k.items.map((_, i) => i), seed), [k, seed]);
  const loads = k.bins.map((b) => k.items.reduce((s, x, i) => s + (a[i] === b.label ? x.size : 0), 0));
  const allowed = marks?.allowed as boolean[] | undefined;
  const put = (b: string) => { if (sel === null) return; const n = [...a]; n[sel] = b; set(n); setSel(null); };
  return (
    <div className="b7-sort" data-testid="b7-schedule">
      <div className="b7-pool">
        {order.filter((i) => a[i] === null).map((i) => (
          <button key={i} type="button" className={`b7-card ${sel === i ? 'sel' : ''}`} data-testid={`b7-item-${i}`} onClick={() => setSel(sel === i ? null : i)}>
            {k.items[i].label}<small>大きさ {k.items[i].size}・おける所：{k.items[i].allowed.join('／')}</small>
          </button>
        ))}
      </div>
      <div className="b7-bins">
        {k.bins.map((b, bi) => (
          <div key={b.label} className={`b7-bin ${sel !== null ? 'target' : ''} ${loads[bi] > b.capacity ? 'over' : ''}`} data-testid={`b7-bin-${bi}`} role="button" tabIndex={0} onClick={() => put(b.label)} onKeyDown={(e) => { if (e.key === 'Enter') put(b.label); }}>
            <b>{b.label}</b>
            <div className="b7-meter"><i style={{ width: `${Math.min(100, (loads[bi] / b.capacity) * 100)}%` }} /><span>{loads[bi]} / {b.capacity}</span></div>
            {order.filter((i) => a[i] === b.label).map((i) => <button key={i} type="button" className={`b7-card small ${allowed ? (allowed[i] ? 'good' : 'bad') : ''}`} data-testid={`b7-placed-${i}`} onClick={(e) => { e.stopPropagation(); if (sel !== null) { put(b.label); return; } const n = [...a]; n[i] = null; set(n); }}>{k.items[i].label}（{k.items[i].size}）</button>)}
          </div>
        ))}
      </div>
    </div>
  );
}

function OrderBoard({ c, v, set, seed, marks }: BoardProps) {
  const k = c as OrderCase;
  const a = v as number[];
  const order = useMemo(() => shuffled(k.items.map((_, i) => i), seed), [k, seed]);
  const correct = marks?.correct as boolean[] | undefined;
  return (
    <div className="b7-order" data-testid="b7-order">
      <div className="b7-pool">
        {order.filter((i) => !a.includes(i)).map((i) => <button key={i} type="button" className="b7-card" data-testid={`b7-item-${i}`} onClick={() => set([...a, i])}>{k.items[i]}</button>)}
      </div>
      <ol className="b7-steps">
        {k.items.map((_, n) => (
          <li key={n} className={a[n] === undefined ? 'empty' : correct ? (correct[n] ? 'good' : 'bad') : ''} data-testid={`b7-step-${n}`}>
            <span className="num">{n + 1}</span>{a[n] !== undefined ? k.items[a[n]] : '（まだ）'}
          </li>
        ))}
      </ol>
      <button type="button" className="btn small" disabled={!a.length} onClick={() => set(a.slice(0, -1))} data-testid="b7-undo">一つもどす</button>
    </div>
  );
}

function EvidenceBoard({ c, v, set, seed, marks }: BoardProps) {
  const k = c as EvidenceCase;
  const a = v as number[];
  const order = useMemo(() => shuffled(k.items.map((_, i) => i), seed), [k, seed]);
  return (
    <div className="b7-evidence" data-testid="b7-evidence">
      {order.map((i) => (
        <button key={i} type="button" className={`b7-ev ${a.includes(i) ? 'on' : ''}`} aria-pressed={a.includes(i)} data-testid={`b7-item-${i}`} onClick={() => set(a.includes(i) ? a.filter((x) => x !== i) : [...a, i])}>
          <span className="lens">{a.includes(i) ? '✓' : '🔍'}</span>{k.items[i].label}
        </button>
      ))}
      {marks && <div className="b7-note" data-testid="b7-ev-note">役に立つカード {String(marks.relevant)} / {String(marks.totalRelevant)} 枚見つけた{Number(marks.extra) ? `・関係のないカードが ${String(marks.extra)} 枚まざっている` : ''}</div>}
    </div>
  );
}

function AllocateBoard({ c, v, set, marks }: BoardProps) {
  const k = c as AllocateCase;
  const a = v as number[];
  const used = a.reduce((x, y) => x + y, 0);
  const targets = marks?.targets as boolean[] | undefined;
  const step = (i: number, d: number) => { const n = [...a]; n[i] = Math.max(0, n[i] + d); if (d > 0 && used >= k.total) return; set(n); };
  return (
    <div className="b7-alloc" data-testid="b7-allocate">
      <div className="b7-total" data-testid="b7-left">のこり <b>{k.total - used}</b> / {k.total}</div>
      {k.rows.map((r, i) => (
        <div key={r.label} className={`b7-row ${targets ? (targets[i] ? 'good' : 'bad') : ''}`}>
          <b>{r.label}</b><small>必要な量 {r.lo}〜{r.hi}</small>
          <button type="button" className="btn small" onClick={() => step(i, -1)} disabled={a[i] <= 0} data-testid={`b7-minus-${i}`} aria-label={`${r.label}をへらす`}>−</button>
          <span className="b7-val" data-testid={`b7-val-${i}`}>{a[i]}</span>
          <button type="button" className="btn small" onClick={() => step(i, 1)} disabled={used >= k.total} data-testid={`b7-plus-${i}`} aria-label={`${r.label}をふやす`}>＋</button>
          <div className="b7-meter"><i style={{ width: `${Math.min(100, (a[i] / Math.max(1, r.hi)) * 100)}%` }} /><em style={{ left: `${(r.lo / Math.max(1, r.hi)) * 100}%` }} /></div>
        </div>
      ))}
    </div>
  );
}

function BuildBoard({ c, v, set }: BoardProps) {
  const k = c as BuildCase;
  const a = v as number[];
  const cost = a.reduce((s, i) => s + k.items[i].cost, 0);
  const eff = k.goals.map((_, j) => a.reduce((s, i) => s + k.items[i].effects[j], 0));
  return (
    <div className="b7-build" data-testid="b7-build">
      <div className="b7-goals">
        <div className={`b7-budget ${cost > k.budget ? 'over' : ''}`} data-testid="b7-cost">予算 {cost} / {k.budget}</div>
        {k.goalLabels.map((g, j) => (
          <div key={g} className="b7-goal"><b>{g}</b><div className="b7-meter"><i className={eff[j] >= k.goals[j] ? 'full' : ''} style={{ width: `${Math.min(100, (eff[j] / Math.max(1, k.goals[j])) * 100)}%` }} /><span>{eff[j]} / {k.goals[j]}</span></div></div>
        ))}
      </div>
      <div className="b7-items">
        {k.items.map((it, i) => (
          <button key={it.label} type="button" className={`b7-tool ${a.includes(i) ? 'on' : ''}`} aria-pressed={a.includes(i)} data-testid={`b7-item-${i}`} onClick={() => set(a.includes(i) ? a.filter((x) => x !== i) : [...a, i])}>
            <b>{it.label}</b><small>費用 {it.cost}</small>
            <span className="eff">{it.effects.map((e, j) => (e ? <i key={j}>{k.goalLabels[j]}+{e}</i> : null))}</span>
          </button>
        ))}
      </div>
    </div>
  );
}

function RouteBoard({ c, v, set, marks }: BoardProps) {
  const k = c as RouteCase;
  const path = v as string[];
  const W = 620, H = 300;
  const pos = useMemo(() => {
    const n = k.nodes.length;
    return Object.fromEntries(k.nodes.map((x, i) => {
      const t = Math.PI + (i / n) * Math.PI * 2;
      return [x, { x: W / 2 + Math.cos(t) * (W / 2 - 70), y: H / 2 + Math.sin(t) * (H / 2 - 40) }];
    }));
  }, [k]);
  const last = path[path.length - 1];
  const adj = (x: string) => k.edges.some((e) => (e.a === last && e.b === x) || (e.b === last && e.a === x));
  const onPath = (a: string, b: string) => path.some((x, i) => i > 0 && ((path[i - 1] === a && x === b) || (path[i - 1] === b && x === a)));
  const cost = path.reduce((s, x, i) => (i ? s + (k.edges.find((e) => (e.a === path[i - 1] && e.b === x) || (e.b === path[i - 1] && e.a === x))?.cost ?? 0) : 0), 0);
  const tap = (x: string) => {
    if (x === last && path.length > 1) return set(path.slice(0, -1));
    if (adj(x)) set([...path, x]);
  };
  const res = marks ? evaluateShort('route', c, path) : null;
  return (
    <div className="b7-route" data-testid="b7-route">
      <div className="b7-route-info">
        <span data-testid="b7-route-cost" className={cost > k.budget ? 'over' : ''}>コスト {cost} / {k.budget}</span>
        <span>かならず通る：{k.required.map((r) => <b key={r} className={path.includes(r) ? 'ok' : ''}>{r}{path.includes(r) ? ' ✓' : ''}</b>)}</span>
        <span>ゴール：<b>{k.end}</b></span>
      </div>
      <svg viewBox={`0 0 ${W} ${H}`} className="b7-svg" role="img" aria-label="道の地図">
        {k.edges.map((e, i) => {
          const p = pos[e.a], q = pos[e.b];
          return <g key={i}><line x1={p.x} y1={p.y} x2={q.x} y2={q.y} className={onPath(e.a, e.b) ? 'on' : ''} /><text x={(p.x + q.x) / 2} y={(p.y + q.y) / 2 - 6} className="cost">{e.cost}</text></g>;
        })}
      </svg>
      {k.nodes.map((x) => (
        <button key={x} type="button" data-testid={`b7-node-${k.nodes.indexOf(x)}`}
          className={`b7-node ${path.includes(x) ? 'in' : ''} ${x === last ? 'cur' : ''} ${adj(x) && x !== last ? 'next' : ''} ${x === k.start ? 'start' : ''} ${x === k.end ? 'goal' : ''}`}
          style={{ left: `${(pos[x].x / W) * 100}%`, top: `${(pos[x].y / H) * 100}%` }} onClick={() => tap(x)}>{x}</button>
      ))}
      <div className="b7-pathline" data-testid="b7-path">{path.join(' → ')}</div>
      {res && !res.ok && <div className="b7-note">{res.detail.connected ? '' : 'つながっていない所があるよ。'}{(res.detail.cost as number) > k.budget ? 'コストが予算をこえているよ。' : ''}</div>}
    </div>
  );
}
