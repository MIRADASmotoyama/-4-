import type { Page } from '@playwright/test';
import { playMission } from './v5';
import { caseOf, casesFor } from '../../src/core/v5/research51data';

export const SHOTS = 'artifacts/screenshots';

export async function fresh(page: Page) {
  await page.goto('/');
  await page.evaluate(() => localStorage.clear());
  await page.reload();
  await page.waitForSelector('[data-testid=title]');
}

/** Click through all dialogue lines (completes typewriter first). */
export async function advance(page: Page, max = 40) {
  for (let i = 0; i < max; i++) {
    const box = page.locator('[data-testid=dialogue] .box');
    if (!(await box.count())) return;
    if (await page.locator('[data-testid=dialogue] .choices').count()) return; // waiting for the player's choice
    await box.click().catch(() => {});
    await page.waitForTimeout(60);
    if (await box.count()) await box.click().catch(() => {});
    await page.waitForTimeout(60);
  }
}

export async function interact(page: Page, id: string) {
  const ok = await page.evaluate((i) => (window as unknown as { __MW: { interact: (x: string) => boolean } }).__MW.interact(i), id);
  if (!ok) throw new Error(`interactable not found: ${id}`);
  await page.waitForTimeout(350);
  await advance(page);
  await page.waitForTimeout(150);
}

export async function clickN(page: Page, sel: string, n: number) {
  for (let i = 0; i < n; i++) {
    await page.click(sel);
    await page.waitForTimeout(40);
  }
}

export async function state(page: Page) {
  return page.evaluate(() => (window as unknown as { __MW: { store: { get: () => { save: unknown; ui: unknown } } } }).__MW.store.get());
}

/** Solve each starter's ability mini-game. */
export async function solveAbility(page: Page, starter: string) {
  if (starter === 'ener') {
    await clickN(page, '[data-testid=tile-1-0]', 3);
    await clickN(page, '[data-testid=tile-1-1]', 2);
    await clickN(page, '[data-testid=tile-2-1]', 3);
  } else if (starter === 'tech') {
    await page.click('[data-testid=btn-scan]');
    await clickN(page, '[data-testid=part-g1]', 3);
    await clickN(page, '[data-testid=part-b1]', 3);
    await clickN(page, '[data-testid=part-c1]', 1);
    await page.click('[data-testid=btn-start-machine]');
  } else if (starter === 'logi') {
    for (const [p, pl] of [['veg', 'shop'], ['book', 'school'], ['tool', 'lab']]) {
      await page.click(`[data-testid=parcel-${p}]`);
      await page.click(`[data-testid=place-${pl}]`);
    }
  } else if (starter === 'agri') {
    await page.waitForSelector('[data-testid=btn-water]');
    for (let i = 0; i < 120; i++) {
      const done = await page.locator('.result-banner').count();
      if (done) break;
      const cloud = page.locator('[data-testid=cloud]');
      if (await cloud.count()) await cloud.click();
      const water = await page.evaluate(() => document.querySelector('.meter .bar > div') instanceof HTMLElement ? parseFloat((document.querySelector('.meter .bar > div') as HTMLElement).style.width) : 0);
      if (water < 55) await page.click('[data-testid=btn-water]', { timeout: 2000 }).catch(() => {});
      await page.waitForTimeout(250);
    }
  }
  await page.waitForTimeout(2300);
  // the clear banner (with its one-line note) closes by itself; wait until the next screen is up
  await page.locator('.result-banner').first().waitFor({ state: 'detached', timeout: 6000 }).catch(() => {});
}

export async function newGameToTown(page: Page, name = 'テスト', starter = 'ener') {
  await page.click('[data-testid=btn-start]');
  await page.fill('[data-testid=name-input]', name);
  await page.click('[data-testid=btn-avatar-ok]');
  await page.waitForTimeout(500);
  await advance(page);
  await page.click('[data-testid=btn-letter-close]');
  await advance(page);
  await page.waitForTimeout(1500);
  await interact(page, 'door_lab');
  await pickStarter(page, starter);
  await advance(page);
  await page.waitForTimeout(300);
  await solveAbility(page, starter);
  await advance(page);
  await page.waitForTimeout(600);
}

/** Problem board phase 1: tap each info card, then its bin (default bin: たしかな事実). */
export async function solveBoardPhase1(page: Page, special: Record<string, string>) {
  await page.click('[data-testid=info-i_price]').catch(() => {});
  await page.click('[data-testid=bin-sure]').catch(() => {});
  const ids = await page.$$eval('[data-testid^=info-]', (els) => els.map((e) => e.getAttribute('data-testid')!.slice(5)));
  for (const id of ids) {
    await page.click(`[data-testid=info-${id}]`);
    await page.click(`[data-testid=bin-${special[id] ?? 'sure'}]`);
  }
}

