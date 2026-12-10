// v5 (2026-12-08) save block: the thinking record of each region quest, specialty missions, Mira-Link experiments,
// investment research, region links and post-clear problems. Optional in SaveData (older saves load unchanged).
// Pure functions; the UI calls them inside store.setSave (one write = one transaction).
import type { SaveData } from '../types';
import type { RegionId } from '../v4';
import { sanitizeAttempts, type Attempt } from './attempts';

export interface QuestRun {
  at: number;
  plan: string[];
  /** stage 2: farm/factory order; stage 3: facility priority */
  order?: string[];
  scenario?: string;
  /** prediction made BEFORE running */
  pred: { value: number; weak?: string; blocks?: string[] };
  /** evidence cards the player chose as the reason */
  reasons: string[];
  /** from the 2nd run on: what was changed and why (card ids) */
  change?: { what: string; why: string };
  result: { value: number; pass: boolean; weak: string; stars: number[] };
}
export interface Quest {
  phase: number;
  /** first hypothesis (card id) and the final one */
  hypo?: string;
  hypoAfter?: string;
  talked: string[];
  found: string[];
  settled: string[];
  /** v5.1: each arrow carries the records the child attached and how sure they are */
  arrows: { from: string; to: string; ev?: string[]; conf?: 'sure' | 'maybe' }[];
  plan: string[];
  order?: string[];
  runs: QuestRun[];
  /** v5.1: places in the order they were visited, why the first one, verifications done */
  visitOrder?: string[];
  firstWhy?: string;
  checks?: number;
  /** v5.1: the one-time transfer (different condition): prediction, result with the same plan, the one change and the result after it */
  transfer?: { pred: number; same: number; changed?: string[]; after?: number; done: boolean };
  /** v5.1: small string map (stage 2: which water line each user is connected to; stage 3: what each time block does) */
  slots?: Record<string, string>;
  passed: boolean;
  /** advanced missions cleared (stage 2: growth/drought; stage 3: weather ids) */
  advanced: string[];
  /** stage 2 experiment / stage 3 forecast */
  experiment?: string[];
  forecast?: Record<string, number>;
  shortPred?: string[];
  /** reflection: which axis the player put first, short text (teacher reads it, not auto-graded) */
  priority?: string;
  note?: string;
  discoveries: string[];
}
export interface MissionRec { done: boolean; tries: number; hints: number; at: number; answer?: string }
export interface LabExp { pred: string; ok: boolean; at: number }
export interface InvestResearch { at: number; round: string; picks: Record<string, '+' | '-' | '?'>; key: string; reason: string; choice: string; pred: string; result?: string; reasonScore?: number; v51?: Invest51 }
/** v5.1 case study: the business studied, the two cards connected, the unknowns, the range, the amount and the judgement quality items passed */
export interface Invest51 { model: string; sales: string; cost: string; unknowns: string[]; range: [number, number]; amount: string; quality: string[]; tagsOk: number }
export interface V5State {
  quests: Partial<Record<RegionId, Quest>>;
  missions: Record<string, MissionRec>;
  /** hint level used per hint id (0..4) */
  hints: Record<string, number>;
  lab: Record<string, LabExp>;
  research: InvestResearch[];
  /** region link cards opened (cross-region cause→effect) */
  links: string[];
  /** post-clear problems: id → cleared */
  after: Record<string, boolean>;
  /** boss battle: predictions made / right */
  bossReads: Record<string, { tries: number; right: number; won?: string }>;
  /** v5.1: 51 when the save was created by v5.1 (older saves have no ver → old boards stay usable for them) */
  ver?: number;
  /** v5.1: every run / experiment / mission simulation / investment decision (what was thought, done and seen) */
  attempts: Attempt[];
  /** v5.1: Mira-Link condition experiments: link id → condition id → measured with/without */
  linkExp: Record<string, Record<string, { with: number; without: number; at: number }>>;
}

