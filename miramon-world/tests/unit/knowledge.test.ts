// Industry knowledge (12 fields × 4 levels) and the evolution challenge.
import { describe, expect, it } from 'vitest';
import { CURRICULUM, FIELD_MAP, evolutionQuiz, knowledgeLevel, newKnowledge, reachedKnowledge } from '../../src/core/rules/knowledge';
import { MONSTERS } from '../../src/content/monsters';
import { newSave, sanitize } from '../../src/core/save';
import { addMonster } from '../../src/core/engine';

describe('curriculum data', () => {
  it('covers all 12 monsters with 4 levels and two valid evolution questions', () => {
    expect(CURRICULUM.length).toBe(12);
    for (const m of MONSTERS) {
      const f = FIELD_MAP[m.id];
      expect(f, m.id).toBeTruthy();
      expect(f.levels.length).toBe(4);
      for (const q of [f.quiz2, f.quiz3]) {
        expect(q.choices.length).toBeGreaterThanOrEqual(2);
        expect(q.answer).toBeGreaterThanOrEqual(0);
        expect(q.answer).toBeLessThan(q.choices.length);
      }
    }
  });
  it('never names a company during the adventure', () => {
    const text = JSON.stringify(CURRICULUM);
    expect(text).not.toMatch(/株式会社|有限会社|Inc\.|Corp/);
  });
});

describe('knowledge levels come from play, not grinding', () => {
  it('meet → work → 2nd form → 3rd form', () => {
    const s = newSave();
    expect(knowledgeLevel(s, 'agri')).toBe(0);
    addMonster(s, 'agri');
    expect(knowledgeLevel(s, 'agri')).toBe(1);
    s.stageBest.stage01 = { success: true, team: ['agri'], score: {}, at: 1 };
    expect(knowledgeLevel(s, 'agri')).toBe(2);
    s.monsters.agri!.form = 2;
    expect(knowledgeLevel(s, 'agri')).toBe(3);
    s.monsters.agri!.form = 3;
    expect(knowledgeLevel(s, 'agri')).toBe(4);
    expect(reachedKnowledge(s)).toEqual(['agri:1', 'agri:2', 'agri:3', 'agri:4']);
  });
  it('each discovery is announced only once', () => {
    const s = newSave();
    addMonster(s, 'logi');
    expect(newKnowledge(s)).toEqual(['logi:1']);
    s.knowledge.push('logi:1');
    expect(newKnowledge(s)).toEqual([]);
  });
  it('older saves start with what they already reached (no flood of toasts)', () => {
    const s = newSave();
    addMonster(s, 'tech');
    const raw = JSON.parse(JSON.stringify(s));
    delete raw.knowledge;
    const out = sanitize(raw)!;
    expect(out.knowledge).toEqual(['tech:1']);
    expect(newKnowledge(out)).toEqual([]);
  });
  it('evolution questions exist for both forms', () => {
    expect(evolutionQuiz('agri', 2)?.q).toBeTruthy();
    expect(evolutionQuiz('coin', 3)?.q).toBeTruthy();
  });
});
