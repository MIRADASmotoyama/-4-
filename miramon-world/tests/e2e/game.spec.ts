import { test, expect } from '@playwright/test';
import { SHOTS, advance, advanceUntil, playBoard5, answerQuiz, clickN, fightBattle, finishAfterClear, fresh, interact, linkCards, newGameToTown, solveAbility, solveBoardPhase1, state, pickEvidence } from './helpers';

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
    // 12/07: 3-question diagnosis (recommendation only) → free choice → join quiz
    await expect(page.locator('[data-testid=diagnosis]')).toBeVisible();
    for (let i = 0; i < 3; i++) { await page.click('[data-testid=diag-0]'); await page.waitForTimeout(120); }
    await expect(page.locator('[data-testid^=rec-]').first()).toBeVisible();
    await page.click('[data-testid=starter-logi]');
    await page.screenshot({ path: `${SHOTS}/05_starter.png` });
    await page.click('[data-testid=btn-starter-ok]');
    await page.click('[data-testid=btn-starter-confirm]');
    await page.waitForTimeout(300);
    expect(await answerQuiz(page)).toBeGreaterThanOrEqual(3);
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
    // 12/07: arrival → the boss blocks the way (barrier, 2 turns, nobody is lost) → retreat
    await advanceUntil(page, '[data-testid=bt-confirm]');
    await page.screenshot({ path: `${SHOTS}/09a_first_boss.png` });
    await expect(page.locator('[data-testid=bt-target]')).toBeVisible(); // the telegraph shows the real target
    await fightBattle(page);
    await expect(page.locator('[data-testid=bt-retreat-ok]')).toBeVisible();
    await page.click('[data-testid=bt-retreat-ok]');
    await page.waitForTimeout(500);
    await advance(page);
    expect(((await state(page)) as S & { save: { v4: { regions: Record<string, string> } } }).save.v4.regions.stage01).toBe('exploring');
    for (const id of ['gl_farmer', 'gl_manager', 'gl_driver', 'gl_shop', 'gl_resident', 'gl_researcher', 'ev_spring', 'ev_channel', 'ev_warehouse', 'ev_truck', 'ev_shelf', 'ev_price']) await interact(page, id);
    await page.screenshot({ path: `${SHOTS}/10_greenland.png` });
    // ---- 5-step board: one question per screen
    await interact(page, 'gl_hq');
    await advanceUntil(page, '[data-testid=board5]');
    await page.click('[data-testid=b5-p-0]');
    await expect(page.locator('[data-testid=b5-next]')).toBeDisabled(); // wrong answer → hint only
    await page.click('[data-testid=b5-p-1]');
    await page.click('[data-testid=b5-next]');
    const n = await page.locator('[data-testid^=b5-cause-]').count();
    for (let i = 0; i < n; i++) { await page.click(`[data-testid=b5-cause-${i}]`); await page.click(`[data-testid=b5-effect-${i}]`); await pickEvidence(page); }
  for (const k of [0, 1]) { if (await page.locator('[data-testid=b5-next]').isEnabled()) break; await page.click(`[data-testid=b5-hypo-${k}]`); }
    await page.screenshot({ path: `${SHOTS}/11a_board5_causes.png` });
    await page.click('[data-testid=b5-next]');
    expect(((await state(page)) as S).save.flags['s1.board']).toBe(true);
    await expect(page.locator('[data-testid=b5-opt-aqua]')).toContainText('まだ仲間じゃない');
    await page.click('[data-testid=close]');
    await page.waitForTimeout(300);
    // recruit aqua (pipes), friz (ice) and logi (carry): each ends with a 3-question join quiz
    await interact(page, 'cave_crystal');
    await page.screenshot({ path: `${SHOTS}/12_encounter.png` });
    await page.click('[data-testid=btn-recruit]');
    await clickN(page, '[data-testid=tile-1-0]', 3); await clickN(page, '[data-testid=tile-2-0]', 2); await clickN(page, '[data-testid=tile-2-1]', 3); await clickN(page, '[data-testid=tile-2-2]', 1); await clickN(page, '[data-testid=tile-3-2]', 3);
    await page.waitForTimeout(2200);
    expect(await answerQuiz(page)).toBeGreaterThanOrEqual(3);
    await page.click('[data-testid=btn-joined-ok]');
    await interact(page, 'cave_ice');
    await page.click('[data-testid=btn-recruit]');
    await page.click('[data-testid=battle-agri]');
    await expect(page.locator('[data-testid=battle-log]')).toContainText('得意');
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
    // back to HQ → board step 3 (assign) → impact → verify → key → party → final boss
    await interact(page, 'gl_hq');
    await advanceUntil(page, '[data-testid=choice-0]');
    await page.click('[data-testid=choice-0]');
    await expect(page.locator('[data-testid=board5]')).toBeVisible();
    for (const id of ['aqua', 'agri', 'friz', 'logi']) {
      if (await page.locator(`[data-testid=b5-opt-${id}]`).isEnabled()) await page.click(`[data-testid=b5-opt-${id}]`);
      await page.click('[data-testid=b5-next]');
    }
    for (const w of ['residents', 'farmers', 'industry']) await page.click(`[data-testid=b5-pred-${w}-ok]`);
    await page.click('[data-testid=b5-next]');
    const mira = ((await state(page)) as S).save.mira;
    await page.click('[data-testid=b5-verify]');
    await expect(page.locator('[data-testid=b5-success]')).toBeVisible();
    await page.screenshot({ path: `${SHOTS}/14_success.png` });
    expect(((await state(page)) as S).save.mira).toBe(mira); // trying a plan never costs personal money
    await page.click('[data-testid=b5-boss]');
    await expect(page.locator('[data-testid=party-key]')).toBeVisible();
    await page.click('[data-testid=btn-party-go]');
    await fightBattle(page);
    await expect(page.locator('[data-testid=bt-win-ok]')).toBeVisible();
    await page.click('[data-testid=bt-win-ok]');
    await page.waitForTimeout(1200);
    await advanceUntil(page, '[data-testid=reward]');
    await expect(page.locator('[data-testid=reward]')).toBeVisible();
    await page.screenshot({ path: `${SHOTS}/14a_reward_stage1.png` });
    await page.click('[data-testid=btn-reward-ok]');
    // after-clear: summary → companies (names only now) → 3,000 seed + Coinmon/Dr. Mira tutorial (here: invest 1,000)
    await expect(page.locator('[data-testid=after-clear]')).toBeVisible();
    expect(await finishAfterClear(page, 1000)).toBe(true);
    const st = (await state(page)) as S & { save: { v4: { invest: { cash: number; lots: unknown[] }; regions: Record<string, string> } } };
    expect(st.save.v4.invest.cash).toBe(2000);
    expect(st.save.v4.invest.lots.length).toBe(1);
    expect(st.save.v4.regions.stage01).toBe('cleared');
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
    // 12/07: a new link is explained (scene art) and checked with one question before it is registered
    await expect(page.locator('[data-testid=ml-explain]')).toBeVisible();
    await page.click('[data-testid=ml-explain-next]');
    await answerQuiz(page);
    // discovery effect (design 03) appears and is dismissed by the player
    await expect(page.locator('[data-testid=ml-found]')).toContainText('新しい技術を発見');
    await page.screenshot({ path: `${SHOTS}/17_miralink.png` });
    expect(((await state(page)) as S).save.techs).toContain('agri-aqua');
    await page.click('[data-testid=btn-ml-found-ok]');
    await page.click('[data-testid=labtab-evo]');
    await page.click('[data-testid=evo-agri]');
    // 12/07: evolution = level + 2 kinds of specialty achievements + a 3-question quiz (no items or flags).
    // (agri already has its starter event and the Mira-Link above → 2 kinds)
    await expect(page.locator('[data-testid=evo-achv]')).not.toContainText('まだない');
    await page.click('[data-testid=btn-evolve]');
    await expect(page.locator('[data-testid=evo-quiz] [data-testid=quiz]')).toBeVisible();
    // a wrong answer shows the explanation and lets the player try again
    const a0 = await page.evaluate(() => (window as any).__MW.quizAnswer);
    await page.click(`[data-testid=quiz-opt-${a0 === 0 ? 1 : 0}]`);
    await expect(page.locator('[data-testid=quiz-explain]')).toContainText('もう一度');
    await page.click('[data-testid=quiz-next]');
    await answerQuiz(page);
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

  test('stages 02 and 03: first boss trial → 5-step board → key → final boss → restore → news update', async ({ page }) => {
    test.setTimeout(600_000);
    await fresh(page);
    await newGameToTown(page, 'テスト', 'tech');
    await page.evaluate(() => {
      const M = (window as any).__MW;
      for (const id of ['aqua', 'gear', 'ener', 'logi']) M.runActions([{ type: 'monster', id }]);
      M.runActions([{ type: 'flag', key: 'p.cleared' }, { type: 'flag', key: 'stage01.cleared' }, { type: 'stage', id: 'stage01', status: 'cleared' }, { type: 'stage', id: 'stage02', status: 'open' }]);
      M.openScreen('stageIntro', { stage: 'stage02' });
    });
    const region = async (stage: string, hq: string, npcs: string[], plan: (string | null)[], shot: string) => {
      await page.click('[data-testid=btn-stage-go]');
      await page.waitForTimeout(1500);
      await advanceUntil(page, '[data-testid=bt-confirm]');
      await fightBattle(page);
      await page.click('[data-testid=bt-retreat-ok]'); // barrier: no damage gets through, nobody is lost
      await page.waitForTimeout(400);
      await advance(page);
      for (const id of npcs) await interact(page, id);
      await interact(page, hq);
      if (!(await advanceUntil(page, '[data-testid=board5]', 20))) await page.evaluate((st) => (window as any).__MW.openScreen('board5', { stage: st }), stage);
      await playBoard5(page, plan);
      await expect(page.locator('[data-testid=b5-success]')).toBeVisible();
      await page.screenshot({ path: `${SHOTS}/${shot}_plan.png` });
      await page.click('[data-testid=b5-boss]');
      await page.click('[data-testid=btn-party-go]');
      await fightBattle(page);
      await page.click('[data-testid=bt-win-ok]');
      await page.waitForTimeout(1200);
      await advanceUntil(page, '[data-testid=btn-reward-ok]');
      await page.click('[data-testid=btn-reward-ok]');
      await expect(page.locator('[data-testid=after-clear]')).toBeVisible();
    };
    await region('stage02', 'av_hq', ['av_chief', 'av_fisher', 'av_spring'], ['aqua', 'gear', null, 'B'], '21_stage2');
    // the fictional news update runs once per region (here nothing was bought, so holdings stay 0)
    await page.click('[data-testid=ac-next]');
    await expect(page.locator('[data-testid^=news-]').first()).toBeVisible();
    await finishAfterClear(page);
    let st = (await state(page)) as S & { save: { v4: { processed: string[] } } };
    expect(st.save.stages.stage02).toBe('cleared');
    expect(st.save.v4.processed).toContain('invest:update:stage02');
    await page.evaluate(() => (window as any).__MW.openScreen('stageIntro', { stage: 'stage03' }));
    await region('stage03', 'vm_hq', ['vm_mayor', 'vm_engineer', 'vm_kid'], ['ener', 'gear', 'tech', null], '22_stage3');
    await finishAfterClear(page);
    st = (await state(page)) as S & { save: { v4: { processed: string[] } } };
    expect(st.save.stages.stage03).toBe('cleared');
    expect(st.save.v4.processed).toContain('invest:update:stage03');
    await expect(page.locator('[data-testid=ending]')).toBeVisible({ timeout: 10000 });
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
