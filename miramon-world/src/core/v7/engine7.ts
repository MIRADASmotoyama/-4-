// v7 short games: the seven reference judges from the bond pack (engine.mjs), typed.
// Pure functions. The answer fields (group / correct / order) are never rendered by the UI.

export type GameType = 'sort' | 'order' | 'evidence' | 'allocate' | 'build' | 'route' | 'schedule';

export interface SortCase { id: string; level: number; prompt: string; groups: string[]; items: { label: string; group: string }[] }
export interface OrderCase { id: string; level: number; prompt: string; items: string[] }
export interface EvidenceCase { id: string; level: number; prompt: string; items: { label: string; correct: boolean }[] }
export interface AllocateCase { id: string; level: number; prompt: string; total: number; rows: { label: string; lo: number; hi: number }[] }
export interface BuildCase { id: string; level: number; prompt: string; budget: number; goals: number[]; goalLabels: string[]; items: { label: string; cost: number; effects: number[] }[] }
export interface RouteCase { id: string; level: number; prompt: string; nodes: string[]; edges: { a: string; b: string; cost: number }[]; start: string; end: string; required: string[]; budget: number }
export interface ScheduleCase { id: string; level: number; prompt: string; bins: { label: string; capacity: number }[]; items: { label: string; size: number; allowed: string[] }[] }
export type AnyCase = SortCase | OrderCase | EvidenceCase | AllocateCase | BuildCase | RouteCase | ScheduleCase;

export interface ShortGame {
  id: string; monster: string; title: string; type: GameType; skill: string;
  intro: string; success: string; hint: string; asset?: string; cases: AnyCase[];
}

/** a player's answer: for sort/schedule one label (or null) per item; order = item indexes in the player's order;
 * evidence/build = chosen item indexes; allocate = numbers per row; route = node path */
export type Answer = (string | null)[] | number[] | string[];

const ints = (xs: unknown): xs is number[] => Array.isArray(xs) && xs.every((x) => Number.isInteger(x));
const sameSet = (a: unknown, b: number[]) => Array.isArray(a) && a.length === b.length && new Set(a).size === a.length && a.every((x) => b.includes(x as number));

export function initialAnswer(type: GameType, c: AnyCase): Answer {
  switch (type) {
    case 'sort': case 'schedule': return (c as SortCase).items.map(() => null);
    case 'order': case 'evidence': case 'build': return [];
    case 'allocate': return (c as AllocateCase).rows.map(() => 0);
    case 'route': return [(c as RouteCase).start];
  }
}

export interface Judge { ok: boolean; detail: Record<string, unknown> }

