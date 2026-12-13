// v5 第1ステージ「消えた食料のなぞ」: detective investigation + food-flow (logistics) simulation. Pure functions.
// Numbers are a fictional teaching model, chosen to match the clues already on the map:
// water 60, farm 60, storage keeps 80% (cold room 30 + room-temperature 60%), delivery 70, market arrivals 48.
import { AXIS_LABEL, star, type AxisResult, type Evaluation } from './eval';

export type S1Node = 'water' | 'farm' | 'store' | 'truck' | 'market';
export const S1_NODE_LABEL: Record<S1Node, string> = { water: '水', farm: '畑', store: '倉庫', truck: '配送', market: '市場' };

export const S1_BASE = { water: 60, farm: 60, cold: 30, roomKeep: 0.6, truck: 70, discard: 0.1, demand: 100, budget: 120 };
export const S1_GOAL = 80; // eaten portions for ★2 (= key)
export const S1_GOAL3 = 95;

export interface S1Card {
  id: string;
  node: S1Node;
  label: string;
  /** what it does (shown on the card; must match the numbers below) */
  effect: string;
  cost: number;
  /** monthly upkeep (継続可能性) */
  upkeep: number;
  /** nature (+ good / − bad) */
  env: number;
  /** a Miramon must be on the team (each Miramon can do one job) */
  mon?: string;
  /** a Mira-Link that must be discovered */
  link?: string;
  water?: number; farm?: number; cold?: number; roomKeep?: number; truck?: number; direct?: number; discard?: number;
  /** water needed per portion is multiplied by this (drought-tolerant variety) */
  waterNeed?: number;
  /** who benefits (住民への影響) */
  jobs?: number;
}

