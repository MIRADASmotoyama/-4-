// 2026-12-07 screenshots for the ChatGPT review (PC 1280x720 and iPad 1024x768) against the preview build.
// Usage: npx vite preview --port 4173 &  node scripts/capture-v4.cjs [outDir]
const { chromium } = require('playwright');
const path = require('path');
const fs = require('fs');
const OUT = process.argv[2] || 'artifacts/screenshots/v4-20261207';
const URL = process.env.URL || 'http://localhost:4173/';
const SIZES = { pc: [1280, 720], ipad: [1024, 768] };

const mon = (id, form = 1, level = 6) => ({ id, level, exp: 60, form, obtainedAt: 1 });
const IDS = ['logi', 'aqua', 'agri', 'friz', 'gear', 'cure', 'ener', 'tech', 'link', 'dro', 'seed'];
function baseSave(over = {}) {
  return {
    version: 1, createdAt: 1, updatedAt: 1, playTimeSec: 10, player: { name: 'テスト', gender: 'girl', hair: 'brown', jacket: 'red' },
    location: { map: 'greenland', x: 1600, y: 1500 }, partner: 'logi', companion: 'logi',
    monsters: Object.fromEntries(IDS.map((i) => [i, mon(i)])), seen: IDS,
    techs: ['agri-aqua', 'friz-logi'], clues: ['k_water', 'k_labor', 'k_loss', 'e_water60', 'e_farm60'],
    flags: { 'p.letter': true, 'p.starter': true, 'p.bag': true, 'p.cleared': true, 'stage01.visited': true },
    stages: { prologue: 'cleared', stage01: 'open', stage02: 'locked', stage03: 'locked' }, stageBest: {}, mira: 300, items: {}, labDecor: [], opened: [], boards: {}, favorites: [],
    ...over,
  };
}
const PLANS = {
  stage01: ['aqua', 'agri', 'friz', 'logi'],
  stage02: ['aqua', 'gear', null, 'B'],
  stage03: ['ener', 'gear', 'tech', null],
};

// v4.1 board: evidence card for each cause→effect link (tries the cards; a wrong one shows a hint)
async function pickEv(page) {
  for (let t = 0; t < 8 && (await page.locator('[data-testid=b5-evidence]').count()); t++) {
    const ids = await page.locator('[data-testid^=b5-ev-]:not([disabled])').evaluateAll((els) => els.map((e) => e.getAttribute('data-testid')));
    for (const id of ids) { await page.click(`[data-testid=${id}]`); if (!(await page.locator('[data-testid=b5-evidence]').count()) || !(await page.locator('.b5-evcard.ng').count())) break; }
  }
}
async function predictAll(page) { for (const w of ['residents', 'farmers', 'industry']) await page.click(`[data-testid=b5-pred-${w}-ok]`); }

// v4.1 F: measured on every screenshot — tap targets under 44px and visible text under 14px (canvas excluded)
const MEASURE = () => {
  const vis = (el) => { const r = el.getBoundingClientRect(); const cs = getComputedStyle(el); return r.width > 0 && r.height > 0 && cs.visibility !== 'hidden' && cs.display !== 'none' && r.bottom > 0 && r.right > 0 && r.top < innerHeight && r.left < innerWidth; };
  const label = (el) => (el.getAttribute('data-testid') || el.className || el.tagName).toString().slice(0, 40) + ' 「' + (el.innerText || el.value || '').replace(/\s+/g, ' ').slice(0, 16) + '」';
  // sizes in CSS px of the 1280-wide stage (the game scales the stage to the window: iPad 1024 → ×0.8)
  const st = document.querySelector('[data-testid=stage]');
  const scale = st ? st.getBoundingClientRect().width / st.offsetWidth : 1;
  const small = [];
  let deviceSmall = 0;
  for (const el of document.querySelectorAll('button, a[href], input:not([type=hidden]), select, textarea, [role=button]')) {
    if (!vis(el)) continue;
    const r = el.getBoundingClientRect();
    const w = r.width / scale, h = r.height / scale;
    if (h < 43.5 || w < 43.5) small.push(`${label(el)} ${Math.round(w)}x${Math.round(h)}`);
    if (r.height < 43.5 || r.width < 43.5) deviceSmall++;
  }
  const tiny = new Set();
  const walk = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  for (let n = walk.nextNode(); n; n = walk.nextNode()) {
    const el = n.parentElement;
    if (!el || !n.textContent.trim() || !vis(el)) continue;
    const fs = parseFloat(getComputedStyle(el).fontSize);
    if (fs < 13.5) tiny.add(`${label(el)} ${fs}px`);
  }
  return { scale: Math.round(scale * 1000) / 1000, deviceSmall, small: small.slice(0, 40), tiny: [...tiny].slice(0, 40), deviceTextNote: scale < 1 ? `text ${Math.round(14 * scale * 10) / 10}px on screen for 14px` : '' };
};

