// Problem-solving board rules: pure functions (unit tested). No UI here.
import type { BoardDef, MapCard, SolutionCard, SortBin } from '../../content/boards/types';
import type { MonsterId } from '../types';

export type Phase = 1 | 2 | 3 | 4 | 5 | 6;
export const PHASES: { id: Phase; label: string; sub: string; icon: string }[] = [
  { id: 1, label: '情報を確かめる', sub: '事実と予想を分ける', icon: 'scope' },
  { id: 2, label: '原因をつなげる', sub: '原因→影響のマップ', icon: 'link' },
  { id: 3, label: '影響を考える', sub: 'だれにどんな影響？', icon: 'heart' },
  { id: 4, label: '解決プラン', sub: '技術とミラモンを選ぶ', icon: 'hint' },
  { id: 5, label: '仲間を集める', sub: '足りない力をさがす', icon: 'monster' },
  { id: 6, label: '実行する', sub: 'プロジェクト開始', icon: 'play' },
];
/** The 4 board areas shown to children; the 6 phases stay as the detailed steps. Monsters appear in areas 3–4. */
export const AREAS = [
  { id: 1, label: '状況', phases: [1] as Phase[] },
  { id: 2, label: '課題', phases: [2, 3] as Phase[] },
  { id: 3, label: '必要な仕事と役割', phases: [4, 5] as Phase[] },
  { id: 4, label: '実行', phases: [6] as Phase[] },
];
export function areaOf(p: Phase) {
  return AREAS.find((a) => a.phases.includes(p))!;
}

export interface BoardEdge { id: string; source: string; target: string; kind: 'cause' | 'solution' }
export interface BoardPos { id: string; x: number; y: number }
export interface PlacedSolution { id: string; monsters: string[]; demeritSeen: boolean }
export interface BoardState {
  phase: Phase;
  maxPhase: Phase;
  sorted: Record<string, SortBin>;
  sortMistakes: number;
  pos: BoardPos[];
  edges: BoardEdge[];
  stakeholders: Record<string, string[]>;
  solutions: PlacedSolution[];
  checks: number;
  done: boolean;
}

export function emptyBoard(): BoardState {
  return { phase: 1, maxPhase: 1, sorted: {}, sortMistakes: 0, pos: [], edges: [], stakeholders: {}, solutions: [], checks: 0, done: false };
}

const anyOf = (req: string[], clues: string[]) => req.length === 0 || req.some((r) => clues.includes(r));
export function unlockedInfos(def: BoardDef, clues: string[]) {
  return def.infos.filter((i) => clues.includes(i.clue));
}
export function unlockedCards(def: BoardDef, clues: string[]) {
  return def.cards.filter((c) => anyOf(c.requires, clues));
}
export function isUnlocked(card: MapCard, clues: string[]) {
  return anyOf(card.requires, clues);
}

// ------------------------------------------------------------------ phase 1
export function sortCheck(def: BoardDef, infoId: string, bin: SortBin): { ok: boolean; hint: string } {
  const info = def.infos.find((i) => i.id === infoId);
  if (!info) return { ok: false, hint: '' };
  if (info.bin === bin) return { ok: true, hint: '' };
  if (info.bin === 'guess') return { ok: false, hint: `「${info.title}」は、まだ決まっていないこと。「〜かも」「悩んでいる」は予想のサインだよ。` };
  if (info.bin === 'condition') return { ok: false, hint: `「${info.title}」は原因ではなく、解決するときに守りたい「条件」だね。` };
  return { ok: false, hint: `「${info.title}」は${info.tag === 'data' ? '調べて分かった数字' : info.tag === 'fact' ? '自分の目で確かめたこと' : '実際に困っている人の話'}。たしかな情報として使えそう。` };
}
export function phase1Done(def: BoardDef, st: BoardState, clues: string[]) {
  const infos = unlockedInfos(def, clues);
  return infos.length > 0 && infos.every((i) => st.sorted[i.id] === i.bin);
}

