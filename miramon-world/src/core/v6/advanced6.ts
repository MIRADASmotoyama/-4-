// v6 final: 発展ミッション（第4〜8地域・クリア後・任意）。解決パズルで「別の解き方」を探す。
// どれもやらなくてもよい。ミラリンクの課題は「任意」と明記（リンクがなくてもほかの3つは達成できる）。
import type { RegionProg } from './state';
import { once6 } from './state';
import type { SaveData } from '../types';

export interface AdvMission { id: 'otherday' | 'team' | 'different' | 'link'; label: string; hint: string; optional?: boolean }
export const ADV6: AdvMission[] = [
  { id: 'otherday', label: '「別の日」でも目標にとどく作戦を見つける', hint: '結果の下の「この作戦で別の日をためす」で成功すると達成。条件がきびしい日に強い作戦はどこがちがう？' },
  { id: 'team', label: '協力のミラモンを2体使って成功する', hint: '協力チップは2まい。どの原因を手伝ってもらうと、いちばん効果がある？' },
  { id: 'different', label: '決めた作戦とは主担当がちがう作戦でも成功する', hint: '同じ課題にも、解き方は1つではない。住民の協力カードを主担当にするのもあり。' },
  { id: 'link', label: '（任意）ミラリンクの力を使って成功する', hint: '研究所でリンクを解放し、2体を同じ原因に置くと★が光る。リンクがなくても、ほかの課題は達成できる。', optional: true },
];
export const ADV6_REWARD = 100;

const helperCount = (h?: Record<string, string[]>) => Object.values(h ?? {}).flat().length;
const contribs = (r: RegionProg['runs'][number]) => ((r.metrics?._contribs ?? []) as { kind: string }[]);

/** which missions the runs of this region already show (only runs after the region was cleared count) */
export function advStatus(prog: RegionProg): Record<AdvMission['id'], boolean> {
  const ap = prog.approved;
  const ok = prog.runs.filter((r) => r.success);
  return {
    otherday: ok.some((r) => r.variant),
    team: ok.some((r) => !r.variant && helperCount(r.helpers) >= 2),
    different: !!ap && ok.some((r) => !r.variant && JSON.stringify(Object.entries(r.placed).sort()) !== JSON.stringify(Object.entries(ap.placed).sort())),
    link: ok.some((r) => contribs(r).some((c) => c.kind === 'link')),
  };
}

/** give the reward once per mission (practice money for the adventure; never needed to progress) */
export function claimAdv6(s: SaveData, stage: string, id: AdvMission['id']): boolean {
  if (!once6(s, `adv6:${stage}:${id}`)) return false;
  s.mira += ADV6_REWARD;
  return true;
}
export const advClaimed = (s: SaveData, stage: string, id: string) => !!s.v6?.done?.includes(`adv6:${stage}:${id}`);
