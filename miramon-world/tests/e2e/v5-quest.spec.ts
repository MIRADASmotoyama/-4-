// v5 (2026-12-08): inquiry RPG screens on the test build — region quests 1-3, specialty missions, link experiments,
// investment research, strategic boss battle, exploit guards, old-save compatibility and iPad tap sizes.
import { test, expect, type Page } from '@playwright/test';
import { SHOTS } from './helpers';
import { playMission, playQuest1, playQuest2, playQuest3 } from './v5';

import { boot, save, type W } from './v5save';
const open = (page: Page, screen: string, p: unknown) => page.evaluate(([s, x]) => (window as unknown as W).__MW.openScreen(s as string, x), [screen, p] as const);
const getSave = (page: Page) => page.evaluate(() => (window as unknown as W).__MW.store.get().save);
const shotter = (page: Page, dir: string) => async (n: string) => { await page.screenshot({ path: `${SHOTS}/v5/${dir}/${n}.png` }); };

test('第1ステージ v5.1：現地調査→推理ボード（根拠つき検証）→物流ライン→結果→別の日（転用）→鍵', async ({ page }) => {
  await boot(page, save({ ids: ['agri', 'aqua', 'friz', 'logi'] }));
  await open(page, 'quest5', { stage: 'stage01' });
  await expect(page.locator('[data-testid=q5-next]')).toBeDisabled();
  const plan = await playQuest1(page, ['agri', 'aqua', 'friz', 'logi'], [], shotter(page, 'pc'));
  const s = await getSave(page);
  expect(s.flags['s1.board']).toBe(true);
  expect(s.v4.approved.stage01.plan.v5).toBe(plan.join(','));
  const q = s.v5.quests.stage01;
  expect(q.visitOrder[0]).toBe('market');
  expect(q.firstWhy).toBe('hypo');
  // v6 final: the 3-column board (records → causes → impacts) and the puzzle plan with helpers are saved per region
  expect(s.v6.regions.stage01.edges.length).toBeGreaterThanOrEqual(8);
  expect(s.v6.regions.stage01.approved.reason).toBeTruthy();
  expect(q.transfer.done).toBe(true);
  const at = s.v5.attempts;
  expect(at.filter((a: { kind: string }) => a.kind === 'region').length).toBe(1);
  expect(at.filter((a: { kind: string }) => a.kind === 'transfer').length).toBe(2);
  expect(at[0].predictedBottleneck).toBe('farm');
  // a second run: no "what changed" form — the change is detected and shown in the attempt table
  await page.click('[data-testid=q5-phase-4]');
  await page.click(`[data-testid=s1-card-${plan[plan.length - 1]}]`);
  await page.click('[data-testid=s1-st-store]');
  await page.click('[data-testid=s1-pred-plus]');
  await page.locator('[data-testid^=reason-]').first().click();
  await expect(page.locator('[data-testid=s1-run]')).toBeEnabled();
  await page.click('[data-testid=s1-run]');
  await page.click('[data-testid=s1-see]');
  await expect(page.locator('[data-testid=attempt-log-row]').last()).toContainText('を外した');
  // the learning note shows the path: first idea → evidence → what changed → result → different day → self / hints
  await page.click('[data-testid=close]');
  await open(page, 'learning', { tab: 'think' });
  await expect(page.locator('[data-testid=note-stage01-first]')).toContainText('畑でつくる量');
  await expect(page.locator('[data-testid=note-stage01-changes]')).toContainText('を外した');
  await expect(page.locator('[data-testid=note-stage01-transfer]')).toContainText('→');
  await page.screenshot({ path: `${SHOTS}/v5/pc/learning-note.png` });
});

