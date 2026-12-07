// 12/07 授業ワークシート (in-game): menu → practice trip → journey record filled automatically → choose a business →
// write the reason → kept on this device only (no network), real money untouched, printable copy.
import { test, expect, type Page } from '@playwright/test';
import { stepPrelearn } from './helpers';

const mon = (id: string) => ({ id, level: 3, exp: 0, form: 1, obtainedAt: 1 });
// before the first region is saved: the worksheet and its practice trip are usable in a lesson at any point
const save0 = {
  version: 1, createdAt: 1, updatedAt: 1, playTimeSec: 10, player: { name: 'ミラ太', gender: 'boy', hair: 'brown', jacket: 'red' },
  location: { map: 'town', x: 1800, y: 1500 }, partner: 'agri', companion: 'agri',
  monsters: { agri: mon('agri') }, seen: ['agri'],
  techs: [], clues: [], flags: { 'p.letter': true, 'p.starter': true, 'p.bag': true, 'p.cleared': true },
  stages: { prologue: 'cleared', stage01: 'open', stage02: 'locked', stage03: 'locked' }, stageBest: {}, mira: 100, items: {}, labDecor: [], opened: [], boards: {}, favorites: [],
};
const sv = (page: Page) => page.evaluate(() => (window as any).__MW.store.get().save);

test('授業ワークシート：事前学習の結果が自動で入り、事業を選んで理由を書ける（端末内のみ）', async ({ page }) => {
  const errors: string[] = [];
  const requests: string[] = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  await page.goto('/');
  await page.evaluate((s) => { localStorage.clear(); localStorage.setItem('miramon-world/save/v1', JSON.stringify(s)); }, save0);
  await page.reload();
  await page.click('[data-testid=btn-continue]');
  await page.waitForTimeout(1000);
  page.on('request', (r) => { const u = new URL(r.url()); if (/^https?:$/.test(u.protocol) && !['localhost', '127.0.0.1'].includes(u.hostname)) requests.push(r.url()); });

  await page.click('[data-testid=btn-menu]');
  await page.click('[data-testid=menu-worksheet]');
  await expect(page.locator('[data-testid=worksheet]')).toBeVisible();
  await expect(page.locator('[data-testid=ws-name]')).toContainText('ミラ太');
  await expect(page.locator('[data-testid=ws-trip-empty]')).toBeVisible();

  // ① ② come from the practice trip
  await page.click('[data-testid=ws-prelearn]');
  await expect(page.locator('[data-testid=prelearn]')).toBeVisible();
  for (let i = 0; i < 60 && (await page.locator('[data-testid=prelearn]').count()); i++) {
    if (await page.locator('[data-testid=quiz]').count()) {
      const a = await page.evaluate(() => (window as any).__MW.quizAnswer);
      await page.click(`[data-testid=quiz-opt-${a}]`);
      await page.click('[data-testid=quiz-next]');
      continue;
    }
    await stepPrelearn(page);
  }
  await expect(page.locator('[data-testid=ws-trip] tr')).toHaveCount(4);
  await expect(page.locator('[data-testid=ws-result]')).toContainText('4,200');
  await expect(page.locator('[data-testid=ws-result]')).toContainText('ふえた');

  // ④ choose a Miramon business, ⑤ write the reason
  await page.click('[data-testid=ws-pick-water]');
  await expect(page.locator('[data-testid=ws-picked]')).toContainText('アクアモンの「水とどけ」事業');
  const reason = page.locator('[data-testid="write-write:ws.reason"]');
  await reason.locator('[data-testid=write-text]').fill('雨が少ない年がまたくるかもしれないから、水とどけ事業が必要だと思ったから');
  await reason.locator('[data-testid=write-save]').click();
  await expect(page.locator('[data-testid=ws-print-copy]')).toContainText('雨が少ない年');
  await expect(page.locator('[data-testid=ws-print-copy]')).toContainText('アクアモンの「水とどけ」事業');

  const s = await sv(page);
  expect(s.v4.worksheet.pick).toBe('water');
  expect(s.v4.worksheet.trip.length).toBe(4);
  expect(s.v4.log['write:ws.reason'].stage).toBe('lesson');
  expect(s.mira).toBe(100); // practice money never reaches the real wallets
  expect(s.v4.invest.cash).toBe(0);

  // kept after a reload (this device only)
  await page.evaluate(() => (window as any).__MW.closeOverlay());
  await page.click('[data-testid=btn-menu]');
  await page.click('[data-testid=btn-save]');
  await page.reload();
  await page.click('[data-testid=btn-continue]');
  await page.waitForTimeout(800);
  await page.evaluate(() => (window as any).__MW.openScreen('worksheet'));
  await expect(page.locator('[data-testid=ws-pick-water]')).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('[data-testid="write-write:ws.reason"] [data-testid=write-text]')).toHaveValue(/雨が少ない年/);
  expect(requests).toEqual([]);
  expect(errors).toEqual([]);
});

