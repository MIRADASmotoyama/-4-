// Exhaustive desk simulation of the PROPOSAL models (提案・仮データ). Checks design guardrails G1-G6.
import { it, expect } from 'vitest';
import { S1V2, S2V2, s2v2Season, S3V2, s3v2, type Opt } from './proposal-models';
import { writeCsv, writeJson, cartesian, subsets, adoption, dominated, type Scored } from './lib';

const out: Record<string, unknown> = { kind: '提案モデル（仮データ）の机上全探索。実装済み仕様でも児童プレイテスト結果でもない', guardrails: {
  G1: '成功率 10〜40%（当てずっぽうでは成功しにくいが、考えれば届く）',
  G2: '最小成功プラン（ムダのない作戦）が3つ以上、かつ少なくとも3体の異なるミラモンが「決め手」になる',
  G3: '必須（全成功に登場）のミラモンは各ステージ2体以下',
  G4: '予算が効く：予算さえ守れば成功だったプランが1つ以上ある',
  G5: '失敗の型が3種類以上（量・環境・予算・品質など）',
  G6: 'どの候補ミラモンも少なくとも1つの最小成功プランに登場する',
} };

function stars(v: number, a: number, b: number) { return v >= b ? 3 : v >= a ? 2 : 1; }
function check(name: string, rows: (Scored & Record<string, unknown>)[], universe: string[], removable: (r: Scored & Record<string, unknown>) => boolean[], isFull: (r: Scored & Record<string, unknown>) => boolean = () => true) {
  const succ = rows.filter((r) => r.success);
  const minimal = succ.filter((r) => removable(r).every((x) => !x));
  for (const r of rows) r.dominatedBy = r.success ? dominated(r, succ) ?? '' : '';
  const decisive = new Set(minimal.flatMap((m) => m.monsters));
  const required = universe.filter((m) => succ.length && succ.every((s) => s.monsters.includes(m)));
  const failTypes: Record<string, number> = {};
  for (const r of rows.filter((x) => !x.success)) for (const t of String(r.failType).split('+')) failTypes[t] = (failTypes[t] ?? 0) + 1;
  const full = rows.filter(isFull);
  const rateAll = Math.round((succ.length / rows.length) * 1000) / 10;
  const rate = Math.round((full.filter((r) => r.success).length / full.length) * 1000) / 10; // G1 uses plans with every main slot filled
  const g = {
    G1: rate >= 10 && rate <= 40, G2: minimal.length >= 3 && decisive.size >= 3, G3: required.length <= 2,
    G4: rows.some((r) => r.failType === 'budget'), G5: Object.keys(failTypes).length >= 3, G6: universe.every((m) => decisive.has(m)),
  };
  return { name, total: rows.length, success: succ.length, successRateAll: rateAll, fullPlans: full.length, successRate: rate, minimalCount: minimal.length, required, neverDecisive: universe.filter((m) => !decisive.has(m)),
    adoptionPct: adoption(succ, universe), failTypes, guardrails: g, allPass: Object.values(g).every(Boolean),
    sampleMinimal: minimal.sort((a, b) => a.cost - b.cost).slice(0, 12).map((m) => ({ key: m.key, cost: m.cost, env: m.env, out: m.out, stars: m.stars })), minimal };
}

