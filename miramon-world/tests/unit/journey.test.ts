// 開発統合・次期実装指示 (2026-12-04): 8-step stage journey + monster work-scene slots (12×3).
import { describe, expect, it } from 'vitest';
import { currentStep, journey } from '../../src/content/journey';
import { WORK_SCENES, sceneSlot } from '../../src/content/workScenes';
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
  const ids = new Set((slots as { slots: { id: string; file: string }[] }).slots.map((x) => x.id));
  it('12 monsters × 3 scenes, each registered as an art slot under assets/work/', () => {
    expect(WORK_SCENES).toHaveLength(36);
    for (const m of MONSTER_IDS) expect(WORK_SCENES.filter((w) => w.monsterId === m)).toHaveLength(3);
    for (const w of WORK_SCENES) {
      expect(w.id).toBe(sceneSlot(w.monsterId, w.context));
      expect(ids.has(w.id), w.id).toBe(true);
    }
    const files = (slots as { slots: { id: string; file: string }[] }).slots.filter((x) => x.id.startsWith('work.')).map((x) => x.file);
    expect(files.every((f) => f.startsWith('assets/work/'))).toBe(true);
    expect(files.some((f) => f.startsWith('assets/monsters/'))).toBe(false); // never the official art paths
  });
  it('every in-game (monster, stage) job has a scene, and stage scenes cite real actions', () => {
    for (const a of ACTIONS.filter((x) => !x.trap)) expect(WORK_SCENES.find((w) => w.monsterId === a.monsterId && w.context === a.stageId), a.actionId).toBeTruthy();
    for (const w of WORK_SCENES.filter((x) => x.context.startsWith('stage'))) {
      expect(w.actionIds.length).toBeGreaterThan(0);
      for (const id of w.actionIds) expect(ACTIONS.find((a) => a.actionId === id && a.monsterId === w.monsterId && a.stageId === w.context), id).toBeTruthy();
    }
  });
});
