// Stage 03 (Volt Mountain) — energy by time of day: generation, storage, saving. Fictional model.
// Thinking step up from stage 2: the same amount is not enough — WHEN electricity is made and used matters.
import type { Growth } from './stage01';
import { evoOptions } from './evojobs';
import { resolveTechs } from './miralinkBoard';

export type Block = 'day' | 'evening' | 'night';
export const BLOCKS: Block[] = ['day', 'evening', 'night'];
export const BLOCK_LABEL: Record<Block, string> = { day: '昼', evening: '夕方', night: '夜' };

export const STAGE03 = {
  budget: 120,
  targets: { environment: 80 },
  demand: { day: 70, evening: 130, night: 90 } as Record<Block, number>,
  base: { day: 40, evening: 40, night: 40 } as Record<Block, number>,
  gen: [
    { id: 'ener', label: '太陽光', cost: 25, ecoDelta: 0, out: { day: 90, evening: 20, night: 0 } },
    { id: 'aqua', label: '水力', cost: 30, ecoDelta: -6, out: { day: 40, evening: 40, night: 40 } },
    { id: 'gear', label: '風力', cost: 30, ecoDelta: -2, out: { day: 30, evening: 40, night: 50 } },
  ],
  storage: [
    { id: 'tech', label: '大型バッテリー', cost: 25, ecoDelta: 0, cap: 50 },
    { id: 'link', label: '地域バッテリー', cost: 20, ecoDelta: 0, cap: 30 },
  ],
  saving: [
    { id: 'tech', label: '使う量の見える化（全体-15%）', cost: 20, ecoDelta: 2, cut: 0.15, shift: 0 },
    { id: 'link', label: '時間をずらす（夕方→昼へ15）', cost: 15, ecoDelta: 1, cut: 0, shift: 15 },
    { id: 'coin', label: '省エネ計画（全体-10%）', cost: 10, ecoDelta: 1, cut: 0.1, shift: 0 },
  ],
};

export interface S3Plan { gen1?: string; gen2?: string; storage?: string; saving?: string }
export type S3Key = keyof S3Plan;

/** Level / evolution effects (small, capped at Lv10): more output in the hours a generator works, bigger battery, better saving. */
export const S3_GROWTH = {
  maxLevel: 10,
  gen: { perLevel: 2, form: { 2: 8, 3: 15 } as Record<number, number> },
  storage: { perLevel: 3, form: { 2: 10, 3: 20 } as Record<number, number> },
  saving: { perLevel: 0, form: { 2: 0.02, 3: 0.04 } as Record<number, number> },
};
export function growth03(kind: 'gen' | 'storage' | 'saving', id: string | undefined, g?: Growth): number {
  if (!id || !g?.[id]) return 0;
  const { level, form } = g[id]!;
  const c = S3_GROWTH[kind];
  const v = Math.max(0, Math.min(S3_GROWTH.maxLevel, level) - 1) * c.perLevel + (c.form[form] ?? 0);
  return kind === 'saving' ? Math.round(v * 100) / 100 : v;
}
const genOut = (g: (typeof STAGE03.gen)[number] | undefined, b: Block, growth?: Growth) => (g && g.out[b] > 0 ? g.out[b] + growth03('gen', g.id, growth) : 0);

type St = (typeof STAGE03.storage)[number]; type Sv = (typeof STAGE03.saving)[number];
/** Base options + the jobs evolution unlocks (marked evo: true). */
export const storageOptions = (): (St & { evo?: boolean })[] => [...STAGE03.storage, ...evoOptions<St & { evo: boolean }>('stage03', 'storage')];
export const savingOptions = (): (Sv & { evo?: boolean })[] => [...STAGE03.saving, ...evoOptions<Sv & { evo: boolean }>('stage03', 'saving')];