export function evaluateShort(type: GameType, c: AnyCase, v: Answer): Judge {
  switch (type) {
    case 'sort': {
      const k = c as SortCase;
      const correct = k.items.map((x, i) => v?.[i] === x.group);
      return { ok: Array.isArray(v) && v.length === k.items.length && correct.every(Boolean), detail: { correct } };
    }
    case 'order': {
      const k = c as OrderCase;
      const correct = Array.isArray(v) ? (v as number[]).map((x, i) => x === i) : [];
      return { ok: Array.isArray(v) && v.length === k.items.length && correct.every(Boolean), detail: { correct } };
    }
    case 'evidence': {
      const k = c as EvidenceCase;
      const wanted = k.items.flatMap((x, i) => (x.correct ? [i] : []));
      const picked = Array.isArray(v) ? (v as number[]) : [];
      return { ok: sameSet(v, wanted), detail: { relevant: picked.filter((i) => wanted.includes(i)).length, totalRelevant: wanted.length, extra: picked.filter((i) => !wanted.includes(i)).length } };
    }
    case 'allocate': {
      const k = c as AllocateCase;
      const valid = ints(v) && v.length === k.rows.length && v.every((x) => x >= 0);
      const used = valid ? (v as number[]).reduce((a, b) => a + b, 0) : null;
      const targets = k.rows.map((r, i) => valid && (v as number[])[i] >= r.lo && (v as number[])[i] <= r.hi);
      return { ok: valid && used === k.total && targets.every(Boolean), detail: { used, targets } };
    }
    case 'build': {
      const k = c as BuildCase;
      const valid = ints(v) && new Set(v).size === v.length && v.every((i) => i >= 0 && i < k.items.length);
      const cost = valid ? (v as number[]).reduce((s, i) => s + k.items[i].cost, 0) : null;
      const effects = k.goals.map((_, j) => (valid ? (v as number[]).reduce((s, i) => s + k.items[i].effects[j], 0) : 0));
      return { ok: valid && cost! <= k.budget && effects.every((x, j) => x >= k.goals[j]), detail: { cost, effects } };
    }
    case 'route': {
      const k = c as RouteCase;
      const path = (Array.isArray(v) ? v : []) as string[];
      let cost = 0;
      let connected = Array.isArray(path) && path.length >= 2 && path.every((x) => k.nodes.includes(x));
      if (connected) {
        for (let i = 1; i < path.length; i++) {
          const e = k.edges.find((e) => (e.a === path[i - 1] && e.b === path[i]) || (e.b === path[i - 1] && e.a === path[i]));
          if (!e) { connected = false; break; }
          cost += e.cost;
        }
      }
      const visited = k.required.map((x) => path.includes(x));
      return { ok: connected && path[0] === k.start && path[path.length - 1] === k.end && cost <= k.budget && visited.every(Boolean), detail: { cost: connected ? cost : null, visited, connected } };
    }
    case 'schedule': {
      const k = c as ScheduleCase;
      const a = v as (string | null)[];
      const valid = Array.isArray(a) && a.length === k.items.length && a.every((x) => k.bins.some((b) => b.label === x));
      const loads = k.bins.map((b) => k.items.reduce((s, x, i) => s + (a?.[i] === b.label ? x.size : 0), 0));
      const allowed = k.items.map((x, i) => x.allowed.includes(a?.[i] as string));
      return { ok: valid && allowed.every(Boolean) && loads.every((x, i) => x <= k.bins[i].capacity), detail: { loads, allowed } };
    }
  }
}

/** "a meaningful attempt": the plan is complete (no empty submit). Mirrors completedAttempt in the pack. */
export function isCompleteAttempt(type: GameType, c: AnyCase, v: Answer): boolean {
  switch (type) {
    case 'sort': case 'schedule': return Array.isArray(v) && v.length === (c as SortCase).items.length && v.every((x) => x !== null);
    case 'order': return Array.isArray(v) && v.length === (c as OrderCase).items.length;
    case 'allocate': return ints(v) && v.length === (c as AllocateCase).rows.length && v.reduce((a, b) => a + b, 0) === (c as AllocateCase).total;
    case 'route': {
      const k = c as RouteCase; const p = v as string[];
      return Array.isArray(p) && p.length > 1 && (p[p.length - 1] === k.end || ((evaluateShort('route', c, v).detail.cost as number | null) ?? 0) >= k.budget);
    }
    case 'evidence': case 'build': return Array.isArray(v) && v.length > 0;
  }
}

// ---- quizzes
export interface Quiz {
  id: string; monster: string; level: number; type: 'single' | 'number' | 'multi';
  question: string; options?: string[]; answer: string | number | string[]; explanation: string; hint: string;
}

/** 全角数字・全角マイナスも受け付ける */
export function normalizeNumber(s: string): string {
  return String(s ?? '').trim().replace(/[０-９]/g, (d) => String.fromCharCode(d.charCodeAt(0) - 0xfee0)).replace(/[－ー−]/g, '-');
}

export function quizCheck(q: Quiz, v: unknown): boolean {
  if (q.type === 'multi') {
    const a = q.answer as string[];
    return Array.isArray(v) && v.length === a.length && new Set(v).size === v.length && v.every((x) => a.includes(x as string));
  }
  if (q.type === 'number') {
    const s = normalizeNumber(String(v ?? ''));
    return /^-?\d+$/.test(s) && Number(s) === q.answer;
  }
  return v === q.answer;
}

/** deterministic shuffle (so a reload shows the same order inside one try, but tries differ) */
export function shuffled<T>(xs: T[], seed: number): T[] {
  const a = [...xs];
  let s = (seed >>> 0) || 1;
  for (let i = a.length - 1; i > 0; i--) {
    s = (s * 1664525 + 1013904223) >>> 0;
    const j = s % (i + 1);
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
