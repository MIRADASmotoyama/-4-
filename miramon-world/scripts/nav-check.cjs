// v4.1 A: 行き先ナビ reachability check (test build). From a grid of start points on a map, walk to every place in the
// 行き先 list with the real movement (same collisions as the arrow keys) and record which walks do not arrive.
// Usage: npx vite preview --outDir dist-e2e --port 4180 &  node scripts/nav-check.cjs [map] [targetId|all] [step]
const { chromium } = require('playwright');
const fs = require('fs');
const URL = process.env.URL || 'http://127.0.0.1:4180/';
const MAP = process.argv[2] || 'greenland';
const TARGET = process.argv[3] || 'all';
const STEP = Number(process.argv[4] || 300);
const mon = (id) => ({ id, level: 5, exp: 0, form: 1, obtainedAt: 1 });
const save = {
  version: 1, createdAt: 1, updatedAt: 1, playTimeSec: 10, player: { name: 'テスト', gender: 'girl', hair: 'brown', jacket: 'red' },
  location: { map: MAP, x: 1600, y: 1500 }, partner: 'logi', companion: 'logi', monsters: { logi: mon('logi') }, seen: ['logi'],
  techs: [], clues: [], flags: { 'p.letter': true, 'p.starter': true, 'p.bag': true, 'p.cleared': true, 'stage01.visited': true },
  stages: { prologue: 'cleared', stage01: 'open', stage02: 'open', stage03: 'open' }, stageBest: {}, mira: 100, items: {}, labDecor: [], opened: [], boards: {}, favorites: [],
};

(async () => {
  const exe = fs.existsSync('/opt/pw-browsers/chromium') ? '/opt/pw-browsers/chromium' : undefined;
  const b = await chromium.launch(exe ? { executablePath: exe } : {});
  const page = await (await b.newContext({ viewport: { width: 1280, height: 720 } })).newPage();
  // (re)load the save on MAP. Arriving at a door changes the map, and arriving at a person opens a talk, so the
  // state is reset whenever a walk left the map or the game is still busy — the next walk then starts clean.
  const load = async () => {
    await page.goto(URL);
    await page.evaluate((s) => { localStorage.clear(); localStorage.setItem('miramon-world/save/v1', JSON.stringify(s)); }, save);
    await page.reload();
    await page.click('[data-testid=btn-continue]');
    await page.waitForFunction((m) => window.__MW && window.__MW.scene && window.__MW.scene.player && window.__MW.scene.map.id === m, MAP);
  };
  let reloads = 0;
  await load();
  const info = await page.evaluate(() => {
    const s = window.__MW.scene;
    return { w: s.map.width, h: s.map.height, targets: s.interactables.map((i) => ({ id: i.def.id, x: i.def.x, y: i.def.y })) };
  });
  const targets = TARGET === 'all' ? info.targets : info.targets.filter((t) => TARGET.split(',').includes(t.id));
  const fails = [];
  let tries = 0;
  for (const t of targets) {
    for (let y = STEP / 2; y < info.h; y += STEP) for (let x = STEP / 2; x < info.w; x += STEP) {
      const clean = await page.evaluate((m) => { const w = window.__MW; return !!(w.scene && w.scene.player && w.scene.map.id === m && !w.store.get().ui.busy); }, MAP).catch(() => false);
      if (!clean) { reloads++; await load(); }
      const free = await page.evaluate(([x, y]) => !window.__MW.scene.collides(x, y), [x, y]);
      if (!free) continue;
      tries++;
      const walk = () => page.evaluate(async ([x, y, id]) => {
        const s = window.__MW.scene;
        const calm = () => { window.__MW.closeOverlay?.(); window.__MW.store.setUi({ dialogue: null, dialogueQueue: [], busy: false }); };
        s.stopPath?.(); s.target = null; calm();
        await new Promise((f) => setTimeout(f, 300)); // a talk started by the previous arrival opens a moment later
        s.stopPath?.(); s.target = null; calm();
        await new Promise((f) => setTimeout(f, 100));
        const paused = s.scene.isPaused(); // the world pauses under a full-screen overlay (lab, shop) and resumes when it closes
        if (paused) return { ok: false, why: 'paused-after-close', overlay: window.__MW.store.get().ui.overlay };
        s.teleport(x, y);
        await new Promise((f) => setTimeout(f, 50));
        s.navTo(id);
        const t0 = performance.now();
        const def = s.interactables.find((i) => i.def.id === id).def;
        while (performance.now() - t0 < 30000) {
          await new Promise((f) => setTimeout(f, 200));
          const d = Math.hypot(s.player.x - def.x, s.player.y - def.y);
          if (d < (def.r ?? 70) + 30) return { ok: true, ms: Math.round(performance.now() - t0) };
          if (!s.path && !s.target) { const u = window.__MW.store.get().ui; return { ok: false, why: 'stopped', at: [Math.round(s.player.x), Math.round(s.player.y)], d: Math.round(d), busy: u.busy, overlay: u.overlay, map: s.map.id }; }
        }
        return { ok: false, why: 'timeout', at: [Math.round(s.player.x), Math.round(s.player.y)] };
      }, [x, y, t.id]);
      let r = await walk();
      // the previous arrival opened a screen that the script cannot close the way a child would (world map, battle):
      // reload the save on this map and walk again (counted in `reloads`)
      if (r.why === 'paused-after-close') { reloads++; await load(); r = await walk(); }
      if (!r.ok) fails.push({ target: t.id, from: [x, y], ...r });
      await page.evaluate(() => { window.__MW.closeOverlay?.(); window.__MW.store.setUi?.({ busy: false }); });
    }
  }
  const res = { map: MAP, target: TARGET, step: STEP, tries, fails: fails.length, reloads, sample: fails.slice(0, 30) };
  if (process.env.OUT) fs.writeFileSync(process.env.OUT, JSON.stringify(res, null, 1));
  console.log(JSON.stringify(res, null, 1));
  await b.close();
})();
