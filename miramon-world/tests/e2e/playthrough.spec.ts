// 体験版 Ver.1.0 の通しプレイ：タイトル → プロローグ → 第1〜3ステージ → エンディング → クリア後の自由行動。
// 1つのセーブで最後まで進め、セーブ/ロード・報酬の重複なし・クリア後の操作も確認する。
// 省略しているのは第3ステージ用の仲間集めミニゲームのみ（エネルモン/テックモン/リンクモンをデバッグAPIで加入。各ミニゲームは他のテストで検証）。
import { test, expect, type Page } from '@playwright/test';
import { advance, clickN, fresh, interact, solveAbility, state } from './helpers';
import { BOARDS } from '../../src/content/boards';
import { solvedBoard } from '../../src/core/rules/board';

const OUT = 'artifacts/screenshots/play';
type S = { save: Record<string, any>; ui: { overlay: string | null; screen: string } };
const shot = (page: Page, name: string) => page.screenshot({ path: `${OUT}/${name}.png` });

/** Play a stage's problem board through the UI (all 6 phases) with monsters the player owns. */
async function playBoard(page: Page, stage: string, tag: string) {
  const def = BOARDS[stage];
  const owned = Object.keys(((await state(page)) as S).save.monsters);
  await expect(page.locator('[data-testid=board]')).toBeVisible();
  // 1: sort every info card into its bin
  for (const i of def.infos) {
    if (!(await page.locator(`[data-testid=info-${i.id}]`).count())) continue;
    await page.click(`[data-testid=info-${i.id}]`);
    await page.click(`[data-testid=bin-${i.bin}]`);
  }
  await shot(page, `${tag}_1_sort`);
  await page.click('[data-testid=btn-next]');
  // 2: cause → effect map (only the important links)
  for (const r of def.relations.filter((x) => x.kind === 'core')) {
    await page.click(`[data-testid=fnode-${r.from}] .bn-head`);
    await page.click(`[data-testid=fnode-${r.to}] .bn-head`);
  }
  await page.click('[data-testid=btn-check]');
  await expect(page.locator('[data-testid=btn-next]')).toBeEnabled();
  await shot(page, `${tag}_2_map`);
  await page.click('[data-testid=btn-next]');
  // 3: stakeholders (a minus and a plus for each)
  for (const sh of def.stakeholders.slice(0, def.minStakeholders + 1)) {
    for (const o of sh.options.filter((x) => x.kind !== 'wrong')) await page.click(`[data-testid=sopt-${sh.id}-${o.id}]`);
  }
  await page.click('[data-testid=btn-check]');
  await expect(page.locator('[data-testid=btn-next]')).toBeEnabled();
  await page.click('[data-testid=btn-next]');
  // 4: plan — reference solutions, each staffed by an owned monster that fits
  const ref = solvedBoard(def);
  for (const p of ref.solutions) await page.click(`[data-testid=sol-add-${p.id}]`);
  for (const e of ref.edges.filter((x) => x.kind === 'solution')) {
    await page.click(`[data-testid=fsol-${e.source}] .bn-head`);
    await page.click(`[data-testid=fnode-${e.target}] .bn-head`);
    const sd = def.solutions.find((x) => x.id === e.source)!;
    const mon = sd.monsters.find((m) => owned.includes(m)) ?? sd.monsters[0];
    await page.click(`[data-testid=solopen-${e.source}]`);
    await page.click(`[data-testid=mon-pick-${mon}]`);
    await page.click('[data-testid=btn-sol-close]');
  }
  await page.click('[data-testid=btn-check]');
  await expect(page.locator('[data-testid=btn-next]')).toBeEnabled();
  await shot(page, `${tag}_4_plan`);
  await page.click('[data-testid=btn-next]');
  // 5 → 6 → execute
  await expect(page.locator('[data-testid=btn-next]')).toBeEnabled();
  await page.click('[data-testid=btn-next]');
  await shot(page, `${tag}_6_review`);
  await page.click('[data-testid=btn-exec]');
}

