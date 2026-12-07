// 2026-12-07 v4 save block: migration of older saves, one-time rewards, learning-log status, region state machine,
// Mira-Link id aliases and real-company gating.
import { describe, expect, it } from 'vitest';
import { newSave, sanitize } from '../../src/core/save';
import { advanceRegion, approvePlan, awardXp, invalidateKey, logAnswer, logWrite, regionState, v4, writeStatus, hasKey, once, playerLevel } from '../../src/core/v4';
import { COMPANY_CARDS, companyUnlocked } from '../../src/content/pack';
import { SEED, seedOnce, applyStageUpdate } from '../../src/core/rules/invest';

function oldSave(extra: Record<string, unknown> = {}) {
  const s = JSON.parse(JSON.stringify(newSave())) as Record<string, unknown>;
  delete s.v4;
  return { ...s, ...extra };
}

describe('v4 migration from a 12/06 save', () => {
  it('cleared stage01 stays cleared, gets the seed once, no back-paid level rewards', () => {
    const raw = oldSave({
      partner: 'logi', monsters: { logi: { id: 'logi', level: 5, exp: 0, form: 1, obtainedAt: 1 }, aqua: { id: 'aqua', level: 4, exp: 0, form: 2, obtainedAt: 1 } },
      stages: { prologue: 'cleared', stage01: 'cleared', stage02: 'open', stage03: 'locked' }, clues: ['w_1'], mira: 100,
    });
    const s = sanitize(raw)!;
    expect(regionState(s, 'stage01')).toBe('cleared');
    expect(regionState(s, 'stage02')).toBe('exploring');
    expect(regionState(s, 'stage03')).toBe('locked');
    expect(s.monsters.aqua!.form).toBe(2);
    expect(s.mira).toBe(100);
    expect(s.v4!.invest.cash).toBe(SEED);
    expect(seedOnce(s)).toBe(false);
    // the stage01/02 restore update is not re-applied on a migrated cleared stage
    expect(applyStageUpdate(s, 'stage01')).toBeNull();
  });
  it('a sanitized v4 block round-trips unchanged', () => {
    const s = newSave();
    awardXp(s, 'firstClue', 'clue:a');
    logWrite(s, { eventId: 'write:x', stage: 'stage01', prompt: 'p', text: 'hello' });
    const again = sanitize(JSON.parse(JSON.stringify(s)))!;
    expect(again.v4!.xp).toBe(s.v4!.xp);
    expect(again.v4!.log['write:x'].writtenText).toBe('hello');
  });
  it('old Mira-Link ids are mapped to the canonical ids', () => {
    const s = sanitize(oldSave({ techs: ['logi-friz', 'seed-agri', 'agri-aqua', 'friz-logi'] }))!;
    expect(s.techs.sort()).toEqual(['agri-aqua', 'agri-seed', 'friz-logi']);
  });
});

describe('one-time rewards and XP', () => {
  it('the same event id gives XP once', () => {
    const s = newSave();
    awardXp(s, 'firstRecruit', 'recruit:aqua');
    const xp = s.v4!.xp;
    expect(awardXp(s, 'firstRecruit', 'recruit:aqua')).toEqual([]);
    expect(s.v4!.xp).toBe(xp);
    expect(once(s, 'a')).toBe(true);
    expect(once(s, 'a')).toBe(false);
  });
  it('player level is monotonic in XP', () => {
    let prev = 0;
    for (let x = 0; x < 1200; x += 20) { const l = playerLevel(x); expect(l).toBeGreaterThanOrEqual(prev); prev = l; }
  });
});

describe('learning log', () => {
  it('keeps the first answer, counts attempts, and separates 未回答/未評価/評価済み', () => {
    const s = newSave();
    logAnswer(s, { eventId: 'q1', stage: 'stage01', kind: 'quiz', prompt: 'p', answer: 'A' });
    logAnswer(s, { eventId: 'q1', stage: 'stage01', kind: 'quiz', prompt: 'p', answer: 'B', hint: true });
    const e = s.v4!.log.q1;
    expect(e.firstAnswer).toBe('A');
    expect(e.latestAnswer).toBe('B');
    expect(e.attempts).toBe(2);
    expect(e.hintsUsed).toBe(1);
    expect(writeStatus(undefined)).toBe('未回答');
    logWrite(s, { eventId: 'w', stage: 'stage01', prompt: 'p', text: '   ' });
    expect(writeStatus(s.v4!.log.w)).toBe('未回答');
    logWrite(s, { eventId: 'w', stage: 'stage01', prompt: 'p', text: '水が大事' });
    expect(writeStatus(s.v4!.log.w)).toBe('未評価');
    s.v4!.log.w.teacherScore = [1, 2, 1, 0];
    expect(writeStatus(s.v4!.log.w)).toBe('評価済み');
  });
});

describe('region state machine', () => {
  it('moves forward only; approval gives the key; editing invalidates it', () => {
    const s = newSave();
    s.monsters.aqua = { id: 'aqua', level: 3, exp: 0, form: 1, obtainedAt: 1 };
    expect(advanceRegion(s, 'stage01', 'arrived')).toBe(true);
    expect(advanceRegion(s, 'stage01', 'locked')).toBe(false);
    advanceRegion(s, 'stage01', 'exploring');
    approvePlan(s, { stage: 'stage01', team: ['aqua'], techs: [], plan: {}, score: {}, usedActions: [] });
    expect(hasKey(s, 'stage01')).toBe(true);
    expect(v4(s).achievements.aqua).toContain('plan:stage01');
    expect(invalidateKey(s, 'stage01')).toBe(true);
    expect(hasKey(s, 'stage01')).toBe(false);
    expect(regionState(s, 'stage01')).toBe('exploring');
  });
});

describe('real-company cards', () => {
  it('stay hidden until the region is cleared; extra conditions need a tech or an evolved form', () => {
    const s = newSave();
    for (const c of COMPANY_CARDS) expect(companyUnlocked(s as never, c)).toBe(false);
    s.stages.stage02 = 'cleared';
    const kurita = COMPANY_CARDS.find((c) => c.extraUnlock === 'aqua:form2')!;
    const plain = COMPANY_CARDS.find((c) => c.stage === 'stage02' && !c.extraUnlock)!;
    expect(companyUnlocked(s as never, plain)).toBe(true);
    expect(companyUnlocked(s as never, kurita)).toBe(false);
    s.monsters.aqua = { id: 'aqua', level: 10, exp: 0, form: 2, obtainedAt: 1 };
    expect(companyUnlocked(s as never, kurita)).toBe(true);
  });
  it('every card has an official source URL and a check date', () => {
    for (const c of COMPANY_CARDS) { expect(c.sourceUrl).toMatch(/^https:\/\//); expect(c.sourceChecked).toMatch(/^\d{4}-\d{2}-\d{2}$/); }
  });
});
