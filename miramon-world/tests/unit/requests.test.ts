import { describe, it, expect } from 'vitest';
import { newSave, sanitize } from '../../src/core/save';
import { REQUESTS, availableRequests, completeRequest, isDone, openRequestCount, TOTAL_REQUEST_MIRA } from '../../src/core/rules/requests';
import { gainExp } from '../../src/core/engine';
import { GEAR_LEVELS, ITEM_MAP } from '../../src/content/items';
import { STARTERS } from '../../src/core/rules/recruit';
import { simulate, growthBonus } from '../../src/core/rules/stage01';
import type { MonsterId } from '../../src/core/types';

function saveWith(mons: MonsterId[], stages: Record<string, string> = {}) {
  const s = newSave();
  s.flags['p.cleared'] = true;
  s.stages = { prologue: 'cleared', stage01: 'open', stage02: 'locked', stage03: 'locked', ...stages } as typeof s.stages;
  for (const id of mons) s.monsters[id] = { id, level: 1, exp: 0, form: 1, obtainedAt: 1 };
  return s;
}

describe('resident requests (side quests)', () => {
  it('unlock by area as the story opens', () => {
    expect(availableRequests(newSave())).toHaveLength(0);
    const s = saveWith(['logi']);
    expect(availableRequests(s).map((r) => r.area)).not.toContain('アクアバレー');
    s.stages.stage02 = 'open'; s.stages.stage03 = 'open';
    expect(availableRequests(s)).toHaveLength(REQUESTS.length);
  });
  it('the right monster earns ミラ + EXP once; the wrong one earns nothing', () => {
    const s = saveWith(['logi', 'ener']);
    const m0 = s.mira;
    expect(completeRequest(s, 'r_town_shelf', 'ener', gainExp).ok).toBe(false);
    expect(s.mira).toBe(m0);
    expect(completeRequest(s, 'r_town_shelf', 'logi', gainExp).ok).toBe(true);
    expect(s.mira).toBe(m0 + 30);
    expect(s.monsters.logi!.exp).toBe(20);
    expect(isDone(s, 'r_town_shelf')).toBe(true);
    expect(completeRequest(s, 'r_town_shelf', 'logi', gainExp).ok).toBe(false);
    expect(s.mira).toBe(m0 + 30);
  });
  it('every starter can do at least one town request right after the prologue', () => {
    for (const st of STARTERS) expect(openRequestCount(saveWith([st]))).toBeGreaterThan(0);
  });
  it('no money grinding: total rewards are modest and every request is one-time', () => {
    expect(TOTAL_REQUEST_MIRA).toBeLessThanOrEqual(400);
    expect(new Set(REQUESTS.map((r) => r.id)).size).toBe(REQUESTS.length);
  });
  it('gaining EXP never lowers a level (old saves may hold a level above their EXP)', () => {
    const s = saveWith(['logi']);
    s.monsters.logi!.level = 3;
    completeRequest(s, 'r_town_shelf', 'logi', gainExp);
    expect(s.monsters.logi!.level).toBe(3);
  });
  it('done flags survive save sanitize', () => {
    const s = saveWith(['logi']);
    completeRequest(s, 'r_town_shelf', 'logi', gainExp);
    const back = sanitize(JSON.parse(JSON.stringify(s)))!;
    expect(isDone(back, 'r_town_shelf')).toBe(true);
  });
});

describe('equipment: work gloves', () => {
  it('is sold, costs ミラ and works like +2 levels (capped at Lv10)', () => {
    expect(ITEM_MAP.work_gloves.price).toBeGreaterThan(0);
    expect(GEAR_LEVELS.work_gloves).toBe(2);
    const at = (lv: number) => growthBonus('capacity', 'logi', { logi: { level: lv, form: 1 } });
    expect(at(3 + 2) - at(3)).toBe(4);
    expect(at(10 + 2)).toBe(at(10));
    expect(simulate({ delivery: 'logi' }, [], { logi: { level: 5, form: 1 } }).deliveryCapacity).toBe(118);
  });
  it('gear is kept by sanitize and unknown gear is dropped', () => {
    const s = saveWith(['logi']);
    (s.monsters.logi as { gear?: string }).gear = 'work_gloves';
    expect(sanitize(JSON.parse(JSON.stringify(s)))!.monsters.logi!.gear).toBe('work_gloves');
    (s.monsters.logi as { gear?: string }).gear = 'rocket';
    expect(sanitize(JSON.parse(JSON.stringify(s)))!.monsters.logi!.gear).toBeUndefined();
  });
});
