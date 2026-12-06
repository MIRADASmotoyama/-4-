// Residents' requests (side quests): help with a monster's specialty → wallet ミラ + EXP. One time each, short, never required.
import data from '../../data/requests.json';
import type { MonsterId, SaveData } from '../types';

export interface RequestDef { id: string; area: string; who: string; char: string; title: string; text: string; need: string; fit: string[]; unlock: 'p.cleared' | 's1.open' | 's2.open' | 's3.open'; mira: number; exp: number; work: string; know: string }
export const REQUESTS = data.requests as RequestDef[];
export const REQUEST_MAP = Object.fromEntries(REQUESTS.map((r) => [r.id, r])) as Record<string, RequestDef>;
export const doneFlag = (id: string) => `req.${id}`;

const open = (s: SaveData, st: string) => s.stages[st] === 'open' || s.stages[st] === 'cleared';
export function requestUnlocked(s: SaveData, r: RequestDef): boolean {
  if (r.unlock === 'p.cleared') return !!s.flags['p.cleared'];
  if (r.unlock === 's1.open') return open(s, 'stage01') && !!s.flags['p.cleared'];
  if (r.unlock === 's2.open') return open(s, 'stage02');
  return open(s, 'stage03');
}
export function availableRequests(s: SaveData): RequestDef[] {
  return REQUESTS.filter((r) => requestUnlocked(s, r));
}
export const isDone = (s: SaveData, id: string) => !!s.flags[doneFlag(id)];
export const fits = (r: RequestDef, mon: string) => r.fit.includes(mon);
/** Requests the player can do right now with the monsters they have (not done yet). */
export function openRequestCount(s: SaveData): number {
  const own = Object.keys(s.monsters);
  return availableRequests(s).filter((r) => !isDone(s, r.id) && r.fit.some((m) => own.includes(m))).length;
}
/** Marks the request done and pays the reward once. Returns false if it was already done or the monster does not fit. */
export function completeRequest(s: SaveData, id: string, mon: MonsterId, gainExp: (sv: SaveData, amt: number, target: MonsterId) => string[]): { ok: boolean; ups: string[] } {
  const r = REQUEST_MAP[id];
  if (!r || isDone(s, id) || !fits(r, mon) || !s.monsters[mon] || !requestUnlocked(s, r)) return { ok: false, ups: [] };
  s.flags[doneFlag(id)] = true;
  s.mira += r.mira;
  return { ok: true, ups: gainExp(s, r.exp, mon) };
}
export const TOTAL_REQUEST_MIRA = REQUESTS.reduce((a, r) => a + r.mira, 0);
