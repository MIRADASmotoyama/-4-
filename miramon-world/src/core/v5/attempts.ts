// v5.1 (2026-12-10): LearningAttempt — what the child thought, did and saw, for every run of a region plan, a Mira-Link
// condition experiment, a mission simulation or an investment decision. The change from the previous attempt is detected
// automatically (no form to fill). A repeat of the same plan is allowed and recorded as a repeat (never penalised).
// Evidence ↔ plan relation: "証拠に合う / まだ仮説 / 合わない" is shown; it never blocks a run. Pure functions.
import type { RegionId } from '../v4';

export type AttemptKind = 'region' | 'link' | 'mission' | 'invest' | 'transfer';
export interface Attempt {
  attemptId: string;
  kind: AttemptKind;
  /** stage01 / link:agri-aqua / mission:tech.r / invest:stage01 … plus a condition (scenario) */
  scenarioId: string;
  planIds: string[];
  evidenceIds: string[];
  predictedValue?: number;
  /** a range prediction (investment) */
  predictedRange?: [number, number];
  predictedBottleneck?: string;
  actualMetrics: Record<string, number | string>;
  changeDiff?: ChangeDiff;
  /** the reason card (or short text) the child chose */
  selectedReason?: string;
  /** highest hint level used in this scenario before the attempt (0 = by themself) */
  hintLevel: number;
  at: number;
}
export interface ChangeDiff { added: string[]; removed: string[]; condChanged: boolean; repeat: boolean; first: boolean }

/** Diff against the previous attempt of the same scenario family. */
export function diffAttempt(prev: Pick<Attempt, 'planIds' | 'scenarioId'> | undefined, planIds: string[], scenarioId: string): ChangeDiff {
  if (!prev) return { added: [], removed: [], condChanged: false, repeat: false, first: true };
  const a = new Set(prev.planIds);
  const b = new Set(planIds);
  const added = planIds.filter((x) => !a.has(x));
  const removed = prev.planIds.filter((x) => !b.has(x));
  const condChanged = prev.scenarioId !== scenarioId;
  return { added, removed, condChanged, repeat: !added.length && !removed.length && !condChanged, first: false };
}
/** Short label for the notebook ("冷蔵室をふやす を足した・トラックをふやす を外した"). */
export function diffText(d: ChangeDiff | undefined, label: (id: string) => string): string {
  if (!d || d.first) return '最初の作戦';
  if (d.repeat) return '同じ作戦をもう一度（再現）';
  const parts: string[] = [];
  if (d.added.length) parts.push(`${d.added.map(label).join('・')} を足した`);
  if (d.removed.length) parts.push(`${d.removed.map(label).join('・')} を外した`);
  if (d.condChanged) parts.push('条件を変えた');
  return parts.join('／');
}

/** Same plan + same condition as an earlier attempt (anywhere in the history). */
export function isDuplicate(history: Attempt[], scenarioId: string, planIds: string[]): boolean {
  const key = [...planIds].sort().join(',');
  return history.some((h) => h.scenarioId === scenarioId && [...h.planIds].sort().join(',') === key);
}

export function makeAttempt(history: Attempt[], x: Omit<Attempt, 'attemptId' | 'changeDiff' | 'at'> & { at?: number }): Attempt {
  const fam = x.scenarioId.split('@')[0];
  const prev = [...history].reverse().find((h) => h.scenarioId.split('@')[0] === fam);
  const at = x.at ?? Date.now();
  return { ...x, attemptId: `${fam}#${history.filter((h) => h.scenarioId.split('@')[0] === fam).length + 1}`, changeDiff: diffAttempt(prev, x.planIds, x.scenarioId), at };
}
export function pushAttempt(list: Attempt[], a: Attempt, max = 120): void {
  list.push(a);
  if (list.length > max) list.splice(0, list.length - max);
}