test('第1ステージ v5.1：到着するとグラントルの「つる」イベント（戦闘画面ではない）→ほどくと地図にもどる', async ({ page }) => {
  const s = save({ ids: ['agri'], region: 'locked' }) as Record<string, unknown>;
  s.location = { map: 'town', x: 800, y: 600 };
  await boot(page, s);
  await page.evaluate(() => (window as unknown as W).__MW.openScreen('stageIntro' as never, { stage: 'stage01' }));
  await page.click('[data-testid=btn-stage-go]');
  for (let i = 0; i < 40 && !(await page.locator('[data-testid=vines51]').count()); i++) {
    const box = page.locator('[data-testid=dialogue] .box');
    if (await box.count()) await box.click().catch(() => {});
    await page.waitForTimeout(250);
  }
  await expect(page.locator('[data-testid=vines51]')).toBeVisible();
  await expect(page.locator('[data-testid=battle]')).toHaveCount(0);
  await page.screenshot({ path: `${SHOTS}/v5/pc/s1-arrival-vines.png` });
  await page.locator('[data-testid^=vine-]').first().click();
  await page.click('[data-testid=vines-go]');
  await expect(page.locator('[data-testid=vines51]')).toHaveCount(0);
  const sv = await page.evaluate(() => (window as unknown as W).__MW.store.get().save);
  expect(sv.v4.regions.stage01).toBe('exploring');
  expect(sv.flags['v51.s1.vine']).toBeTruthy();
});

test('推理ボード（第1ステージも3列）：となりの列だけ・うわさは記録と合わない・未調査の記録は現地へもどれる', async ({ page }) => {
  await boot(page, save({ ids: ['agri', 'aqua', 'friz', 'logi'], v5: { ver: 51, quests: { stage01: { phase: 2, hypo: 'farm', talked: ['t_farmer'], found: ['d_farm', 'd_cold', 'd_shelf', 'd_eat'], settled: [], arrows: [], plan: [], runs: [], passed: false, advanced: [], discoveries: [] } }, missions: {}, hints: {}, lab: {}, research: [], links: [], after: {}, bossReads: {}, attempts: [], linkExp: {} } }));
  await open(page, 'quest5', { stage: 'stage01' });
  await expect(page.locator('[data-testid=board3]')).toBeVisible();
  await expect(page.locator('[data-testid=mira-nav-0]')).toContainText('目的');
  await page.click('[data-testid=mira-nav-ok]');
  // fact → impact (skipping the cause column) is not allowed
  await page.click('[data-testid=b3-card-e1_f_farm]'); await page.click('[data-testid=b3-card-e1_i_short]');
  await expect(page.locator('[data-testid=b3-msg]')).toContainText('原因');
  await expect(page.locator('[data-testid=b3-edge-e1_f_farm-e1_i_short]')).toHaveCount(0);
  await page.click('[data-testid=b3-card-e1_i_short]'); // deselect
  // the rumour: the family record says people eat the same as last year
  await page.click('[data-testid=b3-card-e1_f_eat]'); await page.click('[data-testid=b3-card-e1_c_eatmore]');
  await expect(page.locator('[data-testid=b3-edge-e1_f_eat-e1_c_eatmore]')).toHaveAttribute('data-status', 'contradicted');
  // branch and merge: one fact to two causes is allowed (a hypothesis until a record shows it)
  await page.click('[data-testid=b3-card-e1_f_farm]'); await page.click('[data-testid=b3-card-e1_c_produce]');
  await page.click('[data-testid=b3-card-e1_f_farm]'); await page.click('[data-testid=b3-card-e1_c_deliver]');
  await expect(page.locator('[data-testid=b3-edge-e1_f_farm-e1_c_produce]')).toHaveAttribute('data-status', 'supported');
  await expect(page.locator('[data-testid=b3-edge-e1_f_farm-e1_c_deliver]')).toHaveAttribute('data-status', 'hypothesis');
  // records not found yet: the board says where, and the field map opens again
  await expect(page.locator('[data-testid=early-missing]')).toContainText('配送センター');
  await expect(page.locator('[data-testid=b3-card-e1_f_truck]')).toHaveCount(0);
  await expect(page.locator('[data-testid=b3-done]')).toBeDisabled();
  await page.screenshot({ path: `${SHOTS}/v5/pc/s1-board3-partial.png` });
  await page.click('[data-testid=early-back]');
  await expect(page.locator('[data-testid^=s1-go-]').first()).toBeVisible();
});

