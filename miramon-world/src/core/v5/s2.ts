// v5 第2ステージ「水の道をつくれ」: water experiment + infrastructure design + allocation. Pure functions.
// Fictional teaching model consistent with the map clues: river 120 (muddy), spring about 40 (clear), old pipes leak half.
import { star, type AxisResult, type Evaluation } from './eval';

export type S2Part = 'source' | 'clean' | 'pipe' | 'tank' | 'reuse' | 'use';
export const S2_PART_LABEL: Record<S2Part, string> = { source: '水源', clean: '浄水', pipe: '水道管', tank: 'タンク', reuse: '再利用', use: '使い方' };
/** quality: 3 = のめる, 2 = 畑・工場なら使える, 1 = にごり（そのままでは使えない） */
export interface S2Card {
  id: string; part: S2Part; label: string; effect: string; cost: number; upkeep: number; env: number;
  mon?: string; link?: string; group?: string;
  spring?: number; rain?: number; clean3?: number; clean2?: number; leakTo?: number; leakCut?: number;
  tank?: number; reuse?: number; farmCut?: number; truck3?: number; health?: number;
}
export const S2_BASE = { river: 120, leak: 0.5, budget: 110, homes: 40, farm: 30, factory: 20 };

export const S2_CARDS: S2Card[] = [
  { id: 'src_spring', part: 'source', label: 'わき水から管をひく', effect: 'のめる水 +40', cost: 10, upkeep: 1, env: 0, spring: 40 },
  { id: 'src_rain', part: 'source', label: '雨水タンクを屋根につける', effect: '畑・工場用の水 +20（雨の日だけ）', cost: 15, upkeep: 1, env: 1, rain: 20 },
  { id: 'cl_small', part: 'clean', label: '小さな浄水場', effect: '川の水を 40 のめる水に', cost: 30, upkeep: 4, env: -1, clean3: 40 },
  { id: 'cl_big', part: 'clean', label: '大きな浄水場', effect: '川の水を 80 のめる水に', cost: 55, upkeep: 8, env: -2, clean3: 80 },
  { id: 'cl_sand', part: 'clean', label: '砂のろ過池', effect: '川の水を 30 畑・工場用に（のめない）', cost: 10, upkeep: 1, env: 1, clean2: 30 },
  { id: 'm_aqua', part: 'clean', label: 'アクアモン：浄水', effect: '川の水を 60 のめる水に', cost: 20, upkeep: 2, env: 0, mon: 'aqua', clean3: 60 },
  { id: 'm_cure', part: 'clean', label: 'キュアモン：水質と健康のチェック', effect: '川の水を 20 のめる水に・体調をくずす人を早く見つける', cost: 15, upkeep: 1, env: 0, mon: 'cure', clean3: 20, health: 1 },
  { id: 'p_fix', part: 'pipe', label: '住民で水道管を修理', effect: 'もれ 50%→25%', cost: 20, upkeep: 2, env: 0, leakTo: 0.25 },
  { id: 'p_new', part: 'pipe', label: '新しい水道管にかえる', effect: 'もれ 50%→10%', cost: 45, upkeep: 1, env: -1, leakTo: 0.1 },
  { id: 'm_gear', part: 'pipe', label: 'ギアモン：管の修理', effect: 'もれ 50%→15%', cost: 20, upkeep: 1, env: 0, mon: 'gear', leakTo: 0.15 },
  { id: 'm_dro', part: 'pipe', label: 'ドロモン：空から管を見回る', effect: 'もれ −10%', cost: 10, upkeep: 1, env: 0, mon: 'dro', leakCut: 0.1 },
  { id: 'm_tech', part: 'pipe', label: 'テックモン：水の量を計るセンサー', effect: 'もれ −8%', cost: 10, upkeep: 1, env: 0, mon: 'tech', leakCut: 0.08 },
  { id: 't_tank', part: 'tank', label: '貯水タンク', effect: '雨が降らない週に のめる水 +25', cost: 20, upkeep: 1, env: 0, tank: 25 },
  { id: 'r_reuse', part: 'reuse', label: '使った水をきれいにして再利用', effect: '家庭で使った水の半分を 畑・工場へ', cost: 25, upkeep: 3, env: 2, reuse: 0.5 },
  { id: 'm_agri', part: 'use', label: 'アグリモン：水やりの時間を工夫', effect: '畑で使う水 −6', cost: 10, upkeep: 0, env: 1, mon: 'agri', farmCut: 6 },
  { id: 'm_coin', part: 'use', label: 'コインモン：維持費の計画', effect: '毎月の維持費 −3', cost: 5, upkeep: -3, env: 0, mon: 'coin' },
  // Mira-Link (optional)
  { id: 'l_link-tech', part: 'pipe', label: 'ミラリンク：IoTネットワーク', effect: 'もれ −8%（見回りは1つだけ有効）', cost: 10, upkeep: 1, env: 0, link: 'link-tech', leakCut: 0.08, group: 'watch' },
  { id: 'l_dro-gear', part: 'pipe', label: 'ミラリンク：設備点検', effect: 'もれ −6%・維持費 −1（見回りは1つだけ有効）', cost: 10, upkeep: -1, env: 0, link: 'dro-gear', leakCut: 0.06, group: 'watch' },
  { id: 'l_gear-tech', part: 'pipe', label: 'ミラリンク：ポンプの自動制御', effect: '水圧を調整して もれ −5%', cost: 10, upkeep: 0, env: 0, link: 'gear-tech', leakCut: 0.05 },
  { id: 'l_agri-aqua', part: 'use', label: 'ミラリンク：点滴かんがい', effect: '畑で使う水 −10', cost: 10, upkeep: 1, env: 1, link: 'agri-aqua', farmCut: 10 },
  { id: 'l_agri-seed', part: 'use', label: 'ミラリンク：かわきに強い品種', effect: '畑で使う水 −8', cost: 5, upkeep: 0, env: 1, link: 'agri-seed', farmCut: 8 },
  { id: 'l_cure-logi', part: 'use', label: 'ミラリンク：給水車で病院・家庭へ', effect: 'のめる水 10 を管を通さず届ける', cost: 15, upkeep: 2, env: -1, link: 'cure-logi', truck3: 10 },
  { id: 'l_cure-link', part: 'use', label: 'ミラリンク：遠くからの健康相談', effect: '体調の変化を早く見つける（住民への影響）', cost: 5, upkeep: 0, env: 0, link: 'cure-link', health: 1 },
  { id: 'l_coin-tech', part: 'use', label: 'ミラリンク：お金の管理アプリ', effect: '毎月の維持費 −3', cost: 5, upkeep: -3, env: 0, link: 'coin-tech' },
];
export const S2_CARD_MAP: Record<string, S2Card> = Object.fromEntries(S2_CARDS.map((c) => [c.id, c]));

