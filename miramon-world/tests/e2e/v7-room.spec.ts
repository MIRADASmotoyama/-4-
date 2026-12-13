// v7 (2026-12-13): the hero's room and the training games, through clicks on the test build (state injection only to
// make the starting save). room → game select → 6 games / 13 quizzes → result → room, for all 12 Miramon.
// Screenshots → artifacts/screenshots/v7/.
import { test, expect, type Page } from '@playwright/test';
import { boot, save, type W } from './v5save';
import { smallTargets } from './v6kit';
import { BOND_ORDER, bondPack } from './v7data';
import { playQuizzes, playShort, playShortWrong, playSig } from './v7kit';

const SHOTS = 'artifacts/screenshots/v7';
const get = (page: Page) => page.evaluate(() => (window as unknown as W).__MW.store.get().save);
const ui = (page: Page) => page.evaluate(() => (window as unknown as W).__MW.store.get().ui);
const T = (id: string) => `[data-testid="${id}"]`;
const ALL = [...BOND_ORDER];
const townSave = (ids: string[], extra: Record<string, unknown> = {}) => ({ ...save({ ids, cleared: ['stage01'], stage: 'stage02' }), location: { map: 'town', x: 560, y: 880 }, ...extra });

async function enterRoom(page: Page) {
  await page.click(T('btn-menu'));
  await page.click(T('menu-room'));
  await expect(page.getByTestId('room')).toBeVisible();
}
async function skipGuide(page: Page) {
  if (await page.getByTestId('room-guide').isVisible()) { await page.click(T('room-guide-next')); await page.click(T('room-guide-close')); }
}

test.describe.configure({ timeout: 300_000 });
test.use({ actionTimeout: 15_000 });

test('部屋：初回の案内 → 相棒と最初のゲーム → 親密度と経験値 → 部屋 → 冒険の同じ場所へ（二重報酬なし）', async ({ page }) => {
  await boot(page, townSave(['tech', 'agri']));
  const before = await get(page);
  await enterRoom(page);
  await expect(page.getByTestId('room-guide')).toBeVisible();
  await page.screenshot({ path: `${SHOTS}/room_01_guide.png` });
  await page.click(T('room-guide-next'));
  await page.screenshot({ path: `${SHOTS}/room_02_guide_partner.png` });
  await page.click(T('room-guide-play'));
  await expect(page.getByTestId('short7')).toBeVisible();
  const g = bondPack('tech').games[0];
  await page.click(T('r7-pred-ok'));
  await page.screenshot({ path: `${SHOTS}/room_03_first_game.png` });
  await playShort(page, g, 0);
  await expect(page.getByTestId('r7-success')).toBeVisible();
  await expect(page.getByTestId('r7-pay-bond')).toHaveText(/親密度 \+5/);
  await expect(page.getByTestId('r7-pay-exp')).toHaveText(/経験値 \+20/);
  await page.click(T('r7-reflect-1'));
  await expect(page.getByTestId('r7-reflect-done')).toBeVisible();
  await page.screenshot({ path: `${SHOTS}/room_04_result.png` });
  let s = await get(page);
  expect(s.bond.bond.tech).toBe(6);
  expect(s.monsters.tech.exp).toBe(before.monsters.tech.exp + 23);
  // the same case again: practice is free, no second reward
  await page.click(T('s7-again'));
  await playShort(page, g, 0);
  await expect(page.getByTestId('r7-pay')).toContainText('もう受け取った');
  // back to the room → the card shows the bond
  await page.click(T('train-close'));
  await expect(page.getByTestId('room')).toBeVisible();
  await page.click(T('room-mon-tech'));
  await expect(page.getByTestId('room-bond')).toHaveText(/親密度 6/);
  await page.screenshot({ path: `${SHOTS}/room_05_moncard.png` });
  await page.click(T('room-sheet-close'));
  // reload → the reward is not paid again, the guide is not shown again
  await page.reload(); await page.click(T('btn-continue')); await page.waitForTimeout(600);
  s = await get(page);
  expect(s.bond.bond.tech).toBe(6);
  await enterRoom(page);
  await expect(page.getByTestId('room-guide')).toBeHidden();
  // leave: the adventure continues at the same place
  const loc = (await get(page)).location;
  await page.click(T('room-spot-map'));
  await page.click(T('room-leave'));
  await expect(page.getByTestId('room')).toBeHidden();
  const u = await ui(page);
  expect(u.overlay).toBeNull();
  expect(u.screen).toBe('explore');
  const after = (await get(page)).location;
  expect([after.map, Math.round(after.x / 10), Math.round(after.y / 10)]).toEqual([loc.map, Math.round(loc.x / 10), Math.round(loc.y / 10)]);
});

