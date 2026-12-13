// Industry knowledge (data/curriculum.json): 12 fields × 4 levels, unlocked by playing — never by grinding.
// L1 = the monster joined, L2 = it worked in a successful plan, L3 = 2nd form, L4 = 3rd form. Pure functions.
import data from '../../data/curriculum.json';
import type { MonsterId, SaveData } from '../types';

export interface FieldQuiz { q: string; choices: string[]; answer: number; why: string }
export interface FieldDef { monster: MonsterId; field: string; icon: string; levels: [string, string, string, string]; quiz2: FieldQuiz; quiz3: FieldQuiz }
export const CURRICULUM = data.fields as unknown as FieldDef[];
export const FIELD_MAP = Object.fromEntries(CURRICULUM.map((f) => [f.monster, f])) as Record<MonsterId, FieldDef>;
export const LEVEL_NAME = ['出会い', 'しくみ', '産業', '社会とのつながり'] as const;

type SaveLike = Pick<SaveData, 'monsters' | 'stageBest'>;

/** 0 = not met yet, 1..4 = knowledge level reached for this monster's field. */
export function knowledgeLevel(save: SaveLike, id: MonsterId): number {
  const m = save.monsters[id];
  if (!m || m.borrowed) return 0;
  if (m.form >= 3) return 4;
  if (m.form >= 2) return 3;
  const worked = Object.values(save.stageBest ?? {}).some((b) => b?.success && b.team.includes(id));
  return worked ? 2 : 1;
}

/** Every knowledge id ("agri:2") the player has reached. */
export function reachedKnowledge(save: SaveLike): string[] {
  const out: string[] = [];
  for (const f of CURRICULUM) for (let lv = 1; lv <= knowledgeLevel(save, f.monster); lv++) out.push(`${f.monster}:${lv}`);
  return out;
}

/** Knowledge reached but not yet announced (each discovery is shown once). */
export function newKnowledge(save: SaveLike & { knowledge: string[] }): string[] {
  const seen = new Set(save.knowledge);
  return reachedKnowledge(save).filter((k) => !seen.has(k));
}

export function knowledgeText(key: string): { field: FieldDef; level: number; text: string } | null {
  const [id, lv] = key.split(':');
  const f = FIELD_MAP[id as MonsterId];
  const n = Number(lv);
  if (!f || !(n >= 1 && n <= 4)) return null;
  return { field: f, level: n, text: f.levels[n - 1] };
}

/** The one-question challenge shown before evolving to `form`. */
export function evolutionQuiz(id: MonsterId, form: 2 | 3): FieldQuiz | null {
  const f = FIELD_MAP[id];
  return f ? (form === 2 ? f.quiz2 : f.quiz3) : null;
}
