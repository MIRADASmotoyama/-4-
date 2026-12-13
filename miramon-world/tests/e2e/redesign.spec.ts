// Education redesign (2026-12-03): guided board, candidate monsters, monster work, real-world discovery,
// company zukan gating, applied mission, own-solution submission + teacher review prototype (RP ledger).
import { test, expect, type Page } from '@playwright/test';
import { SHOTS } from './helpers';

const CLUES = ['k_water', 'e_water60', 'e_channel', 'k_labor', 'e_farm60', 'k_loss', 'e_retention', 'e_delivery70', 'e_shelf', 'e_pricelog', 'k_price', 'k_household', 'k_env'];
const INFO_IDS = ['i_water', 'i_water60', 'i_channel', 'i_labor', 'i_farm60', 'i_loss', 'i_retention', 'i_delivery70', 'i_shelf', 'i_pricelog', 'i_price', 'i_household', 'i_env'];
const ALL_SORTED: Record<string, string> = { ...Object.fromEntries(INFO_IDS.map((i) => [i, 'sure'])), i_price: 'guess', i_env: 'condition' };
const mon = (id: string) => ({ id, level: 5, exp: 0, form: 1, obtainedAt: 1 });
const ALL = ['ener', 'aqua', 'friz', 'logi', 'tech', 'agri', 'seed', 'dro', 'gear', 'coin', 'cure', 'link'];

function baseSave(extra: Record<string, unknown> = {}) {
  return {
    version: 1, createdAt: 1, updatedAt: 1, playTimeSec: 10, player: { name: 'テスト', gender: 'girl', hair: 'brown', jacket: 'red' },
    location: { map: 'greenland', x: 1600, y: 1500 }, partner: 'ener', companion: 'ener',
    monsters: Object.fromEntries(ALL.map((i) => [i, mon(i)])), seen: ALL,
    techs: [], clues: CLUES, flags: { 'p.letter': true, 'p.starter': true, 'p.cleared': true, 's1.boardReady': true },
    stages: { prologue: 'cleared', stage01: 'open', stage02: 'locked', stage03: 'locked' }, stageBest: {}, mira: 300, items: {}, labDecor: [], opened: [], boards: {}, favorites: [],
    ...extra,
  };
}
async function boot(page: Page, save: Record<string, unknown>) {
  await page.goto('/');
  await page.evaluate((s) => localStorage.setItem('miramon-world/save/v1', JSON.stringify(s)), save);
  await page.reload();
  await page.click('[data-testid=btn-continue]');
  await page.waitForTimeout(1000);
}
const mw = (page: Page, fn: string, ...args: unknown[]) => page.evaluate(([f, a]) => (window as any).__MW[f as string](...(a as unknown[])), [fn, args] as const);
const save = (page: Page) => page.evaluate(() => (window as any).__MW.store.get().save);

