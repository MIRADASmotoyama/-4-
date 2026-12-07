// Stage 02 (Aqua Valley) — safe water supply model. Fictional educational model.
// Thinking step up from stage 1: water has a QUALITY problem (muddy river) and an AMOUNT problem (old leaking pipes).
import type { Growth } from './stage01';
import { evoOptions } from './evojobs';
import { resolveTechs } from './miralinkBoard';

export const STAGE02 = {
  population: 100,
  budget: 120,
  targets: { delivered: 90, environment: 80 },
  springClean: 40,
  riverDirty: 120,
  baseLeak: 0.5, // old pipes: half leaks away (stage 2 needs quality AND amount)
  slots: {
    purifier: [
      { id: 'aqua', cost: 25, capacity: 100, ecoDelta: 0 },
      { id: 'tech', cost: 30, capacity: 80, ecoDelta: 0 },
      { id: 'cure', cost: 20, capacity: 60, ecoDelta: 2 },
    ],
    pipe: [
      { id: 'gear', cost: 25, leak: 0.05, ecoDelta: -2 },
      { id: 'logi', cost: 20, leak: 0.1, ecoDelta: -1 },
    ],
    monitor: [
      { id: 'link', cost: 20, leakCut: 0.05, ecoDelta: 0 },
      { id: 'dro', cost: 20, leakCut: 0.04, ecoDelta: 0 },
    ],
  },
  routes: {
    A: { label: '森をぬける近道', cost: 15, ecoDelta: -15 },
    B: { label: '川ぞいの遠回り', cost: 30, ecoDelta: -3 },
  },
};

export type S2Slot = 'purifier' | 'pipe' | 'monitor';
export const S2_SLOTS: S2Slot[] = ['purifier', 'pipe', 'monitor'];
export interface S2Plan { purifier?: string; pipe?: string; monitor?: string; route: 'A' | 'B' }

/** Level / evolution effects (small, capped at Lv10). Purifying gets more water; pipe and monitor work cut leaks. */
export const S2_GROWTH = {
  maxLevel: 10,
  purifier: { perLevel: 2, form: { 2: 10, 3: 20 } as Record<number, number> },
  pipe: { perLevel: 0.003, form: { 2: 0.02, 3: 0.04 } as Record<number, number> },
  monitor: { perLevel: 0.002, form: { 2: 0.01, 3: 0.02 } as Record<number, number> },
};
export function growth02(slot: S2Slot, id: string | undefined, g?: Growth): number {
  if (!id || !g?.[id]) return 0;
  const { level, form } = g[id]!;
  const c = S2_GROWTH[slot];
  const v = Math.max(0, Math.min(S2_GROWTH.maxLevel, level) - 1) * c.perLevel + (c.form[form] ?? 0);
  return slot === 'purifier' ? v : Math.round(v * 1000) / 1000;
}

type Opt02 = { purifier: (typeof STAGE02.slots.purifier)[number]; pipe: (typeof STAGE02.slots.pipe)[number]; monitor: (typeof STAGE02.slots.monitor)[number] };
/** Base options + the jobs evolution unlocks (marked evo: true). */
export function options02<K extends S2Slot>(slot: K): (Opt02[K] & { evo?: boolean })[] {
  return [...(STAGE02.slots[slot] as Opt02[K][]), ...evoOptions<Opt02[K] & { evo: boolean }>('stage02', slot)];
}

/** techs = selected Mira-Link cards (v4.1). With [] the result is exactly the v4 result. */
export function simulate02(plan: S2Plan, growth?: Growth, techs: string[] = [], discovered?: string[]) {
  const tr = resolveTechs('stage02', plan as unknown as Record<string, unknown>, techs, discovered);
  const p = options02('purifier').find((x) => x.id === plan.purifier);
  const pi = options02('pipe').find((x) => x.id === plan.pipe);
  const mo = options02('monitor').find((x) => x.id === plan.monitor);
  const route = STAGE02.routes[plan.route];
  const cost = route.cost + (p?.cost ?? 0) + (pi?.cost ?? 0) + (mo?.cost ?? 0) + tr.cost;
  const environment = Math.max(0, Math.min(100, 90 + route.ecoDelta + (p?.ecoDelta ?? 0) + (pi?.ecoDelta ?? 0) + (mo?.ecoDelta ?? 0)));
  const capacity = p ? p.capacity + growth02('purifier', p.id, growth) : 0;
  const purified = p ? Math.min(STAGE02.riverDirty, capacity) : 0;
  const unsafe = p ? 0 : STAGE02.riverDirty; // without a purifier the river water cannot be used
  const total = STAGE02.springClean + purified;
  const pipeLeak = pi ? Math.max(0.01, pi.leak - growth02('pipe', pi.id, growth)) : STAGE02.baseLeak;
  const cut = mo ? mo.leakCut + growth02('monitor', mo.id, growth) : 0;
  const leakBeforeTech = Math.round(Math.max(0, pipeLeak - cut) * 1000) / 1000;
  const techCut = tr.applied.reduce((a, t) => a + (t.leakCut ?? 0), 0);
  const leak = Math.round(Math.max(0, leakBeforeTech - techCut) * 1000) / 1000;
  const delivered = Math.min(STAGE02.population, Math.floor(total * (1 - leak) + 1e-9));
  const overBudget = cost > STAGE02.budget;
  const success = !overBudget && delivered >= STAGE02.targets.delivered && environment >= STAGE02.targets.environment;
  const hints: string[] = [];
  if (overBudget) hints.push(`予算を ${cost - STAGE02.budget} ミラ オーバー。`);
  if (!p) hints.push('川の水はにごっていて、そのままでは飲めない。浄化できるミラモンを浄水場に置こう。');
  else if (purified < 100) hints.push(`浄化できるのは ${purified} だけ。もっとたくさん きれいにできる子は？`);
  if (leak > 0.12) hints.push(`水道管から ${Math.round(leak * 100)}% もれている。管を直す・見張る力を使おう。`);
  if (environment < STAGE02.targets.environment) hints.push(`環境指標 ${environment}。森をけずる近道は自然への負担が大きいよ。`);
  return { cost, environment, purified, unsafe, total, leak, leakBeforeTech, delivered, overBudget, success, hints, techApplied: tr.applied.map((t) => t.id), techSkipped: tr.skipped, techCost: tr.cost };
}
export type Result02 = ReturnType<typeof simulate02>;

