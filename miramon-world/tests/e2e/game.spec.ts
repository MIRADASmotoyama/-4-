import { test, expect } from '@playwright/test';
import { SHOTS, advance, clickN, fresh, interact, newGameToTown, solveAbility, state } from './helpers';

type S = { save: { flags: Record<string, unknown>; stages: Record<string, string>; monsters: Record<string, unknown>; clues: string[]; mira: number; location: { map: string; x: number; y: number }; techs: string[] }; ui: { screen: string; overlay: string | null } };

test.describe('MIRAMON WORLD — main flow', () => {
  test.describe.configure({ timeout: 480_000 });
  test('title → avatar → letter → town → starter → prologue clear → gate opens', async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await fresh(page);
    await page.screenshot({ path: `${SHOTS}/01_title.png` });
    await page.click('[data-testid=btn-start]');
    await page.fill('[data-testid=name-input]', 'ソラト');
    await page.click('[data-testid=hair-black]');
    await page.click('[data-testid=jacket-blue]');
    await page.waitForTimeout(500);
    await page.screenshot({ path: `${SHOTS}/02_avatar.png` });
    await page.click('[data-testid=btn-avatar-ok]');
    await page.waitForTimeout(500);
    await advance(page);
    await page.screenshot({ path: `${SHOTS}/03_letter.png` });
    await page.click('[data-testid=btn-letter-close]');
    await advance(page);
    await page.waitForTimeout(1500);
    await page.screenshot({ path: `${SHOTS}/04_town.png` });
    // keyboard movement works
    const before = await page.evaluate(() => (window as any).__MW.player());
    await page.keyboard.down('ArrowRight');
    await page.waitForTimeout(500);
    await page.keyboard.up('ArrowRight');
    const after = await page.evaluate(() => (window as any).__MW.player());
    expect(after.x).toBeGreaterThan(before.x + 20);
    // lab → starter
    await interact(page, 'door_lab');
    await page.click('[data-testid=starter-logi]');
    await page.screenshot({ path: `${SHOTS}/05_starter.png` });
    await page.click('[data-testid=btn-starter-ok]');
    await page.click('[data-testid=btn-starter-confirm]');
    await page.waitForTimeout(400);
    await advance(page);
    await solveAbility(page, 'logi');
    await advance(page);
    let st = (await state(page)) as S;
    expect(st.save.flags['p.starter']).toBe(true);
    expect(Object.keys(st.save.monsters)).toContain('logi');
    // delivery center is locked until clues are found
    await interact(page, 'door_delivery');
    st = (await state(page)) as S;
    expect(st.ui.overlay).toBeNull();
    for (const id of ['clerk', 'farmer_town', 'courier']) await interact(page, id);
    await page.screenshot({ path: `${SHOTS}/06_npc_talk.png` });
    st = (await state(page)) as S;
    expect(st.save.clues).toEqual(expect.arrayContaining(['p_shelf', 'p_boxes', 'p_lamp']));
    await interact(page, 'door_delivery');
    await page.click('[data-testid=cause-nopower]'); // wrong first → hint
    await page.click('[data-testid=cause-broken]');
    await page.waitForTimeout(1100);
    await page.click('[data-testid=borrow-tech]');
    await page.click('[data-testid=repair-tech]');
    await page.click('[data-testid=carry-logi]');
    await page.click('[data-testid=btn-team-ok]');
    await page.click('[data-testid=btn-scan]');
    await clickN(page, '[data-testid=part-g1]', 3);
    await clickN(page, '[data-testid=part-b1]', 3);
    await clickN(page, '[data-testid=part-c1]', 1);
    await page.screenshot({ path: `${SHOTS}/07_repair.png` });
    await page.click('[data-testid=btn-start-machine]');
    await page.waitForTimeout(2400);
    await clickN(page, '[data-testid=btn-load]', 3);
    await page.waitForTimeout(800);
    await page.click('[data-testid=route-b]');
    await page.waitForTimeout(2400);
    await page.click('[data-testid=btn-delivery-done]');
    await page.waitForTimeout(500);
    await advance(page);
    st = (await state(page)) as S;
    expect(st.save.flags['p.cleared']).toBe(true);
    expect(st.save.stages.stage01).toBe('open');
    expect(st.save.monsters.tech).toBeUndefined(); // borrowed helper returned
    await page.waitForTimeout(800);
    await page.screenshot({ path: `${SHOTS}/08_town_restored.png` });
    expect(errors).toEqual([]);
  });

  test('every starter can finish its ability tutorial (no dead ends)', async ({ page }) => {
    test.setTimeout(900_000);
    for (const s of ['tech', 'agri', 'ener', 'logi']) {
      await fresh(page);
      await newGameToTown(page, 'テスト', s);
      const st = (await state(page)) as S;
      expect(st.save.flags['p.starter'], s).toBe(true);
      expect(st.ui.overlay, s).toBeNull();
    }
  });

  test('stage 01: interviews, board (with wrong link hint), recruits, failed plan, improved plan, recovery, next stage', async ({ page }) => {
    await fresh(page);
    await newGameToTown(page, 'テスト', 'agri');
    await page.evaluate(() => (window as any).__MW.runActions([{ type: 'flag', key: 'p.cleared' }, { type: 'stage', id: 'stage01', status: 'open' }]));
    await page.evaluate(() => (window as any).__MW.openScreen('worldmap'));
    await page.waitForTimeout(400);
    await page.screenshot({ path: `${SHOTS}/09_worldmap.png` });
    await page.click('[data-testid=wm-stage01]');
    await page.click('[data-testid=btn-wm-go]');
    await page.click('[data-testid=btn-stage-go]');
    await page.waitForTimeout(1500);
    await advance(page);
    for (const id of ['gl_farmer', 'gl_manager', 'gl_driver', 'gl_shop', 'gl_resident', 'gl_researcher', 'ev_spring', 'ev_channel', 'ev_warehouse', 'ev_truck', 'ev_shelf', 'ev_price']) await interact(page, id);
    await page.screenshot({ path: `${SHOTS}/10_greenland.png` });
    await interact(page, 'gl_hq');
    await page.click('[data-testid=bnode-water]');
    await page.click('[data-testid=bnode-reach]');
    await expect(page.locator('[data-testid=board]')).toContainText('ミラ博士');
    for (const [a, b] of [['water', 'prod'], ['labor', 'prod'], ['loss', 'reach'], ['prod', 'shortage'], ['reach', 'shortage'], ['shortage', 'price']]) {
      await page.click(`[data-testid=bnode-${a}]`);
      await page.click(`[data-testid=bnode-${b}]`);
    }
    await page.click('[data-testid=bnode-env]');
    await page.click('[data-testid=env-zone]');
    await page.screenshot({ path: `${SHOTS}/11_board.png` });
    await page.click('[data-testid=btn-board-done]');
    await advance(page);
    // recruit aqua (pipes) and friz (ice) and logi (carry)
    await interact(page, 'cave_crystal');
    await page.screenshot({ path: `${SHOTS}/12_encounter.png` });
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
    // plan: first fail (no water), then improve
    await interact(page, 'gl_hq');
    const put = async (slot: string, id: string) => { await page.click(`[data-testid=slot-${slot}]`); await page.click(`[data-testid=pick-${id}]`); };
    await put('farm', 'agri'); await put('storage', 'friz'); await put('delivery', 'logi');
    await page.click('[data-testid=btn-run]');
    await page.waitForTimeout(6200);
    await expect(page.locator('[data-testid=hints]')).toContainText('水');
    const mira = ((await state(page)) as S).save.mira;
    await page.click('[data-testid=btn-retry]');
    await put('water', 'aqua');
    await page.screenshot({ path: `${SHOTS}/13_placement.png` });
    await page.click('[data-testid=btn-run]');
    await page.waitForTimeout(6200);
    await page.screenshot({ path: `${SHOTS}/14_success.png` });
    expect(((await state(page)) as S).save.mira).toBe(mira); // trial never costs personal money
    await page.click('[data-testid=btn-finish]');
    await page.waitForTimeout(400);
    await advance(page);
    const st = (await state(page)) as S;
    expect(st.save.stages.stage01).toBe('cleared');
    expect(st.save.stages.stage02).toBe('open');
    await page.waitForTimeout(1200);
    await page.evaluate(() => (window as any).__MW.teleport(1100, 1250));
    await page.waitForTimeout(900);
    await page.screenshot({ path: `${SHOTS}/15_greenland_restored.png` });
  });

  test('save → reload → continue restores progress; corrupt save is recovered from backup', async ({ page }) => {
    await fresh(page);
    await newGameToTown(page, 'セーブ', 'tech');
    await page.click('[data-testid=btn-menu]');
    await page.click('[data-testid=btn-save]');
    await page.click('[data-testid=menu-close]');
    await page.evaluate(() => (window as any).__MW.teleport(1500, 900));
    await page.click('[data-testid=btn-menu]');
    await page.click('[data-testid=btn-save]');
    await page.reload();
    await page.waitForSelector('[data-testid=title]');
    await page.click('[data-testid=btn-continue]');
    await page.waitForTimeout(1500);
    let st = (await state(page)) as S;
    expect(st.ui.screen).toBe('explore');
    expect(st.save.flags['p.starter']).toBe(true);
    expect(Math.abs(st.save.location.x - 1500)).toBeLessThan(40);
    // corrupt the main save → continue loads the backup
    await page.evaluate(() => localStorage.setItem('miramon-world/save/v1', '{oops'));
    await page.reload();
    await page.waitForSelector('[data-testid=title]');
    await page.click('[data-testid=btn-continue]');
    await page.waitForTimeout(1200);
    st = (await state(page)) as S;
    expect(st.ui.screen).toBe('explore');
    expect(st.save.flags['p.starter']).toBe(true);
    // new game with existing save asks for confirmation
    await page.reload();
    await page.click('[data-testid=btn-start]');
    await expect(page.locator('[data-testid=confirm-new]')).toBeVisible();
  });

  test('zukan, lab (evolution + mira-link), shop, settings', async ({ page }) => {
    await fresh(page);
    await newGameToTown(page, 'ラボ', 'agri');
    await page.evaluate(() => {
      const M = (window as any).__MW;
      M.runActions([{ type: 'monster', id: 'aqua' }, { type: 'flag', key: 'p.cleared' }, { type: 'flag', key: 'stage01.cleared' }, { type: 'stage', id: 'stage01', status: 'cleared' }, { type: 'item', id: 'snack', n: 5 }]);
      M.store.setSave((s: any) => { s.monsters.agri.level = 5; s.monsters.agri.exp = 140; });
    });
    await page.click('[data-testid=btn-zukan]');
    await page.waitForTimeout(400);
    await page.screenshot({ path: `${SHOTS}/16_zukan.png` });
    await page.click('[data-testid=ztab-company]');
    await expect(page.locator('[data-testid=zukan]')).toContainText('クボタ');
    await page.click('[data-testid=close]');
    await page.evaluate(() => (window as any).__MW.openScreen('lab', { tab: 'link' }));
    await page.click('[data-testid=linkmon-agri]');
    await page.click('[data-testid=linkmon-aqua]');
    await page.click('[data-testid=btn-link]');
    await page.waitForTimeout(1800);
    await page.screenshot({ path: `${SHOTS}/17_miralink.png` });
    expect(((await state(page)) as S).save.techs).toContain('agri-aqua');
    await page.click('[data-testid=labtab-evo]');
    await page.click('[data-testid=evo-agri]');
    await page.click('[data-testid=btn-evolve]');
    await page.waitForTimeout(800);
    await page.screenshot({ path: `${SHOTS}/18_evolution.png` });
    expect((((await state(page)) as S).save.monsters.agri as { form: number }).form).toBe(2);
    await page.click('[data-testid=close]');
    await page.evaluate(() => (window as any).__MW.openScreen('shop'));
    const before = ((await state(page)) as S).save.mira;
    await page.click('[data-testid=shop-ration]');
    await page.click('[data-testid=btn-buy]');
    expect(((await state(page)) as S).save.mira).toBe(before - 20);
    await page.screenshot({ path: `${SHOTS}/19_shop.png` });
    await page.click('[data-testid=close]');
    await page.click('[data-testid=btn-menu]');
    await page.click('[data-testid=btn-open-settings]');
    await page.click('[data-testid=toggle-ruby]');
    await page.screenshot({ path: `${SHOTS}/20_settings.png` });
  });

  test('stages 02 and 03 can be cleared with their own mechanics', async ({ page }) => {
    await fresh(page);
    await newGameToTown(page, 'テスト', 'tech');
    await page.evaluate(() => {
      const M = (window as any).__MW;
      for (const id of ['aqua', 'gear', 'ener']) M.runActions([{ type: 'monster', id }]);
      M.runActions([{ type: 'flag', key: 'p.cleared' }, { type: 'flag', key: 'stage01.cleared' }, { type: 'stage', id: 'stage01', status: 'cleared' }, { type: 'stage', id: 'stage02', status: 'open' }]);
      M.openScreen('stageIntro', { stage: 'stage02' });
    });
    await page.click('[data-testid=btn-stage-go]');
    await page.waitForTimeout(1500);
    await advance(page);
    for (const id of ['av_chief', 'av_fisher', 'av_spring']) await interact(page, id);
    await interact(page, 'av_hq');
    await page.click('[data-testid=s2-purifier-aqua]');
    await page.click('[data-testid=s2-pipe-gear]');
    await page.click('[data-testid=btn-run2]');
    await page.screenshot({ path: `${SHOTS}/21_stage2_plan.png` });
    await page.click('[data-testid=btn-finish2]');
    await advance(page);
    expect(((await state(page)) as S).save.stages.stage02).toBe('cleared');
    await page.evaluate(() => (window as any).__MW.openScreen('stageIntro', { stage: 'stage03' }));
    await page.click('[data-testid=btn-stage-go]');
    await page.waitForTimeout(1500);
    await advance(page);
    for (const id of ['vm_mayor', 'vm_engineer', 'vm_kid']) await interact(page, id);
    await interact(page, 'vm_hq');
    await page.click('[data-testid=s3-gen1-ener]');
    await page.click('[data-testid=s3-gen2-gear]');
    await page.click('[data-testid=s3-storage-tech]');
    await page.click('[data-testid=btn-run3]');
    await page.screenshot({ path: `${SHOTS}/22_stage3_plan.png` });
    await page.click('[data-testid=btn-finish3]');
    await advance(page);
    expect(((await state(page)) as S).save.stages.stage03).toBe('cleared');
  });

  test('touch: virtual stick moves the player; iPad and portrait layouts', async ({ browser }) => {
    const ctx = await browser.newContext({ viewport: { width: 1024, height: 768 }, hasTouch: true, isMobile: false });
    const page = await ctx.newPage();
    await fresh(page);
    await page.screenshot({ path: `${SHOTS}/23_ipad_title.png` });
    await newGameToTown(page, 'タッチ', 'ener');
    const box = (await page.locator('[data-testid=stick]').boundingBox())!;
    const before = await page.evaluate(() => (window as any).__MW.player());
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
    await page.mouse.down();
    await page.mouse.move(box.x + box.width / 2, box.y + box.height - 2, { steps: 4 });
    await page.waitForTimeout(600);
    await page.mouse.up();
    const after = await page.evaluate(() => (window as any).__MW.player());
    expect(Math.hypot(after.x - before.x, after.y - before.y)).toBeGreaterThan(20);
    await page.screenshot({ path: `${SHOTS}/24_ipad_town.png` });
    await page.setViewportSize({ width: 768, height: 1024 });
    await page.waitForTimeout(400);
    await expect(page.locator('.rotate-hint.show')).toBeVisible();
    await page.screenshot({ path: `${SHOTS}/25_portrait_hint.png` });
    await ctx.close();
  });
});
