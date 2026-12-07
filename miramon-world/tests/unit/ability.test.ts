import { describe, it, expect } from 'vitest';
import { EVO_JOBS, evoUnlocked, evoJobFor } from '../../src/core/rules/evojobs';
import { monsterProfile } from '../../src/core/rules/profile';
import { simulate, optionsFor } from '../../src/core/rules/stage01';
import { simulate02 } from '../../src/core/rules/stage02';
import { simulate03 } from '../../src/core/rules/stage03';
import { FORM_ART } from '../../src/content/monsters';
import { STARTERS } from '../../src/core/rules/recruit';

describe('evolution unlocks a new job (not only bigger numbers)', () => {
  it('every evolution job belongs to a monster whose evolved art exists, and is locked until it evolves', () => {
    for (const j of EVO_JOBS) {
      expect(FORM_ART[j.monster as keyof typeof FORM_ART]).toContain(j.form);
      expect(evoUnlocked(j, { [j.monster]: { level: 9, form: 1 } })).toBe(false);
      expect(evoUnlocked(j, { [j.monster]: { level: 5, form: 2 } })).toBe(true);
      expect(j.knowledge.length).toBeGreaterThan(5);
    }
  });
  it('evolved jobs really work in the simulations', () => {
    expect(simulate({ water: 'aqua', farm: 'agri', storage: 'logi', delivery: 'local_delivery' }).retention).toBe(0.85);
    expect(simulate({ water: 'agri', farm: 'seed' }).waterCapacity).toBe(88);
    expect(simulate02({ purifier: 'aqua', pipe: 'tech', route: 'B' }).success).toBe(true);
    expect(simulate02({ purifier: 'cure', pipe: 'logi', monitor: 'aqua', route: 'B' }).leak).toBeCloseTo(0.04);
    expect(simulate03({ gen1: 'aqua', gen2: 'gear', storage: 'ener' }).cap).toBe(40);
    expect(simulate03({ gen1: 'ener', gen2: 'gear', storage: 'tech', saving: 'friz' }).demand.evening).toBe(120);
  });
  it('the base (no-evolution) option lists are unchanged, so balance without evolving stays the same', () => {
    expect(optionsFor('storage').map((o) => o.id)).toEqual(['friz', 'local_storage']);
    expect(optionsFor('storage', true).map((o) => o.id)).toEqual(['friz', 'local_storage', 'logi', 'seed']);
    expect(evoJobFor('stage02', 'pipe', 'tech')?.name).toBe('自動バルブ');
  });
});

describe('monster profile (what it can do)', () => {
  it('each starter has jobs, level effects and partners', () => {
    for (const id of STARTERS) {
      const p = monsterProfile(id);
      expect(p.jobs.length).toBeGreaterThan(0);
      expect(p.jobs.every((j) => j.level.length > 0)).toBe(true);
      expect(p.combos.length).toBeGreaterThan(0);
      expect(p.evo.length).toBe(1);
    }
  });
  it('aqua works in all three stages and its combination text matches the stage 1 card', () => {
    const p = monsterProfile('aqua');
    expect(new Set(p.jobs.map((j) => j.stage))).toEqual(new Set(['stage01', 'stage02', 'stage03']));
    expect(p.combos.find((c) => c.name === '灌漑')!.effect).toContain('水 +20');
  });
});
