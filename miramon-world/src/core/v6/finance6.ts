// v6 (2026-12-11): investing as learning (pack 03_FINANCE).
// - 12 business domains = the existing 9 investment models (ids kept) + 3 new ones. All are FICTIONAL Miramon businesses;
//   real companies are never linked to prices, gains or losses.
// - Practice account (練習口座): 3,000 practice mira, every domain open from the start (no circular unlock), news days with
//   fictional price changes, a free restart when the money runs out, and it can never be moved to the adventure wallet.
// - The required first experience after stage 1 (Dr. Mira): buy ≥ 1,000 → news → price change → reflection.
//   It is recorded in the practice ledger once (event id), so a reload never duplicates it.
// - investmentExperience[domain] (save.v6.exp): set on the first purchase in either account; selling or a loss keeps it.
//   Evolution needs the Miramon's own domain experience; a Mira-Link needs both domains. A profit is never a condition.
import type { SaveData } from '../types';
import inv from '../../data/pack/investment.json';
const MODELS = inv.models as { id: string; monster: string; name: string; description: string }[];
import { once6, v6, v6r, emptyPractice, type PracticeLot } from './state';

export interface Domain { id: string; monster: string; name: string; dream: string; good: string }
const NEW_DOMAINS: Domain[] = [
  { id: 'seedlab', monster: 'seed', name: 'シードモンの「たね研究所」事業', dream: '土地に合った作物を育てたい！', good: '雨が少ない土地でも育つ品種を研究する' },
  { id: 'repair', monster: 'gear', name: 'ギアモンの「機械整備」事業', dream: '機械を整えて、人の仕事を助けたい！', good: '止まる前に点検・修理して、工場や設備を長く使う' },
  { id: 'points', monster: 'coin', name: 'コインモンの「回収ポイント」事業', dream: 'お金をどう使えば社会に役立つか考えたい！', good: '資源を回収箱に入れるとポイントがたまる仕組みを作る' },
];
const DREAM: Record<string, [string, string]> = {
  farm: ['食べものがみんなに届くように、畑を助けたい！', '水や肥料のむだを減らして育てる'],
  cold: ['安全に保存できる食べものをむだにしたくない！', '冷やして、食べものを長く安全に保つ'],
  food: ['必要な物を、必要な場所へ運びたい！', '配送ルートを工夫して早く届ける'],
  smart: ['ボクは数字を見て、どこが止まっているか調べたいんだ', 'センサーとデータで設備を見守る'],
  water: ['安全な水をみんなに届けたい！', '水を必要な場所へ届ける'],
  purify: ['医療の専門家を支え、必要な支援を届けたい！', '安全な水と衛生を守る'],
  monitor: ['上から見て、地上では気づかない問題を見つけたい！', '空から点検して早く見つける'],
  electric: ['電気を必要な時に届けたい！', '自然の力で発電する'],
  storage: ['離れた町の人をつなぎたい！', '電気をためて、必要な時に分け合う'],
};
export const DOMAINS: Domain[] = [
  ...MODELS.map((m) => ({ id: m.id, monster: m.monster, name: m.name, dream: DREAM[m.id]?.[0] ?? '', good: DREAM[m.id]?.[1] ?? m.description })),
  ...NEW_DOMAINS,
];
export const DOMAIN_MAP = Object.fromEntries(DOMAINS.map((d) => [d.id, d])) as Record<string, Domain>;
export const domainOf = (monster: string) => DOMAINS.find((d) => d.monster === monster)?.id ?? '';
export const PRACTICE_NOTICE = '練習口座のお金は練習用（3,000ミラ）。ぼうけんのおさいふには移せない。事業はすべてミラモンたちの架空の事業で、実在の会社の株価・成績とは関係ない。';

/** Fictional news days (deterministic). Prices can go up AND down; a profit is never promised. */
export const NEWS_DAYS: { text: string; pct: Record<string, number> }[] = [
  { text: 'ゲーム世界のニュース：雨が少ない日が続いた。水を上手に使う設備の注文が増え、運ぶ費用は少し上がった。', pct: { farm: 10, water: 15, seedlab: 10, food: -10, cold: 5, smart: 5, purify: 0, monitor: 5, electric: -5, storage: 0, repair: 5, points: 0 } },
  { text: 'ゲーム世界のニュース：嵐で一部の設備がこわれた。修理や点検の注文は増えたが、発電所はしばらく止まった。', pct: { farm: -5, water: -5, seedlab: 0, food: -5, cold: -10, smart: 5, purify: 5, monitor: 15, electric: -15, storage: 10, repair: 20, points: 0 } },
  { text: 'ゲーム世界のニュース：町で資源を回収する人が増えた。回収ポイントの利用者が増え、材料費が少し下がった。', pct: { farm: 5, water: 0, seedlab: 5, food: 5, cold: 5, smart: 0, purify: 0, monitor: 0, electric: 5, storage: 5, repair: -5, points: 20 } },
  { text: 'ゲーム世界のニュース：材料の値段が上がり、多くの事業で費用が増えた。売り上げは前と同じくらい。', pct: { farm: -10, water: -5, seedlab: -10, food: -5, cold: -5, smart: -10, purify: -5, monitor: -5, electric: 0, storage: -5, repair: -10, points: -5 } },
];

