import { describe, it, expect } from 'vitest';
import { compareStage01, simulate } from '../../src/core/rules/stage01';
import { STAGE_REWARDS, rewardActions } from '../../src/content/rewards';
import { DIALOGUES } from '../../src/content/dialogues';
import { ITEM_MAP } from '../../src/content/items';

describe('stage 01 result comparison (before → after)', () => {
  it('a successful plan shows improvements, a life change and why it worked', () => {
    const c = compareStage01(simulate({ water: 'aqua', farm: 'agri', storage: 'friz', delivery: 'logi' }));
    expect(c.rows.find((r) => r.label === '届いた食料')!.before).toBe(48);
    expect(c.rows.every((r) => r.good)).toBe(true);
    expect(c.improved.length).toBe(4);
    expect(c.why).toContain('つないだ');
    expect(c.life).toContain('棚');
  });
  it('a failing plan names the bottleneck and lists remaining issues (no answer given)', () => {
    const c = compareStage01(simulate({ farm: 'agri', storage: 'friz', delivery: 'logi' }));
    expect(c.rows.find((r) => r.label === '届いた食料')!.good).toBe(false);
    expect(c.why).toContain('「水」');
    expect(c.remaining.some((x) => x.includes('水'))).toBe(true);
    expect(c.why).not.toContain('アクアモン');
  });
});

describe('quest rewards', () => {
  it('every clear dialogue grants its reward once and opens the reward screen', () => {
    for (const [dlg, stage] of [['prologue_clear', 'prologue'], ['s1_clear', 'stage01'], ['s2_clear', 'stage02'], ['s3_clear', 'stage03']]) {
      const end = DIALOGUES[dlg].onEnd ?? [];
      expect(end.filter((a) => a.type === 'mira').length, dlg).toBe(1);
      expect(end.some((a) => a.type === 'open' && a.screen === 'reward' && a.params?.stage === stage), dlg).toBe(true);
      expect(end.find((a) => a.type === 'mira')).toEqual({ type: 'mira', amount: STAGE_REWARDS[stage].mira });
    }
  });
  it('reward items exist', () => {
    for (const r of Object.values(STAGE_REWARDS)) for (const [id] of r.items) expect(ITEM_MAP[id], id).toBeTruthy();
    expect(rewardActions('nope')).toEqual([]);
  });
});
