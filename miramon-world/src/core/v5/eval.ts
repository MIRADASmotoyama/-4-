// v5 (2026-12-08): six-axis evaluation shared by the three regions. No single "correct" plan:
// the key needs only 解決度 ★2+ within budget; the other axes are for reflecting on what the player prioritised.
export type Axis = 'solve' | 'cost' | 'people' | 'future' | 'env' | 'sustain';
export const AXES: Axis[] = ['solve', 'cost', 'people', 'future', 'env', 'sustain'];
export const AXIS_LABEL: Record<Axis, string> = {
  solve: '解決度', cost: '費用', people: '住民への影響', future: '将来への備え', env: '環境', sustain: '続けやすさ',
};
export const AXIS_HELP: Record<Axis, string> = {
  solve: '困りごとが、目標までどれだけ解決したか',
  cost: '予算のうち、どれだけ使ったか（少ないほど ★ が多い）',
  people: '立場のちがう人たちが、それぞれ困っていないか',
  future: '条件が悪くなった日でも、同じ作戦で続けられるか',
  env: '自然へのえいきょう、むだ（食品ロス・水・CO2）',
  sustain: '毎月の維持費、1つにたよりすぎていないか',
};
export interface AxisResult { axis: Axis; stars: 1 | 2 | 3; why: string }
export interface Evaluation { axes: AxisResult[]; pass: boolean; overBudget: boolean }

export const star = (v: number, two: number, three: number, lowerBetter = false): 1 | 2 | 3 =>
  lowerBetter ? (v <= three ? 3 : v <= two ? 2 : 1) : v >= three ? 3 : v >= two ? 2 : 1;

/** Which axes the player rated highest (for the "what did you put first?" reflection). */
export function strengths(e: Evaluation): Axis[] {
  const max = Math.max(...e.axes.map((a) => a.stars));
  return e.axes.filter((a) => a.stars === max).map((a) => a.axis);
}

/** Difference between two evaluations (shown after a retry: what got better / worse). */
export function diffEval(prev: Evaluation, next: Evaluation): { axis: Axis; from: number; to: number }[] {
  return AXES.map((axis) => ({ axis, from: prev.axes.find((a) => a.axis === axis)!.stars, to: next.axes.find((a) => a.axis === axis)!.stars })).filter((d) => d.from !== d.to);
}