export const S1_CARDS: S1Card[] = [
  // water
  { id: 'w_pump', node: 'water', label: 'ポンプを新しくする', effect: '水 +25', cost: 30, upkeep: 4, env: -1, water: 25 },
  { id: 'w_pond', node: 'water', label: 'ため池をつくる（雨水をためる）', effect: '水 +15・雨が少ない年にも強い', cost: 20, upkeep: 1, env: 1, water: 15 },
  { id: 'm_aqua', node: 'water', label: 'アクアモン：水路をつなぐ', effect: '水 +30', cost: 15, upkeep: 1, env: 0, mon: 'aqua', water: 30 },
  { id: 'm_ener_w', node: 'water', label: 'エネルモン：電動ポンプ', effect: '水 +25', cost: 15, upkeep: 2, env: -1, mon: 'ener', water: 25 },
  // farm
  { id: 'f_hire', node: 'farm', label: '収穫を手伝う人をやとう', effect: '畑 +25・地域の仕事がふえる', cost: 30, upkeep: 6, env: 0, farm: 25, jobs: 1 },
  { id: 'f_expand', node: 'farm', label: '森を切って畑を広げる', effect: '畑 +30', cost: 25, upkeep: 2, env: -3, farm: 30 },
  { id: 'm_agri', node: 'farm', label: 'アグリモン：作付けの計画', effect: '畑 +25', cost: 15, upkeep: 1, env: 0, mon: 'agri', farm: 25 },
  { id: 'm_tech', node: 'farm', label: 'テックモン：作業の自動化', effect: '畑 +25', cost: 20, upkeep: 2, env: 0, mon: 'tech', farm: 25 },
  { id: 'm_seed', node: 'farm', label: 'シードモン：少ない水で育つ品種', effect: '畑 +15・必要な水が 2割 へる', cost: 15, upkeep: 0, env: 1, mon: 'seed', farm: 15, waterNeed: 0.8 },
  { id: 'm_dro', node: 'farm', label: 'ドロモン：空から畑を見回る', effect: '畑 +15', cost: 10, upkeep: 1, env: 0, mon: 'dro', farm: 15 },
  // storage
  { id: 's_fridge', node: 'store', label: '冷蔵室をふやす', effect: '冷蔵室 +30', cost: 35, upkeep: 5, env: -1, cold: 30 },
  { id: 's_fifo', node: 'store', label: '古いものから先に出す', effect: '冷蔵室に入らない分の残る割合 60%→75%', cost: 5, upkeep: 0, env: 1, roomKeep: 0.15 },
  { id: 'm_friz', node: 'store', label: 'フリズモン：冷やして保存', effect: '冷蔵室 +40', cost: 15, upkeep: 1, env: 0, mon: 'friz', cold: 40 },
  { id: 'm_ener_s', node: 'store', label: 'エネルモン：冷蔵室の電気', effect: '冷蔵室 +20', cost: 15, upkeep: 2, env: -1, mon: 'ener', cold: 20 },
  // delivery
  { id: 'd_truck', node: 'truck', label: 'トラックをふやす', effect: '配送 +20', cost: 25, upkeep: 4, env: -2, truck: 20 },
  { id: 'd_direct', node: 'truck', label: '朝どれ直送（畑→市場）', effect: '15人分を倉庫を通さず届ける', cost: 10, upkeep: 1, env: 1, direct: 15 },
  { id: 'm_logi', node: 'truck', label: 'ロジモン：配送ルートの計画', effect: '配送 +30', cost: 15, upkeep: 1, env: 1, mon: 'logi', truck: 30 },
  // market
  { id: 'k_outlet', node: 'market', label: '形が悪くても売る（訳あり・加工）', effect: '市場ですてる量 1割→2%', cost: 5, upkeep: 0, env: 1, discard: -0.08 },
  { id: 'm_coin', node: 'market', label: 'コインモン：売れ残りを値引きして売る', effect: '市場ですてる量 −5%・値段が下がる', cost: 10, upkeep: 0, env: 1, mon: 'coin', discard: -0.05 },
  // Mira-Link (optional; never required)
  { id: 'l_agri-aqua', node: 'water', label: 'ミラリンク：かんがい（灌漑）', effect: '水 +20', cost: 10, upkeep: 1, env: 0, link: 'agri-aqua', water: 20 },
  { id: 'l_agri-tech', node: 'farm', label: 'ミラリンク：スマート農業', effect: '畑 +15', cost: 10, upkeep: 1, env: 0, link: 'agri-tech', farm: 15 },
  { id: 'l_agri-seed', node: 'farm', label: 'ミラリンク：品種を選ぶ農業', effect: '必要な水が 1割 へる', cost: 5, upkeep: 0, env: 1, link: 'agri-seed', waterNeed: 0.9 },
  { id: 'l_ener-friz', node: 'store', label: 'ミラリンク：冷蔵保存', effect: '冷蔵室に入らない分の残る割合 +15%', cost: 10, upkeep: 1, env: 0, link: 'ener-friz', roomKeep: 0.15 },
  { id: 'l_friz-logi', node: 'truck', label: 'ミラリンク：コールドチェーン', effect: '冷やしたまま 20人分を直送', cost: 10, upkeep: 1, env: 0, link: 'friz-logi', direct: 20 },
  { id: 'l_coin-tech', node: 'market', label: 'ミラリンク：お金の管理アプリ', effect: '毎月の維持費 −3', cost: 5, upkeep: -3, env: 0, link: 'coin-tech' },
];
export const S1_CARD_MAP: Record<string, S1Card> = Object.fromEntries(S1_CARDS.map((c) => [c.id, c]));

export interface S1Cond { demand?: number; waterMul?: number; /** v5.1 transfer: a truck is broken (−20) etc. */ truckAdd?: number }
export interface S1Flow {
  water: number; produced: number; cold: number; room: number; stored: number; direct: number;
  delivered: number; discarded: number; eaten: number;
  /** losses along the way */
  lossFarm: number; lossStore: number; lossTruck: number; lossMarket: number;
  bottleneck: S1Node;
  cost: number; upkeep: number; env: number; jobs: number;
  demand: number;
}

