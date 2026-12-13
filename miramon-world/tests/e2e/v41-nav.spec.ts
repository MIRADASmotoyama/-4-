// v4.1 A: 行き先ナビ — the HUD 行き先 button walks the hero (same speed and collisions as the arrow keys) to the place
// and starts its talk. Regression for two walks that did not arrive in the 4-starter normal play:
//  - Greenland → 氷の倉庫 (cave_ice): stuck against tree trunks (path with no clearance + endless straight walk)
//  - Aqua Valley → わき水 (av_spring): the place is next to water, so no route WITH clearance exists (must retry without)
import { test, expect, type Page } from '@playwright/test';

const mon = (id: string) => ({ id, level: 5, exp: 0, form: 1, obtainedAt: 1 });
const save = (map: string, x: number, y: number) => ({
  version: 1, createdAt: 1, updatedAt: 1, playTimeSec: 10, player: { name: 'テスト', gender: 'girl', hair: 'brown', jacket: 'red' },
  location: { map, x, y }, partner: 'logi', companion: 'logi', monsters: { logi: mon('logi') }, seen: ['logi'],
  techs: [], clues: [], flags: { 'p.letter': true, 'p.starter': true, 'p.bag': true, 'p.cleared': true, 'stage01.visited': true },
  stages: { prologue: 'cleared', stage01: 'open', stage02: 'open', stage03: 'open' }, stageBest: {}, mira: 100, items: {}, labDecor: [], opened: [], boards: {}, favorites: [],
});

async function start(page: Page, map: string, x: number, y: number) {
  await page.goto('/');
  await page.evaluate((s) => { localStorage.clear(); localStorage.setItem('miramon-world/save/v1', JSON.stringify(s)); }, save(map, x, y));
  await page.reload();
  await page.click('[data-testid=btn-continue]');
  await page.waitForFunction((m) => (window as any).__MW?.scene?.map?.id === m, map);
  // dismiss an arrival talk if one opens
  for (let i = 0; i < 20 && (await page.locator('[data-testid=dialogue] .box').count()); i++) await page.locator('[data-testid=dialogue] .box').click().catch(() => {});
}

/** Walk with the HUD button only (no teleport for the walk itself); true when the place's talk opens. */
async function walkTo(page: Page, id: string) {
  await page.click('[data-testid=btn-nav]');
  await page.click(`[data-testid=nav-item-${id}]`);
  await expect(page.locator('[data-testid=dialogue] .box, .overlay')).toBeVisible({ timeout: 45_000 });
  const p = await page.evaluate(() => (window as any).__MW.player());
  const def = await page.evaluate((i) => (window as any).__MW.scene.interactables.find((t: any) => t.def.id === i).def, id);
  return Math.hypot(p.x - def.x, p.y - def.y);
}

const cases: [string, string, [number, number][]][] = [
  ['greenland', 'cave_ice', [[1950, 610], [450, 450], [1650, 1350]]],
  ['aquavalley', 'av_spring', [[900, 560], [150, 450], [1650, 1350]]],
];
for (const [map, id, starts] of cases) {
  for (const [x, y] of starts) {
    test(`行き先ナビ：${map} (${x},${y}) から ${id} へ歩いて着き、話が始まる`, async ({ page }) => {
      const errors: string[] = [];
      page.on('pageerror', (e) => errors.push(String(e)));
      await start(page, map, x, y);
      const d = await walkTo(page, id);
      expect(d).toBeLessThan(140);
      expect(errors).toEqual([]);
    });
  }
}
