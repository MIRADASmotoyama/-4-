// v4.1 F: adventure diary cards (child) and the per-region report (parent/teacher) from the save only.
import { describe, expect, it } from 'vitest';
import { newSave } from '../../src/core/save';
import { diaryCards, reportRegions } from '../../src/content/diary';
import { logAnswer, v4 } from '../../src/core/v4';
import { writeSlots, RUBRIC_NOTE } from '../../src/ui/screens/LearningScreen';

describe('v4.1 adventure diary', () => {
  it('a region card has learned / found / next goal, and the next goal follows the region state', () => {
    const s = newSave();
    s.stages.stage01 = 'open';
    v4(s).regions.stage01 = 'exploring';
    let c = diaryCards(s).find((x) => x.stage === 'stage01')!;
    expect(c.next).toContain('問題');
    s.flags['s1.board'] = true;
    c = diaryCards(s).find((x) => x.stage === 'stage01')!;
    expect(c.learned.join()).toContain('食料が必要な人に届かない');
    expect(c.next).toContain('作戦の鍵');
    v4(s).regions.stage01 = 'planApproved';
    v4(s).approved.stage01 = { stage: 'stage01', team: ['aqua', 'agri'], techs: [], plan: {}, score: { 届いた量: 100, 費用: 90 }, usedActions: [], at: 1 };
    c = diaryCards(s).find((x) => x.stage === 'stage01')!;
    expect(c.learned.join()).toContain('届いた量 100');
    expect(c.next).toContain('ボス');
    expect(diaryCards(s).some((x) => x.stage === 'stage03')).toBe(false); // locked regions are not shown
  });
});

describe('v4.1 report by region', () => {
  it('keeps 未回答 and 未評価 apart, shows the written text as is, and the teacher note', () => {
    const s = newSave();
    s.stages.stage01 = 'cleared';
    const slots = writeSlots(s.stages);
    logAnswer(s, { eventId: 'board:stage01.problem', stage: 'stage01', kind: 'board', prompt: 'この町の問題は？', answer: 'A' });
    logAnswer(s, { eventId: 'board:stage01.problem', stage: 'stage01', kind: 'board', prompt: 'この町の問題は？', answer: 'B' });
    v4(s).log['write:stage01.impact'] = { eventId: 'write:stage01.impact', stage: 'stage01', kind: 'write', prompt: 'p', firstAnswer: '', latestAnswer: '', attempts: 1, hintsUsed: 0, writtenText: '農家がたすかる', createdAt: 1, updatedAt: 1 };
    const r = reportRegions(s, ['a', 'b', 'c', 'd'], slots).find((x) => x.stage === 'stage01')!;
    expect(r.inquiry.join()).toContain('2回目で決定');
    const impact = r.writes.find((w) => w.text === '農家がたすかる')!;
    expect(impact.status).toBe('未評価');
    expect(impact.teacher).toBe('未評価');
    expect(r.writes.some((w) => w.status === '未回答' && w.teacher === '—')).toBe(true);
    v4(s).log['write:stage01.impact'].teacherScore = [2, 1, 1, 0];
    v4(s).log['write:stage01.impact'].teacherComment = 'よく考えた';
    const r2 = reportRegions(s, ['a', 'b', 'c', 'd'], slots).find((x) => x.stage === 'stage01')!;
    expect(r2.writes.find((w) => w.text === '農家がたすかる')!.teacher).toBe('a 2／b 1／c 1／d 0　所見：よく考えた');
  });
  it('the rubric note explains 0–2 vs the original 0–3', () => {
    expect(RUBRIC_NOTE).toContain('0〜2');
    expect(RUBRIC_NOTE).toContain('0〜3');
  });
});