/** Cards that cannot be used together: one Miramon does one job. */
export function s1Valid(ids: string[], owned?: (id: string) => boolean, links?: string[]): { ok: boolean; why?: string } {
  const mons = new Set<string>();
  for (const id of ids) {
    const c = S1_CARD_MAP[id];
    if (!c) return { ok: false, why: '不明なカード' };
    if (c.mon) {
      if (owned && !owned(c.mon)) return { ok: false, why: `${c.label.split('：')[0]}はまだ仲間じゃない` };
      if (mons.has(c.mon)) return { ok: false, why: '同じミラモンは1つの仕事だけ' };
      mons.add(c.mon);
    }
    if (c.link && links && !links.includes(c.link)) return { ok: false, why: 'まだ発見していないミラリンク' };
  }
  return { ok: true };
}

export function s1Simulate(ids: string[], cond: S1Cond = {}): S1Flow {
  const cards = [...new Set(ids)].map((id) => S1_CARD_MAP[id]).filter(Boolean);
  const sum = (k: keyof S1Card) => cards.reduce((a, c) => a + (typeof c[k] === 'number' ? (c[k] as number) : 0), 0);
  const need = cards.reduce((a, c) => a * (c.waterNeed ?? 1), 1);
  const demand = cond.demand ?? S1_BASE.demand;
  const water = Math.round((S1_BASE.water + sum('water')) * (cond.waterMul ?? 1));
  const farmCap = S1_BASE.farm + sum('farm');
  const grow = Math.floor(water / need);
  const produced = Math.min(grow, farmCap);
  const truckCap = Math.max(0, S1_BASE.truck + sum('truck') + (cond.truckAdd ?? 0));
  const directWant = Math.min(sum('direct'), produced);
  const direct = Math.min(directWant, truckCap);
  const toStore = produced - direct;
  const coldCap = S1_BASE.cold + sum('cold');
  const keep = Math.min(0.95, S1_BASE.roomKeep + sum('roomKeep'));
  const cold = Math.min(toStore, coldCap);
  const room = Math.floor((toStore - cold) * keep);
  const stored = cold + room;
  const fromStore = Math.min(stored, truckCap - direct);
  const arrived = Math.min(direct + fromStore, demand);
  const discard = Math.max(0, S1_BASE.discard + sum('discard'));
  const discarded = Math.round(arrived * discard);
  const eaten = arrived - discarded;
  const lossStore = toStore - stored;
  const lossTruck = stored - fromStore; // food that waits in the warehouse and spoils
  const lossMarket = discarded + (direct + fromStore - arrived);
  const lossFarm = 0;
  // bottleneck: the step that limits the flow most (checked from upstream)
  let bottleneck: S1Node = 'market';
  if (produced < Math.min(demand, truckCap) * 0.95) bottleneck = grow <= farmCap ? 'water' : 'farm';
  else if (lossStore >= 8 && lossStore >= lossTruck) bottleneck = 'store';
  else if (lossTruck >= 5 || (direct + fromStore >= truckCap && arrived < demand)) bottleneck = 'truck';
  const cost = cards.reduce((a, c) => a + c.cost, 0);
  const upkeep = Math.max(0, cards.reduce((a, c) => a + c.upkeep, 0));
  const env = cards.reduce((a, c) => a + c.env, 0);
  const jobs = sum('jobs');
  return { water, produced, cold, room, stored, direct, delivered: direct + fromStore, discarded, eaten, lossFarm, lossStore, lossTruck, lossMarket, bottleneck, cost, upkeep, env, jobs, demand };
}

/** Bad year for 将来への備え: 2割 more people, 2割 less rain. */
export const S1_FUTURE: S1Cond = { demand: 120, waterMul: 0.8 };

