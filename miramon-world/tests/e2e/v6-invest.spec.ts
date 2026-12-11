// v6: the required first investment with Dr. Mira (after stage 1) and the practice account (menu). Test build.
import { test, expect } from '@playwright/test';
import { boot, type W } from './v5save';
import { save6 } from './v6kit';
import { finishAfterClear } from './helpers';

const get = (page: import('@playwright/test').Page) => page.evaluate(() => (window as unknown as W).__MW.store.get().save);
const D = 'artifacts/screenshots/v6/invest';
test.use({ actionTimeout: 8000 });

test('after stage 1: the first investment is required (buy → news → reflection), then the practice account', async ({ page }) => {
  await boot(page, save6(['agri', 'aqua']));
  let s = await get(page);
  expect(s.stages.bonus ?? 'locked').toBe('locked'); // Gold City waits for the first investment
  await page.evaluate(() => (window as unknown as W).__MW.openScreen('afterClear', { stage: 'stage01' }));
  for (let i = 0; i < 40 && !(await page.getByTestId('first6').isVisible()); i++) {
    if (await page.getByTestId('tut-next').isVisible()) await page.click('[data-testid=tut-next]');
    else await page.click('[data-testid=ac-next]');
  }
  await expect(page.getByTestId('first6')).toBeVisible();
  await expect(page.getByTestId('ac-next')).toHaveCount(0); // cannot skip
  await expect(page.getByTestId('first6-buy')).toBeDisabled();
  await page.screenshot({ path: `${D}/01_first_pick.png` });
  await page.click('[data-testid=first6-dom-cold]');
  await page.click('[data-testid=first6-buy]');
  await expect(page.getByTestId('first6-news')).toBeDisabled(); // a reflection first
  await page.click('[data-testid=first6-ref-0]');
  await page.screenshot({ path: `${D}/02_first_reflect.png` });
  await page.click('[data-testid=first6-news]');
  await expect(page.getByTestId('first6-done')).toBeVisible();
  await page.screenshot({ path: `${D}/03_first_news.png` });
  s = await get(page);
  expect(s.v6.practice.first.domain).toBe('cold');
  expect(s.v6.exp.cold).toBeTruthy();
  expect(s.stages.bonus).toBe('open');
  await finishAfterClear(page);
  // practice account from the menu
  await page.evaluate(() => (window as unknown as W).__MW.openScreen('menu', {}));
  await page.click('[data-testid=menu-practice6]');
  await expect(page.getByTestId('practice6')).toBeVisible();
  await page.click('[data-testid=pr6-buy-repair]');
  await page.click('[data-testid=pr6-next]');
  await expect(page.getByTestId('pr6-news')).toBeVisible();
  await page.screenshot({ path: `${D}/04_practice.png` });
  s = await get(page);
  expect(s.v6.exp.repair).toBeTruthy();
});
