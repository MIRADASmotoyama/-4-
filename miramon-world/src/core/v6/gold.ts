// v6 発展編 ゴールドシティ：練習用の 3,000ミラ を「いま使う／ためる／長く育てる」に分け、架空ニュースの4日間で
// 「持ち続ける／売ってためる」を決める。投資しない（長く育てる 0）も正しい選び方のひとつ。利益は進行の条件にならない。
import type { SaveData } from '../types';
import { v6, v6r, type GoldState } from './state';
import { DOMAIN_MAP, NEWS_DAYS } from './finance6';

export const GOLD_START = 3000;
export const GOLD_DAYS = NEWS_DAYS.length;
const r = (x: number) => Math.floor(x + 0.5 + 1e-9);

export const goldR = (save: SaveData): GoldState => v6r(save).gold ?? { day: 0, holdings: {}, cash: 0, log: [] };

/** Step 1: split (500 steps, total 3,000). `long` is spread over the chosen businesses (500 steps each). */
export function goldSplit(save: SaveData, split: { now: number; save: number; long: number }, picks: Record<string, number>): string | null {
  const sum = split.now + split.save + split.long;
  if (sum !== GOLD_START) return `合計が ${GOLD_START.toLocaleString()}ミラ になるように分けよう（今 ${sum.toLocaleString()}ミラ）`;
  if ([split.now, split.save, split.long].some((x) => x < 0 || x % 500)) return '500ミラずつ分けよう';
  const inv = Object.values(picks).reduce((a, b) => a + b, 0);
  if (inv !== split.long) return `「長く育てる」の ${split.long.toLocaleString()}ミラ を、応援する事業に分けよう（今 ${inv.toLocaleString()}ミラ）`;
  if (Object.keys(picks).some((d) => !DOMAIN_MAP[d])) return 'その事業はないよ';
  const s = v6(save);
  s.gold = { split, day: 0, holdings: Object.fromEntries(Object.entries(picks).filter(([, v]) => v > 0)), cash: split.save, log: [] };
  return null;
}

/** Step 2: a news day. Decisions first (sell = move to savings at the current value), then the day's change. */
export function goldDay(save: SaveData, sell: string[]): { text: string; changes: { domain: string; before: number; after: number; pct: number }[] } | null {
  const g = v6(save).gold;
  if (!g?.split || g.day >= GOLD_DAYS) return null;
  for (const d of sell) if (g.holdings[d] !== undefined) { g.cash += r(g.holdings[d]); delete g.holdings[d]; }
  const n = NEWS_DAYS[g.day];
  const changes = Object.entries(g.holdings).map(([domain, v]) => {
    const pct = n.pct[domain] ?? 0;
    const after = r(v * (1 + pct / 100));
    g.holdings[domain] = after;
    return { domain, before: r(v), after, pct };
  });
  g.log.push(`${g.day + 1}日目：${n.text}`);
  g.day++;
  if (g.day >= GOLD_DAYS) g.done = true;
  return { text: n.text, changes };
}

export const goldTotal = (g: GoldState) => (g.split?.now ?? 0) + g.cash + Object.values(g.holdings).reduce((a, b) => a + r(b), 0);
/** "now" money is used for things the town needs (spent, not lost); total = what remains + what was used. */
export function goldSummary(g: GoldState) {
  const invested = Object.values(g.holdings).reduce((a, b) => a + r(b), 0);
  return { used: g.split?.now ?? 0, saved: g.cash, invested, total: goldTotal(g), start: GOLD_START };
}
export function goldReset(save: SaveData) { v6(save).gold = { day: 0, holdings: {}, cash: 0, log: [] }; }
export function goldFinish(save: SaveData) { if (v6r(save).gold?.done && save.stages.bonus !== 'cleared') save.stages.bonus = 'cleared'; }
