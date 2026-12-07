// 2026-12-07: the 5-step board must reuse the existing rules unchanged. Recompute the old stage01 success set
// (46 plans without evolution/tech) and check stage02/03 acceptance cases (purifier-only fails, daytime-only fails).
import { describe, expect, it } from 'vitest';
import { optionsFor, simulate, type Team } from '../../src/core/rules/stage01';
import { b5Options, b5Simulate, B5_SLOTS, type B5Plan } from '../../src/core/rules/board5';

function combos(lists: (string | undefined)[][]): (string | undefined)[][] {
  return lists.reduce<(string | undefined)[][]>((acc, l) => acc.flatMap((a) => l.map((x) => [...a, x])), [[]]);
}

describe('board5 stage01 = legacy simulate', () => {
  const slots = ['water', 'farm', 'storage', 'delivery'] as const;
  const all = combos(slots.map((s) => optionsFor(s, false).map((o) => o.id)));
  const legacyOk = all.filter((c) => simulate(Object.fromEntries(slots.map((s, i) => [s, c[i]])) as Team).success);
  it('old success set is still 46 plans', () => {
    expect(legacyOk.length).toBe(46);
  });
  it('every plan gives the same verdict, cost and delivered amount on the 5-step board', () => {
    for (const c of all) {
      const plan = Object.fromEntries(slots.map((s, i) => [s, c[i]])) as B5Plan;
      const a = simulate(plan as Team);
      const b = b5Simulate('stage01', plan, []);
      expect(b.success).toBe(a.success);
      expect(b.cost).toBe(a.cost);
      expect(b.score['届いた量']).toBe(a.delivered);
    }
  });
  it('board options (no evolution) are exactly the legacy options', () => {
    for (const s of slots) expect(b5Options('stage01', s).map((o) => o.id).sort()).toEqual(optionsFor(s, false).map((o) => o.id).sort());
  });
});

describe('board5 stage02/03 acceptance', () => {
  it('stage02: purifier only fails, with a shortage explanation', () => {
    const r = b5Simulate('stage02', { purifier: 'aqua', route: 'B' }, []);
    expect(r.success).toBe(false);
    expect(r.hints.length).toBeGreaterThan(0);
    expect(r.weak).toBe('pipe');
  });
  it('stage02: several success plans exist', () => {
    const lists = B5_SLOTS.stage02.map((s) => [...(s.optional ? [undefined] : []), ...b5Options('stage02', s.key).map((o) => o.id)]);
    const ok = combos(lists).filter((c) => b5Simulate('stage02', Object.fromEntries(B5_SLOTS.stage02.map((s, i) => [s.key, c[i]])), []).success);
    expect(ok.length).toBeGreaterThanOrEqual(2);
  });
  it('stage03: daytime-only generation (solar alone) fails', () => {
    const solar = b5Options('stage03', 'gen1').find((o) => /太陽/.test(o.label ?? ''));
    expect(solar).toBeTruthy();
    const r = b5Simulate('stage03', { gen1: solar!.id }, []);
    expect(r.success).toBe(false);
  });
  it('stage03: several success plans exist', () => {
    const lists = B5_SLOTS.stage03.map((s) => [...(s.optional ? [undefined] : []), ...b5Options('stage03', s.key).map((o) => o.id)]);
    const ok = combos(lists).filter((c) => {
      const plan = Object.fromEntries(B5_SLOTS.stage03.map((s, i) => [s.key, c[i]]));
      const ids = Object.values(plan).filter(Boolean);
      return new Set(ids).size === ids.length && b5Simulate('stage03', plan, []).success;
    });
    expect(ok.length).toBeGreaterThanOrEqual(2);
  });
});
