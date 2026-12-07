// Monster roles, capabilities and data-driven connection rules (src/data/roles.json, actions.json).
// Pure helpers: which monsters may be offered for a solution, which actions a plan used,
// and what each monster contributed (real calculation: with vs. without that monster).
import rolesJson from '../data/roles.json';
import actionsJson from '../data/actions.json';
import type { MonsterId } from '../core/types';
import type { BoardDef } from './boards/types';
import { simulate, isLocal, type Team, type Slot, SLOTS } from '../core/rules/stage01';
import { simulate02, type S2Plan } from '../core/rules/stage02';
import { simulate03, type S3Plan, BLOCKS, BLOCK_LABEL } from '../core/rules/stage03';
import { resolveTechs } from '../core/rules/miralinkBoard';

export interface RoleDef { monsterId: MonsterId; role: string; short: string; capabilities: string[] }
export interface CapabilityDef { id: string; label: string; monsterId: MonsterId }
export interface ActionDef {
  actionId: string;
  stageId: string;
  solutionId: string;
  monsterId: MonsterId;
  capabilityId: string;
  facilityId: string;
  roleType: 'direct' | 'support';
  slot: string | null;
  requiredTechnologyIds: string[];
  boostTechnologyIds: string[];
  unlockStage: string;
  cost: number | null;
  effect: Record<string, unknown>;
  requiredResources: string[];
  tradeoffs: string;
  work: string;
  simulated: boolean;
  trap: boolean;
}

export const ROLES = rolesJson.roles as RoleDef[];
export const CAPABILITIES = rolesJson.capabilities as CapabilityDef[];
export const ACTIONS = actionsJson.actions as ActionDef[];

export function roleOf(id: string): RoleDef | undefined {
  return ROLES.find((r) => r.monsterId === id);
}
export function capabilityLabel(id: string): string {
  return CAPABILITIES.find((c) => c.id === id)?.label ?? id;
}
export function actionsForSolution(stageId: string, solutionId: string): ActionDef[] {
  return ACTIONS.filter((a) => a.stageId === stageId && a.solutionId === solutionId);
}
/** Monsters offered when a solution card is chosen: only those with a connection rule (direct first). */
export function candidatesForSolution(stageId: string, solutionId: string): MonsterId[] {
  const acts = actionsForSolution(stageId, solutionId);
  const ordered = [...acts.filter((a) => a.roleType === 'direct'), ...acts.filter((a) => a.roleType === 'support')];
  return [...new Set(ordered.map((a) => a.monsterId))];
}
export function actionFor(stageId: string, solutionId: string, monsterId: string): ActionDef | undefined {
  return ACTIONS.find((a) => a.stageId === stageId && a.solutionId === solutionId && a.monsterId === monsterId);
}
/** The placement action for a monster in a slot (the solution that slot implements). */
export function slotAction(stageId: string, slot: string, monsterId: string, preferSolution?: string): ActionDef | undefined {
  const list = ACTIONS.filter((a) => a.stageId === stageId && a.slot === slot && a.monsterId === monsterId && !a.trap);
  return list.find((a) => a.solutionId === preferSolution) ?? list[0];
}
/** Which monsters are needed depends on the cause (via solutions that target it), not on the problem's name. */
export function monstersForCause(def: BoardDef, causeId: string): MonsterId[] {
  const sols = def.solutions.filter((s) => !s.trap && s.targets.includes(causeId));
  return [...new Set(sols.flatMap((s) => candidatesForSolution(def.stage, s.id)))];
}
/** Every scene where a monster's ability is used (for the zukan "society guidebook"). */
export function actionsForMonster(id: string): ActionDef[] {
  return ACTIONS.filter((a) => a.monsterId === id && !a.trap);
}

// ------------------------------------------------------------------ plans → used actions
export type StagePlan =
  | { stage: 'stage01'; team: Team; techs: string[] }
  | { stage: 'stage02'; plan: S2Plan; techs?: string[] }
  | { stage: 'stage03'; plan: S3Plan; techs?: string[] };

const S3_SLOT: Record<keyof S3Plan, string> = { gen1: 'gen', gen2: 'gen', storage: 'storage', saving: 'saving' };

