// v4.1 E: 事前学習（投資タイムトラベル）— fiction notice on every page, profit example, "stable ≠ never down",
// 1,000-chip placement (tray / plus / minus / left), calculation order 預けた → % → 今回 → 結果,
// resume per era after closing, practice money separate from the real wallet, no network.
import { test, expect, type Page } from '@playwright/test';

const mon = (id: string) => ({ id, level: 3, exp: 0, form: 1, obtainedAt: 1 });
const save0 = {
  version: 1, createdAt: 1, updatedAt: 1, playTimeSec: 10, player: { name: 'ミラ太', gender: 'boy', hair: 'brown', jacket: 'red' },
  location: { map: 'town', x: 1800, y: 1500 }, partner: 'agri', companion: 'agri',
  monsters: { agri: mon('agri') }, seen: ['agri'],
  techs: [], clues: [], flags: { 'p.letter': true, 'p.starter': true, 'p.bag': true, 'p.cleared': true },
  stages: { prologue: 'cleared', stage01: 'open', stage02: 'locked', stage03: 'locked' }, stageBest: {}, mira: 100, items: {}, labDecor: [], opened: [], boards: {}, favorites: [],
};
const sv = (page: Page) => page.evaluate(() => (window as any).__MW.store.get().save);
const tid = (page: Page, id: string) => page.locator(`[data-testid=${id}]`);

async function openTrip(page: Page) {
  await page.evaluate(() => (window as any).__MW.openScreen('worksheet'));
  await page.click('[data-testid=ws-prelearn]');
  await expect(tid(page, 'prelearn')).toBeVisible();
}

async function answerQuiz(page: Page) {
  const a = await page.evaluate(() => (window as any).__MW.quizAnswer);
  await page.click(`[data-testid=quiz-opt-${a}]`);
  await page.click('[data-testid=quiz-next]');
}

