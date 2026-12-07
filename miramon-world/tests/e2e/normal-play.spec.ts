// v4.1 通常プレイ検証（2026-12-07）— 生徒用ビルド（dist/、window.__MW なし）で、4種類の相棒それぞれ
// タイトルの「はじめる」から第3ステージのエンディングまで、ふつうの操作だけで進める。
// 使う操作：クリック・タップ・矢印キー・HUDの「行き先」ボタン（歩いて移動。障害物はよける。テレポートではない）。
// 使わないもの：デバッグAPI、セーブデータの注入・読み取り、正解の読み取り、画面の強制切りかえ。
// クイズと課題解決ボードの問いは、表示された選択肢を順に試して（まちがえたら解説を読んでやり直す）進める。
// 仲間は各地のミニゲーム・クイズ・課題解決バトルで加入させる。ログ：artifacts/test-logs/normal_play_<相棒>.json
import { test, expect, type Page } from '@playwright/test';
import { mkdirSync, writeFileSync } from 'node:fs';

const LOG_DIR = 'artifacts/test-logs';
const SHOT_DIR = 'artifacts/screenshots/normal';

interface Ev { t: number; step: string; how: string }
class Run {
  start = Date.now();
  ops = 0;
  wrong = 0;
  hints = 0;
  events: Ev[] = [];
  recruits: Record<string, string> = {};
  constructor(public starter: string) {}
  onLog?: () => void;
  log(step: string, how: string) { this.events.push({ t: Math.round((Date.now() - this.start) / 1000), step, how }); this.onLog?.(); }
}

async function click(page: Page, r: Run, sel: string, timeout = 10000) {
  await page.locator(sel).first().click({ timeout });
  r.ops++;
}
const has = async (page: Page, sel: string) => (await page.locator(sel).count()) > 0;

/** Read every line of the dialogue (clicking), choosing the first answer when a question appears. */
async function talk(page: Page, r: Run, max = 80) {
  for (let i = 0; i < max; i++) {
    if (await has(page, '[data-testid=dialogue] .choices')) { await click(page, r, '[data-testid=choice-0]'); await page.waitForTimeout(150); continue; }
    const box = page.locator('[data-testid=dialogue] .box');
    if (!(await box.count())) return;
    await box.click().catch(() => {}); r.ops++;
    await page.waitForTimeout(90);
  }
}
async function talkUntil(page: Page, r: Run, sel: string, max = 80) {
  for (let i = 0; i < max; i++) {
    if (await has(page, sel)) return true;
    if (await has(page, '[data-testid=dialogue] .choices')) { await click(page, r, '[data-testid=choice-0]'); await page.waitForTimeout(150); continue; }
    const box = page.locator('[data-testid=dialogue] .box');
    if (await box.count()) { await box.click().catch(() => {}); r.ops++; }
    await page.waitForTimeout(200);
  }
  return has(page, sel);
}

/** Walk with the 行き先 button (real walking, same speed and collisions as the arrow keys) and talk/check. */
async function go(page: Page, r: Run, id: string, why: string) {
  await expect(page.locator('[data-testid=btn-nav]')).toBeVisible({ timeout: 15000 });
  await click(page, r, '[data-testid=btn-nav]');
  await click(page, r, `[data-testid=nav-item-${id}]`);
  // wait until something opens (dialogue / overlay) or the walk ends
  for (let i = 0; i < 400; i++) {
    await page.waitForTimeout(200);
    if (await has(page, '[data-testid=dialogue] .box, .overlay, [data-testid=encounter], [data-testid=worldmap], [data-testid=board5], [data-testid=quiz]')) break;
    if (i > 5) {
      // the HUD button disappears when a screen opens between two checks (encounter): never wait on it without a limit
      const t = await page.locator('[data-testid=btn-nav]').textContent({ timeout: 1000 }).catch(() => null);
      if (t === null || !t.includes('移動中')) { await page.waitForTimeout(300); break; }
    }
  }
  r.log(`行き先：${id}`, why);
}