test('体験版 通しプレイ：タイトル → 第3ステージ → エンディング → クリア後', async ({ page }) => {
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
  await page.click('[data-testid=starter-agri]');
  await page.click('[data-testid=btn-starter-ok]');
  await page.click('[data-testid=btn-starter-confirm]');
  await page.waitForTimeout(400);
  await advance(page);
  await solveAbility(page, 'agri');
  await advance(page);
  for (const id of ['clerk', 'farmer_town', 'courier']) await interact(page, id);
  await interact(page, 'door_delivery');
  await page.click('[data-testid=cause-broken]');
  await page.waitForTimeout(1100);
  await page.click('[data-testid=borrow-tech]');
  await page.click('[data-testid=borrow-logi]').catch(() => {});
  await page.click('[data-testid=repair-tech]');
  await page.click('[data-testid=carry-logi]');
  await shot(page, '02_delivery_steps');
  await page.click('[data-testid=btn-team-ok]');
  await page.click('[data-testid=btn-scan]');
  await clickN(page, '[data-testid=part-g1]', 3);
  await clickN(page, '[data-testid=part-b1]', 3);
  await clickN(page, '[data-testid=part-c1]', 1);
  await page.click('[data-testid=btn-start-machine]');
  await page.waitForTimeout(2400);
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
  // ---------------- stage 01
  await page.evaluate(() => (window as any).__MW.openScreen('worldmap'));
  await page.waitForTimeout(300);
  await shot(page, '04_worldmap');
  await page.click('[data-testid=wm-stage01]');
  await page.click('[data-testid=btn-wm-go]');
  await shot(page, '05_stage_intro');
  await page.click('[data-testid=btn-stage-go]');
  await page.waitForTimeout(1500);
  await advance(page);
  for (const id of ['gl_farmer', 'gl_manager', 'gl_driver', 'gl_shop', 'gl_resident', 'gl_researcher', 'ev_spring', 'ev_channel', 'ev_field', 'ev_warehouse', 'ev_truck', 'ev_shelf', 'ev_price']) await interact(page, id);
  // recruit the monsters a typical plan needs (water, cold, delivery)
  await interact(page, 'cave_crystal');
  await page.click('[data-testid=btn-recruit]');
  await clickN(page, '[data-testid=tile-1-0]', 3); await clickN(page, '[data-testid=tile-2-0]', 2); await clickN(page, '[data-testid=tile-2-1]', 3); await clickN(page, '[data-testid=tile-2-2]', 1); await clickN(page, '[data-testid=tile-3-2]', 3);
  await page.waitForTimeout(2200);
  await page.click('[data-testid=btn-joined-ok]');
  await interact(page, 'cave_ice');
  await page.click('[data-testid=btn-recruit]');
  for (const k of ['right', 'right', 'down', 'down', 'right', 'right', 'up', 'up', 'right', 'right', 'down', 'down', 'down', 'down']) await page.click(`[data-testid=ice-${k}]`);
  await page.waitForTimeout(2200);
  await page.click('[data-testid=btn-joined-ok]');
  await interact(page, 'gl_wild_logi');
  await page.click('[data-testid=btn-recruit]');
  for (const [p, pl] of [['veg', 'shop'], ['book', 'school'], ['tool', 'lab']]) { await page.click(`[data-testid=parcel-${p}]`); await page.click(`[data-testid=place-${pl}]`); }
  await page.waitForTimeout(2200);
  await page.click('[data-testid=btn-joined-ok]');
  await interact(page, 'gl_hq');
  await playBoard(page, 'stage01', '10_s1_board');
  await expect(page.locator('[data-testid=placement]')).toBeVisible();
  await shot(page, '11_s1_project');
  await page.click('[data-testid=btn-run]');
  await expect(page.locator('[data-testid=proj-result]')).toBeVisible({ timeout: 15000 });
  await shot(page, '12_s1_result');
  const ok1 = await page.locator('[data-testid=btn-finish]').count();
  if (!ok1) { // the player's plan did not reach 90 — improve it like a player would (hints) and retry
    await page.click('[data-testid=btn-retry]');
    for (const [sl, m] of [['water', 'aqua'], ['storage', 'friz'], ['delivery', 'logi']]) { await page.click(`[data-testid=slot-${sl}]`); await page.click(`[data-testid=pick-${m}]`); }
    await page.click('[data-testid=btn-run]');
    await expect(page.locator('[data-testid=btn-finish]')).toBeVisible({ timeout: 15000 });
  }
  const miraBefore = ((await state(page)) as S).save.mira;
  await page.click('[data-testid=btn-finish]');
  await page.waitForTimeout(400);
  await advance(page);
  await expect(page.locator('[data-testid=reward]')).toBeVisible();
  await page.click('[data-testid=btn-reward-ok]');
  const miraAfter = ((await state(page)) as S).save.mira;
  expect(miraAfter).toBe(miraBefore + 150);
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
  expect(((await state(page)) as S).save.stages.stage01).toBe('cleared');
  expect(((await state(page)) as S).save.mira).toBe(miraAfter);
  // ---------------- stage 02
  await page.evaluate(() => (window as any).__MW.openScreen('stageIntro', { stage: 'stage02' }));
  await page.click('[data-testid=btn-stage-go]');
  await page.waitForTimeout(1500);
  await advance(page);
  for (const id of ['av_chief', 'av_fisher', 'av_spring', 'av_doctor', 'av_river']) await interact(page, id);
  await interact(page, 'av_hq');
  await playBoard(page, 'stage02', '20_s2_board');
  await expect(page.locator('[data-testid=placement2]')).toBeVisible();
  await page.click('[data-testid=btn-run2]');
  await shot(page, '21_s2_result');
  await page.click('[data-testid=btn-finish2]');
  await advance(page);
  await page.click('[data-testid=btn-reward-ok]');
  expect(((await state(page)) as S).save.stages.stage02).toBe('cleared');
  // ---------------- stage 03
  await page.evaluate(() => (window as any).__MW.runActions(['ener', 'tech', 'link'].map((id) => ({ type: 'monster', id }))));
  await page.evaluate(() => (window as any).__MW.openScreen('stageIntro', { stage: 'stage03' }));
  await page.click('[data-testid=btn-stage-go]');
  await page.waitForTimeout(1500);
  await advance(page);
  for (const id of ['vm_mayor', 'vm_engineer', 'vm_kid']) await interact(page, id);
  await interact(page, 'vm_hq');
  await playBoard(page, 'stage03', '30_s3_board');
  await expect(page.locator('[data-testid=placement3]')).toBeVisible();
  // the board's plan has one generator; a first run shows the evening/night shortage, then add a second one like a player would
  await page.click('[data-testid=btn-run3]');
  await shot(page, '31a_s3_first_try');
  for (const t of ['s3-gen1-aqua', 's3-gen2-ener', 's3-storage-link', 's3-saving-tech']) await page.click(`[data-testid=${t}]`);
  await page.click('[data-testid=btn-run3]');
  await shot(page, '31_s3_result');
  await page.click('[data-testid=btn-finish3]');
  await advance(page);
  await expect(page.locator('[data-testid=reward]')).toBeVisible();
  await page.click('[data-testid=btn-reward-ok]');
  // ---------------- ending
  await expect(page.locator('[data-testid=ending]')).toBeVisible();
  for (let i = 0; i < 5; i++) {
    await shot(page, `40_ending_${i + 1}`);
    await page.click('[data-testid=btn-ending-next]');
  }
  const end = (await state(page)) as S;
  expect(end.save.stages.stage03).toBe('cleared');
  expect(end.save.flags['trial.ending']).toBe(true);
  expect(end.ui.overlay).toBeNull();
  // ---------------- after clear: still playable (move, menu, zukan, lab)
  const p0 = await page.evaluate(() => (window as any).__MW.player());
  await page.keyboard.down('ArrowLeft'); await page.waitForTimeout(500); await page.keyboard.up('ArrowLeft');
  expect((await page.evaluate(() => (window as any).__MW.player())).x).toBeLessThan(p0.x - 10);
  await page.click('[data-testid=btn-menu]');
  await expect(page.locator('[data-testid=btn-ending]')).toBeVisible();
  await page.click('[data-testid=menu-close]');
  await page.click('[data-testid=btn-zukan]');
  await shot(page, '50_zukan_after');
  await page.click('[data-testid=close]');
  expect(errors).toEqual([]);
});
