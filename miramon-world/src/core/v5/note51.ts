// v5.1 learning note: for each region, the concrete path of the child's thinking — first idea, the evidence they used,
// what they changed from run to run (detected automatically), the result, the different day (transfer), and whether they
// did it by themself or with hints. Built only from saved attempts; nothing is graded and speed / click counts are not used.
import type { SaveData } from '../types';
import type { RegionId } from '../v4';
import { diffAttempt, diffText, type Attempt } from './attempts';
import { HYPO } from './record';
import { S1_CARD_MAP } from './s1';
import { cardTitle } from './s1field';
import { S2_CARD_MAP } from './s2';
import { S2_EVID } from './s2net';
import { S3_CARD_MAP } from './s3';
import { S3_EVID } from './s3day';

const VALUE: Record<RegionId, string> = { stage01: '食べられる量（人分）', stage02: '家庭に届く飲める水', stage03: '足りない電気' };
export function planLabel(id: string): string {
  if (id.startsWith('conn:')) { const [, u, l] = id.split(':'); return `${({ homes: '家庭', farm: '畑', factory: '工場' } as Record<string, string>)[u] ?? u}を${l === 'drink' ? '飲み水' : '畑・工場用'}の線に`; }
  if (id.startsWith('order:')) return `足りないとき先に：${id.slice(6) === 'farm' ? '畑' : '工場'}`;
  if (id.startsWith('prio:')) return `いちばん先に守る：${({ hospital: '病院', school: '学校', homes: '家庭', factory: '工場' } as Record<string, string>)[id.slice(5)] ?? id}`;
  return S1_CARD_MAP[id]?.label ?? S2_CARD_MAP[id]?.label ?? S3_CARD_MAP[id]?.label ?? id;
}
export const evidenceLabel = (id: string) => S2_EVID[id]?.title ?? S3_EVID[id]?.title ?? cardTitle(id);

export interface RegionNote {
  stage: RegionId; valueName: string;
  firstIdea?: string; firstPlan?: string[]; firstPred?: number; firstValue?: number | string;
  evidence: string[]; changes: string[]; runs: number;
  result?: { value: number | string; passed: boolean };
  transfer?: { pred?: number; same?: number | string; after?: number | string; changed?: string };
  help: { maxHint: number; selfRuns: number; supportedRuns: number };
}

export function regionNote(save: SaveData, stage: RegionId): RegionNote | null {
  const all: Attempt[] = save.v5?.attempts ?? [];
  const runs = all.filter((a) => a.kind === 'region' && a.scenarioId.split('@')[0] === stage);
  const tr = all.filter((a) => a.kind === 'transfer' && a.scenarioId.startsWith(`${stage}@`));
  const q = save.v5?.quests?.[stage];
  if (!runs.length && !q?.hypo) return null;
  const first = runs[0];
  const last = runs[runs.length - 1];
  const ev = [...new Set(runs.flatMap((r) => r.evidenceIds))];
  // compare region runs with the previous REGION run (the different day is shown on its own row)
  const changes = runs.slice(1).map((r, i) => `${i + 2}回目：${diffText(diffAttempt(runs[i], r.planIds, r.scenarioId), planLabel)} → ${r.actualMetrics.value ?? '—'}`);
  const both = [...runs, ...tr];
  return {
    stage, valueName: VALUE[stage],
    firstIdea: q?.hypo ? HYPO[q.hypo] ?? q.hypo : undefined,
    firstPlan: first?.planIds.map(planLabel), firstPred: first?.predictedValue, firstValue: first?.actualMetrics.value,
    evidence: ev.map(evidenceLabel), changes, runs: runs.length,
    result: last ? { value: last.actualMetrics.value ?? '—', passed: !!q?.passed } : undefined,
    transfer: tr.length ? { pred: tr[0].predictedValue, same: tr[0].actualMetrics.value, after: tr.length > 1 ? tr[tr.length - 1].actualMetrics.value : undefined, changed: tr.length > 1 ? diffText(tr[tr.length - 1].changeDiff, planLabel) : undefined } : undefined,
    help: { maxHint: Math.max(0, ...both.map((a) => a.hintLevel)), selfRuns: both.filter((a) => !a.hintLevel).length, supportedRuns: both.filter((a) => a.hintLevel > 0).length },
  };
}