test('部屋：すべての入口（家具10か所＋上のボタン）が開き、部屋にもどれる・タップ領域44px以上', async ({ page }) => {
  await boot(page, townSave(['ener', 'logi', 'aqua', 'tech'], { bond: { bond: {}, cases: {}, quiz: {}, ledger: [], carpet: [], roomGuide: true } }));
  await enterRoom(page);
  await page.screenshot({ path: `${SHOTS}/room_pc.png` });
  const small: string[] = await smallTargets(page);
  expect(small).toEqual([]);
  // the picture keeps its aspect ratio (contain)
  const box = await page.getByTestId('room-frame').boundingBox();
  expect(Math.abs(box!.width / box!.height - 1672 / 941)).toBeLessThan(0.01);
  const expectOpen: Record<string, string> = { desk: 'room-desk', shelf: 'zukan', back: 'room-keepsakes', board: 'notebook', chest: 'bag', device: 'lab', map: 'room-depart', bed: 'room-bed', cushion: 'room-cushion', carpet: 'room-carpet' };
  for (const [spot, id] of Object.entries(expectOpen)) {
    for (const how of ['spot', 'btn']) {
      // the carpet area is shared with the monsters standing on it: tap its free corner
      if (how === 'spot' && spot === 'carpet') await page.getByTestId('room-spot-carpet').click({ position: { x: 20, y: 20 } });
      else await page.click(T(`room-${how}-${spot}`));
      const u = await ui(page);
      if (id.startsWith('room-')) {
        await expect(page.getByTestId(id)).toBeVisible();
        if (how === 'spot') await page.screenshot({ path: `${SHOTS}/room_spot_${spot}.png` });
        await page.click(T('room-sheet-close'));
      } else {
        expect(u.overlay).toBe(id);
        if (how === 'spot') await page.screenshot({ path: `${SHOTS}/room_spot_${spot}.png` });
        await page.evaluate(() => (window as unknown as { __MW: { closeOverlay: () => void } }).__MW.closeOverlay());
      }
      await expect(page.getByTestId('room')).toBeVisible();
    }
  }
  expect((await get(page)).location.map).toBe('town');
  // the carpet shows owned monsters only (max 3), the cushion changes them
  await expect(page.locator('.rm-mon')).toHaveCount(3);
  await page.click(T('room-btn-cushion'));
  await page.click(T('room-carpet-tech'));
  await page.click(T('room-sheet-close'));
  await expect(page.getByTestId('room-mon-tech')).toBeVisible();
});

test('部屋：家のドアから入れる（相棒と出会った後）・借りている仲間とは遊べない', async ({ page }) => {
  await boot(page, { ...townSave(['agri', 'gear']), monsters: { agri: { id: 'agri', level: 3, exp: 0, form: 1, obtainedAt: 1 }, gear: { id: 'gear', level: 3, exp: 0, form: 1, obtainedAt: 1, borrowed: true } } });
  await page.evaluate(() => (window as unknown as { __MW: { bus: { emit: (e: string, p: unknown) => void } } }).__MW.bus.emit('interact', { id: 'door_house' }));
  await expect(page.getByTestId('room')).toBeVisible();
  await skipGuide(page);
  await expect(page.getByTestId('room-mon-gear')).toHaveCount(0);
  await page.evaluate(() => (window as unknown as W).__MW.openScreen('train', { mon: 'gear' }));
  await expect(page.getByTestId('train-locked')).toBeVisible();
});

