// Before/After screenshots of the Aqua Valley (stage 2) water plan at PC and iPad sizes.
// Usage: node scripts/capture-stage02.cjs <prefix>   (preview server on :4173)
const { chromium } = require('playwright');
const fs = require('node:fs');
const BASE = process.env.BASE || 'http://127.0.0.1:4173/';
const prefix = process.argv[2] || 'shot';
const OUT = 'artifacts/screenshots/stage02_facilities';
const mon = (id) => ({ id, level: 6, exp: 0, form: 1, obtainedAt: 1 });
const save = { version: 1, createdAt: 1, updatedAt: 1, playTimeSec: 60, player: { name: 'ハルキ', gender: 'boy', hair: 'brown', jacket: 'red' }, location: { map: 'aquavalley', x: 1200, y: 1250 }, partner: 'aqua', companion: 'aqua',
  monsters: Object.fromEntries(['tech', 'agri', 'aqua', 'logi', 'friz', 'dro'].map((i) => [i, mon(i)])), seen: ['tech', 'agri', 'aqua', 'logi', 'friz', 'dro', 'cure', 'gear', 'link'], techs: [], clues: ['w_village', 'w_river', 'w_spring', 'w_health', 'w_forest'],
  flags: { 'p.letter': true, 'p.starter': true, 'p.cleared': true, 's2.board': true }, stages: { prologue: 'cleared', stage01: 'cleared', stage02: 'open', stage03: 'locked' }, stageBest: {}, mira: 300, items: {}, labDecor: [], opened: [], boards: {}, favorites: [] };
(async () => {
  const exe = fs.existsSync('/opt/pw-browsers/chromium') ? '/opt/pw-browsers/chromium' : undefined;
  const b = await chromium.launch(exe ? { executablePath: exe } : {});
  const errors = [];
  for (const [w, h, tag] of [[1280, 720, 'pc'], [1024, 768, 'ipad']]) {
    const p = await b.newPage({ viewport: { width: w, height: h }, hasTouch: tag === 'ipad' });
    p.on('pageerror', (e) => errors.push(String(e)));
    p.on('response', (r) => { if (r.status() >= 400) errors.push(`${r.status()} ${r.url()}`); });
    await p.goto(BASE);
    await p.evaluate((s) => localStorage.setItem('miramon-world/save/v1', JSON.stringify(s)), save);
    await p.reload(); await p.click('[data-testid=btn-continue]'); await p.waitForTimeout(1400);
    await p.screenshot({ path: `${OUT}/${prefix}_${tag}_0_explore.png` });
    await p.evaluate(() => window.__MW.openScreen('placement', { stage: 'stage02' })); await p.waitForTimeout(800);
    await p.screenshot({ path: `${OUT}/${prefix}_${tag}_1_plan_empty.png` });
    for (const t of ['s2-purifier-aqua', 's2-pipe-logi', 's2-monitor-dro']) { if (tag === 'ipad') await p.tap(`[data-testid=${t}]`); else await p.click(`[data-testid=${t}]`); }
    await p.waitForTimeout(300);
    await p.screenshot({ path: `${OUT}/${prefix}_${tag}_2_plan_team.png` });
    if (tag === 'ipad') await p.tap('[data-testid=btn-run2]'); else await p.click('[data-testid=btn-run2]');
    await p.waitForTimeout(900);
    await p.screenshot({ path: `${OUT}/${prefix}_${tag}_3_result.png` });
    await p.close();
  }
  await b.close();
  console.log(JSON.stringify({ prefix, errors }));
})();
