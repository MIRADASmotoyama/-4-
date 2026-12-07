import { describe, it, expect } from 'vitest';
import { simulate02, partChecks02, weakPart02, failStory02, breakdown02, growth02, STAGE02 } from '../../src/core/rules/stage02';
import { simulate03, blockChecks, weakPart03, failStory03, breakdown03, growth03 } from '../../src/core/rules/stage03';
import { STARTERS, obtainableBy, stage2Solvable, stage3Solvable } from '../../src/core/rules/recruit';

const max = (id: string) => ({ [id]: { level: 10, form: 3 } });

describe('stage 2 strategy board (quality AND amount)', () => {
  it('a purifier alone is not enough, even fully grown — the old pipes leak half', () => {
    const r = simulate02({ purifier: 'aqua', route: 'B' }, max('aqua'));
    expect(r.success).toBe(false);
    expect(r.leak).toBe(STAGE02.baseLeak);
    expect(weakPart02({ purifier: 'aqua', route: 'B' }, r)).toBe('pipe');
    expect(failStory02({ purifier: 'aqua', route: 'B' }, r)).toContain('もれ');
  });
  it('a pipe without a purifier explains the quality problem', () => {
    const plan = { pipe: 'gear', route: 'B' as const };
    const r = simulate02(plan);
    expect(r.success).toBe(false);
    expect(partChecks02(plan, r).find((c) => c.part === 'purifier')!.ok).toBe(false);
    expect(failStory02(plan, r)).toContain('きれいにする');
  });
  it('several different purifier + pipe plans work', () => {
    for (const [p, pi] of [['aqua', 'gear'], ['aqua', 'logi'], ['tech', 'logi'], ['cure', 'logi'], ['cure', 'gear']]) expect(simulate02({ purifier: p, pipe: pi, route: 'B' }).success).toBe(true);
  });
  it('the forest shortcut is flagged as the weak part when nature suffers', () => {
    const plan = { purifier: 'cure', pipe: 'logi', route: 'A' as const };
    const r = simulate02(plan);
    expect(weakPart02(plan, r)).toBe('route');
  });
  it('level and evolution improve each job a little (capped at Lv10)', () => {
    expect(growth02('purifier', 'aqua', { aqua: { level: 5, form: 1 } })).toBe(8);
    expect(growth02('purifier', 'aqua', { aqua: { level: 30, form: 1 } })).toBe(18);
    expect(growth02('pipe', 'logi', { logi: { level: 1, form: 2 } })).toBe(0.02);
    expect(simulate02({ purifier: 'cure', route: 'B' }, { cure: { level: 6, form: 1 } }).purified).toBe(70);
  });
  it('budget breakdown adds up to the plan cost', () => {
    const plan = { purifier: 'aqua', pipe: 'logi', monitor: 'dro', route: 'B' as const };
    const r = simulate02(plan);
    expect(breakdown02(plan, r).reduce((a, x) => a + x.cost, 0)).toBe(r.cost);
  });
});

describe('stage 3 strategy board (time of day)', () => {
  it('one generator alone cannot light the evening and night, even fully grown', () => {
    for (const g of ['ener', 'aqua', 'gear']) expect(simulate03({ gen1: g }, max(g)).success).toBe(false);
  });
  it('sunny surplus without storage → the story says to store it, weak part is storage', () => {
    const plan = { gen1: 'ener', gen2: 'gear' };
    const r = simulate03(plan);
    expect(r.success).toBe(false);
    expect(blockChecks(r)[0].ok).toBe(true);
    expect(failStory03(plan, r)).toContain('ためる');
    expect(weakPart03(plan, r)).toBe('storage');
  });
  it('known good plans still work; growth makes the battery bigger', () => {
    expect(simulate03({ gen1: 'ener', gen2: 'gear', storage: 'tech' }).success).toBe(true);
    expect(simulate03({ gen1: 'aqua', gen2: 'ener', storage: 'link', saving: 'tech' }).success).toBe(true);
    expect(growth03('storage', 'link', { link: { level: 4, form: 2 } })).toBe(19);
    const plan = { gen1: 'ener', gen2: 'gear', storage: 'tech' };
    const r = simulate03(plan);
    expect(breakdown03(plan, r).reduce((a, x) => a + x.cost, 0)).toBe(r.cost);
  });
});

describe('every starter can clear stages 2 and 3 with the monsters it can meet', () => {
  it.each(STARTERS)('%s', (st) => {
    expect(stage2Solvable(obtainableBy('stage02', st))).toBe(true);
    expect(stage3Solvable(obtainableBy('stage03', st))).toBe(true);
  });
});