/** techs = selected Mira-Link cards (v4.1). With [] the result is exactly the v4 result. */
export function simulate03(plan: S3Plan, growth?: Growth, techs: string[] = [], discovered?: string[]) {
  const tr = resolveTechs('stage03', plan as unknown as Record<string, unknown>, techs, discovered);
  const used = [plan.gen1, plan.gen2, plan.storage, plan.saving].filter(Boolean) as string[];
  const duplicate = new Set(used).size !== used.length;
  const g1 = STAGE03.gen.find((x) => x.id === plan.gen1);
  const g2 = plan.gen2 !== plan.gen1 ? STAGE03.gen.find((x) => x.id === plan.gen2) : undefined;
  const st = storageOptions().find((x) => x.id === plan.storage);
  const sv = savingOptions().find((x) => x.id === plan.saving);
  const parts = [g1, g2, st, sv].filter(Boolean) as { cost: number; ecoDelta: number }[];
  const cost = parts.reduce((a, p) => a + p.cost, 0) + tr.cost;
  const environment = Math.max(0, Math.min(100, 90 + parts.reduce((a, p) => a + p.ecoDelta, 0)));
  const demand = { ...STAGE03.demand };
  if (sv) {
    const cut = sv.cut > 0 ? sv.cut + growth03('saving', sv.id, growth) : 0;
    const shift = sv.shift > 0 ? sv.shift + Math.round(growth03('saving', sv.id, growth) * 250) : 0;
    for (const b of BLOCKS) demand[b] = Math.floor(demand[b] * (1 - cut));
    demand.evening -= shift;
    demand.day += shift;
  }
  // smart grid (Mira-Link ener-tech): move evening use to daytime + cut standby waste in the evening / at night
  for (const t of tr.applied) {
    if (t.shift) { const m = Math.min(t.shift, demand.evening); demand.evening -= m; demand.day += m; }
    if (t.wasteCut) { demand.evening = Math.max(0, demand.evening - t.wasteCut); demand.night = Math.max(0, demand.night - t.wasteCut); }
  }
  const hydroPlus = tr.applied.reduce((a, t) => a + (t.hydroPlus ?? 0), 0);
  const supply = {} as Record<Block, number>;
  for (const b of BLOCKS) supply[b] = STAGE03.base[b] + genOut(g1, b, growth) + genOut(g2, b, growth) + (hydroPlus && (g1?.id === 'aqua' || g2?.id === 'aqua') ? hydroPlus : 0);
  const cap = st ? st.cap + growth03('storage', st.id, growth) : 0;
  const charge = Math.min(cap, Math.max(0, supply.day - demand.day));
  let stored = charge;
  const final = { ...supply };
  for (const b of ['evening', 'night'] as Block[]) {
    const need = Math.max(0, demand[b] - final[b]);
    const use = Math.min(need, stored);
    final[b] += use;
    stored -= use;
  }
  const covered = BLOCKS.map((b) => final[b] >= demand[b]);
  const ratio = Math.min(...BLOCKS.map((b) => final[b] / demand[b]));
  const overBudget = cost > STAGE03.budget;
  const success = !duplicate && !overBudget && covered.every(Boolean) && environment >= STAGE03.targets.environment;
  const hints: string[] = [];
  if (duplicate) hints.push('同じミラモンは1か所にしか置けないよ。');
  if (overBudget) hints.push(`予算を ${cost - STAGE03.budget} ミラ オーバー。`);
  BLOCKS.forEach((b, i) => { if (!covered[i]) hints.push(`${BLOCK_LABEL[b]}の電気が ${demand[b] - final[b]} 足りない。${b === 'day' ? '発電を増やそう。' : '昼に余った電気をためる・夕方の使い方を変える工夫は？'}`); });
  if (environment < STAGE03.targets.environment) hints.push(`環境指標 ${environment}。自然への負担を減らそう。`);
  return { cost, environment, demand, supply, final, charge, cap, covered, ratio, overBudget, duplicate, success, hints, techApplied: tr.applied.map((t) => t.id), techSkipped: tr.skipped, techCost: tr.cost };
}
export type Result03 = ReturnType<typeof simulate03>;