// ------------------------------------------------------------------ phase 2
export type EdgeStatus = 'core' | 'ok' | 'skip' | 'wrong';
export function classifyEdge(def: BoardDef, from: string, to: string): { status: EdgeStatus; hint: string } {
  const r = def.relations.find((x) => x.from === from && x.to === to);
  if (r) {
    if (r.kind === 'skip') {
      const mid = def.relations.filter((x) => x.from === from && x.kind === 'core').map((x) => x.to).filter((m) => def.relations.some((y) => y.from === m && y.to === to));
      const midTitle = def.cards.find((c) => c.id === mid[0])?.title;
      return { status: 'skip', hint: midTitle ? `つながってはいるけど、あいだに「${midTitle}」をはさむと、もっと分かりやすいよ。` : 'あいだに入るカードがないか考えてみよう。' };
    }
    return { status: r.kind, hint: r.note ?? '' };
  }
  const mis = def.misconceptions.find((m) => m.from === from && m.to === to);
  if (mis) return { status: 'wrong', hint: mis.hint };
  if (def.relations.some((x) => x.from === to && x.to === from)) return { status: 'wrong', hint: '矢印の向きが逆かも。「原因 → 結果」の順につなごう。' };
  const a = def.cards.find((c) => c.id === from), b = def.cards.find((c) => c.id === to);
  if (a && b && a.role === 'impact' && b.role !== 'impact') return { status: 'wrong', hint: `「${a.title}」は結果のほう。何が原因でそうなるのか、逆から考えてみよう。` };
  if (a && b && b.role === 'cause') return { status: 'wrong', hint: `「${b.title}」は左の列の「原因」。原因から右へ向かってつなごう。` };
  return { status: 'wrong', hint: a && b ? `「${a.title}」と「${b.title}」は直接はつながらないみたい。カードの説明をもう一度読んでみよう。` : 'そのつながりはなさそう。' };
}

export interface ChainProgress { id: string; label: string; total: number; done: number; complete: boolean; firstMissing?: [string, string] }
export function chainProgress(def: BoardDef, edges: BoardEdge[]): ChainProgress[] {
  const has = (a: string, b: string) => edges.some((e) => e.kind === 'cause' && e.source === a && e.target === b);
  return def.chains.map((c) => {
    let done = 0;
    let firstMissing: [string, string] | undefined;
    for (let i = 0; i < c.steps.length - 1; i++) {
      if (has(c.steps[i], c.steps[i + 1])) done++;
      else if (!firstMissing) firstMissing = [c.steps[i], c.steps[i + 1]];
    }
    const total = c.steps.length - 1;
    return { id: c.id, label: c.label, total, done, complete: done === total, firstMissing };
  });
}

export interface MapEval {
  status: Record<string, EdgeStatus>;
  hints: Record<string, string>;
  chains: ChainProgress[];
  wrong: number;
  requiredDone: boolean;
  advice: string[];
  complete: boolean;
}
/** Evaluate the cause→effect map. `checks` = how many times the player asked for feedback (more → more concrete hints). */
export function evaluateMap(def: BoardDef, edges: BoardEdge[], checks = 0): MapEval {
  const status: Record<string, EdgeStatus> = {};
  const hints: Record<string, string> = {};
  let wrong = 0;
  for (const e of edges.filter((x) => x.kind === 'cause')) {
    const c = classifyEdge(def, e.source, e.target);
    status[e.id] = c.status;
    if (c.hint) hints[e.id] = c.hint;
    if (c.status === 'wrong') wrong++;
  }
  const chains = chainProgress(def, edges);
  const req = chains.filter((c) => def.requiredChains.includes(c.id));
  const requiredDone = req.every((c) => c.complete);
  const advice: string[] = [];
  const firstWrong = edges.find((e) => status[e.id] === 'wrong');
  if (firstWrong) advice.push(hints[firstWrong.id]);
  const incomplete = req.filter((c) => !c.complete);
  const reveal = def.difficulty === 'easy' ? 1 : def.difficulty === 'normal' ? 2 : 3;
  if (incomplete.length) {
    advice.push(def.difficulty === 'free' && checks < 2 ? `まだつながりが足りない見方があるよ（${incomplete.length}つ）。` : `まだ足りないつながり：${incomplete.map((c) => `${c.label}（あと${c.total - c.done}本）`).join('、')}`);
    if (checks >= reveal && incomplete[0].firstMissing) {
      const t = def.cards.find((c) => c.id === incomplete[0].firstMissing![0])?.title;
      advice.push(`ヒント：「${t}」から出る矢印を考えてみよう。`);
    }
  }
  const skip = edges.find((e) => status[e.id] === 'skip');
  if (!firstWrong && !incomplete.length && skip) advice.push(hints[skip.id]);
  return { status, hints, chains, wrong, requiredDone, advice, complete: requiredDone && wrong === 0 };
}

