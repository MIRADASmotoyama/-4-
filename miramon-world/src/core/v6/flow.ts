// v6 region flow (stages 4–8 + Gold City): which regions are open, step changes and one-time rewards.
// Order: stage03 cleared → stages 4–7 open in any order → all four cleared → stage08 → Gold City (optional, after the first investment).
import type { MonsterId, SaveData } from '../types';
import { addMonster } from '../engine';
import { advance6, once6, region6, region6r, v6, v6r, type V6Step } from './state';
import { STAGES6, V6_STAGE_IDS, type V6StageId } from '../../content/v6';
import { checkBoard } from './board3';
import { keyOf } from './sim';
import { checkPlan, type Placed } from './puzzle';
import { runMulti, type Ctx, type Helpers } from './multi';

export { MID4, syncOpen6 } from './open6';
import { syncOpen6 } from './open6';

export const stepOf = (save: SaveData, id: string): V6Step => region6r(save, id).step;

/** Arrival (stage intro → region): the first encounter with the boss is next. */
export function arrive6(s: SaveData, id: V6StageId) { advance6(s, id, 'encounter'); }
/** First encounter finished (retreat with what was learned) → field investigation. */
export function encounterDone6(s: SaveData, id: V6StageId) { advance6(s, id, 'field'); once6(s, `enc6:${id}`); }

/** Visiting a spot unlocks its cards (board nodes). */
export function visitSpot(s: SaveData, id: V6StageId, spot: string) {
  const r = region6(s, id);
  const sp = STAGES6[id].spots.find((x) => x.id === spot);
  if (!sp) return;
  if (!r.spots.includes(spot)) r.spots.push(spot);
  for (const c of sp.cards) if (!r.found.includes(c)) r.found.push(c);
}
export const fieldDone = (save: SaveData, id: V6StageId) => region6r(save, id).spots.length >= STAGES6[id].spots.length;

export function boardReady(save: SaveData, id: V6StageId) {
  const r = region6r(save, id);
  return checkBoard(STAGES6[id].board, r.edges, r.found);
}

/** Recruit quiz answered right → the Miramon joins (borrowed ones become real). */
export function recruit6(s: SaveData, id: V6StageId, monster: string) {
  addMonster(s, monster as MonsterId);
  once6(s, `recruit6:${id}:${monster}`);
}

export const owned6 = (save: SaveData) => Object.entries(save.monsters).filter(([, m]) => m && !m.borrowed).map(([k]) => k);

/** What the puzzle may use: own Miramon (not borrowed), their forms (evolution) and the unlocked Mira-Links. */
export function ctx6(save: SaveData): Ctx {
  const forms = Object.fromEntries(Object.entries(save.monsters).filter(([, m]) => m && !m.borrowed).map(([k, m]) => [k, m!.form]));
  return { owned: owned6(save), forms, links: save.techs };
}

/** Approve the plan: it must succeed on the normal day, a reason is required; the variant result is recorded (not required). */
export function approvePlan6(s: SaveData, id: string, placed: Placed, reason: string, helpers: Helpers = {}): boolean {
  const k = keyOf(id);
  const res = runMulti(k, placed, helpers, ctx6(s));
  if (!res || !res.success || !reason) return false;
  const v = runMulti(k, placed, helpers, ctx6(s), true);
  const r = region6(s, id);
  const hs = Object.fromEntries(Object.entries(helpers).filter(([, l]) => l.length));
  r.approved = { placed: Object.fromEntries(Object.entries(placed).filter(([, x]) => !!x)) as Record<string, string>, reason, at: Date.now(), variantOk: !!v?.success, ...(Object.keys(hs).length ? { helpers: hs } : {}) };
  if (V6_STAGE_IDS.includes(id as V6StageId)) advance6(s, id, 'battle');
  return true;
}
/** Editing the placement (main or helpers) after approval removes the key (like the old regions). */
export function editedAfterApprove6(save: SaveData, id: string, placed: Placed, helpers?: Helpers): boolean {
  const a = region6r(save, id).approved;
  if (!a) return false;
  if (Object.keys({ ...a.placed, ...placed }).some((k) => a.placed[k] !== placed[k])) return true;
  if (!helpers) return false;
  const norm = (h: Helpers) => JSON.stringify(Object.entries(h).filter(([, l]) => l.length).sort());
  return norm(a.helpers ?? {}) !== norm(helpers);
}
export const hasKey6 = (save: SaveData, id: string) => !!region6r(save, id).approved;

/** Battle support from the approved plan: residents/monsters placed in each slot help the matching objective node. */
export function support6(save: SaveData, id: string): { label: string; text: string; nodes: string[]; from: string[] } | null {
  const st = STAGES6[id as V6StageId];
  const a = region6r(save, id).approved;
  if (!st || !a) return null;
  const nodes = [...new Set(Object.keys(a.placed).map((slot) => st.supportNode[slot]).filter(Boolean))];
  const helpers = Object.values(a.helpers ?? {}).flat();
  return nodes.length ? { label: '作戦で整えたしくみを動かす', text: `作戦で配置したしくみが、ボスの守りを1つずつゆるめる（仲間がいない役割は、しくみが全部カバーする）${helpers.length ? '。協力したミラモンは施設を支えている' : ''}`, nodes, from: [...Object.values(a.placed), ...helpers] } : null;
}

/** Final battle won → recovery (once). */
export function victory6(s: SaveData, id: V6StageId, party: MonsterId[]): boolean {
  advance6(s, id, 'recovery');
  if (!once6(s, `restore6:${id}`)) return false;
  for (const m of party) { const o = s.monsters[m]; if (o && !o.borrowed) o.exp += 40; }
  s.flags[`${id}.cleared`] = true;
  return true;
}

/** The child's own answer after the Miramon's story. */
export function saveStory6(s: SaveData, id: V6StageId, story: { liked: string; why: string; support: string }) {
  region6(s, id).story = story;
  advance6(s, id, 'invest');
}

/** End of the region: cleared + next regions open + reward once. */
export function clear6(s: SaveData, id: V6StageId) {
  advance6(s, id, 'done');
  s.stages[id] = 'cleared';
  if (once6(s, `clear6:${id}`)) s.mira += 300;
  syncOpen6(s);
}

export const allV6Cleared = (save: SaveData) => V6_STAGE_IDS.every((id) => save.stages[id] === 'cleared');
export const goldOpen = (save: SaveData) => save.stages.bonus === 'open' || save.stages.bonus === 'cleared';
export const futureOf = (save: SaveData) => v6r(save).future;
export function chooseFuture(s: SaveData, f: string) { v6(s).future = f; }
export { checkPlan };