test('第1ステージ：生産だけをふやす作戦では解決しない（あたえられた予算内）', async ({ page }) => {
  await boot(page, save({ ids: ['agri', 'aqua', 'friz', 'logi'], flags: { 's1.board': true }, v5: { ver: 51, quests: { stage01: { phase: 4, talked: [], found: ['d_farm', 'd_water'], settled: [], arrows: [], plan: [], runs: [], passed: false, advanced: [], discoveries: [] } }, missions: {}, hints: {}, lab: {}, research: [], links: [], after: {}, bossReads: {}, attempts: [], linkExp: {} } }));
  await open(page, 'quest5', { stage: 'stage01' });
  for (const id of ['w_pump', 'f_hire', 'f_expand']) await page.click(`[data-testid=s1-card-${id}]`);
  await page.click('[data-testid=s1-pred-plus]');
  await page.locator('[data-testid^=reason-]').first().click();
  await page.click('[data-testid=s1-st-farm]');
  await expect(page.locator('[data-testid=s1-fit]')).toHaveAttribute('data-fit', 'fit');
  await page.click('[data-testid=s1-run]');
  await page.click('[data-testid=s1-see]');
  await expect(page.locator('[data-testid=s1-result]')).toContainText('まだ足りない');
  await expect(page.locator('[data-testid=s1-to-transfer]')).toHaveCount(0);
  await expect(page.locator('[data-testid=s1-key]')).toHaveCount(0);
});

test('第2ステージ v5.1：村の蛇口→実験室（検査・ビーカー）→水の道キャンバス→結果→雨が降らない週→鍵→発展', async ({ page }) => {
  const ids = ['aqua', 'gear', 'agri', 'cure'];
  await boot(page, save({ ids, stage: 'stage02', cleared: ['stage01'] }));
  await open(page, 'quest5', { stage: 'stage02' });
  const plan = await playQuest2(page, ids, [], shotter(page, 'pc'));
  const s = await getSave(page);
  expect(s.v4.approved.stage02.plan.v5).toBe(plan.join(','));
  const q = s.v5.quests.stage02;
  expect(q.experiment.length).toBeGreaterThanOrEqual(2);
  expect(q.slots.homes).toBe('drink');
  expect(q.transfer.done).toBe(true);
  expect(s.v5.attempts.filter((a: { scenarioId: string }) => a.scenarioId === 'stage02@drought').length).toBe(2);
  await page.click('[data-testid=q5-phase-7]');
  await page.screenshot({ path: `${SHOTS}/v5/pc/s2-5-advanced.png` });
});

test('第2ステージ v5.1：家庭を畑・工場用の線につなぐと、流せるが「検査していない水」として失敗が見える', async ({ page }) => {
  const ids = ['aqua', 'gear', 'agri', 'cure'];
  await boot(page, save({ ids, stage: 'stage02', cleared: ['stage01'], v5: { quests: { stage02: { phase: 4, talked: [], found: ['x_tap', 'x_leak', 'x_river', 'x_order', 'x_need'], settled: [], arrows: [], plan: [], runs: [], passed: false, advanced: [], discoveries: [] } }, missions: {}, hints: {}, lab: {}, research: [], links: [], after: {}, bossReads: {} } }));
  await open(page, 'quest5', { stage: 'stage02' });
  await page.click('[data-testid=s2-leak-0]');
  await expect(page.locator('[data-testid=s2-tray-pipe]')).toBeVisible();
  for (const [slot, id] of [['clean', 'm_aqua'], ['pipe', 'm_gear'], ['source', 'src_spring']]) { await page.click(`[data-testid=s2-slot-${slot}]`); await page.click(`[data-testid=s2-card-${id}]`); }
  await page.click('[data-testid=s2-conn-homes-other]'); await page.click('[data-testid=s2-conn-farm-other]'); await page.click('[data-testid=s2-conn-factory-other]');
  await expect(page.locator('[data-testid=s2-conn-warn]')).toBeVisible();
  await page.click('[data-testid=s2-pred-plus]');
  await page.locator('[data-testid^=reason-]').first().click();
  await page.click('[data-testid=s2-run]');
  await expect(page.locator('[data-testid=s2-unsafe]')).toBeVisible();
  await expect(page.locator('[data-testid=s2-to-transfer]')).toHaveCount(0);
});

