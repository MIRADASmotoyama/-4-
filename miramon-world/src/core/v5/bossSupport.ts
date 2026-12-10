// v5.1: the facilities the child built in the region plan help once in the final battle ("設備の支援").
// The effect comes from what is actually in the approved plan, so the investigation and the plan are causally connected to
// the battle: no plan card of that kind → no help from it. One use per battle, it does not use a Miramon's turn.
import { S1_CARD_MAP } from './s1';
import { S2_CARD_MAP } from './s2';
import { S3_CARD_MAP } from './s3';

export interface BossSupport { label: string; text: string; nodes?: string[]; meter?: number; from: string[] }

const S1_NODE_OF: Record<string, string> = { water: 'field', farm: 'field', store: 'store', truck: 'market', market: 'market' };
const NODE_LABEL: Record<string, string> = { field: '畑', store: '倉庫', market: '市場' };

export function bossSupportFor(stage: string, plan: string[]): BossSupport | null {
  if (stage === 'stage01') {
    const from = plan.filter((id) => S1_CARD_MAP[id]);
    const nodes = [...new Set(from.map((id) => S1_NODE_OF[S1_CARD_MAP[id].node]).filter(Boolean))];
    if (!nodes.length) return null;
    return { label: '作戦の設備で道をひらく', text: `作戦で整えた ${nodes.map((n) => NODE_LABEL[n]).join('・')} のつるが 1 ずつほどける`, nodes, from };
  }
  if (stage === 'stage02') {
    const clean = plan.filter((id) => (S2_CARD_MAP[id]?.clean3 ?? 0) > 0);
    const pipe = plan.filter((id) => S2_CARD_MAP[id]?.leakTo !== undefined || (S2_CARD_MAP[id]?.leakCut ?? 0) > 0);
    const meter = (clean.length ? 20 : 0) + (pipe.length ? 10 : 0);
    if (!meter) return null;
    return { label: '作った浄水場と管を動かす', text: `${clean.length ? '浄水場 +20' : ''}${clean.length && pipe.length ? '・' : ''}${pipe.length ? '直した管 +10' : ''}（水のきれいさ）`, meter, from: [...clean, ...pipe] };
  }
  if (stage === 'stage03') {
    const bat = plan.filter((id) => S3_CARD_MAP[id]?.kind === 'store');
    const gen = plan.filter((id) => S3_CARD_MAP[id]?.kind === 'gen');
    const meter = (bat.length ? 20 : 0) + (gen.length ? 10 : 0);
    if (!meter) return null;
    return { label: '嵐の前に蓄電池から送る', text: `${bat.length ? 'ためた電気 +20' : ''}${bat.length && gen.length ? '・' : ''}${gen.length ? '作戦の発電 +10' : ''}（病院の電気）`, meter, from: [...bat, ...gen] };
  }
  return null;
}
