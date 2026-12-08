import { describe, expect, it } from 'vitest';
import { newSave } from '../../src/core/save';
import { emptyQuest, emptyV5 } from '../../src/core/v5/state';
import { linkLines, missionLines, questLines, researchLines } from '../../src/core/v5/record';
import { AFTER_PROBLEMS, REGION_LINKS, S1_FUTURE_GOAL, linksOpen } from '../../src/core/v5/regionlinks';
import { S1_FUTURE, s1Simulate } from '../../src/core/v5/s1';
import { S2_SCENARIO } from '../../src/core/v5/s2';
import { WEATHER } from '../../src/core/v5/s3';
import type { SaveData } from '../../src/core/types';

const base = (): SaveData => newSave();

describe('v5 thinking record (§13)', () => {
  it('is empty for an old save (no v5 block) and never throws', () => {
    const s = base();
    expect(questLines(s, 'stage01')).toEqual([]);
    expect(missionLines(s)).toEqual([]);
    expect(linkLines(s)).toEqual([]);
    expect(researchLines(s)).toEqual([]);
  });

  it('records hypothesis change, each run (prediction → result), the change reason and the axis put first', () => {
    const s = base();
    const v = emptyV5();
    const q = emptyQuest();
    q.hypo = 'farm'; q.hypoAfter = 'many'; q.talked = ['t_farmer']; q.found = ['d_water', 'd_farm']; q.arrows = [{ from: 'rain', to: 'water' }];
    q.runs = [
      { at: 1, plan: ['m_aqua'], pred: { value: 70, weak: 'water' }, reasons: ['d_water'], result: { value: 62, pass: false, weak: 'store', stars: [1, 1, 1, 1, 1, 1] } },
      { at: 2, plan: ['m_aqua', 'm_friz'], pred: { value: 80, weak: 'store' }, reasons: ['d_cold'], change: { what: 'weak', why: 'pred' }, result: { value: 84, pass: true, weak: 'truck', stars: [2, 3, 3, 1, 2, 3] } },
    ];
    q.priority = 'people';
    v.quests.stage01 = q;
    v.hints['s1.plan'] = 2;
    s.v5 = v;
    const lines = questLines(s, 'stage01').join('\n');
    expect(lines).toContain('はじめの仮説：畑でつくる量が少ない → 調べたあと：原因はいくつもある');
    expect(lines).toContain('1回目：予想 70 → 結果 62');
    expect(lines).toContain('2回目：予想 80 → 結果 84');
    expect(lines).toContain('変えた：いちばん弱いところを強くした（予想とちがったから）');
    expect(lines).toContain('いちばん大切にしたこと：住民への影響');
    expect(lines).toContain('ヒント');
  });
});

describe('v5 region links and post-clear problems (§6)', () => {
  it('cards open only after the cause region is cleared', () => {
    const s = base();
    expect(linksOpen(s)).toEqual([]);
    s.stages.stage01 = 'cleared';
    expect(linksOpen(s).map((l) => l.id)).toEqual(['rl_food_work']);
    s.stages.stage02 = 'cleared'; s.stages.stage03 = 'cleared';
    expect(linksOpen(s).length).toBe(REGION_LINKS.length);
  });

  it('every post-clear problem uses a scenario the region model knows', () => {
    for (const p of AFTER_PROBLEMS) {
      if (p.stage === 'stage01') expect(p.scenario).toBe('future');
      if (p.stage === 'stage02') expect(Object.keys(S2_SCENARIO)).toContain(p.scenario);
      if (p.stage === 'stage03') expect(Object.keys(WEATHER)).toContain(p.scenario);
    }
  });

  it('stage-1 future year: doing nothing fails, a careful plan can reach the goal', () => {
    expect(s1Simulate([], S1_FUTURE).eaten).toBeLessThan(S1_FUTURE_GOAL);
    expect(s1Simulate(['w_pump', 'm_aqua', 'f_expand', 'm_seed', 'm_friz', 'm_logi'], S1_FUTURE).eaten).toBeGreaterThanOrEqual(S1_FUTURE_GOAL);
  });
});
