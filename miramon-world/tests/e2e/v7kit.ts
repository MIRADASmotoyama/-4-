// v7 E2E: play the training games through clicks only (the plans come from the test-side solver / the pack's example
// plans, which the game itself never shows).
import { expect, type Page } from '@playwright/test';
import { bondPack } from './v7data';
import type { AllocateCase, BuildCase, RouteCase, ShortGame, SortCase } from '../../src/core/v7/engine7';
import type { SigCase } from '../../src/core/v7/sig7';
import { solve } from '../shared/solve7';

const T = (id: string) => `[data-testid="${id}"]`;
async function clickN(page: Page, sel: string, n: number) { for (let i = 0; i < n; i++) await page.click(sel); }

/** play one short-game case on the open board; returns after 「ためす」 */
export async function playShort(page: Page, g: ShortGame, ci: number) {
  const c = g.cases[ci];
  const sol = solve(g.type, c)!;
  switch (g.type) {
    case 'sort': case 'schedule': {
      const bins = g.type === 'sort' ? (c as SortCase).groups : (c as unknown as { bins: { label: string }[] }).bins.map((b) => b.label);
      for (let i = 0; i < sol.length; i++) { await page.click(T(`b7-item-${i}`)); await page.click(T(`b7-bin-${bins.indexOf(sol[i] as string)}`)); }
      break;
    }
    case 'order': case 'evidence': case 'build':
      for (const i of sol as number[]) await page.click(T(`b7-item-${i}`));
      break;
    case 'allocate':
      for (let i = 0; i < (c as AllocateCase).rows.length; i++) await clickN(page, T(`b7-plus-${i}`), (sol as number[])[i]);
      break;
    case 'route':
      for (const n of (sol as string[]).slice(1)) await page.click(T(`b7-node-${(c as RouteCase).nodes.indexOf(n)}`));
      break;
  }
  await page.click(T('s7-run'));
}

/** a wrong but complete plan on a short game (the result must say 「おしい」, never punish) */
export async function playShortWrong(page: Page, g: ShortGame, ci: number) {
  const c = g.cases[ci];
  if (g.type === 'evidence') {
    const items = (c as unknown as { items: { correct: boolean }[] }).items;
    for (let i = 0; i < items.length; i++) if (!items[i].correct) await page.click(T(`b7-item-${i}`));
  } else if (g.type === 'build') {
    const k = c as BuildCase;
    await page.click(T(`b7-item-${k.items.findIndex((x) => x.cost <= k.budget)}`));
  } else return false;
  await page.click(T('s7-run'));
  return true;
}

/** play a signature case with its plan (the pack's example or another valid plan) */
export async function playSig(page: Page, c: SigCase, plan: any) {
  switch (c.monster) {
    case 'tech':
      for (const p of plan.probes) await page.click(T(`g7-probe-${p}`));
      await page.click(T(`g7-req-${['センサー点検', '冷却設備点検', 'このまま様子を見る'].indexOf(plan.request)}`));
      break;
    case 'agri':
      for (const day of plan.days as number[][]) { for (let i = 0; i < 3; i++) await clickN(page, T(`g7-water-${i}-plus`), day[i]); await page.click(T('g7-day-go')); }
      break;
    case 'ener':
      if (plan.shift) await page.check(T('g7-shift'));
      for (const a of plan.actions) { await clickN(page, T('g7-charge-plus'), a.charge); await clickN(page, T('g7-discharge-plus'), a.discharge); await page.click(T('g7-period-go')); }
      break;
    case 'logi': case 'cure': {
      const nodes = [...new Set<string>([c.start, ...(c.edges as [string, string, number][]).flatMap((e) => [e[0], e[1]]), ...c.loads.map((l: any) => l.to)])];
      for (let v = 0; v < plan.vehicles.length; v++) {
        for (const id of plan.vehicles[v].cargo) { await page.click(T(`g7-load-${id}`)); await page.click(T(`g7-veh-${v}`)); }
        await page.click(T(`g7-veh-${v}`));
        for (const n of plan.vehicles[v].path.slice(1)) await page.click(T(`g7-node-${nodes.indexOf(n)}`));
      }
      break;
    }
    case 'aqua':
      if (plan.repair) await page.click(T('g7-repair'));
      for (let i = 0; i < 3; i++) await clickN(page, T(`g7-valve-${i}-plus`), plan.water[i]);
      break;
    case 'seed': {
      let cell = 0;
      for (let v = 0; v < 3; v++) { if (!plan.plots[v]) continue; await page.click(T(`g7-bag-${v}`)); for (let k = 0; k < plan.plots[v]; k++) await page.click(T(`g7-plot-${cell++}`)); }
      break;
    }
    case 'dro':
      for (const a of plan.actions) {
        if (a.type === 'move') await page.click(T(`g7-cell-${a.to[0]}-${a.to[1]}`));
        else if (a.type === 'scan') await page.click(T('g7-scan'));
        else await page.click(T('g7-charge-pad'));
      }
      break;
    case 'friz':
      for (let i = 0; i < 4; i++) { if (plan.cool[i]) await page.check(T(`g7-cool-${i}`)); if (i === c.failed && plan.backup) await page.check(T('g7-backup')); await page.click(T('g7-leg-go')); }
      break;
    case 'gear':
      for (const u of plan.upgrades) await page.click(T(`g7-up-${u}`));
      await clickN(page, T('g7-turn-go'), 3);
      break;
    case 'coin':
      await page.click(T(`g7-price-${plan.price}`));
      break;
    case 'link':
      for (const l of plan.lines) await page.click(T(`g7-line-${l}`));
      break;
  }
  await page.click(T('sig7-run'));
}

/** answer all 13 quizzes of a monster (first one wrong on purpose when possible, then right) */
export async function playQuizzes(page: Page, mon: string) {
  const qs = bondPack(mon).quizzes;
  await page.click(T('train-quiz'));
  await page.click(T('quiz7-q-0'));
  for (let i = 0; i < qs.length; i++) {
    const q = qs[i];
    await expect(page.getByTestId('quiz7-one')).toHaveAttribute('data-quiz', q.id);
    if (i === 0 && q.type === 'single') {
      const wrong = q.options!.find((o) => o !== q.answer)!;
      await page.click(`[data-opt="${wrong}"]`); await page.click(T('quiz7-answer'));
      await expect(page.getByTestId('quiz7-wrong')).toBeVisible();
      await expect(page.getByTestId('quiz7-explain')).toContainText(q.explanation.slice(0, 6));
      await page.click(T('quiz7-retry'));
    }
    if (q.type === 'number') await page.fill(T('quiz7-num'), String(q.answer));
    else for (const o of (Array.isArray(q.answer) ? q.answer : [q.answer]) as string[]) await page.click(`[data-opt="${o}"]`);
    await page.click(T('quiz7-answer'));
    await expect(page.getByTestId('quiz7-right')).toBeVisible();
    await expect(page.getByTestId('quiz7-answer-text')).toBeVisible();
    await page.click(T(i + 1 < qs.length ? 'quiz7-next' : 'quiz7-done'));
  }
  await expect(page.getByTestId('quiz7-count')).toContainText(`${qs.length} / ${qs.length}`);
}
