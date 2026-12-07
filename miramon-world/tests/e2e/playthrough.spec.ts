// 体験版 通しプレイ（2026-12-07 新仕様）：タイトル → 相棒診断・加入クイズ → プロローグ → 第1〜3ステージ
// （初戦・撤退 → 聞き込み → 5つの問いのボード → 鍵 → 仲間選び → 再戦 → 復旧 → 報酬 → ふりかえり・投資）→ エンディング → クリア後。
// 1つのセーブで最後まで進め、セーブ/ロード・報酬の重複なし・クリア後の操作も確認する。
// 省略しているのは第3ステージ用の仲間集めミニゲームのみ（エネルモン/テックモン/リンクモンをデバッグAPIで加入。各ミニゲームは他のテストで検証）。
// 旧版（6フェーズのボード → 配置画面）は 12/06 までの通しプレイ。旧画面は残っており、redesign/board spec で検証している。
import { test, expect, type Page } from '@playwright/test';
import { advance, advanceUntil, answerQuiz, clickN, fightBattle, finishAfterClear, fresh, interact, playBoard5, solveAbility, state, pickEvidence } from './helpers';

const OUT = 'artifacts/screenshots/play';
type S = { save: Record<string, any>; ui: { overlay: string | null; screen: string } };
const shot = (page: Page, name: string) => page.screenshot({ path: `${OUT}/${name}.png` });

/** One region: first boss trial → retreat → talk → 5-step board → key → party → final → restore → reward → after-clear. */
async function region(page: Page, stage: string, hq: string, npcs: string[], plan: (string | null)[], tag: string, invest = 0) {
  await page.click('[data-testid=btn-stage-go]');
  await page.waitForTimeout(1500);
  expect(await advanceUntil(page, '[data-testid=bt-confirm]')).toBe(true);
  await shot(page, `${tag}_1_first_boss`);
  await fightBattle(page);
  await expect(page.locator('[data-testid=bt-retreat-ok]')).toBeVisible(); // the first trial never loses anything
  await page.click('[data-testid=bt-retreat-ok]');
  await page.waitForTimeout(400);
  await advance(page);
  for (const id of npcs) await interact(page, id);
  await interact(page, hq);
  if (!(await advanceUntil(page, '[data-testid=board5]', 20))) await page.evaluate((st) => (window as any).__MW.openScreen('board5', { stage: st }), stage);
  await playBoard5(page, plan);
  await expect(page.locator('[data-testid=b5-success]')).toBeVisible();
  await shot(page, `${tag}_2_board_key`);
  await page.click('[data-testid=b5-boss]');
  await expect(page.locator('[data-testid=party-key]')).toBeVisible();
  await page.click('[data-testid=btn-party-go]');
  await fightBattle(page);
  await expect(page.locator('[data-testid=bt-win-ok]')).toBeVisible();
  await shot(page, `${tag}_3_final_win`);
  await page.click('[data-testid=bt-win-ok]');
  await page.waitForTimeout(1200);
  await advanceUntil(page, '[data-testid=reward]');
  await expect(page.locator('[data-testid=reward]')).toBeVisible();
  await shot(page, `${tag}_4_reward`);
  await page.click('[data-testid=btn-reward-ok]');
  await expect(page.locator('[data-testid=after-clear]')).toBeVisible();
  await shot(page, `${tag}_5_after_clear`);
  expect(await finishAfterClear(page, invest)).toBe(true);
}

