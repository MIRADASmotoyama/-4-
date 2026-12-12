// v6 E2E: play a region of stages 4–8 through the UI only (clicks), with a screenshot per step.
import { expect, type Page } from '@playwright/test';
import { save, type W } from './v5save';
import { STAGES6, type V6StageId } from '../../src/content/v6';
import { MODEL } from '../../src/core/v6/sim';
import { reachablePlans } from '../../src/core/v6/puzzle';
import { V6_TEAMS } from '../../src/core/v6/bosses6';
import { BOXES, CARDS, GROUPS, ITEMS, danger } from '../../src/ui/v6/plays/data6';
import { playPuzzle6, type Pattern } from './v6final';

/** A save where stages 1–3 are cleared (4–7 open on load); `cleared6` = v6 regions already cleared. */
export function save6(ids: string[], cleared6: string[] = [], extra: Record<string, unknown> = {}) {
  const s = save({ ids, stage: 'stage03', cleared: ['stage01', 'stage02', 'stage03'], flags: { 'trial.ending': true } }) as Record<string, any>;
  for (const c of cleared6) s.stages[c] = 'cleared';
  return { ...s, ...extra };
}

export const shot = (page: Page, dir: string, name: string) => page.screenshot({ path: `artifacts/screenshots/v6/${dir}/${name}.png` });

async function clickAll(page: Page, sel: string, times: number) { for (let i = 0; i < times; i++) await page.click(sel); }

/** Visible buttons / links smaller than 44×44 CSS px (in screen pixels of the scaled stage). */
export async function smallTargets(page: Page) {
  return page.evaluate(() => {
    const out: string[] = [];
    for (const el of Array.from(document.querySelectorAll('button, [role=button], a[href], input, select'))) {
      const r = (el as HTMLElement).getBoundingClientRect();
      if (!r.width || !r.height || (el as HTMLButtonElement).disabled) continue;
      const cs = getComputedStyle(el as HTMLElement);
      if (cs.visibility === 'hidden' || cs.display === 'none') continue;
      if (r.width < 44 || r.height < 44) out.push(`${(el as HTMLElement).dataset.testid ?? el.tagName.toLowerCase()} ${Math.round(r.width)}x${Math.round(r.height)}`);
    }
    return out;
  });
}

/** opts.owned: the Miramon the player has (the student build has no __MW: the test tracks them; returned with this region's recruits).
 *  opts.fromMap: the world map is already open (normal play). opts.pattern: solve the puzzle with that pattern (helpers etc.). */