/** Quiz: try the shown options in order; a wrong answer shows the explanation, then retry. */
async function quiz(page: Page, r: Run, wait = 12000) {
  await page.waitForSelector('[data-testid=quiz]', { timeout: wait }).catch(() => {});
  let n = 0;
  for (let q = 0; q < 12; q++) {
    if (!(await has(page, '[data-testid=quiz]'))) break;
    const opts = await page.locator('[data-testid^=quiz-opt-]').count();
    for (let k = 0; k < opts; k++) {
      await click(page, r, `[data-testid=quiz-opt-${k}]`);
      if (await has(page, '[data-testid=quiz-explain].ok')) { await click(page, r, '[data-testid=quiz-next]'); break; }
      r.wrong++;
      await click(page, r, '[data-testid=quiz-next]'); // もう一度
    }
    n++;
    await page.waitForTimeout(150);
  }
  return n;
}

/** Ability / recruit mini-games: solved by playing them (the puzzles are fixed and visible on screen). */
async function minigame(page: Page, r: Run, kind: string) {
  const n = async (sel: string, k: number) => { for (let i = 0; i < k; i++) { await click(page, r, sel); await page.waitForTimeout(40); } };
  if (kind === 'ener' || kind === 'circuit') { await n('[data-testid=tile-1-0]', 3); await n('[data-testid=tile-1-1]', 2); await n('[data-testid=tile-2-1]', 3); }
  else if (kind === 'tech' || kind === 'repair') { await click(page, r, '[data-testid=btn-scan]'); await n('[data-testid=part-g1]', 3); await n('[data-testid=part-b1]', 3); await n('[data-testid=part-c1]', 1); await click(page, r, '[data-testid=btn-start-machine]'); }
  else if (kind === 'logi' || kind === 'carry') { for (const [p, pl] of [['veg', 'shop'], ['book', 'school'], ['tool', 'lab']]) { await click(page, r, `[data-testid=parcel-${p}]`); await click(page, r, `[data-testid=place-${pl}]`); } }
  else if (kind === 'pipes') { await n('[data-testid=tile-1-0]', 3); await n('[data-testid=tile-2-0]', 2); await n('[data-testid=tile-2-1]', 3); await n('[data-testid=tile-2-2]', 1); await n('[data-testid=tile-3-2]', 3); }
  else if (kind === 'battle_spoil') { for (let i = 0; i < 3; i++) { await click(page, r, '[data-testid=battle-ally]'); await page.waitForTimeout(1100); } }
  else if (kind === 'agri' || kind === 'grow') {
    await page.waitForSelector('[data-testid=btn-water]');
    for (let i = 0; i < 140; i++) {
      if (await has(page, '.result-banner')) break;
      if (await has(page, '[data-testid=cloud]')) await click(page, r, '[data-testid=cloud]').catch(() => {});
      const w = await page.evaluate(() => { const el = document.querySelector('.meter .bar > div') as HTMLElement | null; return el ? parseFloat(el.style.width) : 0; });
      if (w < 55) await click(page, r, '[data-testid=btn-water]', 2000).catch(() => {});
      await page.waitForTimeout(250);
    }
  }
  await page.waitForTimeout(2300);
  await page.locator('.result-banner').first().waitFor({ state: 'detached', timeout: 6000 }).catch(() => {});
}

