// PROPOSAL models (提案・仮データ). Not game code; numbers are provisional and exist to test the design's
// guardrails (multiple strategies, budget that matters, trade-offs) by exhaustive desk simulation.
export interface Opt { id: string; label: string; cost: number; upkeep: number; eco: number; [k: string]: number | string }
export interface ProjectModel {
  id: string; budget: number; storyBudget?: number; seasons: number; slots: Record<string, Opt[]>; techs: Opt[]; maxTechs: number;
  /** compute outputs for one season index from the chosen options */
  evaluate(pick: Record<string, Opt | undefined>, techs: Opt[]): { out: number; env: number; detail: Record<string, number> };
  targets: { out: number; env: number };
}
const n = (o: Opt | undefined, k: string, d = 0) => (o && typeof o[k] === 'number' ? (o[k] as number) : d);
const sumT = (ts: Opt[], k: string) => ts.reduce((a, t) => a + n(t, k), 0);

// ---------------------------------------------------------------- Stage 1 v2: グリーンランド（水→育てる→保存→配送）+ サポート
export const S1V2: ProjectModel = {
  id: 'stage01_v2', budget: 130, storyBudget: 150, seasons: 2, maxTechs: 1, targets: { out: 90, env: 80 },
  slots: {
    water: [
      { id: 'aqua', label: 'ため池から水を引く', cost: 25, upkeep: 5, eco: 0, water: 50 },
      { id: 'gear', label: '水路を建てる（長持ち）', cost: 35, upkeep: 0, eco: -2, water: 45 },
      { id: 'seed', label: '少ない水で育つ品種', cost: 20, upkeep: 0, eco: 3, need: 0.75 },
    ],
    farm: [
      { id: 'agri', label: '土と作物の世話', cost: 25, upkeep: 5, eco: -3, boost: 40 },
      { id: 'dro', label: 'ドローンで見回り', cost: 30, upkeep: 5, eco: 0, boost: 32 },
      { id: 'tech', label: '自動の水やり・データ', cost: 35, upkeep: 0, eco: 0, boost: 45 },
      { id: 'agri:wide', label: '森を切りひらいて畑を広げる（わな）', cost: 20, upkeep: 5, eco: -14, boost: 55 },
    ],
    storage: [
      { id: 'friz', label: '冷やして保存', cost: 25, upkeep: 5, eco: -2, ret: 1.0 },
      { id: 'ener', label: '冷蔵庫に電気を送る', cost: 20, upkeep: 5, eco: -1, ret: 0.93 },
      { id: 'link', label: 'お店と情報共有して早く売る', cost: 15, upkeep: 0, eco: 1, ret: 0.88 },
    ],
    delivery: [
      { id: 'logi', label: 'トラックで配送', cost: 20, upkeep: 5, eco: -2, cap: 110 },
      { id: 'dro', label: 'ドローン配送（少量）', cost: 25, upkeep: 5, eco: 0, cap: 92 },
      { id: 'link', label: '注文をまとめる', cost: 15, upkeep: 0, eco: 1, capPlus: 15 },
    ],
    support: [
      { id: 'coin', label: '予算計画（維持費の見直し）', cost: 5, upkeep: 0, eco: 0, upkeepCut: 0.5 },
      { id: 'cure', label: '食の安全チェック', cost: 10, upkeep: 0, eco: 1, ret: 0.03 },
    ],
  },
  techs: [
    { id: 'agri-aqua', label: 'かんがい', cost: 10, upkeep: 0, eco: 0, water: 20 },
    { id: 'agri-tech', label: 'スマート農業', cost: 10, upkeep: -5, eco: 2, boost: 10 },
    { id: 'ener-friz', label: '冷蔵・冷凍設備', cost: 15, upkeep: 5, eco: -1, retMin: 0.97 },
    { id: 'friz-logi', label: 'コールドチェーン', cost: 10, upkeep: 0, eco: 0, ret: 0.1, capPlus: 10 },
  ],
  evaluate(p, ts) {
    const water = 60 + n(p.water, 'water') + sumT(ts, 'water');
    const need = n(p.water, 'need', 1);
    const farm = 60 + n(p.farm, 'boost') + sumT(ts, 'boost');
    const production = Math.min(Math.floor(water / need), farm);
    let ret = n(p.storage, 'ret', 0.8) + n(p.support, 'ret') + sumT(ts, 'ret');
    for (const t of ts) if (n(t, 'retMin')) ret = Math.max(ret, n(t, 'retMin'));
    ret = Math.min(1, Math.round(ret * 100) / 100);
    const cap = n(p.delivery, 'cap', 70) + n(p.delivery, 'capPlus') + sumT(ts, 'capPlus');
    const out = Math.min(100, Math.floor(production * ret + 1e-9), cap);
    return { out, env: 90, detail: { waterAmt: water, farmAmt: farm, production, ret, cap } };
  },
};

