// Captures every main screen of the game for the ChatGPT design hand-off (part3).
// Usage: npm run build && npx vite preview --port 4173 &  node scripts/capture-screens.cjs [outDir]
// Uses the debug API (window.__MW) to jump to each screen; PNG, 1280x720 (+ some iPad 1024x768).
const { chromium } = require('playwright');
const fs = require('node:fs');
const path = require('node:path');
const BASE = process.env.BASE || 'http://127.0.0.1:4173/';
const OUT = path.resolve(process.argv[2] || 'artifacts/screenshots/handoff');
fs.mkdirSync(OUT, { recursive: true });

const mon = (id, form = 1, level = 6) => ({ id, level, exp: 0, form, obtainedAt: 1 });
const CLUES1 = ['k_water', 'e_water60', 'e_channel', 'k_labor', 'e_farm60', 'k_loss', 'e_retention', 'e_delivery70', 'e_shelf', 'e_pricelog', 'k_price', 'k_household', 'k_env'];
const CLUES23 = ['w_village', 'w_river', 'w_spring', 'w_health', 'w_forest', 'v_night', 'v_plant', 'v_waste'];
function save(over = {}) {
  return {
    version: 1, createdAt: 1, updatedAt: 1, playTimeSec: 3600, player: { name: 'ハルキ', gender: 'boy', hair: 'brown', jacket: 'red' },
    location: { map: 'town', x: 1200, y: 1300 }, partner: 'tech', companion: 'tech',
    monsters: Object.fromEntries(['tech', 'agri', 'ener', 'logi', 'aqua', 'friz', 'seed', 'link'].map((i) => [i, mon(i)])),
    seen: ['tech', 'agri', 'ener', 'logi', 'aqua', 'friz', 'seed', 'dro', 'link', 'gear'],
    techs: ['agri-aqua', 'ener-friz', 'friz-logi', 'agri-tech'], clues: [...CLUES1, ...CLUES23],
    flags: { 'p.letter': true, 'p.starter': true, 'p.bag': true, 'p.cleared': true, 's1.boardReady': true },
    stages: { prologue: 'cleared', stage01: 'open', stage02: 'locked', stage03: 'locked' }, stageBest: {}, mira: 480,
    items: { ration: 2, snack: 3, mira_crystal: 1, decor_plant: 1, scope: 1, notebook: 1, herb: 2 }, labDecor: ['decor_plant'], opened: [], boards: {}, favorites: ['tech'], ...over,
  };
}
(async () => {
  const exe = fs.existsSync('/opt/pw-browsers/chromium') ? '/opt/pw-browsers/chromium' : undefined;
  const b = await chromium.launch(exe ? { executablePath: exe } : {});
  const errors = [];
  let n = 0;
  const run = async (vw, vh, sv, fn) => {
    const p = await b.newPage({ viewport: { width: vw, height: vh } });
    p.on('pageerror', (e) => errors.push(String(e)));
    p.on('response', (r) => { if (r.status() >= 400) errors.push(`${r.status()} ${r.url()}`); });
    await p.goto(BASE);
    if (sv) {
      await p.evaluate((s) => localStorage.setItem('miramon-world/save/v1', JSON.stringify(s)), sv);
      await p.reload();
      await p.click('[data-testid=btn-continue]');
      await p.waitForTimeout(1400);
    }
    const shot = async (name) => { n++; await p.screenshot({ path: path.join(OUT, `${String(n).padStart(2, '0')}_${name}.png`) }); };
    const open = async (scr, params = {}, wait = 700) => { await p.evaluate(() => window.__MW.closeOverlay()); await p.evaluate(([s, q]) => window.__MW.openScreen(s, q), [scr, params]); await p.waitForTimeout(wait); };
    const go = async (map, x, y) => { await p.evaluate(() => window.__MW.closeOverlay()); await p.evaluate(([m, xx, yy]) => window.__MW.runActions([{ type: 'goto', map: m, x: xx, y: yy }]), [map, x, y]); await p.waitForTimeout(1600); };
    await fn(p, shot, open, go);
    await p.close();
  };
  // ---- title & avatar (fresh)
  await run(1280, 720, null, async (p, shot) => {
    await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForTimeout(900);
    await shot('title');
    await p.click('[data-testid=btn-start]'); await p.waitForTimeout(600); await shot('avatar_setup');
  });
  // ---- prologue places, interiors, delivery center, stage explore, boards, projects
  await run(1280, 720, save(), async (p, shot, open, go) => {
    await open('story', { kind: 'letter' }); await shot('home_interior_letter');
    await open('story', { kind: 'lab' }); await shot('lab_interior');
    await open('starter'); await shot('starter_select');
    await go('town', 1200, 1250); await shot('miratown');
    await go('town', 1800, 1500); await shot('miratown_delivery_center_outside');
    await open('minigame', { game: 'deliveryFix' }, 900); await shot('delivery_center_1_cause');
    await go('forest', 1200, 1400); await shot('mira_forest');
    await open('encounter', { monster: 'aqua', game: 'pipes' }); await shot('encounter_wild_monster');
    // stage 1 before
    await go('greenland', 1600, 1500); await shot('stage1_greenland_before');
    await go('greenland', 1100, 1250); await shot('stage1_greenland_fields_before');
    await go('aquavalley', 1200, 1250); await shot('stage2_aquavalley_explore');
    await go('voltmountain', 1300, 1300); await shot('stage3_voltmountain_explore');
    // boards: all 6 phases for each stage
    for (const st of ['stage01', 'stage02', 'stage03']) {
      for (let ph = 1; ph <= 6; ph++) {
        await p.evaluate(([s, phase]) => { window.__MW.solveBoard(s); window.__MW.store.setSave((v) => { const b2 = v.boards[s]; b2.phase = phase; if (phase === 1) { b2.sorted = {}; b2.maxPhase = 6; } if (phase === 2) b2.checks = 0; }); }, [st, ph]);
        await open('board', { stage: st }, 900);
        await shot(`board_${st}_phase${ph}`);
      }
    }
    await open('board', { stage: 'stage01' }, 600);
    await p.evaluate(() => window.__MW.store.setSave((v) => { v.boards.stage01.phase = 4; }));
    await open('board', { stage: 'stage01' }, 600);
    await p.click('[data-testid=solopen-sol_cold]').catch(() => {}); await p.waitForTimeout(300); await shot('board_stage01_solution_detail');
    // projects
    await open('placement', { stage: 'stage01', team: { water: 'aqua', farm: 'tech', storage: 'friz', delivery: 'logi' } }); await shot('project_stage1_plan');
    await p.click('[data-testid=btn-run]'); await p.waitForTimeout(2600); await shot('project_stage1_running');
    await p.waitForTimeout(3200); await shot('project_stage1_result_compare');
    await open('placement', { stage: 'stage02', team: { purifier: 'aqua', pipe: 'logi', route: 'B' } }); await shot('project_stage2_plan');
    await p.click('[data-testid=btn-run2]'); await p.waitForTimeout(600); await shot('project_stage2_result');
    await open('placement', { stage: 'stage03', team: { gen1: 'aqua', gen2: 'ener', storage: 'link', saving: 'tech' } }); await shot('project_stage3_plan');
    await p.click('[data-testid=btn-run3]'); await p.waitForTimeout(600); await shot('project_stage3_result');
  });
  // ---- after clearing (world changes, collection screens, ending)
  const cleared = save({ stages: { prologue: 'cleared', stage01: 'cleared', stage02: 'cleared', stage03: 'cleared' }, flags: { 'p.letter': true, 'p.starter': true, 'p.bag': true, 'p.cleared': true, 's1.board': true, 's2.board': true, 's3.board': true, 'stage01.cleared': true, 'stage02.cleared': true, 'stage03.cleared': true } });
  cleared.monsters.tech.form = 2; cleared.monsters.agri.form = 3; cleared.monsters.aqua.form = 2; cleared.monsters.ener.form = 2;
  await run(1280, 720, cleared, async (p, shot, open, go) => {
    await go('greenland', 1600, 1500); await shot('stage1_greenland_after');
    await go('greenland', 1100, 1250); await shot('stage1_greenland_fields_after');
    await go('aquavalley', 1200, 1250); await shot('stage2_aquavalley_after');
    await go('voltmountain', 1300, 1300); await shot('stage3_voltmountain_after');
    await go('town', 1200, 1250);
    await open('zukan'); await shot('zukan_miramon');
    await p.click('[data-testid=zmon-agri]'); await p.waitForTimeout(200); await shot('zukan_miramon_detail_evolution');
    await p.click('[data-testid=ztab-tech]'); await p.waitForTimeout(200); await shot('zukan_technology');
    await p.click('[data-testid=ztab-issue]'); await p.waitForTimeout(200); await shot('zukan_world_issues');
    await p.click('[data-testid=ztab-company]'); await p.waitForTimeout(200); await shot('zukan_companies');
    await p.click('[data-testid=ztab-item]'); await p.waitForTimeout(200); await shot('zukan_items');
    await open('lab', { tab: 'party' }); await shot('lab_party');
    await open('lab', { tab: 'evo', mon: 'ener' }); await shot('lab_evolution');
    await open('lab', { tab: 'link' }); await shot('lab_miralink_device');
    await p.click('[data-testid=linkmon-ener]'); await p.click('[data-testid=linkmon-tech]'); await p.click('[data-testid=btn-link]'); await p.waitForTimeout(1500); await shot('lab_miralink_discovery_effect');
    await open('lab', { tab: 'decor' }); await shot('lab_decor');
    await open('shop'); await shot('shop');
    await open('notebook', { tab: 'stage01' }); await shot('adventure_notebook');
    await open('bag'); await shot('bag_items');
    await open('worldmap'); await shot('worldmap');
    await open('stageIntro', { stage: 'stage02' }); await shot('stage_intro');
    await open('menu'); await shot('menu');
    await p.click('[data-testid=btn-open-settings]'); await p.waitForTimeout(300); await shot('settings');
    await open('reward', { stage: 'stage01' }); await shot('reward_quest_clear');
    await open('ending');
    for (let i = 1; i <= 5; i++) { await shot(`ending_page${i}`); await p.click('[data-testid=btn-ending-next]').catch(() => {}); await p.waitForTimeout(400); }
  });
  // ---- iPad (1024x768) key screens
  await run(1024, 768, save(), async (p, shot, open, go) => {
    await go('town', 1200, 1250); await shot('ipad_miratown');
    await p.evaluate(() => { window.__MW.solveBoard('stage01'); window.__MW.store.setSave((v) => { v.boards.stage01.phase = 2; }); });
    await open('board', { stage: 'stage01' }, 900); await shot('ipad_board_map');
    await open('placement', { stage: 'stage01', team: { water: 'aqua', farm: 'tech', storage: 'friz', delivery: 'logi' } }); await shot('ipad_project_stage1');
    await open('zukan'); await shot('ipad_zukan');
  });
  await b.close();
  fs.writeFileSync(path.join(OUT, 'capture_log.json'), JSON.stringify({ shots: n, errors }, null, 1));
  console.log(`captured ${n} screens → ${OUT}; errors: ${errors.length}`);
})();