// ---------------------------------------------------------------- strategy board
export interface S3Check { block: Block; ok: boolean; label: string; short: number }
/** Is each time of day covered? (red badge on the board) */
export function blockChecks(r: Result03): S3Check[] {
  return BLOCKS.map((b) => { const short = Math.max(0, r.demand[b] - r.final[b]); return { block: b, ok: short === 0, label: short ? `${BLOCK_LABEL[b]} −${short}` : `${BLOCK_LABEL[b]} OK`, short }; });
}
/** The part of the plan to look at first after a failure. */
export function weakPart03(plan: S3Plan, r: Result03): S3Key | null {
  if (r.success) return null;
  const c = blockChecks(r);
  if (!c[0].ok || (!plan.gen1 && !plan.gen2)) return plan.gen1 ? 'gen2' : 'gen1';
  if (!c[1].ok || !c[2].ok) {
    if (!plan.storage && r.supply.day > r.demand.day) return 'storage';
    if (!plan.saving) return 'saving';
    return plan.gen2 ? 'storage' : 'gen2';
  }
  return 'gen1';
}
export function failStory03(plan: S3Plan, r: Result03): string {
  if (r.success) return 'つくる・ためる・上手に使うを組み合わせたから、夕方と夜も電気が足りたよ！';
  if (r.duplicate) return '同じミラモンを2か所に置いているよ。1体は1か所だけで働けるんだ。';
  if (r.overBudget) return `予算を ${r.cost - STAGE03.budget} ミラ こえてしまった。安い工夫（省エネ・時間をずらす）も考えよう。`;
  const [d, e, n] = blockChecks(r);
  if (!d.ok) return `昼から電気が ${d.short} 足りなかったよ。まずは「つくる」力をふやそう。`;
  const extra = Math.max(0, r.supply.day - r.demand.day);
  if (!e.ok && !plan.storage && extra > 0) return `昼は電気が ${extra} あまっていたのに、ためる場所がなくて夕方に ${e.short} 足りなかったよ。「ためる」が足りない。`;
  if (!e.ok) return `夕方はみんなが一度に使うから、${e.short} 足りなかったよ。夕方の使い方を変えるか、夕方も発電できる方法を考えよう。`;
  if (!n.ok) return `夜は太陽が出ないので、${n.short} 足りなかったよ。夜も発電できる方法や、ためた電気を使う方法は？`;
  return `電気は足りたけど、環境指標が ${r.environment} に下がったよ。自然への負担の小さい組み合わせは？`;
}
export function breakdown03(plan: S3Plan, r: Result03, growth?: Growth): { key: string; label: string; who?: string; cost: number; effect: string }[] {
  const rows: { key: string; label: string; who?: string; cost: number; effect: string }[] = [];
  for (const k of ['gen1', 'gen2'] as const) {
    const g = STAGE03.gen.find((x) => x.id === plan[k]);
    if (g && !(k === 'gen2' && plan.gen2 === plan.gen1)) rows.push({ key: k, label: g.label, who: g.id, cost: g.cost, effect: BLOCKS.map((b) => `${BLOCK_LABEL[b]}+${genOut(g, b, growth)}`).join(' ') });
  }
  const st = storageOptions().find((x) => x.id === plan.storage);
  if (st) rows.push({ key: 'storage', label: st.label, who: st.id, cost: st.cost, effect: `昼のあまりを ${r.charge} ためた（最大 ${r.cap}）` });
  const sv = savingOptions().find((x) => x.id === plan.saving);
  if (sv) rows.push({ key: 'saving', label: sv.label.replace(/（.*）/, ''), who: sv.id, cost: sv.cost, effect: sv.shift ? `夕方の使用 −${STAGE03.demand.evening - r.demand.evening}` : `使う量 合計 −${BLOCKS.reduce((a, b) => a + STAGE03.demand[b] - r.demand[b], 0)}` });
  return rows;
}
