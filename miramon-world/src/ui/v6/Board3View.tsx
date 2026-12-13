// v6 推理ボード：事実 → 原因 → 影響 の3列固定。となりの列どうしだけ矢印でつなげる（分岐・合流は自由）。
// 矢印は自動で整理（列ごとの並び替え＋レーン分けで線が重ならない）。点線＝予想、実線＝記録で確かめた、赤＝別の記録と合わない。
import { useMemo, useState } from 'react';
import { autoOrder, allowEdge, boardHint, checkBoard, COLS, COL_LABEL, edgeStatus, routeEdges, type BoardDef, type Col, type Edge3 } from '../../core/v6/board3';
import { sfx } from '../../core/audio';
import { Icon } from '../components/Icon';

const W = 900;
const CW = 236; // card width
const GAP = (W - CW * 3) / 2;
const CH = 60; // card height
const RG = 8; // row gap
const TOP = 44;
const colX = (c: number) => c * (CW + GAP);

export function Board3View({ def, found, edges, onEdges, onDone, doneLabel = 'この推理で作戦を考える' }: {
  def: BoardDef; found: string[]; edges: Edge3[]; onEdges: (e: Edge3[]) => void; onDone: () => void; doneLabel?: string;
}) {
  const [sel, setSel] = useState<string | null>(null);
  const [msg, setMsg] = useState<string>('');
  const [hint, setHint] = useState<string>('');
  const visible = def.nodes.filter((n) => found.includes(n.id)).map((n) => n.id);
  const base: Record<Col, string[]> = { fact: [], cause: [], impact: [] };
  for (const n of def.nodes) base[n.column].push(n.id);
  const order = useMemo(() => autoOrder(def, visible, edges, base), [def, visible.join(), edges]); // eslint-disable-line react-hooks/exhaustive-deps
  const shown: Record<Col, string[]> = { fact: order.fact.filter((x) => visible.includes(x)), cause: order.cause.filter((x) => visible.includes(x)), impact: order.impact.filter((x) => visible.includes(x)) };
  const routes = routeEdges(shown, edges);
  const node = (id: string) => def.nodes.find((n) => n.id === id)!;
  const colIdx = (id: string) => COLS.indexOf(node(id).column);
  const rowIdx = (id: string) => shown[node(id).column].indexOf(id);
  const rows = Math.max(1, ...COLS.map((c) => shown[c].length));
  const H = TOP + rows * (CH + RG) + 10;
  const check = checkBoard(def, edges, found);
  const tap = (id: string) => {
    sfx('click');
    if (!sel) { setSel(id); setMsg('つなぐ先のカードをえらぼう（となりの列だけ）'); return; }
    if (sel === id) { setSel(null); setMsg(''); return; }
    const [a, b] = colIdx(sel) <= colIdx(id) ? [sel, id] : [id, sel];
    const r = allowEdge(def, edges, a, b);
    if (!r.ok) { setMsg(r.reason); sfx('ng'); setSel(id); return; }
    onEdges([...edges, { from: a, to: b }]);
    setSel(null);
    const st = edgeStatus(def, { from: a, to: b }, found);
    setMsg(st === 'supported' ? '記録で確かめられる矢印だ！' : st === 'contradicted' ? (def.contra.find((c) => c.from === a && c.to === b)?.note ?? '別の記録と合わないようだ') : '予想の矢印（点線）。記録で確かめられるかな？');
  };
  const remove = (e: Edge3) => { sfx('click'); onEdges(edges.filter((x) => !(x.from === e.from && x.to === e.to))); };
  const yOf = (id: string, port: number, ports: number) => TOP + rowIdx(id) * (CH + RG) + (CH * (port + 1)) / (ports + 1);
  const selEdges = sel ? edges.filter((e) => e.from === sel || e.to === sel) : [];
  return (
    <div className="b3" data-testid="board3">
      <div className="b3-guide"><Icon name="hint" size={22} />カードを1まいえらんで、となりの列のカードをえらぶと矢印がつながる。1つの原因に事実を何本つないでもいいし、影響へ何本分かれてもいいよ。</div>
      <div className="b3-wrap">
        <div className="b3-area" style={{ width: W, height: H }}>
          {COLS.map((c, ci) => <div key={c} className={`b3-colhead c-${c}`} style={{ left: colX(ci), width: CW }}>{COL_LABEL[c]}</div>)}
          <svg width={W} height={H} className="b3-svg" aria-hidden>
            <defs>
              {['supported', 'hypothesis', 'contradicted'].map((k) => <marker key={k} id={`b3a-${k}`} viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0 L10 5 L0 10 z" className={`b3-head ${k}`} /></marker>)}
            </defs>
            {routes.map((r) => {
              const st = edgeStatus(def, r, found);
              const x1 = colX(r.gap) + CW;
              const x2 = colX(r.gap + 1);
              const lx = x1 + (GAP * (r.lane + 1)) / (r.lanes + 1);
              const y1 = yOf(r.from, r.fromPort, r.fromPorts);
              const y2 = yOf(r.to, r.toPort, r.toPorts);
              const d = `M${x1} ${y1} H${lx} V${y2} H${x2 - 2}`;
              const on = sel === r.from || sel === r.to;
              return (
                <g key={`${r.from}-${r.to}`} data-testid={`b3-edge-${r.from}-${r.to}`} data-status={st}>
                  <path d={d} className={`b3-line ${st} ${on ? 'on' : ''}`} markerEnd={`url(#b3a-${st})`} />
                  {st === 'contradicted' && <text x={lx + 4} y={(y1 + y2) / 2} className="b3-q">？</text>}
                </g>
              );
            })}
          </svg>
          {COLS.map((c, ci) => shown[c].map((id, ri) => {
            const n = node(id);
            const decoy = n.column === 'cause' && !def.mainCauses.includes(id);
            const cs = check.causes.find((x) => x.id === id);
            return (
              <button type="button" key={id} className={`b3-card c-${c} ${sel === id ? 'sel' : ''} ${decoy ? 'rumor' : ''}`} style={{ left: colX(ci), top: TOP + ri * (CH + RG), width: CW, height: CH }} onClick={() => tap(id)} data-testid={`b3-card-${id}`}>
                {n.body}
                {cs && <span className={`b3-ok ${cs.in && cs.out ? 'y' : ''}`}>{cs.in ? '◀' : '・'}{cs.out ? '▶' : '・'}</span>}
              </button>
            );
          }))}
        </div>
      </div>
      <div className="b3-foot">
        <div className="b3-msg" data-testid="b3-msg">{msg || 'カードをえらぼう'}</div>
        {selEdges.length > 0 && <div className="b3-edit">{selEdges.map((e) => <button type="button" key={`${e.from}-${e.to}`} className="q5-pick" onClick={() => remove(e)} data-testid={`b3-del-${e.from}-${e.to}`}>✕ {node(e.from).body.slice(0, 10)}… → {node(e.to).body.slice(0, 10)}…</button>)}</div>}
        <div className="b3-legend"><span className="b3-lg s">━ 記録で確かめた</span><span className="b3-lg h">┅ 予想</span><span className="b3-lg c">┅ 別の記録と合わない</span></div>
        <div className="b3-mira" data-testid="b3-hint"><b><Icon name="hint" size={20} />ミラ博士</b>{hint ? <span>{hint}</span> : <button type="button" className="q5-pick" onClick={() => { sfx('click'); setHint(boardHint(def, edges, found)); }} data-testid="b3-hint-btn">ヒントを聞く</button>}{hint && <button type="button" className="q5-pick" onClick={() => setHint(boardHint(def, edges, found))}>もう一度</button>}</div>
        <div className="b3-status" data-testid="b3-status">確かめた {check.supported}本・予想 {check.hypothesis}本・合わない {check.contradicted}本 ／ 原因 {check.causes.filter((c) => c.in && c.out).length}/{check.causes.length} つながった</div>
        <button type="button" className="btn gold" disabled={!check.ready} onClick={() => { sfx('ok'); onDone(); }} data-testid="b3-done">{doneLabel}</button>
      </div>
    </div>
  );
}