test('体験版 通しプレイ（12/07）：タイトル → 第3ステージ → エンディング → クリア後', async ({ page }) => {
  test.setTimeout(1_500_000);
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('response', (r) => { if (r.status() === 404) errors.push(`404 ${r.url()}`); });
  await fresh(page);
  await shot(page, '00_title');
  // ---------------- prologue
  await page.click('[data-testid=btn-start]');
  await page.fill('[data-testid=name-input]', 'ハルキ');
  await page.click('[data-testid=btn-avatar-ok]');
  await page.waitForTimeout(500);
  await advance(page);
  await page.click('[data-testid=btn-letter-close]');
  await advance(page);
  await page.waitForTimeout(1500);
  await shot(page, '01_town');
  await interact(page, 'door_lab');
  for (let i = 0; i < 3; i++) { await page.click('[data-testid=diag-1]'); await page.waitForTimeout(120); }
  await shot(page, '01a_diagnosis');
  await page.click('[data-testid=starter-agri]');
  await page.click('[data-testid=btn-starter-ok]');
  await page.click('[data-testid=btn-starter-confirm]');
  expect(await answerQuiz(page)).toBeGreaterThanOrEqual(3);
  await advance(page);
  await solveAbility(page, 'agri');
  await advance(page);
  for (const id of ['clerk', 'farmer_town', 'courier']) await interact(page, id);
  await interact(page, 'door_delivery');
  await page.click('[data-testid=cause-broken]');
  await page.waitForTimeout(1100);
  await page.click('[data-testid=approach-agri]');
  await page.waitForTimeout(900);
  await solveAbility(page, 'agri');
  await clickN(page, '[data-testid=btn-load]', 3);
  await page.waitForTimeout(800);
  await page.click('[data-testid=route-b]');
  await page.waitForTimeout(2400);
  await page.click('[data-testid=btn-delivery-done]');
  await page.waitForTimeout(500);
  await advance(page);
  await expect(page.locator('[data-testid=reward]')).toBeVisible();
  await shot(page, '03_reward_prologue');
  await page.click('[data-testid=btn-reward-ok]');
  expect(((await state(page)) as S).save.stages.stage01).toBe('open');
  // ---------------- stage 01 (recruit aqua / friz / logi on the way, each with a join quiz)
  await page.evaluate(() => (window as any).__MW.openScreen('worldmap'));
  await page.waitForTimeout(300);
  await shot(page, '04_worldmap');
  await page.click('[data-testid=wm-stage01]');
  await page.click('[data-testid=btn-wm-go]');
  // the region helper starts at the stage intro; recruits happen between the trial and the board, so stage 01 is spelled out
  await page.click('[data-testid=btn-stage-go]');
  await page.waitForTimeout(1500);
  await advanceUntil(page, '[data-testid=bt-confirm]');
  await shot(page, '10_s1_first_boss');
  await fightBattle(page);
  await page.click('[data-testid=bt-retreat-ok]');
  await page.waitForTimeout(400);
  await advance(page);
  for (const id of ['gl_farmer', 'gl_manager', 'gl_driver', 'gl_shop', 'gl_resident', 'gl_researcher', 'ev_spring', 'ev_channel', 'ev_warehouse', 'ev_truck', 'ev_shelf', 'ev_price']) await interact(page, id);
  await interact(page, 'gl_hq');
  await advanceUntil(page, '[data-testid=board5]');
  await page.click('[data-testid=b5-p-1]');
  await page.click('[data-testid=b5-next]');
  const n = await page.locator('[data-testid^=b5-cause-]').count();
  for (let i = 0; i < n; i++) { await page.click(`[data-testid=b5-cause-${i}]`); await page.click(`[data-testid=b5-effect-${i}]`); await pickEvidence(page); }
  for (const k of [0, 1]) { if (await page.locator('[data-testid=b5-next]').isEnabled()) break; await page.click(`[data-testid=b5-hypo-${k}]`); }
  await page.click('[data-testid=b5-next]');
  await page.click('[data-testid=close]');
  await page.waitForTimeout(300);
  await interact(page, 'cave_crystal');
  await page.click('[data-testid=btn-recruit]');
  await clickN(page, '[data-testid=tile-1-0]', 3); await clickN(page, '[data-testid=tile-2-0]', 2); await clickN(page, '[data-testid=tile-2-1]', 3); await clickN(page, '[data-testid=tile-2-2]', 1); await clickN(page, '[data-testid=tile-3-2]', 3);
  await page.waitForTimeout(2200);
  await answerQuiz(page);
  await page.click('[data-testid=btn-joined-ok]');
  await interact(page, 'cave_ice');
  await page.click('[data-testid=btn-recruit]');
  for (let i = 0; i < 3; i++) { await page.click('[data-testid=battle-ally]'); await page.waitForTimeout(1100); }
  await page.waitForTimeout(1600);
  await answerQuiz(page);
  await page.click('[data-testid=btn-joined-ok]');
  await interact(page, 'gl_wild_logi');
  await page.click('[data-testid=btn-recruit]');
  for (const [p, pl] of [['veg', 'shop'], ['book', 'school'], ['tool', 'lab']]) { await page.click(`[data-testid=parcel-${p}]`); await page.click(`[data-testid=place-${pl}]`); }
  await page.waitForTimeout(2200);
  await answerQuiz(page);
  await page.click('[data-testid=btn-joined-ok]');
  await interact(page, 'gl_hq');
  await advanceUntil(page, '[data-testid=choice-0]');
  await page.click('[data-testid=choice-0]');
  await expect(page.locator('[data-testid=board5]')).toBeVisible();
  for (const id of ['aqua', 'agri', 'friz', 'logi']) { await page.click(`[data-testid=b5-opt-${id}]`); await page.click('[data-testid=b5-next]'); }
  for (const w of ['residents', 'farmers', 'industry']) await page.click(`[data-testid=b5-pred-${w}-ok]`);
  await page.click('[data-testid=b5-next]');
  await page.click('[data-testid=b5-verify]');
  await expect(page.locator('[data-testid=b5-success]')).toBeVisible();
  await shot(page, '11_s1_board_key');
  await page.click('[data-testid=b5-boss]');
  await page.click('[data-testid=btn-party-go]');
  await fightBattle(page);
  await page.click('[data-testid=bt-win-ok]');
  await page.waitForTimeout(1200);
  await advanceUntil(page, '[data-testid=reward]');
  const miraBefore = ((await state(page)) as S).save.mira;
  await page.click('[data-testid=btn-reward-ok]');
  await shot(page, '12_s1_after_clear');
  expect(await finishAfterClear(page, 1000)).toBe(true);
  let st = (await state(page)) as S;
  expect(st.save.stages.stage01).toBe('cleared');
  expect(st.save.v4.invest.cash).toBe(2000); // 3,000 seed − 1,000 invested; the wallet (ミラ) is separate
  const miraAfter = st.save.mira;
  expect(miraAfter).toBeGreaterThanOrEqual(miraBefore);
  await page.waitForTimeout(1200);
  await shot(page, '13_s1_restored');
  // no duplicate reward: HQ after clear only talks
  await interact(page, 'gl_hq');
  expect(((await state(page)) as S).save.mira).toBe(miraAfter);
  // ---------------- save → reload → continue
  await page.evaluate(() => (window as any).__MW.runActions([{ type: 'save' }]));
  await page.reload();
  await page.click('[data-testid=btn-continue]');
  await page.waitForTimeout(1500);
  st = (await state(page)) as S;
  expect(st.save.stages.stage01).toBe('cleared');
  expect(st.save.mira).toBe(miraAfter);
  expect(st.save.v4.invest.lots.length).toBe(1);
  // ---------------- stage 02 (purifier + pipes + route, with the monsters met so far)
  await page.evaluate(() => (window as any).__MW.openScreen('stageIntro', { stage: 'stage02' }));
  await region(page, 'stage02', 'av_hq', ['av_chief', 'av_fisher', 'av_spring'], ['aqua', 'logi', null, 'B'], '20_s2');
  st = (await state(page)) as S;
  expect(st.save.stages.stage02).toBe('cleared');
  expect(st.save.v4.processed).toContain('invest:update:stage02');
  // ---------------- stage 03
  await page.evaluate(() => (window as any).__MW.runActions(['ener', 'tech', 'link'].map((id) => ({ type: 'monster', id }))));
  await page.evaluate(() => (window as any).__MW.openScreen('stageIntro', { stage: 'stage03' }));
  await region(page, 'stage03', 'vm_hq', ['vm_mayor', 'vm_engineer', 'vm_kid'], ['ener', 'aqua', 'tech', null], '30_s3');
  // ---------------- ending
  await expect(page.locator('[data-testid=ending]')).toBeVisible({ timeout: 10000 });
  for (let i = 0; i < 5; i++) {
    await shot(page, `40_ending_${i + 1}`);
    await page.click('[data-testid=btn-ending-next]');
  }
  const end = (await state(page)) as S;
  expect(end.save.stages.stage03).toBe('cleared');
  expect(end.save.flags['trial.ending']).toBe(true);
  expect(end.save.v4.regions).toMatchObject({ stage01: 'cleared', stage02: 'cleared', stage03: 'cleared' });
  expect(end.ui.overlay).toBeNull();
  // ---------------- after clear: still playable (move, menu, zukan, invest, learning log)
  const p0 = await page.evaluate(() => (window as any).__MW.player());
  await page.keyboard.down('ArrowLeft'); await page.waitForTimeout(500); await page.keyboard.up('ArrowLeft');
  expect((await page.evaluate(() => (window as any).__MW.player())).x).toBeLessThan(p0.x - 10);
  await page.click('[data-testid=btn-menu]');
  await expect(page.locator('[data-testid=btn-ending]')).toBeVisible();
  await page.click('[data-testid=menu-close]');
  await page.click('[data-testid=btn-zukan]');
  await shot(page, '50_zukan_after');
  await page.click('[data-testid=close]');
  await page.evaluate(() => (window as any).__MW.openScreen('invest'));
  await page.waitForTimeout(300);
  await shot(page, '51_invest_after');
  await page.evaluate(() => (window as any).__MW.closeOverlay());
  await page.evaluate(() => (window as any).__MW.openScreen('learning'));
  await page.waitForTimeout(300);
  await shot(page, '52_learning_after');
  expect(errors).toEqual([]);
});
