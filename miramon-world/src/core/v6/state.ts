// v6 (2026-12-11) save state. Optional on SaveData (older saves load without it and keep every v5.1 record as is).
// One store.setSave per change = one save transaction; event ids in `done` make one-time rewards reload-safe.
import type { SaveData } from '../types';

export const V6_REGIONS = ['stage04', 'stage05', 'stage06', 'stage07', 'stage08'] as const;
export type V6Region = (typeof V6_REGIONS)[number];
export const V6_STEPS = ['arrive', 'encounter', 'field', 'board', 'recruit', 'play', 'puzzle', 'battle', 'recovery', 'story', 'invest', 'done'] as const;
export type V6Step = (typeof V6_STEPS)[number];

export interface PuzzleRun { at: number; placed: Record<string, string>; success: boolean; variant: boolean; predicted?: string; metrics: Record<string, unknown>; helpers?: Record<string, string[]>; added?: number }
export interface RegionProg {
  step: V6Step;
  /** spots investigated (ids) and the board cards they unlocked (node ids) */
  spots: string[];
  found: string[];
  edges: { from: string; to: string }[];
  order?: Record<string, string[]>;
  /** region play (unique mini-game) result */
  play?: Record<string, unknown>;
  /** solution puzzle: current placement, runs (prediction recorded before each run), the approved plan + reason */
  placed: Record<string, string>;
  /** v6 final: helpers per cause (up to 2 per cause, 2 in the region) */
  helpers?: Record<string, string[]>;
  runs: PuzzleRun[];
  approved?: { placed: Record<string, string>; reason: string; at: number; variantOk: boolean; helpers?: Record<string, string[]> };
  /** v6 final (stages 1–3): the board was rebuilt from an older save (auto-filled from the records; can be redone) */
  migrated?: boolean;
  /** what the child thought after the region (the Miramon's story → which business to support and why) */
  story?: { liked: string; why: string; support: string };
}
export interface PracticeLot { id: number; domain: string; principal: number; value: number; boughtDay: number }
export interface PracticeState {
  cash: number;
  lots: PracticeLot[];
  day: number;
  trades: { at: number; kind: 'buy' | 'sell' | 'reset'; domain?: string; amount: number }[];
  next: number;
  /** the required first experience with Dr. Mira (buy → news → price change → reflection) */
  first?: { domain: string; amount: number; news: string; before: number; after: number; reflection: string; at: number };
  resets: number;
}
export interface GoldState { split?: { now: number; save: number; long: number }; day: number; holdings: Record<string, number>; cash: number; log: string[]; done?: boolean }
export interface V6State {
  ver: 60;
  regions: Partial<Record<string, RegionProg>>;
  /** investmentExperience[domain]: set on the first purchase (practice or normal account); selling or a loss never removes it */
  exp: Record<string, number>;
  practice: PracticeState;
  /** one-time events already applied (reload-safe) */
  done: string[];
  gold?: GoldState;
  /** stage08 ending: the future the player chose */
  future?: string;
}

export function emptyPractice(): PracticeState { return { cash: 3000, lots: [], day: 0, trades: [], next: 1, resets: 0 }; }
export function emptyV6(): V6State { return { ver: 60, regions: {}, exp: {}, practice: emptyPractice(), done: [] }; }
export function emptyRegion(): RegionProg { return { step: 'arrive', spots: [], found: [], edges: [], placed: {}, runs: [] }; }

/** Mutable access (inside store.setSave). */
export function v6(save: SaveData): V6State {
  if (!save.v6) save.v6 = emptyV6();
  return save.v6;
}
/** Read-only access (render). */
export function v6r(save: SaveData): V6State { return save.v6 ?? emptyV6(); }
export function region6(save: SaveData, id: string): RegionProg {
  const s = v6(save);
  return (s.regions[id] ??= emptyRegion());
}
export const region6r = (save: SaveData, id: string): RegionProg => v6r(save).regions[id] ?? emptyRegion();
export function once6(save: SaveData, id: string): boolean {
  const s = v6(save);
  if (s.done.includes(id)) return false;
  s.done.push(id);
  return true;
}
export const stepIndex = (s: V6Step) => V6_STEPS.indexOf(s);
/** Advance a region (never goes back). */
export function advance6(save: SaveData, id: string, to: V6Step) {
  const r = region6(save, id);
  if (stepIndex(to) > stepIndex(r.step)) r.step = to;
}

/** Load-time cleanup: anything malformed falls back to defaults (never throws). */
export function sanitizeV6(raw: unknown): V6State | undefined {
  if (!raw || typeof raw !== 'object') return undefined;
  const r = raw as Partial<V6State>;
  const base = emptyV6();
  const p = (r.practice ?? {}) as Partial<PracticeState>;
  return {
    ver: 60,
    regions: typeof r.regions === 'object' && r.regions ? r.regions : {},
    exp: typeof r.exp === 'object' && r.exp ? r.exp : {},
    practice: {
      ...base.practice,
      ...(typeof p.cash === 'number' && p.cash >= 0 ? { cash: p.cash } : {}),
      lots: Array.isArray(p.lots) ? p.lots : [],
      day: typeof p.day === 'number' ? p.day : 0,
      trades: Array.isArray(p.trades) ? p.trades : [],
      next: typeof p.next === 'number' ? p.next : 1,
      resets: typeof p.resets === 'number' ? p.resets : 0,
      ...(p.first ? { first: p.first } : {}),
    },
    done: Array.isArray(r.done) ? r.done.filter((x) => typeof x === 'string') : [],
    ...(r.gold ? { gold: r.gold } : {}),
    ...(typeof r.future === 'string' ? { future: r.future } : {}),
  };
}