// ---------------------------------------------------------------- Stage 2 v2: アクアバレー（量と質・雨季と乾季）
export const S2V2: ProjectModel = {
  id: 'stage02_v2', budget: 130, seasons: 2, maxTechs: 1, targets: { out: 90, env: 80 },
  slots: {
    purifier: [
      { id: 'aqua', label: '川の水をきれいにする', cost: 25, upkeep: 5, eco: 0, cap: 100 },
      { id: 'tech', label: '自動の浄水機', cost: 30, upkeep: 0, eco: 0, cap: 80 },
      { id: 'cure', label: '植物の力でろ過', cost: 20, upkeep: 5, eco: 2, cap: 60 },
    ],
    pipe: [
      { id: 'gear', label: '丈夫な水道管を作る', cost: 30, upkeep: 0, eco: -2, leak: 0.05 },
      { id: 'logi', label: '部品を運んで修理', cost: 20, upkeep: 5, eco: -1, leak: 0.12 },
    ],
    monitor: [
      { id: 'link', label: 'センサーで見張る', cost: 15, upkeep: 0, eco: 0, cut: 0.05 },
      { id: 'dro', label: '空から見回る', cost: 15, upkeep: 5, eco: 0, cut: 0.06 },
    ],
    source: [
      { id: 'seed', label: '水源の森を守る', cost: 15, upkeep: 0, eco: 4, spring: 15 },
      { id: 'friz', label: '雪どけ水をためる', cost: 20, upkeep: 0, eco: 0, tank: 20 },
    ],
  },
  techs: [
    { id: 'agri-aqua', label: 'かんがい（ため池）', cost: 10, upkeep: 0, eco: 0, tank: 10 },
    { id: 'link-tech', label: 'IoTネットワーク', cost: 10, upkeep: 0, eco: 0, cut: 0.04 },
  ],
  evaluate(p, ts) { return { out: 0, env: 0, detail: {} }; },
};
/** stage 2 v2 evaluates two seasons; returns the worse season (both must pass). */
export function s2v2Season(p: Record<string, Opt | undefined>, ts: Opt[], route: 'A' | 'B') {
  const routeEco = route === 'A' ? -12 : -3;
  const routeCost = route === 'A' ? 15 : 30;
  const seasons = [{ name: '雨季', spring: 40, river: 120 }, { name: '乾季', spring: 25, river: 70 }];
  const leak = Math.max(0, n(p.pipe, 'leak', 0.25) - n(p.monitor, 'cut') - sumT(ts, 'cut'));
  const tank = n(p.source, 'tank') + sumT(ts, 'tank');
  const res = seasons.map((s) => {
    const clean = s.spring + n(p.source, 'spring') + Math.min(s.river, n(p.purifier, 'cap')) + (s.name === '乾季' ? tank : 0);
    return Math.min(100, Math.floor(clean * (1 - leak) + 1e-9));
  });
  return { out: Math.min(...res), wet: res[0], dry: res[1], leak: Math.round(leak * 100) / 100, routeEco, routeCost };
}

