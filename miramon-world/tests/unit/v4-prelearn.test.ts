// 2026-12-07 事前学習「ミラモン投資タイムトラベル」: deterministic, practice money only, savings never grow or shrink.
import { describe, expect, it } from 'vitest';
import { PL_ERAS, PL_START, plSettle, plStrategy, plUnits } from '../../src/content/prelearn';
import { MODELS } from '../../src/core/rules/invest';
import { stepsFor } from '../../src/ui/screens/AfterClearScreen';

describe('prelearn time-travel simulation', () => {
  it('has 4 eras, each with a challenging business, a stable business and the savings box (0%)', () => {
    expect(PL_ERAS.length).toBe(4);
    for (const e of PL_ERAS) {
      expect(e.choices.map((c) => c.key)).toEqual(['a', 'b', 's']);
      expect(e.choices.find((c) => c.key === 's')!.pct).toBe(0);
      for (const c of e.choices.filter((x) => x.key !== 's')) expect(c.name).toMatch(/^.+モンの「.+」事業$/);
      expect(e.quiz.options[e.quiz.answerIndex]).toBeTruthy();
    }
  });
  it('the leading business changes from era to era (the lesson of the journey)', () => {
    const best = PL_ERAS.map((e) => [...e.choices].sort((x, y) => y.pct - x.pct)[0].name);
    expect(new Set(best).size).toBe(4);
    expect(PL_ERAS.some((e) => e.choices.find((c) => c.key === 'a')!.pct < 0)).toBe(true); // a challenging business can fall
  });
  it('settles per part with half-up rounding; the remainder stays in savings', () => {
    const r = plSettle(PL_ERAS[0], 3000, { a: 1, b: 1, s: 1 });
    expect(r.total).toBe(1500 + 1200 + 1000);
    expect(plUnits(3700)).toBe(3);
    const r2 = plSettle(PL_ERAS[1], 3700, { a: 0, b: 3, s: 0 });
    expect(r2.parts.find((p) => p.key === 's')!.put).toBe(700);
    expect(r2.total).toBe(3300 + 700);
    expect(() => plSettle(PL_ERAS[0], 3000, { a: 1, b: 1, s: 0 })).toThrow();
  });
  it('all savings keeps exactly the start money; strategies differ', () => {
    expect(plStrategy('s')).toBe(PL_START);
    const a = plStrategy('a'), b = plStrategy('b'), split = plStrategy('split');
    expect(new Set([a, b, split, PL_START]).size).toBe(4);
    expect(plStrategy('a')).toBe(plStrategy('a')); // deterministic
  });
  it('comes before the first real investment in the stage 1 after-clear, once', () => {
    expect(stepsFor('stage01', false, false)).toEqual(['summary', 'company', 'seed', 'prelearn', 'tutorial', 'invest']);
    expect(stepsFor('stage01', false, true)).not.toContain('prelearn');
    expect(stepsFor('stage02', false, false)).not.toContain('prelearn');
  });
  it('the real investment targets are the same kind of Miramon businesses', () => {
    for (const m of MODELS) expect(m.name).toMatch(/モンの「/);
  });
});