// ------------------------------------------------------------------ phase 3
export function evaluateStakeholders(def: BoardDef, chosen: Record<string, string[]>) {
  let analyzed = 0;
  let plus = false;
  const wrong: { sid: string; why: string }[] = [];
  for (const s of def.stakeholders) {
    const ids = chosen[s.id] ?? [];
    const opts = s.options.filter((o) => ids.includes(o.id));
    if (opts.some((o) => o.kind !== 'wrong')) analyzed++;
    if (opts.some((o) => o.kind === 'plus')) plus = true;
    for (const o of opts.filter((x) => x.kind === 'wrong')) wrong.push({ sid: s.id, why: o.why ?? `「${o.text}」は、この人への影響としては考えにくいね。` });
  }
  const advice: string[] = [];
  if (wrong.length) advice.push(wrong[0].why);
  if (analyzed < def.minStakeholders) advice.push(`あと${def.minStakeholders - analyzed}人（グループ）の立場で考えてみよう。`);
  if (!plus) advice.push('悪い影響だけでなく、新しい仕事やチャンスが生まれる可能性もないかな？');
  return { analyzed, plus, wrong, advice, complete: analyzed >= def.minStakeholders && plus && wrong.length === 0 };
}

// ------------------------------------------------------------------ phase 4
export function solutionLinks(st: BoardState, solId: string) {
  return st.edges.filter((e) => e.kind === 'solution' && e.source === solId).map((e) => e.target);
}

export function evaluateSolutions(def: BoardDef, st: BoardState, owned: string[]) {
  const placed = st.solutions.map((p) => ({ p, def: def.solutions.find((s) => s.id === p.id)! })).filter((x) => x.def);
  const covered = def.keyCauses.map((g) => ({
    label: g.label,
    ok: placed.some(({ p, def: sd }) => !sd.trap && solutionLinks(st, p.id).some((t) => g.ids.includes(t) && sd.targets.includes(t))),
  }));
  const wrongLinks: string[] = [];
  for (const { p, def: sd } of placed) {
    for (const t of solutionLinks(st, p.id)) {
      if (!sd.targets.includes(t)) wrongLinks.push(`「${sd.title}」で「${def.cards.find((c) => c.id === t)?.title}」は解決しにくそう。ほかの原因につなぎ直してみよう。`);
    }
  }
  const unlinked = placed.filter(({ p, def: sd }) => !sd.trap && solutionLinks(st, p.id).length === 0).map(({ def: sd }) => sd.title);
  const traps = placed.filter(({ def: sd }) => sd.trap).map(({ def: sd }) => sd);
  const needMonster = placed.filter(({ p, def: sd }) => sd.monsters.length > 0 && !sd.trap && p.monsters.length === 0).map(({ def: sd }) => sd.title);
  const misfit: string[] = [];
  for (const { p, def: sd } of placed) for (const m of p.monsters) if (!sd.monsters.includes(m as MonsterId)) misfit.push(`${sd.title}：${m}`);
  const chosen = [...new Set(placed.filter(({ def: sd }) => !sd.trap).flatMap(({ p }) => p.monsters))];
  const missing = chosen.filter((m) => !owned.includes(m));
  const demeritSeen = placed.filter(({ def: sd }) => !sd.trap).every(({ p }) => p.demeritSeen);
  const advice: string[] = [];
  if (wrongLinks.length) advice.push(wrongLinks[0]);
  for (const c of covered.filter((x) => !x.ok)) advice.push(`「${c.label}」の原因に対応する解決策がまだないよ。`);
  if (unlinked.length) advice.push(`「${unlinked[0]}」を、どの原因に使うか矢印でつなごう。`);
  if (needMonster.length) advice.push(`「${needMonster[0]}」を担当するミラモンを選ぼう。`);
  if (traps.length) advice.push(traps[0].trap!);
  if (!demeritSeen) advice.push('それぞれの解決策の「費用・デメリット」も確かめよう。');
  const complete = covered.every((c) => c.ok) && wrongLinks.length === 0 && unlinked.length === 0 && needMonster.length === 0 && traps.length === 0 && demeritSeen;
  return { covered, wrongLinks, unlinked, traps, needMonster, misfit, chosen, missing, demeritSeen, advice, complete };
}