for (const mon of ALL) {
  test(`育成：${mon} の6ゲーム（ショート5＋代表）と13問 → 結果 → 部屋`, async ({ page }) => {
    await boot(page, townSave(ALL, { bond: { bond: {}, cases: {}, quiz: {}, ledger: [], carpet: [mon], roomGuide: true } }));
    await enterRoom(page);
    await page.click(T(`room-mon-${mon}`));
    await page.click(T('room-play'));
    await expect(page.getByTestId('train')).toHaveAttribute('data-mon', mon);
    if (mon === 'tech') await page.screenshot({ path: `${SHOTS}/train_select.png` });
    const pack = bondPack(mon);
    // 5 short games: 初級 → 応用 (one wrong try first where the board allows it)
    for (let gi = 0; gi < pack.games.length; gi++) {
      const g = pack.games[gi];
      await page.click(T(`train-game-${gi}`));
      if (await playShortWrong(page, g, 0)) {
        await expect(page.getByTestId('r7-retry')).toBeVisible();
        await page.click(T('s7-retry')); await page.click(T('s7-reset'));
      }
      await playShort(page, g, 0);
      await expect(page.getByTestId('r7-success')).toBeVisible();
      if (gi === 0) await page.screenshot({ path: `${SHOTS}/short_${mon}_${g.type}_result.png` });
      await page.click(T('s7-next'));
      await playShort(page, g, 1);
      await expect(page.getByTestId('r7-success')).toBeVisible();
      await page.click(T('s7-back'));
    }
    // the signature game: 初級 and 応用 with the reference plan; the failure plan says 「おしい」 with a hint
    await page.click(T('train-sig'));
    const [c1, c2] = pack.signature;
    await playSig(page, c1, c1.exampleFailure);
    await expect(page.getByTestId('r7-retry')).toBeVisible();
    await expect(page.getByTestId('r7-retry')).toContainText('ヒント');
    await page.screenshot({ path: `${SHOTS}/sig_${mon}_fail.png` });
    await page.click(T('sig7-retry')); await page.click(T('sig7-reset'));
    await playSig(page, c1, c1.exampleSolution);
    await expect(page.getByTestId('r7-success')).toBeVisible();
    await page.screenshot({ path: `${SHOTS}/sig_${mon}_success.png` });
    await page.click(T('sig7-next'));
    await playSig(page, c2, c2.exampleSolution);
    await expect(page.getByTestId('r7-success')).toBeVisible();
    await page.click(T('sig7-back'));
    await playQuizzes(page, mon);
    await page.click(T('quiz7-back'));
    // all 12 conditions cleared; bond: 12 × (2+3) + 13 quizzes × 1 = 73
    const s = await get(page);
    const cases = [...pack.games.flatMap((g) => g.cases.map((c) => c.id)), ...pack.signature.map((c) => c.id)];
    expect(cases.every((id) => s.bond.cases[id]?.success)).toBe(true);
    expect(pack.quizzes.every((q) => s.bond.quiz[q.id]?.correct)).toBe(true);
    expect(s.bond.bond[mon]).toBe(73);
    expect(s.bond.active ?? null).toBeNull();
    await page.click(T('train-close'));
    await expect(page.getByTestId('room')).toBeVisible();
  });
}

test('育成：とちゅうでやめても、続きから再開できる（セーブ→再読みこみ）', async ({ page }) => {
  await boot(page, townSave(['ener'], { bond: { bond: {}, cases: {}, quiz: {}, ledger: [], carpet: [], roomGuide: true } }));
  await enterRoom(page);
  await page.click(T('room-mon-ener')); await page.click(T('room-play')); await page.click(T('train-sig'));
  await page.click(T('g7-charge-plus')).catch(() => {});
  await page.click(T('g7-period-go'));
  await page.evaluate(() => (window as unknown as { __MW: { saveNow?: () => void; store: { get: () => unknown } } }).__MW);
  await page.click(T('train-close'));
  await page.click(T('room-btn-bed')); // save
  await page.reload(); await page.click(T('btn-continue')); await page.waitForTimeout(600);
  await enterRoom(page);
  await page.click(T('room-mon-ener')); await page.click(T('room-play'));
  await page.click(T('train-resume'));
  await expect(page.getByTestId('g7-period-res-0')).toBeVisible();
  await page.screenshot({ path: `${SHOTS}/resume.png` });
});
