// v5.1 第1地域「食料探偵」: field investigation on the map (the child chooses where to go and what to look at),
// a reasoning board where every arrow carries the records the child chose (verified on demand, not coloured at once),
// a one-time transfer day (a broken truck) and reference plans for comparison. Numbers come from s1.ts (unchanged).
import { S1_DATA, S1_MAP_CARDS, S1_TESTIMONY, S1_TRUE_ARROWS, s1Simulate, s1Valid, S1_CARD_MAP, type S1Cond, type S1Node } from './s1';

export type SiteId = Exclude<S1Node, 'water'> | 'home';
/** Things to tap inside each site scene (positions in % of the 16:9 scene art). */
export interface Spot { id: string; site: SiteId; label: string; x: number; y: number; testimony?: string; data?: string; look?: string }
export const S1_SPOTS: Spot[] = [
  { id: 'farm_person', site: 'farm', label: 'ゴロウさん（農家）', x: 20, y: 48, testimony: 't_farmer' },
  { id: 'farm_channel', site: 'farm', label: 'かわいた水路', x: 80, y: 74, data: 'd_water' },
  { id: 'farm_board', site: 'farm', label: '畑の記録板', x: 56, y: 40, data: 'd_farm' },
  { id: 'store_person', site: 'store', label: 'サエさん（倉庫番）', x: 18, y: 30, testimony: 't_keeper' },
  { id: 'store_cold', site: 'store', label: '冷蔵室の温度計', x: 70, y: 42, data: 'd_cold' },
  { id: 'store_room', site: 'store', label: '常温の棚の箱', x: 30, y: 72, look: '常温の棚の野菜は しなびて、いくつか傷んでいる。冷蔵室の中の野菜は しゃきっとしている。' },
  { id: 'truck_person', site: 'truck', label: 'ジン（配送係）', x: 84, y: 30, testimony: 't_driver' },
  { id: 'truck_sheet', site: 'truck', label: '配送の運行表', x: 70, y: 68, data: 'd_truck' },
  { id: 'truck_bed', site: 'truck', label: 'トラックの荷台', x: 34, y: 56, look: '荷台には まだすき間がある。きょうは 48人分しか積んでいない。' },
  { id: 'market_person', site: 'market', label: 'ミドリさん（八百屋）', x: 64, y: 34, testimony: 't_shop' },
  { id: 'market_box', site: 'market', label: '入荷と廃棄の札', x: 42, y: 78, data: 'd_shelf' },
  { id: 'market_price', site: 'market', label: '値札', x: 88, y: 80, data: 'd_price' },
  { id: 'home_person', site: 'home', label: 'ウメおばあちゃん', x: 36, y: 40, testimony: 't_grandma' },
  { id: 'home_note', site: 'home', label: '家庭の食事の記録', x: 50, y: 80, data: 'd_eat' },
];
export const SITE_INFO: Record<SiteId, { label: string; icon: string; map: [number, number]; art: string }> = {
  farm: { label: '畑', icon: 'leaf', map: [16, 30], art: 'v5.s1.site.farm' },
  store: { label: '倉庫', icon: 'box', map: [40, 62], art: 'v5.s1.site.store' },
  truck: { label: '配送センター', icon: 'truck', map: [62, 32], art: 'v5.s1.site.truck' },
  market: { label: '市場', icon: 'shop', map: [84, 62], art: 'v5.s1.site.market' },
  home: { label: '住民の家', icon: 'home', map: [64, 84], art: 'v5.s1.site.home' },
};
export const SITE_ORDER: SiteId[] = ['farm', 'store', 'truck', 'market', 'home'];
/** Why the child went to a place first (recorded in the notebook; any answer is fine). */
export const WHY_FIRST = [
  { id: 'hypo', label: '最初の仮説を確かめたい' },
  { id: 'voice', label: 'そこにいる人の話を聞きたい' },
  { id: 'data', label: '数字の記録を見たい' },
  { id: 'flow', label: '食べ物の流れの はじめから順に' },
  { id: 'near', label: 'なんとなく・近いから' },
];
export const siteOfCard = (id: string): SiteId | undefined => (S1_DATA.find((d) => d.id === id)?.site ?? S1_TESTIMONY.find((t) => t.id === id)?.site) as SiteId | undefined;
export const cardTitle = (id: string) => S1_DATA.find((d) => d.id === id)?.title ?? S1_TESTIMONY.find((t) => t.id === id)?.who ?? id;

// ------------------------------------------------------------------ reasoning board
export interface Arrow51 { from: string; to: string; ev?: string[]; conf?: 'sure' | 'maybe' }
export type Verdict51 = 'explained' | 'needInfo' | 'needPick' | 'alternative' | 'held';
export const VERDICT_LABEL: Record<Verdict51, string> = {
  explained: '説明できる',
  needInfo: 'まだ情報不足（調べていない場所がある）',
  needPick: 'まだ情報不足（根拠の記録をえらび直そう）',
  alternative: '別の可能性（この記録では説明できない）',
  held: '保留（根拠をえらんでいない）',
};
function reach(edges: { from: string; to: string }[], a: string, b: string): string[] | null {
  // BFS returning the path of nodes from a to b
  const prev = new Map<string, string>();
  const q = [a];
  const seen = new Set([a]);
  while (q.length) {
    const x = q.shift()!;
    if (x === b) { const path = [b]; let c = b; while (prev.has(c)) { c = prev.get(c)!; path.unshift(c); } return path; }
    for (const e of edges) if (e.from === x && !seen.has(e.to)) { seen.add(e.to); prev.set(e.to, x); q.push(e.to); }
  }
  return null;
}
/**
 * Verify one arrow with the records the child attached. Records (data) prove; testimony alone is "what someone says".
 * A true arrow needs its proof record attached (or, for a shortcut, the proof of a step on the way).
 */