// ---------------------------------------------------------------- Stage 3 v2: ボルトマウンテン（時間帯・維持費・技術カード）
export const S3V2 = {
  id: 'stage03_v2', budget: 125, seasons: 2, targets: { env: 80 },
  demand: { day: 70, evening: 130, night: 90 }, base: { day: 40, evening: 40, night: 40 },
  gen: [
    { id: 'ener', label: '太陽光', cost: 25, upkeep: 0, eco: 0, out: [90, 20, 0] },
    { id: 'aqua', label: '水力', cost: 30, upkeep: 5, eco: -6, out: [40, 40, 40] },
    { id: 'gear', label: '風力', cost: 30, upkeep: 5, eco: -2, out: [30, 40, 50] },
    { id: 'old:thermal', label: '古い発電機を安く借りる（燃料を燃やす）', cost: 10, upkeep: 10, eco: -14, out: [40, 40, 40] },
  ],
  storage: [
    { id: 'tech', label: '大型バッテリー', cost: 25, upkeep: 5, eco: 0, cap: 50 },
    { id: 'link', label: '地域でためて分け合う', cost: 20, upkeep: 0, eco: 0, cap: 30 },
    { id: 'friz', label: '昼に氷をつくり夕方の冷房に使う', cost: 15, upkeep: 0, eco: 1, cap: 0, eveCut: 20 },
  ],
  saving: [
    { id: 'tech', label: '電気の使い方をデータで調整（-15%）', cost: 20, upkeep: 0, eco: 2, cut: 0.15, shift: 0 },
    { id: 'link', label: '使う時間をずらす呼びかけ', cost: 15, upkeep: 0, eco: 1, cut: 0, shift: 20 },
    { id: 'coin', label: '省エネ家電に買いかえる計画（-10%）', cost: 10, upkeep: 0, eco: 1, cut: 0.1, shift: 0 },
  ],
  techs: [
    { id: 'aqua-ener', label: '水力発電の改良（全時間+10）', cost: 10, upkeep: 0, eco: 0, plus: 10 },
    { id: 'ener-tech', label: 'スマートグリッド（-10%）', cost: 10, upkeep: 0, eco: 1, cut: 0.1 },
  ],
};
type G = (typeof S3V2.gen)[number]; type St = (typeof S3V2.storage)[number]; type Sv = (typeof S3V2.saving)[number]; type Tc = (typeof S3V2.techs)[number];
export function s3v2(g1?: G, g2?: G, st?: St, sv?: Sv, ts: Tc[] = []) {
  const parts = [g1, g2, st, sv, ...ts].filter(Boolean) as { cost: number; upkeep?: number; eco: number }[];
  const cost = parts.reduce((a, p) => a + p.cost + (p.upkeep ?? 0) * S3V2.seasons, 0);
  const env = Math.min(100, 90 + parts.reduce((a, p) => a + p.eco, 0));
  const d = [S3V2.demand.day, S3V2.demand.evening, S3V2.demand.night];
  let cut = (sv?.cut ?? 0) + ts.reduce((a, t) => a + ((t as { cut?: number }).cut ?? 0), 0);
  const dem = d.map((x) => Math.floor(x * (1 - cut)));
  dem[1] -= (sv?.shift ?? 0) + ((st as { eveCut?: number } | undefined)?.eveCut ?? 0); dem[0] += sv?.shift ?? 0;
  const plus = ts.reduce((a, t) => a + ((t as { plus?: number }).plus ?? 0), 0);
  const hydro = [g1, g2].some((g) => g?.id === 'aqua') ? plus : 0;
  const sup = [0, 1, 2].map((i) => 40 + (g1?.out[i] ?? 0) + (g2?.out[i] ?? 0) + hydro);
  let stored = Math.min(st?.cap ?? 0, Math.max(0, sup[0] - dem[0]));
  const fin = [...sup];
  for (const i of [1, 2]) { const use = Math.min(Math.max(0, dem[i] - fin[i]), stored); fin[i] += use; stored -= use; }
  const ratio = Math.min(...fin.map((f, i) => f / dem[i]));
  return { cost, env, ratio: Math.round(ratio * 100), fin, dem };
}
