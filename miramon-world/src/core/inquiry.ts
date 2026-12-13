// Own-solution submissions and research points (RP). Pure state functions (no UI, no network).
// RP is never granted automatically: only a verified teacher evaluation code changes it.
// The ledger stores what each submission has been granted, so applying the same or an older
// evaluation twice changes nothing, and a re-evaluation (10 → 20) adds only the difference.
import config from '../data/inquiry-config.json';
import type { EvaluationRecord, InquiryState, Submission, SubmissionStatus } from './types';
import type { EvaluationPayload } from './evalcode';

export const INQUIRY = config;
export const STATUS_LABEL: Record<SubmissionStatus, string> = {
  draft: '下書き',
  pending: '先生の確認待ち',
  needsRevision: 'なおしてもう一度',
  approved: '先生が確定',
};

export function emptyInquiry(): InquiryState {
  return { submissions: [], ledger: {}, evaluations: [], rp: 0, teacherKeys: [] };
}

const isObj = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v);
const str = (v: unknown, max: number) => (typeof v === 'string' ? v.slice(0, max) : '');
const strArr = (v: unknown, max: number) => (Array.isArray(v) ? v.filter((x): x is string => typeof x === 'string').slice(0, max) : []);
const STATUSES: SubmissionStatus[] = ['draft', 'pending', 'needsRevision', 'approved'];

export function sanitizeInquiry(raw: unknown): InquiryState {
  const out = emptyInquiry();
  if (!isObj(raw)) return out;
  if (Array.isArray(raw.submissions)) {
    for (const s of raw.submissions.slice(0, 50)) {
      if (!isObj(s) || typeof s.id !== 'string') continue;
      out.submissions.push({
        id: s.id.slice(0, 40),
        stageId: str(s.stageId, 20),
        missionId: str(s.missionId, 40),
        version: Math.max(1, Math.floor(Number(s.version) || 1)),
        status: STATUSES.includes(s.status as SubmissionStatus) ? (s.status as SubmissionStatus) : 'draft',
        method: str(s.method, config.limits.method),
        reason: str(s.reason, config.limits.reason),
        monsters: strArr(s.monsters, 3),
        kind: s.kind === 'game' ? 'game' : 'inquiry',
        gameResult: str(s.gameResult, 200),
        createdAt: Number(s.createdAt) || 0,
        updatedAt: Number(s.updatedAt) || 0,
        teacherComment: typeof s.teacherComment === 'string' ? s.teacherComment.slice(0, 300) : undefined,
        oral: s.oral === true ? true : undefined,
        history: Array.isArray(s.history)
          ? s.history.filter(isObj).slice(-20).map((h) => ({ version: Number(h.version) || 1, at: Number(h.at) || 0, status: STATUSES.includes(h.status as SubmissionStatus) ? (h.status as SubmissionStatus) : 'draft', method: str(h.method, config.limits.method), reason: str(h.reason, config.limits.reason), monsters: strArr(h.monsters, 3) }))
          : [],
      });
    }
  }
  if (isObj(raw.ledger)) {
    for (const [k, v] of Object.entries(raw.ledger)) {
      if (isObj(v) && typeof v.evaluationId === 'string') out.ledger[k] = { evaluationId: v.evaluationId, evalVersion: Math.max(1, Number(v.evalVersion) || 1), granted: clampTotal(Number(v.granted) || 0) };
    }
  }
  if (Array.isArray(raw.evaluations)) out.evaluations = raw.evaluations.filter((e): e is EvaluationRecord => isObj(e) && typeof e.evaluationId === 'string').slice(-100);
  // RP is always the sum of the ledger (it cannot drift from the confirmed evaluations)
  out.rp = Object.values(out.ledger).reduce((a, l) => a + l.granted, 0);
  if (Array.isArray(raw.teacherKeys)) {
    out.teacherKeys = raw.teacherKeys.filter((k): k is InquiryState['teacherKeys'][number] => isObj(k) && typeof k.keyId === 'string' && isObj(k.jwk)).slice(0, 5);
  }
  return out;
}

function clampTotal(n: number) {
  return Math.max(0, Math.min(config.rpMaxPerSubmission, Math.floor(n)));
}
export function totalOf(points: Record<string, number>): number {
  let t = 0;
  for (const c of config.criteria) t += Math.max(0, Math.min(c.max, Math.floor(Number(points[c.id]) || 0)));
  return clampTotal(t);
}

// ------------------------------------------------------------------ student side
export function newSubmission(stageId: string, missionId: string, now = Date.now()): Submission {
  return { id: `sub_${now.toString(36)}_${Math.floor(Math.random() * 1e6).toString(36)}`, stageId, missionId, version: 1, status: 'draft', method: '', reason: '', monsters: [], kind: 'inquiry', gameResult: '', createdAt: now, updatedAt: now, history: [] };
}

