// v6: every stage 4–8 background / battle background / before-after / resident and every v6 boss has an art slot
// (scripts/art-slots-v6.mjs), so delivered art replaces the labelled placeholders without code changes.
import { describe, expect, it } from 'vitest';
import slots from '../../src/data/art-slots.runtime.json';
import { STAGES6, V6_STAGE_IDS } from '../../src/content/v6';
import { V6_BOSSES } from '../../src/core/v6/bosses6';

const S = slots as Record<string, string[]>;
describe('v6 art slots', () => {
  it('stages, residents and bosses are registered', () => {
    const missing: string[] = [];
    for (const id of V6_STAGE_IDS) {
      for (const k of [`v6.bg.${id}`, `v6.battlebg.${id}`, `v6.recovery.${id}.before`, `v6.recovery.${id}.after`, `region.${id}`]) if (!S[k]) missing.push(k);
      for (const sp of STAGES6[id].spots) if (!S[`v6.npc.${id}.${sp.id}`]) missing.push(`v6.npc.${id}.${sp.id}`);
    }
    for (const b of V6_BOSSES) if (!S[`v6.boss.${b.id}`]) missing.push(`v6.boss.${b.id}`);
    for (const k of ['v6.gold.bg', 'v6.ending.bg']) if (!S[k]) missing.push(k);
    expect(missing).toEqual([]);
  });
  it('no v6 slot falls back to made-up art (placeholders stay labelled in the UI)', () => {
    for (const [id, [file, fb]] of Object.entries(S)) if (id.startsWith('v6.')) { expect(file).toMatch(/^assets\/v6\//); expect(fb).toBe('none'); }
  });
});