// ---------------------------------------------------------------- strategy board (same ideas as stage 1)
export type S2Part = 'purifier' | 'pipe' | 'route';
export interface S2Check { part: S2Part; ok: boolean; label: string }
/** Which part of the water system is short (red badge on the board). */
export function partChecks02(plan: S2Plan, r: Result02): S2Check[] {
  return [
    { part: 'purifier', ok: !!plan.purifier, label: plan.purifier ? `きれいな水 ${r.total}` : 'にごったまま' },
    { part: 'pipe', ok: r.leak <= 0.2, label: `もれ ${Math.round(r.leak * 100)}%` },
    { part: 'route', ok: r.environment >= STAGE02.targets.environment, label: `環境 ${r.environment}` },
  ];
}
export function weakPart02(plan: S2Plan, r: Result02): S2Part | null {
  return partChecks02(plan, r).find((c) => !c.ok)?.part ?? (r.success ? null : 'purifier');
}
/** One sentence that says where the water stopped (shown first on a failed run). */
export function failStory02(plan: S2Plan, r: Result02): string {
  if (r.success) return 'きれいにする・もれを止める・自然を守るを組み合わせて、村に安全な水が届いたよ！';
  if (r.overBudget) return `予算を ${r.cost - STAGE02.budget} ミラ こえてしまった。同じ効果で安い組み合わせはないかな？`;
  if (!plan.purifier) return `水道管はあっても、にごった川の水はそのままでは飲めない。村に届いた安全な水はわき水の ${r.delivered} だけだったよ。「きれいにする」力が足りなかった。`;
  if (r.leak > 0.2) return `水はきれいになった（${r.total}）けど、古い水道管から ${Math.round(r.leak * 100)}% もれて、村には ${r.delivered} しか届かなかったよ。「量」の問題が残っている。`;
  if (r.delivered < STAGE02.targets.delivered) return `きれいな水が ${r.total} しかなく、もれもあって村には ${r.delivered} しか届かなかったよ。浄化する量をふやすか、もれを減らそう。`;
  return `水は ${r.delivered} 届いたけど、森をけずる近道で環境指標が ${r.environment} に下がったよ。自然への負担も考えよう。`;
}
/** Cost and effect of each chosen part (budget vs effect comparison). */
export function breakdown02(plan: S2Plan, r: Result02, growth?: Growth): { key: string; label: string; who?: string; cost: number; effect: string }[] {
  const rows: { key: string; label: string; who?: string; cost: number; effect: string }[] = [];
  const p = options02('purifier').find((x) => x.id === plan.purifier);
  const pi = options02('pipe').find((x) => x.id === plan.pipe);
  const mo = options02('monitor').find((x) => x.id === plan.monitor);
  if (p) rows.push({ key: 'purifier', label: '浄水場', who: p.id, cost: p.cost, effect: `川の水を ${r.purified} きれいに` });
  if (pi) rows.push({ key: 'pipe', label: '水道管', who: pi.id, cost: pi.cost, effect: `もれ ${Math.round(STAGE02.baseLeak * 100)}% → ${Math.round(Math.max(0.01, pi.leak - growth02('pipe', pi.id, growth)) * 100)}%` });
  if (mo) rows.push({ key: 'monitor', label: '見回り', who: mo.id, cost: mo.cost, effect: `もれを さらに −${Math.round((mo.leakCut + growth02('monitor', mo.id, growth)) * 100)}%` });
  const rt = STAGE02.routes[plan.route];
  rows.push({ key: 'route', label: `ルート${plan.route}`, cost: rt.cost, effect: `${rt.label}・環境 ${rt.ecoDelta}` });
  return rows;
}
