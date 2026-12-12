// v6 final (2026-12-12): old-save migration with backup, several ways to solve the same puzzle, evolution / Mira-Link in
// the puzzle. Test build (state injection only to make the starting save). Screenshots → artifacts/screenshots/v6final/.
import { test, expect, type Page } from '@playwright/test';
import { boot, save, type W } from './v5save';
import { playBoard3, playPuzzle6, type Pattern } from './v6final';
import { EARLY } from '../../src/content/v6/early';

const SHOTS = 'artifacts/screenshots/v6final';
const get = (page: Page) => page.evaluate(() => (window as unknown as W).__MW.store.get().save);
const open = (page: Page, screen: string, p: unknown) => page.evaluate(([s, x]) => (window as unknown as W).__MW.openScreen(s as string, x), [screen, p] as const);
const allRecords = (id: 'stage01') => [...new Set(Object.values(EARLY[id].src).flatMap((x) => x.ids))];
const q1 = (phase: number, extra: Record<string, unknown> = {}) => ({ ver: 51, quests: { stage01: { phase, talked: allRecords('stage01').filter((x) => x.startsWith('t_')), found: allRecords('stage01'), settled: [], arrows: [], plan: [], runs: [], passed: false, advanced: [], discoveries: [], ...extra } }, missions: {}, hints: {}, lab: {}, research: [], links: [], after: {}, bossReads: {}, attempts: [], linkExp: {} });
const OWNED = ['agri', 'aqua', 'friz', 'logi', 'tech', 'ener'];

test.describe.configure({ timeout: 120_000 });

for (const pattern of ['plain', 'helpers', 'two-on-one'] as Pattern[]) {
  test(`第1地域：同じ課題を別の解き方（${pattern}）でも解決できる（3列ボード → 解決パズル）`, async ({ page }) => {
    await boot(page, save({ ids: OWNED, flags: { 's1.board': false }, v5: q1(2) }));
    await open(page, 'quest5', { stage: 'stage01' });
    await playBoard3(page, 'stage01');
    const plan = await playPuzzle6(page, 'stage01', OWNED, pattern);
    await page.screenshot({ path: `${SHOTS}/s1_pattern_${pattern}.png` });
    const s = await get(page);
    const r = s.v6.regions.stage01;
    expect(r.approved.reason).toBeTruthy();
    const helpers = Object.values(r.approved.helpers ?? {}).flat().length;
    if (pattern === 'plain') expect(helpers).toBe(0);
    else expect(helpers).toBeGreaterThan(0);
    if (pattern === 'two-on-one') expect(Object.values(r.approved.helpers ?? {}).some((l) => (l as string[]).length === 2)).toBe(true);
    expect(r.approved.placed).toEqual(plan.placed);
    expect(s.v5.quests.stage01.phase).toBeGreaterThanOrEqual(4); // on to the logistics line
  });
}

test('パズル：同じ原因の主担当と協力でミラリンクが光る（未解放は理由つきで☆）・進化したミラモンは印がつく', async ({ page }) => {
  // without the link: ☆ locked, with the reason
  await boot(page, save({ ids: OWNED, v5: q1(3) }));
  await open(page, 'quest5', { stage: 'stage01' });
  await expect(page.getByTestId('puzzle6')).toBeVisible();
  await page.click('[data-testid=p6-piece-agri]'); await page.click('[data-testid=p6-slot-produce]');
  await page.click('[data-testid=p6-piece-aqua]'); await page.click('[data-testid=p6-help-produce-0]');
  await expect(page.getByTestId('p6-link-produce-agri-aqua')).toHaveAttribute('data-state', 'locked');
  await expect(page.getByTestId('p6-link-produce-agri-aqua')).toContainText('解放');
  // with the link unlocked in the lab, and the helper (aqua) evolved: a skilled helper adds a little more (up to the cap)
  const s0 = save({ ids: OWNED, techs: ['agri-aqua'], v5: q1(3) }) as Record<string, any>;
  s0.monsters.aqua.form = 2;
  await boot(page, s0);
  await open(page, 'quest5', { stage: 'stage01' });
  await page.click('[data-testid=p6-piece-agri]'); await page.click('[data-testid=p6-slot-produce]');
  await page.click('[data-testid=p6-piece-aqua]'); await page.click('[data-testid=p6-help-produce-0]');
  await expect(page.getByTestId('p6-link-produce-agri-aqua')).toHaveAttribute('data-state', 'active');
  await expect(page.locator('[data-testid=p6-piece-aqua] .p6-evo, [data-testid=p6-help-produce-0] .p6-evo').first()).toBeVisible();
  await page.screenshot({ path: `${SHOTS}/s1_link_evo.png` });
  // run: the result lists what the helper / evolution / link added
  await page.click('[data-testid=p6-piece-friz]'); await page.click('[data-testid=p6-slot-store]');
  await page.click('[data-testid=p6-piece-logi]'); await page.click('[data-testid=p6-slot-deliver]');
  await page.click('[data-testid=p6-pred-yes]'); await page.click('[data-testid=p6-run]');
  await expect(page.getByTestId('p6-contrib')).toContainText('ミラリンク');
  await expect(page.getByTestId('p6-contrib')).toContainText('進化');
});

