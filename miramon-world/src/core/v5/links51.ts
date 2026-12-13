// v5.1: each Mira-Link is tried under 2–3 conditions the child switches (water short / plenty, old pipe / new pipe,
// cloudy / sunny …). The same link helps a lot, a little or not at all depending on the condition, and the cost and
// upkeep of the link card are shown next to the effect (trade-off). Discovery needs 2 conditions tried. Pure functions.
import { S1_CARD_MAP, S1_FUTURE, s1Simulate } from './s1';
import { S2_CARD_MAP, s2Simulate, type S2Scenario } from './s2';
import { S3_CARD_MAP, s3Demand, s3Simulate, totalUse, type WeatherId } from './s3';
import { LINK_SPEC_MAP } from './links5';

export interface LinkCond { id: string; label: string; text: string; plan: string[]; scenario?: string; measure?: string }
export const LINK_CONDS: Record<string, LinkCond[]> = {
  'agri-aqua': [
    { id: 'dry', label: '水が足りない畑', text: '水路がこわれたまま（水 60）', plan: ['m_agri', 'm_friz', 'm_logi', 'k_outlet'] },
    { id: 'wet', label: '水路を直したあと', text: 'アクアモンとポンプで水が十分', plan: ['m_aqua', 'w_pump', 'm_agri', 'm_friz', 'm_logi', 'k_outlet'] },
  ],
  'agri-tech': [
    { id: 'few', label: '人手が足りない畑', text: '畑でつくれるのは 60', plan: ['m_aqua', 'm_friz', 'm_logi', 'k_outlet'] },
    { id: 'wide', label: '畑を広げたあと', text: '畑の力は十分（水が先に足りなくなる）', plan: ['m_aqua', 'f_expand', 'm_agri', 'm_friz', 'm_logi', 'k_outlet'] },
  ],
  'agri-seed': [
    { id: 'drought', label: '雨が少ない年', text: '人が2割ふえ、雨が2割へった年', plan: ['m_agri', 'm_friz', 'm_logi', 'k_outlet', 'w_pond'], scenario: 'future' },
    { id: 'normal', label: 'ふだんの年', text: '雨はいつもどおり', plan: ['m_agri', 'm_friz', 'm_logi', 'k_outlet', 'w_pond'] },
  ],
  'ener-friz': [
    { id: 'small', label: '冷蔵室が小さいまま', text: '冷蔵室 30。入らない野菜は常温', plan: ['m_aqua', 'm_agri', 'm_logi', 'k_outlet'] },
    { id: 'big', label: '冷蔵室を広げたあと', text: '冷蔵室 60。ほとんど冷蔵室に入る', plan: ['m_aqua', 'm_agri', 's_fridge', 'm_logi', 'k_outlet'] },
  ],
  'friz-logi': [
    { id: 'tight', label: 'トラックが少ない', text: '配送は 70 まで', plan: ['m_aqua', 'm_agri', 'k_outlet'] },
    { id: 'cold', label: '冷蔵室が広い', text: '冷蔵室 60。倉庫で傷む野菜はもともと少ない', plan: ['m_aqua', 'm_agri', 's_fridge', 'm_logi', 'k_outlet'] },
  ],
  'coin-tech': [
    { id: 'high', label: '維持費の高い作戦', text: 'ポンプ・冷蔵室・トラックをふやした', plan: ['w_pump', 's_fridge', 'd_truck'] },
    { id: 'low', label: '維持費の低い作戦', text: 'ミラモンと工夫が中心（維持費はもともと少ない）', plan: ['m_aqua', 'k_outlet', 's_fifo'] },
  ],
  'link-tech': [
    { id: 'old', label: '古い管のまま', text: 'もれ 50%', plan: ['src_spring', 'm_aqua'] },
    { id: 'fixed', label: '住民で修理したあと', text: 'もれ 25%', plan: ['src_spring', 'm_aqua', 'p_fix'] },
    { id: 'new', label: '新しい管にしたあと', text: 'もれ 10%', plan: ['src_spring', 'm_aqua', 'p_new'] },
  ],
  'dro-gear': [
    { id: 'old', label: '古い管のまま', text: 'もれ 50%', plan: ['src_spring', 'm_aqua'] },
    { id: 'new', label: '新しい管にしたあと', text: 'もれ 10%', plan: ['src_spring', 'm_aqua', 'p_new'] },
  ],
  'gear-tech': [
    { id: 'old', label: '古い管のまま', text: 'もれ 50%', plan: ['src_spring', 'm_aqua'] },
    { id: 'new', label: '新しい管にしたあと', text: 'もれ 10%', plan: ['src_spring', 'm_aqua', 'p_new'] },
  ],
  'cure-logi': [
    { id: 'drought', label: '雨が降らない週', text: '川の水が4割・わき水 30', plan: ['src_spring', 'cl_sand', 'p_fix'], scenario: 'drought' },
    { id: 'normal', label: 'ふだんの週', text: 'わき水 40・川の水はいつもどおり', plan: ['src_spring', 'm_aqua', 'p_fix'], scenario: 'normal' },
  ],
  'cure-link': [
    { id: 'night', label: '夜に使う電気', text: 'はかるもの：夜に町で使う電気', plan: ['m_ener', 'b_batt'], measure: '夜に使う電気' },
    { id: 'short', label: '停電の量（くもりの日）', text: 'はかるもの：1日の足りない電気', plan: ['m_ener', 'b_batt'], scenario: 'cloudy_windy', measure: '足りない電気（1日）' },
  ],
  'aqua-ener': [
    { id: 'cloudy', label: 'くもり・夕方から風', text: '太陽の発電が少ない日', plan: ['m_ener', 'b_batt'], scenario: 'cloudy_windy' },
    { id: 'sunny', label: '晴れの日', text: '昼に電気があまる日', plan: ['m_ener', 'b_batt'], scenario: 'sunny' },
    { id: 'rainy', label: '雨で風のない日', text: '太陽も風もほとんどない日', plan: ['m_ener', 'b_batt'], scenario: 'rainy_calm' },
  ],
  'ener-tech': [
    { id: 'cloudy', label: 'くもり・夕方から風', text: '夕方に足りなくなりやすい日', plan: ['m_ener', 'b_batt'], scenario: 'cloudy_windy' },
    { id: 'sunny', label: '晴れの日', text: '昼に電気があまる日', plan: ['m_ener', 'b_batt'], scenario: 'sunny' },
  ],
};

