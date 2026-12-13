// 2026-12-07: play stages 1-3 in the browser once per starter (tech / agri / ener / logi), from the first boss trial
// to the restored region, with no equipment, no evolution and no investment. Writes a CSV summary.
// Usage: (preview on :4173) node scripts/playthrough-starters.cjs design/v4-20261207/STARTER_PLAYTHROUGH.csv
const { chromium } = require('playwright');
const fs = require('fs');
const OUT = process.argv[2] || 'STARTER_PLAYTHROUGH.csv';
const URL = process.env.URL || 'http://localhost:4173/';
const mon = (id) => ({ id, level: 3, exp: 0, form: 1, obtainedAt: 1 });
const PLANS = {
  stage01: ['aqua', 'agri', 'friz', 'logi'],
  stage02: ['aqua', 'gear', null, 'B'],
  stage03: ['ener', 'gear', 'tech', null],
};
const TEAM = { stage01: ['aqua', 'agri', 'friz', 'logi'], stage02: ['aqua', 'gear'], stage03: ['ener', 'gear', 'tech'] };

// v4.1 board: evidence card for each cause→effect link (tries the cards; a wrong one shows a hint)
async function pickEv(page) {
  for (let t = 0; t < 8 && (await page.locator('[data-testid=b5-evidence]').count()); t++) {
    const ids = await page.locator('[data-testid^=b5-ev-]:not([disabled])').evaluateAll((els) => els.map((e) => e.getAttribute('data-testid')));
    for (const id of ids) { await page.click(`[data-testid=${id}]`); if (!(await page.locator('[data-testid=b5-evidence]').count()) || !(await page.locator('.b5-evcard.ng').count())) break; }
  }
}
async function predictAll(page) { for (const w of ['residents', 'farmers', 'industry']) await page.click(`[data-testid=b5-pred-${w}-ok]`); }

