// 5-step board adapter (2026-12-07): one slot per screen, numbers ALWAYS from the existing rules
// (stage01 simulate / stage02 simulate02 / stage03 simulate03). Several success plans stay possible.
import { optionsFor, simulate, isLocal, localLabel, STAGE01, STAGE01_TECH, type Growth, type Team } from './stage01';
import { options02, simulate02, STAGE02, type S2Plan } from './stage02';
import { STAGE03, simulate03, storageOptions, savingOptions, BLOCKS, BLOCK_LABEL, type S3Plan } from './stage03';
import { evoJobFor, evoUnlocked } from './evojobs';

export type B5Stage = 'stage01' | 'stage02' | 'stage03';
export interface B5Slot { key: string; label: string; card: number; optional?: boolean; kind?: 'route' }
export interface B5Option { id: string; cost: number; effect: string; evo?: boolean; local?: boolean; label?: string }
export type B5Plan = Record<string, string | undefined>;

export const B5_SLOTS: Record<B5Stage, B5Slot[]> = {
  stage01: [
    { key: 'water', label: '水', card: 0 },
    { key: 'farm', label: '生産', card: 1 },
    { key: 'storage', label: '保存', card: 2 },
    { key: 'delivery', label: '配送', card: 3 },
  ],
  stage02: [
    { key: 'purifier', label: '浄水', card: 0 },
    { key: 'pipe', label: '配管', card: 1 },
    { key: 'monitor', label: '監視', card: 2, optional: true },
    { key: 'route', label: '水を運ぶルート', card: 1, kind: 'route' },
  ],
  stage03: [
    { key: 'gen1', label: '発電①', card: 0 },
    { key: 'gen2', label: '発電②', card: 0, optional: true },
    { key: 'storage', label: '蓄電', card: 1, optional: true },
    { key: 'saving', label: '節電', card: 2, optional: true },
  ],
};

const pct = (x: number) => `${Math.round(x * 100)}%`;
/** Options for a slot. Evolution-only options are listed only when the monster has evolved. */
export function b5Options(stage: B5Stage, slot: string, g?: Growth): B5Option[] {
  const evoOk = (id: string) => evoUnlocked(evoJobFor(stage, slot === 'gen2' ? 'gen1' : slot, id), g);
  if (stage === 'stage01') {
    return optionsFor(slot as 'water', true).filter((o) => !o.evo || evoOk(o.id)).map((o) => ({
      id: o.id, cost: o.cost, evo: o.evo, local: isLocal(o.id), label: isLocal(o.id) ? localLabel(o.id) : undefined,
      effect: slot === 'water' ? `畑へ送れる水 ${o.capacity}` : slot === 'farm' ? `つくれる量 +${o.boost}` : slot === 'storage' ? `傷まずに残る ${pct(o.retention ?? 0)}` : `運べる量 ${o.capacity}人分`,
    }));
  }
  if (stage === 'stage02') {
    if (slot === 'route') return (['A', 'B'] as const).map((k) => ({ id: k, cost: STAGE02.routes[k].cost, effect: `${STAGE02.routes[k].label}・環境 ${STAGE02.routes[k].ecoDelta}`, label: `ルート${k}：${STAGE02.routes[k].label}` }));
    const list = options02(slot as 'purifier').filter((o) => !o.evo || evoOk(o.id));
    return list.map((o) => {
      const x = o as unknown as { id: string; cost: number; capacity?: number; leak?: number; leakCut?: number; evo?: boolean };
      return { id: x.id, cost: x.cost, evo: x.evo, effect: slot === 'purifier' ? `川の水を ${x.capacity} きれいに` : slot === 'pipe' ? `もれ 50% → ${pct(x.leak ?? 0)}` : `もれを さらに −${pct(x.leakCut ?? 0)}` };
    });
  }
  if (slot === 'gen1' || slot === 'gen2') return STAGE03.gen.map((o) => ({ id: o.id, cost: o.cost, label: o.label, effect: `${o.label}：${BLOCKS.map((b) => `${BLOCK_LABEL[b]}${o.out[b]}`).join('・')}` }));
  if (slot === 'storage') return storageOptions().filter((o) => !o.evo || evoOk(o.id)).map((o) => ({ id: o.id, cost: o.cost, evo: o.evo, label: o.label, effect: `${o.label}：昼のあまりを最大 ${o.cap} ためる` }));
  return savingOptions().filter((o) => !o.evo || evoOk(o.id)).map((o) => ({ id: o.id, cost: o.cost, evo: o.evo, label: o.label, effect: o.label }));
}

export interface B5Meter { label: string; value: number; goal: number; max: number; unit: string; ok: boolean }
export interface B5Result { techApplied?: string[]; techSkipped?: { id: string; reason: string }[]; success: boolean; cost: number; budget: number; overBudget: boolean; meters: B5Meter[]; hints: string[]; weak: string | null; score: Record<string, number>; team: string[] }

