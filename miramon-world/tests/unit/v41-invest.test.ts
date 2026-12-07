// v4.1 investment material: fictional history label, business-feature labels, a traditional business can lose,
// recalculated comparison table, profit example, chips/remainder, savings 0% ≠ bank, save & resume per era.
import { describe, expect, it } from 'vitest';
import { PL_ERAS, PL_FICTION, PL_NOT_SAFE, PL_PROFIT, PL_SAVINGS_NOTE, PL_START, plSettle, plStrategy } from '../../src/content/prelearn';
import { saveTripProgress, sanitizeV4, v4r } from '../../src/core/v4';
import { newSave } from '../../src/core/save';

describe('v4.1 practice journey content', () => {
  it('is labelled as fictional Miraworld history', () => {
    expect(PL_FICTION).toMatch(/架空の歴史/);
    expect(PL_FICTION).toMatch(/実在の会社とは関係ありません/);
  });
  it('uses business features instead of 挑戦/安定 labels', () => {
    for (const e of PL_ERAS) for (const c of e.choices) expect(c.tag).not.toMatch(/挑戦|安定/);
    expect(PL_NOT_SAFE).toMatch(/へることがある/);
  });
  it('a business that supports daily life loses in one era (cold storage −10%), explained by costs', () => {
    const cold = PL_ERAS[2].choices.find((c) => c.key === 'b')!;
    expect(cold.name).toMatch(/れいぞう倉庫/);
    expect(cold.pct).toBe(-10);
    expect(cold.why).toMatch(/費用/);
    expect(PL_ERAS.some((e) => e.choices.find((c) => c.key === 'b')!.pct < 0)).toBe(true);
  });
  it('comparison table (recalculated): savings 3,000 / all 2nd 4,800 / all 1st 3,700 / split 4,200', () => {
    expect([plStrategy('s'), plStrategy('b'), plStrategy('a'), plStrategy('split')]).toEqual([3000, 4800, 3700, 4200]);
  });
  it('step-by-step numbers for the split journey (remainder goes to the savings box)', () => {
    const e1 = plSettle(PL_ERAS[0], 3000, { a: 1, b: 1, s: 1 });
    expect(e1.parts.map((p) => p.after)).toEqual([1500, 1200, 1000]);
    const e2 = plSettle(PL_ERAS[1], 3700, { a: 1, b: 1, s: 1 });
    expect(e2.parts.map((p) => [p.put, p.after])).toEqual([[1000, 700], [1000, 1100], [1700, 1700]]);
    const e3 = plSettle(PL_ERAS[2], 3500, { a: 1, b: 1, s: 1 });
    expect(e3.parts.map((p) => p.after)).toEqual([1800, 900, 1500]);
    expect(e3.total).toBe(4200);
  });
  it('profit example: 100 − 80 = 20, 100 − 95 = 5', () => {
    expect(PL_PROFIT.sales - PL_PROFIT.cost).toBe(PL_PROFIT.profit);
    expect(PL_PROFIT.profit).toBe(20);
    expect(PL_PROFIT.sales - PL_PROFIT.costUp).toBe(PL_PROFIT.profitUp);
    expect(PL_PROFIT.profitUp).toBe(5);
  });
  it('savings box is 0% and not a bank', () => {
    for (const e of PL_ERAS) expect(e.choices.find((c) => c.key === 's')!.pct).toBe(0);
    expect(PL_SAVINGS_NOTE).toMatch(/銀行/);
    expect(plStrategy('s')).toBe(PL_START);
  });
  it('journey can be saved after an era and resumed; finishing clears it; survives sanitize', () => {
    const s = newSave();
    saveTripProgress(s, { k: 2, money: 3500, rows: [{ era: 'a', before: 3000, after: 3700, a: 1, b: 1, s: 1 }, { era: 'b', before: 3700, after: 3500, a: 1, b: 1, s: 1 }] });
    const back = sanitizeV4(JSON.parse(JSON.stringify(s.v4)), s);
    expect(back.worksheet?.prog).toEqual({ k: 2, money: 3500, rows: expect.any(Array) });
    expect(back.worksheet?.prog?.rows.length).toBe(2);
    saveTripProgress(s, null);
    expect(v4r(s).worksheet?.prog).toBeUndefined();
    expect(sanitizeV4({ worksheet: { trip: [], pick: '', at: 0, prog: { k: 99, money: -5, rows: 'x' } } }, s).worksheet?.prog).toBeUndefined();
  });
});
