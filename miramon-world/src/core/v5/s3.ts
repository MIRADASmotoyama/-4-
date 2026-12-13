// v5 第3ステージ「あしたの電気を読め」: forecast-based energy management. Pure functions, no time pressure.
// Fictional teaching model consistent with the map clues: the old plant makes 40, the evening/night are short,
// the daytime has spare power when it is sunny.
import { star, type AxisResult, type Evaluation } from './eval';

export const BLOCKS = ['morning', 'day', 'evening', 'night'] as const;
export type Block = (typeof BLOCKS)[number];
export const BLOCK_LABEL: Record<Block, string> = { morning: '朝', day: '昼', evening: '夕方', night: '夜' };
export type Facility = 'hospital' | 'school' | 'homes' | 'factory';
export const FACILITIES: Facility[] = ['hospital', 'school', 'homes', 'factory'];
export const FAC_LABEL: Record<Facility, string> = { hospital: '病院', school: '学校', homes: '家庭', factory: '工場' };
/** Usage profile per facility (shown as facility cards; the player predicts the totals from them). */
export const USE: Record<Facility, Record<Block, number>> = {
  hospital: { morning: 15, day: 15, evening: 15, night: 15 },
  school: { morning: 10, day: 15, evening: 5, night: 0 },
  homes: { morning: 15, day: 5, evening: 35, night: 25 },
  factory: { morning: 10, day: 30, evening: 10, night: 0 },
};
export const FAC_NOTE: Record<Facility, string> = {
  hospital: '一日中 同じくらい使う（止めると命にかかわる）',
  school: '朝と昼に使う。夜はだれもいない',
  homes: '夕方に料理やおふろで たくさん使う。昼はみんな出かけている',
  factory: '昼にいちばん機械を動かす',
};

export type WeatherId = 'sunny' | 'cloudy_windy' | 'rainy_calm';
export const WEATHER: Record<WeatherId, { label: string; forecast: string; sun: Record<Block, number>; wind: Record<Block, number> }> = {
  sunny: { label: '晴れ', forecast: 'あしたは一日中 晴れ。風は弱い。', sun: { morning: 0.5, day: 1, evening: 0.2, night: 0 }, wind: { morning: 0.2, day: 0.2, evening: 0.2, night: 0.2 } },
  cloudy_windy: { label: 'くもり・夕方から強い風', forecast: 'あしたは くもり。夕方から夜にかけて 強い風がふく。', sun: { morning: 0.2, day: 0.4, evening: 0, night: 0 }, wind: { morning: 0.3, day: 0.3, evening: 1, night: 1 } },
  rainy_calm: { label: '雨・風なし', forecast: 'あしたは一日中 雨。風はほとんどない。', sun: { morning: 0.1, day: 0.2, evening: 0, night: 0 }, wind: { morning: 0.1, day: 0.1, evening: 0.1, night: 0.1 } },
};

