// Exhaustive verification of the CURRENT stage 1-3 project models (既存仕様 → 検証済み数値).
// Imports the game's pure rule functions read-only. Writes design/core-redesign/data/*.csv|json.
import { it, expect } from 'vitest';
import { simulate, optionsFor, SLOTS, STAGE01_TECH, STAGE01 } from '../../../src/core/rules/stage01';
import { simulate02, STAGE02 } from '../../../src/core/rules/stage02';
import { simulate03, STAGE03 } from '../../../src/core/rules/stage03';
import { writeCsv, writeJson, subsets, cartesian, dominated, adoption, OBTAINABLE, ALL12, type Scored } from './lib';

const summary: Record<string, unknown> = { generatedBy: 'design/core-redesign/scripts/current.analysis.ts', kind: '既存仕様の机上全探索（児童プレイテストではない）' };

function stats(name: string, rows: (Scored & Record<string, unknown>)[], universe: string[]) {
  const succ = rows.filter((r) => r.success);
  for (const r of rows) r.dominatedBy = r.success ? dominated(r, succ) ?? '' : '';
  const pareto = succ.filter((r) => !r.dominatedBy);
  const minCost = succ.reduce<Scored | null>((a, b) => (!a || b.cost < a.cost ? b : a), null);
  const maxEnv = succ.reduce<Scored | null>((a, b) => (!a || b.env > a.env || (b.env === a.env && b.cost < a.cost) ? b : a), null);
  const ad = adoption(succ, universe);
  const required = universe.filter((m) => succ.length && succ.every((s) => s.monsters.includes(m)));
  const unused = universe.filter((m) => !succ.some((s) => s.monsters.includes(m)));
  return {
    total: rows.length, success: succ.length, fail: rows.length - succ.length, successRate: Math.round((succ.length / rows.length) * 1000) / 10,
    paretoCount: pareto.length, pareto: pareto.map((p) => p.key), minCost: minCost && { key: minCost.key, cost: minCost.cost, env: minCost.env, out: minCost.out },
    maxEnv: maxEnv && { key: maxEnv.key, cost: maxEnv.cost, env: maxEnv.env, out: maxEnv.out }, adoptionPct: ad, requiredInAllSuccesses: required, neverInSuccess: unused, name,
  };
}
/** "Strategy" = a successful plan with nothing removable (each monster/tech is needed). Combos ≠ strategies. */
function minimalPlans<T extends Scored>(succ: T[], isSuccessWithout: (r: T, part: string) => boolean) {
  return succ.filter((r) => [...r.monsters, ...r.techs.map((t) => 'T:' + t)].every((p) => !isSuccessWithout(r, p)));
}

