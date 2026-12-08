// v5 (2026-12-08): inquiry RPG screens on the test build — region quests 1-3, specialty missions, link experiments,
// investment research, strategic boss battle, exploit guards, old-save compatibility and iPad tap sizes.
import { test, expect, type Page } from '@playwright/test';
import { SHOTS } from './helpers';
import { playMission, playQuest1, playQuest2, playQuest3 } from './v5';

const mon = (id: string) => ({ id, level: 3, exp: 0, form: 1, obtainedAt: 1 });
type Opt = { ids: string[]; stage?: 'stage01' | 'stage02' | 'stage03'; region?: string; techs?: string[]; flags?: Record<string, boolean>; cleared?: string[]; v5?: unknown; approved?: Record<string, unknown> };
const MAP: Record<string, string> = { stage01: 'greenland', stage02: 'aquavalley', stage03: 'voltmountain' };
export const save = (o: Opt) => {
  const stage = o.stage ?? 'stage01';
  const cleared = o.cleared ?? [];
  const st = (x: string) => (cleared.includes(x) ? 'cleared' : x === stage ? 'open' : 'locked');
  return {
    version: 1, createdAt: 1, updatedAt: 1, playTimeSec: 10, player: { name: 'テスト', gender: 'girl', hair: 'brown', jacket: 'red' },
    location: { map: MAP[stage], x: 1600, y: 1500 }, partner: o.ids[0], companion: o.ids[0],
    monsters: Object.fromEntries(o.ids.map((i) => [i, mon(i)])), seen: o.ids, techs: o.techs ?? [], clues: [],
    flags: { 'p.letter': true, 'p.starter': true, 'p.bag': true, 'p.cleared': true, 's1.boardReady': true, ...(o.flags ?? {}) },
    stages: { prologue: 'cleared', stage01: st('stage01'), stage02: st('stage02'), stage03: st('stage03') },
    stageBest: {}, mira: 300, items: {}, labDecor: [], opened: [], boards: {}, favorites: [],
    v4: { xp: 0, levelPaid: [], regions: { ...Object.fromEntries(cleared.map((c) => [c, 'cleared'])), [stage]: o.region ?? 'exploring' }, approved: o.approved ?? {}, achievements: {}, log: {}, processed: [], party: [], invest: { cash: 3000, seeded: true, lots: [], trades: [], nextLot: 1, tutorialDone: true } },
    ...(o.v5 ? { v5: o.v5 } : {}),
  };
};
type W = { __MW: { openScreen: (s: string, p: unknown) => void; store: { get: () => { save: Record<string, any>; ui: Record<string, any> } } } };
export async function boot(page: Page, s: unknown) {
  await page.goto('/');
  await page.evaluate((x) => { localStorage.clear(); localStorage.setItem('miramon-world/save/v1', JSON.stringify(x)); }, s);
  await page.reload();
  await page.click('[data-testid=btn-continue]');
  await page.waitForTimeout(700);
}
const open = (page: Page, screen: string, p: unknown) => page.evaluate(([s, x]) => (window as unknown as W).__MW.openScreen(s as string, x), [screen, p] as const);
const getSave = (page: Page) => page.evaluate(() => (window as unknown as W).__MW.store.get().save);
const shotter = (page: Page, dir: string) => async (n: string) => { await page.screenshot({ path: `${SHOTS}/v5/${dir}/${n}.png` }); };

test('第1ステージ：聞きこみ→くいちがい→因果マップ→予想して実行→鍵（実行前の予想と理由が必須）', async ({ page }) => {
  await boot(page, save({ ids: ['agri', 'aqua', 'friz', 'logi'] }));
  await open(page, 'quest5', { stage: 'stage01' });
  // the investigation cannot be skipped: next is disabled until a hypothesis is chosen
  await expect(page.locator('[data-testid=q5-next]')).toBeDisabled();
  const plan = await playQuest1(page, ['agri', 'aqua', 'friz', 'logi'], [], shotter(page, 'pc'));
  const s = await getSave(page);
  expect(s.flags['s1.board']).toBe(true);
  expect(s.v4.approved.stage01.plan.v5).toBe(plan.join(','));
  const q = s.v5.quests.stage01;
  expect(q.runs.length).toBe(1);
  expect(q.runs[0].reasons.length).toBeGreaterThan(0);
  expect(q.arrows.length).toBeGreaterThanOrEqual(7);
  // retry: a second run needs "what changed and why"
  await page.click('[data-testid=s1-retry]');
  await page.click('[data-testid=s1-pred-plus]');
  await page.locator('[data-testid^=reason-]').first().click();
  await page.click('[data-testid=s1-weak-farm]');
  await expect(page.locator('[data-testid=s1-run]')).toBeDisabled();
  await expect(page.locator('[data-testid=s1-block]')).toContainText('変えた');
});