export type EditFields = Partial<Pick<Submission, 'method' | 'reason' | 'monsters' | 'kind' | 'gameResult'>>;
/**
 * Edit a submission. Before approval it stays editable; once it has been sent to the teacher,
 * an edit makes a new version that needs review again. After approval, an edit becomes a new
 * version (the points already confirmed stay until the teacher re-evaluates).
 */
export function editSubmission(s: Submission, f: EditFields, now = Date.now()): Submission {
  const next: Submission = {
    ...s,
    method: f.method !== undefined ? f.method.slice(0, config.limits.method) : s.method,
    reason: f.reason !== undefined ? f.reason.slice(0, config.limits.reason) : s.reason,
    monsters: f.monsters !== undefined ? f.monsters.slice(0, 3) : s.monsters,
    kind: f.kind ?? s.kind,
    gameResult: f.gameResult ?? s.gameResult,
    updatedAt: now,
  };
  const changed = next.method !== s.method || next.reason !== s.reason || next.kind !== s.kind || next.gameResult !== s.gameResult || next.monsters.join() !== s.monsters.join();
  if (!changed) return s;
  if (s.status !== 'draft') {
    next.version = s.version + 1;
    next.status = 'draft';
  }
  return next;
}
export function canSubmit(s: Submission): boolean {
  return s.method.trim().length > 0 && s.monsters.length > 0 && (s.status === 'draft' || s.status === 'needsRevision');
}
export function submit(s: Submission, now = Date.now()): Submission {
  if (!canSubmit(s)) return s;
  const snap = { version: s.version, at: now, status: 'pending' as const, method: s.method, reason: s.reason, monsters: [...s.monsters] };
  return { ...s, status: 'pending', updatedAt: now, history: [...s.history, snap].slice(-20) };
}

// ------------------------------------------------------------------ applying a verified teacher evaluation
export type ApplyResult =
  | { ok: true; state: InquiryState; delta: number; record: EvaluationRecord }
  | { ok: false; reason: 'noSubmission' | 'changed' | 'duplicate' | 'stale'; state: InquiryState };

/** Apply an already signature-verified evaluation. Idempotent per (submissionId, evaluationId, evalVersion). */
export function applyEvaluation(state: InquiryState, p: EvaluationPayload, contentHash: string, now = Date.now()): ApplyResult {
  const idx = state.submissions.findIndex((s) => s.id === p.submissionId);
  if (idx < 0) return { ok: false, reason: 'noSubmission', state };
  const sub = state.submissions[idx];
  const prev = state.ledger[p.submissionId];
  if (state.evaluations.some((e) => e.evaluationId === p.evaluationId && e.evalVersion === p.evalVersion)) return { ok: false, reason: 'duplicate', state };
  if (prev && prev.evaluationId === p.evaluationId && prev.evalVersion >= p.evalVersion) return { ok: false, reason: 'stale', state };
  if (p.submissionVersion !== sub.version || p.contentHash !== contentHash) return { ok: false, reason: 'changed', state };
  const total = totalOf(p.points);
  const before = prev?.granted ?? 0;
  const granted = p.status === 'approved' ? total : before; // a revision request grants nothing new
  const delta = granted - before;
  const record: EvaluationRecord = { evaluationId: p.evaluationId, evalVersion: p.evalVersion, submissionId: p.submissionId, submissionVersion: p.submissionVersion, points: { ...p.points }, total, delta, status: p.status, comment: p.comment.slice(0, 300), oral: p.oral, at: now, keyId: p.keyId };
  const ledger = { ...state.ledger };
  if (p.status === 'approved') ledger[p.submissionId] = { evaluationId: p.evaluationId, evalVersion: p.evalVersion, granted };
  const submissions = [...state.submissions];
  submissions[idx] = { ...sub, status: p.status, teacherComment: p.comment.slice(0, 300) || sub.teacherComment, oral: p.oral || undefined, updatedAt: now, history: [...sub.history, { version: sub.version, at: now, status: p.status, method: sub.method, reason: sub.reason, monsters: [...sub.monsters] }].slice(-20) };
  const rp = Object.values(ledger).reduce((a, l) => a + l.granted, 0);
  return { ok: true, delta, record, state: { ...state, submissions, ledger, evaluations: [...state.evaluations, record].slice(-100), rp } };
}

export function rankFor(rp: number): string {
  let label = config.rankThresholds[0].label;
  for (const r of config.rankThresholds) if (rp >= r.min) label = r.label;
  return label;
}