/** Tap-to-connect two cards on the React Flow board (works the same with touch). */
export async function linkCards(page: Page, a: string, b: string, aKind: 'fnode' | 'fsol' = 'fnode') {
  await page.click(`[data-testid=${aKind}-${a}] .bn-head`);
  await page.click(`[data-testid=fnode-${b}] .bn-head`);
  await page.waitForTimeout(60);
}

/** Answer every question of an open QuizRunner correctly (uses the __MW.quizAnswer test hook). */
export async function answerQuiz(page: Page, max = 6, waitMs = 12000) {
  // the quiz opens after join animations / crisis battles: wait for it before answering
  await page.waitForSelector('[data-testid=quiz], [data-testid=mission5]', { timeout: waitMs }).catch(() => {});
  // v5: recruit / first evolution is a specialty mission instead of a quiz
  if (await page.locator('[data-testid=mission5]').count()) {
    await playMission(page);
    await page.click('[data-testid=m5-finish]');
    await page.waitForTimeout(300);
    return 3;
  }
  for (let i = 0; i < max; i++) {
    if (!(await page.locator('[data-testid=quiz]').count())) return i;
    const a = await page.evaluate(() => (window as unknown as { __MW: { quizAnswer: number } }).__MW.quizAnswer);
    await page.click(`[data-testid=quiz-opt-${a}]`);
    await page.click('[data-testid=quiz-next]');
    await page.waitForTimeout(150);
  }
  return max;
}

/** 12/07 starter flow: diagnosis (skipped here) → free choice → confirm → 3-question join quiz. */
export async function pickStarter(page: Page, starter: string) {
  await page.locator('[data-testid=diag-skip]').click({ timeout: 5000 }).catch(() => {});
  await page.click(`[data-testid=starter-${starter}]`);
  await page.click('[data-testid=btn-starter-ok]');
  await page.click('[data-testid=btn-starter-confirm]');
  await page.waitForTimeout(300);
  await answerQuiz(page);
  await page.waitForTimeout(300);
}

/** Click through dialogue until a selector appears. */
export async function advanceUntil(page: Page, sel: string, max = 60) {
  for (let i = 0; i < max; i++) {
    if (await page.locator(sel).count()) return true;
    const box = page.locator('[data-testid=dialogue] .box');
    if (await box.count()) await box.click().catch(() => {});
    await page.waitForTimeout(200);
  }
  return !!(await page.locator(sel).count());
}

/** v5: before the telegraph shows, the player guesses the boss's next move (any guess reveals it). */
export async function readBoss(page: Page) {
  const r = page.locator('[data-testid^=bt-read-]');
  if (await r.count()) { await r.first().click(); await page.waitForTimeout(60); }
}

/** Fight a boss battle with the "recommended" actions until it ends (win / retreat). */
export async function fightBattle(page: Page, maxTurns = 40) {
  await page.waitForSelector('[data-testid=bt-confirm]');
  for (let t = 0; t < maxTurns; t++) {
    if (await page.locator('.bt-result').count()) break;
    await readBoss(page);
    await page.click('[data-testid=bt-hint]');
    await page.click('[data-testid=bt-auto]');
    await page.click('[data-testid=bt-confirm]');
    await page.waitForTimeout(150);
  }
  await page.waitForTimeout(1300);
}

/** Walk through the after-clear steps (summary → news → reason quiz → professor → companies → [seed + tutorial] → invest → [dream]). */
export async function finishAfterClear(page: Page, invest = 0, stopAt?: string) {
  let picked = false;
  for (let i = 0; i < 100; i++) {
    if (!(await page.locator('[data-testid=after-clear]').count())) return true;
    if (stopAt && (await page.locator(stopAt).count())) return true;
    if (await page.locator('[data-testid=quiz]').count()) { await answerQuiz(page, 6, 0); continue; }
    if (await page.locator('[data-testid=prelearn]').count()) { await stepPrelearn(page); continue; }
    if (!picked && (await page.locator(`[data-testid=tut-amt-${invest}]`).count())) { await page.click(`[data-testid=tut-amt-${invest}]`); picked = true; if (invest) await page.locator('[data-testid^=tut-model-]').first().click(); }
    if (await page.locator('[data-testid=tut-next]').count()) { await page.click('[data-testid=tut-next]'); await page.waitForTimeout(120); continue; }
    if (await stepFirst6(page)) continue;
    if (await page.locator('[data-testid=ac-next]').count()) { await page.click('[data-testid=ac-next]'); await page.waitForTimeout(200); continue; }
    await page.waitForTimeout(200);
  }
  return false;
}