export interface S3Card {
  id: string; kind: 'gen' | 'store' | 'save' | 'smart'; label: string; effect: string; cost: number; upkeep: number; env: number; mon?: string; link?: string;
  sun?: number; wind?: number; flat?: number; battery?: number; homesCut?: number; shift?: number; waste?: number; factoryShift?: number;
}
export const S3_BASE = { plant: 40, plantEnv: -3, budget: 90 };
export const S3_CARDS: S3Card[] = [
  { id: 'g_solar', kind: 'gen', label: '太陽光パネル', effect: '晴れた昼に +30（天気しだい）', cost: 30, upkeep: 1, env: 2, sun: 30 },
  { id: 'g_wind', kind: 'gen', label: '風車', effect: '強い風で +25（風しだい）', cost: 35, upkeep: 2, env: 2, wind: 25 },
  { id: 'g_oil', kind: 'gen', label: '燃料の発電機', effect: 'いつでも +15（CO2 が出る）', cost: 20, upkeep: 4, env: -3, flat: 15 },
  { id: 'm_ener', kind: 'gen', label: 'エネルモン：太陽光発電', effect: '晴れた昼に +40（天気しだい）', cost: 20, upkeep: 1, env: 2, mon: 'ener', sun: 40 },
  { id: 'm_gear', kind: 'gen', label: 'ギアモン：風車を組み立てる', effect: '強い風で +30（風しだい）', cost: 20, upkeep: 1, env: 2, mon: 'gear', wind: 30 },
  { id: 'm_aqua', kind: 'gen', label: 'アクアモン：小さな水力発電', effect: 'いつでも +10', cost: 20, upkeep: 1, env: 1, mon: 'aqua', flat: 10 },
  { id: 'b_batt', kind: 'store', label: '蓄電池', effect: 'あまった電気を 40 までためる', cost: 30, upkeep: 1, env: 0, battery: 40 },
  { id: 'm_link', kind: 'store', label: 'リンクモン：家どうしで電気を分け合う', effect: 'あまった電気を 25 までためて送る', cost: 15, upkeep: 1, env: 0, mon: 'link', battery: 25 },
  { id: 's_led', kind: 'save', label: 'LED電球にかえる', effect: '家庭の夕方・夜 −5', cost: 15, upkeep: 0, env: 1, homesCut: 5 },
  { id: 'm_coin', kind: 'save', label: 'コインモン：省エネ計画', effect: '家庭の夕方・夜 −8', cost: 15, upkeep: 0, env: 1, mon: 'coin', homesCut: 8 },
  { id: 'm_tech', kind: 'smart', label: 'テックモン：工場の作業時間をずらす', effect: '工場の夕方 10 を昼へ', cost: 10, upkeep: 0, env: 0, mon: 'tech', factoryShift: 10 },
  { id: 'm_logi', kind: 'smart', label: 'ロジモン：配送の充電を昼にする', effect: '夕方の使用 5 を昼へ', cost: 10, upkeep: 0, env: 0, mon: 'logi', shift: 5 },
  { id: 'm_cure', kind: 'save', label: 'キュアモン：病院の電気の見直し', effect: '病院の夜 −5（安全はそのまま）', cost: 10, upkeep: 0, env: 0, mon: 'cure' },
  // Mira-Link (optional)
  { id: 'l_aqua-ener', kind: 'gen', label: 'ミラリンク：水力発電', effect: 'いつでも +10（アクアモンの水力に足す）', cost: 10, upkeep: 1, env: 1, link: 'aqua-ener', flat: 10 },
  { id: 'l_ener-tech', kind: 'smart', label: 'ミラリンク：スマートグリッド', effect: '夕方の使用 10 を昼へ・夕方と夜のむだ −5', cost: 10, upkeep: 0, env: 1, link: 'ener-tech', shift: 10, waste: 5 },
  { id: 'l_link-tech', kind: 'smart', label: 'ミラリンク：IoTで使う量を見る', effect: '夕方と夜のむだ −5', cost: 5, upkeep: 0, env: 0, link: 'link-tech', waste: 5 },
  { id: 'l_dro-gear', kind: 'gen', label: 'ミラリンク：設備点検', effect: '風車・パネルの発電 +10%', cost: 5, upkeep: -1, env: 0, link: 'dro-gear' },
  { id: 'l_gear-tech', kind: 'smart', label: 'ミラリンク：工場の自動化', effect: '工場の昼の使用 −5', cost: 10, upkeep: 0, env: 0, link: 'gear-tech' },
  { id: 'l_cure-link', kind: 'save', label: 'ミラリンク：遠隔の見守り', effect: '病院の夜 −3（見回りを機械で）', cost: 5, upkeep: 0, env: 0, link: 'cure-link' },
  { id: 'l_ener-friz', kind: 'smart', label: 'ミラリンク：冷蔵保存（夜の冷やしすぎを減らす）', effect: '家庭の夜 −3', cost: 5, upkeep: 0, env: 0, link: 'ener-friz' },
  { id: 'l_coin-tech', kind: 'save', label: 'ミラリンク：お金の管理アプリ', effect: '毎月の維持費 −3', cost: 5, upkeep: -3, env: 0, link: 'coin-tech' },
];
export const S3_CARD_MAP: Record<string, S3Card> = Object.fromEntries(S3_CARDS.map((c) => [c.id, c]));