/** Boss battle with the player's own choices (no auto-recommend button): read the warning and the HP bars. */
async function fight(page: Page, r: Run, maxTurns = 40) {
  await page.waitForSelector('[data-testid=bt-confirm]', { timeout: 20000 });
  let turns = 0;
  for (; turns < maxTurns; turns++) {
    if (await has(page, '.bt-result')) break;
    const tele = (await page.locator('[data-testid=bt-telegraph]').textContent({ timeout: 1000 }).catch(() => '')) ?? '';
    let usedLink = false;
    if (await has(page, '[data-testid^=bt-link-]:not([disabled])')) { await click(page, r, '[data-testid^=bt-link-]:not([disabled])'); usedLink = true; r.log('連携技', 'ゲージがたまったので連携技を使った'); }
    const mons = page.locator('[data-testid^=bt-mon-]');
    let interruptSet = false;
    for (let i = 0; i < (await mons.count()); i++) {
      const m = mons.nth(i);
      if ((await m.locator('.bt-act').count()) === 0) continue; // knocked out
      if (await m.locator('.bt-act.sel').count()) continue; // already in the link
      const hpText = (await m.locator('.bt-hp b').first().textContent({ timeout: 2000 }).catch(() => null)) ?? '1/1';
      const [hp, max] = hpText.split('/').map((x) => parseInt(x, 10));
      const id = ((await m.getAttribute('data-testid')) ?? '').replace('bt-mon-', '');
      const can = async (k: string) => (await m.locator(`[data-testid=act-${id}-${k}]:not([disabled])`).count()) > 0;
      let k = 'attack';
      if (hp / max < 0.4 && (await can('firstAid'))) k = 'firstAid';
      else if (!interruptSet && /ため|チャージ|回復|大わざ|力をためて/.test(tele) && (await can('interrupt'))) { k = 'interrupt'; interruptSet = true; }
      else if (/全体|みんな/.test(tele) && hp / max < 0.5) k = 'guard';
      else if (await can('special')) k = 'special';
      await click(page, r, `[data-testid=act-${id}-${k}]`);
    }
    if (!usedLink || true) await click(page, r, '[data-testid=bt-confirm]');
    await page.waitForTimeout(250);
  }
  await page.waitForTimeout(1300);
  return turns;
}

/** 5-question board: problem and causes by trial and error, then the player's plan, impact, verify. */
async function board(page: Page, r: Run, plan: (string | null)[] | null, opts: { closeAfterCauses?: boolean; reason?: string } = {}) {
  await page.waitForSelector('[data-testid=board5]', { timeout: 15000 });
  if (await has(page, '[data-testid=b5-problem]')) {
    const n = await page.locator('[data-testid^=b5-p-]').count();
    for (let k = 0; k < n; k++) { await click(page, r, `[data-testid=b5-p-${k}]`); if (await has(page, '.quiz-explain.ok')) break; r.wrong++; }
    await click(page, r, '[data-testid=b5-next]');
    const nc = await page.locator('[data-testid^=b5-cause-]').count();
    for (let i = 0; i < nc; i++) {
      const effs = await page.locator('[data-testid^=b5-effect-]').evaluateAll((els) => els.map((e) => e.getAttribute('data-testid')!));
      for (const e of effs) {
        if (await page.locator(`[data-testid=${e}]`).isDisabled()) continue;
        await click(page, r, `[data-testid=b5-cause-${i}]`);
        await click(page, r, `[data-testid=${e}]`);
        if (await has(page, '[data-testid=b5-evidence]')) { await evidence(page, r); break; } // connected → choose the supporting evidence
        r.wrong++;
      }
    }
    // compare the strong and the weak hypothesis (trial and error, the explanation is shown)
    for (const k of [0, 1]) { if (await page.locator('[data-testid=b5-next]').isEnabled()) break; await click(page, r, `[data-testid=b5-hypo-${k}]`); if (!(await page.locator('[data-testid=b5-next]').isEnabled())) r.wrong++; }
    await click(page, r, '[data-testid=b5-next]');
    r.log('ボード', '問題（事実を見て）・原因→結果・証拠・仮説の比較を考えた（まちがいは解説を読んでやり直し）');
  }
  if (opts.closeAfterCauses) { await click(page, r, '[data-testid=close]'); return null; }
  if (!plan) return null;
  for (const id of plan) {
    await click(page, r, id ? `[data-testid=b5-opt-${id}]` : '[data-testid=b5-opt-none]');
    await click(page, r, '[data-testid=b5-next]');
  }
  // impact: predict for residents / farmers / shops first (the answer check comes from the calculation)
  for (const w of ['residents', 'farmers', 'industry']) await click(page, r, `[data-testid=b5-pred-${w}-ok]`);
  r.log('影響の予想', `予想と計算の一致：${await page.locator('[data-testid^=b5-truth-].ok').count()}/3`);
  if (opts.reason && (await has(page, '[data-testid=write-text]'))) { await page.locator('[data-testid=write-text]').first().fill(opts.reason); r.ops++; }
  await click(page, r, '[data-testid=b5-next]');
  await click(page, r, '[data-testid=b5-verify]');
  const ok = await has(page, '[data-testid=b5-success]');
  r.log('ボード検証', ok ? `成功：${plan.filter(Boolean).join('+')}` : '失敗');
  return ok;
}

