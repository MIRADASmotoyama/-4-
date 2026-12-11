// v6 (2026-12-11): the reasoning board — three fixed columns 事実 → 原因 → 影響 (pack 01_CORE A).
// fact→cause = the fact supports a cause candidate; cause→impact = the cause leads to the impact.
// Only those two directions between NEIGHBOURING columns can be connected (no fact→impact, no reverse, no same column,
// no duplicate, no cycle). Branches (1→many) and merges (many→1) are allowed. Whether a link is ALLOWED is separate from
// whether it is RIGHT (teaching): a wrong but allowed link stays as an unverified hypothesis until a record contradicts it.
// Pure functions only (tests/unit/v6-board3.test.ts).

export type Col = 'fact' | 'cause' | 'impact';
export const COLS: Col[] = ['fact', 'cause', 'impact'];
export const COL_LABEL: Record<Col, string> = { fact: '事実（見たこと・記録）', cause: '原因（なぜ？）', impact: '影響（どうなる？）' };

export interface Node3 { id: string; stageId: string; column: Col; body: string; sourceId: string }
export type EdgeStatus = 'hypothesis' | 'supported' | 'contradicted';
export interface Edge3 { from: string; to: string }
export interface Rule3 { from: string; to: string; evidence: string[]; note?: string }
export interface BoardDef {
  stageId: string;
  nodes: Node3[];
  /** links that the records support (with the node ids that must be found first) */
  truth: Rule3[];
  /** links a record contradicts (shown as 「別の記録を見よう」 when that record is found) */
  contra: Rule3[];
  /** the causes the plan has to answer (the puzzle slots follow them) */
  mainCauses: string[];
}

export function allowEdge(def: BoardDef, edges: Edge3[], from: string, to: string): { ok: true } | { ok: false; reason: string } {
  const a = def.nodes.find((n) => n.id === from);
  const b = def.nodes.find((n) => n.id === to);
  if (!a || !b) return { ok: false, reason: 'カードが見つからない' };
  if (a.stageId !== b.stageId) return { ok: false, reason: 'ちがう地域のカードはつなげない' };
  if (a.column === b.column) return { ok: false, reason: '同じ列どうしはつなげない。となりの列につなごう' };
  if (a.column === 'fact' && b.column === 'impact') return { ok: false, reason: '事実と影響のあいだには「原因」が入るよ。まず原因につなごう' };
  const okDir = (a.column === 'fact' && b.column === 'cause') || (a.column === 'cause' && b.column === 'impact');
  if (!okDir) return { ok: false, reason: '矢印は 事実 → 原因 → 影響 の向きだけ' };
  if (edges.some((e) => e.from === from && e.to === to)) return { ok: false, reason: 'もうつながっている' };
  if (reaches(edges, to, from)) return { ok: false, reason: 'ぐるっと回る矢印はつくれない' };
  return { ok: true };
}

function reaches(edges: Edge3[], start: string, goal: string): boolean {
  const seen = new Set<string>();
  const st = [start];
  while (st.length) {
    const n = st.pop()!;
    if (n === goal) return true;
    if (seen.has(n)) continue;
    seen.add(n);
    for (const e of edges) if (e.from === n) st.push(e.to);
  }
  return false;
}

/** Status of one link with the records found so far (`found` = node ids unlocked by the investigation). */
export function edgeStatus(def: BoardDef, e: Edge3, found: string[]): EdgeStatus {
  const c = def.contra.find((r) => r.from === e.from && r.to === e.to);
  if (c && c.evidence.every((x) => found.includes(x))) return 'contradicted';
  const t = def.truth.find((r) => r.from === e.from && r.to === e.to);
  if (t && t.evidence.every((x) => found.includes(x))) return 'supported';
  return 'hypothesis';
}

export interface BoardCheck {
  /** each main cause: has a fact leading in and an impact leading out (not contradicted) */
  causes: { id: string; in: boolean; out: boolean; supported: boolean }[];
  /** the board can be saved and the next step opens (saving with little evidence is allowed: it stays a hypothesis) */
  ready: boolean;
  supported: number;
  hypothesis: number;
  contradicted: number;
}
export function checkBoard(def: BoardDef, edges: Edge3[], found: string[]): BoardCheck {
  const st = edges.map((e) => ({ e, s: edgeStatus(def, e, found) }));
  const causes = def.mainCauses.map((id) => {
    const ins = st.filter((x) => x.e.to === id && x.s !== 'contradicted');
    const outs = st.filter((x) => x.e.from === id && x.s !== 'contradicted');
    return { id, in: ins.length > 0, out: outs.length > 0, supported: ins.some((x) => x.s === 'supported') && outs.some((x) => x.s === 'supported') };
  });
  return {
    causes,
    ready: causes.every((c) => c.in && c.out),
    supported: st.filter((x) => x.s === 'supported').length,
    hypothesis: st.filter((x) => x.s === 'hypothesis').length,
    contradicted: st.filter((x) => x.s === 'contradicted').length,
  };
}

