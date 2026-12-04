import { test, expect } from '@playwright/test';
import { SHOTS, advance, clickN, fresh, interact, linkCards, newGameToTown, solveAbility, solveBoardPhase1, state } from './helpers';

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
    // the partner's own approach (logi: carry the boxes directly — no borrowed helpers)
    await page.screenshot({ path: `${SHOTS}/07_repair.png` });
    await page.click('[data-testid=approach-logi]');
    await page.waitForTimeout(600);
    await clickN(page, '[data-testid=btn-load]', 3);
    await page.waitForTimeout(800);
    await page.click('[data-testid=route-b]');
    await page.waitForTimeout(2400);
    await page.click('[data-testid=btn-delivery-done]');
    await page.waitForTimeout(500);
    await advance(page);
    // ⑧ thanks (dialogue) → ⑨ reward screen
    await expect(page.locator('[data-testid=reward]')).toContainText('クエストクリア');
    await page.screenshot({ path: `${SHOTS}/08a_reward.png` });
    await page.click('[data-testid=btn-reward-ok]');
    st = (await state(page)) as S;
    expect(st.save.flags['p.cleared']).toBe(true);
    expect(st.save.stages.stage01).toBe('open');
    expect(Object.keys(st.save.monsters)).toEqual(['logi']); // cleared with the partner only
    await page.waitForTimeout(800);
    await page.screenshot({ path: `${SHOTS}/08_town_restored.png` });
    expect(errors).toEqual([]);
  });

  test('every starter clears the prologue with only its partner (own approach)', async ({ page }) => {
    test.setTimeout(900_000);
    for (const s of ['tech', 'agri', 'ener']) {
      await fresh(page);
      await newGameToTown(page, 'テスト', s);
      for (const id of ['clerk', 'farmer_town', 'courier']) await interact(page, id);
      await interact(page, 'door_delivery');
      await page.click('[data-testid=cause-broken]');
      await page.waitForTimeout(1100);
      const other = s === 'tech' ? 'logi' : 'tech';
      await page.click(`[data-testid=approach-${other}]`); // someone else's job → explained, no penalty
      await page.click(`[data-testid=approach-${s}]`);
      await page.waitForTimeout(900);
      await solveAbility(page, s);
      await clickN(page, '[data-testid=btn-load]', 3);
      await page.waitForTimeout(800);
      await page.click('[data-testid=route-b]');
      await page.waitForTimeout(2400);
      await page.click('[data-testid=btn-delivery-done]');
      await page.waitForTimeout(500);
      await advance(page);
      await page.click('[data-testid=btn-reward-ok]');
      const st = (await state(page)) as S;
      expect(st.save.flags['p.cleared'], s).toBe(true);
      expect(Object.keys(st.save.monsters), s).toEqual([s]);
    }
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
    // ---- problem-solving board (2026-11-30 redesign): played through the real UI
    await interact(page, 'gl_hq');
    await expect(page.locator('[data-testid=board]')).toBeVisible();
    await expect(page.locator('[data-testid=board]')).toContainText('ミラ博士');
    await solveBoardPhase1(page, { i_price: 'guess', i_env: 'condition' });
    await page.screenshot({ path: `${SHOTS}/11a_board_sort.png` });
    await page.click('[data-testid=btn-next]');
    // phase 2: a wrong arrow gets a hint (not the answer), then undo it
    await linkCards(page, 'price', 'shortage');
    await page.click('[data-testid=btn-check]');
    await expect(page.locator('[data-testid=doc-msg]')).toContainText('順番');
    await expect(page.locator('[data-testid="edge-hint-c--price--shortage"]')).toBeVisible();
    await page.click('[data-testid=btn-undo]');
    await expect(page.locator('.react-flow__edge')).toHaveCount(0);
    for (const [a, b] of [['rain', 'water'], ['water', 'prod'], ['labor', 'late'], ['late', 'prod'], ['cold', 'spoil'], ['spoil', 'shortage'], ['truck', 'reach'], ['reach', 'shortage'], ['prod', 'shortage'], ['shortage', 'price'], ['price', 'household'], ['price', 'restaurant']]) await linkCards(page, a, b);
    // arrows follow a card that is dragged
    const edgeD = () => page.locator('.react-flow__edge[data-id="c--price--household"] path.react-flow__edge-path').getAttribute('d');
    const before = await edgeD();
    const box = (await page.locator('[data-testid=fnode-household] .bn-head').boundingBox())!;
    await page.mouse.move(box.x + 30, box.y + 8); await page.mouse.down(); await page.mouse.move(box.x - 40, box.y + 60, { steps: 8 }); await page.mouse.up();
    expect(await edgeD()).not.toBe(before);
    await page.click('[data-testid=btn-check]');
    await expect(page.locator('[data-testid=doc-msg]')).toContainText('すばらしい');
    await page.screenshot({ path: `${SHOTS}/11b_board_map.png` });
    await page.click('[data-testid=btn-next]');
    // phase 3: stakeholders (one wrong pick is flagged, then fixed)
    await page.click('[data-testid=sopt-residents-c]');
    await page.click('[data-testid=btn-check]');
    await expect(page.locator('[data-testid=doc-msg]')).toContainText('天気');
    await page.click('[data-testid=sopt-residents-c]');
    for (const o of ['residents-a', 'farmers-a', 'farmers-b', 'logistics-a', 'market-a']) await page.click(`[data-testid=sopt-${o}]`);
    await page.click('[data-testid=btn-check]');
    await expect(page.locator('[data-testid=doc-msg]')).toContainText('いろいろな立場');
    await page.click('[data-testid=btn-next]');
    // phase 4: solutions linked to causes, monsters chosen, cost/demerit seen
    const plan: [string, string, string][] = [['sol_water', 'rain', 'aqua'], ['sol_grow', 'late', 'agri'], ['sol_cold', 'cold', 'friz'], ['sol_logi', 'truck', 'logi']];
    for (const [sol] of plan) await page.click(`[data-testid=sol-add-${sol}]`);
    for (const [sol, cause, mon] of plan) {
      await linkCards(page, sol, cause, 'fsol');
      await page.click(`[data-testid=solopen-${sol}]`);
      await expect(page.locator('[data-testid=sol-demerit]')).toBeVisible();
      await page.click(`[data-testid=mon-pick-${mon}]`);
      await page.click('[data-testid=btn-sol-close]');
    }
    await page.click('[data-testid=btn-check]');
    await expect(page.locator('[data-testid=doc-msg]')).toContainText('いいプラン');
    await page.screenshot({ path: `${SHOTS}/11c_board_plan.png` });
    await page.click('[data-testid=btn-next]');
    // phase 5: missing monsters link to exploration
    await expect(page.locator('[data-testid=need-aqua]')).toContainText('まだ仲間じゃない');
    await page.click('[data-testid=btn-seek-aqua]');
    expect(((await state(page)) as S).save.flags['s1.board']).toBe(true);
    // recruit aqua (pipes) and friz (ice) and logi (carry)
    await interact(page, 'cave_crystal');
    await page.screenshot({ path: `${SHOTS}/12_encounter.png` });
    await page.click('[data-testid=btn-recruit]');
    await clickN(page, '[data-testid=tile-1-0]', 3); await clickN(page, '[data-testid=tile-2-0]', 2); await clickN(page, '[data-testid=tile-2-1]', 3); await clickN(page, '[data-testid=tile-2-2]', 1); await clickN(page, '[data-testid=tile-3-2]', 3);
    await page.waitForTimeout(2200);
    await page.click('[data-testid=btn-joined-ok]');
    await interact(page, 'cave_ice');
    await page.click('[data-testid=btn-recruit]');
    // crisis battle: wrong ability first (explains why), then the right kind of work
    await page.click('[data-testid=battle-agri]');
    await expect(page.locator('[data-testid=battle-log]')).toContainText('得意');
    for (let i = 0; i < 3; i++) { await page.click('[data-testid=battle-ally]'); await page.waitForTimeout(1100); }
    await page.waitForTimeout(1600);
    await page.click('[data-testid=btn-joined-ok]');
    await interact(page, 'gl_wild_logi');
    await page.click('[data-testid=btn-recruit]');
    for (const [p, pl] of [['veg', 'shop'], ['book', 'school'], ['tool', 'lab']]) { await page.click(`[data-testid=parcel-${p}]`); await page.click(`[data-testid=place-${pl}]`); }
    await page.waitForTimeout(2200);
    await page.click('[data-testid=btn-joined-ok]');
    // back to HQ → revisit the saved board → phase 5 now complete → review → execute (team pre-filled from the plan)
    await interact(page, 'gl_hq');
    await page.click('[data-testid=choice-1]');
    await expect(page.locator('[data-testid=need-aqua]')).toContainText('なかま');
    await page.click('[data-testid=btn-next]');
    await expect(page.locator('[data-testid=crit-logic]')).toBeVisible();
    await page.screenshot({ path: `${SHOTS}/11d_board_review.png` });
    await page.click('[data-testid=btn-exec]');
    for (const sl of ['water', 'farm', 'storage', 'delivery']) await expect(page.locator(`[data-testid=slot-${sl}] img`)).toBeVisible();
    // first try without water (fails with a hint), then improve
    const put = async (slot: string, id: string) => { await page.click(`[data-testid=slot-${slot}]`); await page.click(`[data-testid=pick-${id}]`); };
    await page.click('[data-testid=slot-water]'); await page.click('[data-testid=btn-unassign]');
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
    await expect(page.locator('[data-testid=compare]')).toContainText('解決前');
    await page.click('[data-testid=btn-finish]');
    await page.waitForTimeout(400);
    await advance(page);
    await expect(page.locator('[data-testid=reward]')).toBeVisible();
    await page.screenshot({ path: `${SHOTS}/14a_reward_stage1.png` });
    await page.click('[data-testid=btn-reward-ok]');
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
      M.store.setSave((s: any) => { s.monsters.agri.level = 5; s.monsters.agri.exp = 140; s.discovered = ['kubota_smartagri']; }); // real company names appear only after REAL WORLD DISCOVERY
    });
    await page.click('[data-testid=btn-zukan]');
    await page.waitForTimeout(400);
    await page.screenshot({ path: `${SHOTS}/16_zukan.png` });
    await page.click('[data-testid=zf-水]');
    await expect(page.locator('[data-testid^=zmon-]')).toHaveCount(1);
    await page.click('[data-testid=zmon-aqua]');
    await page.click('[data-testid=btn-fav]');
    await page.click('[data-testid=zf-fav]');
    await expect(page.locator('[data-testid=zmon-aqua]')).toBeVisible();
    await page.click('[data-testid=zf-all]');
    await page.click('[data-testid=ztab-company]');
    await expect(page.locator('[data-testid=zukan]')).toContainText('クボタ');
    await expect(page.locator('[data-testid=zco-kubota]')).toContainText('実在');
    await expect(page.locator('[data-testid=zco-mira_logitech]')).toContainText('架空');
    await page.screenshot({ path: `${SHOTS}/16b_zukan_company.png` });
    await page.click('[data-testid=close]');
    await page.evaluate(() => (window as any).__MW.openScreen('lab', { tab: 'link' }));
    await page.click('[data-testid=linkmon-agri]');
    await page.click('[data-testid=linkmon-aqua]');
    await page.click('[data-testid=btn-link]');
    // discovery effect (design 03) appears and is dismissed by the player
    await expect(page.locator('[data-testid=ml-found]')).toContainText('新しい技術を発見');
    await page.screenshot({ path: `${SHOTS}/17_miralink.png` });
    expect(((await state(page)) as S).save.techs).toContain('agri-aqua');
    await page.click('[data-testid=btn-ml-found-ok]');
    await page.click('[data-testid=labtab-evo]');
    await page.click('[data-testid=evo-agri]');
    await page.click('[data-testid=btn-evolve]');
    // evolution challenge: one question; a wrong answer shows the knowledge page as a hint
    await expect(page.locator('[data-testid=evo-quiz]')).toBeVisible();
    await page.click('[data-testid=evo-choice-1]');
    await expect(page.locator('[data-testid=evo-hint]')).toContainText('ヒント');
    await page.click('[data-testid=evo-choice-0]');
    await expect(page.locator('[data-testid=evo-learned]')).toContainText('産業');
    await page.waitForTimeout(800);
    await page.screenshot({ path: `${SHOTS}/18_evolution.png` });
    expect((((await state(page)) as S).save.monsters.agri as { form: number }).form).toBe(2);
    await page.click('[data-testid=close]');
    await page.evaluate(() => (window as any).__MW.openScreen('zukan', { tab: 'know' }));
    await expect(page.locator('[data-testid=know-agri]')).toContainText('3/4');
    await page.screenshot({ path: `${SHOTS}/18b_zukan_knowledge.png` });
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
    await expect(page.locator('[data-testid=board]')).toBeVisible();
    await expect(page.locator('[data-testid=info-i_spring]')).toBeVisible();
    await page.screenshot({ path: `${SHOTS}/21a_stage2_board.png` });
    await page.click('[data-testid=close]');
    await page.evaluate(() => (window as any).__MW.solveBoard('stage02'));
    await interact(page, 'av_hq');
    await page.click('[data-testid=choice-0]');
    await page.click('[data-testid=s2-purifier-aqua]');
    await page.click('[data-testid=s2-pipe-gear]');
    await page.click('[data-testid=btn-run2]');
    await page.screenshot({ path: `${SHOTS}/21_stage2_plan.png` });
    await page.click('[data-testid=btn-finish2]');
    await advance(page);
    await page.click('[data-testid=btn-reward-ok]');
    expect(((await state(page)) as S).save.stages.stage02).toBe('cleared');
    await page.evaluate(() => (window as any).__MW.openScreen('stageIntro', { stage: 'stage03' }));
    await page.click('[data-testid=btn-stage-go]');
    await page.waitForTimeout(1500);
    await advance(page);
    for (const id of ['vm_mayor', 'vm_engineer', 'vm_kid']) await interact(page, id);
    await interact(page, 'vm_hq');
    await expect(page.locator('[data-testid=board]')).toBeVisible();
    await page.click('[data-testid=close]');
    await page.evaluate(() => (window as any).__MW.solveBoard('stage03'));
    await interact(page, 'vm_hq');
    await page.click('[data-testid=choice-0]');
    await page.click('[data-testid=s3-gen1-ener]');
    await page.click('[data-testid=s3-gen2-gear]');
    await page.click('[data-testid=s3-storage-tech]');
    await page.click('[data-testid=btn-run3]');
    await page.screenshot({ path: `${SHOTS}/22_stage3_plan.png` });
    await page.click('[data-testid=btn-finish3]');
    await advance(page);
    await page.click('[data-testid=btn-reward-ok]');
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
