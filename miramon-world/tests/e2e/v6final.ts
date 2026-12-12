// v6 final E2E helpers: the shared 3-column board and the multi-Miramon puzzle, played by tapping only (no state injection).
// The links a player draws are the ones the records support; the plan is worked out from the game's own rule module.
import type { Page } from '@playwright/test';
import { EARLY } from '../../src/content/v6/early';
import { isEarly as isEarlyStage } from '../../src/core/v6/early';
import { STAGES6, type V6StageId } from '../../src/content/v6';
import { multiPlans, type Helpers } from '../../src/core/v6/multi';
import type { BoardDef } from '../../src/core/v6/board3';
import { MODEL, type StageKey } from '../../src/core/v6/sim';

const tap = async (page: Page, id: string) => { await page.click(`[data-testid=${id}]`); await page.waitForTimeout(40); };
const has = async (page: Page, sel: string) => (await page.locator(sel).count()) > 0;

export const boardOf = (stage: string): BoardDef => (isEarlyStage(stage) ? EARLY[stage].board : STAGES6[stage as V6StageId].board);
export const keyOfStage = (stage: string): StageKey => (isEarlyStage(stage) ? EARLY[stage].key : STAGES6[stage as V6StageId].key);

/** Draw the links the records support (skipping cards that are not open), then save the board. */
export async function playBoard3(page: Page, stage: string, shot?: (n: string) => Promise<void>) {
  await page.waitForSelector('[data-testid=board3]');
  if (await has(page, '[data-testid=mira-nav-ok]')) await tap(page, 'mira-nav-ok');
  for (const r of boardOf(stage).truth) {
    if (!(await has(page, `[data-testid=b3-card-${r.from}]`)) || !(await has(page, `[data-testid=b3-card-${r.to}]`))) continue;
    if (await has(page, `[data-testid=b3-edge-${r.from}-${r.to}]`)) continue;
    await tap(page, `b3-card-${r.from}`); await tap(page, `b3-card-${r.to}`);
  }
  await shot?.('board3');
  await tap(page, 'b3-done');
}

export type Pattern = 'plain' | 'helpers' | 'two-on-one';
/** A successful plan of the wanted pattern with the Miramon the player owns (helpers, two helpers on one cause, or none). */
export function pickPlan(stage: string, owned: string[], pattern: Pattern = 'helpers'): { placed: Record<string, string>; helpers: Helpers } {
  const ok = multiPlans(keyOfStage(stage), { owned }, { links: false }).filter((p) => p.success);
  const n = (h: Helpers) => Object.values(h).flat().length;
  const want = ok.find((p) => (pattern === 'plain' ? n(p.helpers) === 0 : pattern === 'two-on-one' ? Object.values(p.helpers).some((l) => l.length === 2) : n(p.helpers) > 0));
  const p = want ?? ok[0];
  if (!p) throw new Error(`no plan for ${stage} with ${owned.join(',')}`);
  return p;
}

/** Place the plan (main slots, then helpers), predict, run, choose the reason and decide. Returns the plan. */
export async function playPuzzle6(page: Page, stage: string, owned: string[], pattern: Pattern = 'helpers', shot?: (n: string) => Promise<void>, otherDay = false) {
  await page.waitForSelector('[data-testid=puzzle6]');
  if (await has(page, '[data-testid=mira-nav-ok]')) await tap(page, 'mira-nav-ok');
  const plan = pickPlan(stage, owned, pattern);
  const k = keyOfStage(stage);
  for (const [slot, opt] of Object.entries(plan.placed)) {
    const o = MODEL[k].slots.find((s) => s.id === slot)!.options.find((x) => x.id === opt)!;
    const piece = o.monster === 'resident' ? o.id : o.monster;
    await tap(page, `p6-piece-${piece}`); await tap(page, `p6-slot-${slot}`);
  }
  for (const [slot, list] of Object.entries(plan.helpers)) for (let j = 0; j < list.length; j++) { await tap(page, `p6-piece-${list[j]}`); await tap(page, `p6-help-${slot}-${j}`); }
  await tap(page, 'p6-pred-yes'); await tap(page, 'p6-run');
  await page.waitForSelector('[data-testid=p6-result][data-success="1"]', { timeout: 8000 });
  if (otherDay) await tap(page, 'p6-variant');
  await shot?.('puzzle6');
  await page.locator('[data-testid^=p6-reason-]').first().click();
  await tap(page, 'p6-approve');
  await page.waitForTimeout(300);
  return plan;
}
