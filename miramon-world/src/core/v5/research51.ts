// v5.1 investment research: ONE fictional Miramon business is studied with information that pulls both ways (more
// customers vs higher costs). The child sorts each card (fact / forecast / opinion / rumour), connects one card to
// "customers → sales" and one to "costs", names what is still unknown, predicts a RANGE, and decides none / a part / more.
// The quality of the judgement is shown right away and SEPARATELY from the later profit or loss, which can include a
// surprise. All businesses, news and numbers are fictional learning values (no real company). Pure functions.
import { UPDATES } from '../rules/invest';
import { ROUND_MAP } from './research';

import { CASES, TYPE_LABEL, TYPE_WHY, type Case, type InfoCard, type InfoType } from './research51data';
export * from './research51data';

/** The actual change after the next region (fictional, from the existing update table). null = not known within stage 3. */
export function caseOutcome(c: Case): { pct: number; news: string; surprise?: string } | null {
  const next = ROUND_MAP[c.round]?.next;
  if (!next) return null;
  const u = UPDATES.find((x) => x.stage === next && x.model === c.model);
  return { pct: u?.pct ?? 0, news: u?.fictionalNews ?? 'とくに変化はなかった。', surprise: c.surprise };
}

export type Amount = 'none' | 'part' | 'more';
export const AMOUNT_LABEL: Record<Amount, string> = { none: '投資しない（お金を残す）', part: '一部だけ投資する', more: '多めに投資する' };
export interface Decision { tags: Record<string, InfoType>; sales: string; cost: string; noCost?: boolean; unknowns: string[]; range: [number, number]; amount: Amount; reason: string }

export function decisionBlock(c: Case, d: Decision): string | null {
  if (c.cards.some((x) => !d.tags[x.id])) return 'すべてのカードが「事実・予報・意見・うわさ」のどれか、分けてみよう';
  if (!d.sales) return '「お客さん・売上」につながるカードを1枚つなごう';
  if (!d.cost && !d.noCost) return '「費用」につながるカードをつなごう（なければ「費用の情報はない」）';
  if (!d.unknowns.length) return 'まだ分からないことを1つ以上えらぼう';
  if (d.range[0] > d.range[1]) return '予想の幅：下のほうが上より大きくなっている';
  if (!d.reason) return '理由をえらぼう';
  return null;
}

export interface Quality { id: string; label: string; ok: boolean; note: string }
/** Judgement quality — never uses the outcome. */
export function judgeQuality(c: Case, d: Decision): Quality[] {
  const card = (id: string) => c.cards.find((x) => x.id === id);
  const typeOk = c.cards.filter((x) => d.tags[x.id] === x.type).length;
  const used = [card(d.sales), card(d.cost)].filter(Boolean) as InfoCard[];
  const solid = used.length > 0 && used.every((x) => x.type === 'fact' || x.type === 'forecast');
  const both = !!card(d.sales) && card(d.sales)!.side === 'sales' && (!!card(d.cost) ? card(d.cost)!.side === 'cost' : !!d.noCost && !c.cards.some((x) => x.side === 'cost'));
  const keyUnknown = d.unknowns.some((u) => c.unknowns.find((x) => x.id === u)?.key);
  const twoWay = c.cards.some((x) => x.side === 'cost');
  const width = d.range[1] - d.range[0];
  const rangeOk = width >= 10 && (!twoWay || (d.range[0] <= 0 && d.range[1] >= 0));
  const amountOk = !(d.amount === 'more' && (twoWay || d.unknowns.length >= 2));
  return [
    { id: 'types', label: '情報の種類を見分けた', ok: typeOk >= c.cards.length - 1, note: `${typeOk}/${c.cards.length} 枚。${c.cards.filter((x) => d.tags[x.id] !== x.type).map((x) => `「${x.text.slice(0, 12)}…」は ${TYPE_LABEL[x.type]}（${TYPE_WHY[x.type]}）`).join('／') || 'ぜんぶ見分けられた'}` },
    { id: 'solid', label: '事実や予報を根拠にした', ok: solid, note: solid ? '意見やうわさではなく、確かめられる情報をつないだ' : '意見やうわさは、ほかの情報で確かめてから使おう' },
    { id: 'both', label: 'よい材料と心配な材料の両方を見た', ok: both, note: both ? 'お客さん（売上）と費用の両方を考えた' : 'お客さんがふえても、費用がそれ以上ふえれば利益はへる。両方を見よう' },
    { id: 'unknown', label: 'まだ分からないことを挙げた', ok: keyUnknown, note: keyUnknown ? '結果を左右する「分からないこと」に気づけた' : 'えらんだことは、結果にあまり関係しなさそう' },
    { id: 'range', label: '予想に幅をもたせた', ok: rangeOk, note: rangeOk ? '上がる場合も下がる場合も入る幅にした' : twoWay ? 'よい材料と心配な材料があるときは、上がる場合も下がる場合もありうる' : '予想はぴったり当てるより、幅で考えよう' },
    { id: 'amount', label: '分からなさに合った金額にした', ok: amountOk, note: amountOk ? (d.amount === 'none' ? '投資しないのも立派な判断' : '分からないことがあるので、全部ではなく考えて決めた') : '分からないことが多いのに多めに投資すると、予想外のときに困る' },
  ];
}
export const predFromRange = (r: [number, number]) => { const m = (r[0] + r[1]) / 2; return m > 2 ? 'up' : m < -2 ? 'down' : 'same'; };
