// v4.1 battle check (PC 1280x720 / iPad 1024x768) against the test build (dist-e2e, window.__MW).
// Usage: npx vite preview --outDir dist-e2e --port 4173 &  node scripts/capture-battle.cjs [outDir]
const { chromium } = require('playwright');
const path = require('path');
const fs = require('fs');
const OUT = process.argv[2] || 'artifacts/screenshots/v41-battle';
const URL = process.env.URL || 'http://localhost:4173/';
const mon = (id) => ({ id, level: 6, exp: 60, form: 1, obtainedAt: 1 });
const IDS = ['logi', 'aqua', 'agri', 'friz', 'gear', 'ener', 'tech'];
const save = {
  version: 1, createdAt: 1, updatedAt: 1, playTimeSec: 10, player: { name: 'テスト', gender: 'girl', hair: 'brown', jacket: 'red' },
  location: { map: 'greenland', x: 1600, y: 1500 }, partner: 'agri', companion: 'agri',
  monsters: Object.fromEntries(IDS.map((i) => [i, mon(i)])), seen: IDS, techs: ['agri-aqua', 'friz-logi'], clues: [],
  flags: { 'p.letter': true, 'p.starter': true, 'p.bag': true, 'p.cleared': true }, stages: { prologue: 'cleared', stage01: 'open', stage02: 'locked', stage03: 'locked' },
  stageBest: {}, mira: 300, items: {}, labDecor: [], opened: [], boards: {}, favorites: [],
  v4: { xp: 0, levelPaid: [], regions: { stage01: 'planApproved' }, approved: { stage01: { stage: 'stage01', team: ['aqua','agri','friz','logi'], techs: [], plan: {}, score: {}, usedActions: [], at: 1 } }, achievements: {}, log: {}, processed: [], party: ['agri', 'aqua', 'friz'] },
};
(async () => {
  const exe = fs.existsSync('/opt/pw-browsers/chromium') ? '/opt/pw-browsers/chromium' : undefined;
  const b = await chromium.launch(exe ? { executablePath: exe } : {});
  const errors = [];
  const report = [];
  for (const [dev, W, H] of [['pc', 1280, 720], ['ipad', 1024, 768]]) {
    const dir = path.join(OUT, dev); fs.mkdirSync(dir, { recursive: true });
    const page = await (await b.newContext({ viewport: { width: W, height: H } })).newPage();
    page.on('pageerror', (e) => errors.push(`${dev}: ${e}`));
    const shot = (n) => page.screenshot({ path: path.join(dir, `${n}.png`) });
    await page.goto(URL);
    await page.evaluate((x) => { localStorage.clear(); localStorage.setItem('miramon-world/save/v1', JSON.stringify(x)); }, save);
    await page.reload(); await page.waitForSelector('[data-testid=title]'); await page.click('[data-testid=btn-continue]'); await page.waitForTimeout(900);
    await page.evaluate(() => window.__MW.openScreen('party', { stage: 'stage01', mode: 'final' })); await page.waitForTimeout(300);
    await shot('b1_party');
    await page.click('[data-testid=btn-party-go]'); await page.waitForTimeout(400);
    await shot('b2_barrier_break');
    await page.waitForTimeout(1300); await shot('b3_field');
    // overlap check: ally boxes in the field
    const boxes = await page.$$eval('[data-testid^=bt-ally-]', (els) => els.map((e) => { const r = e.getBoundingClientRect(); return { id: e.dataset.testid, x: r.x, y: r.y, w: r.width, h: r.height }; }));
    let overlaps = 0;
    for (let i = 0; i < boxes.length; i++) for (let j = i + 1; j < boxes.length; j++) { const a = boxes[i], c = boxes[j]; const ox = Math.min(a.x + a.w, c.x + c.w) - Math.max(a.x, c.x), oy = Math.min(a.y + a.h, c.y + c.h) - Math.max(a.y, c.y); if (ox > 0 && oy > 0) overlaps += (ox * oy) / Math.min(a.w * a.h, c.w * c.h); }
    // panels must not overflow the viewport
    const over = await page.evaluate(() => [...document.querySelectorAll('[data-testid=battle] *')].filter((e) => { const r = e.getBoundingClientRect(); return r.width > 0 && (r.right > innerWidth + 1 || r.bottom > innerHeight + 1); }).length);
    report.push({ dev, allies: boxes.length, overlapRatioSum: +overlaps.toFixed(2), overflowingElements: over });
    await page.click('[data-testid=bt-hint]'); await page.waitForTimeout(200); await shot('b4_hintpanel');
    await page.click('[data-testid=bt-auto]'); await page.waitForTimeout(150);
    const cancel = page.locator('[data-testid^=act-cancel-]').first();
    if (await cancel.count()) { await cancel.click(); await page.waitForTimeout(150); await shot('b5_cancel'); await page.click('[data-testid=bt-hint]'); await page.click('[data-testid=bt-auto]'); }
    let tip = false;
    for (let t = 0; t < 30; t++) {
      if (await page.locator('.bt-result').count()) break;
      if (!tip && await page.locator('[data-testid=bt-link-tip]').count()) { tip = true; await shot('b6_link_tip'); await page.click('[data-testid=bt-link-tip-ok]'); }
      if (!(await page.locator('[data-testid=bt-hintpanel]').count())) await page.click('[data-testid=bt-hint]');
      await page.click('[data-testid=bt-auto]');
      await page.click('[data-testid=bt-confirm]'); await page.waitForTimeout(700);
      if (t === 0) await shot('b7_turn_fx');
    }
    await page.waitForTimeout(600); await shot('b8_result');
    report.push({ dev, linkTipShown: tip, result: await page.locator('.bt-result').count() ? 'shown' : 'none' });
    await page.close();
  }
  await b.close();
  fs.writeFileSync(path.join(OUT, 'battle_check.json'), JSON.stringify({ report, errors }, null, 2));
  console.log(JSON.stringify({ report, errors }, null, 2));
})();