/** discovered = save.techs: a selected card that is not discovered never works (v4.1). */
export function b5Simulate(stage: B5Stage, plan: B5Plan, techs: string[], g?: Growth, discovered?: string[]): B5Result {
  if (stage === 'stage01') {
    const team = plan as Team;
    const r = simulate(team, techs.filter((t) => STAGE01_TECH.some((c) => c.id === t)), g);
    const goal = STAGE01.targets.delivered;
    const meters: B5Meter[] = [
      { label: '水', value: r.waterCapacity, goal, max: 160, unit: '', ok: r.waterCapacity >= goal },
      { label: '生産', value: r.production, goal, max: 160, unit: '人分', ok: r.production >= goal },
      { label: '保存', value: r.preserved, goal, max: 160, unit: '人分', ok: r.preserved >= goal },
      { label: '配送', value: r.delivered, goal, max: 160, unit: '人分', ok: r.delivered >= goal },
      { label: '環境', value: r.environment, goal: STAGE01.targets.environment, max: 100, unit: '', ok: r.environment >= STAGE01.targets.environment },
    ];
    const weak = r.hints[0]?.key === 'farm' ? 'farm' : r.hints[0]?.key === 'environment' || r.hints[0]?.key === 'budget' ? null : (r.hints[0]?.key ?? null);
    return { success: r.success, cost: r.cost, budget: r.budget, overBudget: r.overBudget, meters, hints: r.hints.map((h) => h.text), weak, score: { 届いた量: r.delivered, 環境: r.environment, 費用: r.cost }, team: Object.values(team).filter((x): x is string => !!x && !isLocal(x)) };
  }
  if (stage === 'stage02') {
    const p: S2Plan = { purifier: plan.purifier, pipe: plan.pipe, monitor: plan.monitor, route: (plan.route as 'A' | 'B') ?? 'B' };
    const r = simulate02(p, g, techs, discovered);
    const meters: B5Meter[] = [
      { label: 'きれいな水', value: r.total, goal: STAGE02.targets.delivered, max: 180, unit: '', ok: r.total >= STAGE02.targets.delivered },
      { label: 'もれ', value: Math.round(r.leak * 100), goal: 10, max: 60, unit: '%', ok: r.leak <= 0.1 },
      { label: '届いた水', value: r.delivered, goal: STAGE02.targets.delivered, max: 120, unit: '', ok: r.delivered >= STAGE02.targets.delivered },
      { label: '環境', value: r.environment, goal: STAGE02.targets.environment, max: 100, unit: '', ok: r.environment >= STAGE02.targets.environment },
    ];
    const weak = !p.purifier || r.purified < 100 ? 'purifier' : r.leak > 0.1 ? (p.pipe ? 'monitor' : 'pipe') : r.environment < STAGE02.targets.environment ? 'route' : null;
    return { techApplied: r.techApplied, techSkipped: r.techSkipped, success: r.success, cost: r.cost, budget: STAGE02.budget, overBudget: r.overBudget, meters, hints: r.hints, weak, score: { 届いた水: r.delivered, 環境: r.environment, 費用: r.cost }, team: [p.purifier, p.pipe, p.monitor].filter((x): x is string => !!x) };
  }
  const p: S3Plan = { gen1: plan.gen1, gen2: plan.gen2, storage: plan.storage, saving: plan.saving };
  const r = simulate03(p, g, techs, discovered);
  const meters: B5Meter[] = BLOCKS.map((b) => ({ label: BLOCK_LABEL[b], value: r.final[b], goal: r.demand[b], max: 200, unit: '', ok: r.final[b] >= r.demand[b] }));
  meters.push({ label: '環境', value: r.environment, goal: STAGE03.targets.environment, max: 100, unit: '', ok: r.environment >= STAGE03.targets.environment });
  const weak = !r.covered[0] ? (p.gen1 ? 'gen2' : 'gen1') : !r.covered[1] || !r.covered[2] ? (!p.storage ? 'storage' : !p.saving ? 'saving' : 'gen2') : null;
  return { techApplied: r.techApplied, techSkipped: r.techSkipped, success: r.success, cost: r.cost, budget: STAGE03.budget, overBudget: r.overBudget, meters, hints: r.hints, weak, score: { 電気: Math.round(r.ratio * 100), 環境: r.environment, 費用: r.cost }, team: [...new Set([p.gen1, p.gen2, p.storage, p.saving].filter((x): x is string => !!x))] };
}

/** Same Miramon can only work in one place (stage 3 rule; stage 1/2 options never overlap in practice). */
export function usedElsewhere(stage: B5Stage, plan: B5Plan, slot: string, id: string): boolean {
  if (stage === 'stage02' && slot === 'route') return false;
  return Object.entries(plan).some(([k, v]) => k !== slot && k !== 'route' && v === id);
}