/** Dr. Mira's next hint (one at a time; never the answer). */
export function boardHint(def: BoardDef, edges: Edge3[], found: string[]): string {
  const c = checkBoard(def, edges, found);
  if (!edges.length) return '見たことと、そうなった理由は別じゃ。まず「事実」のカードを1まいえらんで、それが手がかりになる「原因」につないでみよう。';
  if (c.contradicted) return 'その矢印は、別の記録と合わないようじゃ。「別の記録を見よう」と出ている線をえらんで、つなぎ直してみよう。';
  const noIn = c.causes.find((x) => !x.in);
  if (noIn) return `「${def.nodes.find((n) => n.id === noIn.id)?.body}」を支える事実は、どの記録かな？ 現地で見つけたカードを思い出そう。`;
  const noOut = c.causes.find((x) => !x.out);
  if (noOut) return `その原因が続くと、町の人にどんなことが起こるかな？「${def.nodes.find((n) => n.id === noOut.id)?.body}」から影響へつないでみよう。`;
  if (c.hypothesis) return '点線の矢印は、まだ確かめていない予想じゃ。調べていない場所の記録で確かめられるかもしれん。このまま進んでもよいぞ。';
  return 'よし、どの原因にも「事実」と「影響」がつながった。この原因それぞれに合う解決を、パズルで考えよう。';
}

// ---------------------------------------------------------------- layout (auto-routed orthogonal lines in lanes)
export interface Placed { id: string; col: number; row: number }
export interface Route { from: string; to: string; gap: 0 | 1; lane: number; lanes: number; fromPort: number; fromPorts: number; toPort: number; toPorts: number }

/** Card order per column: given order, but the "auto-arrange" button sorts each column by the average row of its links. */
export function autoOrder(def: BoardDef, visible: string[], edges: Edge3[], order: Record<Col, string[]>): Record<Col, string[]> {
  const out: Record<Col, string[]> = { fact: [...order.fact], cause: [...order.cause], impact: [...order.impact] };
  const pos = (id: string) => { for (const c of COLS) { const i = out[c].indexOf(id); if (i >= 0) return i; } return 0; };
  // cause column first by its facts, then facts by their causes, then impacts by their causes (two passes)
  for (let pass = 0; pass < 2; pass++) {
    for (const c of ['cause', 'fact', 'impact'] as Col[]) {
      const bary = (id: string) => {
        const nb = edges.filter((e) => e.from === id || e.to === id).map((e) => pos(e.from === id ? e.to : e.from));
        return nb.length ? nb.reduce((a, b) => a + b, 0) / nb.length : pos(id) + 0.01;
      };
      const keyed = out[c].filter((id) => visible.includes(id)).map((id) => ({ id, k: bary(id) }));
      keyed.sort((a, b) => a.k - b.k);
      out[c] = [...keyed.map((x) => x.id), ...out[c].filter((id) => !visible.includes(id))];
    }
  }
  void def;
  return out;
}

/**
 * Lines between neighbouring columns: each gap has one vertical lane per link (no two links share a lane, so lines never
 * run on top of each other); each card spreads its links over separate ports (top→bottom in the order of the other end).
 */
export function routeEdges(nodesOrder: Record<Col, string[]>, edges: Edge3[]): Route[] {
  const colOf = (id: string) => COLS.findIndex((c) => nodesOrder[c].includes(id));
  const rowOf = (id: string) => nodesOrder[COLS[colOf(id)]]?.indexOf(id) ?? 0;
  const valid = edges.filter((e) => colOf(e.from) >= 0 && colOf(e.to) === colOf(e.from) + 1);
  const routes: Route[] = [];
  for (const gap of [0, 1] as const) {
    const es = valid.filter((e) => colOf(e.from) === gap).sort((a, b) => rowOf(a.from) - rowOf(b.from) || rowOf(a.to) - rowOf(b.to));
    // lanes: links going down use the left lanes first, links going up the right ones → fewer crossings
    const down = es.filter((e) => rowOf(e.to) >= rowOf(e.from));
    const up = es.filter((e) => rowOf(e.to) < rowOf(e.from)).reverse();
    const ordered = [...down, ...up];
    ordered.forEach((e, lane) => {
      const outs = es.filter((x) => x.from === e.from).sort((a, b) => rowOf(a.to) - rowOf(b.to));
      const ins = es.filter((x) => x.to === e.to).sort((a, b) => rowOf(a.from) - rowOf(b.from));
      routes.push({ from: e.from, to: e.to, gap, lane, lanes: ordered.length, fromPort: outs.indexOf(e), fromPorts: outs.length, toPort: ins.indexOf(e), toPorts: ins.length });
    });
  }
  return routes;
}