it('stage01 exhaustive', () => {
  const opts = SLOTS.map((s) => [undefined, ...optionsFor(s).map((o) => o.id)]);
  const techSets = subsets(STAGE01_TECH.map((t) => t.id));
  const rows: (Scored & Record<string, unknown>)[] = [];
  for (const combo of cartesian<string | undefined>(opts)) {
    const team = Object.fromEntries(SLOTS.map((s, i) => [s, combo[i]]).filter(([, v]) => v));
    for (const techs of techSets) {
      const r = simulate(team, techs);
      const monsters = combo.filter(Boolean) as string[];
      rows.push({
        key: `${SLOTS.map((s, i) => `${s}=${combo[i] ?? '-'}`).join(' ')}${techs.length ? ' +' + techs.join('+') : ''}`,
        water: combo[0] ?? '', farm: combo[1] ?? '', storage: combo[2] ?? '', delivery: combo[3] ?? '', techs, techCount: techs.length,
        cost: r.cost, budget: r.budget, waterCap: r.waterCapacity, production: r.production, retention: r.retention, preserved: r.preserved, deliveryCap: r.deliveryCapacity,
        out: r.delivered, env: r.environment, overBudget: r.overBudget, success: r.success, firstHint: r.hints[0]?.key ?? '', monsters,
        firstPlayOK: monsters.every((m) => (OBTAINABLE.stage01 as readonly string[]).includes(m)),
      });
    }
  }
  const noTech = rows.filter((r) => r.techCount === 0);
  const st = stats('stage01 (techs any)', rows, ['aqua', 'agri', 'tech', 'seed', 'dro', 'friz', 'logi']);
  const stNo = stats('stage01 (no tech cards)', noTech, ['aqua', 'agri', 'tech', 'seed', 'dro', 'friz', 'logi']);
  const succ = rows.filter((r) => r.success);
  const byKey = new Map(rows.map((r) => [r.key, r]));
  const without = (r: (typeof rows)[number], part: string) => {
    const t = { water: r.water, farm: r.farm, storage: r.storage, delivery: r.delivery } as Record<string, string>;
    let techs = r.techs;
    if (part.startsWith('T:')) techs = techs.filter((x) => x !== part.slice(2));
    else for (const k of Object.keys(t)) if (t[k] === part) t[k] = '';
    const team = Object.fromEntries(Object.entries(t).filter(([, v]) => v));
    return simulate(team, techs).success;
  };
  const minimal = minimalPlans(succ, without);
  // techs that ever turn a failing team into a success
  const techValue = STAGE01_TECH.map((t) => ({ tech: t.id, rescues: rows.filter((r) => r.techs.length === 1 && r.techs[0] === t.id && r.success && !byKey.get(r.key.split(' +')[0])!.success).length }));
  // failure reasons among non-success no-tech combos
  const failReasons: Record<string, number> = {};
  for (const r of noTech.filter((x) => !x.success)) failReasons[String(r.firstHint || 'other')] = (failReasons[String(r.firstHint || 'other')] ?? 0) + 1;
  writeCsv('stage01_solution_results.csv', rows.map(({ monsters, techs, ...r }) => ({ ...r, techs: techs.join('+'), monsters: monsters.join('+'), minimal: minimal.some((m) => m.key === r.key) })));
  summary.stage01 = { slots: Object.fromEntries(SLOTS.map((s) => [s, optionsFor(s).map((o) => o.id)])), techCards: STAGE01_TECH.map((t) => t.id), withTechs: st, noTech: stNo,
    minimalStrategies: minimal.map((m) => ({ key: m.key, cost: m.cost, env: m.env, out: m.out })), techValue, failReasonsNoTech: failReasons,
    note: '全プレイヤー所持＝初回プレイで入手可能（第1ステージの候補8体はすべて第1ステージ到達時に入手可能）' };
  expect(rows.length).toBe(2 * 5 * 2 * 2 * 16);
});

it('stage02 exhaustive', () => {
  const P = [undefined, ...STAGE02.slots.purifier.map((x) => x.id)];
  const Pi = [undefined, ...STAGE02.slots.pipe.map((x) => x.id)];
  const M = [undefined, ...STAGE02.slots.monitor.map((x) => x.id)];
  const rows: (Scored & Record<string, unknown>)[] = [];
  for (const [p, pi, mo, route] of cartesian<string | undefined>([P, Pi, M, ['A', 'B']])) {
    const r = simulate02({ purifier: p, pipe: pi, monitor: mo, route: route as 'A' | 'B' });
    const monsters = [p, pi, mo].filter(Boolean) as string[];
    rows.push({ key: `purifier=${p ?? '-'} pipe=${pi ?? '-'} monitor=${mo ?? '-'} route=${route}`, purifier: p ?? '', pipe: pi ?? '', monitor: mo ?? '', route,
      cost: r.cost, purified: r.purified, leak: Math.round(r.leak * 100) / 100, out: r.delivered, env: r.environment, overBudget: r.overBudget, success: r.success, monsters, techs: [],
      firstPlayOK: monsters.every((m) => (OBTAINABLE.stage02 as readonly string[]).includes(m)) });
  }
  const uni = ['aqua', 'tech', 'cure', 'gear', 'logi', 'link', 'dro'];
  const all = stats('stage02 (all owned)', rows, uni);
  const fp = stats('stage02 (first-play obtainable: no gear/link)', rows.filter((r) => r.firstPlayOK), uni);
  const succ = rows.filter((r) => r.success);
  const without = (r: (typeof rows)[number], part: string) => simulate02({ purifier: r.purifier === part ? undefined : (r.purifier as string) || undefined, pipe: r.pipe === part ? undefined : (r.pipe as string) || undefined, monitor: r.monitor === part ? undefined : (r.monitor as string) || undefined, route: r.route as 'A' | 'B' }).success;
  const minimal = minimalPlans(succ, without);
  writeCsv('stage02_solution_results.csv', rows.map(({ monsters, techs, ...r }) => ({ ...r, monsters: monsters.join('+'), minimal: minimal.some((m) => m.key === r.key) })));
  summary.stage02 = { allOwned: all, firstPlay: fp, routeA_successes: rows.filter((r) => r.route === 'A' && r.success).length,
    minimalStrategies: minimal.map((m) => ({ key: m.key, cost: m.cost, env: m.env, out: m.out })),
    pipeNeeded: succ.filter((r) => !r.pipe).length + ' successes have no pipe', monitorNeeded: succ.filter((r) => !r.monitor).length + ' successes have no monitor', techCards: 'none (stage 2 has no tech-card hook)' };
  expect(rows.length).toBe(72);
});

