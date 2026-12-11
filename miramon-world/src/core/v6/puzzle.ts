// v6 (2026-12-11): the solution puzzle (pack 01_CORE B). Each slot answers one main cause of the board; a piece fits only
// a slot whose role it can do (shape + icon + words, never colour alone). Pieces = the player's own Miramon (recruited, not
// borrowed) + the resident cards of the region (options, not party members). One Miramon cannot be in two places.
// Budget, site conditions and combinations change the result (sim.ts); there are always several successful plans.
// A wrong plan loses nothing (no money, no allies).
import { MODEL, simulate, type Option, type SimResult, type StageKey } from './sim';

/** Ability tags of each Miramon (pack 03_FINANCE). Shown on the piece. */
export const MON_TAGS: Record<string, string[]> = {
  tech: ['分析', 'データ', '制御'], agri: ['生産', '農業用水'], ener: ['発電', '蓄電'], logi: ['輸送', '避難支援'],
  aqua: ['浄水', '水を届ける'], seed: ['生産', '品種'], dro: ['点検', '調査'], friz: ['冷やす', '保存'],
  gear: ['修理', '自動化'], coin: ['予算', 'しくみづくり'], cure: ['医療の支援'], link: ['通信', '電力の調整'],
};
/** Slot shapes: the piece outline matches the slot (◆ ● ▲) — the third cue besides icon and words. */
export const SHAPES = ['◆', '●', '▲'] as const;

export interface Piece { id: string; monster: string; resident: boolean; label: string }
export type Placed = Record<string, string | undefined>; // slotId -> option id

export function stageModel(k: StageKey) { return MODEL[k]; }

/** The pieces the player can use now: owned Miramon (any) + this region's resident cards. */
export function pieces(k: StageKey, owned: string[]): Piece[] {
  const mons = [...new Set(MODEL[k].slots.flatMap((s) => s.options.filter((o) => o.monster !== 'resident').map((o) => o.monster)))];
  const ownedMons = owned.filter((m) => MON_TAGS[m]);
  const out: Piece[] = [...new Set([...mons.filter((m) => ownedMons.includes(m)), ...ownedMons])].map((m) => ({ id: m, monster: m, resident: false, label: m }));
  for (const s of MODEL[k].slots) for (const o of s.options) if (o.monster === 'resident') out.push({ id: o.id, monster: 'resident', resident: true, label: o.label });
  return out;
}

/** Which option a piece becomes in a slot (null = it does not fit there). */
export function fitOption(k: StageKey, slotId: string, piece: Piece): Option | null {
  const slot = MODEL[k].slots.find((s) => s.id === slotId);
  if (!slot) return null;
  return slot.options.find((o) => (piece.resident ? o.id === piece.id : o.monster === piece.monster)) ?? null;
}

/** Why a piece does not fit (shown on the slot; no penalty). */
export function whyNot(k: StageKey, slotId: string, piece: Piece): string {
  const slot = MODEL[k].slots.find((s) => s.id === slotId)!;
  if (piece.resident) return 'この住民カードは、別の枠のための協力だよ';
  return `「${slot.label}」の枠には合わない形。${(MON_TAGS[piece.monster] ?? []).join('・')}の力は、別の枠で役に立つかも`;
}

export interface PlanCheck { complete: boolean; cost: number; budget: number; overBudget: boolean; dup: string[]; unowned: string[]; options: Option[] }
export function checkPlan(k: StageKey, placed: Placed, owned: string[]): PlanCheck {
  const slots = MODEL[k].slots;
  const options = slots.map((s) => s.options.find((o) => o.id === placed[s.id])).filter((o): o is Option => !!o);
  const mons = options.map((o) => o.monster).filter((m) => m !== 'resident');
  const dup = [...new Set(mons.filter((m, i) => mons.indexOf(m) !== i))];
  const unowned = [...new Set(mons.filter((m) => !owned.includes(m)))];
  const cost = options.reduce((a, o) => a + o.cost, 0);
  return { complete: options.length === slots.length, cost, budget: MODEL[k].budget, overBudget: cost > MODEL[k].budget, dup, unowned, options };
}

/** Run the plan (only a complete plan with owned, non-duplicated pieces can run; over budget runs and shows why it fails). */
export function runPlan(k: StageKey, placed: Placed, owned: string[], variant = false): (SimResult & { check: PlanCheck }) | null {
  const c = checkPlan(k, placed, owned);
  if (!c.complete || c.dup.length || c.unowned.length) return null;
  return { ...simulate(k, c.options, variant), check: c };
}

/** Successful plans that the player could make with what they own (for the Dr.'s "there is more than one way"). */
export function reachablePlans(k: StageKey, owned: string[]): Option[][] {
  const slots = MODEL[k].slots;
  const ok = (o: Option) => o.monster === 'resident' || owned.includes(o.monster);
  return slots.reduce<Option[][]>((acc, s) => acc.flatMap((c) => s.options.filter(ok).map((o) => [...c, o])), [[]]).filter((c) => simulate(k, c).success);
}

/** Monsters that appear in successful plans of this region (they get a local recruit opportunity before the puzzle). */
export function neededMonsters(k: StageKey): string[] {
  const all = MODEL[k].slots.reduce<Option[][]>((acc, s) => acc.flatMap((c) => s.options.map((o) => [...c, o])), [[]]).filter((c) => simulate(k, c).success);
  return [...new Set(all.flat().map((o) => o.monster).filter((m) => m !== 'resident'))];
}
