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
  // stage 02 (water): quality and amount are two different problems
  's2.quality': '川の水には汚れがまざっている。にごったままでは飲めないから、きれいにしないと「安全な水」にならない。',
  's2.amount': '古い水道管から水がもれると、きれいにした水もとちゅうで消えてしまう。「質」とは別の「量」の問題だね。',
  's2.spring': 'わき水はきれいだけど少ない。わき水だけでは村全体の水が足りない。',
  's2.health': '安全な水が足りないと、にごった水を飲んで体調をくずす人が増えてしまう。',
  // stage 03 (energy): make / store / use, and time of day
  's3.make': '古い発電所だけでは、つくれる電気が少ない。足りないと停電が起きる。',
  's3.store': '昼にあまった電気をためておく場所がないと、夕方や夜に使えない。',
  's3.use': 'だれもいない部屋の電気をつけっぱなしにすると、使う量がふえて停電しやすくなる。',
  's3.peak': '夕方はみんなが同時に電気を使うから、使う量がいちばん多くなる。',
  's3.life': '停電すると、夜に明かりがつかず、くらしやお店がこまってしまう。',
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
      const why = WHY[`${def.stage.replace('stage0', 's')}.${c.id}`] ?? (def.stage === 'stage01' ? WHY[c.id] : undefined) ?? `「${title(before)}」から「${title(answer)}」が起き${after ? `、「${title(after)}」につながる` : 'る'}。`;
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
