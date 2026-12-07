// Quest-clear rewards: the single source for what each clear grants (dialogue onEnd actions) and for the reward screen.
import type { Action } from '../core/types';

export interface StageReward { title: string; exp: number; mira: number; items: [string, number][]; next?: string }
export const STAGE_REWARDS: Record<string, StageReward> = {
  prologue: { title: '配送センターのトラブルを解決！', exp: 30, mira: 300, items: [['ration', 2]], next: 'ワールドゲートが開いた！ グリーンランドへ行ってみよう。' },
  stage01: { title: 'グリーンランドの食料危機を解決！', exp: 60, mira: 600, items: [['mira_crystal', 1]], next: '次はアクアバレー。「水」の問題が待っている。' },
  stage02: { title: 'アクアバレーに安全な水を届けた！', exp: 50, mira: 800, items: [['mira_crystal', 1]], next: '次はボルトマウンテン。電気が足りないらしい。' },
  stage03: { title: 'ボルトマウンテンに明かりがともった！', exp: 50, mira: 1000, items: [], next: 'この先の地域は調査中。研究所でミラモンを育てて待とう。' },
};

/** Actions that grant a stage's reward and then show the reward screen. */
export function rewardActions(stage: string): Action[] {
  const r = STAGE_REWARDS[stage];
  if (!r) return [];
  return [
    { type: 'mira', amount: r.mira },
    ...r.items.map(([id, n]): Action => ({ type: 'item', id, n })),
    { type: 'exp', amount: r.exp },
    { type: 'save' },
    { type: 'open', screen: 'reward', params: { stage } },
  ];
}
