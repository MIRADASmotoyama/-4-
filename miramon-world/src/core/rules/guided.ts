// Guided cause map for beginners (stage 1): one question at a time.
// Each required chain becomes "A → [ ? ] → C". A correct answer adds the whole chain's arrows.
// The free map (tap two cards) stays available at any time.
import type { BoardDef } from '../../content/boards/types';
import type { BoardEdge } from './board';
import { chainProgress } from './board';

export interface GuidedQuestion {
  chainId: string;
  label: string;
  before: string; // card id shown before the blank
  after: string | null; // card id shown after the blank (null = blank is last)
  answer: string;
  choices: string[];
  steps: string[];
  why: string;
}

const WHY: Record<string, string> = {
  water: '雨が少ないと水源に水がたまらず、畑に水が届かない。水が足りないと作物が育たず、つくれる量が減るんだ。',
  labor: '働く人が少ないと、世話や収穫が間に合わない。だから、つくれる量が減ってしまう。',
  storage: '冷やす設備がないと、保管中に食べ物が傷む。傷んだ分は届けられないね。',
  delivery: '配送車が足りないと、つくった食べ物を運びきれず、市場に届く量が減る。',
  price: '食べ物が足りなくなると、値段が上がるかもしれない（まだ予想だよ）。',
  life: '値段が上がると、家庭で買える量が減ってしまうかもしれない。',
};

export function guidedQuestions(def: BoardDef): GuidedQuestion[] {
  const title = (id: string) => def.cards.find((c) => c.id === id)?.title ?? id;
  return def.chains
    .filter((c) => def.requiredChains.includes(c.id))
    .map((c, qi) => {
      const answer = c.steps[1];
      const before = c.steps[0];
      const after = c.steps[2] ?? null;
      const role = def.cards.find((x) => x.id === answer)?.role;
      const pool = def.cards.filter((x) => x.role === role && x.id !== answer && !c.steps.includes(x.id)).map((x) => x.id);
      const pick = [pool[qi % Math.max(1, pool.length)], pool[(qi + 1) % Math.max(1, pool.length)]].filter((x, i, a) => x && a.indexOf(x) === i);
      const choices = [...pick];
      choices.splice(qi % (pick.length + 1), 0, answer);
      const why = WHY[c.id] ?? `「${title(before)}」から「${title(answer)}」が起き${after ? `、「${title(after)}」につながる` : 'る'}。`;
      return { chainId: c.id, label: c.label, before, after, answer, choices, steps: c.steps, why };
    });
}

/** Arrows to add when a question is answered correctly. */
export function chainEdges(q: GuidedQuestion): BoardEdge[] {
  const out: BoardEdge[] = [];
  for (let i = 0; i + 1 < q.steps.length; i++) out.push({ id: `c--${q.steps[i]}--${q.steps[i + 1]}`, source: q.steps[i], target: q.steps[i + 1], kind: 'cause' });
  return out;
}
export function guidedDone(def: BoardDef, edges: BoardEdge[]): Record<string, boolean> {
  return Object.fromEntries(chainProgress(def, edges).map((c) => [c.id, c.complete]));
}
