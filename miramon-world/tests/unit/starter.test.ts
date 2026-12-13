// 2026-12-04 redesign: one starter, need-driven recruitment, every starter can clear stages 1-3.
import { describe, expect, it } from 'vitest';
import { RECRUITS, STARTERS, obtainableBy, minimalStage1, stage1Plans, stage2Solvable, stage3Solvable, negate, recruitNeed } from '../../src/core/rules/recruit';
import { simulate, growthBonus, failStory, strategyOf, STRATEGY_LABEL, partChecks, weakSlot } from '../../src/core/rules/stage01';
import { PROLOGUE_APPROACH } from '../../src/ui/minigames/DeliveryFix';
import { CLUE_MAP } from '../../src/content/clues';
import { QUIZZES, BATTLES } from '../../src/content/recruitEvents';
import { MAPS } from '../../src/content/maps';
import { newSave } from '../../src/core/save';
import { addMonster } from '../../src/core/engine';
import type { Condition } from '../../src/core/types';

describe('starter: only one partner', () => {
  it('a new save owns no monster, and choosing a starter gives exactly one', () => {
    const s = newSave();
    expect(Object.keys(s.monsters)).toHaveLength(0);
    addMonster(s, 'agri');
    expect(Object.keys(s.monsters)).toEqual(['agri']);
  });
  it('every starter has its own way to clear the prologue (no borrowing)', () => {
    for (const st of STARTERS) expect(PROLOGUE_APPROACH[st], st).toBeTruthy();
    expect(new Set(Object.values(PROLOGUE_APPROACH).map((a) => a.label)).size).toBe(STARTERS.length);
  });
});

describe('recruitment plan', () => {
  it('uses all four ways of joining (story / minigame / quiz / battle)', () => {
    expect(new Set(RECRUITS.map((r) => r.method))).toEqual(new Set(['story', 'minigame', 'quiz', 'battle']));
    for (const r of RECRUITS) if (r.method === 'quiz') expect(QUIZZES[r.game], r.id).toBeTruthy();
    for (const r of RECRUITS) if (r.method === 'battle') expect(BATTLES[r.game], r.id).toBeTruthy();
  });
  it('encounters appear after the player notices the problem (clue ids exist)', () => {
    const clues = (c: Condition): string[] => ('clue' in c ? [c.clue] : 'any' in c ? c.any.flatMap(clues) : 'all' in c ? c.all.flatMap(clues) : []);
    for (const r of RECRUITS) for (const id of clues(r.need)) expect(CLUE_MAP[id], `${r.id}:${id}`).toBeTruthy();
    expect(negate(recruitNeed('aqua'))).toEqual({ all: [{ clue: 'k_water', not: true }, { clue: 'e_water60', not: true }] });
  });
  it('no other starter can be met in town before stage 1 is cleared', () => {
    const town = MAPS.town.interact.filter((o) => o.kind === 'monster' && ['tech', 'agri', 'logi', 'ener'].includes(String(o.monster)));
    for (const o of town) expect(JSON.stringify(o.when), String(o.id)).toContain('"stage":"stage01"');
  });
});

describe('every starter can clear the stages with the monsters it can meet', () => {
  for (const st of STARTERS) {
    it(`${st}: stage 1 needs 1-2 new friends, and several different plans work`, () => {
      expect(stage1Plans([st])).toHaveLength(0); // the partner alone is not enough → recruiting matters
      const m = minimalStage1(st);
      expect(m.extra).toBeGreaterThanOrEqual(1);
      expect(m.extra).toBeLessThanOrEqual(2);
      expect(m.strategies).toBeGreaterThanOrEqual(3);
      expect(stage2Solvable(obtainableBy('stage02', st))).toBe(true);
      expect(stage3Solvable(obtainableBy('stage03', st))).toBe(true);
    });
  }
  it('different strategies (not just swapped monsters) succeed in stage 1', () => {
    const all = stage1Plans(obtainableBy('stage01', 'agri'));
    const kinds = new Set(all.map((t) => strategyOf(t, [], simulate(t))));
    expect(kinds.size).toBeGreaterThanOrEqual(3);
    for (const k of kinds) expect(STRATEGY_LABEL[k]).toBeTruthy();
  });
});

describe('levels and residents’ help', () => {
  it('levels raise the monster’s own work (data-driven), residents get no bonus', () => {
    expect(growthBonus('boost', 'agri', { agri: { level: 5, form: 1 } })).toBe(8);
    expect(growthBonus('capacity', 'logi', { logi: { level: 3, form: 2 } })).toBe(9);
    expect(growthBonus('boost', 'local_farm', { local_farm: { level: 9, form: 3 } })).toBe(0);
    const base = simulate({ water: 'aqua', farm: 'agri', storage: 'local_storage', delivery: 'local_delivery' });
    const lv = simulate({ water: 'aqua', farm: 'agri', storage: 'local_storage', delivery: 'local_delivery' }, [], { agri: { level: 6, form: 1 } });
    expect(lv.production).toBeGreaterThan(base.production);
  });
  it('one very strong monster cannot solve everything alone', () => {
    for (const id of ['agri', 'tech', 'seed', 'dro']) {
      const r = simulate({ water: 'local_water', farm: id, storage: 'local_storage', delivery: 'local_delivery' }, [], { [id]: { level: 10, form: 3 } });
      expect(r.success, id).toBe(false);
    }
  });
  it('a failed plan says where the food got stuck', () => {
    expect(failStory(simulate({ water: 'aqua', farm: 'agri', storage: 'friz' }))).toContain('配送');
    expect(failStory(simulate({ water: 'local_water', farm: 'agri', storage: 'local_storage', delivery: 'logi' }))).toContain('傷ん');
  });
});

describe('strategy board: which part of the flow is short', () => {
  it('an empty plan marks every part as short, water first', () => {
    const r = simulate({});
    expect(partChecks(r).every((c) => !c.ok)).toBe(true);
    expect(weakSlot(r)).toBe('water');
  });
  it('a working plan has no weak part; a plan missing delivery points at delivery', () => {
    expect(weakSlot(simulate({ water: 'aqua', farm: 'agri', storage: 'friz', delivery: 'logi' }))).toBeNull();
    expect(weakSlot(simulate({ water: 'aqua', farm: 'agri', storage: 'friz' }))).toBe('delivery');
  });
});