// ------------------------------------------------------------------ overall evaluation
export interface Criterion { id: string; label: string; stars: 1 | 2 | 3; note: string }
const stars = (r: number): 1 | 2 | 3 => (r >= 0.99 ? 3 : r >= 0.6 ? 2 : 1);
export function overall(def: BoardDef, st: BoardState, clues: string[], owned: string[]): Criterion[] {
  const map = evaluateMap(def, st.edges);
  const sh = evaluateStakeholders(def, st.stakeholders);
  const sol = evaluateSolutions(def, st, owned);
  const usedCause = new Set(st.edges.filter((e) => e.kind === 'cause').flatMap((e) => [e.source, e.target]));
  const causes = unlockedCards(def, clues).filter((c) => c.role === 'cause');
  const evidence = causes.length ? causes.filter((c) => usedCause.has(c.id)).length / causes.length : 0;
  const req = map.chains.filter((c) => def.requiredChains.includes(c.id));
  const chainRatio = req.length ? req.filter((c) => c.complete).length / req.length : 0;
  const placed = st.solutions.filter((p) => !def.solutions.find((s) => s.id === p.id)?.trap);
  const fit = placed.length ? placed.filter((p) => { const sd = def.solutions.find((s) => s.id === p.id)!; return p.monsters.length > 0 && p.monsters.every((m) => sd.monsters.includes(m as MonsterId)); }).length / placed.length : 0;
  const dem = placed.length ? placed.filter((p) => p.demeritSeen).length / placed.length : 0;
  return [
    { id: 'evidence', label: '調査した事実に基づいている', stars: stars(evidence), note: `原因カード ${causes.filter((c) => usedCause.has(c.id)).length}/${causes.length} 枚を使った` },
    { id: 'logic', label: '原因と影響の関係が妥当', stars: map.wrong > 0 ? 1 : stars(chainRatio), note: map.wrong ? `見直したい矢印が${map.wrong}本` : `大事なつながり ${req.filter((c) => c.complete).length}/${req.length}` },
    { id: 'views', label: 'いろいろな立場から考えた', stars: sh.analyzed >= def.minStakeholders + 2 && sh.plus ? 3 : sh.analyzed >= def.minStakeholders ? 2 : 1, note: `${sh.analyzed}つの立場${sh.plus ? '・チャンスにも注目' : ''}` },
    { id: 'match', label: '解決策が原因に対応している', stars: stars(sol.covered.filter((c) => c.ok).length / Math.max(1, sol.covered.length)), note: sol.covered.map((c) => `${c.label}${c.ok ? '◯' : '×'}`).join(' ') },
    { id: 'monsters', label: 'ミラモンの能力が合っている', stars: stars(fit), note: `${placed.filter((p) => p.monsters.length).length}つの解決策に担当あり` },
    { id: 'cost', label: '費用やデメリットも考えた', stars: sol.traps.length ? 1 : stars(dem), note: sol.traps.length ? '気になる案が入っている' : `デメリット確認 ${placed.filter((p) => p.demeritSeen).length}/${placed.length}` },
  ];
}

// ------------------------------------------------------------------ layout
export const NODE_W = 210;
export const NODE_H = 104;
export const COL_W = 272;
export const ROW_H = 132;

export function defaultPos(card: { col: number; row: number }): { x: number; y: number } {
  return { x: card.col * COL_W, y: card.row * ROW_H };
}

