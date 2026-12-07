// Screenshots of the next-gen RPG redesign screens (2026-12-04), PC 1280x720 and iPad 1024x768.
// Usage: npm run build && npx vite preview --port 4173 &  node scripts/capture-nextgen.cjs [outDir]
const { chromium } = require('playwright');
const fs = require('node:fs');
const path = require('node:path');
const BASE = process.env.BASE || 'http://127.0.0.1:4173/';
const OUT = path.resolve(process.argv[2] || 'artifacts/screenshots/nextgen');
const ONLY = process.env.ONLY ? new RegExp(process.env.ONLY) : null; // e.g. ONLY=stage2 to capture just a group
fs.mkdirSync(OUT, { recursive: true });
const mon = (id, form = 1, level = 1) => ({ id, level, exp: 0, form, obtainedAt: 1 });
const CLUES1 = ['k_water', 'e_water60', 'e_channel', 'k_labor', 'e_farm60', 'k_loss', 'e_retention', 'e_delivery70'];
function save(over = {}) {
  return {
    version: 1, createdAt: 1, updatedAt: 1, playTimeSec: 600, player: { name: 'テスト', gender: 'girl', hair: 'brown', jacket: 'red' },
    location: { map: 'greenland', x: 1200, y: 1300 }, partner: 'logi', companion: 'logi',
    monsters: { logi: mon('logi', 1, 4) }, seen: ['logi'], techs: [], clues: CLUES1,
    flags: { 'p.letter': true, 'p.starter': true, 'p.bag': true, 'p.cleared': true },
    stages: { prologue: 'cleared', stage01: 'open', stage02: 'locked', stage03: 'locked' }, stageBest: {}, mira: 150,
    items: { ration: 2, scope: 1, map_pin: 1, notebook: 1, mira_crystal: 1 }, labDecor: [], opened: [], boards: {}, favorites: [], ...over,
  };
}
(async () => {
  const exe = fs.existsSync('/opt/pw-browsers/chromium') ? '/opt/pw-browsers/chromium' : undefined;
  const b = await chromium.launch(exe ? { executablePath: exe } : {});
  const errors = [];
  const run = async (tag, vw, vh, sv, fn, group = 'base') => {
    if (ONLY && !ONLY.test(group)) return;
    const p = await b.newPage({ viewport: { width: vw, height: vh } });
    p.on('pageerror', (e) => errors.push(`${tag}: ${e}`));
    await p.goto(BASE);
    await p.evaluate((s) => localStorage.setItem('miramon-world/save/v1', JSON.stringify(s)), sv);
    await p.reload();
    await p.click('[data-testid=btn-continue]');
    await p.waitForTimeout(1500);
    const shot = async (name) => { await p.screenshot({ path: path.join(OUT, `${tag}_${name}.png`) }); };
    const open = async (scr, params = {}, wait = 800) => { await p.evaluate(() => window.__MW.closeOverlay()); await p.evaluate(([s, q]) => window.__MW.openScreen(s, q), [scr, params]); await p.waitForTimeout(wait); };
    const go = async (map, x, y) => { await p.evaluate(() => window.__MW.closeOverlay()); await p.evaluate(([m, xx, yy]) => window.__MW.runActions([{ type: 'goto', map: m, x: xx, y: yy }]), [map, x, y]); await p.waitForTimeout(1800); };
    await fn(p, shot, open, go);
    await p.close();
  };
  for (const [tag, vw, vh] of [['pc', 1280, 720], ['ipad', 1024, 768]]) {
    await run(tag, vw, vh, save(), async (p, shot, open, go) => {
      await go('greenland', 1200, 1300); await shot('01_greenland_quest_pin');
      // strategy board with only the partner: red "short" badges
      await open('placement', { stage: 'stage01' }); await shot('02_strategy_board_partner_only');
      await p.click('[data-testid=slot-water]'); await p.waitForTimeout(400); await shot('03_picker_local_and_howto');
      await p.click('[data-testid=pick-local_water]'); await p.waitForTimeout(300);
      await p.click('[data-testid=btn-run]'); await p.waitForTimeout(6500); await shot('04_failure_story');
      await p.click('[data-testid=btn-retry]'); await p.waitForTimeout(500); await shot('05_retry_focus_weak_part');
      await open('notebook'); await shot('06_note_by_kind');
      await p.click('[data-testid=nb-sort-node]'); await p.waitForTimeout(300); await shot('07_note_by_topic');
      await open('encounter', { monster: 'friz', game: 'battle_spoil' }); await p.click('[data-testid=btn-recruit]'); await p.waitForTimeout(600); await shot('08_battle_recruit');
      await p.click('[data-testid=battle-logi]'); await p.waitForTimeout(400); await shot('09_battle_wrong_explained');
      await open('encounter', { monster: 'seed', game: 'quiz_seed' }); await p.click('[data-testid=btn-recruit]'); await p.waitForTimeout(600); await shot('10_quiz_recruit');
      await open('shop'); await p.click('[data-testid=shop-scope]'); await p.waitForTimeout(300); await shot('11_shop_effect_wallet');
      await open('zukan', { tab: 'know' }); await shot('12_zukan_knowledge');
      await open('lab', { tab: 'evo', mon: 'logi' }); await shot('13_lab_evolution');
    });
    // partner logi at Lv10 → evolution challenge
    await run(tag, vw, vh, save({ monsters: { logi: { ...mon('logi', 1, 10), exp: 2000 } }, flags: { 'p.letter': true, 'p.starter': true, 'p.bag': true, 'p.cleared': true, 'stage01.cleared': true }, stages: { prologue: 'cleared', stage01: 'cleared', stage02: 'open', stage03: 'locked' } }), async (p, shot, open) => {
      await open('lab', { tab: 'evo', mon: 'logi' });
      const can = await p.locator('[data-testid=btn-evolve]:not([disabled])').count();
      if (can) { await p.click('[data-testid=btn-evolve]'); await p.waitForTimeout(400); await shot('14_evolution_challenge'); await p.click('[data-testid=evo-choice-1]'); await p.waitForTimeout(300); await shot('15_evolution_hint'); }
    });
    // prologue approach cards (partner tech)
    await run(tag, vw, vh, save({ location: { map: 'town', x: 1800, y: 1500 }, partner: 'tech', companion: 'tech', monsters: { tech: mon('tech') }, clues: ['p_shelf', 'p_boxes', 'p_lamp'], flags: { 'p.letter': true, 'p.starter': true, 'p.bag': true }, stages: { prologue: 'open', stage01: 'locked', stage02: 'locked', stage03: 'locked' } }), async (p, shot, open) => {
      await open('minigame', { game: 'deliveryFix' }, 900);
      await p.click('[data-testid=cause-broken]'); await p.waitForTimeout(1200); await shot('16_prologue_approach_cards');
      await p.click('[data-testid=approach-logi]'); await p.waitForTimeout(300); await shot('17_prologue_other_job_explained');
    });
    // stage 2 / 3 strategy boards (12/06): short parts, budget vs effect, failure story, retry focus, growth
    const S23 = { prologue: 'cleared', stage01: 'cleared', stage02: 'open', stage03: 'open' };
    const team23 = { logi: mon('logi', 2, 6), aqua: mon('aqua', 1, 5), gear: mon('gear'), cure: mon('cure'), link: mon('link'), dro: mon('dro'), ener: mon('ener', 1, 3), tech: mon('tech'), coin: mon('coin') };
    await run(tag, vw, vh, save({ location: { map: 'aquavalley', x: 1200, y: 1200 }, monsters: team23, stages: S23, flags: { 'p.letter': true, 'p.starter': true, 'p.bag': true, 'p.cleared': true, 'stage01.cleared': true } }), async (p, shot, open) => {
      await open('placement', { stage: 'stage02' }); await shot('21_stage2_board_empty');
      await p.click('[data-testid=s2-purifier-aqua]'); await p.click('[data-testid=btn-run2]'); await p.waitForTimeout(700); await shot('22_stage2_fail_leak');
      await p.click('[data-testid=btn-retry2]'); await p.waitForTimeout(400); await shot('23_stage2_retry_focus_pipe');
      await p.click('[data-testid=s2-pipe-logi]'); await p.click('[data-testid=btn-run2]'); await p.waitForTimeout(900); await shot('24_stage2_success');
      await open('placement', { stage: 'stage03' }); await p.click('[data-testid=s3-gen1-ener]'); await p.click('[data-testid=s3-gen2-gear]'); await p.waitForTimeout(300); await shot('25_stage3_board');
      await p.click('[data-testid=btn-run3]'); await p.waitForTimeout(700); await shot('26_stage3_fail_store');
      await p.click('[data-testid=btn-retry3]'); await p.waitForTimeout(400); await shot('27_stage3_retry_focus_storage');
      await p.click('[data-testid=s3-storage-tech]'); await p.click('[data-testid=btn-run3]'); await p.waitForTimeout(900); await shot('28_stage3_success_lights');
    }, 'stage23');
    // what each monster can do (12/06): zukan ability card, lab "new job after evolution"
    await run(tag, vw, vh, save({ monsters: { logi: mon('logi', 2, 6), aqua: mon('aqua', 1, 5) }, seen: ['logi', 'aqua', 'friz', 'agri'], techs: ['friz-logi'], stages: { prologue: 'cleared', stage01: 'cleared', stage02: 'open', stage03: 'open' } }), async (p, shot, open) => {
      await open('zukan'); await p.click('[data-testid=zmon-aqua]'); await p.waitForTimeout(300); await shot('29_zukan_ability_aqua');
      await p.click('[data-testid=zmon-logi]'); await p.waitForTimeout(300); await shot('30_zukan_ability_logi_evolved');
      await open('lab', { tab: 'evo', mon: 'aqua' }); await shot('31_lab_new_job_preview');
      await open('placement', { stage: 'stage01' }); await p.click('[data-testid=slot-storage]'); await p.waitForTimeout(400); await shot('32_picker_evolution_job');
    }, 'ability');
    // resident requests + equipment (12/06): money and EXP from using a monster's ability; shop before/after
    await run(tag, vw, vh, save({ mira: 140, monsters: { logi: mon('logi', 1, 4), ener: mon('ener', 1, 2) }, flags: { 'p.letter': true, 'p.starter': true, 'p.bag': true, 'p.cleared': true }, stages: { prologue: 'cleared', stage01: 'open', stage02: 'locked', stage03: 'locked' } }), async (p, shot, open) => {
      await open('requests'); await shot('33_requests_board');
      await p.click('[data-testid=req-r_town_shelf]'); await p.waitForTimeout(300);
      await p.click('[data-testid=req-mon-ener]'); await p.waitForTimeout(300); await shot('34_request_wrong_monster');
      await p.click('[data-testid=req-mon-logi]'); await p.waitForTimeout(300); await shot('35_request_work');
      for (let i = 0; i < 3; i++) { await p.click('[data-testid=req-tap]'); await p.waitForTimeout(250); }
      await p.waitForTimeout(500); await shot('36_request_reward');
      await open('shop'); await p.click('[data-testid=shop-work_gloves]'); await p.waitForTimeout(400); await shot('37_shop_equip_before_after');
    }, 'requests');
    // minigames (12/06): carry game asks "which first?" (perishable first) and the clear banner shows what the ability did
    await run(tag, vw, vh, save({ partner: 'logi', companion: 'logi', monsters: { logi: mon('logi') }, flags: { 'p.letter': true, 'p.starter': true }, stages: { prologue: 'open', stage01: 'locked', stage02: 'locked', stage03: 'locked' } }), async (p, shot, open) => {
      await open('minigame', { game: 'ability' }, 900);
      await p.click('[data-testid=parcel-book]'); await p.click('[data-testid=place-school]'); await p.waitForTimeout(300); await shot('40_carry_which_first');
      for (const [a, b] of [['veg', 'shop'], ['book', 'school'], ['tool', 'lab']]) { await p.click(`[data-testid=parcel-${a}]`); await p.click(`[data-testid=place-${b}]`); }
      await p.waitForTimeout(700); await shot('41_minigame_clear_note');
    }, 'minigame');
    // biomes
    await run(tag, vw, vh, save({ stages: { prologue: 'cleared', stage01: 'cleared', stage02: 'open', stage03: 'open' } }), async (p, shot, open, go) => {
      await go('aquavalley', 1200, 1200); await shot('18_aquavalley_desert');
      await go('voltmountain', 1200, 1150); await shot('19_voltmountain_before_dark');
      await go('aquavalley', 1200, 1100); await shot('38_aquavalley_before_dry');
    }, 'biome');
    await run(tag, vw, vh, save({ flags: { 'p.letter': true, 'p.starter': true, 'p.bag': true, 'p.cleared': true, 'stage01.cleared': true, 'stage02.cleared': true, 'stage03.cleared': true }, stages: { prologue: 'cleared', stage01: 'cleared', stage02: 'cleared', stage03: 'cleared' } }), async (p, shot, open, go) => {
      await go('aquavalley', 1200, 1100); await shot('20_aquavalley_after_desert_kept');
      await go('voltmountain', 1200, 1150); await shot('39_voltmountain_after_lights');
    }, 'biome');
  }
  await b.close();
  fs.writeFileSync(path.join(OUT, ONLY ? 'errors_partial.txt' : 'errors.txt'), errors.join('\n') + '\n');
  console.log('shots in', OUT, 'errors', errors.length);
})();
