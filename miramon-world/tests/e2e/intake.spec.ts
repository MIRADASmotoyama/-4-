// Asset intake (2026-12-04): screens that the ChatGPT packs affect. Run with SHOT_TAG=before|after to save comparison shots;
// assertions only check that each screen opens (the art state itself is checked in the after run via data-art-state).
import { test, expect, type Page } from '@playwright/test';
import { SHOTS } from './helpers';

const TAG = process.env.SHOT_TAG ?? 'after';
const DIR = `${SHOTS}/intake_${TAG}`;
const mon = (id: string) => ({ id, level: 5, exp: 0, form: 1, obtainedAt: 1 });
const ALL = ['ener', 'aqua', 'friz', 'logi', 'tech', 'agri', 'seed', 'dro', 'gear', 'coin', 'cure', 'link'];
const save = {
  version: 1, createdAt: 1, updatedAt: 1, playTimeSec: 10, player: { name: 'テスト', gender: 'girl', hair: 'brown', jacket: 'red' },
  location: { map: 'greenland', x: 1600, y: 1500 }, partner: 'ener', companion: 'ener',
  monsters: Object.fromEntries(ALL.map((i) => [i, mon(i)])), seen: ALL, techs: ['agri-aqua', 'ener-friz'], clues: [],
  flags: { 'p.letter': true, 'p.starter': true, 'p.cleared': true, 's1.boardReady': true },
  stages: { prologue: 'cleared', stage01: 'cleared', stage02: 'cleared', stage03: 'open' }, stageBest: {}, mira: 300, items: {}, labDecor: [], opened: [], boards: {}, favorites: [],
  usedActions: { stage01: ['a_01_water_aqua', 'a_01_grow_agri', 'a_01_cold_friz', 'a_01_logi_logi'] },
};
async function boot(page: Page) {
  await page.goto('/');
  await page.evaluate((s) => localStorage.setItem('miramon-world/save/v1', JSON.stringify(s)), save);
  await page.reload();
  await page.click('[data-testid=btn-continue]');
  await page.waitForTimeout(800);
}
const mw = (page: Page, fn: string, ...args: unknown[]) => page.evaluate(([f, a]) => (window as any).__MW[f as string](...(a as unknown[])), [fn, args] as const);
const shot = (page: Page, name: string) => page.screenshot({ path: `${DIR}/${name}.png` });

test('intake screens', async ({ page }) => {
  await boot(page);
  // 1. world map region panel (region.stage01)
  await mw(page, 'openScreen', 'worldmap');
  await page.click('[data-testid=wm-stage01]');
  await page.waitForTimeout(400);
  await shot(page, '01_worldmap_region');
  await mw(page, 'closeOverlay');
  // 2. board "完成イメージ" + stage 2 map cards (sick)
  await mw(page, 'openScreen', 'board', { stage: 'stage01' });
  await page.waitForTimeout(500);
  await shot(page, '02_board_stage01');
  await mw(page, 'closeOverlay');
  await page.evaluate(() => (window as any).__MW.store.setSave((s: any) => { s.boards.stage02 = { phase: 2, maxPhase: 2, sorted: {}, sortMistakes: 0, pos: [], edges: [], stakeholders: {}, solutions: [], checks: 0, done: false }; s.boards.stage03 = { phase: 2, maxPhase: 2, sorted: {}, sortMistakes: 0, pos: [], edges: [], stakeholders: {}, solutions: [], checks: 0, done: false }; }));
  await mw(page, 'openScreen', 'board', { stage: 'stage02' });
  await page.waitForTimeout(500);
  await shot(page, '03_board_stage02_map');
  await mw(page, 'closeOverlay');
  await mw(page, 'openScreen', 'board', { stage: 'stage03' });
  await page.waitForTimeout(500);
  await shot(page, '04_board_stage03_map');
  await mw(page, 'closeOverlay');
  // 3. stage 3 plan with solar + wind + battery facilities
  await mw(page, 'openScreen', 'placement', { stage: 'stage03' });
  await expect(page.locator('[data-testid=placement3]')).toBeVisible();
  for (const id of ['s3-gen1-ener', 's3-gen2-gear', 's3-storage-tech']) { const b = page.locator(`[data-testid=${id}]`); if (await b.count()) await b.first().click(); }
  await page.waitForTimeout(500);
  await shot(page, '05_stage03_plan_facilities');
  await mw(page, 'closeOverlay');
  // 4. real-world discovery p2 (work scenes / role cards) and p4 (real jobs)
  await mw(page, 'openScreen', 'discovery', { stage: 'stage01' });
  await page.click('[data-testid=disc-page-1]');
  await page.waitForTimeout(300);
  await shot(page, '06_discovery_monster_work');
  await page.click('[data-testid=disc-page-3]');
  await page.waitForTimeout(300);
  await shot(page, '07_discovery_real_jobs');
  await mw(page, 'closeOverlay');
  // 5. zukan → agri detail → 社会の攻略本
  await mw(page, 'openScreen', 'zukan');
  await page.click('[data-testid=zmon-agri]');
  const g = page.locator('[data-testid=btn-guide]');
  if (await g.count()) await g.click();
  await page.waitForTimeout(300);
  await shot(page, '08_zukan_agri_guide');
  await mw(page, 'closeOverlay');
  // 6. stage 1 result → ミラモンのはたらき
  await mw(page, 'openScreen', 'placement', { stage: 'stage01', team: { water: 'aqua', farm: 'agri', storage: 'friz', delivery: 'logi' } });
  await page.click('[data-testid=btn-run]');
  await page.waitForTimeout(6200);
  await page.click('[data-testid=rtab-work]');
  await page.waitForTimeout(300);
  await shot(page, '09_result_monster_work');
});
