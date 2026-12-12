// v4.1 通常プレイ検証（2026-12-07）— 生徒用ビルド（dist/、window.__MW なし）で、4種類の相棒それぞれ
// タイトルの「はじめる」から第3ステージのエンディングまで、ふつうの操作だけで進める。
// 使う操作：クリック・タップ・矢印キー・HUDの「行き先」ボタン（歩いて移動。障害物はよける。テレポートではない）。
// 使わないもの：デバッグAPI、セーブデータの注入・読み取り、正解の読み取り、画面の強制切りかえ。
// v5：仲間は得意分野ミッション、本部は探究ミッション（仮説→調べる→予想と理由→実行）。作戦は画面に出るルールから考える
// （テストではゲームのルールモジュールで計算＝ルールを理解したプレイヤーの代わり。答えをデバッグAPIから読むことはしない）。
// 仲間は各地のミニゲーム・クイズ・課題解決バトルで加入させる。ログ：artifacts/test-logs/normal_play_<相棒>.json
// v6 final：第3ステージのエンディングのあと、ワールドゲートから第4〜7地域（相棒ごとにちがう順番）→第8地域→エンディングまで。
// 解決パズルは相棒ごとにちがう解き方（協力なし／協力あり／1つの原因に2体の協力）。
import { test, expect, type Page } from '@playwright/test';
import { mkdirSync, writeFileSync } from 'node:fs';
import { playMission, playQuest1, playQuest2, playQuest3 } from './v5';
import { playRegion } from './v6kit';
import type { Pattern } from './v6final';
import type { V6StageId } from '../../src/content/v6';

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
    if (await has(page, '[data-testid=dialogue] .choices')) {
      // the choices can appear between the two checks: when they are what we wait for, never answer them
      if (await has(page, sel)) return true;
      await click(page, r, '[data-testid=choice-0]'); await page.waitForTimeout(150); continue;
    }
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
    if (await has(page, '[data-testid=dialogue] .box, .overlay, [data-testid=encounter], [data-testid=worldmap], [data-testid=board5], [data-testid=quest5], [data-testid=mission5], [data-testid=quiz]')) break;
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
    // v5: guess the boss's next move first (the first choice; a wrong guess is fine), then the warning shows
    if (await has(page, '[data-testid^=bt-read-]')) { await click(page, r, '[data-testid^=bt-read-]'); await page.waitForTimeout(80); }
    // v5.1: the facilities of the approved plan help once (does not use a turn)
    if (await has(page, '[data-testid=bt-support-use]:not([disabled])')) { await click(page, r, '[data-testid=bt-support-use]'); r.log('設備の支援', '作戦で作った設備でボスの妨害をおさえた'); }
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
      else if (await can('work')) k = 'work'; // v5: the region objective (unknot the vines / clean the water / keep the power)
      else if (await can('special')) k = 'special';
      await click(page, r, `[data-testid=act-${id}-${k}]`);
    }
    if (!usedLink || true) await click(page, r, '[data-testid=bt-confirm]');
    await page.waitForTimeout(250);
  }
  await page.waitForTimeout(1300);
  return turns;
}

/** v5 specialty mission (recruit / first evolution). The first try of an ordering step is checked as given, so the
 *  explanation of a mistake is seen before the fix. Answers come from the rules the screen shows, not from a hook. */
async function mission(page: Page, r: Run) {
  await page.waitForSelector('[data-testid=mission5], [data-testid=quiz]', { timeout: 15000 }).catch(() => {});
  if (await has(page, '[data-testid=quiz]')) { await quiz(page, r, 0); return; }
  if (!(await has(page, '[data-testid=mission5]'))) return;
  const id = await playMission(page, { wrongFirst: true });
  await click(page, r, '[data-testid=m5-finish]');
  r.log(`ミッション ${id}`, '得意分野を使うミッション（まちがえたら説明を読んでやり直し）');
}

/** v5 HQ inquiry quest for one region; owned = the monsters this run has met (tracked by the test, not read from the save). */
async function quest(page: Page, r: Run, stage: string, owned: string[]) {
  await page.waitForSelector('[data-testid=quest5]', { timeout: 15000 });
  const play = stage === 'stage01' ? playQuest1 : stage === 'stage02' ? playQuest2 : playQuest3;
  const plan = stage === 'stage02' ? await playQuest2(page, owned, [], undefined, () => raid(page, r)) : await play(page, owned);
  r.ops += 30;
  r.log(`${stage} 探究ミッション`, `仮説→調べる→予想して実行→鍵（作戦：${plan.join('+')}）`);
  await page.screenshot({ path: `${SHOT_DIR}/${r.starter}_${stage}_quest.png` });
  await click(page, r, '[data-testid=close]');
  await page.waitForTimeout(300);
}