const roundHalfUp = (x: number) => Math.floor(x + 0.5 + 1e-9);
export const lotValue = (l: PracticeLot) => roundHalfUp(l.value);
export const practiceValue = (save: SaveData) => v6r(save).practice.lots.reduce((a, l) => a + lotValue(l), 0);
export const hasExperience = (save: SaveData, domain: string) => !!v6r(save).exp[domain];
export const firstInvestDone = (save: SaveData) => !!v6r(save).practice.first;

function markExp(save: SaveData, domain: string) {
  const s = v6(save);
  if (!s.exp[domain]) s.exp[domain] = Date.now();
}
/** Also called by the normal account (rules/invest.buy). */
export function recordExperience(save: SaveData, domain: string) { markExp(save, domain); }

/** Buy in the practice account (1,000 steps). */
export function practiceBuy(save: SaveData, domain: string, amount: number): string | null {
  const p = v6(save).practice;
  if (!DOMAIN_MAP[domain]) return 'その事業はないよ';
  if (amount < 1000 || amount % 1000) return '1,000ミラずつ買えるよ';
  if (amount > p.cash) return '練習用のお金が足りないよ';
  p.cash -= amount;
  p.lots.push({ id: p.next++, domain, principal: amount, value: amount, boughtDay: p.day });
  p.trades.push({ at: Date.now(), kind: 'buy', domain, amount });
  markExp(save, domain);
  return null;
}
export function practiceSell(save: SaveData, lotId: number): number {
  const p = v6(save).practice;
  const l = p.lots.find((x) => x.id === lotId);
  if (!l) return 0;
  const v = lotValue(l);
  p.cash += v;
  p.lots = p.lots.filter((x) => x.id !== lotId);
  p.trades.push({ at: Date.now(), kind: 'sell', domain: l.domain, amount: v });
  return v;
}
/** Next news day: every practice holding moves by that day's change (based on the current value). */
export function practiceNextDay(save: SaveData): { text: string; changes: { domain: string; before: number; after: number; pct: number }[] } {
  const p = v6(save).practice;
  const n = NEWS_DAYS[p.day % NEWS_DAYS.length];
  const changes = p.lots.map((l) => {
    const pct = n.pct[l.domain] ?? 0;
    const before = lotValue(l);
    l.value = l.value * (1 + pct / 100);
    return { domain: l.domain, before, after: lotValue(l), pct };
  });
  p.day++;
  return { text: n.text, changes };
}
/** Free restart when the practice money is used up (holdings + cash below 1,000). Experience is kept. */
export const canReset = (save: SaveData) => { const p = v6r(save).practice; return p.cash + practiceValue(save) < 1000; };
export function practiceReset(save: SaveData): boolean {
  if (!canReset(save)) return false;
  const s = v6(save);
  const keep = { first: s.practice.first, resets: s.practice.resets + 1, trades: [...s.practice.trades, { at: Date.now(), kind: 'reset' as const, amount: 3000 }] };
  s.practice = { ...emptyPractice(), ...keep, ...(keep.first ? {} : {}) };
  return true;
}

/** The required first experience: buy (already done with practiceBuy) → news → reflection. Applied once. */
export function completeFirst(save: SaveData, reflection: string): boolean {
  const s = v6(save);
  if (s.practice.first) return false;
  const lot = s.practice.lots[0];
  if (!lot) return false;
  if (!once6(save, 'invest:first')) return false;
  const r = practiceNextDay(save);
  const c = r.changes.find((x) => x.domain === lot.domain)!;
  s.practice.first = { domain: lot.domain, amount: lot.principal, news: r.text, before: c.before, after: c.after, reflection, at: Date.now() };
  return true;
}

/** Growth conditions added in v6 (evolution / link). Labels for the checklist. */
export function evoInvestCheck(save: SaveData, monster: string): { label: string; ok: boolean } {
  const d = DOMAIN_MAP[domainOf(monster)];
  return { label: `「${d?.name ?? '関連の事業'}」に投資した経験（練習口座でもOK・もうけは関係なし）`, ok: !!d && hasExperience(save, d.id) };
}
export function linkInvestCheck(save: SaveData, a: string, b: string): { ok: boolean; missing: string[] } {
  const missing = [a, b].map(domainOf).filter((d, i, arr) => d && arr.indexOf(d) === i && !hasExperience(save, d));
  return { ok: missing.length === 0, missing: missing.map((d) => DOMAIN_MAP[d].name) };
}