test('第3ステージ v5.1：病院からの連絡→メーター→制御室→計画→時間ごとに動かす→雨で風のない日→鍵→発展', async ({ page }) => {
  const ids = ['ener', 'link', 'gear', 'aqua'];
  await boot(page, save({ ids, stage: 'stage03', cleared: ['stage01', 'stage02'] }));
  await open(page, 'quest5', { stage: 'stage03' });
  const plan = await playQuest3(page, ids, [], shotter(page, 'pc'));
  const s = await getSave(page);
  expect(s.v4.approved.stage03.plan.v5).toBe(plan.join(','));
  expect(s.v5.quests.stage03.forecast).toBeTruthy();
  expect(s.v5.quests.stage03.transfer.done).toBe(true);
  expect(s.v5.attempts.find((a: { scenarioId: string }) => a.scenarioId === 'stage03').predictedBottleneck).toBe('morning');
  await page.click('[data-testid=q5-phase-7]');
  await page.screenshot({ path: `${SHOTS}/v5/pc/s3-5-otherday.png` });
});

test('第3ステージ v5.1：時間を進めるまで結果は見えない。病院を最後にすると病院が停電する', async ({ page }) => {
  const ids = ['ener', 'link', 'gear', 'aqua'];
  await boot(page, save({ ids, stage: 'stage03', cleared: ['stage01', 'stage02'], v5: { quests: { stage03: { phase: 4, talked: [], found: ['y_hospital', 'y_plant', 'y_use'], settled: [], arrows: [], plan: [], runs: [], passed: false, advanced: [], discoveries: [], order: ['factory', 'homes', 'school', 'hospital'] } }, missions: {}, hints: {}, lab: {}, research: [], links: [], after: {}, bossReads: {} } }));
  await open(page, 'quest5', { stage: 'stage03' });
  await page.click('[data-testid=s3-card-g_oil]');
  await page.click('[data-testid=s3-tl-day]');
  await page.click('[data-testid=s3-pred-plus]');
  await page.locator('[data-testid^=reason-]').first().click();
  await page.click('[data-testid=s3-run]');
  await expect(page.locator('[data-testid=s3-timeline]')).toHaveAttribute('data-shown', '0');
  await expect(page.locator('[data-testid=s3-cmp-real]')).toHaveCount(0);
  for (let i = 0; i < 4; i++) await page.click('[data-testid=s3-step]');
  await expect(page.locator('[data-testid=s3-light-day-hospital]')).toContainText('✕');
});

test('なかまミッション：クイズではなく得意分野を使う。まちがえても説明が出てやり直せる', async ({ page }) => {
  await boot(page, save({ ids: ['agri'] }));
  await open(page, 'encounter', { monster: 'friz', game: 'cool' });
  await page.click('[data-testid=btn-skip-game]');
  await page.screenshot({ path: `${SHOTS}/v5/pc/mission-recruit.png` });
  const id = await playMission(page, { wrongFirst: true, shot: shotter(page, 'pc') });
  expect(id).toBe('friz.r');
  await page.click('[data-testid=m5-finish]');
  // v5.1: the mission ended with a simulation and a changed condition (both runs are recorded)
  await expect(page.locator('[data-testid=btn-joined-ok]')).toBeVisible();
  const s = await getSave(page);
  expect(s.monsters.friz).toBeTruthy();
  expect(s.v5.missions['friz.r'].done).toBe(true);
  const runs = s.v5.attempts.filter((a: { scenarioId: string }) => a.scenarioId.startsWith('mission:friz.r@'));
  expect(runs.map((a: { kind: string }) => a.kind)).toEqual(['mission', 'transfer']);
});

