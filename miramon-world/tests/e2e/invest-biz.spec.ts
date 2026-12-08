// 12/07: investment targets are Miramon businesses (〇〇モンの「…」事業). The time-traveler practice is NOT part of investing
// (user request 12/07: 「投資からタイムトラベラーのところは消して もとに戻して」).
import { test, expect, type Page } from '@playwright/test';
import { doResearch } from './helpers';

const mon = (id: string) => ({ id, level: 3, exp: 0, form: 1, obtainedAt: 1 });
const save0 = {
  version: 1, createdAt: 1, updatedAt: 1, playTimeSec: 10, player: { name: 'テスト', gender: 'boy', hair: 'brown', jacket: 'red' },
  location: { map: 'town', x: 1800, y: 1500 }, partner: 'agri', companion: 'agri',
  monsters: { agri: mon('agri'), aqua: mon('aqua') }, seen: ['agri', 'aqua'],
  techs: [], clues: [], flags: { 'p.letter': true, 'p.starter': true, 'p.bag': true, 'p.cleared': true },
  stages: { prologue: 'cleared', stage01: 'cleared', stage02: 'open', stage03: 'locked' }, stageBest: {}, mira: 100, items: {}, labDecor: [], opened: [], boards: {}, favorites: [],
};
const sv = (page: Page) => page.evaluate(() => (window as any).__MW.store.get().save);

test('投資＝ミラモンの事業／タイムトラベルなし。調べて理由を記録したら買える', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  await page.goto('/');
  await page.evaluate((s) => { localStorage.clear(); localStorage.setItem('miramon-world/save/v1', JSON.stringify(s)); }, save0);
  await page.reload();
  await page.click('[data-testid=btn-continue]');
  await page.waitForTimeout(1000);
  await page.evaluate(() => (window as any).__MW.openScreen('invest'));
  await expect(page.locator('[data-testid=invest]')).toBeVisible();
  // business = monster art + icon, named 〇〇モンの「…」事業
  await expect(page.locator('[data-testid=model-farm]')).toContainText('アグリモンの「スマート農場」事業');
  await expect(page.locator('[data-testid=model-farm] [data-testid=biz-farm] img').first()).toBeVisible();
  await expect(page.locator('[data-testid=inv-cash]')).toContainText('3,000');
  // no time-traveler gate or button on the investment screen
  await expect(page.locator('[data-testid=inv-prelearn]')).toHaveCount(0);
  await expect(page.locator('[data-testid=invest]')).not.toContainText('タイムトラベル');
  // v5: buying waits until the news research and the reason are recorded (deciding not to invest is also OK)
  await expect(page.locator('[data-testid=buy-farm]')).toBeDisabled();
  await doResearch(page, 'farm');
  await expect(page.locator('[data-testid=buy-farm]')).toBeEnabled();
  await page.click('[data-testid=buy-farm]');
  await page.click('[data-testid=inv-confirm-ok]');
  await expect(page.locator('[data-testid=inv-cash]')).toContainText('2,000');
  const s = await sv(page);
  expect(s.mira).toBe(100);
  expect(errors).toEqual([]);
});

test('第1地域クリア後のふりかえり：タイムトラベルの段階も帯もない（企業は紹介のみ）', async ({ page }) => {
  await page.goto('/');
  await page.evaluate((s) => { localStorage.clear(); localStorage.setItem('miramon-world/save/v1', JSON.stringify(s)); }, save0);
  await page.reload();
  await page.click('[data-testid=btn-continue]');
  await page.waitForTimeout(1000);
  await page.evaluate(() => (window as any).__MW.openScreen('afterClear', { stage: 'stage01' }));
  for (let i = 0; i < 6 && !(await page.locator('[data-testid=ac-companies]').count()); i++) await page.click('[data-testid=ac-next]');
  await expect(page.locator('[data-testid=ac-companies]')).toBeVisible();
  await expect(page.locator('[data-testid=after-clear]')).toContainText('投資の対象でもありません');
  await expect(page.locator('[data-testid=ac-timetravel]')).toHaveCount(0);
  // seed → tutorial comes right after the companies (no pre-learning step in between)
  for (let i = 0; i < 4 && !(await page.locator('[data-testid=tut-next], [data-testid^=tut-amt-]').count()); i++) {
    await expect(page.locator('[data-testid=prelearn]')).toHaveCount(0);
    await page.click('[data-testid=ac-next]');
  }
  await expect(page.locator('[data-testid=tut-next]')).toBeVisible(); // the investment tutorial follows directly
  await expect(page.locator('[data-testid=prelearn]')).toHaveCount(0);
});
