import { MONSTER_MAP } from '../../src/content/monsters';
// 2026-12-07: fictional investment model rules (pack investment.json).
import { describe, it, expect } from 'vitest';
import { newSave } from '../../src/core/save';
import { seedOnce, buy, sell, applyStageUpdate, toWallet, holdingsValue, modelUnlocked, MODEL_MAP, MODELS, roundHalfUp } from '../../src/core/rules/invest';
import type { SaveData } from '../../src/core/types';

function cleared(...st: string[]): SaveData {
  const s = newSave();
  for (const x of st) { s.stages[x] = 'cleared'; s.v4!.regions[x as 'stage01'] = 'cleared'; }
  return s;
}

describe('investment', () => {
  it('seed money 3,000 is given once', () => {
    const s = cleared('stage01');
    expect(seedOnce(s)).toBe(true);
    expect(seedOnce(s)).toBe(false);
    expect(s.v4!.invest.cash).toBe(3000);
  });
  it('buys in 1,000 steps only, from investment cash', () => {
    const s = cleared('stage01'); seedOnce(s);
    expect(buy(s, 'farm', 500, 'stage01')).toBeTruthy();
    expect(buy(s, 'farm', 4000, 'stage01')).toBeTruthy();
    expect(buy(s, 'farm', 1000, 'stage01')).toBeNull();
    expect(s.v4!.invest.cash).toBe(2000);
    expect(s.mira).toBe(newSave().mira);
  });
  it('compounds on the current value: 1,000 → +20% 1,200 → −10% 1,080', () => {
    const s = cleared('stage01'); seedOnce(s);
    buy(s, 'farm', 1000, 'stage01');
    s.stages.stage02 = 'cleared'; s.v4!.regions.stage02 = 'cleared';
    applyStageUpdate(s, 'stage02');
    expect(holdingsValue(s)).toBe(1200);
    s.stages.stage03 = 'cleared'; s.v4!.regions.stage03 = 'cleared';
    applyStageUpdate(s, 'stage03');
    expect(holdingsValue(s)).toBe(1080);
  });
  it('updates fire once; lots bought after an update are not changed by it', () => {
    const s = cleared('stage01', 'stage02'); seedOnce(s);
    buy(s, 'farm', 1000, 'stage01');
    expect(applyStageUpdate(s, 'stage02')).not.toBeNull();
    expect(applyStageUpdate(s, 'stage02')).toBeNull(); // revisit / reload does nothing
    buy(s, 'farm', 1000, 'stage02');
    expect(s.v4!.invest.lots.map((l) => l.value)).toEqual([1200, 1000]);
  });
  it('sale realises the current value; only realised cash can move to the wallet', () => {
    const s = cleared('stage01', 'stage02'); seedOnce(s);
    buy(s, 'cold', 2000, 'stage01');
    applyStageUpdate(s, 'stage02'); // cold −10%
    expect(holdingsValue(s)).toBe(1800);
    const lot = s.v4!.invest.lots[0].id;
    expect(sell(s, [lot])).toBe(900);
    expect(s.v4!.invest.realized).toBe(-100);
    const before = s.mira;
    expect(toWallet(s, 5000)).toBe(false);
    expect(toWallet(s, 1900)).toBe(true);
    expect(s.mira).toBe(before + 1900);
  });
  it('model unlocks need the stage clear and the extra condition', () => {
    const s = cleared('stage01');
    expect(modelUnlocked(s, MODEL_MAP.farm)).toBe(true);
    expect(modelUnlocked(s, MODEL_MAP.smart)).toBe(false);
    s.techs.push('agri-tech');
    expect(modelUnlocked(s, MODEL_MAP.smart)).toBe(true);
    expect(modelUnlocked(s, MODEL_MAP.water)).toBe(false);
  });
  it('rounds half up and keeps no real company ids in the models', () => {
    expect(roundHalfUp(1012.5)).toBe(1013);
    expect(MODELS.length).toBe(9);
    // 12/07: every investment target is a fictional business run by a Miramon (〇〇モンの「…」事業)
    for (const m of MODELS) { expect(m.name).toMatch(/^.+モンの「.+」事業$/); expect(m.monster).toBeTruthy(); expect(m.name.startsWith(MONSTER_MAP[m.monster as 'agri'].name)).toBe(true); }
  });
});
