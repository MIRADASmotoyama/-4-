// v5 E2E helpers. They only click and read the screen (no state injection), so the normal-play spec can use them.
// Plans and mission answers are worked out from the game's own rule modules — the way a player who understands the
// rules would — instead of reading answers from a debug hook.
import type { Page } from '@playwright/test';
import { S1_CARDS, s1Evaluate, s1Simulate, s1Valid } from '../../src/core/v5/s1';
import { S1_TRANSFER } from '../../src/core/v5/s1field';
import { S2_CARDS, s2Evaluate, s2Simulate, s2Valid } from '../../src/core/v5/s2';
import { S3_CARDS, s3Evaluate, s3Simulate, s3Valid, BLOCKS, type Facility } from '../../src/core/v5/s3';
import { playBoard3, playPuzzle6, type Pattern } from './v6final';
import { MISSION_MAP, checkStep, type Answer, type Step } from '../../src/core/v5/missions';
import { MISSION_SIMS, simGrid, simInit } from '../../src/core/v5/missionSims';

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
export async function playQuest1(page: Page, owned: string[], links: string[] = [], shot?: (n: string) => Promise<void>, pattern: Pattern = 'helpers') {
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
  // v6 final: the 3-column board, then the multi-Miramon puzzle (the same screens as stages 4–8)
  await playBoard3(page, 'stage01', async () => { await shot?.('s1-2-board'); });
  await playPuzzle6(page, 'stage01', owned, pattern, async () => { await shot?.('s1-2b-puzzle'); });
  await page.waitForSelector('[data-testid=s1-plan], [data-testid^=s1-card-]');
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

/** One change for the dry week, as taps [slot part, card] (a new pipe card replaces the old one by itself). */
export function transferFixS2(plan: string[], owned: string[], links: string[] = []): [string, string][] {
  const cards = usable(S2_CARDS, owned, links);
  const card = (id: string) => S2_CARDS.find((c) => c.id === id)!;
  const cost = (ids: string[]) => ids.reduce((a, id) => a + card(id).cost, 0);
  const score = (ids: string[]) => { const f = s2Simulate(ids, 'drought', 'farm'); return f.homes * 10 + f.served; };
  let best = { v: score(plan), taps: [] as [string, string][] };
  for (const remove of [undefined, ...plan]) for (const c of cards) {
    if (plan.includes(c.id)) continue;
    let next = [...plan.filter((x) => x !== remove), c.id];
    const oldPipe = c.leakTo !== undefined ? next.find((x) => x !== c.id && card(x).leakTo !== undefined) : undefined;
    if (oldPipe && remove) continue; // a pipe swap already is the one change
    if (oldPipe) next = next.filter((x) => x !== oldPipe);
    if (!s2Valid(next, (m) => owned.includes(m), links).ok || cost(next) > 110) continue;
    const v = score(next);
    if (v > best.v) best = { v, taps: [...(remove ? [[card(remove).part, remove] as [string, string]] : []), [c.part, c.id]] };
  }
  if (!best.taps.length) { const r = plan[plan.length - 1]; best.taps = [[card(r).part, r]]; }
  return best.taps;
}

/** Stage 2 quest: village → lab → (raid, when the region is new) → pipe canvas → result → dry week → key. */
export async function playQuest2(page: Page, owned: string[], links: string[] = [], shot?: (n: string) => Promise<void>, onRaid?: () => Promise<void>, pattern: Pattern = 'helpers') {
  await page.waitForSelector('[data-testid=quest5][data-stage=stage02]');
  if (await page.locator('[data-testid=s2-village]').count()) {
    await tap(page, 's2-spot-tap'); await tap(page, 's2-spot-pipe'); await tap(page, 's2-spot-river'); await tap(page, 's2-spot-spring');
    await tap(page, 's2-hypo-quality'); await shot?.('s2-0-village'); await tap(page, 'q5-next');
    for (const s of ['river', 'spring', 'rain']) { await tap(page, `s2-sample-${s}`); await page.waitForSelector(`[data-testid=s2-sample-${s}].done`); }
    // first the given (wrong) order: the filter clogs in the beaker; then put しずめる first
    await tap(page, 's2-exp-pred-3'); await tap(page, 's2-exp-run');
    await page.waitForSelector('[data-testid=s2-exp-res]', { timeout: 8000 });
    await tap(page, 's2-ord-up-settle');
    await tap(page, 's2-exp-pred-3'); await tap(page, 's2-exp-run');
    await page.waitForSelector('[data-testid=s2-exp-res] >> text=すきとおった', { timeout: 8000 });
    await shot?.('s2-1-lab'); await tap(page, 'q5-next');
    await page.waitForTimeout(400);
    if (!(await page.locator('[data-testid=quest5]').count())) {
      if (!onRaid) throw new Error('raid started but no handler');
      await onRaid();
      await page.waitForSelector('[data-testid=quest5][data-stage=stage02]', { timeout: 20000 });
    }
  }
  if (await page.locator('[data-testid=board3]').count()) {
    await playBoard3(page, 'stage02', async () => { await shot?.('s2-1b-board'); });
    await playPuzzle6(page, 'stage02', owned, pattern, async () => { await shot?.('s2-1c-puzzle'); });
  }
  const plan = planS2(owned, links);
  if (!plan) throw new Error(`no stage-2 plan for ${owned.join(',')}`);
  for (const id of plan) { await tap(page, `s2-slot-${S2_CARDS.find((c) => c.id === id)!.part}`); await tap(page, `s2-card-${id}`); }
  await tap(page, 's2-conn-homes-drink'); await tap(page, 's2-conn-farm-other'); await tap(page, 's2-conn-factory-other');
  await shot?.('s2-2-design');
  await predictAndRun(page, 's2');
  await page.waitForSelector('[data-testid=s2-result]');
  await shot?.('s2-3-result');
  await tap(page, 's2-to-transfer');
  await tap(page, 's2-tr-pred-plus'); await tap(page, 's2-tr-run');
  for (const [part, id] of transferFixS2(plan, owned, links)) { await tap(page, `s2-slot-${part}`); await tap(page, `s2-card-${id}`); }
  await shot?.('s2-4-transfer'); await tap(page, 's2-tr-run2');
  await page.waitForSelector('[data-testid=s2-tr-res]');
  await tap(page, 's2-key');
  await page.waitForSelector('[data-testid=s2-keyed]');
  return plan;
}

/** One change for the rainy, calm day (fewest shortages, hospital kept). */
export function transferFixS3(plan: string[], owned: string[], links: string[] = []): string[] {
  const cards = usable(S3_CARDS, owned, links);
  const cost = (ids: string[]) => ids.reduce((a, id) => a + (S3_CARDS.find((c) => c.id === id)?.cost ?? 0), 0);
  const ord = ['hospital', 'school', 'homes', 'factory'] as Facility[];
  const score = (ids: string[]) => { const d = s3Simulate(ids, 'rainy_calm', ord); return d.short + (d.hospitalOk ? 0 : 1000); };
  let best = { v: score(plan), taps: [] as string[] };
  for (const remove of [undefined, ...plan]) for (const c of cards) {
    if (plan.includes(c.id)) continue;
    const next = [...plan.filter((x) => x !== remove), c.id];
    if (!s3Valid(next, (m) => owned.includes(m), links).ok || cost(next) > 90) continue;
    const v = score(next);
    if (v < best.v) best = { v, taps: [...(remove ? [remove] : []), c.id] };
  }
  return best.taps.length ? best.taps : [plan[plan.length - 1]];
}

/** Stage 3 quest: hospital call → meters → control room → plan → step through the day → rainy day → key. */
export async function playQuest3(page: Page, owned: string[], links: string[] = [], shot?: (n: string) => Promise<void>, pattern: Pattern = 'helpers') {
  await page.waitForSelector('[data-testid=quest5][data-stage=stage03]');
  for (const s of ['hospital', 'plant', 'homes', 'factory']) await tap(page, `s3-spot-${s}`);
  await tap(page, 's3-hypo-time'); await shot?.('s3-0-call'); await tap(page, 'q5-next');
  const real = { morning: 50, day: 65, evening: 65, night: 40 } as Record<string, number>;
  for (const b of BLOCKS) { await tap(page, `s3-fc-${b}-plus`); const v = Number(await page.locator(`[data-testid=s3-fc-${b}-value]`).textContent()); for (let i = 0; i < Math.round((real[b] - v) / 5) && i < 20; i++) await tap(page, `s3-fc-${b}-${real[b] > v ? 'plus' : 'minus'}`); }
  await tap(page, 's3-fc-check'); await shot?.('s3-1-control'); await tap(page, 'q5-next');
  await playBoard3(page, 'stage03', async () => { await shot?.('s3-1b-board'); });
  await playPuzzle6(page, 'stage03', owned, pattern, async () => { await shot?.('s3-1c-puzzle'); });
  const plan = planS3(owned, links);
  if (!plan) throw new Error(`no stage-3 plan for ${owned.join(',')}`);
  for (const id of plan) await tap(page, `s3-card-${id}`);
  await tap(page, 's3-tl-morning');
  await shot?.('s3-2-plan');
  await predictAndRun(page, 's3');
  await page.waitForSelector('[data-testid=s3-result]');
  for (let i = 0; i < 4; i++) await tap(page, 's3-step');
  await shot?.('s3-3-day');
  await tap(page, 's3-to-transfer');
  await tap(page, 's3-tr-pred-plus'); await tap(page, 's3-tr-run');
  for (const id of transferFixS3(plan, owned, links)) await tap(page, `s3-card-${id}`);
  await shot?.('s3-4-transfer'); await tap(page, 's3-tr-run2');
  await page.waitForSelector('[data-testid=s3-tr-res]');
  await tap(page, 's3-key');
  await page.waitForSelector('[data-testid=s3-keyed]');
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
export async function playMission(page: Page, opts: { wrongFirst?: boolean; shot?: (n: string) => Promise<void> } = {}) {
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
  await playMissionSim(page, id, opts.shot);
  await page.waitForSelector('[data-testid=m5-done]');
  return id;
}

/** v5.1 mission simulation: a setting that works today but not on the changed day (so the change is seen), then a fix. */
export async function playMissionSim(page: Page, id: string, shot?: (n: string) => Promise<void>) {
  const sim = MISSION_SIMS[id];
  if (!sim || !(await page.locator('[data-testid=m5-sim]').count())) return;
  const [a, b] = sim.conds.map((c) => c.id);
  const grid = simGrid(sim);
  const first = grid.find((g) => sim.run(g, a).ok && !sim.run(g, b).ok)!;
  const cur = simInit(sim);
  const setTo = async (target: Record<string, number>) => {
    for (const k of sim.knobs) {
      while (cur[k.id] < target[k.id]) { await tap(page, `m5-k-${k.id}-plus`); cur[k.id] += k.step; }
      while (cur[k.id] > target[k.id]) { await tap(page, `m5-k-${k.id}-minus`); cur[k.id] -= k.step; }
    }
  };
  await setTo(first);
  await tap(page, 'm5-sim-run');
  await page.waitForSelector('[data-testid=m5-sim-next]');
  if (shot) { await page.waitForTimeout(1000); await shot('mission-sim-1'); }
  await tap(page, 'm5-sim-next');
  await page.waitForSelector('[data-testid=m5-sim-carry]');
  if (shot) await shot('mission-sim-2-changed');
  const dist = (g: Record<string, number>) => sim.knobs.reduce((t, k) => t + Math.abs(g[k.id] - first[k.id]) / k.step, 0);
  const fix = grid.filter((g) => sim.run(g, b).ok).sort((x, y) => dist(x) - dist(y))[0];
  await setTo(fix);
  await tap(page, 'm5-sim-run');
  await tap(page, 'm5-sim-done');
}
