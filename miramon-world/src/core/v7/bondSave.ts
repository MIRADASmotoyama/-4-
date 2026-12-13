// v7: bond save block types + sanitizer. No game-logic imports here (save.ts imports this; avoids an import cycle).
import type { MonsterId } from '../types';

export interface CaseRecord { attempt: boolean; success: boolean; reflection: boolean; tries: number; best?: Record<string, unknown>; note?: string; at: number }
export interface QuizRecord { answered: boolean; correct: boolean; tries: number; at: number }
export interface BondState {
  /** bond 0..100 per monster */
  bond: Partial<Record<MonsterId, number>>;
  /** short game case id ("tech-01-1") or signature case id ("tech-signature-1") → record */
  cases: Record<string, CaseRecord>;
  quiz: Record<string, QuizRecord>;
  /** one-time reward event ids */
  ledger: string[];
  /** monsters on the carpet (up to 3, owned only) */
  carpet: MonsterId[];
  /** first visit guide shown */
  roomGuide?: boolean;
  /** last place before entering the room (restored when leaving) */
  away?: { mapId: string; x: number; y: number } | null;
  /** a game left in the middle (resume) */
  active?: { kind: 'short' | 'sig'; caseId: string; state: unknown; at: number } | null;
}

export function emptyBond(): BondState {
  return { bond: {}, cases: {}, quiz: {}, ledger: [], carpet: [] };
}

const MON_IDS = ['tech', 'agri', 'ener', 'logi', 'aqua', 'seed', 'dro', 'friz', 'gear', 'coin', 'cure', 'link'];
const isObj = (x: unknown): x is Record<string, unknown> => !!x && typeof x === 'object' && !Array.isArray(x);

export function sanitizeBond(raw: unknown): BondState | undefined {
  if (!isObj(raw)) return undefined;
  const out = emptyBond();
  if (isObj(raw.bond)) for (const [k, v] of Object.entries(raw.bond)) if (MON_IDS.includes(k) && typeof v === 'number' && v >= 0) out.bond[k as MonsterId] = Math.min(100, Math.floor(v));
  if (isObj(raw.cases)) for (const [k, v] of Object.entries(raw.cases).slice(0, 400)) {
    if (!isObj(v)) continue;
    out.cases[k] = { attempt: !!v.attempt, success: !!v.success, reflection: !!v.reflection, tries: Number(v.tries) || 0, at: Number(v.at) || 0, best: isObj(v.best) ? v.best : undefined, note: typeof v.note === 'string' ? v.note.slice(0, 200) : undefined };
  }
  if (isObj(raw.quiz)) for (const [k, v] of Object.entries(raw.quiz).slice(0, 400)) {
    if (!isObj(v)) continue;
    out.quiz[k] = { answered: !!v.answered, correct: !!v.correct, tries: Number(v.tries) || 0, at: Number(v.at) || 0 };
  }
  if (Array.isArray(raw.ledger)) out.ledger = [...new Set(raw.ledger.filter((x): x is string => typeof x === 'string'))].slice(0, 2000);
  if (Array.isArray(raw.carpet)) out.carpet = raw.carpet.filter((x): x is MonsterId => MON_IDS.includes(x as string)).slice(0, 3);
  if (raw.roomGuide) out.roomGuide = true;
  if (isObj(raw.away) && typeof raw.away.mapId === 'string') out.away = { mapId: raw.away.mapId, x: Number(raw.away.x) || 0, y: Number(raw.away.y) || 0 };
  if (isObj(raw.active) && (raw.active.kind === 'short' || raw.active.kind === 'sig') && typeof raw.active.caseId === 'string') out.active = { kind: raw.active.kind, caseId: raw.active.caseId, state: raw.active.state, at: Number(raw.active.at) || 0 };
  return out;
}
