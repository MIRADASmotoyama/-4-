// The 8-step stage journey (開発統合・次期実装指示 §2), computed only from the save — no new progress state.
// 1 出会う → 2 情報 → 3 原因 → 4 ミラモンを選ぶ → 5 はたらく → 6 社会の変化 → 7 現実とのつながり → 8 じぶんの意見（第3ステージから）
import type { SaveData } from '../core/types';

export interface JourneyStep { id: number; label: string; where: string; done: boolean; locked: boolean }
export const JOURNEY_LABELS = [
  ['社会の課題に出会う', '聞き込み・調査'],
  ['情報を集める', 'ボード 1'],
  ['原因を考える', 'ボード 2・3'],
  ['必要なミラモンを選ぶ', 'ボード 4・5'],
  ['ミラモンがはたらく', '計画・実行'],
  ['社会の変化を確かめる', '結果・ミラモンのはたらき'],
  ['現実の世界とつながる', '現実世界への扉'],
  ['じぶんの意見を出す', 'じぶんの解決策'],
] as const;
/** stages where step 8 (own solution) is available; earlier stages show it as "後のステージで" */
export const OWN_SOLUTION_STAGES = ['stage03'];

export function journey(s: SaveData, stage: string): JourneyStep[] {
  const b = s.boards[stage];
  const max = b?.maxPhase ?? 0;
  const cleared = s.stages[stage] === 'cleared';
  const ran = cleared || !!s.stageBest[stage];
  const ownOpen = OWN_SOLUTION_STAGES.includes(stage);
  const done = [
    !!b || cleared,
    max >= 2 || cleared,
    max >= 4 || cleared,
    max >= 6 || ran,
    ran,
    cleared,
    !!s.flags[`disc.${stage}`],
    ownOpen && s.inquiry.submissions.some((x) => x.stageId === stage && x.status !== 'draft'),
  ];
  return JOURNEY_LABELS.map(([label, where], i) => ({ id: i + 1, label, where, done: done[i], locked: i === 7 && !ownOpen }));
}
/** current = first step not done (locked steps are skipped); 0 when everything available is done */
export function currentStep(steps: JourneyStep[]) {
  return steps.find((x) => !x.done && !x.locked)?.id ?? 0;
}