it('stage01 v2', () => {
  const slots = Object.keys(S1V2.slots);
  const lists = slots.map((s) => [undefined, ...S1V2.slots[s]]);
  const techSets = [[], ...S1V2.techs.map((t) => [t])];
  const rows: (Scored & Record<string, unknown>)[] = [];
  const evalPlan = (pick: Record<string, Opt | undefined>, ts: Opt[], budget = S1V2.budget) => {
    const parts = [...Object.values(pick).filter(Boolean) as Opt[], ...ts];
    const ids = (Object.values(pick).filter(Boolean) as Opt[]).map((o) => mon(o.id)).filter((m) => m !== 'old');
    const dup = new Set(ids).size !== ids.length;
    const upCut = n0(pick.support, 'upkeepCut');
    const upkeep = Math.max(0, Math.round(parts.reduce((a, p) => a + p.upkeep, 0) * (1 - upCut)));
    const cost = parts.reduce((a, p) => a + p.cost, 0) + upkeep * S1V2.seasons;
    const env = Math.min(100, 90 + parts.reduce((a, p) => a + p.eco, 0));
    const r = S1V2.evaluate(pick, ts);
    const fails = [r.out < S1V2.targets.out ? 'amount' : '', env < S1V2.targets.env ? 'env' : '', cost > budget ? 'budget' : ''].filter(Boolean);
    return { dup, cost, upkeep, env, out: r.out, detail: r.detail, success: !dup && !fails.length, failType: dup ? 'duplicate' : fails.join('+') };
  };
  for (const combo of cartesian<Opt | undefined>(lists)) {
    const pick = Object.fromEntries(slots.map((s, i) => [s, combo[i]]));
    for (const ts of techSets) {
      const e = evalPlan(pick, ts);
      if (e.dup) continue; // UI prevents placing one Miramon twice
      rows.push({ key: slots.map((s, i) => `${s}=${combo[i]?.id ?? '-'}`).join(' ') + (ts.length ? ` +${ts[0].id}` : ''), ...Object.fromEntries(slots.map((s, i) => [s, combo[i]?.id ?? ''])), tech: ts[0]?.id ?? '',
        cost: e.cost, upkeep: e.upkeep, out: e.out, env: e.env, ...e.detail, success: e.success, failType: e.failType,
        stars: `${stars(e.out, 90, 98)}/${stars(e.env, 80, 88)}/${stars(S1V2.budget - e.cost, 0, 25)}`,
        monsters: [...new Set(combo.filter(Boolean).map((o) => mon(o!.id)))], techs: ts.map((t) => t.id) });
    }
  }
  const removable = (r: Scored & Record<string, unknown>) => [...slots.filter((s) => r[s]).map((s) => {
    const pick = Object.fromEntries(slots.map((x) => [x, x === s ? undefined : S1V2.slots[x].find((o) => o.id === r[x])]));
    return evalPlan(pick, S1V2.techs.filter((t) => t.id === r.tech)).success;
  }), ...(r.tech ? [evalPlan(Object.fromEntries(slots.map((x) => [x, S1V2.slots[x].find((o) => o.id === r[x])])), []).success] : [])];
  const res = check('stage01_v2', rows, ['aqua', 'gear', 'seed', 'agri', 'dro', 'tech', 'friz', 'ener', 'link', 'logi', 'coin', 'cure'], removable, (r) => ['water', 'farm', 'storage', 'delivery'].every((k) => r[k]));
  const trap = rows.filter((r) => r.farm === 'agri:wide'); (res as any).trapWide = { combos: trap.length, success: trap.filter((r) => r.success).length };
  // story-mode blank fill (70-80% prefilled): water=aqua farm=agri delivery=logi are given; the child chooses storage
  const blank = S1V2.slots.storage.map((o) => { const pk = { water: S1V2.slots.water[0], farm: S1V2.slots.farm[0], storage: o, delivery: S1V2.slots.delivery[0] }; const e = evalPlan(pk, [], S1V2.storyBudget); const c = evalPlan(pk, []); return { storage: o.id, out: e.out, env: e.env, cost: e.cost, storySuccess: e.success, challengeSuccess: c.success }; });
  const blankNone = evalPlan({ water: S1V2.slots.water[0], farm: S1V2.slots.farm[0], delivery: S1V2.slots.delivery[0] }, [], S1V2.storyBudget);
  const storyRows = rows.map((r) => evalPlan(Object.fromEntries(slots.map((x) => [x, S1V2.slots[x].find((o) => o.id === r[x])])), S1V2.techs.filter((t) => t.id === r.tech), S1V2.storyBudget).success);
  const storyRate = Math.round((storyRows.filter(Boolean).length / rows.length) * 1000) / 10;
  writeCsv('proposal_stage01_v2_results.csv', rows.map(({ monsters, techs, ...r }) => ({ ...r, minimal: res.minimal.some((m: Scored) => m.key === r.key) })));
  const { minimal, ...rest } = res; out.stage01_v2 = { ...rest, storyProfile: { budget: S1V2.storyBudget, successRateFreeChoice: storyRate }, storyBlankFill: { prefilled: 'water=aqua farm=agri delivery=logi', choices: blank, leaveEmpty: { out: blankNone.out, success: blankNone.success } } };
  expect(rows.length).toBeGreaterThan(100);
});
const mon = (id: string) => id.split(':')[0];
const n0 = (o: Opt | undefined, k: string) => (o && typeof o[k] === 'number' ? (o[k] as number) : 0);

