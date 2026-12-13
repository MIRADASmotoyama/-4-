// v4.1: Mira-Link cards on the stage 2/3 boards. No tech = exactly the v4 numbers (fixture recorded before the change).
import { describe, expect, it } from 'vitest';
import baseline from './fixtures/board_baseline_v4.json';
import { optionsFor, simulate, type Team } from '../../src/core/rules/stage01';
import { options02, simulate02, STAGE02, type S2Plan } from '../../src/core/rules/stage02';
import { STAGE03, storageOptions, savingOptions, simulate03 } from '../../src/core/rules/stage03';
import { b5Simulate } from '../../src/core/rules/board5';
import { BOARD_TECHS, resolveTechs, toggleTech, techScope, FUTURE_LINKS, boardTechsFor } from '../../src/core/rules/miralinkBoard';
import { usedActionIds } from '../../src/content/actions';
import { TECHS } from '../../src/content/techs';
import { sanitizeV4 } from '../../src/core/v4';
import { newSave } from '../../src/core/save';

const combos = (lists: (string | undefined)[][]) => lists.reduce<(string | undefined)[][]>((acc, l) => acc.flatMap((a) => l.map((x) => [...a, x])), [[]]);
const base02 = (k: 'purifier' | 'pipe' | 'monitor') => options02(k).filter((o) => !(o as { evo?: boolean }).evo).map((o) => o.id);
const all02 = combos([[undefined, ...base02('purifier')], [undefined, ...base02('pipe')], [undefined, ...base02('monitor')], ['A', 'B']]).map((c) => ({ purifier: c[0], pipe: c[1], monitor: c[2], route: c[3] } as S2Plan));
const gen = [undefined, ...STAGE03.gen.map((g) => g.id)];
const all03 = combos([gen, gen, [undefined, ...storageOptions().filter((o) => !o.evo).map((o) => o.id)], [undefined, ...savingOptions().filter((o) => !o.evo).map((o) => o.id)]]).map((c) => ({ gen1: c[0], gen2: c[1], storage: c[2], saving: c[3] }));
const key = (p: Record<string, unknown>, ks: string[]) => ks.map((k) => p[k] ?? '-').join('|');

describe('regression: no tech = v4 numbers', () => {
  it('stage01 60 plans / 46 success unchanged', () => {
    const s1 = ['water', 'farm', 'storage', 'delivery'] as const;
    const all = combos(s1.map((s) => optionsFor(s, false).map((o) => o.id)));
    expect(all.length).toBe(60);
    let ok = 0;
    for (const c of all) { const r = simulate(Object.fromEntries(s1.map((s, i) => [s, c[i]])) as Team); expect([r.success, r.cost, r.delivered, r.environment]).toEqual((baseline.stage01 as Record<string, unknown>)[c.join('|')]); if (r.success) ok++; }
    expect(ok).toBe(46);
  });
  it('stage02 all 72 plans unchanged (18 success)', () => {
    let ok = 0;
    for (const p of all02) { const r = simulate02(p); expect([r.success, r.cost, r.delivered, r.leak, r.environment]).toEqual((baseline.stage02 as Record<string, unknown>)[key(p as unknown as Record<string, unknown>, ['purifier', 'pipe', 'monitor', 'route'])]); if (r.success) ok++; }
    expect(all02.length).toBe(72); expect(ok).toBe(18);
  });
  it('stage03 all 192 plans unchanged (40 success)', () => {
    let ok = 0;
    for (const p of all03) { const r = simulate03(p); expect([r.success, r.cost, r.final, r.environment]).toEqual((baseline.stage03 as Record<string, unknown>)[key(p, ['gen1', 'gen2', 'storage', 'saving'])]); if (r.success) ok++; }
    expect(all03.length).toBe(192); expect(ok).toBe(40);
  });
});

