// Recruitment plan (data/recruitment.json) + "can every starter clear the stage?" checks. Pure functions.
import data from '../../data/recruitment.json';
import type { Condition, MonsterId } from '../types';
import { SLOTS, optionsFor, simulate, type Team } from './stage01';
import { STAGE02, simulate02 } from './stage02';
import { STAGE03, simulate03 } from './stage03';

export type RecruitMethod = 'story' | 'minigame' | 'quiz' | 'battle';
export interface RecruitDef {
  id: MonsterId;
  stage: string;
  place: string;
  method: RecruitMethod;
  game: string;
  need: Condition;
  required: 'no' | 'starter-dependent' | 'yes';
  reason: string;
  episode: string;
  after: string;
}
export const STARTERS = data.starters as MonsterId[];
export const RECRUITS = data.recruits as unknown as RecruitDef[];
export const RECRUIT_MAP = Object.fromEntries(RECRUITS.map((r) => [r.id, r])) as Record<MonsterId, RecruitDef>;
export const METHOD_LABEL: Record<RecruitMethod, string> = { story: 'ストーリー', minigame: 'ミニゲーム', quiz: 'クイズ', battle: '課題解決バトル' };
/** The three starters the player did not pick can also be met in town after stage 1 (optional). */
export const TOWN_RETURN: Condition = data.optionalReturns.townAfter as Condition;

/** Condition under which the encounter appears (the player first notices the problem it solves). */
export function recruitNeed(id: MonsterId): Condition {
  return RECRUIT_MAP[id]?.need ?? { flag: 'never' };
}

const ORDER = ['prologue', 'stage01', 'stage02', 'stage03'];
/** Monsters that can be on the team by the time the player reaches `stage` (starter + every recruit up to it). */
export function obtainableBy(stage: string, starter: MonsterId): MonsterId[] {
  const n = ORDER.indexOf(stage);
  const ids = new Set<MonsterId>([starter]);
  for (const r of RECRUITS) if (ORDER.indexOf(r.stage) <= n && r.id !== starter) ids.add(r.id);
  // ener can already be met in the forest after the prologue (recruit stage is where it becomes needed)
  if (n >= 1) ids.add('ener');
  return [...ids];
}

function* combos<T>(lists: T[][]): Generator<T[]> {
  if (!lists.length) { yield []; return; }
  const [head, ...rest] = lists;
  for (const h of head) for (const r of combos(rest)) yield [h, ...r];
}

/** Every successful stage-1 plan using only `owned` monsters (+ residents' help). */
export function stage1Plans(owned: string[]): Team[] {
  const lists = SLOTS.map((sl) => [undefined, ...optionsFor(sl).map((o) => o.id).filter((id) => id.startsWith('local_') || owned.includes(id))]);
  const out: Team[] = [];
  for (const c of combos(lists)) {
    const mons = c.filter((x) => x && !x.startsWith('local_'));
    if (new Set(mons).size !== mons.length) continue;
    const team = Object.fromEntries(SLOTS.map((sl, i) => [sl, c[i]]).filter(([, v]) => v)) as Team;
    if (simulate(team).success) out.push(team);
  }
  return out;
}
export function stage2Solvable(owned: string[]): boolean {
  const pick = (xs: { id: string }[]) => [undefined, ...xs.map((x) => x.id).filter((id) => owned.includes(id))];
  for (const p of pick(STAGE02.slots.purifier)) for (const pi of pick(STAGE02.slots.pipe)) for (const m of pick(STAGE02.slots.monitor)) for (const route of ['A', 'B'] as const) {
    const used = [p, pi, m].filter(Boolean);
    if (new Set(used).size !== used.length) continue;
    if (simulate02({ purifier: p, pipe: pi, monitor: m, route }).success) return true;
  }
  return false;
}
export function stage3Solvable(owned: string[]): boolean {
  const pick = (xs: { id: string }[]) => [undefined, ...xs.map((x) => x.id).filter((id) => owned.includes(id))];
  for (const g1 of pick(STAGE03.gen)) for (const g2 of pick(STAGE03.gen)) for (const st of pick(STAGE03.storage)) for (const sv of pick(STAGE03.saving)) {
    if (simulate03({ gen1: g1, gen2: g2, storage: st, saving: sv }).success) return true;
  }
  return false;
}

/** Smallest number of extra monsters (besides the starter) needed for a stage-1 success, and one such set. */
export function minimalStage1(starter: MonsterId): { extra: number; example: Team | null; strategies: number } {
  const plans = stage1Plans(obtainableBy('stage01', starter));
  let best: Team | null = null;
  let extra = Infinity;
  for (const t of plans) {
    const n = Object.values(t).filter((id) => id && !id.startsWith('local_') && id !== starter).length;
    if (n < extra) { extra = n; best = t; }
  }
  return { extra: best ? extra : -1, example: best, strategies: plans.length };
}

/** Logical NOT of a condition (used for "not yet noticed the problem" talk branches). */
export function negate(c: Condition): Condition {
  if ('all' in c) return { any: c.all.map(negate) };
  if ('any' in c) return { all: c.any.map(negate) };
  return { ...c, not: !c.not } as Condition;
}