test('事前学習：架空の注記・利益の例・チップ配置・計算の順番・時代ごとの再開・本物のお金と別', async ({ page }) => {
  const errors: string[] = [];
  const requests: string[] = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  page.on('request', (r) => { const u = new URL(r.url()); if (/^https?:$/.test(u.protocol) && !['localhost', '127.0.0.1'].includes(u.hostname)) requests.push(r.url()); });
  await page.goto('/');
  await page.evaluate((s) => { localStorage.clear(); localStorage.setItem('miramon-world/save/v1', JSON.stringify(s)); }, save0);
  await page.reload();
  await page.click('[data-testid=btn-continue]');
  await page.waitForTimeout(800);

  await openTrip(page);
  await expect(tid(page, 'pl-fiction')).toContainText('架空の歴史');
  await expect(tid(page, 'pl-profit')).toContainText('売上 100 − 費用 80 ＝ 利益 20');
  await expect(tid(page, 'pl-profit')).toContainText('利益 5');
  await page.click('[data-testid=pl-next]'); // intro0 → intro1
  await expect(tid(page, 'pl-fiction')).toBeVisible();
  await page.click('[data-testid=pl-next]'); // → era
  await expect(tid(page, 'pl-era-title')).toContainText('ミラタウンができたころ');
  await page.click('[data-testid=pl-next]'); // → talk
  await expect(tid(page, 'pl-notsafe')).toContainText('ぜったいへらない');
  await expect(tid(page, 'pl-fiction')).toBeVisible();
  await page.click('[data-testid=pl-next]'); // → alloc

  // 3,000 = three 1,000 chips in the tray
  await expect(tid(page, 'pl-left')).toContainText('のこり 3');
  await expect(page.locator('[data-testid=pl-tray] .pl-chip')).toHaveCount(3);
  await expect(tid(page, 'pl-go')).toBeDisabled();
  await page.click('[data-testid=pl-plus-a]');
  await page.click('[data-testid=pl-plus-a]');
  await expect(page.locator('[data-testid=pl-chips-a] .pl-chip')).toHaveCount(2);
  await expect(tid(page, 'pl-amt-a')).toContainText('2,000');
  await page.click('[data-testid=pl-minus-a]');
  await page.click('[data-testid=pl-plus-b]');
  await page.click('[data-testid=pl-plus-s]');
  await expect(tid(page, 'pl-left')).toContainText('のこり 0');
  await expect(tid(page, 'pl-plus-a')).toBeDisabled();
  await expect(page.locator('[data-testid=pl-tray] .pl-chip')).toHaveCount(0);
  await page.click('[data-testid=pl-go]');

  // result: 預けた → % → 今回 → 結果, in that order
  const calcA = (await tid(page, 'pl-calc-a').innerText()).replace(/\s+/g, ' ');
  const order = ['預けた 1,000', '+50%', '今回 +500', '→ 1,500'].map((x) => calcA.indexOf(x));
  expect(order.every((i) => i >= 0)).toBe(true);
  expect([...order].sort((x, y) => x - y)).toEqual(order);
  await expect(tid(page, 'pl-calc-b')).toContainText('+20%');
  await expect(tid(page, 'pl-calc-s')).toContainText('±0%');
  await page.click('[data-testid=pl-next]'); // → why
  await answerQuiz(page);
  await expect(tid(page, 'pl-era-title')).toContainText('大かんばつ');
  await expect(tid(page, 'pl-money')).toContainText('3,700');

  // saved per era; the real wallet is untouched
  let s = await sv(page);
  expect(s.v4.worksheet.prog.k).toBe(1);
  expect(s.v4.worksheet.prog.money).toBe(3700);
  expect(s.mira).toBe(100);

  // close and reopen → continue from era 2 with 3,700
  await page.evaluate(() => (window as any).__MW.closeOverlay());
  await page.waitForTimeout(300);
  await openTrip(page);
  await expect(tid(page, 'pl-resume')).toContainText('時代 2 からつづける');
  await page.click('[data-testid=pl-resume]');
  await expect(tid(page, 'pl-era-title')).toContainText('大かんばつ');
  await expect(tid(page, 'pl-money')).toContainText('3,700');

  // era 2, then era 3 checks the −10% business
  await page.click('[data-testid=pl-next]');
  await page.click('[data-testid=pl-next]');
  await page.click('[data-testid=pl-split]');
  await page.click('[data-testid=pl-go]');
  await page.click('[data-testid=pl-next]');
  await answerQuiz(page);
  await page.click('[data-testid=pl-next]');
  await page.click('[data-testid=pl-next]');
  await page.click('[data-testid=pl-split]');
  await page.click('[data-testid=pl-go]');
  await expect(tid(page, 'pl-calc-b')).toContainText('-10%');

  s = await sv(page);
  expect(s.mira).toBe(100);
  await page.screenshot({ path: 'artifacts/screenshots/v41-prelearn/era3_result.png' });
  expect(errors).toEqual([]);
  expect(requests).toEqual([]);
});

test('事前学習：「はじめから」で途中の記録が消え、3,000 から始まる', async ({ page }) => {
  await page.goto('/');
  const s = JSON.parse(JSON.stringify(save0));
  s.v4 = { worksheet: { prog: { k: 2, money: 4100, rows: [] } } };
  await page.evaluate((x) => { localStorage.clear(); localStorage.setItem('miramon-world/save/v1', JSON.stringify(x)); }, s);
  await page.reload();
  await page.click('[data-testid=btn-continue]');
  await page.waitForTimeout(800);
  await openTrip(page);
  await expect(tid(page, 'pl-resume')).toContainText('時代 3 からつづける');
  await page.click('[data-testid=pl-restart]');
  await expect(tid(page, 'pl-profit')).toBeVisible();
  await expect(tid(page, 'pl-money')).toContainText('3,000');
  expect((await sv(page)).v4.worksheet?.prog).toBeFalsy();
});