test.describe('education redesign', () => {
  test('stage 1 board: one question at a time; solution shows only matching monsters', async ({ page }) => {
    await boot(page, baseSave({ boards: { stage01: { phase: 2, maxPhase: 2, sorted: ALL_SORTED, sortMistakes: 0, pos: [], edges: [], stakeholders: {}, solutions: [], checks: 0, done: false } } }));
    await mw(page, 'openScreen', 'board', { stage: 'stage01' });
    await expect(page.locator('[data-testid=guide]')).toContainText('しつもん 1/5');
    await expect(page.locator('[data-testid=area-2]')).toHaveCount(1); // 4 areas over the 6 steps (label hidden in the mini step bar)
    await page.screenshot({ path: `${SHOTS}/r01_guided_q1.png` });
    // wrong choice → hint, no arrow
    const wrong = page.locator('[data-testid^=gq-]:not([data-testid=gq-water])').first();
    await wrong.click();
    await expect(page.locator('[data-testid=doc-msg]')).toContainText('別のつながり');
    await expect(page.locator('.react-flow__edge')).toHaveCount(0);
    for (const ans of ['water', 'late', 'spoil', 'reach', 'price']) {
      await page.click(`[data-testid=gq-${ans}]`);
      await page.waitForTimeout(150);
    }
    await expect(page.locator('[data-testid=guide]')).toContainText('全部のつながり');
    expect((await save(page)).boards.stage01.edges.length).toBeGreaterThanOrEqual(9);
    await page.waitForTimeout(1600);
    await page.screenshot({ path: `${SHOTS}/r02_guided_done.png` });
    await page.click('[data-testid=btn-next]');
    await expect(page.locator('[data-testid=phase-3]')).toHaveClass(/on/);
    // jump to phase 4 and check the candidate filter
    await page.evaluate(() => (window as any).__MW.store.setSave((s: any) => { s.boards.stage01.phase = 4; s.boards.stage01.maxPhase = 4; }));
    await mw(page, 'closeOverlay');
    await mw(page, 'openScreen', 'board', { stage: 'stage01' });
    for (const [sol, n] of [['sol_water', 2], ['sol_auto', 2], ['sol_cold', 2]] as const) {
      await page.click(`[data-testid=sol-add-${sol}]`);
      await page.click(`[data-testid=solopen-${sol}]`);
      await expect(page.locator('[data-testid=mon-candidates] [data-testid^=mon-pick-]')).toHaveCount(n);
      if (sol === 'sol_cold') {
        await expect(page.locator('[data-testid=mon-pick-ener]')).toContainText('サポート');
        await page.screenshot({ path: `${SHOTS}/r03_solution_candidates.png` });
      }
      await page.click('[data-testid=btn-sol-close]');
    }
    await expect(page.locator('[data-testid=mon-pick-coin]')).toHaveCount(0);
  });

  test('result shows monster work with real numbers and "if it were not there"', async ({ page }) => {
    await boot(page, baseSave());
    await mw(page, 'openScreen', 'placement', { stage: 'stage01', team: { water: 'aqua', farm: 'agri', storage: 'friz', delivery: 'logi' } });
    await page.click('[data-testid=btn-run]');
    await page.waitForTimeout(6200);
    await page.click('[data-testid=rtab-work]');
    await expect(page.locator('[data-testid=work-water]')).toContainText('60');
    await expect(page.locator('[data-testid=work-water]')).toContainText('110');
    await page.click('[data-testid=ifnot-water]');
    await expect(page.locator('[data-testid=work-water]')).toContainText('いなかったら');
    await expect(page.locator('[data-testid=work-water]')).toContainText('目標にとどかない');
    await page.screenshot({ path: `${SHOTS}/r04_monster_work.png` });
    // v4.1 (Q2): the key needs the board's 問題・原因 first — finishing the placement alone does not approve the plan
    await page.click('[data-testid=btn-finish]');
    expect((await save(page)).v4?.approved?.stage01).toBeUndefined();
    await page.evaluate(() => { const w = (window as any).__MW; w.closeOverlay(); w.store.setSave((s: any) => { s.flags['s1.board'] = true; }); });
    await mw(page, 'openScreen', 'placement', { stage: 'stage01', team: { water: 'aqua', farm: 'agri', storage: 'friz', delivery: 'logi' } });
    await page.click('[data-testid=btn-run]');
    await page.waitForTimeout(6200);
    await page.click('[data-testid=btn-finish]');
    const s = await save(page);
    // 12/07: finishing approves the plan (作戦の鍵); the actions are recorded with the approved snapshot and copied to
    // usedActions only when the final boss is beaten (the region is restored from that snapshot)
    expect(s.v4.approved.stage01.usedActions).toEqual(expect.arrayContaining(['a_01_water_aqua', 'a_01_grow_agri', 'a_01_cold_friz', 'a_01_logi_logi']));
    expect(s.v4.regions.stage01).toBe('planApproved');
  });

  test('real-world discovery only after clear; cases follow the abilities used; zukan names appear only when found', async ({ page }) => {
    await boot(page, baseSave());
    // before clear: no company names anywhere in the zukan
    await mw(page, 'openScreen', 'zukan', { tab: 'company' });
    await expect(page.locator('[data-testid=zukan]')).not.toContainText('ニチレイ');
    await expect(page.locator('[data-testid=zukan]')).not.toContainText('クボタ');
    await mw(page, 'closeOverlay');
    await mw(page, 'openScreen', 'discovery', { stage: 'stage01' });
    await expect(page.locator('[data-testid=discovery]')).toContainText('クリアすると');
    await mw(page, 'closeOverlay');
    // after clear with aqua/agri/friz/logi
    await page.evaluate(() => (window as any).__MW.store.setSave((s: any) => { s.stages.stage01 = 'cleared'; s.stages.stage02 = 'open'; s.usedActions.stage01 = ['a_01_water_aqua', 'a_01_grow_agri', 'a_01_cold_friz', 'a_01_logi_logi']; }));
    await mw(page, 'openScreen', 'reward', { stage: 'stage01' });
    await page.click('[data-testid=btn-discovery]');
    await expect(page.locator('[data-testid=discovery]')).toBeVisible();
    for (let i = 0; i < 4; i++) await page.click('[data-testid=disc-next]');
    await expect(page.locator('[data-testid=case-nichirei_logi]')).toContainText('ニチレイ');
    await expect(page.locator('[data-testid=case-job_farming]')).toBeVisible();
    await expect(page.locator('[data-testid=case-kubota]')).toHaveCount(0); // tech/dro were not used
    await expect(page.locator('[data-testid=case-yamato]')).toContainText('確認中');
    await expect(page.locator('[data-testid=case-yamato]')).not.toContainText('ヤマト');
    await page.click('[data-testid=case-open-nichirei_logi]');
    await expect(page.locator('[data-testid=case-more-nichirei_logi]')).toContainText('確認日');
    await page.screenshot({ path: `${SHOTS}/r05_discovery_cases.png` });
    await page.click('[data-testid=disc-next]');
    await page.click('[data-testid=disc-next]');
    await expect(page.locator('[data-testid=disc-question]')).toBeVisible();
    // applied mission (several valid answers, roles checked)
    await page.click('[data-testid=btn-mission]');
    await page.click('[data-testid=mm-logi]');
    await page.click('[data-testid=mm-ener]');
    await page.click('[data-testid=btn-mission-send]');
    await expect(page.locator('[data-testid=mission-result]')).toContainText('冷やしたまま');
    await page.click('[data-testid=mm-friz]');
    await page.click('[data-testid=btn-mission-send]');
    await expect(page.locator('[data-testid=mission-result]')).toContainText('届いた');
    await page.screenshot({ path: `${SHOTS}/r06_applied_mission.png` });
    expect((await save(page)).missions.m_medicine_village.cleared).toBe(true);
    await mw(page, 'closeOverlay');
    await mw(page, 'openScreen', 'zukan', { tab: 'company' });
    await expect(page.locator('[data-testid=zco-nichirei_logi]')).toContainText('ニチレイ');
    await expect(page.locator('[data-testid=zco-kubota]')).toContainText('？？？');
    await page.screenshot({ path: `${SHOTS}/r07_zukan_company.png` });
    await page.click('[data-testid=ztab-mon]');
    await page.click('[data-testid=zmon-aqua]');
    await page.click('[data-testid=btn-guide]');
    await expect(page.locator('[data-testid=z-guide]')).toContainText('ここで活やくした');
    await expect(page.locator('[data-testid=z-guide]')).not.toContainText('ニチレイ');
  });

  test('own solution → teacher tool → RP: no auto grant, pending does not block, no double grant, re-evaluation, reload', async ({ page, browser }) => {
    await boot(page, baseSave({ stages: { prologue: 'cleared', stage01: 'cleared', stage02: 'cleared', stage03: 'cleared' }, flags: { 'p.cleared': true, 'trial.ending': true }, stageBest: { stage03: { success: true, team: ['ener', 'gear', 'tech', 'link'], score: { 電気: 100, 環境: 90, 費用: 95 }, at: 1 } } }));
    await mw(page, 'openScreen', 'inquiry', { stage: 'stage03' });
    await page.click('[data-testid=inq-new]');
    await page.fill('[data-testid=inq-method]', '学校の屋根に太陽光パネル');
    await page.click('[data-testid=inq-mon-ener]');
    await page.click('[data-testid=inq-kind-game]');
    await page.click('[data-testid=inq-submit]');
    await expect(page.locator('[data-testid=inq-status]')).toContainText('確認待ち');
    expect((await save(page)).inquiry.rp).toBe(0);
    const subCode = await page.locator('[data-testid=inq-code]').inputValue();
    expect(subCode.startsWith('MWS1.')).toBe(true);
    await page.screenshot({ path: `${SHOTS}/r08_inquiry_pending.png` });
    // pending does not block the story
    await mw(page, 'closeOverlay');
    await mw(page, 'openScreen', 'worldmap');
    await expect(page.locator('[data-testid=wm-stage01]')).toBeVisible();
    await mw(page, 'closeOverlay');

    // teacher tool (separate build on :4174)
    const tctx = await browser.newContext({ viewport: { width: 1280, height: 900 } });
    const t = await tctx.newPage();
    await t.goto('http://127.0.0.1:4174/teacher.html');
    await t.click('[data-testid=t-genkey]');
    const pub = await t.locator('[data-testid=t-pubkey]').inputValue();
    await t.fill('[data-testid=t-sub]', subCode);
    await t.click('[data-testid=t-read]');
    await expect(t.locator('[data-testid=t-subview]')).toContainText('学校の屋根に太陽光パネル');
    await expect(t.locator('[data-testid=t-subview]')).toContainText('テスト');
    await t.fill('[data-testid=t-pt-A]', '5'); await t.fill('[data-testid=t-pt-B]', '3'); await t.fill('[data-testid=t-pt-C]', '2');
    await t.fill('[data-testid=t-comment]', '理由をもう少し聞かせてね');
    await t.click('[data-testid=t-oral]');
    await t.click('[data-testid=t-approve]');
    const ev1 = await t.locator('[data-testid=t-out]').inputValue();
    await t.screenshot({ path: `${SHOTS}/r09_teacher_tool.png`, fullPage: true });

    // student: unknown key is refused, then register key and apply
    await mw(page, 'openScreen', 'inquiry', { stage: 'stage03' });
    await page.fill('[data-testid=inq-eval]', ev1);
    await page.click('[data-testid=inq-eval-read]');
    await expect(page.locator('[data-testid=inq-msg]')).toContainText('確かめられない');
    expect((await save(page)).inquiry.rp).toBe(0);
    await page.click('[data-testid=inq-key-toggle]');
    await page.fill('[data-testid=inq-key]', pub);
    await page.click('[data-testid=inq-key-add]');
    await page.fill('[data-testid=inq-eval]', ev1);
    await page.click('[data-testid=inq-eval-read]');
    await expect(page.locator('[data-testid=inq-msg]')).toContainText('+10');
    await expect(page.locator('[data-testid=rp]')).toContainText('10');
    await expect(page.locator('[data-testid=inq-comment]')).toContainText('理由をもう少し');
    // same code again → no double grant
    await page.fill('[data-testid=inq-eval]', ev1);
    await page.click('[data-testid=inq-eval-read]');
    await expect(page.locator('[data-testid=inq-msg]')).toContainText('2回もらえない');
    expect((await save(page)).inquiry.rp).toBe(10);
    // reload: RP and status survive, the code is still refused
    await page.reload();
    await page.click('[data-testid=btn-continue]');
    await page.waitForTimeout(800);
    expect((await save(page)).inquiry.rp).toBe(10);
    await mw(page, 'openScreen', 'inquiry', { stage: 'stage03' });
    await expect(page.locator('[data-testid=inq-status]')).toContainText('確定');
    await page.fill('[data-testid=inq-eval]', ev1);
    await page.click('[data-testid=inq-eval-read]');
    expect((await save(page)).inquiry.rp).toBe(10);
    // teacher edits the evaluation 10 → 20: only +10 is added
    await t.click('text=評価を修正');
    await t.fill('[data-testid=t-pt-A]', '8'); await t.fill('[data-testid=t-pt-B]', '7'); await t.fill('[data-testid=t-pt-C]', '5');
    await t.click('[data-testid=t-approve]');
    const ev2 = await t.locator('[data-testid=t-out]').inputValue();
    await page.fill('[data-testid=inq-eval]', ev2);
    await page.click('[data-testid=inq-eval-read]');
    await expect(page.locator('[data-testid=inq-msg]')).toContainText('+10');
    expect((await save(page)).inquiry.rp).toBe(20);
    await page.screenshot({ path: `${SHOTS}/r10_inquiry_approved.png` });
    // editing after approval makes a new version that needs review again
    await page.fill('[data-testid=inq-method]', '学校の屋根に太陽光パネルとバッテリー');
    await expect(page.locator('[data-testid=inq-status]')).toContainText('下書き');
    expect((await save(page)).inquiry.submissions[0].version).toBe(2);
    expect((await save(page)).inquiry.rp).toBe(20);
    await tctx.close();
  });

  test('student build does not contain the teacher tool', async ({ page }) => {
    const r = await page.request.get('/teacher.html');
    const body = r.ok() ? await r.text() : '';
    expect(body.includes('講師用 評価ツール')).toBe(false);
  });

  test('8-step journey follows the save; work scenes use delivered art, else role cards', async ({ page }) => {
    await boot(page, baseSave({ boards: { stage01: { phase: 2, maxPhase: 2, sorted: ALL_SORTED, sortMistakes: 0, pos: [], edges: [], stakeholders: {}, solutions: [], checks: 0, done: false } } }));
    await mw(page, 'openScreen', 'board', { stage: 'stage01' });
    await expect(page.locator('[data-testid=journey]')).toHaveAttribute('data-current', '3');
    await expect(page.locator('[data-testid=journey]')).toContainText('原因を考える');
    await page.screenshot({ path: `${SHOTS}/r11_journey_board.png` });
    await page.setViewportSize({ width: 1024, height: 768 });
    await page.waitForTimeout(300);
    await page.screenshot({ path: `${SHOTS}/r12_journey_board_ipad.png` });
    // the journey chip must not overlap the board title
    const a = await page.locator('[data-testid=journey]').boundingBox();
    const b = await page.locator('.pb-title').boundingBox();
    expect(a && b && (a.x + a.width <= b.x || a.y >= b.y + b.height)).toBeTruthy();
    await page.setViewportSize({ width: 1280, height: 720 });
    await mw(page, 'closeOverlay');
    await page.evaluate(() => (window as any).__MW.store.setSave((s: any) => { s.stages.stage01 = 'cleared'; s.stages.stage02 = 'open'; s.usedActions.stage01 = ['a_01_water_aqua', 'a_01_grow_agri', 'a_01_cold_friz', 'a_01_logi_logi']; }));
    await mw(page, 'openScreen', 'reward', { stage: 'stage01' });
    await expect(page.locator('[data-testid=journey]')).toHaveAttribute('data-current', '7');
    await expect(page.locator('[data-testid=journey-8]')).toHaveAttribute('data-state', 'locked');
    await page.screenshot({ path: `${SHOTS}/r13_journey_reward.png` });
    await page.click('[data-testid=btn-discovery]');
    await page.click('[data-testid=disc-next]');
    // work scenes: agri (HQ Work 01) is official; aqua has no scene yet → its role card (Work Roles pack); never a missing image
    await expect(page.locator('[data-art="work.agri.stage01"]')).toHaveAttribute('data-art-state', 'official');
    await expect(page.locator('[data-scene="work.aqua.stage01"]')).toHaveAttribute('data-scene-state', 'rolecard');
    await expect(page.locator('[data-testid=discovery] img')).not.toHaveCount(0);
    for (let i = 0; i < 3; i++) await page.click('[data-testid=disc-next]');
    await expect(page.locator('[data-testid=discovery] [data-testid=journey]')).toHaveAttribute('data-current', '0');
    expect((await save(page)).flags['disc.stage01']).toBe(true);
  });
});