export const emptyQuest = (): Quest => ({ phase: 0, talked: [], found: [], settled: [], arrows: [], plan: [], runs: [], passed: false, advanced: [], discoveries: [] });
function sanitizeInvest51(x: Record<string, unknown>): Invest51 {
  const rg = Array.isArray(x.range) ? x.range.map((v) => Math.max(-100, Math.min(100, num(v)))) : [0, 0];
  return { model: String(x.model ?? '').slice(0, 20), sales: String(x.sales ?? '').slice(0, 20), cost: String(x.cost ?? '').slice(0, 20), unknowns: strs(x.unknowns, 6, 20), range: [rg[0] ?? 0, rg[1] ?? 0], amount: String(x.amount ?? '').slice(0, 10), quality: strs(x.quality, 8, 20), tagsOk: num(x.tagsOk) };
}
export const emptyV5 = (): V5State => ({ quests: {}, missions: {}, hints: {}, lab: {}, research: [], links: [], after: {}, bossReads: {}, attempts: [], linkExp: {} });

export function v5(save: SaveData): V5State {
  if (!save.v5) save.v5 = emptyV5();
  return save.v5;
}
export const v5r = (save: SaveData): V5State => save.v5 ?? emptyV5();
export function quest(save: SaveData, stage: RegionId): Quest {
  const s = v5(save);
  return (s.quests[stage] ??= emptyQuest());
}
export const questR = (save: SaveData, stage: RegionId): Quest => save.v5?.quests?.[stage] ?? emptyQuest();

const strs = (x: unknown, max = 60, len = 40) => (Array.isArray(x) ? x.filter((v): v is string => typeof v === 'string' && v.length <= len).slice(0, max) : []);
const num = (x: unknown, d = 0) => (typeof x === 'number' && isFinite(x) ? x : d);