export type S2Scenario = 'normal' | 'growth' | 'drought';
export const S2_SCENARIO: Record<S2Scenario, { label: string; text: string; riverMul: number; spring: number; rain: number; homes: number; dry: boolean }> = {
  normal: { label: 'ふだんの週', text: '川 120・わき水 40・ときどき雨', riverMul: 1, spring: 1, rain: 1, homes: 40, dry: false },
  growth: { label: '人口がふえた', text: '家庭で使う水が 40→52（村に家族が引っこしてきた）', riverMul: 1, spring: 1, rain: 1, homes: 52, dry: false },
  drought: { label: '雨が降らない週', text: '川の水が 4割に、わき水が 30 に、雨水は 0', riverMul: 0.4, spring: 0.75, rain: 0, homes: 40, dry: true },
};
export type S2Order = 'farm' | 'factory';

export interface S2Flow {
  scenario: S2Scenario;
  drink: number; other: number; leak: number; lost: number;
  homesNeed: number; farmNeed: number; factoryNeed: number;
  homes: number; farm: number; factory: number; reuse: number; tankUsed: number;
  served: number; need: number; cost: number; upkeep: number; env: number; health: number;
  /** what limited the flow most */
  weak: S2Part;
}

export function s2Valid(ids: string[], owned?: (id: string) => boolean, links?: string[]): { ok: boolean; why?: string } {
  const mons = new Set<string>();
  let pipes = 0;
  for (const id of ids) {
    const c = S2_CARD_MAP[id];
    if (!c) return { ok: false, why: '不明なカード' };
    if (c.mon) { if (owned && !owned(c.mon)) return { ok: false, why: 'まだ仲間じゃない' }; if (mons.has(c.mon)) return { ok: false, why: '同じミラモンは1つの仕事だけ' }; mons.add(c.mon); }
    if (c.link && links && !links.includes(c.link)) return { ok: false, why: 'まだ発見していないミラリンク' };
    if (c.leakTo !== undefined) pipes++;
  }
  if (pipes > 1) return { ok: false, why: '水道管の工事は1つだけ選べる' };
  return { ok: true };
}

