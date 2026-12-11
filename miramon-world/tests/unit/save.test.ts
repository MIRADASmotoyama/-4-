import { practiceBuy, practiceNextDay, recordExperience } from '../../src/core/v6/finance6';
import { describe, it, expect } from 'vitest';
import { MemoryStorage, loadSave, writeSave, newSave, sanitize, SAVE_KEY, BACKUP_KEY, deleteSave, hasSave } from '../../src/core/save';
import { evolutionChecks, evolve, miraLink } from '../../src/core/rules/progression';
import { addAchievement } from '../../src/core/v4';
import { addMonster } from '../../src/core/engine';

describe('save system', () => {
  it('round-trips a save', () => {
    const st = new MemoryStorage();
    const s = newSave();
    s.player.name = 'テスト';
    s.mira = 345;
    s.techs.push('agri-aqua');
    writeSave(s, st);
    const r = loadSave(st);
    expect(r.status).toBe('ok');
    if (r.status === 'ok') {
      expect(r.save.player.name).toBe('テスト');
      expect(r.save.mira).toBe(345);
      expect(r.save.techs).toContain('agri-aqua');
    }
  });
  it('recovers from backup when main save is corrupt', () => {
    const st = new MemoryStorage();
    const s = newSave();
    s.mira = 111;
    writeSave(s, st);
    s.mira = 222;
    writeSave(s, st); // backup now holds 111
    st.setItem(SAVE_KEY, '{broken json');
    const r = loadSave(st);
    expect(r.status).toBe('recovered');
    if (r.status === 'recovered') expect(r.save.mira).toBe(111);
  });
  it('reports corrupt when nothing is readable', () => {
    const st = new MemoryStorage();
    st.setItem(SAVE_KEY, 'xx');
    st.setItem(BACKUP_KEY, 'yy');
    expect(loadSave(st).status).toBe('corrupt');
  });
  it('sanitizes invalid fields instead of crashing', () => {
    const s = sanitize({ version: 1, player: { name: '<script>とても長い名前ですよ', gender: 'x' }, monsters: { tech: { level: 999, form: 9 }, bogus: {} }, mira: -50, items: { ration: -3, snack: 2 } });
    expect(s).not.toBeNull();
    expect(s!.player.gender).toBe('boy');
    expect(s!.player.name.length).toBeLessThanOrEqual(8);
    expect(s!.monsters.tech!.level).toBe(99);
    expect(s!.monsters.tech!.form).toBe(1);
    expect((s!.monsters as Record<string, unknown>).bogus).toBeUndefined();
    expect(s!.mira).toBe(0);
    expect(s!.items.ration).toBeUndefined();
    expect(s!.items.snack).toBe(2);
  });
  it('rejects unknown versions', () => {
    expect(sanitize({ version: 99, player: {} })).toBeNull();
  });
  it('delete clears both slots', () => {
    const st = new MemoryStorage();
    writeSave(newSave(), st);
    writeSave(newSave(), st);
    expect(hasSave(st)).toBe(true);
    deleteSave(st);
    expect(hasSave(st)).toBe(false);
  });
});

describe('evolution & mira-link', () => {
  it('evolution requires level + unique specialty achievements (no jobs, items or flags); forms follow the pack', () => {
    const s = newSave();
    addMonster(s, 'tech');
    expect(evolutionChecks(s, 'tech').ok).toBe(false);
    s.monsters.tech!.level = 5;
    expect(evolutionChecks(s, 'tech').ok).toBe(false); // 0 achievements
    addAchievement(s, 'tech', 'join');
    addAchievement(s, 'tech', 'join'); // same event twice counts once
    expect(evolutionChecks(s, 'tech').ok).toBe(false);
    addAchievement(s, 'tech', 'mg:repair');
    expect(evolutionChecks(s, 'tech').quizGroup).toBe('tech.evo2');
    // v6: + investing experience in the Miramon's own business (practice account counts; no profit needed)
    expect(evolve(s, 'tech')).toBe(false);
    expect(practiceBuy(s, 'smart', 1000)).toBeNull();
    practiceNextDay(s); practiceNextDay(s); practiceNextDay(s); practiceNextDay(s); // a loss does not remove the experience
    expect(evolve(s, 'tech')).toBe(true);
    expect(s.monsters.tech!.form).toBe(2);
    s.monsters.tech!.level = 9;
    expect(evolutionChecks(s, 'tech').ok).toBe(false); // form 3 needs 3 events
    addAchievement(s, 'tech', 'plan:stage01');
    expect(evolve(s, 'tech')).toBe(true);
    expect(s.monsters.tech!.form).toBe(3);
    expect(evolutionChecks(s, 'tech').next).toBeNull();
    // monsters without more official art stay at their form (future slot)
    addMonster(s, 'dro'); s.monsters.dro!.level = 10;
    expect(evolutionChecks(s, 'dro').next).toBeNull();
  });
  it('mira-link discovers a recipe once, keeps monsters, gives hints otherwise', () => {
    const s = newSave();
    addMonster(s, 'agri');
    addMonster(s, 'aqua');
    recordExperience(s, 'farm'); recordExperience(s, 'water'); // v6: both business domains
    addMonster(s, 'coin');
    expect(miraLink(s, 'agri', 'aqua')).toEqual({ kind: 'new', techId: 'agri-aqua' });
    expect(miraLink(s, 'aqua', 'agri')).toEqual({ kind: 'known', techId: 'agri-aqua' });
    expect(Object.keys(s.monsters)).toEqual(['agri', 'aqua', 'coin']);
    expect(miraLink(s, 'agri', 'coin').kind).toBe('none');
    expect(miraLink(s, 'agri', 'agri').kind).toBe('invalid');
    expect(s.techs).toEqual(['agri-aqua']);
  });
  it('borrowed monsters cannot evolve or link', () => {
    const s = newSave();
    addMonster(s, 'tech', true);
    addMonster(s, 'link');
    expect(evolutionChecks(s, 'tech').next).toBeNull();
    expect(miraLink(s, 'tech', 'link').kind).toBe('invalid');
  });
});
