// v5 E2E helpers. They only click and read the screen (no state injection), so the normal-play spec can use them.
// Plans and mission answers are worked out from the game's own rule modules — the way a player who understands the
// rules would — instead of reading answers from a debug hook.
import type { Page } from '@playwright/test';
import { S1_CARDS, s1Evaluate, s1Simulate, s1Valid } from '../../src/core/v5/s1';
import { S1_TRANSFER } from '../../src/core/v5/s1field';
import { S2_CARDS, s2Evaluate, s2Valid } from '../../src/core/v5/s2';
import { S3_CARDS, s3Evaluate, s3Valid, BLOCKS, type Facility } from '../../src/core/v5/s3';
import { MISSION_MAP, checkStep, type Answer, type Step } from '../../src/core/v5/missions';

type Card = { id: string; mon?: string; link?: string; cost: number };
/** Smallest passing plan (by size, then cost) from the cards the player can use. */
function search(cards: Card[], ok: (ids: string[]) => boolean, valid: (ids: string[]) => boolean, maxSize = 6): string[] | null {
  let best: string[] | null = null;
  let bestCost = Infinity;
  const rec = (start: number, cur: string[], cost: number) => {
    if (best && cur.length >= best.length && cost >= bestCost) return;
    if (cur.length && ok(cur)) { if (!best || cur.length < best.length || cost < bestCost) { best = [...cur]; bestCost = cost; } return; }
    if (cur.length >= maxSize) return;
    for (let i = start; i < cards.length; i++) {
      const next = [...cur, cards[i].id];
      if (!valid(next)) continue;
      rec(i + 1, next, cost + cards[i].cost);
    }
  };
  rec(0, [], 0);
  return best;
}
const usable = (cards: Card[], owned: string[], links: string[]) => cards.filter((c) => (!c.mon || owned.includes(c.mon)) && (!c.link || links.includes(c.link)));
export const planS1 = (owned: string[], links: string[] = []) => search(usable(S1_CARDS, owned, links), (ids) => { const e = s1Evaluate(ids); return e.pass && !e.overBudget; }, (ids) => s1Valid(ids, (m) => owned.includes(m), links).ok, 6);
export const planS2 = (owned: string[], links: string[] = []) => search(usable(S2_CARDS, owned, links), (ids) => { const e = s2Evaluate(ids, 'farm'); return e.pass && !e.overBudget; }, (ids) => s2Valid(ids, (m) => owned.includes(m), links).ok, 6);
export const planS3 = (owned: string[], links: string[] = []) => search(usable(S3_CARDS, owned, links), (ids) => { const e = s3Evaluate(ids, ['hospital', 'school', 'homes', 'factory'] as Facility[], 'cloudy_windy'); return e.pass && !e.overBudget; }, (ids) => s3Valid(ids, (m) => owned.includes(m), links).ok, 6);

const tap = async (page: Page, id: string) => { await page.click(`[data-testid=${id}]`); await page.waitForTimeout(40); };

/** Prediction (any value), one evidence card as the reason, then run. */
async function predictAndRun(page: Page, pre: string) {
  await tap(page, `${pre}-pred-plus`);
  const r = page.locator('[data-testid^=reason-]');
  if (await r.count()) await r.first().click();
  if (await page.locator('[data-testid=change-picker]').count()) { await page.locator('[data-testid^=change-what-]').first().click(); await page.locator('[data-testid^=change-why-]').first().click(); }
  await tap(page, `${pre}-run`);
  await page.waitForTimeout(150);
}

/** The one change (add / swap one card) that does best on the truck-broken day. */
export function transferFixS1(plan: string[], owned: string[], links: string[] = []): { add?: string; remove?: string } {
  const cards = usable(S1_CARDS, owned, links);
  const cost = (ids: string[]) => ids.reduce((a, id) => a + (S1_CARDS.find((c) => c.id === id)?.cost ?? 0), 0);
  let best = { v: s1Simulate(plan, S1_TRANSFER.cond).eaten, add: undefined as string | undefined, remove: undefined as string | undefined };
  for (const remove of [undefined, ...plan]) for (const c of cards) {
    if (plan.includes(c.id)) continue;
    const next = [...plan.filter((x) => x !== remove), c.id];
    if (!s1Valid(next, (m) => owned.includes(m), links).ok || cost(next) > 120) continue;
    const v = s1Simulate(next, S1_TRANSFER.cond).eaten;
    if (v > best.v) best = { v, add: c.id, remove };
  }
  return best.add ? { add: best.add, remove: best.remove } : { add: undefined, remove: plan[plan.length - 1] };
}
/** Arrows a player who read the records would draw, each with the record that shows it. */
export const S1_PLAYER_ARROWS: [string, string, string][] = [['rain', 'water', 'd_water'], ['water', 'grow', 'd_water'], ['labor', 'grow', 'd_farm'], ['grow', 'few', 'd_farm'], ['cold', 'spoil', 'd_cold'], ['spoil', 'few', 'd_cold'], ['ugly', 'few', 'd_shelf']];