export function s3Valid(ids: string[], owned?: (id: string) => boolean, links?: string[]): { ok: boolean; why?: string } {
  const mons = new Set<string>();
  for (const id of ids) {
    const c = S3_CARD_MAP[id];
    if (!c) return { ok: false, why: '不明なカード' };
    if (c.mon) { if (owned && !owned(c.mon)) return { ok: false, why: 'まだ仲間じゃない' }; if (mons.has(c.mon)) return { ok: false, why: '同じミラモンは1つの仕事だけ' }; mons.add(c.mon); }
    if (c.link && links && !links.includes(c.link)) return { ok: false, why: 'まだ発見していないミラリンク' };
  }
  return { ok: true };
}

/** Demand per facility and block after saving / shifting cards. */
export function s3Demand(ids: string[]): Record<Facility, Record<Block, number>> {
  const cards = [...new Set(ids)].map((id) => S3_CARD_MAP[id]).filter(Boolean);
  const sum = (k: keyof S3Card) => cards.reduce((a, c) => a + (typeof c[k] === 'number' ? (c[k] as number) : 0), 0);
  const d = structuredClone(USE);
  const cut = sum('homesCut');
  d.homes.evening = Math.max(0, d.homes.evening - cut); d.homes.night = Math.max(0, d.homes.night - cut);
  if (ids.includes('m_cure')) d.hospital.night -= 5;
  if (ids.includes('l_cure-link')) d.hospital.night -= 3;
  if (ids.includes('l_ener-friz')) d.homes.night = Math.max(0, d.homes.night - 3);
  if (ids.includes('l_gear-tech')) d.factory.day -= 5;
  const fs = Math.min(sum('factoryShift'), d.factory.evening);
  d.factory.evening -= fs; d.factory.day += fs;
  const sh = Math.min(sum('shift'), d.homes.evening);
  d.homes.evening -= sh; d.homes.day += sh;
  const w = sum('waste');
  d.homes.evening = Math.max(0, d.homes.evening - w); d.homes.night = Math.max(0, d.homes.night - w);
  return d;
}
export const totalUse = (d: Record<Facility, Record<Block, number>>, b: Block) => FACILITIES.reduce((a, f) => a + d[f][b], 0);

export interface S3BlockResult { block: Block; supply: number; need: number; fromBattery: number; toBattery: number; short: number; shortBy: Partial<Record<Facility, number>> }
export interface S3Day { weather: WeatherId; blocks: S3BlockResult[]; short: number; need: number; hospitalOk: boolean; cost: number; upkeep: number; env: number; co2: number; spare: number }

/** Run one day. Shortage is given to the facilities with the LOWEST priority first (order = highest first). */
export function s3Simulate(ids: string[], weather: WeatherId, order: Facility[] = ['hospital', 'school', 'homes', 'factory']): S3Day {
  const cards = [...new Set(ids)].map((id) => S3_CARD_MAP[id]).filter(Boolean);
  const sum = (k: keyof S3Card) => cards.reduce((a, c) => a + (typeof c[k] === 'number' ? (c[k] as number) : 0), 0);
  const w = WEATHER[weather];
  const inspect = ids.includes('l_dro-gear') ? 1.1 : 1;
  const d = s3Demand(ids);
  const cap = sum('battery');
  let bat = 0;
  let spare = 0;
  const blocks: S3BlockResult[] = BLOCKS.map((b) => {
    const supply = Math.floor(S3_BASE.plant + sum('flat') + (sum('sun') * w.sun[b] + sum('wind') * w.wind[b]) * inspect);
    const need = totalUse(d, b);
    let fromBattery = 0; let toBattery = 0; let short = 0;
    if (supply >= need) { toBattery = Math.min(cap - bat, supply - need); bat += toBattery; spare += supply - need - toBattery; }
    else { fromBattery = Math.min(bat, need - supply); bat -= fromBattery; short = need - supply - fromBattery; }
    const shortBy: Partial<Record<Facility, number>> = {};
    let left = short;
    for (const f of [...order].reverse()) { if (left <= 0) break; const take = Math.min(left, d[f][b]); if (take > 0) shortBy[f] = take; left -= take; }
    return { block: b, supply, need, fromBattery, toBattery, short, shortBy };
  });
  const co2 = 3 + cards.filter((c) => c.id === 'g_oil').length * 3;
  return {
    weather, blocks, short: blocks.reduce((a, x) => a + x.short, 0), need: blocks.reduce((a, x) => a + x.need, 0), hospitalOk: blocks.every((x) => !x.shortBy.hospital),
    cost: cards.reduce((a, c) => a + c.cost, 0), upkeep: Math.max(0, cards.reduce((a, c) => a + c.upkeep, 0)), env: cards.reduce((a, c) => a + c.env, 0) + S3_BASE.plantEnv, co2, spare,
  };
}
/** Key: the hospital never loses power and the town's shortage is at most 10% of the day's use. */
export const s3Solved = (day: S3Day) => day.hospitalOk && day.short <= Math.floor(day.need * 0.05);