async function evidence(page: Page, r: Run) {
  for (let t = 0; t < 6 && (await has(page, '[data-testid=b5-evidence]')); t++) {
    const ids = await page.locator('[data-testid^=b5-ev-]:not([disabled])').evaluateAll((els) => els.map((e) => e.getAttribute('data-testid')!));
    for (const id of ids) {
      await click(page, r, `[data-testid=${id}]`);
      if (!(await has(page, '[data-testid=b5-evidence]')) || !(await has(page, '.b5-evcard.ng'))) break;
      r.wrong++;
    }
  }
}

async function afterClear(page: Page, r: Run, invest: number) {
  let picked = false;
  for (let i = 0; i < 120; i++) {
    if (!(await has(page, '[data-testid=after-clear]'))) return true;
    if (await has(page, '[data-testid=quiz]')) { await quiz(page, r, 0); continue; }
    if (!picked && (await has(page, `[data-testid=tut-amt-${invest}]`))) { await click(page, r, `[data-testid=tut-amt-${invest}]`); picked = true; if (invest) await click(page, r, '[data-testid^=tut-model-]'); }
    if (await has(page, '[data-testid=tut-next]')) { await click(page, r, '[data-testid=tut-next]'); await page.waitForTimeout(120); continue; }
    if (await has(page, '[data-testid=ac-next]')) { await click(page, r, '[data-testid=ac-next]'); await page.waitForTimeout(200); continue; }
    await page.waitForTimeout(200);
  }
  return false;
}

async function recruit(page: Page, r: Run, spot: string, mon: string, game: string, how: string) {
  const t0 = Date.now();
  await go(page, r, spot, `${mon} に会いに行く`);
  expect(await talkUntil(page, r, '[data-testid=btn-recruit]'), `${mon}: recruit button`).toBe(true);
  await click(page, r, '[data-testid=btn-recruit]');
  await minigame(page, r, game);
  await quiz(page, r);
  await page.locator('[data-testid=btn-joined-ok]').click({ timeout: 15000 }); r.ops++;
  await page.waitForTimeout(400);
  await talk(page, r);
  r.recruits[mon] = `${how}（${Math.round((Date.now() - t0) / 1000)}秒）`;
  r.log(`加入：${mon}`, how);
}

/** One region: first trial → retreat → hear the people → board → key → party → final → restore → after-clear. */
async function region(page: Page, r: Run, stage: string, hq: string, people: string[], plan: (string | null)[], invest: number, before?: () => Promise<void>) {
  await click(page, r, '[data-testid=btn-stage-go]');
  await page.waitForTimeout(1500);
  expect(await talkUntil(page, r, '[data-testid=bt-confirm]')).toBe(true);
  const t1 = await fight(page, r);
  r.log(`${stage} 初戦`, `${t1}ターン → バリアで撤退（損失なし）`);
  await click(page, r, '[data-testid=bt-retreat-ok]');
  await page.waitForTimeout(400);
  await talk(page, r);
  for (const id of people) { await go(page, r, id, '話を聞く'); await talk(page, r); }
  if (before) await before();
  await go(page, r, hq, '本部で作戦を立てる');
  expect(await talkUntil(page, r, '[data-testid=board5]', 40)).toBe(true);
  expect(await board(page, r, plan, { reason: '住民と自然の両方にやさしい作戦だから' })).toBe(true);
  await page.screenshot({ path: `${SHOT_DIR}/${r.starter}_${stage}_board.png` });
  await click(page, r, '[data-testid=b5-boss]');
  await expect(page.locator('[data-testid=party-key]')).toBeVisible();
  await click(page, r, '[data-testid=btn-party-go]');
  const t2 = await fight(page, r);
  r.log(`${stage} 再戦`, `${t2}ターン`);
  await expect(page.locator('[data-testid=bt-win-ok]')).toBeVisible();
  await page.screenshot({ path: `${SHOT_DIR}/${r.starter}_${stage}_win.png` });
  await click(page, r, '[data-testid=bt-win-ok]');
  await page.waitForTimeout(1200);
  expect(await talkUntil(page, r, '[data-testid=reward]')).toBe(true);
  await click(page, r, '[data-testid=btn-reward-ok]');
  expect(await afterClear(page, r, invest)).toBe(true);
  r.log(`${stage} 復旧`, 'クリア後のふりかえりまで完了');
  await page.waitForTimeout(1200);
  await talk(page, r);
}