describe('stage02 leak cards', () => {
  const plan: S2Plan = { purifier: 'aqua', pipe: 'logi', route: 'B' };
  it('link-tech cuts the leak by 4 points and costs 10', () => {
    const a = simulate02(plan), b = simulate02(plan, undefined, ['link-tech']);
    expect(b.leak).toBeCloseTo(a.leak - 0.04, 5);
    expect(b.cost).toBe(a.cost + 10);
    expect(b.delivered).toBeGreaterThanOrEqual(a.delivered);
  });
  it('dro-gear cuts by 3 points', () => {
    expect(simulate02(plan, undefined, ['dro-gear']).leak).toBeCloseTo(simulate02(plan).leak - 0.03, 5);
  });
  it('exclusive: only one leak card applies', () => {
    const r = simulate02(plan, undefined, ['link-tech', 'dro-gear']);
    expect(r.techApplied).toEqual(['link-tech']);
    expect(r.techSkipped).toEqual([{ id: 'dro-gear', reason: 'exclusive' }]);
    expect(r.leak).toBeCloseTo(simulate02(plan).leak - 0.04, 5);
    expect(toggleTech(['link-tech'], 'dro-gear')).toEqual(['dro-gear']);
    expect(toggleTech(['dro-gear'], 'dro-gear')).toEqual([]);
  });
  it('lower limit: leak never below 0', () => {
    const p: S2Plan = { purifier: 'aqua', pipe: 'gear', monitor: 'link', route: 'B' };
    expect(simulate02(p).leak).toBe(0);
    expect(simulate02(p, undefined, ['link-tech']).leak).toBe(0);
  });
  it('precondition: without a pipe repair the card does nothing and costs nothing', () => {
    const p: S2Plan = { purifier: 'aqua', route: 'B' };
    const r = simulate02(p, undefined, ['link-tech']);
    expect(r.techApplied).toEqual([]);
    expect(r.techSkipped[0].reason).toBe('requires');
    expect(r.cost).toBe(simulate02(p).cost);
    expect(r.leak).toBe(simulate02(p).leak);
  });
  it('undiscovered cards never work', () => {
    const r = simulate02(plan, undefined, ['link-tech'], []);
    expect(r.techApplied).toEqual([]);
    expect(r.techSkipped[0].reason).toBe('undiscovered');
  });
  it('budget: on stage 2 a card never pushes a base plan over budget (max 105 + 10 <= 120)', () => {
    const max = Math.max(...all02.map((p) => simulate02(p).cost));
    expect(max + 10).toBeLessThanOrEqual(STAGE02.budget);
  });
  it('the card changes the outcome numbers (more water reaches the village) but is never required', () => {
    const more = all02.filter((p) => simulate02(p, undefined, ['link-tech']).delivered > simulate02(p).delivered);
    expect(more.length).toBeGreaterThan(0);
    expect(all02.filter((p) => simulate02(p).success).length).toBe(18);
  });
  it('stage-1 and future cards do nothing on the stage-2 board', () => {
    const r = simulate02(plan, undefined, ['agri-aqua', 'cure-link', 'aqua-ener']);
    expect(r.techApplied).toEqual([]);
    expect(r.cost).toBe(simulate02(plan).cost);
  });
});