(async () => {
  const exe = fs.existsSync('/opt/pw-browsers/chromium') ? '/opt/pw-browsers/chromium' : undefined;
  const b = await chromium.launch(exe ? { executablePath: exe } : {});
  const rows = [['starter', 'stage', 'first_trial', 'first_turns', 'board', 'party', 'final', 'final_turns', 'boss_hp_left', 'party_hp', 'region', 'page_errors']];
  for (const starter of ['tech', 'agri', 'ener', 'logi']) {
    const page = await b.newPage({ viewport: { width: 1280, height: 720 } });
    const errs = [];
    page.on('pageerror', (e) => errs.push(String(e)));
    const owned = [...new Set([starter, ...Object.values(TEAM).flat()])];
    const save = {
      version: 1, createdAt: 1, updatedAt: 1, playTimeSec: 10, player: { name: 'テスト', gender: 'boy', hair: 'brown', jacket: 'red' },
      location: { map: 'town', x: 1200, y: 1540 }, partner: starter, companion: starter,
      monsters: Object.fromEntries(owned.map((i) => [i, mon(i)])), seen: owned,
      techs: [], clues: [], flags: { 'p.letter': true, 'p.starter': true, 'p.bag': true, 'p.cleared': true },
      stages: { prologue: 'cleared', stage01: 'open', stage02: 'locked', stage03: 'locked' }, stageBest: {}, mira: 300, items: {}, labDecor: [], opened: [], boards: {}, favorites: [],
    };
    await page.goto(URL);
    await page.evaluate((s) => { localStorage.clear(); localStorage.setItem('miramon-world/save/v1', JSON.stringify(s)); }, save);
    await page.reload();
    await page.click('[data-testid=btn-continue]');
    await page.waitForTimeout(1000);
    const mw = (fn, ...a) => page.evaluate(([f, x]) => window.__MW[f](...x), [fn, a]);
    const sv = () => page.evaluate(() => window.__MW.store.get().save);
    const bst = () => page.evaluate(() => window.__MW.battle?.state ?? null);
    const adv = async (sel, n = 80) => { for (let i = 0; i < n; i++) { if (await page.locator(sel).count()) return true; const box = page.locator('[data-testid=dialogue] .box'); if (await box.count()) await box.click().catch(() => {}); await page.waitForTimeout(150); } return false; };
    const fight = async () => { let t = 0; await page.waitForSelector('[data-testid=bt-confirm]'); for (; t < 40; t++) { if (await page.locator('.bt-result').count()) break; await page.click('[data-testid=bt-hint]'); await page.click('[data-testid=bt-auto]'); await page.click('[data-testid=bt-confirm]'); await page.waitForTimeout(120); } await page.waitForTimeout(1200); return t; };
    for (const stage of ['stage01', 'stage02', 'stage03']) {
      const row = [starter, stage];
      try {
        await mw('closeOverlay');
        await mw('openScreen', 'worldmap'); await page.waitForTimeout(300);
        await page.click(`[data-testid=wm-${stage}]`, { timeout: 5000 }); await page.click('[data-testid=btn-wm-go]'); await page.waitForTimeout(300);
        await page.click('[data-testid=btn-stage-go]'); await page.waitForTimeout(900);
        if (!(await adv('[data-testid=bt-confirm]'))) throw new Error('first trial did not start');
        const t1 = await fight();
        row.push(await page.locator('[data-testid=bt-retreat-ok]').count() ? 'retreat' : 'other', t1);
        await page.click('[data-testid=bt-retreat-ok]'); await page.waitForTimeout(400);
        await adv('[data-testid=hud]', 20);
        await mw('openScreen', 'board5', { stage }); await page.waitForTimeout(300);
        await page.click('[data-testid=b5-p-1]'); await page.click('[data-testid=b5-next]');
        const n = await page.locator('[data-testid^=b5-cause-]').count();
        for (let i = 0; i < n; i++) { await page.click(`[data-testid=b5-cause-${i}]`); await page.click(`[data-testid=b5-effect-${i}]`); await pickEv(page); }
      for (const k of [0, 1]) { if (await page.locator('[data-testid=b5-next]').isEnabled()) break; await page.click(`[data-testid=b5-hypo-${k}]`); }
        await page.click('[data-testid=b5-next]');
        for (const id of PLANS[stage]) { await page.click(id ? `[data-testid=b5-opt-${id}]` : '[data-testid=b5-opt-none]'); await page.click('[data-testid=b5-next]'); }
        await predictAll(page); await page.click('[data-testid=b5-next]'); await page.click('[data-testid=b5-verify]'); await page.waitForTimeout(250);
        const ok = await page.locator('[data-testid=b5-success]').count();
        row.push(ok ? 'success' : 'fail');
        if (!ok) throw new Error('board failed');
        await page.click('[data-testid=b5-boss]'); await page.waitForTimeout(300);
        // party: the starter + the first two plan members (the starter always fights)
        const want = [starter, ...TEAM[stage].filter((x) => x !== starter)].slice(0, 3);
        for (const id of await page.$$eval('.pmon.sel, [data-testid^=pmon-].sel', (els) => els.map((e) => e.getAttribute('data-testid').slice(5)))) if (!want.includes(id)) await page.click(`[data-testid=pmon-${id}]`);
        for (const id of want) if (!(await page.locator(`[data-testid=pmon-${id}].sel`).count())) await page.click(`[data-testid=pmon-${id}]`);
        row.push(want.join('+'));
        await page.click('[data-testid=btn-party-go]'); await page.waitForTimeout(400);
        const before = await bst();
        const t2 = await fight();
        const after = await bst();
        const won = await page.locator('[data-testid=bt-win-ok]').count();
        row.push(won ? 'win' : 'lose', t2, after?.boss?.hp ?? '', (after?.party ?? []).map((f) => `${f.id}:${f.hp}`).join(' '));
        void before;
        if (!won) throw new Error('final lost');
        await page.click('[data-testid=bt-win-ok]'); await page.waitForTimeout(1300);
        await adv('[data-testid=btn-reward-ok]');
        await page.click('[data-testid=btn-reward-ok]'); await page.waitForTimeout(300);
        for (let i = 0; i < 80; i++) {
          if (!(await page.locator('[data-testid=after-clear]').count())) break;
          if (await page.locator('[data-testid=quiz]').count()) { const a = await page.evaluate(() => window.__MW.quizAnswer); await page.click(`[data-testid=quiz-opt-${a}]`); await page.click('[data-testid=quiz-next]'); continue; }
          if (await page.locator('[data-testid=prelearn]').count()) { if (await page.locator('[data-testid=pl-split]').count()) { await page.click('[data-testid=pl-split]'); await page.click('[data-testid=pl-go]'); } else if (await page.locator('[data-testid=pl-done]').count()) await page.click('[data-testid=pl-done]'); else if (await page.locator('[data-testid=pl-next]').count()) await page.click('[data-testid=pl-next]'); await page.waitForTimeout(150); continue; }
          if (await page.locator('[data-testid=tut-amt-0]').count()) await page.click('[data-testid=tut-amt-0]'); // this run invests nothing
          if (await page.locator('[data-testid=tut-next]').count()) { await page.click('[data-testid=tut-next]'); continue; }
          if (await page.locator('[data-testid=ac-next]').count()) { await page.click('[data-testid=ac-next]'); await page.waitForTimeout(150); continue; }
          break;
        }
        row.push((await sv()).v4.regions[stage]);
      } catch (e) {
        while (row.length < 11) row.push('');
        row[10] = `ERROR: ${String(e.message || e).split('\n').slice(0, 3).join(' ').replace(/,/g, ' ').slice(0, 200)}`;
      }
      row.push(errs.length);
      rows.push(row);
      console.log(row.join(','));
    }
    await page.close();
  }
  fs.writeFileSync(OUT, '﻿' + rows.map((r) => r.join(',')).join('\n') + '\n');
  await b.close();
})();