async function travel(page: Page, r: Run, exit: string, stage: string) {
  await go(page, r, exit, 'ワールドゲートへ');
  expect(await talkUntil(page, r, '[data-testid=worldmap]', 30)).toBe(true);
  await click(page, r, `[data-testid=wm-${stage}]`);
  await click(page, r, '[data-testid=btn-wm-go]');
  await page.waitForTimeout(800);
  await talkUntil(page, r, '[data-testid=btn-stage-go]', 30);
}

for (const starter of ['agri', 'logi', 'tech', 'ener']) {
  test(`通常プレイ：相棒 ${starter} でタイトルから第3ステージのエンディングまで（デバッグAPIなし）`, async ({ page }) => {
    test.setTimeout(2_400_000);
    mkdirSync(LOG_DIR, { recursive: true });
    mkdirSync(SHOT_DIR, { recursive: true });
    const r = new Run(starter);
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(e.message));
    const save = () => writeFileSync(`${LOG_DIR}/normal_play_${starter}.json`, JSON.stringify({
      starter, build: 'student (dist/, no window.__MW)', seconds: Math.round((Date.now() - r.start) / 1000), operations: r.ops, wrongTries: r.wrong, hintsUsed: r.hints, recruits: r.recruits, events: r.events, errors,
    }, null, 1));
    r.onLog = save; // progress is visible while the run is going
    // a picture of the screen every minute, so a stall can be seen while the run is going
    const watch = setInterval(() => { page.screenshot({ path: `${SHOT_DIR}/${starter}_now.png` }).catch(() => {}); }, 60_000);
    try {
      await page.goto('/');
      await page.evaluate(() => localStorage.clear()); // fresh device (no save data); nothing is written
      await page.reload();
      // the student build has no test hooks at all
      expect(await page.evaluate(() => typeof (window as unknown as { __MW?: unknown }).__MW)).toBe('undefined');
      // ---------------- prologue
      await click(page, r, '[data-testid=btn-start]');
      await page.fill('[data-testid=name-input]', 'テスト'); r.ops++;
      await click(page, r, '[data-testid=btn-avatar-ok]');
      await page.waitForTimeout(500);
      await talk(page, r);
      await click(page, r, '[data-testid=btn-letter-close]');
      await talk(page, r);
      await page.waitForTimeout(1200);
      // a few steps with the arrow keys (manual walking works too)
      await page.keyboard.down('ArrowDown'); await page.waitForTimeout(300); await page.keyboard.up('ArrowDown'); r.ops++;
      await go(page, r, 'door_lab', '博士に会う');
      await talkUntil(page, r, '[data-testid=diag-1], [data-testid=diag-skip], [data-testid^=starter-]', 30);
      for (let i = 0; i < 3 && (await has(page, '[data-testid=diag-1]')); i++) { await click(page, r, '[data-testid=diag-1]'); await page.waitForTimeout(120); }
      await click(page, r, `[data-testid=starter-${starter}]`);
      await click(page, r, '[data-testid=btn-starter-ok]');
      await click(page, r, '[data-testid=btn-starter-confirm]');
      await quiz(page, r);
      r.recruits[starter] = '相棒（診断のあと自分でえらび、加入クイズ3問）';
      await talk(page, r);
      await minigame(page, r, starter);
      await talk(page, r);
      for (const id of ['clerk', 'farmer_town', 'courier']) { await go(page, r, id, '町の異変を聞く'); await talk(page, r); }
      await go(page, r, 'door_delivery', '配送センターを直す');
      await talkUntil(page, r, '[data-testid=cause-broken]', 30);
      await click(page, r, '[data-testid=cause-broken]');
      await page.waitForTimeout(1100);
      await click(page, r, `[data-testid=approach-${starter}]`);
      await page.waitForTimeout(900);
      if (starter !== 'logi') await minigame(page, r, starter); // ロジモンは修理ではなく、そのまま箱を積んで運ぶ
      else await page.waitForSelector('[data-testid=btn-load]', { timeout: 8000 });
      for (let i = 0; i < 3 && (await has(page, '[data-testid=btn-load]')); i++) await click(page, r, '[data-testid=btn-load]');
      await page.waitForTimeout(800);
      if (await has(page, '[data-testid=route-b]')) await click(page, r, '[data-testid=route-b]');
      await page.waitForTimeout(2400);
      await click(page, r, '[data-testid=btn-delivery-done]');
      await page.waitForTimeout(500);
      expect(await talkUntil(page, r, '[data-testid=reward]')).toBe(true);
      await click(page, r, '[data-testid=btn-reward-ok]');
      r.log('プロローグ', 'クリア');
      save();
      // ---------------- stage 01 (recruit on the way: aqua, friz + the two other starters needed by the plan)
      await page.waitForTimeout(800);
      await travel(page, r, 'door_gate', 'stage01');
      await region(page, r, 'stage01', 'gl_hq', ['gl_farmer', 'gl_manager', 'gl_driver', 'gl_shop', 'gl_resident', 'gl_researcher', 'ev_spring', 'ev_channel', 'ev_warehouse', 'ev_truck', 'ev_shelf', 'ev_price'], ['aqua', 'agri', 'friz', 'logi'], starter === 'agri' ? 1000 : 0, async () => {
        // think about the problem first (board steps 1–2), then gather the friends the plan needs
        await go(page, r, 'gl_hq', 'ボードで原因を考える');
        expect(await talkUntil(page, r, '[data-testid=board5]', 40)).toBe(true);
        await board(page, r, null, { closeAfterCauses: true });
        await page.waitForTimeout(300);
        await recruit(page, r, 'cave_crystal', 'aqua', 'pipes', '水晶の洞窟：水路パズル（ミニゲーム）＋加入クイズ');
        await recruit(page, r, 'cave_ice', 'friz', 'battle_spoil', '氷の洞窟：課題解決バトル＋加入クイズ');
        if (starter !== 'logi') await recruit(page, r, 'gl_wild_logi', 'logi', 'carry', 'グリーンランド：荷物はこび（ミニゲーム）＋加入クイズ');
        if (starter !== 'agri') await recruit(page, r, 'gl_wild_agri', 'agri', 'grow', 'グリーンランド：水やり（ミニゲーム）＋加入クイズ');
        if (starter !== 'tech') await recruit(page, r, 'gl_wild_tech', 'tech', 'repair', 'グリーンランド：機械の修理（ミニゲーム）＋加入クイズ');
      });
      save();
      // ---------------- stage 02
      await travel(page, r, 'gl_exit', 'stage02');
      await region(page, r, 'stage02', 'av_hq', ['av_chief', 'av_fisher', 'av_spring'], ['aqua', 'logi', null, 'B'], 0);
      save();
      // ---------------- stage 03 (ener joins on Volt Mountain if it is not the partner)
      await travel(page, r, 'av_exit', 'stage03');
      await region(page, r, 'stage03', 'vm_hq', ['vm_mayor', 'vm_engineer', 'vm_kid'], ['ener', 'aqua', 'tech', null], 0, async () => {
        if (starter !== 'ener') await recruit(page, r, 'vm_wild_ener', 'ener', 'circuit', 'ボルトマウンテン：回路パズル（ミニゲーム）＋加入クイズ');
      });
      await expect(page.locator('[data-testid=ending]')).toBeVisible({ timeout: 15000 });
      await page.screenshot({ path: `${SHOT_DIR}/${starter}_ending.png` });
      for (let i = 0; i < 5 && (await has(page, '[data-testid=btn-ending-next]')); i++) await click(page, r, '[data-testid=btn-ending-next]');
      r.log('エンディング', '第3ステージクリア');
      // after the ending the world is still playable
      await page.keyboard.down('ArrowLeft'); await page.waitForTimeout(400); await page.keyboard.up('ArrowLeft'); r.ops++;
      await expect(page.locator('[data-testid=btn-menu]')).toBeVisible();
      expect(errors).toEqual([]);
    } finally {
      clearInterval(watch);
      save();
      await page.screenshot({ path: `${SHOT_DIR}/${starter}_last.png` }).catch(() => {});
    }
  });
}