/** Stage 1 quest from the first screen to the key (field → board → line → result → transfer day). Returns the plan used. */
export async function playQuest1(page: Page, owned: string[], links: string[] = [], shot?: (n: string) => Promise<void>) {
  await page.waitForSelector('[data-testid=quest5][data-stage=stage01]');
  await tap(page, 's1-hypo-farm'); await shot?.('s1-0-mystery'); await tap(page, 'q5-next');
  for (const site of ['market', 'farm', 'store', 'truck', 'home']) {
    await tap(page, `s1-go-${site}`);
    if (await page.locator('[data-testid=s1-why]').count()) { await shot?.('s1-1-why'); await tap(page, 's1-why-hypo'); }
    await page.waitForSelector(`[data-testid=s1-scene-${site}]`);
    const spots = page.locator('[data-testid^=s1-spot-]');
    for (let i = 0; i < await spots.count(); i++) { await spots.nth(i).click(); await page.waitForTimeout(30); }
    if (site === 'farm') await shot?.('s1-1-scene');
    await tap(page, 's1-back-map');
  }
  await shot?.('s1-1-field'); await tap(page, 'q5-next');
  for (const [a, b, ev] of S1_PLAYER_ARROWS) { await tap(page, `s1-node-${a}`); await tap(page, `s1-node-${b}`); await tap(page, `s1-ev-${ev}`); await tap(page, 's1-conf-sure'); }
  await tap(page, 's1-verify');
  await tap(page, 's1-after-many'); await shot?.('s1-2-board'); await tap(page, 'q5-next');
  const plan = planS1(owned, links);
  if (!plan) throw new Error(`no stage-1 plan for ${owned.join(',')}`);
  for (const id of plan) await tap(page, `s1-card-${id}`);
  await tap(page, 's1-st-farm');
  await shot?.('s1-3-plan');
  await predictAndRun(page, 's1');
  await page.waitForSelector('[data-testid=s1-result]');
  await page.waitForSelector('[data-testid=s1-line][data-step="6"]', { timeout: 8000 });
  await shot?.('s1-4-run');
  await tap(page, 's1-see'); await shot?.('s1-5-result');
  await tap(page, 's1-to-transfer');
  await tap(page, 's1-tr-pred-plus'); await tap(page, 's1-tr-run');
  const fix = transferFixS1(plan, owned, links);
  if (fix.remove) await tap(page, `s1-card-${fix.remove}`);
  if (fix.add) await tap(page, `s1-card-${fix.add}`);
  await shot?.('s1-6-transfer'); await tap(page, 's1-tr-run2');
  await page.waitForSelector('[data-testid=s1-tr-res]');
  await tap(page, 's1-key');
  await page.waitForSelector('[data-testid=s1-keyed]');
  return plan;
}

export async function playQuest2(page: Page, owned: string[], links: string[] = [], shot?: (n: string) => Promise<void>) {
  await page.waitForSelector('[data-testid=quest5][data-stage=stage02]');
  await tap(page, 's2-hypo-quality'); await tap(page, 'q5-next');
  for (const s of ['river', 'spring', 'rain']) await tap(page, `s2-sample-${s}`);
  // first try the given (wrong) order, see it fail, then put しずめる first
  await tap(page, 's2-exp-pred-3'); await tap(page, 's2-exp-run');
  await page.waitForSelector('[data-testid=s2-exp-res]');
  await tap(page, 's2-ord-up-settle');
  await tap(page, 's2-exp-pred-3'); await tap(page, 's2-exp-run');
  await shot?.('s2-1-experiment'); await tap(page, 'q5-next');
  for (const [u, o] of [['homes', 'drink'], ['farm', 'other'], ['factory', 'other']]) await tap(page, `s2-user-${u}-${o}`);
  await tap(page, 's2-users-check'); await shot?.('s2-2-users'); await tap(page, 'q5-next');
  const plan = planS2(owned, links);
  if (!plan) throw new Error(`no stage-2 plan for ${owned.join(',')}`);
  for (const id of plan) await tap(page, `s2-card-${id}`);
  await tap(page, 's2-order-farm');
  await shot?.('s2-3-design');
  await predictAndRun(page, 's2');
  await page.waitForSelector('[data-testid=s2-result]');
  await shot?.('s2-4-result');
  await tap(page, 's2-key');
  await page.waitForSelector('[data-testid=s2-keyed]');
  return plan;
}