export async function playRegion(page: Page, id: V6StageId, dir = id, opts: { shots?: boolean; plan?: number; small?: Record<string, string[]>; owned?: string[]; fromMap?: boolean; pattern?: Pattern } = {}) {
  const st = STAGES6[id];
  const S = async (n: string) => {
    if (opts.shots !== false) await shot(page, dir, n);
    if (opts.small) opts.small[`${dir}/${n}`] = await smallTargets(page); // every checked screen is listed (an empty list = none under 44px)
  };
  // world map → region
  if (!opts.fromMap) await page.evaluate(() => (window as unknown as W).__MW.openScreen('worldmap', {}));
  await page.click(`[data-testid=wm-${id}]`);
  await page.click('[data-testid=btn-wm-go]');
  await expect(page.getByTestId('quest6')).toBeVisible();
  // arrival → first encounter (cannot be answered yet) → retreat
  await S('01_arrive');
  await clickAll(page, '[data-testid=s6-intro-next]', st.intro.length);
  await S('02_boss_appears');
  await page.click('[data-testid=s6-fight]');
  await expect(page.getByTestId('battle')).toBeVisible();
  for (let t = 0; t < 3; t++) {
    if (await page.getByTestId('bt-retreat-ok').isVisible()) break;
    await page.click('[data-testid=bt-hint]'); await page.click('[data-testid=bt-auto]'); await page.click('[data-testid=bt-confirm]');
    await page.waitForTimeout(150);
  }
  await S('03_first_encounter');
  await page.click((await page.getByTestId('bt-retreat-ok').isVisible()) ? '[data-testid=bt-retreat-ok]' : '[data-testid=btn-retreat]');
  await expect(page.getByTestId('s6-field')).toBeVisible();
  // field investigation
  for (const sp of st.spots) await page.click(`[data-testid=s6-spot-${sp.id}]`);
  await S('04_field');
  await page.click('[data-testid=s6-field-next]');
  // board: one decoy link first (contradicted), removed, then the records
  const decoy = st.board.contra[0];
  await page.click(`[data-testid=b3-card-${decoy.from}]`); await page.click(`[data-testid=b3-card-${decoy.to}]`);
  await expect(page.getByTestId(`b3-edge-${decoy.from}-${decoy.to}`)).toHaveAttribute('data-status', 'contradicted');
  await page.click(`[data-testid=b3-card-${decoy.from}]`); await page.click(`[data-testid=b3-del-${decoy.from}-${decoy.to}]`);
  await page.click(`[data-testid=b3-card-${decoy.from}]`); // deselect
  for (const r of st.board.truth) { await page.click(`[data-testid=b3-card-${r.from}]`); await page.click(`[data-testid=b3-card-${r.to}]`); }
  await page.click('[data-testid=b3-hint-btn]');
  await S('05_board');
  await page.click('[data-testid=b3-done]');
  // recruits
  for (const r of st.recruits) {
    await page.click(`[data-testid=s6-rc-${r.monster}]`);
    if (await page.getByTestId(`s6-ans-${r.answer}`).isVisible()) await page.click(`[data-testid=s6-ans-${r.answer}]`);
  }
  await S('06_recruit');
  await page.click('[data-testid=s6-recruit-next]');
  // region play
  await solvePlay(page, id);
  await S('07_play');
  await page.click('[data-testid=play-done]');
  // puzzle: a plan the player can make, prediction, run, other day, reason, decide
  const owned = opts.owned ? [...new Set([...opts.owned, ...st.recruits.map((r) => r.monster)])] : Object.keys(await page.evaluate(() => (window as unknown as W).__MW.store.get().save.monsters));
  if (opts.pattern) {
    await playPuzzle6(page, id, owned, opts.pattern, (n) => S(`08_${n}`), true);
  } else {
    const plans = reachablePlans(st.key, owned);
    const plan = plans[(opts.plan ?? 0) % plans.length];
    for (const [i, o] of plan.entries()) {
      const slot = MODEL[st.key].slots[i].id;
      await page.click(`[data-testid=p6-piece-${o.monster === 'resident' ? o.id : o.monster}]`);
      await page.click(`[data-testid=p6-slot-${slot}]`);
    }
    await page.click('[data-testid=p6-pred-yes]');
    await page.click('[data-testid=p6-run]');
    await expect(page.getByTestId('p6-result')).toHaveAttribute('data-success', '1');
    await page.click('[data-testid=p6-variant]');
    await page.click(`[data-testid=p6-reason-${st.board.nodes.find((n) => n.column === 'fact')!.id}]`);
    await S('08_puzzle');
    await page.click('[data-testid=p6-approve]');
  }
  // battle briefing → party → final battle (objective → guard breaks → finish)
  await expect(page.getByTestId('s6-brief')).toBeVisible();
  await S('09_brief');
  await page.click('[data-testid=s6-brief-go]');
  const team = V6_TEAMS[id].find((t) => t.every((m) => owned.includes(m) || st.recruits.some((r) => r.monster === m))) ?? [];
  for (let k = 0; k < 4 && (await page.locator('.party-card.sel').count()); k++) await page.locator('.party-card.sel').first().click();
  for (const m of team) await page.click(`[data-testid=pmon-${m}]`);
  await page.click('[data-testid=btn-party-go]');
  await expect(page.getByTestId('battle')).toBeVisible();
  await page.waitForTimeout(1300);
  await S('10_battle');
  if (await page.getByTestId('bt-support-use').isVisible()) await page.click('[data-testid=bt-support-use]');
  for (let t = 0; t < 30; t++) {
    if (await page.getByTestId('bt-finish').isVisible()) { await S('11_guard_broken'); await page.click('[data-testid=bt-finish]'); break; }
    if (await page.getByTestId('bt-win-ok').isVisible()) break;
    if (await page.getByTestId('bt-retry').isVisible()) { await page.click('[data-testid=bt-retry]'); continue; }
    await page.click('[data-testid=bt-hint]'); await page.click('[data-testid=bt-auto]'); await page.click('[data-testid=bt-confirm]');
    await page.waitForTimeout(120);
  }
  await expect(page.getByTestId('bt-win-ok')).toBeVisible();
  await S('12_win');
  await page.click('[data-testid=bt-win-ok]');
  // recovery → the Miramon's story → support → clear
  await expect(page.getByTestId('s6-recovery')).toBeVisible();
  await S('13_recovery');
  await page.click('[data-testid=s6-rec-next]');
  await clickAll(page, '[data-testid=s6-story-next]', st.story.lines.length);
  await page.click('[data-testid=s6-liked-tech]'); await page.click('[data-testid=s6-why-0]'); await page.click(`[data-testid=s6-dom-${st.domains[0]}]`);
  await S('14_story');
  await page.click('[data-testid=s6-story-save]');
  if (await page.getByTestId('s6-buy').isEnabled()) await page.click('[data-testid=s6-buy]');
  await S('15_support');
  await page.click('[data-testid=s6-finish]');
  return owned;
}

export async function solvePlay(page: Page, id: V6StageId) {
  if (id === 'stage04') {
    for (let k = 0; k < 20; k++) {
      const el = page.locator('[data-testid^=pl4-item-]');
      if (!(await el.count())) break;
      const iid = (await el.getAttribute('data-testid'))!.replace('pl4-item-', '');
      await page.click(`[data-testid=pl4-bin-${ITEMS.find((x) => x.id === iid)!.bin}]`);
    }
  } else if (id === 'stage05') {
    await page.click('[data-testid=pl5-ship]'); // skipping the check is refused
    for (const b of BOXES) {
      for (const p of ['box', 'inside', 'label']) await page.click(`[data-testid=pl5-look-${p}]`);
      await page.click(`[data-testid=${b.bad ? 'pl5-fix' : 'pl5-ship'}]`);
    }
  } else if (id === 'stage06') {
    await page.click('[data-testid=pl6-card-b]'); await page.click('[data-testid=pl6-lane-online]'); // the doctor's method is kept
    for (const c of CARDS) { await page.click(`[data-testid=pl6-card-${c.id}]`); await page.click(`[data-testid=pl6-lane-${c.method}]`); }
  } else if (id === 'stage07') {
    for (const g of GROUPS) await page.click(`[data-testid=pl7-route-${g.routes[0].id}]`);
    await page.click('[data-testid=pl7-check]');
    await page.click('[data-testid=pl7-layer]');
    for (const g of GROUPS) { const r = g.routes.find((x) => { const d = danger(x.path); return !d.flood && !d.slide; })!; await page.click(`[data-testid=pl7-route-${r.id}]`); }
    await page.click('[data-testid=pl7-check]');
  } else {
    for (const t of ['fridge', 'purify', 'solar']) await page.click(`[data-testid=pl8-t-${t}]`);
    await page.click('[data-testid=pl8-a-0]');
  }
}
