// Region flow (2026-12-07): arrived → initial boss (barrier, retreat) → explore → 5-step board → key (planApproved)
// → party select → final boss → restore (uses the APPROVED plan snapshot) → summary → investment update (stage02/03)
// → reason quiz → professor → company discovery → optional invest → cleared.
// UI orchestration around the pure rules in v4.ts; each change is one store.setSave (= one save transaction).
import { syncOpen6 } from './v6/open6';
import { store } from './store';
import { closeOverlay, openScreen, runActions, saveNow, startDialogue, toast } from './engine';
import { addAchievement, advanceRegion, approvePlan, awardXp, invalidateKey, once, regionState, v4, type ApprovedPlan, type RegionId } from './v4';
import { applyStageUpdate } from './rules/invest';
import { levelForExp } from '../content/monsters';
import type { MonsterId } from './types';

export const REGION_NAME: Record<RegionId, string> = { stage01: 'グリーンランド', stage02: 'アクアバレー', stage03: 'ボルトマウンテン' };
export const REGION_MAP: Record<RegionId, string> = { stage01: 'greenland', stage02: 'aquavalley', stage03: 'voltmountain' };

/** v5.1: the old boards (5 questions, placement screens, old cause map) give a key only in saves made before v5.1. */
export const oldBoardsAllowed = (save: { flags: Record<string, unknown> }) => !!save.flags['v51.legacy'];

/** A successful plan on the board: save the snapshot, give the key (XP once). */
const BOARD_FLAG: Record<string, string> = { stage01: 's1.board', stage02: 's2.board', stage03: 's3.board' };
/**
 * v4.1: every board (the 5-step board, the detailed placement screens, the old cause map) gives the key only after the
 * problem and the cause→effect links were thought through (flag set by the 5-step board or the cause map).
 */
export function approve(plan: Omit<ApprovedPlan, 'at'>): boolean {
  if (!oldBoardsAllowed(store.get().save) && !(plan.plan as Record<string, unknown> | undefined)?.v5) { toast('前の版のボードは「復習」用です。作戦の鍵は、探究ミッションで実際に作戦をためすと手に入る'); return false; }
  if (!store.get().save.flags[BOARD_FLAG[plan.stage]]) { toast('先に課題解決ボードで「問題」と「原因」を考えよう。鍵はそのあとで手に入る'); return false; }
  let ups: string[] = [];
  const before = regionState(store.get().save, plan.stage);
  store.setSave((s) => { ups = approvePlan(s, plan); });
  saveNow();
  if (before !== 'planApproved') toast('作戦が完成！ バリアを開く「作戦の鍵」を手に入れた！');
  ups.forEach(toast);
  return true;
}

/** The board was changed after approval and the new plan is not a success: the key is no longer valid. */
export function editedAfterApproval(stage: RegionId) {
  let changed = false;
  store.setSave((s) => { changed = invalidateKey(s, stage); });
  if (changed) toast('作戦を変えたので、鍵は使えなくなった。もう一度、成功する作戦を立てよう');
}

/** First trial finished (retreat or win both count as the story event). */
export function firstTrialDone(stage: RegionId, party: MonsterId[]) {
  store.setSave((s) => {
    advanceRegion(s, stage, 'firstBossDone');
    advanceRegion(s, stage, 'exploring');
    for (const id of party) addAchievement(s, id, `boss:${stage}:initial`);
  });
  saveNow();
}

/**
 * Final boss won → restore the region from the approved snapshot. Runs once (event id `restore:stage`);
 * the price update of stage02/03 is applied in the same transaction so a reload can never apply it twice.
 */
export function finalVictory(stage: RegionId, party: MonsterId[]): boolean {
  const s0 = store.get().save;
  const ap = s0.v4?.approved?.[stage];
  if (!ap) return false;
  let fresh = false;
  let ups: string[] = [];
  store.setSave((s) => {
    for (const id of party) addAchievement(s, id, `boss:${stage}:final`);
    ups = awardXp(s, 'firstBossVictory', `boss:${stage}`);
    advanceRegion(s, stage, 'finalBossWon');
    if (!once(s, `restore:${stage}`)) return;
    fresh = true;
    s.stageBest[stage] = { success: true, team: ap.team, score: ap.score, at: Date.now() };
    s.usedActions[stage] = ap.usedActions;
    for (const id of ap.team) {
      const m = s.monsters[id as MonsterId];
      if (m && !m.borrowed) { m.exp += 40; m.level = Math.max(m.level, levelForExp(m.exp)); }
    }
    s.flags[`${stage}.cleared`] = true;
    if (stage === 'stage02' || stage === 'stage03') applyStageUpdate(s, stage);
    advanceRegion(s, stage, 'restored');
  });
  saveNow();
  ups.forEach(toast);
  if (!fresh) return false;
  closeOverlay();
  runActions([{ type: 'goto', map: REGION_MAP[stage] }, { type: 'fx', kind: 'restore' }]);
  // the clear dialogue grants the stage reward once and opens the reward screen → afterClear
  startDialogue({ stage01: 's1_clear', stage02: 's2_clear', stage03: 's3_clear' }[stage]);
  return true;
}

/** End of the after-clear sequence. */
export function markCleared(stage: RegionId) {
  store.setSave((s) => {
    advanceRegion(s, stage, 'cleared');
    s.stages[stage] = 'cleared';
    const next = stage === 'stage01' ? 'stage02' : stage === 'stage02' ? 'stage03' : null;
    if (next && s.stages[next] !== 'cleared') s.stages[next] = 'open';
    syncOpen6(s); // v6: stage03 cleared → stages 4–7 open
  });
  saveNow();
}

/** Arrival at a region (stage intro "出発"): queue the first boss trial if it has not happened yet. */
export function arrive(stage: RegionId): boolean {
  const st = regionState(store.get().save, stage);
  if (st !== 'locked' && st !== 'arrived') return false;
  store.setSave((s) => { advanceRegion(s, stage, 'arrived'); v4(s); });
  return true;
}

export function openFinalBattle(stage: RegionId) {
  openScreen('party', { stage, mode: 'final' });
}
export { closeOverlay };
