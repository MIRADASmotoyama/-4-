// v6 final (2026-12-12): stages 1–3 use the shared 3-column board and multi-Miramon puzzle (state in save.v6.regions[stage0X]).
// New quest steps (index): 0 start · 1 investigation · 2 推理ボード · 3 解決パズル · 4 the region's own game · 5 result · 6 other day · 7 advanced.
// Old saves (before this version) are migrated ONCE (flag v6f.early): party, money, records and keys are kept. A player who
// already holds the key gets the board filled from the records (marked `migrated`, can be redone); a player who had passed the
// old board without a key goes back to the new board only (plans and records stay). The raw save is backed up before that.
import type { SaveData } from '../types';
import { EARLY, EARLY_IDS, type EarlyId } from '../../content/v6/early';
import { checkBoard } from './board3';
import { emptyRegion, emptyV6, region6r, type RegionProg } from './state';

export const EARLY_STEP = { board: 2, puzzle: 3, play: 4 } as const;
/** old index where the new steps were inserted, and how many (stage01 replaced its board, so 1 step is new there) */
const INSERT: Record<EarlyId, { at: number; n: number }> = { stage01: { at: 3, n: 1 }, stage02: { at: 2, n: 2 }, stage03: { at: 2, n: 2 } };
export const MIGRATION_FLAG = 'v6f.early';
export const isEarly = (id: string): id is EarlyId => (EARLY_IDS as string[]).includes(id);

/** cards on the board now: every cause/impact candidate + the facts whose record was found in the region's investigation */
export function earlyFound(save: SaveData, id: EarlyId): string[] {
  const st = EARLY[id];
  const r = region6r(save, id);
  const q = save.v5?.quests?.[id];
  const have = new Set([...(q?.found ?? []), ...(q?.talked ?? [])]);
  return st.board.nodes.filter((n) => n.column !== 'fact' || r.migrated || st.src[n.id]?.ids.some((x) => have.has(x))).map((n) => n.id);
}
/** facts still closed (and where to look) */
export function earlyMissing(save: SaveData, id: EarlyId): { id: string; body: string; where: string }[] {
  const f = earlyFound(save, id);
  return EARLY[id].board.nodes.filter((n) => n.column === 'fact' && !f.includes(n.id)).map((n) => ({ id: n.id, body: n.body, where: EARLY[id].src[n.id]?.where ?? '' }));
}
export function earlyBoardReady(save: SaveData, id: EarlyId): boolean {
  const r = region6r(save, id);
  return !!r.migrated || checkBoard(EARLY[id].board, r.edges, earlyFound(save, id)).ready;
}
/** the region's own game opens after the plan of the puzzle is decided (or for a migrated save that already had the key) */
export const earlyPlanned = (save: SaveData, id: EarlyId) => !!region6r(save, id).approved || !!region6r(save, id).migrated;

/** One-time migration of an older save (pure on the sanitized save; returns true when something changed). */
export function migrateEarly(out: SaveData): boolean {
  if (out.flags[MIGRATION_FLAG]) return false;
  out.flags[MIGRATION_FLAG] = true;
  let changed = false;
  for (const id of EARLY_IDS) {
    const q = out.v5?.quests?.[id];
    if (!q || q.phase < INSERT[id].at) continue;
    const hasKey = !!out.v4?.approved?.[id] || out.stages[id] === 'cleared';
    changed = true;
    if (hasKey) {
      q.phase = Math.min(20, q.phase + INSERT[id].n);
      out.v6 ??= emptyV6();
      const r: RegionProg = out.v6.regions[id] ?? emptyRegion();
      r.edges = EARLY[id].board.truth.map((t) => ({ from: t.from, to: t.to }));
      r.migrated = true;
      out.v6.regions[id] = r;
    } else {
      q.phase = EARLY_STEP.board; // redo only the board (and the puzzle); records, plans and runs stay
    }
  }
  if (changed) out.flags['v6f.migrated'] = true;
  return changed;
}
