// v6 at iPad size (1024×768, touch): regions 4–8, practice account and Gold City. Screenshots → artifacts/screenshots/v6/ipad/.
// Also lists the buttons smaller than 44 CSS px (artifacts/test-logs/v6-ipad-small-targets.json). Not a real iPad.
import { test, expect } from '@playwright/test';
import fs from 'node:fs';
import { boot, type W } from './v5save';
import { playRegion, save6, shot, smallTargets } from './v6kit';
import { V6_STAGE_IDS } from '../../src/content/v6';

test.describe.configure({ timeout: 240_000 });
test.use({ viewport: { width: 1024, height: 768 }, hasTouch: true, actionTimeout: 8000 });
const small: Record<string, string[]> = {};
test.afterAll(() => { fs.mkdirSync('artifacts/test-logs', { recursive: true }); fs.writeFileSync('artifacts/test-logs/v6-ipad-small-targets.json', JSON.stringify(small, null, 1)); });

for (const id of V6_STAGE_IDS) {
  test(`iPad ${id}: whole region`, async ({ page }) => {
    await boot(page, save6(['agri', 'aqua', 'friz', 'logi'], id === 'stage08' ? ['stage04', 'stage05', 'stage06', 'stage07'] : []));
    await playRegion(page, id, `ipad/${id}`, { small });
    const s = await page.evaluate(() => (window as unknown as W).__MW.store.get().save);
    expect(s.stages[id]).toBe('cleared');
  });
}

test('iPad: practice account and Gold City', async ({ page }) => {
  await boot(page, save6(['agri', 'coin']));
  await page.evaluate(() => (window as unknown as W).__MW.openScreen('practice6', {}));
  await page.click('[data-testid=first6-dom-farm]');
  await shot(page, 'ipad', 'practice_first'); small['ipad/practice_first'] = await smallTargets(page);
  await page.click('[data-testid=first6-buy]');
  await page.click('[data-testid=first6-ref-0]');
  await page.click('[data-testid=first6-news]');
  await expect(page.getByTestId('pr6-next')).toBeVisible();
  await shot(page, 'ipad', 'practice_account'); small['ipad/practice_account'] = await smallTargets(page);
  await page.evaluate(() => (window as unknown as W).__MW.openScreen('gold6', {}));
  await shot(page, 'ipad', 'gold_split'); small['ipad/gold_split'] = await smallTargets(page);
});