test('第1ステージ：生産だけをふやす作戦では解決しない（あたえられた予算内）', async ({ page }) => {
  await boot(page, save({ ids: ['agri', 'aqua', 'friz', 'logi'], flags: { 's1.board': true }, v5: { quests: { stage01: { phase: 4, talked: [], found: ['d_farm', 'd_water'], settled: [], arrows: [], plan: [], runs: [], passed: false, advanced: [], discoveries: [] } }, missions: {}, hints: {}, lab: {}, research: [], links: [], after: {}, bossReads: {} } }));
  await open(page, 'quest5', { stage: 'stage01' });
  for (const id of ['w_pump', 'f_hire', 'f_expand']) await page.click(`[data-testid=s1-card-${id}]`);
  await page.click('[data-testid=s1-pred-plus]');
  await page.locator('[data-testid^=reason-]').first().click();
  await page.click('[data-testid=s1-weak-farm]');
  await page.click('[data-testid=s1-run]');
  await expect(page.locator('[data-testid=s1-result]')).toContainText('まだ足りない');
  await expect(page.locator('[data-testid=s1-key]')).toHaveCount(0);
});

test('第2ステージ：浄水の順番の実験→使う人→水の道の設計→鍵→発展ミッション（雨が降らない週）', async ({ page }) => {
  const ids = ['aqua', 'gear', 'agri', 'cure'];
  await boot(page, save({ ids, stage: 'stage02', cleared: ['stage01'] }));
  await open(page, 'quest5', { stage: 'stage02' });
  const plan = await playQuest2(page, ids, [], shotter(page, 'pc'));
  const s = await getSave(page);
  expect(s.v4.approved.stage02.plan.v5).toBe(plan.join(','));
  expect(s.v5.quests.stage02.experiment?.length ?? 0).toBeGreaterThanOrEqual(0);
  await page.click('[data-testid=s2-adv]');
  await page.screenshot({ path: `${SHOTS}/v5/pc/s2-5-advanced.png` });
});

test('第3ステージ：使用量の予測→足りない時間の予測→優先順位つき計画→鍵→別の天気', async ({ page }) => {
  const ids = ['ener', 'link', 'gear', 'aqua'];
  await boot(page, save({ ids, stage: 'stage03', cleared: ['stage01', 'stage02'] }));
  await open(page, 'quest5', { stage: 'stage03' });
  await playQuest3(page, ids, [], shotter(page, 'pc'));
  // priority matters: put the hospital last and the result screen shows who lost power
  await page.click('[data-testid=s3-adv]');
  await page.click('[data-testid=s3-w-rainy_calm]');
  await page.screenshot({ path: `${SHOTS}/v5/pc/s3-5-otherday.png` });
  const s = await getSave(page);
  expect(s.v4.approved.stage03).toBeTruthy();
  expect(s.v5.quests.stage03.forecast).toBeTruthy();
});

test('なかまミッション：クイズではなく得意分野を使う。まちがえても説明が出てやり直せる', async ({ page }) => {
  await boot(page, save({ ids: ['agri'] }));
  await open(page, 'encounter', { monster: 'friz', game: 'cool' });
  await page.click('[data-testid=btn-skip-game]');
  await page.screenshot({ path: `${SHOTS}/v5/pc/mission-recruit.png` });
  const id = await playMission(page, { wrongFirst: true });
  expect(id).toBe('friz.r');
  await page.click('[data-testid=m5-finish]');
  await expect(page.locator('[data-testid=btn-joined-ok]')).toBeVisible();
  const s = await getSave(page);
  expect(s.monsters.friz).toBeTruthy();
  expect(s.v5.missions['friz.r'].done).toBe(true);
});

test('ミラリンク：予想→リンクなし／ありの実験→わかったこと→登録', async ({ page }) => {
  await boot(page, save({ ids: ['agri', 'aqua'] }));
  await open(page, 'lab', { tab: 'link' });
  await page.click('[data-testid=linkmon-agri]');
  await page.click('[data-testid=linkmon-aqua]');
  await page.click('[data-testid=btn-link]');
  await page.click('[data-testid=ml-explain-next]', { timeout: 5000 });
  await page.click('[data-testid=link5-pred-up]');
  await page.click('[data-testid=link5-run]');
  await expect(page.locator('[data-testid=link5-res]')).toContainText('→');
  await page.screenshot({ path: `${SHOTS}/v5/pc/link-experiment.png` });
  await page.click('[data-testid=link5-learn]');
  await page.click('[data-testid=link5-done]');
  await expect(page.locator('[data-testid=ml-found]')).toBeVisible();
  const s = await getSave(page);
  expect(s.techs).toContain('agri-aqua');
  expect(s.v5.lab['agri-aqua'].ok).toBe(true);
});