/** Slot → monster entries of a plan, with the action each placement performs. */
export function placements(p: StagePlan): { key: string; slot: string; monsterId: string; action?: ActionDef }[] {
  if (p.stage === 'stage01') return SLOTS.filter((s) => p.team[s] && !isLocal(p.team[s])).map((s) => ({ key: s, slot: s, monsterId: p.team[s]!, action: slotAction('stage01', s, p.team[s]!) }));
  if (p.stage === 'stage02') return (['purifier', 'pipe', 'monitor'] as const).filter((s) => p.plan[s]).map((s) => ({ key: s, slot: s, monsterId: p.plan[s]!, action: slotAction('stage02', s, p.plan[s]!) }));
  return (Object.keys(S3_SLOT) as (keyof S3Plan)[]).filter((k) => p.plan[k]).map((k) => ({ key: k, slot: S3_SLOT[k], monsterId: p.plan[k]!, action: slotAction('stage03', S3_SLOT[k], p.plan[k]!) }));
}
export function usedActionIds(p: StagePlan): string[] {
  const ids = placements(p).map((x) => x.action?.actionId).filter(Boolean) as string[];
  // support actions count when their partner direct action was used (e.g. ener powers friz's cold storage)
  const sols = new Set(placements(p).map((x) => x.action?.solutionId));
  const support = ACTIONS.filter((a) => a.stageId === p.stage && a.roleType === 'support' && sols.has(a.solutionId) && (p.stage !== 'stage01' || a.boostTechnologyIds.some((t) => p.techs.includes(t))));
  // v4.1: Mira-Link cards that really worked on the stage 2/3 board are recorded as `link:<techId>`
  const links = p.stage === 'stage01' ? [] : resolveTechs(p.stage, p.plan as unknown as Record<string, unknown>, p.techs ?? []).applied.map((t) => `link:${t.id}`);
  return [...new Set([...ids, ...support.map((a) => a.actionId), ...links])];
}

// ------------------------------------------------------------------ contribution (real calculation)
export interface Contribution {
  key: string;
  monsterId: string;
  action?: ActionDef;
  metric: { label: string; unit: string; without: number; with: number };
  outcome: { label: string; unit: string; without: number; with: number };
  successWithout: boolean;
}

/** For each placed monster: re-run the same rules without it ("もしミラモンがいなかったら"). */
export function contributions(p: StagePlan): Contribution[] {
  return placements(p).map(({ key, monsterId, action }) => {
    if (p.stage === 'stage01') {
      const withR = simulate(p.team, p.techs);
      const team = { ...p.team };
      delete team[key as Slot];
      const w = simulate(team, p.techs);
      const metric = key === 'water' ? { label: '畑へ送れる水', unit: '', a: w.waterCapacity, b: withR.waterCapacity }
        : key === 'farm' ? { label: 'つくれる食料', unit: '人分', a: w.production, b: withR.production }
        : key === 'storage' ? { label: '傷まずに残る食料', unit: '人分', a: w.preserved, b: withR.preserved }
        : { label: '運べる量', unit: '人分', a: w.deliveryCapacity, b: withR.deliveryCapacity };
      return { key, monsterId, action, metric: { label: metric.label, unit: metric.unit, without: metric.a, with: metric.b }, outcome: { label: '届いた食料', unit: '人分', without: w.delivered, with: withR.delivered }, successWithout: w.success };
    }
    if (p.stage === 'stage02') {
      const withR = simulate02(p.plan, undefined, p.techs);
      const w = simulate02({ ...p.plan, [key]: undefined }, undefined, p.techs);
      const metric = key === 'purifier' ? { label: 'きれいにした川の水', unit: '', a: w.purified, b: withR.purified } : { label: '水道管からのもれ', unit: '%', a: Math.round(w.leak * 100), b: Math.round(withR.leak * 100) };
      return { key, monsterId, action, metric: { label: metric.label, unit: metric.unit, without: metric.a, with: metric.b }, outcome: { label: '安全な水が届いた人', unit: '人', without: w.delivered, with: withR.delivered }, successWithout: w.success };
    }
    const withR = simulate03(p.plan, undefined, p.techs);
    const w = simulate03({ ...p.plan, [key]: undefined }, undefined, p.techs);
    const short = (r: ReturnType<typeof simulate03>) => BLOCKS.reduce((a, b) => a + Math.max(0, r.demand[b] - r.final[b]), 0);
    const worst = BLOCKS.reduce((a, b) => (w.demand[b] - w.final[b] > w.demand[a] - w.final[a] ? b : a), BLOCKS[0]);
    const metric = key === 'storage' ? { label: '昼にためて夜に使えた電気', unit: '', a: w.charge, b: withR.charge }
      : key === 'saving' ? { label: '夕方に必要な電気', unit: '', a: w.demand.evening, b: withR.demand.evening }
      : { label: `${BLOCK_LABEL[worst]}につくれる電気`, unit: '', a: w.supply[worst], b: withR.supply[worst] };
    return { key, monsterId, action, metric: { label: metric.label, unit: metric.unit, without: metric.a, with: metric.b }, outcome: { label: '足りない電気（1日の合計）', unit: '', without: short(w), with: short(withR) }, successWithout: w.success };
  });
}