test('ミラリンク v5.1：条件を2つ切りかえて実験→効かない条件もある→わかったこと→登録', async ({ page }) => {
  // v6: a new link needs investing experience in both businesses (practice account; a profit is not needed)
  await boot(page, { ...save({ ids: ['agri', 'aqua'] }), v6: { ver: 60, regions: {}, exp: { farm: 1, water: 1 }, practice: { cash: 1000, lots: [], day: 0, trades: [], next: 1, resets: 0 }, done: [] } });
  await open(page, 'lab', { tab: 'link' });
  await page.click('[data-testid=linkmon-agri]');
  await page.click('[data-testid=linkmon-aqua]');
  await page.click('[data-testid=btn-link]');
  await page.click('[data-testid=ml-explain-next]', { timeout: 5000 });
  await page.click('[data-testid=link5-cond-dry]');
  await page.click('[data-testid=link5-pred-up]');
  await page.click('[data-testid=link5-run]');
  await expect(page.locator('[data-testid=link5-res]')).toContainText('→');
  await expect(page.locator('[data-testid=link5-learn]')).toHaveCount(0);
  await page.click('[data-testid=link5-cond-wet]');
  await page.click('[data-testid=link5-pred-up]');
  await page.click('[data-testid=link5-run]');
  await expect(page.locator('[data-testid=link5-res]')).toContainText('変わらなかった');
  await expect(page.locator('[data-testid=link5-concl]')).toContainText('水が足りない畑');
  await page.screenshot({ path: `${SHOTS}/v5/pc/link-experiment.png` });
  await page.click('[data-testid=link5-learn]');
  await page.click('[data-testid=link5-done]');
  await expect(page.locator('[data-testid=ml-found]')).toBeVisible();
  const s = await getSave(page);
  expect(s.techs).toContain('agri-aqua');
  expect(s.v5.lab['agri-aqua'].ok).toBe(true);
  expect(Object.keys(s.v5.linkExp['agri-aqua'])).toEqual(['dry', 'wet']);
  expect(s.v5.attempts.filter((a: { kind: string }) => a.kind === 'link').length).toBe(2);
});

test('投資 v5.1：同じ事業によい知らせと心配な知らせ→カードを分けてつなぐ→分からないこと→幅で予想→一部だけ→判断の質（損益とは別）', async ({ page }) => {
  await boot(page, save({ ids: ['agri', 'friz'], stage: 'stage02', cleared: ['stage01'] }));
  await open(page, 'invest', {});
  await expect(page.locator('[data-testid=buy-cold]')).toBeDisabled();
  await page.click('[data-testid=inv-research-open]');
  await page.waitForSelector('[data-testid=r51]');
  await page.click('[data-testid=r51-case-cold]');
  await expect(page.locator('[data-testid=r51-save]')).toBeDisabled();
  await expect(page.locator('[data-testid=r51-block]')).toContainText('分けて');
  // a rumour used as the sales evidence, no unknowns named well, a point prediction, "more" → judged weak (the outcome is not used)
  for (const [id, t] of [['c1_freeze', 'forecast'], ['c1_power', 'fact'], ['c1_boss', 'opinion'], ['c1_rumor', 'fact']]) await page.click(`[data-testid=r51-tag-${id}-${t}]`);
  await page.click('[data-testid=r51-sales-c1_rumor]');
  await page.click('[data-testid=r51-cost-c1_power]');
  await expect(page.locator('[data-testid=r51-scale]')).toContainText('分からない');
  await page.click('[data-testid=r51-unk-u_color]');
  await page.click('[data-testid=r51-hi-plus]'); await page.click('[data-testid=r51-lo-plus]');
  await page.click('[data-testid=r51-amt-more]');
  await page.click('[data-testid=r51-reason-rumor]');
  await page.locator('[data-testid=r51-chain]').scrollIntoViewIfNeeded();
  await page.screenshot({ path: `${SHOTS}/v5/pc/research-case.png` });
  await page.click('[data-testid=r51-save]');
  await expect(page.locator('[data-testid=r51-q-solid]')).toContainText('△');
  await expect(page.locator('[data-testid=r51-q-range]')).toContainText('△');
  await expect(page.locator('[data-testid=r51-q-amount]')).toContainText('△');
  await expect(page.locator('[data-testid=r51-q-types]')).toContainText('うわさ');
  await page.locator('[data-testid=r51-quality]').scrollIntoViewIfNeeded();
  await page.screenshot({ path: `${SHOTS}/v5/pc/research-quality.png` });
  await page.click('[data-testid=r5-to-invest]');
  await expect(page.locator('[data-testid=buy-cold]')).toBeEnabled();
  const s = await getSave(page);
  expect(s.v5.research[0].v51.model).toBe('cold');
  expect(s.v5.research[0].v51.range).toEqual([5, 5]);
  expect(s.v5.attempts.some((a: { kind: string }) => a.kind === 'invest')).toBe(true);
});