export function s1Stakeholders(f: S1Flow, ids: string[]) {
  const wasteRate = f.produced ? (f.lossStore + f.lossTruck) / f.produced : 0;
  const cheap = ids.includes('m_coin') || ids.includes('k_outlet');
  return [
    { who: '農家', ok: f.produced >= 80 && wasteRate < 0.15, text: f.produced < 80 ? `つくれるのは ${f.produced}人分。水か畑が足りない` : wasteRate >= 0.15 ? `せっかくつくった野菜の ${Math.round(wasteRate * 100)}% が傷んでしまう` : `${f.produced}人分つくって、ほとんど届いている` },
    { who: '物流（配送センター）', ok: f.lossTruck < 5, text: f.lossTruck >= 5 ? `運びきれずに ${f.lossTruck}人分が倉庫で待っている` : `運べる量 ${S1_BASE.truck}＋α で、ほぼ運べている` },
    { who: 'お店（市場）', ok: f.discarded <= 3, text: f.discarded > 3 ? `形が悪い野菜など ${f.discarded}人分をすてている` : 'すてる量が少ない' },
    { who: '消費者（住民）', ok: f.eaten >= S1_GOAL, text: `${f.demand}人のうち ${f.eaten}人分 食べられる${cheap ? '・値段が下がった' : f.eaten < S1_GOAL ? '・品不足で値段が高い' : ''}` },
  ];
}

export function s1Evaluate(ids: string[]): Evaluation & { flow: S1Flow; future: S1Flow } {
  const f = s1Simulate(ids);
  const fut = s1Simulate(ids, S1_FUTURE);
  const people = s1Stakeholders(f, ids);
  const okPeople = people.filter((p) => p.ok).length;
  const loss = f.lossStore + f.lossTruck + f.lossMarket;
  const ecoScore = f.env - Math.floor(loss / 10);
  const futRate = fut.eaten / fut.demand;
  const axes: AxisResult[] = [
    { axis: 'solve', stars: star(f.eaten, S1_GOAL, S1_GOAL3), why: `食べられる量 ${f.eaten}／${f.demand}人分（目標 ${S1_GOAL}）` },
    { axis: 'cost', stars: star(f.cost, 100, 80, true), why: `${f.cost}／${S1_BASE.budget}ミラ` },
    { axis: 'people', stars: star(okPeople, 3, 4), why: people.filter((p) => !p.ok).map((p) => `${p.who}：${p.text}`).join('／') || '4つの立場とも大きく困っていない' },
    { axis: 'future', stars: star(futRate, 0.7, 0.8), why: `人が2割ふえ雨が2割へった年：${fut.eaten}／${fut.demand}人分` },
    { axis: 'env', stars: star(ecoScore, 0, 3), why: `自然へのえいきょう ${f.env >= 0 ? '+' : ''}${f.env}・食品ロス ${loss}人分` },
    { axis: 'sustain', stars: star(f.upkeep, 12, 6, true), why: `毎月の維持費 ${f.upkeep}ミラ` },
  ];
  return { axes, pass: f.eaten >= S1_GOAL && f.cost <= S1_BASE.budget, overBudget: f.cost > S1_BASE.budget, flow: f, future: fut };
}
export const s1AxisText = (a: AxisResult) => `${AXIS_LABEL[a.axis]} ${'★'.repeat(a.stars)}${'☆'.repeat(3 - a.stars)}`;

// ------------------------------------------------------------------ investigation (detective)
export interface Testimony { id: string; site: S1Node | 'home'; who: string; view: string; text: string; /** a claim that may be wrong */ claim?: string }
export interface DataCard { id: string; site: S1Node | 'home'; title: string; text: string; value?: string; clue?: string }
export interface Conflict { id: string; a: string; b: string; question: string; /** data cards that settle it */ settle: string[]; answer: string }

