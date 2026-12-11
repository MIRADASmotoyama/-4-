// v6: the TypeScript port of the design model gives exactly the counts of design/v6-20261211/pack/VALIDATION.json.
import { describe, expect, it } from 'vitest';
import validation from '../../design/v6-20261211/pack/VALIDATION.json';
import { combos, simulate, STAGE_KEYS } from '../../src/core/v6/sim';

describe('v6 simulation = design model', () => {
  for (const k of STAGE_KEYS) {
    it(`${k}: same number of successful plans (normal / other day) and the same examples`, () => {
      const v = (validation as Record<string, { total: number; success: number; variant_success: number; examples: { actions: string[] }[] }>)[k];
      const all = combos(k);
      const good = all.filter((c) => simulate(k, c).success);
      expect(all.length).toBe(v.total);
      expect(good.length).toBe(v.success);
      expect(all.filter((c) => simulate(k, c, true).success).length).toBe(v.variant_success);
      expect(good.map((c) => c.map((o) => o.id))).toEqual(v.examples.map((e) => e.actions));
      expect(good.length).toBeGreaterThanOrEqual(2);
      expect(good.some((c) => c.some((o) => o.monster === 'resident'))).toBe(true);
    });
  }
});