export function s2Simulate(ids: string[], scenario: S2Scenario = 'normal', order: S2Order = 'farm'): S2Flow {
  const sc = S2_SCENARIO[scenario];
  const cards = [...new Set(ids)].map((id) => S2_CARD_MAP[id]).filter(Boolean);
  const sum = (k: keyof S2Card) => cards.reduce((a, c) => a + (typeof c[k] === 'number' ? (c[k] as number) : 0), 0);
  const river = Math.round(S2_BASE.river * sc.riverMul);
  const clean3Cap = sum('clean3');
  const purified = Math.min(river, clean3Cap);
  const sand = Math.min(river - purified, sum('clean2'));
  const spring = Math.round(sum('spring') * sc.spring);
  const rain = Math.round(sum('rain') * sc.rain);
  // leak: one pipe project, watch devices (one per group) stack
  const pipe = cards.find((c) => c.leakTo !== undefined);
  const groups = new Set<string>();
  let cut = 0;
  for (const c of cards) if (c.leakCut) { if (c.group) { if (groups.has(c.group)) continue; groups.add(c.group); } cut += c.leakCut; }
  const leak = Math.max(0.05, (pipe?.leakTo ?? S2_BASE.leak) - cut);
  const drinkIn = spring + purified;
  const otherIn = sand + rain;
  const drinkPiped = Math.floor(drinkIn * (1 - leak));
  const otherPiped = Math.floor(otherIn * (1 - leak));
  const tankUsed = sc.dry ? sum('tank') : 0;
  const truck = sum('truck3');
  const drink = drinkPiped + tankUsed + truck;
  const homesNeed = sc.homes;
  const farmNeed = Math.max(10, S2_BASE.farm - sum('farmCut'));
  const factoryNeed = S2_BASE.factory;
  const homes = Math.min(drink, homesNeed);
  const reuse = Math.floor(homes * sum('reuse'));
  let pool = drink - homes + otherPiped + reuse;
  const give = (need: number) => { const g = Math.min(pool, need); pool -= g; return g; };
  let farm = 0; let factory = 0;
  if (order === 'farm') { farm = give(farmNeed); factory = give(factoryNeed); } else { factory = give(factoryNeed); farm = give(farmNeed); }
  const need = homesNeed + farmNeed + factoryNeed;
  const served = homes + farm + factory;
  const lost = drinkIn + otherIn - drinkPiped - otherPiped;
  let weak: S2Part = 'use';
  if (drinkIn === 0) weak = 'clean';
  else if (leak >= 0.3) weak = 'pipe';
  else if (homes < homesNeed) weak = sc.dry && !tankUsed ? 'tank' : 'clean';
  else if (served < need) weak = reuse ? 'source' : 'reuse';
  return {
    scenario, drink, other: otherPiped + reuse, leak, lost, homesNeed, farmNeed, factoryNeed, homes, farm, factory, reuse, tankUsed,
    served, need, cost: cards.reduce((a, c) => a + c.cost, 0), upkeep: Math.max(0, cards.reduce((a, c) => a + c.upkeep, 0)), env: cards.reduce((a, c) => a + c.env, 0), health: sum('health'), weak,
  };
}

/** Key: every home gets drinking water and at least 80% of all needs are met, within budget. */
export const s2Solved = (f: S2Flow) => f.homes >= f.homesNeed && f.served >= Math.ceil(f.need * 0.8);

export function s2Stakeholders(f: S2Flow) {
  return [
    { who: '家庭', ok: f.homes >= f.homesNeed, text: f.homes >= f.homesNeed ? `のめる水 ${f.homes}／${f.homesNeed}。安心して飲める` : `のめる水が ${f.homesNeed - f.homes} 足りない。にごった水を飲む人が出る` },
    { who: '畑', ok: f.farm >= f.farmNeed, text: `${f.farm}／${f.farmNeed}${f.farm < f.farmNeed ? '。作物がかれる心配' : ''}` },
    { who: '工場', ok: f.factory >= f.factoryNeed, text: `${f.factory}／${f.factoryNeed}${f.factory < f.factoryNeed ? '。作業を止める日が出る' : ''}` },
  ];
}