/** found = records and testimonies the child has (testimony alone never proves a link). */
export function verifyArrow(a: Arrow51, found: string[]): { v: Verdict51; site?: SiteId; note: string } {
  const ev = (a.ev ?? []).filter((x) => found.includes(x));
  if (!ev.length) return { v: 'held', note: 'この矢印の根拠になる記録や話を えらぼう。わからなければ保留でいい。' };
  if (a.from === 'eatmore' || a.to === 'eatmore') {
    return { v: 'alternative', note: found.includes('d_eat') ? '「家庭の食事の記録」では、1人が食べる量は去年と同じ。この考えは記録と合わない。' : 'みんなが前より食べているかどうか、家庭の記録で確かめられるかな？', site: found.includes('d_eat') ? undefined : 'home' };
  }
  const t = S1_TRUE_ARROWS.find((e) => e.from === a.from && e.to === a.to);
  const path = t ? [a.from, a.to] : reach(S1_TRUE_ARROWS, a.from, a.to);
  if (!path) return { v: 'alternative', note: 'えらんだ記録からは、この2つのつながりは説明できない。向きや、とちゅうのカードを見直そう。' };
  const proofs = path.slice(0, -1).map((x, i) => S1_TRUE_ARROWS.find((e) => e.from === x && e.to === path[i + 1])!.proof);
  if (proofs.some((p) => ev.includes(p))) return { v: 'explained', note: t ? '記録でつながりを説明できる。' : 'とちゅうを飛ばしているけれど、記録で説明できる（大まかな矢印）。' };
  const missing = proofs.find((p) => !found.includes(p));
  if (missing) return { v: 'needInfo', site: siteOfCard(missing), note: `まだ調べていない記録がありそう。「${SITE_INFO[siteOfCard(missing) ?? 'farm'].label}」をもう一度調べてみよう。` };
  return { v: 'needPick', note: '話（証言）だけでは決めきれない。数字の記録で、このつながりを示せるものは？' };
}
export const S1_ROOTS51 = ['rain', 'labor', 'cold', 'ugly'];
/** Ready when at least 3 root causes reach 店に並ぶ量が少ない through "explained" arrows (after a verification). */
export function checkBoard(arrows: Arrow51[], found: string[], need = 3) {
  const res = arrows.map((a) => ({ a, ...verifyArrow(a, found) }));
  const good = res.filter((r) => r.v === 'explained').map((r) => r.a);
  const rootsLinked = S1_ROOTS51.filter((r) => !!reach(good, r, 'few'));
  const count = (v: Verdict51) => res.filter((r) => r.v === v).length;
  return { res, rootsLinked, ready: rootsLinked.length >= need, explained: count('explained'), needInfo: count('needInfo') + count('needPick'), alternative: count('alternative'), held: count('held') };
}
export const mapCardText = (id: string) => S1_MAP_CARDS.find((c) => c.id === id)?.text ?? id;

// ------------------------------------------------------------------ the transfer day (main route, once) and comparison
export const S1_TRANSFER: { id: string; label: string; text: string; cond: S1Cond } = {
  id: 'truck-broken', label: 'トラックが1台こわれた日', text: '配送センターのトラックが1台こわれて、この日だけ運べる量が 20 へった。同じ作戦だと、食べられる量はどうなる？ 1か所だけ変えて立て直そう。', cond: { truckAdd: -20 },
};
/** Reference plans (Dr. Mira's examples) for "same food, different loss / upkeep". Filtered to what the player can use. */
export const S1_REFERENCE: string[][] = [
  ['m_aqua', 'f_expand', 'm_seed', 'm_friz', 'm_logi'],
  ['m_aqua', 'f_expand', 'm_friz', 'm_ener_s', 'm_logi'],
  ['m_aqua', 'f_expand', 'm_friz', 'm_logi', 'k_outlet'],
  ['m_aqua', 'm_agri', 'm_seed', 'm_dro', 's_fifo', 'm_logi'],
  ['w_pump', 'm_agri', 'm_seed', 'm_dro', 'm_friz', 'm_logi'],
  ['m_aqua', 'f_hire', 'm_seed', 'm_dro', 's_fifo', 'm_logi'],
];
export interface PlanSummary { ids: string[]; eaten: number; loss: number; upkeep: number; cost: number; env: number }
export const summarize = (ids: string[], cond: S1Cond = {}): PlanSummary => {
  const f = s1Simulate(ids, cond);
  return { ids, eaten: f.eaten, loss: f.lossStore + f.lossTruck + f.lossMarket, upkeep: f.upkeep, cost: f.cost, env: f.env };
};
/** A passing reference plan that differs most from `mine` in food loss (or upkeep), using only owned Miramon. */
export function referenceFor(mine: string[], owned: (id: string) => boolean, goal = 80): PlanSummary | null {
  const me = summarize(mine);
  const cands = S1_REFERENCE.filter((p) => s1Valid(p, owned).ok && [...p].sort().join() !== [...mine].sort().join()).map((p) => summarize(p)).filter((p) => p.eaten >= goal && p.cost <= 120);
  if (!cands.length) return null;
  cands.sort((a, b) => Math.abs(b.loss - me.loss) + Math.abs(b.upkeep - me.upkeep) - (Math.abs(a.loss - me.loss) + Math.abs(a.upkeep - me.upkeep)));
  return cands[0];
}
export const planNodes = (ids: string[]) => [...new Set(ids.map((id) => S1_CARD_MAP[id]?.node).filter(Boolean) as string[])];