export function s3Stakeholders(day: S3Day) {
  const by = (f: Facility) => day.blocks.reduce((a, x) => a + (x.shortBy[f] ?? 0), 0);
  return FACILITIES.map((f) => {
    const s = by(f);
    const when = day.blocks.filter((x) => x.shortBy[f]).map((x) => BLOCK_LABEL[x.block]).join('・');
    return { who: FAC_LABEL[f], fac: f, ok: s === 0, short: s, text: s === 0 ? '電気が足りた' : `${when}に ${s} 足りない` };
  });
}

export function s3Evaluate(ids: string[], order: Facility[], weather: WeatherId = 'sunny'): Evaluation & { day: S3Day; future: S3Day[] } {
  const day = s3Simulate(ids, weather, order);
  const fut = (Object.keys(WEATHER) as WeatherId[]).filter((x) => x !== weather).map((x) => s3Simulate(ids, x, order));
  const people = s3Stakeholders(day);
  const futOk = fut.filter(s3Solved).length;
  const axes: AxisResult[] = [
    { axis: 'solve', stars: s3Solved(day) ? (day.short === 0 ? 3 : 2) : 1, why: `足りない電気 ${day.short}／使う量 ${day.need}${day.hospitalOk ? '' : '・病院が停電'}` },
    { axis: 'cost', stars: star(day.cost, 80, 60, true), why: `${day.cost}／${S3_BASE.budget}ミラ` },
    { axis: 'people', stars: star(people.filter((p) => p.ok).length, 3, 4), why: people.filter((p) => !p.ok).map((p) => `${p.who}：${p.text}`).join('／') || '4つの施設とも足りた' },
    { axis: 'future', stars: (futOk === fut.length ? 3 : futOk ? 2 : 1) as 1 | 2 | 3, why: fut.map((x) => `${WEATHER[x.weather].label}の日：${s3Solved(x) ? 'だいじょうぶ' : `足りない ${x.short}${x.hospitalOk ? '' : '（病院も）'}`}`).join('／') },
    { axis: 'env', stars: star(day.env - (day.co2 - 3), 3, 6), why: `自然へのえいきょう ${day.env >= 0 ? '+' : ''}${day.env}・燃料の発電 ${ids.includes('g_oil') ? 'あり' : 'なし'}` },
    { axis: 'sustain', stars: star(day.upkeep, 7, 4, true), why: `毎月の維持費 ${day.upkeep}ミラ` },
  ];
  return { axes, pass: s3Solved(day) && day.cost <= S3_BASE.budget, overBudget: day.cost > S3_BASE.budget, day, future: fut };
}

// ------------------------------------------------------------------ demand forecast (prediction step)
/** The player's forecast of tomorrow's total use per block vs the true total (base demand, before any plan). */
export function forecastScore(pred: Partial<Record<Block, number>>): { block: Block; pred: number; real: number; diff: number; close: boolean }[] {
  return BLOCKS.map((b) => { const real = totalUse(USE, b); const p = pred[b] ?? 0; return { block: b, pred: p, real, diff: p - real, close: Math.abs(p - real) <= 10 }; });
}
/** "Which blocks will be short with the old plant only?" — truth for the shortage prediction. */
export function baseShortBlocks(weather: WeatherId): Block[] {
  return s3Simulate([], weather).blocks.filter((x) => x.short > 0).map((x) => x.block);
}
