// v6: stages 4–8 and Gold City played through the UI (test build). Screenshots → artifacts/screenshots/v6/<stage>/.
import { test, expect } from '@playwright/test';
import { boot, type W } from './v5save';
import { playRegion, save6 } from './v6kit';
import { V6_STAGE_IDS } from '../../src/content/v6';

const get = (page: import('@playwright/test').Page) => page.evaluate(() => (window as unknown as W).__MW.store.get().save);

test.describe.configure({ timeout: 180_000 });
test.use({ actionTimeout: 8000 });

for (const id of V6_STAGE_IDS) {
  test(`${id}: whole region through the UI (encounter → field → board → recruit → play → puzzle → battle → recovery → story → support)`, async ({ page }) => {
    const before = id === 'stage08' ? ['stage04', 'stage05', 'stage06', 'stage07'] : [];
    await boot(page, save6(['agri', 'aqua', 'friz', 'logi'], before));
    await playRegion(page, id);
    const s = await get(page);
    expect(s.stages[id]).toBe('cleared');
    expect(s.v6.regions[id].step).toBe('done');
    expect(s.v6.regions[id].approved.reason).toBeTruthy();
    expect(s.v6.regions[id].story.support).toBeTruthy();
    if (id === 'stage08') {
      await expect(page.getByTestId('ending6')).toBeVisible();
      await page.click('[data-testid=e6-future-care]');
      await page.screenshot({ path: 'artifacts/screenshots/v6/stage08/16_ending.png' });
    }
  });
}

test('world map: stage03 cleared opens 4–7 in any order; 8 opens after all four; old saves keep their progress', async ({ page }) => {
  await boot(page, save6(['agri', 'aqua']));
  let s = await get(page);
  for (const id of ['stage04', 'stage05', 'stage06', 'stage07']) expect(s.stages[id]).toBe('open');
  expect(s.stages.stage08 ?? 'locked').toBe('locked');
  await page.evaluate(() => (window as unknown as W).__MW.openScreen('worldmap', {}));
  await page.click('[data-testid=wm-stage08]');
  await expect(page.getByTestId('wm-lock')).toContainText('4つの地域');
  await page.screenshot({ path: 'artifacts/screenshots/v6/worldmap_open4.png' });
  await boot(page, save6(['agri', 'aqua'], ['stage04', 'stage05', 'stage06', 'stage07']));
  s = await get(page);
  expect(s.stages.stage08).toBe('open');
});

test('Gold City: split 3,000 (not investing is allowed), 4 news days, again', async ({ page }) => {
  await boot(page, save6(['agri', 'coin']));
  await page.evaluate(() => (window as unknown as W).__MW.openScreen('gold6', {}));
  await expect(page.getByTestId('g6-split')).toBeVisible();
  await page.click('[data-testid=g6-start]'); // long 1,000 but no business chosen → message
  await expect(page.getByTestId('g6-err')).toBeVisible();
  await page.click('[data-testid=g6-dom-repair-plus]'); await page.click('[data-testid=g6-dom-repair-plus]');
  await page.screenshot({ path: 'artifacts/screenshots/v6/gold_split.png' });
  await page.click('[data-testid=g6-start]');
  for (let d = 0; d < 4; d++) await page.click('[data-testid=g6-next]');
  await expect(page.getByTestId('g6-end')).toBeVisible();
  await page.screenshot({ path: 'artifacts/screenshots/v6/gold_end.png' });
  await page.click('[data-testid=g6-again]');
  await page.click('[data-testid=g6-long-minus]'); await page.click('[data-testid=g6-long-minus]'); await page.click('[data-testid=g6-save-plus]'); await page.click('[data-testid=g6-save-plus]');
  await page.click('[data-testid=g6-start]');
  await expect(page.getByTestId('g6-day')).toBeVisible();
});
