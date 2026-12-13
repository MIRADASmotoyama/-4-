// v7 (2026-12-13): bond (親密度) and the training-game records. Optional on SaveData: an older save gets it
// on first use (everyone starts at 0, levels and EXP are untouched). One store.setSave per result = one save
// transaction, and each reward is keyed by an event id in `ledger`, so reloads, double clicks and retries
// never pay twice. Bond never goes down and does not make battles stronger.
import type { MonsterId, SaveData } from '../types';
import { gainExp } from '../engine';
import { emptyBond, type BondState } from './bondSave';
export { emptyBond, sanitizeBond } from './bondSave';
export type { BondState, CaseRecord, QuizRecord } from './bondSave';

export const BOND_RANKS = [
  { min: 0, name: 'なかま' },
  { min: 20, name: '息ぴったり' },
  { min: 40, name: '頼れる相棒' },
  { min: 60, name: '名コンビ' },
  { min: 80, name: '大切な相棒' },
] as const;

export function rankOf(bond: number) {
  let r: (typeof BOND_RANKS)[number] = BOND_RANKS[0];
  for (const x of BOND_RANKS) if (bond >= x.min) r = x;
  return r;
}

export function bondOf(s: SaveData, id: MonsterId): number {
  return s.bond?.bond[id] ?? 0;
}

/** can this monster play its games? (owned, not borrowed) */
export function canTrain(s: SaveData, id: MonsterId): boolean {
  const m = s.monsters[id];
  return !!m && !m.borrowed;
}

function ensure(s: SaveData): BondState {
  if (!s.bond) s.bond = emptyBond();
  return s.bond;
}

export interface Payout { bond: number; exp: number; ups: string[]; events: string[] }

/** reward values (pack 02_INTEGRATION_AND_REWARDS.md, tuning values) */
export const REWARD = {
  attempt: { bond: 2, exp: 5 },
  success: { bond: 3, exp: 15 },
  reflection: { bond: 1, exp: 3 },
  quizAnswer: { bond: 0, exp: 1 },
  quizCorrect: { bond: 1, exp: 3 },
} as const;

function pay(s: SaveData, mon: MonsterId, eventId: string, r: { bond: number; exp: number }, out: Payout) {
  const b = ensure(s);
  if (b.ledger.includes(eventId)) return;
  b.ledger.push(eventId);
  b.bond[mon] = Math.min(100, (b.bond[mon] ?? 0) + r.bond);
  out.bond += r.bond;
  out.exp += r.exp;
  out.events.push(eventId);
  if (r.exp > 0) out.ups.push(...gainExp(s, r.exp, mon));
}

/**
 * Record one finished game run. `complete` = the plan was finished and run (empty submits pay nothing).
 * Mutates the given save (call inside store.setSave with a copy) and returns what was paid.
 */
export function recordGame(s: SaveData, mon: MonsterId, caseId: string, run: { complete: boolean; success: boolean; metrics?: Record<string, unknown> }): Payout {
  const out: Payout = { bond: 0, exp: 0, ups: [], events: [] };
  if (!canTrain(s, mon) || !run.complete) return out;
  const b = ensure(s);
  const rec = b.cases[caseId] ?? { attempt: false, success: false, reflection: false, tries: 0, at: 0 };
  rec.tries += 1;
  rec.at = Date.now();
  if (!rec.attempt) { rec.attempt = true; pay(s, mon, `g:${caseId}:attempt`, REWARD.attempt, out); }
  if (run.success) {
    if (!rec.success) { rec.success = true; pay(s, mon, `g:${caseId}:success`, REWARD.success, out); }
    if (run.metrics) rec.best = run.metrics;
  }
  b.cases[caseId] = rec;
  return out;
}

/** the reflection after seeing a result (what to change and why). Not graded; must not be empty. */
export function recordReflection(s: SaveData, mon: MonsterId, caseId: string, note: string): Payout {
  const out: Payout = { bond: 0, exp: 0, ups: [], events: [] };
  const text = note.trim();
  if (!canTrain(s, mon) || text.length < 2) return out;
  const b = ensure(s);
  const rec = b.cases[caseId];
  if (!rec?.attempt) return out;
  rec.note = text.slice(0, 200);
  if (!rec.reflection) { rec.reflection = true; pay(s, mon, `g:${caseId}:reflection`, REWARD.reflection, out); }
  return out;
}

export function recordQuiz(s: SaveData, mon: MonsterId, quizId: string, correct: boolean): Payout {
  const out: Payout = { bond: 0, exp: 0, ups: [], events: [] };
  if (!canTrain(s, mon)) return out;
  const b = ensure(s);
  const rec = b.quiz[quizId] ?? { answered: false, correct: false, tries: 0, at: 0 };
  rec.tries += 1;
  rec.at = Date.now();
  if (!rec.answered) { rec.answered = true; pay(s, mon, `q:${quizId}:answer`, REWARD.quizAnswer, out); }
  if (correct && !rec.correct) { rec.correct = true; pay(s, mon, `q:${quizId}:correct`, REWARD.quizCorrect, out); }
  b.quiz[quizId] = rec;
  return out;
}

/** carpet: owned (not borrowed) monsters only, up to 3, the companion first by default */
export function carpetOf(s: SaveData): MonsterId[] {
  const own = (Object.keys(s.monsters) as MonsterId[]).filter((id) => canTrain(s, id));
  const chosen = (s.bond?.carpet ?? []).filter((id) => own.includes(id));
  if (chosen.length) return chosen.slice(0, 3);
  const first = [s.companion, s.partner, ...own].filter((x): x is MonsterId => !!x && own.includes(x as MonsterId));
  return [...new Set(first)].slice(0, 3);
}