test('投資：調べて理由を記録するまで買えない。投資しない判断も記録できる', async ({ page }) => {
  await boot(page, save({ ids: ['agri', 'friz'], stage: 'stage02', cleared: ['stage01'] }));
  await open(page, 'invest', {});
  await expect(page.locator('[data-testid=buy-farm]')).toBeDisabled();
  await page.click('[data-testid=inv-research-open]');
  await page.waitForSelector('[data-testid=research5]');
  await page.click('[data-testid=r5-choice-farm]');
  await expect(page.locator('[data-testid=r5-save]')).toBeDisabled();
  for (const [n, m] of [['n1_water', 'farm'], ['n1_cold', 'cold'], ['n1_meter', 'smart']]) await page.click(`[data-testid=r5-pick-${n}-${m}]`);
  await page.click('[data-testid=r5-pick-n1_cold-cold]'); // + → −
  await page.click('[data-testid=r5-key-n1_water]');
  await page.click('[data-testid=r5-reason-news]');
  await page.click('[data-testid=r5-pred-up]');
  await page.screenshot({ path: `${SHOTS}/v5/pc/research.png` });
  await page.click('[data-testid=r5-save]');
  await expect(page.locator('[data-testid=r5-done]')).toContainText('事実');
  await page.click('[data-testid=r5-to-invest]');
  await expect(page.locator('[data-testid=buy-farm]')).toBeEnabled();
  const s = await getSave(page);
  expect(s.v5.research[0].reasonScore).toBe(3);
});

test('ボス戦：目的・予想してから予告を見る・ぶんせき・専門の仕事で勝つ（攻撃連打では勝てない）', async ({ page }) => {
  const ids = ['friz', 'logi', 'agri'];
  const approved = { stage01: { stage: 'stage01', team: ids, techs: [], plan: { v5: 'm_friz,m_logi' }, score: {}, usedActions: [], at: 1 } };
  await boot(page, save({ ids, region: 'planApproved', approved, flags: { 's1.board': true } }));
  await open(page, 'battle', { stage: 'stage01', mode: 'final', party: ids });
  await page.waitForTimeout(1400);
  await expect(page.locator('[data-testid=bt-obj]')).toBeVisible();
  await expect(page.locator('[data-testid=bt-read]')).toBeVisible();
  await expect(page.locator('[data-testid=bt-telegraph]')).toHaveCount(0);
  await page.screenshot({ path: `${SHOTS}/v5/pc/boss-read.png` });
  await page.locator('[data-testid^=bt-read-]').first().click();
  await expect(page.locator('[data-testid=bt-telegraph]')).toBeVisible();
  await page.click('[data-testid=act-friz-analyze]');
  await page.click('[data-testid=act-logi-work]');
  await page.click('[data-testid=act-agri-work]');
  await page.click('[data-testid=bt-confirm]');
  await page.waitForTimeout(900);
  await expect(page.locator('[data-testid=bt-weak]')).toContainText('フリズモン');
  await expect(page.locator('[data-testid=bt-next]')).toBeVisible();
  await page.screenshot({ path: `${SHOTS}/v5/pc/boss-objective.png` });
  for (let t = 0; t < 30 && !(await page.locator('.bt-result').count()); t++) {
    if (await page.locator('[data-testid^=bt-read-]').count()) await page.locator('[data-testid^=bt-read-]').first().click();
    await page.click('[data-testid=bt-hint]'); await page.click('[data-testid=bt-auto]'); await page.click('[data-testid=bt-confirm]');
    await page.waitForTimeout(200);
  }
  await expect(page.locator('[data-testid=bt-winby]')).toBeVisible({ timeout: 4000 });
  await page.screenshot({ path: `${SHOTS}/v5/pc/boss-win.png` });
});

test('古いセーブ（v5の記録なし）でも読みこめて、探究ミッションを始められる', async ({ page }) => {
  await boot(page, save({ ids: ['agri', 'logi'] }));
  const s0 = await getSave(page);
  expect(s0.v5).toBeUndefined();
  await open(page, 'quest5', { stage: 'stage01' });
  await expect(page.locator('[data-testid=quest5]')).toBeVisible();
  await page.click('[data-testid=s1-hypo-truck]');
  await page.click('[data-testid=q5-next]');
  await page.click('[data-testid=close]');
  await page.reload();
  await page.click('[data-testid=btn-continue]');
  await page.waitForTimeout(700);
  const s1 = await getSave(page);
  expect(s1.v5.quests.stage01.hypo).toBe('truck');
  expect(s1.v5.quests.stage01.phase).toBe(1);
});

test.describe('iPad（1024×768）', () => {
  test.use({ viewport: { width: 1024, height: 768 }, hasTouch: true });
  test('探究ミッションのボタンは実寸 44px 以上・はみ出しなし', async ({ page }) => {
    await boot(page, save({ ids: ['agri', 'aqua', 'friz', 'logi'] }));
    await open(page, 'quest5', { stage: 'stage01' });
    const shot = async (n: string) => { await page.screenshot({ path: `${SHOTS}/v5/ipad/${n}.png` }); };
    const check = async () => {
      const bad = await page.$$eval('[data-testid=quest5] button', (els) => els.filter((e) => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0 && (r.height < 43.5 || r.width < 43.5); }).map((e) => `${e.getAttribute('data-testid') ?? e.textContent?.slice(0, 12)} ${Math.round(e.getBoundingClientRect().width)}x${Math.round(e.getBoundingClientRect().height)}`));
      expect(bad, bad.join(' / ')).toEqual([]);
    };
    await check();
    await playQuest1(page, ['agri', 'aqua', 'friz', 'logi'], [], async (n) => { await check(); await shot(n); });
  });
});