// ------------------------------------------------------------------ evidence → plan relation
/** Which part of the system each record points to (supports), and where it says "this is NOT the limit" (against). */
export interface EvidenceLink { supports: string[]; against?: string[]; note: string }
export const EVIDENCE_LINKS: Record<RegionId, Record<string, EvidenceLink>> = {
  stage01: {
    d_water: { supports: ['water', 'farm'], note: '水が60で止まっている → 水をふやす・少ない水で育てる' },
    d_farm: { supports: ['farm', 'water'], note: '畑の能力が60 → 人手・作付け' },
    d_cold: { supports: ['store'], note: '冷蔵室30・常温は6割 → 保存' },
    d_truck: { supports: ['truck'], against: [], note: '運べるのは70・今は48。生産がふえたら配送が上限になる' },
    d_shelf: { supports: ['market', 'store'], note: '入荷48・すてた5 → 市場ですてる量・その手前の量' },
    d_eat: { supports: [], against: ['eat'], note: '食べる量は去年と同じ → 「みんなが食べすぎ」ではない' },
    d_price: { supports: ['market'], note: '値段が上がっている → 店に並ぶ量が少ない結果' },
  },
  stage02: {
    x_tap: { supports: ['pipe', 'clean'], note: '蛇口の水が少なく茶色い → 管と浄水' },
    x_river: { supports: ['clean'], note: '川は多いがにごっている → 浄水' },
    x_spring: { supports: ['source'], note: 'わき水は検査ずみだが少ない' },
    x_rain: { supports: ['source', 'reuse', 'tank'], note: '雨水は畑・工場向き（飲み水の基準に合わない）' },
    x_order: { supports: ['clean'], note: '浄水の順番がわかった → 浄水場' },
    x_leak: { supports: ['pipe'], note: '古い管で半分もれる → 修理・見回り' },
    x_need: { supports: ['use', 'reuse'], note: '家庭・畑・工場の使う量' },
  },
  stage03: {
    y_hospital: { supports: ['store', 'gen', 'save'], note: '病院は一日中 15・止められない' },
    y_plant: { supports: ['gen'], note: '古い発電所は 40 だけ → つくる' },
    u_homes: { supports: ['save', 'smart', 'store'], note: '夕方・夜に家庭がたくさん使う → へらす・ずらす・ためる' },
    u_factory: { supports: ['smart'], note: '工場は昼に多い → 時間をずらす' },
    y_use: { supports: ['save', 'smart', 'store'], note: '時間で使う量がちがう' },
    y_forecast: { supports: ['gen', 'store'], note: 'くもり・夕方から風 → 風の発電・ためる' },
  },
};
export type Fit = 'fit' | 'hypo' | 'mismatch';
export const FIT_LABEL: Record<Fit, string> = { fit: '証拠に合う', hypo: 'まだ仮説（証拠とつながっていない）', mismatch: '証拠と合わない' };
/**
 * Does the chosen evidence support the plan? planNodes = the parts of the system the plan changes.
 * fit: every chosen record points at something the plan changes. mismatch: a record says the plan's only target is not the limit.
 */
export function evidenceFit(stage: RegionId, evidenceIds: string[], planNodes: string[]): { fit: Fit; per: { id: string; fit: Fit; note: string }[] } {
  const L = EVIDENCE_LINKS[stage];
  const nodes = new Set(planNodes);
  const per = evidenceIds.map((id) => {
    const l = L[id];
    if (!l) return { id, fit: 'hypo' as Fit, note: 'この記録は作戦とのつながりが登録されていない' };
    if (l.against?.some((n) => nodes.has(n)) && !l.supports.some((n) => nodes.has(n))) return { id, fit: 'mismatch' as Fit, note: l.note };
    return { id, fit: (l.supports.some((n) => nodes.has(n)) ? 'fit' : 'hypo') as Fit, note: l.note };
  });
  const fit: Fit = !per.length ? 'hypo' : per.some((p) => p.fit === 'mismatch') ? 'mismatch' : per.every((p) => p.fit === 'fit') ? 'fit' : 'hypo';
  return { fit, per };
}

// ------------------------------------------------------------------ sanitize (save data)
const strs = (x: unknown, max = 30, len = 40) => (Array.isArray(x) ? x.filter((v): v is string => typeof v === 'string' && v.length <= len).slice(0, max) : []);
const num = (x: unknown) => (typeof x === 'number' && isFinite(x) ? x : undefined);
export function sanitizeAttempts(raw: unknown): Attempt[] {
  if (!Array.isArray(raw)) return [];
  const kinds: AttemptKind[] = ['region', 'link', 'mission', 'invest', 'transfer'];
  return (raw as unknown[]).filter((x): x is Record<string, unknown> => !!x && typeof x === 'object').slice(-120).map((o) => {
    const d = (o.changeDiff ?? undefined) as Record<string, unknown> | undefined;
    const metrics: Record<string, number | string> = {};
    if (o.actualMetrics && typeof o.actualMetrics === 'object') for (const [k, v] of Object.entries(o.actualMetrics as Record<string, unknown>).slice(0, 12)) if (k.length <= 20 && (typeof v === 'number' || (typeof v === 'string' && v.length <= 40))) metrics[k] = v;
    const pr = Array.isArray(o.predictedRange) && o.predictedRange.length === 2 ? [num(o.predictedRange[0]) ?? 0, num(o.predictedRange[1]) ?? 0] as [number, number] : undefined;
    return {
      attemptId: String(o.attemptId ?? '').slice(0, 40), kind: kinds.includes(o.kind as AttemptKind) ? (o.kind as AttemptKind) : 'region', scenarioId: String(o.scenarioId ?? '').slice(0, 40),
      planIds: strs(o.planIds), evidenceIds: strs(o.evidenceIds, 12), predictedValue: num(o.predictedValue), predictedRange: pr,
      predictedBottleneck: typeof o.predictedBottleneck === 'string' ? o.predictedBottleneck.slice(0, 20) : undefined, actualMetrics: metrics,
      changeDiff: d ? { added: strs(d.added), removed: strs(d.removed), condChanged: d.condChanged === true, repeat: d.repeat === true, first: d.first === true } : undefined,
      selectedReason: typeof o.selectedReason === 'string' ? o.selectedReason.slice(0, 200) : undefined, hintLevel: Math.max(0, Math.min(4, num(o.hintLevel) ?? 0)), at: num(o.at) ?? 0,
    };
  });
}