function sanitizeRun(r: unknown): QuestRun | null {
  if (!r || typeof r !== 'object') return null;
  const o = r as Record<string, unknown>;
  const pred = (o.pred ?? {}) as Record<string, unknown>;
  const res = (o.result ?? {}) as Record<string, unknown>;
  const ch = o.change as Record<string, unknown> | undefined;
  return {
    at: num(o.at), plan: strs(o.plan, 30), order: o.order ? strs(o.order, 6) : undefined, scenario: typeof o.scenario === 'string' ? o.scenario.slice(0, 20) : undefined,
    pred: { value: num(pred.value), weak: typeof pred.weak === 'string' ? pred.weak.slice(0, 20) : undefined, blocks: pred.blocks ? strs(pred.blocks, 4) : undefined },
    reasons: strs(o.reasons, 6),
    change: ch && typeof ch.what === 'string' && typeof ch.why === 'string' ? { what: ch.what.slice(0, 30), why: ch.why.slice(0, 30) } : undefined,
    result: { value: num(res.value), pass: res.pass === true, weak: typeof res.weak === 'string' ? res.weak.slice(0, 20) : '', stars: Array.isArray(res.stars) ? (res.stars as unknown[]).map((x) => Math.max(1, Math.min(3, num(x, 1)))).slice(0, 6) : [] },
  };
}
function sanitizeQuest(q: unknown): Quest | undefined {
  if (!q || typeof q !== 'object') return undefined;
  const o = q as Record<string, unknown>;
  const arrows = Array.isArray(o.arrows) ? (o.arrows as unknown[]).filter((a): a is { from: string; to: string; ev?: unknown; conf?: unknown } => !!a && typeof (a as { from?: unknown }).from === 'string' && typeof (a as { to?: unknown }).to === 'string').slice(0, 40)
    .map((a) => ({ from: a.from.slice(0, 20), to: a.to.slice(0, 20), ...(Array.isArray(a.ev) ? { ev: strs(a.ev, 4) } : {}), ...(a.conf === 'sure' || a.conf === 'maybe' ? { conf: a.conf as 'sure' | 'maybe' } : {}) })) : [];
  const tr = o.transfer && typeof o.transfer === 'object' ? (o.transfer as Record<string, unknown>) : undefined;
  const fc: Record<string, number> = {};
  if (o.forecast && typeof o.forecast === 'object') for (const [k, v] of Object.entries(o.forecast as Record<string, unknown>)) if (k.length < 12) fc[k] = Math.max(0, Math.min(200, num(v)));
  return {
    phase: Math.max(0, Math.min(20, Math.floor(num(o.phase)))), hypo: typeof o.hypo === 'string' ? o.hypo.slice(0, 20) : undefined, hypoAfter: typeof o.hypoAfter === 'string' ? o.hypoAfter.slice(0, 20) : undefined,
    talked: strs(o.talked), found: strs(o.found), settled: strs(o.settled), arrows, plan: strs(o.plan, 30), order: o.order ? strs(o.order, 6) : undefined,
    runs: Array.isArray(o.runs) ? (o.runs as unknown[]).map(sanitizeRun).filter((x): x is QuestRun => !!x).slice(-30) : [],
    passed: o.passed === true, advanced: strs(o.advanced, 10), experiment: o.experiment ? strs(o.experiment, 6) : undefined, forecast: Object.keys(fc).length ? fc : undefined,
    shortPred: o.shortPred ? strs(o.shortPred, 4) : undefined, priority: typeof o.priority === 'string' ? o.priority.slice(0, 12) : undefined,
    note: typeof o.note === 'string' ? o.note.slice(0, 200) : undefined, discoveries: strs(o.discoveries, 20, 80),
    ...(o.visitOrder ? { visitOrder: strs(o.visitOrder, 8) } : {}), ...(typeof o.firstWhy === 'string' ? { firstWhy: o.firstWhy.slice(0, 20) } : {}), ...(typeof o.checks === 'number' ? { checks: Math.max(0, Math.min(999, Math.floor(o.checks))) } : {}),
    ...(o.slots && typeof o.slots === 'object' ? { slots: Object.fromEntries(Object.entries(o.slots as Record<string, unknown>).filter(([k, v]) => k.length <= 20 && typeof v === 'string' && v.length <= 20).slice(0, 20)) as Record<string, string> } : {}),
    ...(tr ? { transfer: { pred: num(tr.pred), same: num(tr.same), changed: tr.changed ? strs(tr.changed, 4) : undefined, after: tr.after === undefined ? undefined : num(tr.after), done: tr.done === true } } : {}),
  };
}
export function sanitizeV5(raw: unknown): V5State | undefined {
  if (!raw || typeof raw !== 'object') return undefined;
  const o = raw as Record<string, unknown>;
  const out = emptyV5();
  if (o.quests && typeof o.quests === 'object') for (const st of ['stage01', 'stage02', 'stage03'] as RegionId[]) { const q = sanitizeQuest((o.quests as Record<string, unknown>)[st]); if (q) out.quests[st] = q; }
  if (o.missions && typeof o.missions === 'object') for (const [k, v] of Object.entries(o.missions as Record<string, unknown>)) {
    if (k.length > 30 || !v || typeof v !== 'object') continue;
    const m = v as Record<string, unknown>;
    out.missions[k] = { done: m.done === true, tries: num(m.tries), hints: num(m.hints), at: num(m.at), answer: typeof m.answer === 'string' ? m.answer.slice(0, 200) : undefined };
  }
  if (o.hints && typeof o.hints === 'object') for (const [k, v] of Object.entries(o.hints as Record<string, unknown>)) if (k.length <= 40) out.hints[k] = Math.max(0, Math.min(4, num(v)));
  if (o.lab && typeof o.lab === 'object') for (const [k, v] of Object.entries(o.lab as Record<string, unknown>)) if (k.length <= 20 && v && typeof v === 'object') { const l = v as Record<string, unknown>; out.lab[k] = { pred: typeof l.pred === 'string' ? l.pred.slice(0, 20) : '', ok: l.ok === true, at: num(l.at) }; }
  if (Array.isArray(o.research)) out.research = (o.research as unknown[]).filter((x): x is Record<string, unknown> => !!x && typeof x === 'object').slice(-20).map((r) => ({
    at: num(r.at), round: String(r.round ?? '').slice(0, 20), picks: Object.fromEntries(Object.entries((r.picks ?? {}) as Record<string, unknown>).filter(([k, v]) => k.length <= 20 && (v === '+' || v === '-' || v === '?')).slice(0, 10)) as Record<string, '+' | '-' | '?'>,
    key: String(r.key ?? '').slice(0, 20), reason: String(r.reason ?? '').slice(0, 40), choice: String(r.choice ?? '').slice(0, 20), pred: String(r.pred ?? '').slice(0, 20), result: r.result === undefined ? undefined : String(r.result).slice(0, 20), reasonScore: r.reasonScore === undefined ? undefined : Math.max(0, Math.min(3, num(r.reasonScore))),
    ...(r.v51 && typeof r.v51 === 'object' ? { v51: sanitizeInvest51(r.v51 as Record<string, unknown>) } : {}),
  }));
  out.links = strs(o.links, 30);
  if (o.after && typeof o.after === 'object') for (const [k, v] of Object.entries(o.after as Record<string, unknown>)) if (k.length <= 20) out.after[k] = v === true;
  if (o.bossReads && typeof o.bossReads === 'object') for (const [k, v] of Object.entries(o.bossReads as Record<string, unknown>)) if (k.length <= 10 && v && typeof v === 'object') { const b = v as Record<string, unknown>; out.bossReads[k] = { tries: num(b.tries), right: num(b.right), won: typeof b.won === 'string' ? b.won.slice(0, 20) : undefined }; }
  if (o.ver === 51) out.ver = 51;
  out.attempts = sanitizeAttempts(o.attempts);
  if (o.linkExp && typeof o.linkExp === 'object') for (const [k, v] of Object.entries(o.linkExp as Record<string, unknown>)) {
    if (k.length > 20 || !v || typeof v !== 'object') continue;
    const m: Record<string, { with: number; without: number; at: number }> = {};
    for (const [c, r] of Object.entries(v as Record<string, unknown>).slice(0, 8)) if (c.length <= 20 && r && typeof r === 'object') { const x = r as Record<string, unknown>; m[c] = { with: num(x.with), without: num(x.without), at: num(x.at) }; }
    out.linkExp[k] = m;
  }
  return out;
}

