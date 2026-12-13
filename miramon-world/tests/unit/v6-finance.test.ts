// v6 investing: the required first experience, the practice account (free restart, no withdrawal),
// investment experience as a growth condition (a profit is never needed), Gold City opening and its rules.
import { describe, expect, it } from 'vitest';
import { newSave } from '../../src/core/save';
import { canReset, completeFirst, evoInvestCheck, firstInvestDone, linkInvestCheck, practiceBuy, practiceNextDay, practiceReset, practiceSell, practiceValue } from '../../src/core/v6/finance6';
import { v6r } from '../../src/core/v6/state';
import { syncOpen6 } from '../../src/core/v6/open6';
import { goldSplit, GOLD_START } from '../../src/core/v6/gold';
import { stepsFor } from '../../src/ui/screens/AfterClearScreen';

describe('v6 first investment with Dr. Mira', () => {
  it('is a required step after stage 1 (before the optional investing)', () => {
    const st = stepsFor('stage01', false);
    expect(st.indexOf('first6')).toBeGreaterThan(st.indexOf('tutorial'));
    expect(st.indexOf('first6')).toBeLessThan(st.indexOf('invest'));
  });
  it('buy → news → reflection is applied once and does not touch the adventure wallet', () => {
    const s = newSave();
    const mira = s.mira;
    expect(completeFirst(s, 'x')).toBe(false); // nothing bought yet
    expect(practiceBuy(s, 'farm', 1000)).toBeNull();
    expect(completeFirst(s, '応援する理由を先に考えるのが大事')).toBe(true);
    expect(firstInvestDone(s)).toBe(true);
    const f = v6r(s).practice.first!;
    expect(f.domain).toBe('farm');
    expect(f.before).toBe(1000);
    expect(f.after).not.toBe(1000); // the news moved the price
    expect(completeFirst(s, 'again')).toBe(false);
    expect(s.mira).toBe(mira);
  });
});

describe('v6 practice account', () => {
  it('buys only in 1,000 steps and only with the practice money', () => {
    const s = newSave();
    expect(practiceBuy(s, 'farm', 500)).not.toBeNull();
    expect(practiceBuy(s, 'nope', 1000)).not.toBeNull();
    expect(practiceBuy(s, 'farm', 4000)).not.toBeNull();
    expect(practiceBuy(s, 'water', 3000)).toBeNull();
    expect(v6r(s).practice.cash).toBe(0);
  });
  it('a free restart is offered only when the money is used up, and the experience stays', () => {
    const s = newSave();
    practiceBuy(s, 'cold', 3000);
    expect(canReset(s)).toBe(false);
    v6r(s).practice.lots[0].value = 600; // a big loss
    expect(canReset(s)).toBe(true);
    expect(practiceReset(s)).toBe(true);
    expect(v6r(s).practice.cash).toBe(3000);
    expect(v6r(s).practice.lots).toHaveLength(0);
    expect(v6r(s).exp.cold).toBeTruthy();
  });
  it('selling returns the current value to the practice cash; experience is kept after selling', () => {
    const s = newSave();
    practiceBuy(s, 'food', 1000);
    practiceNextDay(s);
    const v = practiceValue(s);
    expect(practiceSell(s, v6r(s).practice.lots[0].id)).toBe(v);
    expect(v6r(s).practice.cash).toBe(2000 + v);
    expect(v6r(s).exp.food).toBeTruthy();
  });
});

describe('v6 investment experience as a growth condition (never the profit)', () => {
  it('evolution needs experience in the Miramon’s own business — a loss still counts', () => {
    const s = newSave();
    expect(evoInvestCheck(s, 'agri').ok).toBe(false);
    practiceBuy(s, 'farm', 1000);
    v6r(s).practice.lots[0].value = 100;
    expect(evoInvestCheck(s, 'agri').ok).toBe(true);
  });
  it('a new Mira-Link needs experience in both businesses', () => {
    const s = newSave();
    practiceBuy(s, 'farm', 1000);
    expect(linkInvestCheck(s, 'agri', 'aqua')).toEqual({ ok: false, missing: [expect.stringContaining('アクア')] });
    practiceBuy(s, 'water', 1000);
    expect(linkInvestCheck(s, 'agri', 'aqua').ok).toBe(true);
  });
});

describe('v6 Gold City', () => {
  it('opens after stage 3 and the first investment (not before)', () => {
    const s = newSave();
    s.stages.stage03 = 'cleared';
    syncOpen6(s);
    expect(s.stages.bonus === 'open' || s.stages.bonus === 'cleared').toBe(false);
    practiceBuy(s, 'farm', 1000); completeFirst(s, 'x');
    syncOpen6(s);
    expect(s.stages.bonus).toBe('open');
  });
  it('the split must use all 3,000 in 500 steps', () => {
    const s = newSave();
    expect(GOLD_START).toBe(3000);
    expect(goldSplit(s, { now: 1000, save: 1000, long: 500 }, { farm: 500 })).not.toBeNull();
    expect(goldSplit(s, { now: 1000, save: 1000, long: 1000 }, { farm: 500 })).not.toBeNull();
    expect(goldSplit(s, { now: 1000, save: 1000, long: 1000 }, { farm: 500, water: 500 })).toBeNull();
  });
});