it('stage02 v2', () => {
  const slots = Object.keys(S2V2.slots);
  const lists = slots.map((s) => [undefined, ...S2V2.slots[s]]);
  const rows: (Scored & Record<string, unknown>)[] = [];
  const evalPlan = (pick: Record<string, Opt | undefined>, ts: Opt[], route: 'A' | 'B') => {
    const parts = [...Object.values(pick).filter(Boolean) as Opt[], ...ts];
    const s = s2v2Season(pick, ts, route);
    const cost = s.routeCost + parts.reduce((a, p) => a + p.cost + p.upkeep * S2V2.seasons, 0);
    const env = Math.min(100, 90 + s.routeEco + parts.reduce((a, p) => a + p.eco, 0));
    const noPur = !pick.purifier;
    const fails = [noPur ? 'quality' : '', !noPur && s.out < 90 ? 'amount' : '', env < 80 ? 'env' : '', cost > S2V2.budget ? 'budget' : ''].filter(Boolean);
    return { ...s, cost, env, success: !fails.length, failType: fails.join('+') };
  };
  for (const combo of cartesian<Opt | undefined>(lists)) for (const ts of [[], ...S2V2.techs.map((t) => [t])]) for (const route of ['A', 'B'] as const) {
    const pick = Object.fromEntries(slots.map((s, i) => [s, combo[i]]));
    const e = evalPlan(pick, ts, route);
    rows.push({ key: slots.map((s, i) => `${s}=${combo[i]?.id ?? '-'}`).join(' ') + ` route=${route}` + (ts.length ? ` +${ts[0].id}` : ''), ...Object.fromEntries(slots.map((s, i) => [s, combo[i]?.id ?? ''])), route, tech: ts[0]?.id ?? '',
      cost: e.cost, wet: e.wet, dry: e.dry, leak: e.leak, out: e.out, env: e.env, success: e.success, failType: e.failType,
      stars: `${stars(e.out, 90, 98)}/${stars(e.env, 80, 88)}/${stars(S2V2.budget - e.cost, 0, 25)}`, monsters: combo.filter(Boolean).map((o) => o!.id), techs: ts.map((t) => t.id) });
  }
  const removable = (r: Scored & Record<string, unknown>) => {
    const base = Object.fromEntries(slots.map((x) => [x, S2V2.slots[x].find((o) => o.id === r[x])]));
    const ts = S2V2.techs.filter((t) => t.id === r.tech);
    return [...slots.filter((s) => r[s]).map((s) => evalPlan({ ...base, [s]: undefined }, ts, r.route as 'A' | 'B').success), ...(r.tech ? [evalPlan(base, [], r.route as 'A' | 'B').success] : [])];
  };
  const res = check('stage02_v2', rows, ['aqua', 'tech', 'cure', 'gear', 'logi', 'link', 'dro', 'seed', 'friz'], removable, (r) => ['purifier', 'pipe', 'monitor'].every((k) => r[k]));
  const routeA = rows.filter((r) => r.route === 'A' && r.success).length;
  writeCsv('proposal_stage02_v2_results.csv', rows.map(({ monsters, techs, ...r }) => ({ ...r, minimal: res.minimal.some((m: Scored) => m.key === r.key) })));
  const { minimal, ...rest } = res; out.stage02_v2 = { ...rest, routeA_successes: routeA, firstPlayNote: 'gear/link はボルトマウンテンで仲間になるため、初回は logi/dro/seed/friz の組み合わせで解ける必要がある',
    firstPlaySuccess: rows.filter((r) => r.success && !(r.monsters as string[]).some((m) => m === 'gear' || m === 'link')).length };
  expect(rows.length).toBeGreaterThan(100);
});