// ------------------------------------------------------------------ anti brute force: running a plan needs thinking
export interface RunInput { pred?: number | null; reasons: string[]; change?: { what: string; why: string } | null }
/**
 * Why the run button is locked (null = can run). v5.1: only a minimal operation guard (a prediction and one reason card).
 * The change from the previous run is detected automatically (attempts.ts), so it is no longer asked for.
 */
export function runBlock(_q: Pick<Quest, 'runs'>, inp: RunInput): string | null {
  if (inp.pred === undefined || inp.pred === null) return '先に「結果の予想」を入れよう';
  if (!inp.reasons.length) return 'この作戦にした理由（証拠カード）を1つ以上えらぼう';
  return null;
}
/** Record a run (only when runBlock allows it). Returns false when blocked. */
export function recordRun(save: SaveData, stage: RegionId, run: QuestRun): boolean {
  const q = quest(save, stage);
  if (runBlock(q, { pred: run.pred.value, reasons: run.reasons, change: run.change })) return false;
  q.runs.push(run);
  if (q.runs.length > 30) q.runs.splice(0, q.runs.length - 30);
  if (run.result.pass) q.passed = true;
  return true;
}
/** Prediction accuracy label (prediction is never graded; it is compared). */
export function predGap(pred: number, actual: number): { gap: number; label: string } {
  const gap = actual - pred;
  const a = Math.abs(gap);
  return { gap, label: a <= 5 ? 'ほぼ予想どおり' : gap > 0 ? `予想より ${a} 多かった` : `予想より ${a} 少なかった` };
}

/** Change reasons the player picks after a run (cards, not free text). */
export const CHANGE_WHAT = [
  { id: 'weak', label: 'いちばん弱いところを強くした' },
  { id: 'cost', label: '費用をへらした' },
  { id: 'env', label: '自然へのえいきょうをへらした' },
  { id: 'people', label: '困っている人の立場を考えた' },
  { id: 'future', label: '条件が悪い日にそなえた' },
  { id: 'try', label: '別の組み合わせをためした' },
];
export const CHANGE_WHY = [
  { id: 'result', label: '結果の数字を見たから' },
  { id: 'pred', label: '予想とちがったから' },
  { id: 'voice', label: '住民の声を思い出したから' },
  { id: 'data', label: '調べたデータを見直したから' },
  { id: 'hint', label: 'ドクター・ミラの問いかけで気づいたから' },
];