/** Layered auto layout: column = longest path depth (capped at `maxCols` so the map stays readable on a 1280px stage). */
export function autoLayout(def: BoardDef, ids: string[], edges: BoardEdge[], maxCols = 4): BoardPos[] {
  const causeEdges = edges.filter((e) => e.kind === 'cause' && ids.includes(e.source) && ids.includes(e.target));
  const depth: Record<string, number> = {};
  const card = (id: string) => def.cards.find((c) => c.id === id);
  for (const id of ids) depth[id] = card(id) ? (card(id)!.role === 'cause' ? 0 : Math.max(1, Math.round(card(id)!.col))) : 0;
  // relax along edges (DAG-ish; cycles are bounded by the iteration count)
  for (let it = 0; it < ids.length; it++) {
    let changed = false;
    for (const e of causeEdges) {
      if (depth[e.target] < depth[e.source] + 1) { depth[e.target] = Math.min(depth[e.source] + 1, 12); changed = true; }
    }
    if (!changed) break;
  }
  const solIds = ids.filter((id) => !card(id));
  const cardIds = ids.filter((id) => card(id));
  const colOf = (id: string) => Math.min(depth[id], maxCols - 1);
  const cols = new Map<number, string[]>();
  for (const id of cardIds) cols.set(colOf(id), [...(cols.get(colOf(id)) ?? []), id]);
  const out: BoardPos[] = [];
  const rowOf = (id: string) => card(id)?.row ?? 0;
  const tallest = Math.max(1, ...[...cols.values()].map((l) => l.length));
  for (const [c, list] of cols) {
    list.sort((a, b) => depth[a] - depth[b] || rowOf(a) - rowOf(b));
    const offset = ((tallest - list.length) * ROW_H) / 2;
    list.forEach((id, i) => out.push({ id, x: Math.round(c * COL_W), y: Math.round(offset + i * ROW_H) }));
  }
  solIds.forEach((id, i) => out.push({ id, x: Math.round((i % 6) * 236), y: Math.round(tallest * ROW_H + 70 + Math.floor(i / 6) * 150) }));
  return out;
}

// ------------------------------------------------------------------ plan → project
/** Turn the board's solution plan into placement slots: slot name → monster id (first suitable chosen monster). */
export function planSlots(def: BoardDef, st: BoardState): Record<string, string> {
  const out: Record<string, string> = {};
  const used = new Set<string>();
  let gen = 0;
  for (const p of st.solutions) {
    const sd = def.solutions.find((s) => s.id === p.id);
    if (!sd || !sd.slot) continue;
    if (sd.slot === 'routeA' || sd.slot === 'routeB') { out.route = sd.slot === 'routeA' ? 'A' : 'B'; continue; }
    const m = p.monsters.find((x) => !used.has(x));
    let slot = sd.slot;
    if (slot === 'gen') { slot = gen === 0 ? 'gen1' : 'gen2'; if (gen >= 2) continue; }
    if (!m || out[slot]) continue;
    out[slot] = m;
    used.add(m);
    if (sd.slot === 'gen') gen++;
  }
  return out;
}

export function solutionById(def: BoardDef, id: string): SolutionCard | undefined {
  return def.solutions.find((s) => s.id === id);
}

// ------------------------------------------------------------------ reference solution (tests / debug only)
/** A complete, reasonable board for `def` (not "the" answer — boards accept many plans). Used by tests and the debug API. */
export function solvedBoard(def: BoardDef): BoardState {
  const st = emptyBoard();
  for (const i of def.infos) st.sorted[i.id] = i.bin;
  st.edges = def.relations.filter((r) => r.kind === 'core').map((r) => ({ id: `c--${r.from}--${r.to}`, source: r.from, target: r.to, kind: 'cause' as const }));
  for (const s of def.stakeholders) st.stakeholders[s.id] = s.options.filter((o) => o.kind !== 'wrong').map((o) => o.id);
  const used = new Set<string>();
  for (const g of def.keyCauses) {
    const sd = def.solutions.find((x) => !x.trap && !used.has(x.id) && x.targets.some((t) => g.ids.includes(t)));
    if (!sd) continue;
    used.add(sd.id);
    const target = sd.targets.find((t) => g.ids.includes(t))!;
    st.solutions.push({ id: sd.id, monsters: sd.monsters.slice(0, 1), demeritSeen: true });
    st.edges.push({ id: `s--${sd.id}--${target}`, source: sd.id, target, kind: 'solution' });
  }
  st.phase = 6;
  st.maxPhase = 6;
  st.checks = 1;
  return st;
}