(async () => {
  const exe = fs.existsSync('/opt/pw-browsers/chromium') ? '/opt/pw-browsers/chromium' : undefined;
  const b = await chromium.launch(exe ? { executablePath: exe } : {});
  const errors = [];
  const ui = [];
  for (const [dev, [W, H]] of Object.entries(SIZES)) {
    const dir = path.join(OUT, dev);
    fs.mkdirSync(dir, { recursive: true });
    const ctx = await b.newContext({ viewport: { width: W, height: H } });
    const page = await ctx.newPage();
    page.on('pageerror', (e) => errors.push(`${dev}: ${e}`));
    const shot = async (n) => { await page.screenshot({ path: path.join(dir, `${n}.png`) }); ui.push({ dev, shot: n, ...(await page.evaluate(MEASURE)) }); };
    const mw = (fn, ...a) => page.evaluate(([f, x]) => window.__MW[f](...x), [fn, a]);
    const sv = () => page.evaluate(() => window.__MW.store.get().save);
    const adv = async (sel, n = 80) => { for (let i = 0; i < n; i++) { if (await page.locator(sel).count()) return true; const box = page.locator('[data-testid=dialogue] .box'); if (await box.count()) await box.click().catch(() => {}); await page.waitForTimeout(150); } return false; };
    const fight = async (cb) => { await page.waitForSelector('[data-testid=bt-confirm]'); for (let t = 0; t < 40; t++) { if (await page.locator('.bt-result').count()) break; await page.click('[data-testid=bt-hint]'); await page.click('[data-testid=bt-auto]'); if (cb) await cb(t); await page.click('[data-testid=bt-confirm]'); await page.waitForTimeout(150); } await page.waitForTimeout(1300); };
    const quiz = async () => { for (let i = 0; i < 6; i++) { if (!(await page.locator('[data-testid=quiz]').count())) return; const a = await page.evaluate(() => window.__MW.quizAnswer); await page.click(`[data-testid=quiz-opt-${a}]`); await page.click('[data-testid=quiz-next]'); await page.waitForTimeout(120); } };
    const boot = async (s) => { await page.goto(URL); await page.evaluate((x) => { localStorage.clear(); if (x) localStorage.setItem('miramon-world/save/v1', JSON.stringify(x)); }, s); await page.reload(); await page.waitForSelector('[data-testid=title]'); };

    // --- title / starter diagnosis / join quiz
    await boot(null);
    await page.waitForTimeout(800); await shot('01_title');
    await boot(baseSave({ flags: { 'p.letter': true }, stages: { prologue: 'open', stage01: 'locked', stage02: 'locked', stage03: 'locked' }, monsters: {}, seen: [], location: { map: 'lab', x: 640, y: 600 } }));
    await page.click('[data-testid=btn-continue]'); await page.waitForTimeout(900);
    await mw('openScreen', 'starter'); await page.waitForTimeout(400);
    await shot('02_diagnosis');
    for (let i = 0; i < 3; i++) { await page.click('[data-testid=diag-1]'); await page.waitForTimeout(150); }
    await shot('03_starter_recommend');
    await page.click('[data-testid=starter-agri]'); await page.click('[data-testid=btn-starter-ok]'); await page.click('[data-testid=btn-starter-confirm]'); await page.waitForTimeout(300);
    await shot('04_join_quiz');
    await page.click('[data-testid=quiz-opt-0]'); await page.waitForTimeout(200); await shot('05_join_quiz_explain');

    // --- regions
    let save = baseSave();
    await boot(save); await page.click('[data-testid=btn-continue]'); await page.waitForTimeout(1000);
    for (const [k, stage] of [['s1', 'stage01'], ['s2', 'stage02'], ['s3', 'stage03']]) {
      const st = await sv();
      if (stage !== 'stage01') {
        await mw('openScreen', 'worldmap'); await page.waitForTimeout(400);
        if (stage === 'stage02') await shot('09_worldmap');
        await page.click(`[data-testid=wm-${stage}]`); await page.click('[data-testid=btn-wm-go]'); await page.waitForTimeout(300);
        await page.click('[data-testid=btn-stage-go]'); await page.waitForTimeout(900);
        await adv('[data-testid=bt-confirm]');
      } else {
        await mw('openScreen', 'battle', { stage, mode: 'initial', party: [] });
        await page.waitForTimeout(300);
        await mw('runActions', []);
      }
      await page.waitForSelector('[data-testid=bt-confirm]');
      await shot(`${k}_10_first_boss`);
      await fight(); await shot(`${k}_11_first_boss_retreat`);
      await page.click('[data-testid=bt-retreat-ok]'); await page.waitForTimeout(500);
      await adv('[data-testid=hud]', 20);
      await mw('openScreen', 'board5', { stage }); await page.waitForTimeout(400);
      await shot(`${k}_12_board_problem`);
      await page.click('[data-testid=b5-p-0]'); await page.waitForTimeout(150); await shot(`${k}_13_board_hint`);
      await page.click('[data-testid=b5-p-1]'); await page.click('[data-testid=b5-next]');
      const n = await page.locator('[data-testid^=b5-cause-]').count();
      for (let i = 0; i < n; i++) { await page.click(`[data-testid=b5-cause-${i}]`); await page.click(`[data-testid=b5-effect-${i}]`); await pickEv(page); }
      for (const k of [0, 1]) { if (await page.locator('[data-testid=b5-next]').isEnabled()) break; await page.click(`[data-testid=b5-hypo-${k}]`); }
      await shot(`${k}_14_board_causes`); await page.click('[data-testid=b5-next]');
      for (const [i, id] of PLANS[stage].entries()) { await page.click(id ? `[data-testid=b5-opt-${id}]` : '[data-testid=b5-opt-none]'); if (i === 0) await shot(`${k}_15_board_assign`); await page.click('[data-testid=b5-next]'); }
      await shot(`${k}_16_board_impact`); await predictAll(page); await shot(`${k}_16b_board_impact_pred`); await page.click("[data-testid=b5-next]");
      await page.click('[data-testid=b5-verify]'); await page.waitForTimeout(400); await shot(`${k}_17_board_verify_key`);
      await page.click('[data-testid=b5-boss]'); await page.waitForTimeout(300); await shot(`${k}_18_party`);
      await page.click('[data-testid=btn-party-go]'); await page.waitForTimeout(500); await shot(`${k}_19_rematch`);
      let cut = false;
      await fight(async (t) => { if (t === 4 && !cut) { cut = true; } });
      await shot(`${k}_20_rematch_win`);
      await page.click('[data-testid=bt-win-ok]'); await page.waitForTimeout(1600); await shot(`${k}_21_restore`);
      await adv('[data-testid=btn-reward-ok]'); await shot(`${k}_22_reward`);
      await page.click('[data-testid=btn-reward-ok]'); await page.waitForTimeout(400);
      for (let i = 0; i < 70; i++) {
        if (!(await page.locator('[data-testid=after-clear]').count())) break;
        await shot(`${k}_23_after_${String(i).padStart(2, '0')}`);
        if (await page.locator('[data-testid=quiz]').count()) { await quiz(); continue; }
        if (await page.locator('[data-testid=prelearn]').count()) { if (await page.locator('[data-testid=pl-split]').count()) { await page.click('[data-testid=pl-split]'); await page.waitForTimeout(150); await shot(`${k}_23_after_${String(i).padStart(2, '0')}b_alloc`); await page.click('[data-testid=pl-go]'); } else if (await page.locator('[data-testid=pl-done]').count()) await page.click('[data-testid=pl-done]'); else if (await page.locator('[data-testid=pl-next]').count()) await page.click('[data-testid=pl-next]'); await page.waitForTimeout(150); continue; }
                if (await page.locator('[data-testid=tut-amt-2000]').count()) { await page.click('[data-testid=tut-amt-2000]'); await page.locator('[data-testid^=tut-model-]').first().click(); }
        if (await page.locator('[data-testid=tut-next]').count()) { await page.click('[data-testid=tut-next]'); await page.waitForTimeout(150); continue; }
        if (await page.locator('[data-testid=ac-next]').count()) { await page.click('[data-testid=ac-next]'); await page.waitForTimeout(250); continue; }
        break;
      }
      if (stage === 'stage03') { await page.waitForTimeout(600); await shot('s3_24_ending'); }
      await mw('closeOverlay'); await page.waitForTimeout(300);
      if (k === 's1') { await mw('openScreen', 'invest'); await page.waitForTimeout(400); await shot('30_invest'); await mw('closeOverlay'); }
      void st;
    }
    // --- invest after the updates, zukan, learning, menu, lab link
    await mw('openScreen', 'invest'); await page.waitForTimeout(400); await shot('31_invest_after_updates');
    await mw('closeOverlay');
    await mw('openScreen', 'menu'); await page.waitForTimeout(300); await shot('40_menu'); await mw('closeOverlay');
    await mw('openScreen', 'zukan', { tab: 'mon' }); await page.waitForTimeout(400);
    await page.click('[data-testid=zmon-aqua]'); await page.waitForTimeout(200); await shot('41_zukan_monster_links');
    await page.click('[data-testid=ztab-tech]'); await page.click('[data-testid=ztech-agri-aqua]'); await page.waitForTimeout(200); await shot('42_zukan_tech');
    await page.click('[data-testid=ztab-company]'); await page.waitForTimeout(300); await shot('43_zukan_company');
    await mw('closeOverlay');
    await mw('openScreen', 'learning'); await page.waitForTimeout(400); await shot('50_learning_diary');
    await page.click('[data-testid=lgtab-log]'); await page.waitForTimeout(300); await shot('50b_learning_log');
    for (const t of ['write', 'challenge', 'teacher', 'report']) { await page.click(`[data-testid=lgtab-${t}]`); await page.waitForTimeout(300); await shot(`51_learning_${t}`); }
    await mw('closeOverlay');
    await mw('openScreen', 'lab', { tab: 'link' }); await page.waitForTimeout(500); await shot('60_lab_link');
    const s = await sv();
    console.log(dev, 'regions', JSON.stringify(s.v4.regions), 'cash', s.v4.invest.cash, 'lots', s.v4.invest.lots.length, 'xp', s.v4.xp);
    await ctx.close();
  }
  console.log('page errors', errors.length, errors.slice(0, 5));
  fs.writeFileSync(path.join(OUT, 'ui_check.json'), JSON.stringify({ rule: 'tap targets >= 44px and visible text >= 14px, in CSS px of the 1280-wide stage (small/tiny). deviceSmall = targets under 44 px on the actual window after the stage is scaled (iPad 1024x768: x0.8)', pages: ui.length, smallTargets: ui.reduce((n, u) => n + u.small.length, 0), smallText: ui.reduce((n, u) => n + u.tiny.length, 0), deviceSmallTargets: ui.reduce((n, u) => n + u.deviceSmall, 0), detail: ui.filter((u) => u.small.length || u.tiny.length) }, null, 1));
  console.log('ui check', ui.length, 'pages; small targets', ui.reduce((n, u) => n + u.small.length, 0), 'small text', ui.reduce((n, u) => n + u.tiny.length, 0));
  await b.close();
})();
