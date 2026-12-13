import { describe, it, expect } from 'vitest';
import stage01 from '../../src/data/stage01.json';
import { simulate, teamFromList, STAGE01_TECH } from '../../src/core/rules/stage01';
import { simulate02 } from '../../src/core/rules/stage02';
import { simulate03 } from '../../src/core/rules/stage03';
import { parsePuzzle, solved, CIRCUIT_PUZZLE, PIPE_PUZZLE } from '../../src/core/rules/grid';
import { iceStep, ICE_MAP } from '../../src/core/rules/minirules';

describe('stage01 simulation (data/stage01.json testCases)', () => {
  for (const tc of stage01.testCases) {
    it(`team [${tc.team.join(',')}] → delivered ${tc.delivered}, env ${tc.environment}, success ${tc.success}`, () => {
      const r = simulate(teamFromList(tc.team));
      expect(r.cost).toBe(tc.cost);
      expect(r.delivered).toBe(tc.delivered);
      expect(r.environment).toBe(tc.environment);
      expect(r.success).toBe(tc.success);
    });
  }
  it('has at least 2 distinct successful teams', () => {
    const ok = stage01.testCases.filter((t) => simulate(teamFromList(t.team)).success);
    expect(ok.length).toBeGreaterThanOrEqual(2);
  });
  it('drone team also succeeds (another route)', () => {
    expect(simulate(teamFromList(['aqua', 'dro', 'friz', 'logi'])).success).toBe(true);
  });
  it('rejects over-budget plans', () => {
    const r = simulate(teamFromList(['aqua', 'tech', 'friz', 'logi']), STAGE01_TECH.map((t) => t.id));
    expect(r.cost).toBeGreaterThan(stage01.budget);
    expect(r.overBudget).toBe(true);
    expect(r.success).toBe(false);
    expect(r.hints[0].key).toBe('budget');
  });
  it('tech card (refrigeration) enables a route without Frizmon', () => {
    const without = simulate(teamFromList(['aqua', 'agri', 'logi']));
    const withTech = simulate(teamFromList(['aqua', 'agri', 'logi']), ['ener-friz']);
    expect(without.success).toBe(false);
    expect(withTech.success).toBe(true);
  });
  it('gives the most binding constraint as first hint', () => {
    const r = simulate(teamFromList(['agri', 'friz', 'logi']));
    expect(r.hints[0].key).toBe('water');
    const r2 = simulate(teamFromList(['aqua', 'agri', 'logi']));
    expect(r2.hints.map((h) => h.key)).toContain('storage');
  });
  it('retry is pure: same input gives same result, no hidden state', () => {
    const a = simulate(teamFromList(['aqua', 'seed', 'friz', 'logi']));
    const b = simulate(teamFromList(['aqua', 'seed', 'friz', 'logi']));
    expect(a).toEqual(b);
  });
});

describe('stage02 water model', () => {
  it('two different successful plans', () => {
    expect(simulate02({ purifier: 'aqua', pipe: 'gear', route: 'B' }).success).toBe(true);
    expect(simulate02({ purifier: 'cure', pipe: 'logi', route: 'B' }).success).toBe(true);
  });
  it('no purifier → fails (river water unsafe)', () => {
    const r = simulate02({ route: 'B' });
    expect(r.success).toBe(false);
    expect(r.delivered).toBeLessThan(90);
  });
  it('forest shortcut fails environment target', () => {
    expect(simulate02({ purifier: 'cure', pipe: 'logi', route: 'A' }).environment).toBeLessThan(80);
  });
});

describe('stage03 energy model', () => {
  it('two different successful plans', () => {
    expect(simulate03({ gen1: 'ener', gen2: 'gear', storage: 'tech' }).success).toBe(true);
    expect(simulate03({ gen1: 'aqua', gen2: 'ener', storage: 'link', saving: 'tech' }).success).toBe(true);
  });
  it('solar only fails at evening/night', () => {
    const r = simulate03({ gen1: 'ener' });
    expect(r.success).toBe(false);
    expect(r.covered).toEqual([true, false, false]);
  });
  it('duplicate monster placement is rejected', () => {
    expect(simulate03({ gen1: 'tech', storage: 'tech' } as never).duplicate).toBe(true);
  });
});

describe('mini-game logic', () => {
  it('circuit & pipe puzzles: solution solves, scramble does not', () => {
    for (const p of [CIRCUIT_PUZZLE, PIPE_PUZZLE]) {
      const zero = p.scramble.map((r) => r.map(() => 0));
      expect(solved(parsePuzzle(p.rows, zero)).ok).toBe(true);
      expect(solved(parsePuzzle(p.rows, p.scramble)).ok).toBe(false);
    }
  });
  it('ice path: safe route reaches the altar; hot tile melts', () => {
    let st = { x: ICE_MAP.start[0], y: ICE_MAP.start[1], melt: 0, steps: 0, done: false, failed: false };
    const route: [number, number][] = [[1, 0], [1, 0], [0, 1], [0, 1], [1, 0], [1, 0], [0, -1], [0, -1], [1, 0], [1, 0], [0, 1], [0, 1], [0, 1], [0, 1]];
    for (const [dx, dy] of route) st = iceStep(st, dx, dy, true);
    expect(st.done).toBe(true);
    const hot = iceStep({ x: 0, y: 1, melt: 0, steps: 0, done: false, failed: false }, 1, 0, false);
    expect(hot.melt).toBeGreaterThan(40);
    const wall = iceStep({ x: 2, y: 0, melt: 0, steps: 0, done: false, failed: false }, 1, 0, false);
    expect(wall.x).toBe(2);
  });
});