export async function playQuest3(page: Page, owned: string[], links: string[] = [], shot?: (n: string) => Promise<void>) {
  await page.waitForSelector('[data-testid=quest5][data-stage=stage03]');
  await tap(page, 's3-hypo-time'); await tap(page, 'q5-next');
  for (const b of BLOCKS) await tap(page, `s3-fc-${b}-plus`);
  await tap(page, 's3-fc-check'); await shot?.('s3-1-forecast'); await tap(page, 'q5-next');
  await tap(page, 's3-short-evening'); await tap(page, 's3-short-check'); await shot?.('s3-2-shortage'); await tap(page, 'q5-next');
  const plan = planS3(owned, links);
  if (!plan) throw new Error(`no stage-3 plan for ${owned.join(',')}`);
  for (const id of plan) await tap(page, `s3-card-${id}`);
  await shot?.('s3-3-plan');
  await predictAndRun(page, 's3');
  await page.waitForSelector('[data-testid=s3-result]');
  await shot?.('s3-4-result');
  await tap(page, 's3-key');
  await page.waitForSelector('[data-testid=s3-adv]');
  return plan;
}

// ------------------------------------------------------------------ specialty missions
function solveStep(step: Step): Answer {
  const found = (a: Answer) => checkStep(step, a).ok;
  if (step.kind === 'order') {
    const ids = step.items.map((i) => i.id);
    const perm = (xs: string[]): string[][] => (xs.length <= 1 ? [xs] : xs.flatMap((x, i) => perm([...xs.slice(0, i), ...xs.slice(i + 1)]).map((p) => [x, ...p])));
    const r = perm(ids).find((p) => found(p)); if (r) return r;
  } else if (step.kind === 'pick') {
    const ids = step.options.map((o) => o.id);
    for (let mask = 1; mask < 1 << ids.length; mask++) { const s = ids.filter((_, i) => mask & (1 << i)); if (s.length >= step.min && s.length <= step.max && found(s)) return s; }
  } else if (step.kind === 'sort') {
    const items = step.items.map((i) => i.id); const bins = step.bins.map((b) => b.id);
    const total = bins.length ** items.length;
    for (let k = 0; k < total; k++) { let x = k; const m: Record<string, string> = {}; for (const it of items) { m[it] = bins[x % bins.length]; x = Math.floor(x / bins.length); } if (found(m)) return m; }
  } else {
    const ts = step.targets.map((t) => t.id); const n = step.total / step.step;
    const rec = (i: number, left: number, cur: Record<string, number>): Record<string, number> | null => {
      if (i === ts.length) return found(cur) ? { ...cur } : null;
      for (let v = 0; v <= left; v++) { cur[ts[i]] = v * step.step; const r = rec(i + 1, left - v, cur); if (r) return r; }
      return null;
    };
    const r = rec(0, n, {}); if (r) return r;
  }
  throw new Error(`unsolvable step: ${step.prompt}`);
}

/** Solve the open mission screen through its controls; ends on the "join / evolve" button. */
export async function playMission(page: Page, opts: { wrongFirst?: boolean } = {}) {
  await page.waitForSelector('[data-testid=mission5]');
  const id = (await page.getAttribute('[data-testid=mission5]', 'data-mission'))!;
  const m = MISSION_MAP[id];
  for (let i = 0; i < m.steps.length; i++) {
    const st = m.steps[i];
    const ans = solveStep(st);
    if (opts.wrongFirst && i === 0 && st.kind === 'order' && !checkStep(st, st.items.map((x) => x.id)).ok) {
      await tap(page, 'm5-check');
      await page.waitForSelector('[data-testid=m5-msg]');
    }
    if (st.kind === 'allocate') { for (const [t, v] of Object.entries(ans as Record<string, number>)) for (let k = 0; k < v / st.step; k++) await tap(page, `m5-a-${t}-plus`); }
    else if (st.kind === 'order') {
      const target = ans as string[];
      const cur = st.items.map((x) => x.id);
      for (let pos = 0; pos < target.length; pos++) {
        let j = cur.indexOf(target[pos]);
        while (j > pos) { await tap(page, `m5-o-up-${target[pos]}`); [cur[j - 1], cur[j]] = [cur[j], cur[j - 1]]; j--; }
      }
    } else if (st.kind === 'sort') { for (const [it, b] of Object.entries(ans as Record<string, string>)) await tap(page, `m5-s-${it}-${b}`); }
    else for (const o of ans as string[]) await tap(page, `m5-p-${o}`);
    await tap(page, 'm5-check');
    await page.waitForSelector('[data-testid=m5-next]');
    await tap(page, 'm5-next');
  }
  await page.waitForSelector('[data-testid=m5-done]');
  return id;
}