export const S1_SITES: { id: S1Node | 'home'; label: string; icon: string }[] = [
  { id: 'farm', label: '畑', icon: 'leaf' },
  { id: 'store', label: '倉庫', icon: 'box' },
  { id: 'truck', label: '配送センター', icon: 'truck' },
  { id: 'market', label: '市場', icon: 'shop' },
  { id: 'home', label: '住民の家', icon: 'home' },
];
export const S1_TESTIMONY: Testimony[] = [
  { id: 't_farmer', site: 'farm', who: '農家のゴロウさん', view: '農家', text: '水が来ないから作物が育たない。人手も足りなくて、60人分つくるのがやっとだ。トラックも足りないんじゃないか？', claim: 'トラックが足りない' },
  { id: 't_keeper', site: 'store', who: '倉庫番のサエさん', view: '物流', text: '冷蔵室がせまくて、入りきらない野菜は常温の棚に置くしかないの。そっちはすぐ傷んじゃう。' },
  { id: 't_driver', site: 'truck', who: '配送係のジン', view: '物流', text: 'トラックは毎日 空きがあるよ！ 運ぶ野菜が少ないんだ。畑がもっとつくればいいのに。', claim: '畑がつくらないのが悪い' },
  { id: 't_shop', site: 'market', who: '八百屋のミドリさん', view: 'お店', text: '入ってくる野菜が少ないうえに、形の悪いものはお客さんが買わないから、すててしまうの。' },
  { id: 't_grandma', site: 'home', who: 'ウメおばあちゃん', view: '消費者', text: '野菜が高くなって、前みたいに買えないのよ。みんながたくさん食べるようになったのかねえ。', claim: 'みんながたくさん食べる' },
];
export const S1_DATA: DataCard[] = [
  { id: 'd_water', site: 'farm', title: '水源の記録', text: '畑へ送れる水：60人分の作物を育てる量', value: '水 60', clue: 'e_water60' },
  { id: 'd_farm', site: 'farm', title: '畑の記録', text: '今の人手でつくれる量：60人分', value: '畑 60', clue: 'e_farm60' },
  { id: 'd_cold', site: 'store', title: '倉庫の温度計', text: '冷蔵室に入るのは 30人分。入らない分は常温で、6割しか残らない', value: '冷蔵 30・常温 60%', clue: 'e_retention' },
  { id: 'd_truck', site: 'truck', title: '配送の運行表', text: '1日に運べる量：70人分。今日運んだ量：48人分', value: '配送 70（使ったのは 48）', clue: 'e_delivery70' },
  { id: 'd_shelf', site: 'market', title: '市場の入荷と廃棄', text: '入荷 48人分。そのうち 5人分（約1割）は形が悪くてすてた', value: '入荷 48・すてた 5', clue: 'e_shelf' },
  { id: 'd_eat', site: 'home', title: '家庭の食事の記録', text: '1人が食べる量は 去年と同じ。100人が暮らしている', value: '必要 100人分' },
  { id: 'd_price', site: 'market', title: '値札の記録', text: 'この1か月で、野菜の値段が少しずつ上がっている', value: '値段 ↑', clue: 'e_pricelog' },
];
export const S1_CONFLICTS: Conflict[] = [
  { id: 'c_truck', a: 't_farmer', b: 't_driver', question: '農家は「トラックが足りない」、配送係は「トラックには空きがある」。どちらが正しいか、どの数字で確かめる？', settle: ['d_truck'], answer: '運べるのは 70、運んだのは 48。今はトラックに空きがある。ただし、つくる量がふえると 70 で止まる（あとで足りなくなる）。' },
  { id: 'c_farm', a: 't_driver', b: 't_farmer', question: '配送係は「畑がもっとつくればいい」。でも農家は「水と人手が足りない」。どの数字で確かめる？', settle: ['d_water', 'd_farm'], answer: '水 60・畑 60 のどちらも 60 で止まっている。畑だけ、水だけをふやしても 60 のまま。' },
  { id: 'c_eat', a: 't_grandma', b: 't_shop', question: 'おばあちゃんは「みんながたくさん食べるようになった」と思っている。本当？ どの記録で確かめる？', settle: ['d_eat', 'd_shelf'], answer: '食べる量は去年と同じ。足りないのは、届く量が 48 に減っているから。' },
];

