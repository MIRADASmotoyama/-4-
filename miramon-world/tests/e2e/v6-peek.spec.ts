// v6 scratch check: screenshots of a few screens (furigana). Not part of the acceptance set.
import { test } from '@playwright/test';
import { boot, save, type W } from './v5save';
const open = (page: import('@playwright/test').Page, screen: string, p: unknown) => page.evaluate(([s, x]) => (window as unknown as W).__MW.openScreen(s as string, x), [screen, p] as const);
test('peek', async ({ page }) => {
  const shots = (process.env.PEEK ?? 'worldmap,zukan,settings,quest5:stage01,invest,lab').split(',');
  await boot(page, save({ ids: ['agri', 'aqua', 'friz', 'logi'] }));
  await page.screenshot({ path: 'artifacts/screenshots/v6/peek/explore.png' });
  for (const s of shots) {
    const [scr, stage] = s.split(':');
    await open(page, scr, stage ? { stage } : {});
    await page.waitForTimeout(500);
    await page.screenshot({ path: `artifacts/screenshots/v6/peek/${s.replace(':', '_')}.png` });
    await page.evaluate(() => (window as any).__MW.closeOverlay());
  }
});