/** v6: the required first investment with Dr. Mira (pick a business → buy → reflection → news → next). */
export async function stepFirst6(page: Page) {
  const has = async (q: string) => (await page.locator(q).count()) > 0;
  if (await has('[data-testid=first6-next]')) { await page.click('[data-testid=first6-next]'); await page.waitForTimeout(150); return true; }
  if (await has('[data-testid=first6-buy]')) { await page.click('[data-testid=first6-dom-farm]'); await page.click('[data-testid=first6-buy]'); await page.waitForTimeout(150); return true; }
  if (await has('[data-testid=first6-news]')) { await page.click('[data-testid=first6-ref-1]'); await page.click('[data-testid=first6-news]'); await page.waitForTimeout(150); return true; }
  return false;
}

/** One click of the 事前学習 (practice time-travel): split evenly when choosing, otherwise go on / finish. */
export async function stepPrelearn(page: Page) {
  if (await page.locator('[data-testid=pl-split]').count()) { await page.click('[data-testid=pl-split]'); await page.click('[data-testid=pl-go]'); }
  else if (await page.locator('[data-testid=pl-done]').count()) await page.click('[data-testid=pl-done]');
  else if (await page.locator('[data-testid=pl-next]').count()) await page.click('[data-testid=pl-next]');
  await page.waitForTimeout(120);
}

/** 5-step board from step 1: problem (answer 1) → connect every cause → assign (null = なし) → impact → verify. */
export async function playBoard5(page: Page, plan: (string | null)[]) {
  await page.waitForSelector('[data-testid=board5]');
  if (await page.locator('[data-testid=b5-p-1]').count()) {
    await page.click('[data-testid=b5-p-1]');
    await page.click('[data-testid=b5-next]');
    const n = await page.locator('[data-testid^=b5-cause-]').count();
    for (let i = 0; i < n; i++) {
      await page.click(`[data-testid=b5-cause-${i}]`); await page.click(`[data-testid=b5-effect-${i}]`);
      await pickEvidence(page);
    }
    for (const k of [0, 1]) { if (await page.locator('[data-testid=b5-next]').isEnabled()) break; await page.click(`[data-testid=b5-hypo-${k}]`); }
    await page.click('[data-testid=b5-next]');
  }
  for (const id of plan) {
    await page.click(id ? `[data-testid=b5-opt-${id}]` : '[data-testid=b5-opt-none]');
    await page.click('[data-testid=b5-next]');
  }
  for (const w of ['residents', 'farmers', 'industry']) await page.click(`[data-testid=b5-pred-${w}-ok]`);
  await page.click('[data-testid=b5-next]');
  await page.click('[data-testid=b5-verify]');
}

/** v4.1 board: choose the evidence card that supports the link just made (tries the cards; a wrong one shows a hint). */
export async function pickEvidence(page: Page) {
  for (let t = 0; t < 8 && (await page.locator('[data-testid=b5-evidence]').count()); t++) {
    const ids = await page.locator('[data-testid^=b5-ev-]:not([disabled])').evaluateAll((els) => els.map((e) => e.getAttribute('data-testid')!));
    for (const id of ids) { await page.click(`[data-testid=${id}]`); if (!(await page.locator('[data-testid=b5-evidence]').count()) || !(await page.locator('.b5-evcard.ng').count())) break; }
  }
}

/** v5.1 Mira-Link check: two conditions, each predicted then run with/without; read what was learned, register. */
export async function playLinkExperiment(page: Page, pred: 'up' | 'same' | 'down' = 'up') {
  await page.waitForSelector('[data-testid=link5-exp]');
  const conds = await page.locator('[data-testid^=link5-cond-]').evaluateAll((els) => els.map((e) => e.getAttribute('data-testid')!));
  for (const c of conds.slice(0, 2)) {
    await page.click(`[data-testid=${c}]`);
    if (await page.locator('[data-testid=link5-run]').count()) { await page.click(`[data-testid=link5-pred-${pred}]`); await page.click('[data-testid=link5-run]'); }
  }
  await page.click('[data-testid=link5-learn]');
  await page.click('[data-testid=link5-done]');
  await page.waitForTimeout(200);
}