export interface CondResult { without: number; with: number; better: 'up' | 'down' | 'same'; lowerBetter: boolean; measure: string; unit: string; cost: number; upkeep: number }
/** With / without the link card under one condition, plus the card's cost and upkeep. */
export function experimentAt(id: string, condId: string): CondResult {
  const l = LINK_SPEC_MAP[id];
  const c = LINK_CONDS[id].find((x) => x.id === condId)!;
  const measure = c.measure ?? l.measure;
  const plus = [...c.plan, l.card];
  let a = 0; let b = 0; let lowerBetter = false; let unit = l.unit;
  if (l.region === 'stage01') {
    const cond = c.scenario === 'future' ? S1_FUTURE : {};
    if (measure === '毎月の維持費') { a = s1Simulate(c.plan).upkeep; b = s1Simulate(plus).upkeep; lowerBetter = true; }
    else { a = s1Simulate(c.plan, cond).eaten; b = s1Simulate(plus, cond).eaten; unit = '人分'; }
  } else if (l.region === 'stage02') {
    const sc = (c.scenario ?? 'normal') as S2Scenario;
    if (measure.startsWith('家庭')) { a = s2Simulate(c.plan, sc).homes; b = s2Simulate(plus, sc).homes; }
    else { a = s2Simulate(c.plan, sc).served; b = s2Simulate(plus, sc).served; }
  } else if (measure === '夜に使う電気') {
    a = totalUse(s3Demand(c.plan), 'night'); b = totalUse(s3Demand(plus), 'night'); lowerBetter = true;
  } else {
    const w = (c.scenario ?? 'cloudy_windy') as WeatherId;
    a = s3Simulate(c.plan, w).short; b = s3Simulate(plus, w).short; lowerBetter = true;
  }
  const card = S1_CARD_MAP[l.card] ?? S2_CARD_MAP[l.card] ?? S3_CARD_MAP[l.card];
  const d = b - a;
  return { without: a, with: b, better: d === 0 ? 'same' : (lowerBetter ? d < 0 : d > 0) ? 'up' : 'down', lowerBetter, measure, unit, cost: card?.cost ?? 0, upkeep: card?.upkeep ?? 0 };
}
/** What the child can conclude after trying ≥2 conditions (never "always better"). */
export function linkConclusion(id: string, tried: string[]): string | null {
  if (tried.length < 2) return null;
  const rs = tried.map((t) => ({ c: LINK_CONDS[id].find((x) => x.id === t)!, r: experimentAt(id, t) }));
  const gain = (r: CondResult) => (r.lowerBetter ? r.without - r.with : r.with - r.without);
  const best = [...rs].sort((a, b) => gain(b.r) - gain(a.r))[0];
  const none = rs.filter((x) => gain(x.r) <= 0);
  return `「${best.c.label}」のときに いちばん効いた（${best.r.without}→${best.r.with}）。${none.length ? `「${none.map((x) => x.c.label).join('・')}」では ほとんど変わらなかった。` : '条件によって効き方の大きさがちがった。'}使うかどうかは、そのときの弱いところと費用（${best.r.cost}ミラ・維持 ${best.r.upkeep}）で決めよう。`;
}
