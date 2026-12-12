// v6 final: several Miramon on one cause. Counts must equal the design model (pack validation/MULTI_MODEL_RESULTS.json,
// everyone owned, no links, no evolution); then the rules (chips, duplicates, unowned, misfit, cap), evolution and links.
import { describe, expect, it } from 'vitest';
import { amend, checkHelpers, linksOn, multiPlans, runMulti, HELPERS, type Helpers } from '../../src/core/v6/multi';
import { MODEL, simulate, STAGE_KEYS, type StageKey } from '../../src/core/v6/sim';

const ALL = ['agri', 'aqua', 'tech', 'ener', 'logi', 'seed', 'dro', 'friz', 'gear', 'coin', 'cure', 'link'];
const MODEL_RESULTS: Record<StageKey, { valid: number; success: number; baseline: number; withHelpers: number; rescued: number; variant: number }> = {
  s1: { valid: 749, success: 669, baseline: 18, withHelpers: 651, rescued: 57, variant: 427 },
  s2: { valid: 550, success: 528, baseline: 21, withHelpers: 507, rescued: 116, variant: 443 },
  s3: { valid: 377, success: 257, baseline: 7, withHelpers: 250, rescued: 118, variant: 205 },
  s4: { valid: 379, success: 272, baseline: 11, withHelpers: 261, rescued: 80, variant: 198 },
  s5: { valid: 448, success: 272, baseline: 8, withHelpers: 264, rescued: 158, variant: 145 },
  s6: { valid: 313, success: 194, baseline: 4, withHelpers: 190, rescued: 134, variant: 130 },
  s7: { valid: 576, success: 350, baseline: 8, withHelpers: 342, rescued: 206, variant: 103 },
  s8: { valid: 566, success: 427, baseline: 14, withHelpers: 413, rescued: 60, variant: 263 },
};

describe('v6 multi puzzle = design model', () => {
  for (const k of STAGE_KEYS) {
    it(`${k}: counts match the model`, () => {
      const ctx = { owned: ALL, links: [] };
      let valid = 0, success = 0, baseline = 0, withHelpers = 0, rescued = 0, variant = 0;
      for (const p of multiPlans(k, ctx)) {
        const r = runMulti(k, p.placed, p.helpers, ctx)!;
        if (!r.valid) continue;
        valid++;
        const nh = Object.values(p.helpers).flat().length;
        const base = runMulti(k, p.placed, {}, ctx)!;
        if (!nh) expect(base.success).toBe(simulate(k, MODEL[k].slots.map((s) => s.options.find((o) => o.id === p.placed[s.id])!)).success);
        if (r.success) { success++; if (nh) { withHelpers++; if (!base.success) rescued++; } else baseline++; }
        if (runMulti(k, p.placed, p.helpers, ctx, true)!.success) variant++;
      }
      expect({ valid, success, baseline, withHelpers, rescued, variant }).toEqual(MODEL_RESULTS[k]);
      expect(baseline).toBeGreaterThanOrEqual(2); // always solvable without helpers and without links
    });
  }
});

describe('v6 multi puzzle rules', () => {
  const s1 = { produce: 'agri', store: 'friz', deliver: 'logi' };
  it('a helper must fit the cause, be owned, not be placed twice; 2 chips in total, 2 per cause', () => {
    expect(checkHelpers('s1', s1, { store: ['friz'] }, ALL).dup).toEqual(['friz']);
    expect(checkHelpers('s1', s1, { produce: ['friz'] }, ALL).misfit).toEqual(['produce:friz']);
    expect(checkHelpers('s1', s1, { produce: ['aqua'] }, ['agri', 'friz', 'logi']).unowned).toEqual(['aqua']);
    expect(checkHelpers('s1', s1, { produce: ['aqua', 'tech'], deliver: ['link'] }, ALL).over).toBe(true);
    expect(checkHelpers('s1', s1, { produce: ['aqua', 'tech'] }, ALL).ok).toBe(true);
    expect(runMulti('s1', s1, { produce: ['friz'] }, { owned: ALL })).toBeNull();
  });
  it('the cap is never passed (safety conditions are not waived)', () => {
    // s1 store: friz already gives the cap (2) → a helper adds nothing and the card says so
    const a = amend('s1', s1, { store: ['ener'] }, { owned: ALL });
    expect(a.contribs[0]).toMatchObject({ who: 'ener', got: 0, capped: true });
    for (const k of STAGE_KEYS) for (const r of HELPERS[k]) expect(r.helpers.length).toBeGreaterThan(0);
  });
  it('one cause can take two helpers: field shortage → agri + aqua + tech', () => {
    const p = { produce: 'resident_farm', store: 'resident_store', deliver: 'logi' };
    expect(runMulti('s1', p, {}, { owned: ALL })!.success).toBe(false);
    const r = runMulti('s1', p, { produce: ['aqua', 'tech'] }, { owned: ALL })!;
    expect(r.success).toBe(true);
    expect(r.team).toEqual(['logi', 'aqua', 'tech']);
  });
  it('evolution makes a helper skilled (+1, capped)', () => {
    const p = { produce: 'resident_farm', store: 'resident_store', deliver: 'logi' };
    const plain = runMulti('s1', p, { produce: ['aqua'] }, { owned: ALL })!;
    const evo = runMulti('s1', p, { produce: ['aqua'] }, { owned: ALL, forms: { aqua: 2 } })!;
    expect(plain.success).toBe(false);
    expect(evo.success).toBe(true);
    expect(evo.contribs.map((c) => c.kind)).toEqual(['helper', 'evo']);
  });
  it('a Mira-Link works only when unlocked, both on the same cause and the facility is there; once per cause', () => {
    const p = { produce: 'agri', store: 'resident_store', deliver: 'logi' };
    const h: Helpers = { produce: ['aqua', 'tech'] };
    expect(linksOn('s1', 'produce', p, h, { owned: ALL, links: [] }).map((l) => l.state)).toEqual(['locked', 'locked']);
    const on = linksOn('s1', 'produce', p, h, { owned: ALL, links: ['agri-aqua', 'agri-tech'] });
    expect(on.map((l) => l.state)).toEqual(['active', 'used']);
    const a = amend('s1', p, h, { owned: ALL, links: ['agri-aqua', 'agri-tech'] });
    expect(a.contribs.filter((c) => c.kind === 'link')).toHaveLength(1);
    // the pair on two different causes is not a link
    expect(linksOn('s1', 'produce', p, { deliver: ['tech'] }, { owned: ALL, links: ['agri-tech'] })).toEqual([]);
  });
  it('links change the solution but are never required', () => {
    for (const k of STAGE_KEYS) {
      const withL = multiPlans(k, { owned: ALL, links: ['agri-aqua', 'agri-tech', 'aqua-ener', 'ener-tech', 'ener-friz', 'friz-logi', 'cure-link', 'cure-logi', 'link-tech', 'gear-tech', 'agri-seed', 'dro-gear', 'coin-tech'] });
      const noL = multiPlans(k, { owned: ALL }, { links: false });
      expect(noL.filter((x) => x.success).length).toBeGreaterThan(0);
      expect(withL.filter((x) => x.success).length).toBeGreaterThanOrEqual(noL.filter((x) => x.success).length);
    }
  });
});