/** v5 investment research (needed before buying): read 3 news, mark a key card, choose, give a reason, predict, save. */
export async function doResearch(page: Page, choice = 'farm') {
  await page.click('[data-testid=inv-research-open]');
  await page.waitForSelector('[data-testid=research5]');
  if (await page.locator('[data-testid=r51]').count()) { await doResearch51(page, choice); await page.click('[data-testid=r5-to-invest]'); await page.waitForTimeout(200); return; }
  await page.click(`[data-testid=r5-choice-${choice}]`);
  const picks = await page.locator('[data-testid^=r5-pick-]').evaluateAll((els) => els.map((e) => e.getAttribute('data-testid')!));
  const seen = new Set<string>();
  for (const id of picks) {
    const news = id.slice('r5-pick-'.length).split('-')[0];
    if (seen.has(news)) continue;
    seen.add(news);
    await page.click(`[data-testid=${id}]`);
    if (seen.size === 1) await page.click(`[data-testid=r5-key-${news}]`);
    if (seen.size >= 3) break;
  }
  await page.click('[data-testid=r5-reason-news]');
  if (await page.locator('[data-testid=r5-pred-up]').count()) await page.click('[data-testid=r5-pred-up]');
  await page.click('[data-testid=r5-save]');
  await page.click('[data-testid=r5-to-invest]');
  await page.waitForTimeout(200);
}

/** v5.1 case study: sort the cards, connect sales and cost, name an unknown, a range, a part, a reason, record. */
export async function doResearch51(page: Page, choice = 'farm', amount: 'none' | 'part' | 'more' = 'part') {
  const round = (await page.getAttribute('[data-testid=research5]', 'data-round'))!;
  const c = caseOf(round, choice) ?? casesFor(round)[0];
  await page.click(`[data-testid=r51-case-${c.model}]`);
  for (const x of c.cards) await page.click(`[data-testid=r51-tag-${x.id}-${x.type}]`);
  await page.click(`[data-testid=r51-sales-${c.cards.find((x) => x.side === 'sales')!.id}]`);
  await page.click(`[data-testid=r51-cost-${c.cards.find((x) => x.side === 'cost')!.id}]`);
  await page.click(`[data-testid=r51-unk-${c.unknowns.find((u) => u.key)!.id}]`);
  for (let i = 0; i < 2; i++) await page.click('[data-testid=r51-lo-minus]');
  for (let i = 0; i < 3; i++) await page.click('[data-testid=r51-hi-plus]');
  await page.click(`[data-testid=r51-amt-${amount}]`);
  await page.click('[data-testid=r51-reason-cost]');
  await page.click('[data-testid=r51-save]');
  await page.waitForSelector('[data-testid=r51-quality]');
  return c;
}

/** v5.1 arrival (after 出発！): stage01 = Grantor's vines (an event, not a battle); stage02/03 = no battle (dialogue only). */
export async function arriveRegion(page: Page, stage: string, shot?: () => Promise<unknown>) {
  if (stage === 'stage01') {
    if (!(await advanceUntil(page, '[data-testid=vines51]'))) throw new Error('vine event did not open');
    await shot?.();
    await page.locator('[data-testid^=vine-]').first().click();
    await page.click('[data-testid=vines-go]');
    await page.waitForTimeout(500);
  } else {
    await page.waitForTimeout(300);
    await shot?.();
  }
  await advance(page);
  if (await page.locator('[data-testid=battle]').count()) throw new Error(`${stage}: a battle opened on arrival`);
}

/** v5.1 stage 2: Sandrain raids the lab after the water experiment (protect it for 2 turns) → back to HQ → quest again. */
export async function raidS2(page: Page, hq = 'av_hq') {
  if (!(await advanceUntil(page, '[data-testid=bt-confirm]', 60))) throw new Error('raid battle did not open');
  await fightBattle(page, 8);
  await page.click('[data-testid=bt-retreat-ok]');
  await page.waitForTimeout(400);
  await advance(page);
  await interact(page, hq);
  await advanceUntil(page, '[data-testid=quest5], [data-testid=dialogue] .choices', 40);
  if (await page.locator('[data-testid=dialogue] .choices').count()) await page.click('[data-testid=choice-0]');
}

/** HQ menu: the final-battle choice (its label names the region's battle: 決戦 / 作戦の鍵でボスに挑む). */
export async function chooseBoss(page: Page) {
  await advanceUntil(page, '[data-testid=dialogue] .choices');
  await page.locator('[data-testid^=choice-]', { hasText: /決戦|ボスに挑む/ }).first().click();
}