export function s2Evaluate(ids: string[], order: S2Order = 'farm', scenario: S2Scenario = 'normal'): Evaluation & { flow: S2Flow; future: S2Flow[] } {
  const f = s2Simulate(ids, scenario, order);
  const fut = (['growth', 'drought'] as S2Scenario[]).filter((x) => x !== scenario).map((x) => s2Simulate(ids, x, order));
  const people = s2Stakeholders(f);
  const ok = people.filter((p) => p.ok).length + (f.health && f.homes >= f.homesNeed ? 1 : 0);
  const futOk = fut.filter(s2Solved).length;
  const axes: AxisResult[] = [
    { axis: 'solve', stars: s2Solved(f) ? (f.served >= f.need ? 3 : 2) : 1, why: `家庭 ${f.homes}／${f.homesNeed}・ぜんぶで ${f.served}／${f.need}` },
    { axis: 'cost', stars: star(f.cost, 90, 70, true), why: `${f.cost}／${S2_BASE.budget}ミラ` },
    { axis: 'people', stars: star(ok, 2, 3), why: people.filter((p) => !p.ok).map((p) => `${p.who}：${p.text}`).join('／') || `家庭・畑・工場とも足りている${f.health ? '・健康チェックで安心' : ''}` },
    { axis: 'future', stars: (futOk === fut.length ? 3 : futOk ? 2 : 1) as 1 | 2 | 3, why: fut.map((x) => `${S2_SCENARIO[x.scenario].label}：${s2Solved(x) ? 'だいじょうぶ' : `足りない（家庭 ${x.homes}／${x.homesNeed}・全体 ${x.served}／${x.need}）`}`).join('／') },
    { axis: 'env', stars: star(f.env - Math.floor(f.lost / 20), 0, 2), why: `自然へのえいきょう ${f.env >= 0 ? '+' : ''}${f.env}・もれてむだになる水 ${f.lost}` },
    { axis: 'sustain', stars: star(f.upkeep, 12, 7, true), why: `毎月の維持費 ${f.upkeep}ミラ` },
  ];
  return { axes, pass: s2Solved(f) && f.cost <= S2_BASE.budget, overBudget: f.cost > S2_BASE.budget, flow: f, future: fut };
}

// ------------------------------------------------------------------ water experiment (lab step)
export interface Sample { id: string; label: string; look: string; amount: string; quality: 1 | 2 | 3; test: string }
export const S2_SAMPLES: Sample[] = [
  { id: 'river', label: '川の水', look: '茶色くにごっている', amount: '120（多い）', quality: 1, test: 'にごり：多い／においあり。このままでは飲めない' },
  { id: 'spring', label: 'わき水', look: 'すきとおっている', amount: '40（少ない）', quality: 3, test: 'この世界では水質検査ずみ：飲み水の基準に合う。でも量が少ない' },
  { id: 'rain', label: '雨水', look: 'ほぼ とうめい', amount: '雨の日だけ 20', quality: 2, test: '見た目はとうめいでも、検査ではごみが入っている。飲み水の基準に合わない。畑や工場なら使える' },
];
/** Purification steps; the player orders them (several orders are tried in the experiment). */
export const S2_STEPS = [
  { id: 'settle', label: 'しずめる（ちんでん）', why: '大きなどろを底にしずめる' },
  { id: 'filter', label: 'こす（ろか）', why: '砂や布で こまかいごみを取る' },
  { id: 'disinfect', label: '消毒する', why: '目に見えない菌をへらす' },
];
/** Result of an order: 3 = drinkable. The right order is settle→filter→disinfect; others clog or leave mud. */
export function purifyOrder(order: string[]): { quality: 1 | 2 | 3; text: string } {
  const key = order.join('>');
  if (key === 'settle>filter>disinfect') return { quality: 3, text: 'すきとおった水になり、菌もへった。水質検査（この世界の設定）で基準に合えば、飲み水として送れる。' };
  if (order[0] === 'filter') return { quality: 1, text: '大きなどろで フィルターがすぐつまってしまった。先にどろをしずめよう。' };
  if (order[0] === 'disinfect') return { quality: 1, text: 'どろが多いと消毒がききにくい。にごったまま。' };
  return { quality: 2, text: 'どろはへったけど、消毒の前にこさないと ごみが残る。' };
}
