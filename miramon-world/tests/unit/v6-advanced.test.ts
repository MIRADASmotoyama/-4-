// v6 final: advanced missions (stages 4–8, after clearing, optional)
import { describe, expect, it } from 'vitest';
import { advStatus, claimAdv6, advClaimed, ADV6, ADV6_REWARD } from '../../src/core/v6/advanced6';
import { newSave } from '../../src/core/save';
import { multiPlans, runMulti } from '../../src/core/v6/multi';
import type { RegionProg } from '../../src/core/v6/state';

const base = (): RegionProg => ({ step: 'done', spots: [], found: [], edges: [], placed: {}, runs: [], approved: { placed: { a: 'x' }, reason: 'r', at: 1, variantOk: false } } as unknown as RegionProg);

describe('advanced missions', () => {
  it('each mission is recognised from the puzzle runs; the Mira-Link one is optional', () => {
    const p = base();
    expect(Object.values(advStatus(p)).some(Boolean)).toBe(false);
    p.runs.push({ at: 1, placed: { a: 'x' }, success: true, variant: true, metrics: {} });
    p.runs.push({ at: 2, placed: { a: 'x' }, success: true, variant: false, metrics: {}, helpers: { a: ['m1', 'm2'] } });
    p.runs.push({ at: 3, placed: { a: 'y' }, success: true, variant: false, metrics: { _contribs: [{ kind: 'link' }] } });
    expect(advStatus(p)).toEqual({ otherday: true, team: true, different: true, link: true });
    expect(ADV6.filter((m) => m.optional).map((m) => m.id)).toEqual(['link']);
  });
  it('failed runs never count', () => {
    const p = base();
    p.runs.push({ at: 1, placed: { a: 'y' }, success: false, variant: true, metrics: {}, helpers: { a: ['m1', 'm2'] } });
    expect(Object.values(advStatus(p)).some(Boolean)).toBe(false);
  });
  it('the reward is given once per mission', () => {
    const s = newSave();
    const m0 = s.mira;
    expect(claimAdv6(s, 'stage04', 'team')).toBe(true);
    expect(claimAdv6(s, 'stage04', 'team')).toBe(false);
    expect(s.mira).toBe(m0 + ADV6_REWARD);
    expect(advClaimed(s, 'stage04', 'team')).toBe(true);
    expect(advClaimed(s, 'stage05', 'team')).toBe(false);
  });
  it('the three non-link missions can be done without any Mira-Link in every region 4–8 (all Miramon owned)', () => {
    const owned = ['agri', 'aqua', 'seed', 'friz', 'cure', 'coin', 'ener', 'gear', 'logi', 'dro', 'tech', 'link'];
    for (const k of ['s4', 's5', 's6', 's7', 's8'] as const) {
      const ok = multiPlans(k, { owned }, { links: false }).filter((p) => p.success);
      expect(ok.some((p) => Object.values(p.helpers).flat().length >= 2), `${k} team`).toBe(true);
      const mains = new Set(ok.map((p) => JSON.stringify(p.placed)));
      expect(mains.size, `${k} different`).toBeGreaterThanOrEqual(2);
      expect(ok.some((p) => runMulti(k, p.placed, p.helpers, { owned }, true)?.success), `${k} other day`).toBe(true);
    }
  });
});
