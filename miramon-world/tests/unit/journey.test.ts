// 開発統合・次期実装指示 (2026-12-04): 8-step stage journey + monster work-scene slots (12×3).
import { describe, expect, it } from 'vitest';
import { currentStep, journey } from '../../src/content/journey';
import { WORK_SCENES, jobSceneSlot, roleCardSlot, sceneSlot } from '../../src/content/workScenes';
import available from '../../src/data/available-assets.json';
import { ACTIONS } from '../../src/content/actions';
import { MONSTER_IDS } from '../../src/core/types';
import { newSave } from '../../src/core/save';
import slots from '../../src/data/art-slots.json';

describe('stage journey (8 steps)', () => {
  it('advances only from existing save progress', () => {
    const s = newSave();
    expect(currentStep(journey(s, 'stage01'))).toBe(1);
    s.boards.stage01 = { phase: 2, maxPhase: 2 } as never;
    expect(currentStep(journey(s, 'stage01'))).toBe(3);
    s.boards.stage01 = { phase: 6, maxPhase: 6 } as never;
    expect(currentStep(journey(s, 'stage01'))).toBe(5);
    s.stageBest.stage01 = { team: [] } as never;
    expect(currentStep(journey(s, 'stage01'))).toBe(6);
    s.stages.stage01 = 'cleared';
    expect(currentStep(journey(s, 'stage01'))).toBe(7);
    s.flags['disc.stage01'] = true;
    expect(currentStep(journey(s, 'stage01'))).toBe(0); // step 8 is for later stages
    expect(journey(s, 'stage01')[7].locked).toBe(true);
  });
  it('own solution (step 8) counts only a submitted entry on stage 3', () => {
    const s = newSave();
    s.stages.stage03 = 'cleared';
    s.flags['disc.stage03'] = true;
    expect(currentStep(journey(s, 'stage03'))).toBe(8);
    s.inquiry.submissions.push({ stageId: 'stage03', status: 'draft' } as never);
    expect(currentStep(journey(s, 'stage03'))).toBe(8);
    s.inquiry.submissions[0].status = 'pending';
    expect(currentStep(journey(s, 'stage03'))).toBe(0);
  });
});

describe('monster work scenes', () => {
  const all = (slots as { slots: { id: string; file: string }[] }).slots;
  const ids = new Set(all.map((x) => x.id));
  it('each in-game job and mission has a scene slot under assets/work/; every monster has a role card', () => {
    expect(WORK_SCENES).toHaveLength(26); // 22 in-game jobs + 4 mission (zukan-only scenes withdrawn 2026-12-04: role cards cover them)
    for (const m of MONSTER_IDS) {
      expect(ids.has(roleCardSlot(m)), m).toBe(true);
      expect(WORK_SCENES.filter((w) => w.monsterId === m).length + 1).toBeGreaterThanOrEqual(2);
    }
    for (const w of WORK_SCENES) {
      expect(w.id).toBe(sceneSlot(w.monsterId, w.context));
      expect(ids.has(w.id), w.id).toBe(true);
    }
    const files = all.filter((x) => /^(work|rolecard|jobscene|compare)\./.test(x.id)).map((x) => x.file);
    expect(files.some((f) => f.startsWith('assets/monsters/'))).toBe(false); // never the official art paths
    for (const m of MONSTER_IDS) expect(jobSceneSlot(m) && ids.has(jobSceneSlot(m)!), m).toBe(true);
  });
  it('every in-game (monster, stage) job has a scene, and stage scenes cite real actions', () => {
    for (const a of ACTIONS.filter((x) => !x.trap)) expect(WORK_SCENES.find((w) => w.monsterId === a.monsterId && w.context === a.stageId), a.actionId).toBeTruthy();
    for (const w of WORK_SCENES.filter((x) => x.context.startsWith('stage'))) {
      expect(w.actionIds.length).toBeGreaterThan(0);
      for (const id of w.actionIds) expect(ACTIONS.find((a) => a.actionId === id && a.monsterId === w.monsterId && a.stageId === w.context), id).toBeTruthy();
    }
  });
});

describe('asset intake 2026-12-04', () => {
  const have = new Set(available as string[]);
  const all = (slots as { slots: { id: string; file: string }[] }).slots;
  const fileOf = (id: string) => all.find((x) => x.id === id)!.file;
  it('adopted pack images are in place for their slots', () => {
    for (const id of ['fac.solar', 'fac.wind', 'fac.battery', 'region.prologue', 'region.stage01', 'region.stage02', 'region.stage03', 'work.agri.stage01',
      ...MONSTER_IDS.map(roleCardSlot), ...MONSTER_IDS.map((m) => jobSceneSlot(m)!), ...['food', 'water', 'power'].flatMap((t) => [`compare.${t}.before`, `compare.${t}.after`])]) {
      expect(have.has(fileOf(id)), id).toBe(true);
    }
  });
  it('held images are not adopted (HQ Work 02 logi, board icons on the board, tech diagrams)', () => {
    expect(have.has(fileOf('work.logi.stage01'))).toBe(false);
    for (const id of ['card.map.sick', 'card.map.waste', 'card.map.dark']) expect(have.has(fileOf(id)), id).toBe(false);
  });
  it('12/07: tech.cure-link / tech.cure-logi use the new pack tech_scene art (not the held 12/04 diagrams)', () => {
    for (const id of ['tech.cure-link', 'tech.cure-logi']) expect(have.has(fileOf(id)), id).toBe(true);
  });
});