describe('stage03 cards', () => {
  it('aqua-ener adds 10 per block only when hydro is chosen', () => {
    const p = { gen1: 'aqua', gen2: 'gear' };
    const a = simulate03(p), b = simulate03(p, undefined, ['aqua-ener']);
    for (const k of ['day', 'evening', 'night'] as const) expect(b.supply[k]).toBe(a.supply[k] + 10);
    expect(b.cost).toBe(a.cost + 10);
    const solar = simulate03({ gen1: 'ener' }, undefined, ['aqua-ener']);
    expect(solar.techApplied).toEqual([]);
    expect(solar.supply).toEqual(simulate03({ gen1: 'ener' }).supply);
  });
  it('ener-tech moves evening use to daytime and cuts waste (not a flat cut of every block)', () => {
    const p = { gen1: 'ener', gen2: 'aqua' };
    const a = simulate03(p), b = simulate03(p, undefined, ['ener-tech']);
    expect(b.demand.day).toBe(a.demand.day + 10);
    expect(b.demand.evening).toBe(a.demand.evening - 15);
    expect(b.demand.night).toBe(a.demand.night - 5);
    expect(simulate03({}, undefined, ['ener-tech']).techApplied).toEqual([]); // needs a generator
  });
  it('both cards together, and some failing plans become successes', () => {
    const helped = all03.filter((p) => !simulate03(p).success && simulate03(p, undefined, ['aqua-ener', 'ener-tech']).success);
    expect(helped.length).toBeGreaterThan(0);
  });
  it('budget boundary on stage 3 (two cards): exactly 120 is OK, 125 is over', () => {
    const both = ['aqua-ener', 'ener-tech'];
    const full = (p: Record<string, string | undefined>) => simulate03(p, undefined, both).techApplied.length === 2;
    const at = all03.find((p) => full(p) && simulate03(p).cost + 20 === STAGE03.budget);
    const over = all03.find((p) => full(p) && simulate03(p).cost + 20 > STAGE03.budget);
    expect(at && over).toBeTruthy();
    expect(simulate03(at!, undefined, both).overBudget).toBe(false);
    expect(simulate03(over!, undefined, both).overBudget).toBe(true);
  });
  it('upper bound: demand never negative', () => {
    for (const p of all03) { const r = simulate03(p, undefined, ['ener-tech']); for (const v of Object.values(r.demand)) expect(v).toBeGreaterThanOrEqual(0); }
  });
});

describe('board5, snapshot, zukan', () => {
  it('b5Simulate passes cards and discovered list through', () => {
    const plan = { purifier: 'aqua', pipe: 'logi', route: 'B' };
    expect(b5Simulate('stage02', plan, ['link-tech'], undefined, ['link-tech']).techApplied).toEqual(['link-tech']);
    expect(b5Simulate('stage02', plan, ['link-tech'], undefined, []).techApplied).toEqual([]);
    expect(b5Simulate('stage02', plan, [], undefined, ['link-tech']).techApplied).toEqual([]); // unselected
  });
  it('usedActions record the applied link (link:<id>) and nothing for skipped cards', () => {
    expect(usedActionIds({ stage: 'stage02', plan: { purifier: 'aqua', pipe: 'logi', route: 'B' }, techs: ['link-tech', 'dro-gear'] })).toContain('link:link-tech');
    expect(usedActionIds({ stage: 'stage02', plan: { purifier: 'aqua', pipe: 'logi', route: 'B' }, techs: ['link-tech', 'dro-gear'] })).not.toContain('link:dro-gear');
    expect(usedActionIds({ stage: 'stage03', plan: { gen1: 'ener' }, techs: ['aqua-ener'] }).some((x) => x.startsWith('link:'))).toBe(false);
  });
  it('old saves without techs still load; approved techs survive sanitize', () => {
    const s = newSave();
    const v = sanitizeV4({ approved: { stage02: { team: ['aqua'], plan: { purifier: 'aqua' }, score: {}, usedActions: ['x'] } } }, s);
    expect(v.approved.stage02?.techs).toEqual([]);
    const v2 = sanitizeV4({ approved: { stage02: { team: ['aqua'], techs: ['link-tech'], plan: {}, score: {}, usedActions: ['link:link-tech'] } } }, s);
    expect(v2.approved.stage02?.techs).toEqual(['link-tech']);
  });
  it('all 13 links still exist; every link has a scope text; future links are not on boards', () => {
    expect(TECHS.length).toBe(13);
    for (const t of TECHS) expect(techScope(t.id)).toMatch(/^ボードでの効果/);
    for (const f of FUTURE_LINKS) expect(BOARD_TECHS.some((b) => b.id === f)).toBe(false);
    expect(boardTechsFor('stage02', ['link-tech', 'aqua-ener']).map((t) => t.id)).toEqual(['link-tech']);
  });
});
