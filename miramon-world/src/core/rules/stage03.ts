// Stage 03 (Volt Mountain) — energy by time of day: generation, storage, saving. Fictional model.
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
    { id: 'tech', label: 'スマートグリッド（全体-15%）', cost: 20, ecoDelta: 2, cut: 0.15, shift: 0 },
    { id: 'link', label: '時間をずらす（夕方→昼へ15）', cost: 15, ecoDelta: 1, cut: 0, shift: 15 },
    { id: 'coin', label: '省エネ計画（全体-10%）', cost: 10, ecoDelta: 1, cut: 0.1, shift: 0 },
  ],
};

export interface S3Plan { gen1?: string; gen2?: string; storage?: string; saving?: string }

export function simulate03(plan: S3Plan) {
  const used = [plan.gen1, plan.gen2, plan.storage, plan.saving].filter(Boolean) as string[];
  const duplicate = new Set(used).size !== used.length;
  const g1 = STAGE03.gen.find((x) => x.id === plan.gen1);
  const g2 = plan.gen2 !== plan.gen1 ? STAGE03.gen.find((x) => x.id === plan.gen2) : undefined;
  const st = STAGE03.storage.find((x) => x.id === plan.storage);
  const sv = STAGE03.saving.find((x) => x.id === plan.saving);
  const parts = [g1, g2, st, sv].filter(Boolean) as { cost: number; ecoDelta: number }[];
  const cost = parts.reduce((a, p) => a + p.cost, 0);
  const environment = Math.max(0, Math.min(100, 90 + parts.reduce((a, p) => a + p.ecoDelta, 0)));
  const demand = { ...STAGE03.demand };
  if (sv) {
    for (const b of BLOCKS) demand[b] = Math.floor(demand[b] * (1 - sv.cut));
    demand.evening -= sv.shift;
    demand.day += sv.shift;
  }
  const supply = {} as Record<Block, number>;
  for (const b of BLOCKS) supply[b] = STAGE03.base[b] + (g1?.out[b] ?? 0) + (g2?.out[b] ?? 0);
  const charge = Math.min(st?.cap ?? 0, Math.max(0, supply.day - demand.day));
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
  return { cost, environment, demand, supply, final, charge, covered, ratio, overBudget, duplicate, success, hints };
}
