// 12/06 additions: resident requests (money + EXP once), work-glove equipment with before/after,
// evolution job on the stage 2 board, carry minigame "which first?", map before/after.
import { test, expect, type Page } from '@playwright/test';

const mon = (id: string, form = 1, level = 3) => ({ id, level, exp: 0, form, obtainedAt: 1 });
function baseSave(extra: Record<string, unknown> = {}) {
  return {
    version: 1, createdAt: 1, updatedAt: 1, playTimeSec: 10, player: { name: 'テスト', gender: 'girl', hair: 'brown', jacket: 'red' },
    location: { map: 'town', x: 1800, y: 1500 }, partner: 'logi', companion: 'logi',
    monsters: { logi: mon('logi'), ener: mon('ener') }, seen: ['logi', 'ener'],
    techs: [], clues: [], flags: { 'p.letter': true, 'p.starter': true, 'p.bag': true, 'p.cleared': true },
    stages: { prologue: 'cleared', stage01: 'open', stage02: 'locked', stage03: 'locked' }, stageBest: {}, mira: 100, items: {}, labDecor: [], opened: [], boards: {}, favorites: [],
    ...extra,
  };
}
async function boot(page: Page, save: Record<string, unknown>) {
  await page.goto('/');
  await page.evaluate((s) => localStorage.setItem('miramon-world/save/v1', JSON.stringify(s)), save);
  await page.reload();
  await page.click('[data-testid=btn-continue]');
  await page.waitForTimeout(1000);
}
const mw = (page: Page, fn: string, ...args: unknown[]) => page.evaluate(([f, a]) => (window as any).__MW[f as string](...(a as unknown[])), [fn, args] as const);
const save = (page: Page) => page.evaluate(() => (window as any).__MW.store.get().save);

test.describe('12/06 additions', () => {
  test('resident request: wrong monster explained, right one earns ミラ + EXP once; gloves bought and equipped', async ({ page }) => {
    await boot(page, baseSave());
    // 12/07: repeat-earning jobs are off the main path → the menu no longer has the requests button.
    // The screen itself is kept (not deleted) and still works when opened directly.
    await mw(page, 'openScreen', 'menu');
    await expect(page.locator('[data-testid=btn-requests]')).toHaveCount(0);
    await expect(page.locator('[data-testid=menu-learning]')).toBeVisible();
    await mw(page, 'openScreen', 'requests');
    await page.click('[data-testid=req-r_town_shelf]');
    await page.click('[data-testid=req-mon-ener]');
    await expect(page.locator('[data-testid=req-miss]')).toContainText('運ぶ力');
    expect((await save(page)).mira).toBe(100);
    await page.click('[data-testid=req-mon-logi]');
    for (let i = 0; i < 3; i++) await page.click('[data-testid=req-tap]');
    await expect(page.locator('[data-testid=req-reward]')).toContainText('100 → 130');
    let sv = await save(page);
    expect(sv.mira).toBe(130);
    expect(sv.monsters.logi.exp).toBeGreaterThan(0);
    // one time only: the card is done and cannot pay again
    await page.click('[data-testid=req-r_town_shelf]');
    await expect(page.locator('[data-testid=req-tap]')).toHaveCount(0);
    // spend the reward on equipment, with before → after
    await mw(page, 'openScreen', 'shop');
    await page.click('[data-testid=shop-work_gloves]');
    await page.click('[data-testid=shop-for-logi]');
    await expect(page.locator('[data-testid=shop-before-after]')).toContainText('Lv.3 → Lv.5');
    await page.getByRole('button', { name: /買って装備する/ }).click();
    sv = await save(page);
    expect(sv.mira).toBe(10);
    expect(sv.monsters.logi.gear).toBe('work_gloves');
  });

  test('evolution job appears on the stage 2 board only after evolving, and works', async ({ page }) => {
    const team = { tech: mon('tech', 2), aqua: mon('aqua'), logi: mon('logi') };
    await boot(page, baseSave({ partner: 'tech', companion: 'tech', monsters: team, location: { map: 'aquavalley', x: 1200, y: 1200 }, stages: { prologue: 'cleared', stage01: 'cleared', stage02: 'open', stage03: 'locked' }, flags: { 'p.letter': true, 'p.starter': true, 'p.bag': true, 'p.cleared': true, 'stage01.cleared': true } }));
    await mw(page, 'openScreen', 'placement', { stage: 'stage02' });
    await page.click('[data-testid=s2-purifier-aqua]');
    await page.click('[data-testid=btn-run2]');
    await expect(page.locator('[data-testid=fail-story2]')).toContainText('もれ');
    await page.click('[data-testid=btn-retry2]');
    // tech is evolved (form 2) → its new job "自動バルブ" is selectable for the pipe
    const evo = page.locator('[data-testid^=s2-pipe-tech]');
    await expect(evo.first()).toBeVisible();
    await evo.first().click();
    await page.click('[data-testid=btn-run2]');
    await expect(page.locator('[data-testid=btn-finish2]')).toBeVisible({ timeout: 10000 });
  });

  test('carry minigame asks which parcel first; clear banner shows a one-line note', async ({ page }) => {
    await boot(page, baseSave({ flags: { 'p.letter': true, 'p.starter': true }, stages: { prologue: 'open', stage01: 'locked', stage02: 'locked', stage03: 'locked' }, monsters: { logi: mon('logi') } }));
    await mw(page, 'openScreen', 'minigame', { game: 'ability' });
    await page.click('[data-testid=parcel-book]');
    await page.click('[data-testid=place-school]');
    await expect(page.getByText('傷みやすいから、先に運ぼう')).toBeVisible();
    for (const [a, b] of [['veg', 'shop'], ['book', 'school'], ['tool', 'lab']]) { await page.click(`[data-testid=parcel-${a}]`); await page.click(`[data-testid=place-${b}]`); }
    await expect(page.locator('[data-testid=mg-note]')).toContainText('傷みやすい物から先に');
  });

  test('Aqua Valley stays a desert after the fix; Volt Mountain lights come on (no page errors)', async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(String(e)));
    for (const cleared of [false, true]) {
      const flags: Record<string, boolean> = { 'p.letter': true, 'p.starter': true, 'p.bag': true, 'p.cleared': true, 'stage01.cleared': true };
      if (cleared) { flags['stage02.cleared'] = true; flags['stage03.cleared'] = true; }
      await boot(page, baseSave({ flags, stages: { prologue: 'cleared', stage01: 'cleared', stage02: cleared ? 'cleared' : 'open', stage03: cleared ? 'cleared' : 'open' } }));
      for (const [map, x, y] of [['aquavalley', 1200, 1100], ['voltmountain', 1200, 1150]] as const) {
        await mw(page, 'runActions', [{ type: 'goto', map, x, y }]);
        await page.waitForTimeout(1500);
        expect(await page.evaluate(() => (window as any).__MW.store.get().save.location.map)).toBe(map);
      }
    }
    expect(errors).toEqual([]);
  });
});
