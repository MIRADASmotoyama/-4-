// v7: bond (親密度) rewards — once per event id, never decreasing, capped at 100, owned monsters only; save migration.
import { describe, expect, it } from 'vitest';
import { newSave, sanitize } from '../../src/core/save';
import { bondOf, carpetOf, rankOf, recordGame, recordQuiz, recordReflection, sanitizeBond } from '../../src/core/v7/bond';
import type { SaveData } from '../../src/core/types';

function withTech(): SaveData {
  const s = newSave();
  s.monsters.tech = { id: 'tech', level: 1, exp: 0, form: 1, obtainedAt: 1 } as SaveData['monsters']['tech'];
  s.partner = 'tech';
  return s;
}

describe('v7 bond rewards', () => {
  it('first attempt +2/+5, first success +3/+15, reflection +1/+3 — each once', () => {
    const s = withTech();
    const exp0 = s.monsters.tech!.exp;
    const a = recordGame(s, 'tech', 'tech-01-1', { complete: true, success: false });
    expect([a.bond, a.exp]).toEqual([2, 5]);
    const b = recordGame(s, 'tech', 'tech-01-1', { complete: true, success: true });
    expect([b.bond, b.exp]).toEqual([3, 15]);
    const c = recordGame(s, 'tech', 'tech-01-1', { complete: true, success: true });
    expect([c.bond, c.exp]).toEqual([0, 0]);
    expect(recordReflection(s, 'tech', 'tech-01-1', 'つぎは記録をくらべる').bond).toBe(1);
    expect(recordReflection(s, 'tech', 'tech-01-1', 'もう一回').bond).toBe(0);
    expect(bondOf(s, 'tech')).toBe(6);
    expect(s.bond!.cases['tech-01-1'].tries).toBe(3);
    expect(s.monsters.tech!.exp - exp0 >= 0 || s.monsters.tech!.level > 1).toBe(true);
  });
  it('an empty / incomplete submit pays nothing', () => {
    const s = withTech();
    expect(recordGame(s, 'tech', 'tech-01-1', { complete: false, success: false }).bond).toBe(0);
    expect(recordReflection(s, 'tech', 'tech-01-1', 'x').bond).toBe(0);
    expect(bondOf(s, 'tech')).toBe(0);
  });
  it('not owned or borrowed monsters cannot be trained', () => {
    const s = withTech();
    expect(recordGame(s, 'agri', 'agri-01-1', { complete: true, success: true }).bond).toBe(0);
    s.monsters.agri = { id: 'agri', level: 1, exp: 0, form: 1, obtainedAt: 1, borrowed: true } as SaveData['monsters']['agri'];
    expect(recordQuiz(s, 'agri', 'agri-q01', true).bond).toBe(0);
    expect(bondOf(s, 'agri')).toBe(0);
  });
  it('quiz: first answer 0/+1, first correct +1/+3, wrong answers never take anything away', () => {
    const s = withTech();
    expect([recordQuiz(s, 'tech', 'tech-q01', false).bond, s.bond!.quiz['tech-q01'].correct]).toEqual([0, false]);
    const r = recordQuiz(s, 'tech', 'tech-q01', true);
    expect([r.bond, r.exp]).toEqual([1, 3]);
    recordQuiz(s, 'tech', 'tech-q01', false);
    expect(bondOf(s, 'tech')).toBe(1);
    expect(s.bond!.quiz['tech-q01']).toMatchObject({ answered: true, correct: true, tries: 3 });
  });
  it('bond is capped at 100 and ranks follow the table', () => {
    const s = withTech();
    for (let i = 0; i < 40; i++) recordGame(s, 'tech', `x-${i}`, { complete: true, success: true });
    expect(bondOf(s, 'tech')).toBe(100);
    expect([0, 19, 20, 40, 60, 80, 100].map((b) => rankOf(b).name)).toEqual(['なかま', 'なかま', '息ぴったり', '頼れる相棒', '名コンビ', '大切な相棒', '大切な相棒']);
  });
  it('carpet shows owned, not borrowed, up to 3 (companion first)', () => {
    const s = withTech();
    s.monsters.agri = { id: 'agri', level: 1, exp: 0, form: 1, obtainedAt: 2, borrowed: true } as SaveData['monsters']['agri'];
    s.monsters.ener = { id: 'ener', level: 1, exp: 0, form: 1, obtainedAt: 3 } as SaveData['monsters']['ener'];
    expect(carpetOf(s)).toEqual(['tech', 'ener']);
  });
});

describe('v7 save migration', () => {
  it('an old save (no bond) loads unchanged and starts at bond 0', () => {
    const s = withTech();
    const back = sanitize(JSON.parse(JSON.stringify(s)))!;
    expect(back.bond).toBeUndefined();
    expect(back.monsters.tech!.level).toBe(1);
    expect(bondOf(back, 'tech')).toBe(0);
  });
  it('bond data survives save → load, and broken values are repaired', () => {
    const s = withTech();
    recordGame(s, 'tech', 'tech-01-1', { complete: true, success: true });
    const back = sanitize(JSON.parse(JSON.stringify(s)))!;
    expect(bondOf(back, 'tech')).toBe(5);
    expect(back.bond!.ledger).toContain('g:tech-01-1:success');
    // reload then play again: no double reward
    expect(recordGame(back, 'tech', 'tech-01-1', { complete: true, success: true }).bond).toBe(0);
    const bad = sanitizeBond({ bond: { tech: 999, agri: -5, evil: 3 }, ledger: ['a', 'a', 5], carpet: ['tech', 'zzz', 'agri', 'ener', 'logi'], cases: { k: 'x' } });
    expect(bad!.bond).toEqual({ tech: 100 });
    expect(bad!.ledger).toEqual(['a']);
    expect(bad!.carpet).toEqual(['tech', 'agri', 'ener']);
    expect(bad!.cases).toEqual({});
    expect(sanitizeBond('nope')).toBeUndefined();
  });
});