test('ウェブ版ワークシート：預け方を入れると結果が出て、ブラウザ内に保存。ゲームの記録も読みこめる', async ({ page }) => {
  const errors: string[] = [];
  const outside: string[] = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  page.on('request', (r) => { const u = new URL(r.url()); if (/^https?:$/.test(u.protocol) && !['localhost', '127.0.0.1'].includes(u.hostname)) outside.push(r.url()); });
  await page.goto('/worksheet.html');
  await page.evaluate(() => localStorage.clear());
  await page.reload();
  await page.fill('#name', 'ミラ子');
  // split every era 1/1/1 (the last era has 4 units → 1/1/2), like the game's 「分けてみる」
  const plan = [[1, 1, 1], [1, 1, 1], [1, 1, 1], [1, 1, 2]];
  for (let i = 0; i < 4; i++) {
    const keys = ['a', 'b', 's'];
    for (let k = 0; k < 3; k++) for (let n = 0; n < plan[i][k]; n++) await page.click(`[data-t="plus-${i}-${keys[k]}"]`);
    await expect(page.locator(`[data-t="era-res-${i}"]`)).not.toContainText('この時代の結果'); // no peeking before deciding
    await page.click(`[data-t="go-${i}"]`);
    await expect(page.locator(`[data-t="era-res-${i}"]`)).toContainText('この時代の結果');
  }
  await expect(page.locator('#result')).toContainText('4,200'); // same as the game (plStrategy('split'))
  await expect(page.locator('#result')).toContainText('ふえた');
  // redo era 4 → its result is hidden again, then decide again
  await page.click('[data-t="redo-3"]');
  await expect(page.locator('#result')).not.toContainText('4,200');
  await page.click('[data-t="go-3"]');
  await expect(page.locator('#result')).toContainText('4,200');
  await page.fill('[data-t="why-1"]', '水が足りないから安定も入れた');
  await page.check('[data-t="pick-water"]');
  await page.fill('#reason', '水が必要な未来がくるから');
  await page.reload();
  await expect(page.locator('#name')).toHaveValue('ミラ子');
  await expect(page.locator('#result')).toContainText('4,200');
  await expect(page.locator('[data-t="why-1"]')).toHaveValue('水が足りないから安定も入れた');
  await expect(page.locator('[data-t="pick-water"]')).toBeChecked();
  await expect(page.locator('#reason')).toHaveValue('水が必要な未来がくるから');

  // import from the game save on the same device
  await page.evaluate(() => {
    localStorage.removeItem('miramon-world/worksheet-web/v1');
    localStorage.setItem('miramon-world/save/v1', JSON.stringify({ player: { name: 'ゲーム太' }, v4: { worksheet: { pick: 'electric', trip: [
      { era: '1', before: 3000, after: 4500, a: 3, b: 0, s: 0 }, { era: '2', before: 4500, after: 4900, a: 0, b: 4, s: 0 },
      { era: '3', before: 4900, after: 5300, a: 0, b: 4, s: 0 }, { era: '4', before: 5300, after: 7300, a: 0, b: 5, s: 0 }] }, log: { 'write:ws.reason': { writtenText: 'ゲームで書いた理由' } } } }));
  });
  await page.reload();
  await page.click('#btn-game');
  await expect(page.locator('#name')).toHaveValue('ゲーム太');
  await expect(page.locator('[data-t="pick-electric"]')).toBeChecked();
  await expect(page.locator('#reason')).toHaveValue('ゲームで書いた理由');
  // this record was made with the numbers before v4.1 (era 3 れいぞう倉庫 +10%): eras 1–3 still fit and show their result,
  // era 4 now has 4 chips (not 5), so it is cleared and the child places it again — never a negative 「のこり」
  await expect(page.locator('#msg')).toContainText('時代 4 からは数字が変わった');
  await expect(page.locator('[data-t="era-res-2"]')).toContainText('→');
  await expect(page.locator('[data-t="era-res-3"]')).toContainText('のこり 4 こ');
  await expect(page.locator('[data-t="era-res-3"]')).not.toContainText('-');
  for (let n = 0; n < 4; n++) await page.click('[data-t="plus-3-b"]');
  await page.click('[data-t="go-3"]');
  await expect(page.locator('[data-t="era-res-3"]')).toContainText('→');
  // download a filled copy (stays on this device)
  const [dl] = await Promise.all([page.waitForEvent('download'), page.click('#btn-file')]);
  expect(dl.suggestedFilename()).toMatch(/^miramon_worksheet_.*\.html$/);
  expect(outside).toEqual([]);
  expect(errors).toEqual([]);
});