it('stage03 v2 + write', () => {
  const G = [undefined, ...S3V2.gen];
  const rows: (Scored & Record<string, unknown>)[] = [];
  const evalPlan = (g1: any, g2: any, st: any, sv: any, ts: any[]) => {
    const ids = [g1, g2, st, sv].filter(Boolean).map((o) => mon(o.id)).filter((m) => m !== 'old');
    const r = s3v2(g1, g2, st, sv, ts);
    const fails = [r.ratio < 100 ? 'amount' : '', r.env < 80 ? 'env' : '', r.cost > S3V2.budget ? 'budget' : ''].filter(Boolean);
    return { ...r, dup: new Set(ids).size !== ids.length, success: new Set(ids).size === ids.length && !fails.length, failType: fails.join('+') };
  };
  for (let i = 0; i < G.length; i++) for (let j = i; j < G.length; j++) {
    if (i === j && i > 0) continue;
    for (const st of [undefined, ...S3V2.storage]) for (const sv of [undefined, ...S3V2.saving]) for (const ts of subsets(S3V2.techs)) {
      const e = evalPlan(G[i], G[j], st, sv, ts);
      if (e.dup) continue;
      rows.push({ key: `gen=${G[i]?.id ?? '-'}+${G[j]?.id ?? '-'} storage=${st?.id ?? '-'} saving=${sv?.id ?? '-'}${ts.length ? ' +' + ts.map((t) => t.id).join('+') : ''}`, gen1: G[i]?.id ?? '', gen2: G[j]?.id ?? '', storage: st?.id ?? '', saving: sv?.id ?? '', techs: ts.map((t) => t.id),
        cost: e.cost, env: e.env, out: e.ratio, success: e.success, failType: e.failType, final: e.fin.join('/'), demand: e.dem.join('/'),
        stars: `${stars(e.ratio, 100, 110)}/${stars(e.env, 80, 88)}/${stars(S3V2.budget - e.cost, 0, 25)}`, monsters: ([G[i]?.id, G[j]?.id, st?.id, sv?.id].filter(Boolean) as string[]).map(mon).filter((m) => m !== 'old') });
    }
  }
  const removable = (r: Scored & Record<string, unknown>) => {
    const f = (k: string, list: any[]) => list.find((o) => o.id === r[k]);
    const base = { g1: f('gen1', S3V2.gen), g2: f('gen2', S3V2.gen), st: f('storage', S3V2.storage), sv: f('saving', S3V2.saving) };
    const ts = S3V2.techs.filter((t) => (r.techs as string[]).includes(t.id));
    const keys = (Object.keys(base) as (keyof typeof base)[]).filter((k) => base[k]);
    return [...keys.map((k) => { const b = { ...base, [k]: undefined }; return evalPlan(b.g1, b.g2, b.st, b.sv, ts).success; }),
      ...ts.map((t) => evalPlan(base.g1, base.g2, base.st, base.sv, ts.filter((x) => x !== t)).success)];
  };
  const res = check('stage03_v2', rows, ['ener', 'aqua', 'gear', 'tech', 'link', 'friz', 'coin'], removable, (r) => ['gen1', 'gen2', 'storage', 'saving'].every((k) => r[k]));
  const th = rows.filter((r) => r.gen1 === 'old:thermal' || r.gen2 === 'old:thermal'); (res as any).oldThermal = { combos: th.length, success: th.filter((r) => r.success).length };
  writeCsv('proposal_stage03_v2_results.csv', rows.map(({ monsters, techs, ...r }) => ({ ...r, techs: (techs as string[]).join('+'), minimal: res.minimal.some((m: Scored) => m.key === r.key) })));
  const { minimal, ...rest } = res; out.stage03_v2 = rest;
  writeJson('simulation_results.proposal.json', out);
  expect(rows.length).toBeGreaterThan(50);
});
