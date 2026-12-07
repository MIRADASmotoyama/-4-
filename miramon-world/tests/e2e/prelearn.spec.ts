// 12/07: investment targets are Miramon businesses; the practice time-travel (事前学習) comes before the first purchase.
import { test, expect, type Page } from '@playwright/test';
import { stepPrelearn } from './helpers';

const mon = (id: string) => ({ id, level: 3, exp: 0, form: 1, obtainedAt: 1 });
const save0 = {
  version: 1, createdAt: 1, updatedAt: 1, playTimeSec: 10, player: { name: 'テスト', gender: 'boy', hair: 'brown', jacket: 'red' },
  location: { map: 'town', x: 1800, y: 1500 }, partner: 'agri', companion: 'agri',
  monsters: { agri: mon('agri'), aqua: mon('aqua') }, seen: ['agri', 'aqua'],
  techs: [], clues: [], flags: { 'p.letter': true, 'p.starter': true, 'p.bag': true, 'p.cleared': true },
  stages: { prologue: 'cleared', stage01: 'cleared', stage02: 'open', stage03: 'locked' }, stageBest: {}, mira: 100, items: {}, labDecor: [], opened: [], boards: {}, favorites: [],
};
const sv = (page: Page) => page.evaluate(() => (window as any).__MW.store.get().save);

test('投資＝ミラモンの事業／事前学習を終えるまで買えない／終えると買える（記録は1回）', async ({ page }) => {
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
  await expect(page.locator('[data-testid=buy-farm]')).toBeDisabled();

  await page.click('[data-testid=inv-prelearn]');
  await expect(page.locator('[data-testid=prelearn]')).toBeVisible();
  await expect(page.locator('[data-testid=pl-money]')).toContainText('3,000');
  for (let i = 0; i < 60 && !(await page.locator('[data-testid=pl-final]').count()); i++) {
    if (await page.locator('[data-testid=quiz]').count()) {
      // inline quiz: every option is visible inside the panel
      await expect(page.locator('[data-testid=quiz-opt-2]')).toBeVisible();
      const a = await page.evaluate(() => (window as any).__MW.quizAnswer);
      await page.click(`[data-testid=quiz-opt-${a}]`);
      await page.click('[data-testid=quiz-next]');
      continue;
    }
    await stepPrelearn(page);
  }
  // split every era evenly → 4,400 (same as the unit test)
  await expect(page.locator('[data-testid=pl-final]')).toContainText('4,400');
  await page.click('[data-testid=pl-done]');
  await expect(page.locator('[data-testid=prelearn]')).toHaveCount(0);

  await page.evaluate(() => (window as any).__MW.openScreen('invest'));
  await expect(page.locator('[data-testid=buy-farm]')).toBeEnabled();
  await page.click('[data-testid=buy-farm]');
  await page.click('[data-testid=inv-confirm-ok]');
  await expect(page.locator('[data-testid=inv-cash]')).toContainText('2,000');
  const s = await sv(page);
  expect(s.v4.processed.filter((x: string) => x === 'prelearn:done').length).toBe(1);
  // practice money never reaches the real wallets
  expect(s.mira).toBe(100);
  expect(errors).toEqual([]);
});

test('企業紹介：タイムトラベラーの帯と「ミラモンでいうと」（紹介のみ・投資対象ではない）', async ({ page }) => {
  await page.goto('/');
  await page.evaluate((s) => { localStorage.clear(); localStorage.setItem('miramon-world/save/v1', JSON.stringify(s)); }, save0);
  await page.reload();
  await page.click('[data-testid=btn-continue]');
  await page.waitForTimeout(1000);
  await page.evaluate(() => (window as any).__MW.openScreen('afterClear', { stage: 'stage01' }));
  for (let i = 0; i < 6 && !(await page.locator('[data-testid=ac-timetravel]').count()); i++) await page.click('[data-testid=ac-next]');
  await expect(page.locator('[data-testid=ac-timetravel]')).toContainText('投資の対象ではありません');
  await expect(page.locator('[data-testid^=co-mon-]').first()).toContainText('ミラモンでいうと');
});