// ------------------------------------------------------------------ causal map (free arrows)
export interface MapCard { id: string; text: string; kind: 'cause' | 'middle' | 'problem' | 'distractor' }
export const S1_MAP_CARDS: MapCard[] = [
  { id: 'rain', text: '雨が少ない', kind: 'cause' },
  { id: 'water', text: '畑の水が足りない', kind: 'middle' },
  { id: 'labor', text: '人手が足りない', kind: 'cause' },
  { id: 'grow', text: 'つくれる量が少ない', kind: 'middle' },
  { id: 'cold', text: '冷蔵室がせまい', kind: 'cause' },
  { id: 'spoil', text: '倉庫で傷む', kind: 'middle' },
  { id: 'ugly', text: '形の悪い野菜をすてる', kind: 'cause' },
  { id: 'few', text: '店に並ぶ量が少ない', kind: 'problem' },
  { id: 'price', text: '値段が上がる', kind: 'problem' },
  { id: 'cantbuy', text: '買えない人がいる', kind: 'problem' },
  { id: 'eatmore', text: 'みんながたくさん食べる', kind: 'distractor' },
];
/** True arrows and the data card that proves each. Shortcuts (skipping a middle step) are accepted as "ok but rough". */
export const S1_TRUE_ARROWS: { from: string; to: string; proof: string }[] = [
  { from: 'rain', to: 'water', proof: 'd_water' },
  { from: 'water', to: 'grow', proof: 'd_water' },
  { from: 'labor', to: 'grow', proof: 'd_farm' },
  { from: 'grow', to: 'few', proof: 'd_farm' },
  { from: 'cold', to: 'spoil', proof: 'd_cold' },
  { from: 'spoil', to: 'few', proof: 'd_cold' },
  { from: 'ugly', to: 'few', proof: 'd_shelf' },
  { from: 'few', to: 'price', proof: 'd_price' },
  { from: 'price', to: 'cantbuy', proof: 'd_price' },
  { from: 'few', to: 'cantbuy', proof: 'd_shelf' },
];

export type ArrowVerdict = 'proven' | 'needProof' | 'shortcut' | 'noEvidence';
/** Reachability in the true graph (for shortcut arrows like 雨→店に並ぶ量). */
function reach(trueArrows: { from: string; to: string }[], a: string, b: string): boolean {
  const seen = new Set<string>([a]);
  const q = [a];
  while (q.length) {
    const x = q.shift()!;
    for (const e of trueArrows) if (e.from === x && !seen.has(e.to)) { if (e.to === b) return true; seen.add(e.to); q.push(e.to); }
  }
  return false;
}
export function judgeArrow(trueArrows: { from: string; to: string; proof: string }[], from: string, to: string, found: string[]): ArrowVerdict {
  const t = trueArrows.find((e) => e.from === from && e.to === to);
  if (t) return found.includes(t.proof) ? 'proven' : 'needProof';
  if (reach(trueArrows, from, to)) return 'shortcut';
  return 'noEvidence';
}
export interface MapCheck { proven: number; shortcut: number; needProof: number; noEvidence: number; /** each root cause connected (directly or not) to the problem */ rootsLinked: string[]; ready: boolean }
/** The map is "ready" when at least 3 different root causes are linked to 店に並ぶ量が少ない by proven/shortcut arrows. */
export function checkMap(trueArrows: { from: string; to: string; proof: string }[], arrows: { from: string; to: string }[], found: string[], roots: string[], problem: string, need = 3): MapCheck {
  const c = { proven: 0, shortcut: 0, needProof: 0, noEvidence: 0 };
  const good: { from: string; to: string }[] = [];
  for (const a of arrows) {
    const v = judgeArrow(trueArrows, a.from, a.to, found);
    c[v]++;
    if (v === 'proven' || v === 'shortcut') good.push(a);
  }
  const rootsLinked = roots.filter((r) => r === problem || reach(good, r, problem));
  return { ...c, rootsLinked, ready: rootsLinked.length >= need };
}
export const S1_ROOTS = ['rain', 'labor', 'cold', 'ugly'];