test('古いセーブ（v6 final 以前）：鍵を持つ地域は仲間・お金・作戦を残して新しいボードへ移る。移行前のセーブは別に保存される', async ({ page }) => {
  const old = save({ ids: OWNED, preV6f: true, approved: { stage01: { stage: 'stage01', team: ['agri', 'logi', 'friz'], techs: [], plan: {}, score: {}, usedActions: [], at: 1 } }, v5: q1(3) }) as Record<string, any>;
  old.mira = 1234;
  old.monsters.agri.form = 2;
  await boot(page, old);
  const s = await get(page);
  expect(s.flags['v6f.early']).toBe(true);
  expect(s.v5.quests.stage01.phase).toBe(4); // a step was inserted before the plan
  expect(s.v6.regions.stage01.migrated).toBe(true);
  expect(s.v6.regions.stage01.edges.length).toBeGreaterThan(0);
  expect(s.mira).toBe(1234);
  expect(s.monsters.agri.form).toBe(2);
  expect(Object.keys(s.monsters).sort()).toEqual([...OWNED].sort());
  const backup = await page.evaluate(() => localStorage.getItem('miramon-world/save/v1.before-v6final'));
  expect(backup).toBeTruthy();
  expect(JSON.parse(backup!).mira).toBe(1234);
  // the board can be redone if the player wants; the puzzle can be skipped
  await open(page, 'quest5', { stage: 'stage01' });
  await page.click('[data-testid=q5-phase-2]');
  await expect(page.getByTestId('early-redo')).toBeVisible();
  await page.screenshot({ path: `${SHOTS}/migrated_board.png` });
  await page.click('[data-testid=q5-phase-3]');
  await expect(page.getByTestId('early-puzzle-skip')).toBeVisible();
});

test('古いセーブ：鍵のない地域はボードからやり直す（集めた記録・仲間は残る）。2回目の読み込みでは移行しない', async ({ page }) => {
  const old = save({ ids: OWNED, preV6f: true, v5: q1(5) }) as Record<string, any>;
  await boot(page, old);
  let s = await get(page);
  expect(s.v5.quests.stage01.phase).toBe(2);
  expect(s.v5.quests.stage01.found.length).toBe(allRecords('stage01').length);
  await open(page, 'quest5', { stage: 'stage01' });
  await expect(page.getByTestId('board3')).toBeVisible();
  // reload: no second migration, the backup is not overwritten
  const b1 = await page.evaluate(() => localStorage.getItem('miramon-world/save/v1.before-v6final'));
  await page.reload();
  await page.click('[data-testid=btn-continue]');
  s = await get(page);
  expect(s.v5.quests.stage01.phase).toBe(2);
  expect(await page.evaluate(() => localStorage.getItem('miramon-world/save/v1.before-v6final'))).toBe(b1);
});

test('第4地域クリア後：発展ミッション（任意）— 協力2体・別の日・別の主担当で達成、報酬は1回だけ。クリアはそのまま', async ({ page }) => {
  test.setTimeout(240_000);
  const { playRegion, save6 } = await import('./v6kit');
  await boot(page, save6(['agri', 'aqua', 'friz', 'logi']));
  await playRegion(page, 'stage04', 'stage04', { shots: false });
  await open(page, 'quest6', { stage: 'stage04' });
  await page.click('[data-testid=s6-advanced]');
  await expect(page.getByTestId('adv6')).toBeVisible();
  const owned = Object.keys((await get(page)).monsters);
  await playPuzzle6(page, 'stage04', owned, 'two-on-one', undefined, true);
  await expect(page.getByTestId('adv6-team')).toHaveAttribute('data-done', '1');
  const m0 = (await get(page)).mira;
  await page.click('[data-testid=adv6-claim-team]');
  await expect(page.getByTestId('adv6-claim-team')).toHaveCount(0);
  const s = await get(page);
  expect(s.mira).toBe(m0 + 100);
  expect(s.v6.regions.stage04.step).toBe('done');
  expect(s.stages.stage04).toBe('cleared');
  await page.screenshot({ path: `${SHOTS}/s4_advanced.png` });
});