/** v5.1 stage 2: Sandrain attacks the lab after the water experiment (protect it for 2 turns), then back to HQ. */
async function raid(page: Page, r: Run) {
  expect(await talkUntil(page, r, '[data-testid=bt-confirm]', 40)).toBe(true);
  const t = await fight(page, r, 6);
  r.log('stage02 襲来', `${t}ターン 実験室の設備を守った（強制敗北なし）`);
  await click(page, r, '[data-testid=bt-retreat-ok]');
  await page.waitForTimeout(400);
  await talk(page, r);
  await go(page, r, 'av_hq', '本部にもどって水の道の設計へ');
  expect(await talkUntil(page, r, '[data-testid=quest5], [data-testid=dialogue] .choices', 40)).toBe(true);
  if (await has(page, '[data-testid=dialogue] .choices')) await click(page, r, '[data-testid=choice-0]');
}

async function afterClear(page: Page, r: Run, invest: number) {
  let picked = false;
  for (let i = 0; i < 120; i++) {
    if (!(await has(page, '[data-testid=after-clear]'))) return true;
    if (await has(page, '[data-testid=quiz]')) { await quiz(page, r, 0); continue; }
    if (!picked && (await has(page, `[data-testid=tut-amt-${invest}]`))) { await click(page, r, `[data-testid=tut-amt-${invest}]`); picked = true; if (invest) await click(page, r, '[data-testid^=tut-model-]'); }
    if (await has(page, '[data-testid=tut-next]')) { await click(page, r, '[data-testid=tut-next]'); await page.waitForTimeout(120); continue; }
    if (await has(page, '[data-testid=first6-next]')) { await click(page, r, '[data-testid=first6-next]'); continue; }
    if (await has(page, '[data-testid=first6-buy]')) { await click(page, r, '[data-testid=first6-dom-farm]'); await click(page, r, '[data-testid=first6-buy]'); continue; }
    if (await has(page, '[data-testid=first6-news]')) { await click(page, r, '[data-testid=first6-ref-1]'); await click(page, r, '[data-testid=first6-news]'); continue; }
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
  await mission(page, r);
  await page.locator('[data-testid=btn-joined-ok]').click({ timeout: 15000 }); r.ops++;
  await page.waitForTimeout(400);
  await talk(page, r);
  r.recruits[mon] = `${how}（${Math.round((Date.now() - t0) / 1000)}秒）`;
  r.log(`加入：${mon}`, how);
}

/** One region: first trial → retreat → hear the people → board → key → party → final → restore → after-clear. */
async function region(page: Page, r: Run, stage: string, hq: string, people: string[], invest: number, before?: () => Promise<void>) {
  await click(page, r, '[data-testid=btn-stage-go]');
  await page.waitForTimeout(1500);
  // v5.1: each region opens differently — S1 a short vine obstruction (not a battle), S2 no battle on arrival
  // (Sandrain raids the lab later), S3 a call from the hospital (no battle)
  if (stage === 'stage01') {
    expect(await talkUntil(page, r, '[data-testid=vines51]')).toBe(true);
    await click(page, r, '[data-testid^=vine-]');
    await click(page, r, '[data-testid=vines-go]');
    r.log('stage01 到着', 'グラントルのツルを1か所ほどいた（戦闘画面ではない）→ 現地調査へ');
  } else r.log(`${stage} 到着`, stage === 'stage02' ? '蛇口と水源を見に行く（初戦なし）' : '病院からの通信（初戦なし）');
  await page.waitForTimeout(400);
  await talk(page, r);
  for (const id of people) { await go(page, r, id, '話を聞く'); await talk(page, r); }
  if (before) await before();
  await go(page, r, hq, '本部で作戦を立てる');
  expect(await talkUntil(page, r, '[data-testid=quest5]', 40)).toBe(true);
  await quest(page, r, stage, Object.keys(r.recruits));
  // back at HQ: 「作戦の鍵でボスに挑む」
  await go(page, r, hq, '作戦の鍵でボスに挑む');
  expect(await talkUntil(page, r, '[data-testid=dialogue] .choices', 40)).toBe(true);
  await page.locator('[data-testid^=choice-]', { hasText: /決戦|ボスに挑む/ }).first().click(); r.ops++;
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

/** Walk to the world gate of whatever map the player is on (the exit listed in the 行き先 menu). */
async function toWorldMap(page: Page, r: Run) {
  await expect(page.locator('[data-testid=btn-nav]')).toBeVisible({ timeout: 15000 });
  await click(page, r, '[data-testid=btn-nav]');
  const exit = page.locator('[data-testid=nav-item-vm_exit], [data-testid=nav-item-av_exit], [data-testid=nav-item-gl_exit], [data-testid=nav-item-door_gate]').first();
  const id = (await exit.getAttribute('data-testid', { timeout: 5000 }))!.replace('nav-item-', '');
  await click(page, r, '[data-testid=btn-nav]'); // close the menu; go() opens it again
  await go(page, r, id, 'ワールドゲートへ');
  expect(await talkUntil(page, r, '[data-testid=worldmap]', 30)).toBe(true);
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
  test(`通常プレイ：相棒 ${starter} でタイトルから第8地域のエンディングまで（デバッグAPIなし）`, async ({ page }) => {
    test.setTimeout(3_600_000);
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
      await mission(page, r);
      r.recruits[starter] = '相棒（診断のあと自分でえらぶ）';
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
      await region(page, r, 'stage01', 'gl_hq', ['gl_farmer', 'gl_manager', 'gl_driver', 'gl_shop', 'gl_resident', 'gl_researcher', 'ev_spring', 'ev_channel', 'ev_warehouse', 'ev_truck', 'ev_shelf', 'ev_price'], starter === 'agri' ? 1000 : 0, async () => {
        // gather friends met through the interviews (each joins after its specialty mission)
        await recruit(page, r, 'cave_crystal', 'aqua', 'pipes', '水晶の洞窟：水路パズル（ミニゲーム）＋得意分野ミッション');
        await recruit(page, r, 'cave_ice', 'friz', 'battle_spoil', '氷の洞窟：課題解決バトル＋得意分野ミッション');
        if (starter !== 'logi') await recruit(page, r, 'gl_wild_logi', 'logi', 'carry', 'グリーンランド：荷物はこび（ミニゲーム）＋得意分野ミッション');
        if (starter !== 'agri') await recruit(page, r, 'gl_wild_agri', 'agri', 'grow', 'グリーンランド：水やり（ミニゲーム）＋得意分野ミッション');
        if (starter !== 'tech') await recruit(page, r, 'gl_wild_tech', 'tech', 'repair', 'グリーンランド：機械の修理（ミニゲーム）＋得意分野ミッション');
      });
      save();
      // ---------------- stage 02
      await travel(page, r, 'gl_exit', 'stage02');
      await region(page, r, 'stage02', 'av_hq', ['av_chief', 'av_fisher', 'av_spring'], 0);
      save();
      // ---------------- stage 03 (ener joins on Volt Mountain if it is not the partner)
      await travel(page, r, 'av_exit', 'stage03');
      await region(page, r, 'stage03', 'vm_hq', ['vm_mayor', 'vm_engineer', 'vm_kid'], 0, async () => {
        if (starter !== 'ener') await recruit(page, r, 'vm_wild_ener', 'ener', 'circuit', 'ボルトマウンテン：回路パズル（ミニゲーム）＋得意分野ミッション');
      });
      await expect(page.locator('[data-testid=ending]')).toBeVisible({ timeout: 15000 });
      await page.screenshot({ path: `${SHOT_DIR}/${starter}_ending.png` });
      for (let i = 0; i < 5 && (await has(page, '[data-testid=btn-ending-next]')); i++) await click(page, r, '[data-testid=btn-ending-next]');
      r.log('エンディング', '第3ステージクリア');
      // after the ending the world is still playable
      await page.keyboard.down('ArrowLeft'); await page.waitForTimeout(400); await page.keyboard.up('ArrowLeft'); r.ops++;
      await expect(page.locator('[data-testid=btn-menu]')).toBeVisible();
      save();
      // ---------------- stages 4–7 (any order: each starter takes a different order) → stage 8 → the ending
      const ORDER: Record<string, V6StageId[]> = { agri: ['stage04', 'stage05', 'stage06', 'stage07'], logi: ['stage07', 'stage06', 'stage05', 'stage04'], tech: ['stage05', 'stage07', 'stage04', 'stage06'], ener: ['stage06', 'stage04', 'stage07', 'stage05'] };
      const PATTERN: Record<string, Pattern> = { agri: 'helpers', logi: 'plain', tech: 'two-on-one', ener: 'helpers' };
      let owned = Object.keys(r.recruits);
      for (const id of [...ORDER[starter], 'stage08' as V6StageId]) {
        const t0 = Date.now();
        await toWorldMap(page, r);
        const before = new Set(owned);
        owned = await playRegion(page, id, `normal_${starter}/${id}`, { fromMap: true, owned, pattern: PATTERN[starter], shots: id === 'stage08' || id === ORDER[starter][0] });
        for (const m of owned) if (!before.has(m)) r.recruits[m] = `${id}：得意分野のクイズでなかまに`;
        r.ops += 120;
        r.log(`${id} クリア`, `到着→初戦（ギミック観察）→調査→推理ボード→なかま→地域の仕事→解決パズル（${PATTERN[starter]}）→ボス戦→復興→ミラモンの話→応援（${Math.round((Date.now() - t0) / 1000)}秒）`);
        if (id !== 'stage08') { await page.waitForTimeout(600); await talk(page, r); }
      }
      await expect(page.getByTestId('ending6')).toBeVisible({ timeout: 15000 });
      await page.screenshot({ path: `${SHOT_DIR}/${starter}_ending8.png` });
      r.log('エンディング', '第8地域クリア（全地域）');
      expect(errors).toEqual([]);
    } finally {
      clearInterval(watch);
      save();
      await page.screenshot({ path: `${SHOT_DIR}/${starter}_last.png` }).catch(() => {});
    }
  });
}