it('stage03 exhaustive', () => {
  const G = [undefined, ...STAGE03.gen.map((x) => x.id)];
  const S = [undefined, ...STAGE03.storage.map((x) => x.id)];
  const V = [undefined, ...STAGE03.saving.map((x) => x.id)];
  const rows: (Scored & Record<string, unknown>)[] = [];
  for (const [g1, g2, s, v] of cartesian<string | undefined>([G, G, S, V])) {
    const r = simulate03({ gen1: g1, gen2: g2, storage: s, saving: v });
    const monsters = [g1, g2, s, v].filter(Boolean) as string[];
    rows.push({ key: `gen1=${g1 ?? '-'} gen2=${g2 ?? '-'} storage=${s ?? '-'} saving=${v ?? '-'}`, gen1: g1 ?? '', gen2: g2 ?? '', storage: s ?? '', saving: v ?? '',
      orderedDuplicateOf: g1 && g2 && g1 > g2 ? `gen1=${g2} gen2=${g1}` : '', cost: r.cost, env: r.environment,
      dayFinal: r.final.day, eveFinal: r.final.evening, nightFinal: r.final.night, demandDay: r.demand.day, demandEve: r.demand.evening, demandNight: r.demand.night,
      out: Math.round(r.ratio * 100), duplicate: r.duplicate, overBudget: r.overBudget, success: r.success, monsters, techs: [], firstPlayOK: true });
  }
  // unique plans: ignore gen order (gen1/gen2 swapped = same plan)
  const uniq = rows.filter((r) => !r.orderedDuplicateOf);
  const st = stats('stage03 (unordered generators)', uniq, ['ener', 'aqua', 'gear', 'tech', 'link', 'coin']);
  const succ = uniq.filter((r) => r.success);
  const without = (r: (typeof rows)[number], part: string) => {
    const pl = { gen1: r.gen1 as string, gen2: r.gen2 as string, storage: r.storage as string, saving: r.saving as string } as Record<string, string | undefined>;
    for (const k of Object.keys(pl)) if (pl[k] === part) pl[k] = undefined;
    return simulate03(pl).success;
  };
  const minimal = minimalPlans(succ, without);
  writeCsv('stage03_solution_results.csv', rows.map(({ monsters, techs, ...r }) => ({ ...r, monsters: monsters.join('+'), minimal: minimal.some((m) => m.key === r.key) })));
  summary.stage03 = { orderedTotal: rows.length, unordered: st, duplicateRows: rows.filter((r) => r.duplicate).length,
    minimalStrategies: minimal.map((m) => ({ key: m.key, cost: m.cost, env: m.env, out: m.out })), techCards: 'none (stage 3 has no tech-card hook; ener-tech/aqua-ener exist only as zukan text)' };
  expect(rows.length).toBe(4 * 4 * 3 * 4);
});

it('cross-stage monster usage & write summary', () => {
  const where: Record<string, string[]> = Object.fromEntries(ALL12.map((m) => [m, []]));
  for (const s of SLOTS) for (const o of optionsFor(s)) where[o.id].push(`S1:${s}`);
  for (const [slot, list] of Object.entries(STAGE02.slots)) for (const o of list) where[o.id].push(`S2:${slot}`);
  for (const o of STAGE03.gen) where[o.id].push('S3:gen');
  for (const o of STAGE03.storage) where[o.id].push('S3:storage');
  for (const o of STAGE03.saving) where[o.id].push('S3:saving');
  summary.monsterSlotUsage = where;
  summary.unusedInAnyProject = ALL12.filter((m) => where[m].length === 0);
  summary.budgetCheck = { stage01: STAGE01.budget, stage02: STAGE02.budget, stage03: STAGE03.budget };
  writeJson('simulation_results.current.json', summary);
  expect(Object.keys(where).length).toBe(12);
});
