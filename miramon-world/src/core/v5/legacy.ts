// v5 → v4 bridge: a v5 plan earns the same key (approve) and is translated into the old team / plan shape so the
// existing restoration, discovery (usedActions) and after-clear screens keep working.
import { S1_CARD_MAP } from './s1';
import { S2_CARD_MAP } from './s2';
import { S3_CARD_MAP } from './s3';
import { usedActionIds } from '../../content/actions';
import type { RegionId } from '../v4';

export function monstersOf(stage: RegionId, ids: string[]): string[] {
  const map = stage === 'stage01' ? S1_CARD_MAP : stage === 'stage02' ? S2_CARD_MAP : S3_CARD_MAP;
  return [...new Set(ids.map((id) => (map as Record<string, { mon?: string }>)[id]?.mon).filter((x): x is string => !!x))];
}
export function linksOf(stage: RegionId, ids: string[]): string[] {
  const map = stage === 'stage01' ? S1_CARD_MAP : stage === 'stage02' ? S2_CARD_MAP : S3_CARD_MAP;
  return [...new Set(ids.map((id) => (map as Record<string, { link?: string }>)[id]?.link).filter((x): x is string => !!x))];
}

/** The old plan shape (best effort; only monsters that had the same job in v4 are mapped). */
export function legacyActions(stage: RegionId, ids: string[]): string[] {
  const mons = monstersOf(stage, ids);
  const has = (m: string) => mons.includes(m);
  try {
    if (stage === 'stage01') {
      const team: Record<string, string> = {};
      const water = ['aqua', 'ener'].find(has); if (water) team.water = water;
      const farm = ['agri', 'tech', 'seed', 'dro'].find(has); if (farm) team.farm = farm;
      const storage = ['friz'].find(has); if (storage) team.storage = storage;
      const delivery = ['logi'].find(has); if (delivery) team.delivery = delivery;
      return usedActionIds({ stage, team, techs: linksOf(stage, ids) } as never);
    }
    if (stage === 'stage02') {
      const plan: Record<string, string> = { route: 'B' };
      const pur = ['aqua', 'cure', 'tech'].find(has); if (pur) plan.purifier = pur;
      const pipe = ['gear'].find(has); if (pipe) plan.pipe = pipe;
      const mon = ['dro', 'link'].find(has); if (mon) plan.monitor = mon;
      return usedActionIds({ stage, plan, techs: [] } as never);
    }
    const plan: Record<string, string> = {};
    const gens = ['ener', 'gear', 'aqua'].filter(has); if (gens[0]) plan.gen1 = gens[0]; if (gens[1]) plan.gen2 = gens[1];
    if (has('link')) plan.storage = 'link';
    if (has('coin')) plan.saving = 'coin'; else if (has('tech')) plan.saving = 'tech';
    return usedActionIds({ stage, plan, techs: [] } as never);
  } catch {
    return [];
  }
}
