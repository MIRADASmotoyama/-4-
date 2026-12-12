// v5 E2E: a test save (state injection, test build only) and boot through the title's 「つづきから」.
import type { Page } from '@playwright/test';

const mon = (id: string) => ({ id, level: 3, exp: 0, form: 1, obtainedAt: 1 });
type Opt = { ids: string[]; stage?: 'stage01' | 'stage02' | 'stage03'; region?: string; techs?: string[]; flags?: Record<string, boolean>; cleared?: string[]; v5?: Record<string, unknown>; legacy?: boolean; approved?: Record<string, unknown>; /** a save made before v6 final (stages 1–3 migrate on load) */ preV6f?: boolean };
const MAP: Record<string, string> = { stage01: 'greenland', stage02: 'aquavalley', stage03: 'voltmountain' };
export const save = (o: Opt) => {
  const stage = o.stage ?? 'stage01';
  const cleared = o.cleared ?? [];
  const st = (x: string) => (cleared.includes(x) ? 'cleared' : x === stage ? 'open' : 'locked');
  return {
    version: 1, createdAt: 1, updatedAt: 1, playTimeSec: 10, player: { name: 'テスト', gender: 'girl', hair: 'brown', jacket: 'red' },
    location: { map: MAP[stage], x: 1600, y: 1500 }, partner: o.ids[0], companion: o.ids[0],
    monsters: Object.fromEntries(o.ids.map((i) => [i, mon(i)])), seen: o.ids, techs: o.techs ?? [], clues: [],
    flags: { 'p.letter': true, 'p.starter': true, 'p.bag': true, 'p.cleared': true, 's1.boardReady': true, ...(o.legacy || o.preV6f ? {} : { 'v6f.early': true }), ...(o.flags ?? {}) },
    stages: { prologue: 'cleared', stage01: st('stage01'), stage02: st('stage02'), stage03: st('stage03') },
    stageBest: {}, mira: 300, items: {}, labDecor: [], opened: [], boards: {}, favorites: [],
    v4: { xp: 0, levelPaid: [], regions: { ...Object.fromEntries(cleared.map((c) => [c, 'cleared'])), [stage]: o.region ?? 'exploring' }, approved: o.approved ?? {}, achievements: {}, log: {}, processed: [], party: [], invest: { cash: 3000, seeded: true, lots: [], trades: [], nextLot: 1, tutorialDone: true } },
    // v5.1: new saves carry v5.ver = 51 (old boards are review-only). legacy: true = a save made before v5.1.
    ...(o.v5 ? { v5: { ver: 51, attempts: [], linkExp: {}, ...o.v5 } } : o.legacy ? {} : { v5: { ver: 51, quests: {}, missions: {}, hints: {}, lab: {}, research: [], links: [], after: {}, bossReads: {}, attempts: [], linkExp: {} } }),
  };
};
export type W = { __MW: { openScreen: (s: string, p: unknown) => void; store: { get: () => { save: Record<string, any>; ui: Record<string, any> } } } };
export async function boot(page: Page, s: unknown) {
  await page.goto('/');
  await page.evaluate((x) => { localStorage.clear(); localStorage.setItem('miramon-world/save/v1', JSON.stringify(x)); }, s);
  await page.reload();
  await page.click('[data-testid=btn-continue]');
  await page.waitForTimeout(700);
}