test('投資（v5.1以前のセーブ）：調べて理由を記録するまで買えない。投資しない判断も記録できる', async ({ page }) => {
  await boot(page, save({ ids: ['agri', 'friz'], stage: 'stage02', cleared: ['stage01'], legacy: true }));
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

test('ボス戦 v5.1：調査ずみなら予告が最初から見える（予想は強制しない）・作戦の設備で支援・専門の仕事で勝つ', async ({ page }) => {
  const ids = ['friz', 'logi', 'agri'];
  const approved = { stage01: { stage: 'stage01', team: ids, techs: [], plan: { v5: 'm_friz,m_logi' }, score: {}, usedActions: [], at: 1 } };
  const q = { phase: 6, talked: [], found: [], settled: [], arrows: [], plan: ['m_aqua', 'm_friz', 'm_logi', 'k_outlet'], runs: [], passed: true, advanced: [], discoveries: [] };
  await boot(page, save({ ids, region: 'planApproved', approved, flags: { 's1.board': true }, v5: { quests: { stage01: q }, missions: {}, hints: {}, lab: {}, research: [], links: [], after: {}, bossReads: {} } }));
  await open(page, 'battle', { stage: 'stage01', mode: 'final', party: ids });
  await page.waitForTimeout(1400);
  await expect(page.locator('[data-testid=bt-obj]')).toBeVisible();
  await expect(page.locator('[data-testid=bt-obj-art]')).toBeVisible();
  await expect(page.locator('[data-testid=bt-read]')).toHaveCount(0);
  await expect(page.locator('[data-testid=bt-telegraph]')).toBeVisible();
  // the facilities of the approved plan help once: each covered place loosens by 1 (does not win by itself)
  await expect(page.locator('[data-testid=bt-support]')).toContainText('倉庫');
  await page.screenshot({ path: `${SHOTS}/v5/pc/boss-support.png` });
  await page.click('[data-testid=bt-support-use]');
  await expect(page.locator('[data-testid=bt-node-store]')).toContainText('1/2');
  await expect(page.locator('[data-testid=bt-node-market]')).toContainText('1/2');
  await expect(page.locator('[data-testid=bt-support-use]')).toBeDisabled();
  await page.click('[data-testid=act-friz-analyze]');
  await page.click('[data-testid=act-logi-work]');
  await page.click('[data-testid=act-agri-work]');
  await page.click('[data-testid=bt-confirm]');
  await page.waitForTimeout(900);
  await expect(page.locator('[data-testid=bt-weak]')).toContainText('フリズモン');
  await expect(page.locator('[data-testid=bt-next]')).toBeVisible();
  await page.screenshot({ path: `${SHOTS}/v5/pc/boss-objective.png` });
  for (let t = 0; t < 30 && !(await page.locator('.bt-result').count()); t++) {
    await expect(page.locator('[data-testid=bt-read]')).toHaveCount(0);
    await page.click('[data-testid=bt-hint]'); await page.click('[data-testid=bt-auto]'); await page.click('[data-testid=bt-confirm]');
    await page.waitForTimeout(200);
  }
  await expect(page.locator('[data-testid=bt-winby]')).toBeVisible({ timeout: 4000 });
  await page.screenshot({ path: `${SHOTS}/v5/pc/boss-win.png` });
});

test('ボス戦（v5.1以前のセーブ）：予想してから予告を見る。予想しないで見ることもできる', async ({ page }) => {
  const ids = ['friz', 'logi', 'agri'];
  const approved = { stage01: { stage: 'stage01', team: ids, techs: [], plan: { v5: 'm_friz,m_logi' }, score: {}, usedActions: [], at: 1 } };
  await boot(page, save({ ids, region: 'planApproved', approved, flags: { 's1.board': true }, legacy: true }));
  await open(page, 'battle', { stage: 'stage01', mode: 'final', party: ids });
  await page.waitForTimeout(1400);
  await expect(page.locator('[data-testid=bt-read]')).toBeVisible();
  await expect(page.locator('[data-testid=bt-support]')).toHaveCount(0);
  await page.screenshot({ path: `${SHOTS}/v5/pc/boss-read.png` });
  await page.click('[data-testid=bt-read-skip]');
  await expect(page.locator('[data-testid=bt-telegraph]')).toBeVisible();
});

test('古いセーブ（v5の記録なし）でも読みこめて、探究ミッションを始められる', async ({ page }) => {
  await boot(page, save({ ids: ['agri', 'logi'], legacy: true }));
  const s0 = await getSave(page);
  expect(s0.v5).toBeUndefined();
  expect(s0.flags['v51.legacy']).toBe(true);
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
