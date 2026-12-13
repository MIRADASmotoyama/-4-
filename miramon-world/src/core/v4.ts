// 2026-12-07 rebuild (pack "MIRAMON_ONE_SHOT"): player level, unique specialty achievements, learning log,
// region state machine and the investment ledger. Everything lives in SaveData.v4 (optional; older saves are migrated
// by sanitizeV4). Pure functions only: the UI calls these inside store.setSave so one save write = one transaction.
import { sanitizeProgress, type BoardProgress } from './rules/inquiry';
import econ from '../data/pack/economy_learning.json';
import type { MonsterId, SaveData } from './types';

// ------------------------------------------------------------------ types
export const REGION_STATES = ['locked', 'arrived', 'firstBossDone', 'exploring', 'planApproved', 'finalBossWon', 'restored', 'cleared'] as const;
export type RegionState = (typeof REGION_STATES)[number];
export const REGIONS = ['stage01', 'stage02', 'stage03'] as const;
export type RegionId = (typeof REGIONS)[number];

/** Snapshot of the plan that earned the key. Restoration uses this, not whatever the board shows later. */
export interface ApprovedPlan {
  stage: RegionId;
  team: string[];
  techs: string[];
  /** stage-specific plan (Team / S2Plan / S3Plan) */
  plan: Record<string, unknown>;
  score: Record<string, number>;
  usedActions: string[];
  at: number;
}

export interface LogEntry {
  eventId: string;
  stage: string;
  kind: 'quiz' | 'write' | 'board' | 'invest';
  prompt: string;
  firstAnswer: string;
  latestAnswer: string;
  attempts: number;
  hintsUsed: number;
  writtenText: string;
  createdAt: number;
  updatedAt: number;
  /** teacher rubric (4 criteria, 0..2 each). undefined = 未評価 */
  teacherScore?: number[];
  teacherComment?: string;
}

export interface Lot {
  id: string;
  model: string;
  principal: number;
  /** current value, kept unrounded (fixed point is applied on sale / display) */
  value: number;
  acquiredStage: string;
  boughtAt: number;
  history: { stage: string; pct: number; before: number; after: number }[];
}

export interface InvestState {
  /** investment cash (seed money + sale proceeds + transfers). Separate from the adventure wallet (save.mira). */
  cash: number;
  lots: Lot[];
  seeded: boolean;
  tutorialDone: boolean;
  /** realised profit/loss total (sales only) */
  realized: number;
  trades: { at: number; kind: 'buy' | 'sell' | 'toWallet' | 'fromWallet' | 'seed'; model?: string; amount: number }[];
  nextLot: number;
}

export interface V4State {
  xp: number;
  /** player levels whose reward was already paid */
  levelPaid: number[];
  regions: Partial<Record<RegionId, RegionState>>;
  approved: Partial<Record<RegionId, ApprovedPlan>>;
  /** monster id -> unique specialty achievement ids */
  achievements: Partial<Record<MonsterId, string[]>>;
  log: Record<string, LogEntry>;
  diagnosis?: { answers: number[]; recommended: string[] };
  invest: InvestState;
  /** event ids that already fired (rewards, price updates, XP) */
  processed: string[];
  /** last boss-battle party */
  party: MonsterId[];
  /** 12/07 授業ワークシート: last practice journey (filled automatically) + the business the child wants to support */
  worksheet?: WorksheetState;
  /** v4.1: 5-step board mid-way save (question position, plan, links, predictions) */
  boardProg?: Partial<Record<RegionId, BoardProgress>>;
}

export interface TripRow { era: string; before: number; after: number; a: number; b: number; s: number }
export interface WorksheetState { trip: TripRow[]; pick: string; at: number; prog?: TripProgress }
/** v4.1: the practice journey can stop after any era and resume later (only the practice money; nothing real). */
export interface TripProgress { k: number; money: number; rows: TripRow[] }

export function emptyInvest(): InvestState {
  return { cash: 0, lots: [], seeded: false, tutorialDone: false, realized: 0, trades: [], nextLot: 1 };
}
export function emptyV4(): V4State {
  return { xp: 0, levelPaid: [], regions: {}, approved: {}, achievements: {}, log: {}, invest: emptyInvest(), processed: [], party: [] };
}

/** Always returns the v4 block (creates it on first use). Call only inside store.setSave or on a draft. */
export function v4(save: SaveData): V4State {
  if (!save.v4) save.v4 = emptyV4();
  return save.v4;
}
/** Read-only access without creating the block. */
export function v4r(save: SaveData): V4State {
  return save.v4 ?? emptyV4();
}

// ------------------------------------------------------------------ processed events (dedupe)
export function once(save: SaveData, eventId: string): boolean {
  const s = v4(save);
  if (s.processed.includes(eventId)) return false;
  s.processed.push(eventId);
  return true;
}
export const done = (save: SaveData, eventId: string) => v4r(save).processed.includes(eventId);

// ------------------------------------------------------------------ player level
export const XP = econ.playerXP as Record<'firstClue' | 'firstRecruit' | 'firstMiniGame' | 'boardApproved' | 'firstBossVictory' | 'firstTechDiscovery', number>;
/** Level thresholds: data levels 2..5 (with rewards) + provisional 6..8 without money (functions are never locked by level). */
export const LEVELS: { level: number; xp: number; mira: number }[] = [
  { level: 1, xp: 0, mira: 0 },
  ...econ.playerLevelRewards,
  { level: 6, xp: 500, mira: 0 },
  { level: 7, xp: 680, mira: 0 },
  { level: 8, xp: 900, mira: 0 },
];
export function playerLevel(xp: number): number {
  let lv = 1;
  for (const l of LEVELS) if (xp >= l.xp) lv = l.level;
  return lv;
}
export function nextLevel(xp: number) {
  return LEVELS.find((l) => l.xp > xp) ?? null;
}

/**
 * Give player XP once per event id. Returns level-up messages (and pays the level reward once).
 * kind is a key of economy_learning.playerXP.
 */
export function awardXp(save: SaveData, kind: keyof typeof XP, eventId: string): string[] {
  if (!once(save, `xp:${eventId}`)) return [];
  const s = v4(save);
  const before = playerLevel(s.xp);
  s.xp += XP[kind];
  const after = playerLevel(s.xp);
  const msgs: string[] = [];
  for (let lv = before + 1; lv <= after; lv++) {
    if (s.levelPaid.includes(lv)) continue;
    s.levelPaid.push(lv);
    const r = LEVELS.find((l) => l.level === lv);
    if (r?.mira) save.mira += r.mira;
    msgs.push(`ぼうけんレベル ${lv} になった！${r?.mira ? `（ごほうび ${r.mira} ミラ）` : ''}`);
  }
  return msgs;
}

// ------------------------------------------------------------------ specialty achievements
/** Record a unique specialty achievement (same event twice does nothing). */
export function addAchievement(save: SaveData, id: MonsterId, eventId: string): boolean {
  const m = save.monsters[id];
  if (!m || m.borrowed) return false;
  const s = v4(save);
  const list = s.achievements[id] ?? (s.achievements[id] = []);
  if (list.includes(eventId)) return false;
  list.push(eventId);
  return true;
}
export const achievements = (save: SaveData, id: MonsterId) => v4r(save).achievements[id] ?? [];

/** Human label for an achievement id. */
export function achievementLabel(eventId: string): string {
  const [k, a, b] = eventId.split(':');
  const ST: Record<string, string> = { stage01: 'グリーンランド', stage02: 'アクアバレー', stage03: 'ボルトマウンテン', prologue: 'プロローグ' };
  switch (k) {
    case 'join': return '仲間になった';
    case 'mg': return `能力ゲームをクリア（${a}）`;
    case 'plan': return `${ST[a] ?? a}の作戦で活やく`;
    case 'boss': return `${ST[a] ?? a}のボス戦${b === 'final' ? 'で勝利' : 'に参加'}`;
    case 'link': return `ミラリンクで技術を発見（${a}）`;
    case 'prologue': return '配送センターの問題を解決';
    case 'mission': return a === 'evo' ? '専門ミッション（応用）に成功' : '専門ミッションに成功';
    default: return eventId;
  }
}

// ------------------------------------------------------------------ 授業ワークシート (12/07)
/** Keep the latest practice journey (a replay overwrites it: the worksheet shows the most recent trip). */
export function recordTrip(save: SaveData, rows: TripRow[]) {
  const s = v4(save);
  const w = s.worksheet ?? { trip: [], pick: '', at: 0 };
  w.trip = rows.slice(0, 8).map((r) => ({ ...r }));
  w.at = Date.now();
  s.worksheet = w;
}
/** v4.1: save the journey after each era (k = next era index). null clears it. */
/** v4.1: keep / clear the board's mid-way state for one region. */
export function saveBoardProgress(save: SaveData, stage: RegionId, prog: BoardProgress | null) {
  const s = v4(save);
  if (prog) (s.boardProg ??= {})[stage] = { ...prog, plan: { ...prog.plan }, techs: [...prog.techs], links: [...prog.links], evidence: { ...prog.evidence }, preds: { ...prog.preds } };
  else if (s.boardProg) delete s.boardProg[stage];
}
export function saveTripProgress(save: SaveData, prog: TripProgress | null) {
  const s = v4(save);
  const w = s.worksheet ?? { trip: [], pick: '', at: 0 };
  if (prog) w.prog = { k: Math.max(0, Math.min(8, prog.k)), money: Math.max(0, prog.money), rows: prog.rows.slice(0, 8).map((r) => ({ ...r })) };
  else delete w.prog;
  s.worksheet = w;
}
/** The business (investment model id) the child wants to support; '' clears it. */
export function pickBusiness(save: SaveData, id: string) {
  const s = v4(save);
  const w = s.worksheet ?? { trip: [], pick: '', at: 0 };
  w.pick = id.slice(0, 20);
  w.at = Date.now();
  s.worksheet = w;
}

// ------------------------------------------------------------------ learning log
export function logAnswer(save: SaveData, e: { eventId: string; stage: string; kind: LogEntry['kind']; prompt: string; answer: string; hint?: boolean }) {
  const s = v4(save);
  const now = Date.now();
  const cur = s.log[e.eventId];
  if (!cur) {
    s.log[e.eventId] = { eventId: e.eventId, stage: e.stage, kind: e.kind, prompt: e.prompt, firstAnswer: e.answer, latestAnswer: e.answer, attempts: 1, hintsUsed: e.hint ? 1 : 0, writtenText: '', createdAt: now, updatedAt: now };
  } else {
    cur.latestAnswer = e.answer;
    cur.attempts += 1;
    if (e.hint) cur.hintsUsed += 1;
    cur.updatedAt = now;
  }
}
export function logWrite(save: SaveData, e: { eventId: string; stage: string; prompt: string; text: string }) {
  const s = v4(save);
  const now = Date.now();
  const cur = s.log[e.eventId];
  const text = e.text.slice(0, 400);
  if (!cur) s.log[e.eventId] = { eventId: e.eventId, stage: e.stage, kind: 'write', prompt: e.prompt, firstAnswer: '', latestAnswer: '', attempts: 0, hintsUsed: 0, writtenText: text, createdAt: now, updatedAt: now };
  else { cur.writtenText = text; cur.updatedAt = now; }
}
/** 未回答 / 未評価 / 評価済み (never inferred automatically). */
export function writeStatus(e: LogEntry | undefined): '未回答' | '未評価' | '評価済み' {
  if (!e || !e.writtenText.trim()) return '未回答';
  return e.teacherScore ? '評価済み' : '未評価';
}

// ------------------------------------------------------------------ region state machine
const IDX = (s: RegionState) => REGION_STATES.indexOf(s);

/** Current state. Older saves: a cleared stage is 'cleared'; an open stage that was already being explored is 'exploring'. */
export function regionState(save: SaveData, stage: RegionId): RegionState {
  const st = save.v4?.regions?.[stage];
  if (st) return st;
  if (save.stages[stage] === 'cleared') return 'cleared';
  if (save.stages[stage] === 'open') return 'locked';
  return 'locked';
}
export const atLeast = (save: SaveData, stage: RegionId, s: RegionState) => IDX(regionState(save, stage)) >= IDX(s);

/** Move forward only (never back), except the explicit key invalidation below. */
export function advanceRegion(save: SaveData, stage: RegionId, to: RegionState): boolean {
  const cur = regionState(save, stage);
  if (IDX(to) <= IDX(cur)) return false;
  v4(save).regions[stage] = to;
  return true;
}
export const hasKey = (save: SaveData, stage: RegionId) => regionState(save, stage) === 'planApproved' && !!save.v4?.approved?.[stage];

/** Plan success on the board: store the snapshot and give the key (XP once). */
export function approvePlan(save: SaveData, plan: Omit<ApprovedPlan, 'at'>): string[] {
  const cur = regionState(save, plan.stage);
  if (IDX(cur) >= IDX('finalBossWon')) return [];
  const s = v4(save);
  s.approved[plan.stage] = { ...plan, at: Date.now() };
  s.regions[plan.stage] = 'planApproved';
  for (const id of plan.team) addAchievement(save, id as MonsterId, `plan:${plan.stage}`);
  return awardXp(save, 'boardApproved', `board:${plan.stage}`);
}
/** Editing the plan after approval invalidates the key (until a new successful plan). */
export function invalidateKey(save: SaveData, stage: RegionId): boolean {
  if (regionState(save, stage) !== 'planApproved') return false;
  const s = v4(save);
  s.regions[stage] = 'exploring';
  delete s.approved[stage];
  return true;
}

// ------------------------------------------------------------------ save migration / validation
const isObj = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v);
const isStrArr = (v: unknown): v is string[] => Array.isArray(v) && v.every((x) => typeof x === 'string');
const num = (v: unknown, d = 0) => (typeof v === 'number' && Number.isFinite(v) ? v : d);
const STAGE_CLUE_PREFIX: Record<RegionId, RegExp> = { stage01: /^(k_|e_|t_|s1)/, stage02: /^(w_|s2)/, stage03: /^(v_|s3)/ };

/**
 * Validate v4 data, or build it from an older save (12/06 and before):
 * cleared regions stay cleared, explored regions continue from 'exploring', owned monsters keep their forms,
 * achievements are rebuilt from what the save already shows, XP is counted silently (no back-payment of rewards).
 */
export function sanitizeV4(raw: unknown, save: SaveData): V4State {
  const out = emptyV4();
  if (isObj(raw)) {
    out.xp = Math.max(0, num(raw.xp));
    out.levelPaid = Array.isArray(raw.levelPaid) ? raw.levelPaid.filter((x): x is number => typeof x === 'number').slice(0, 20) : [];
    if (isObj(raw.regions)) for (const r of REGIONS) { const v = raw.regions[r]; if ((REGION_STATES as readonly string[]).includes(v as string)) out.regions[r] = v as RegionState; }
    if (isObj(raw.approved)) for (const r of REGIONS) {
      const a = raw.approved[r];
      if (isObj(a) && isStrArr(a.team)) out.approved[r] = { stage: r, team: a.team.slice(0, 6), techs: isStrArr(a.techs) ? a.techs.slice(0, 8) : [], plan: isObj(a.plan) ? a.plan : {}, score: isObj(a.score) ? (a.score as Record<string, number>) : {}, usedActions: isStrArr(a.usedActions) ? a.usedActions.slice(0, 40) : [], at: num(a.at) };
    }
    if (isObj(raw.achievements)) for (const [k, v] of Object.entries(raw.achievements)) if (isStrArr(v)) out.achievements[k as MonsterId] = [...new Set(v)].slice(0, 40);
    if (isObj(raw.log)) for (const [k, v] of Object.entries(raw.log).slice(0, 400)) {
      if (!isObj(v)) continue;
      const str = (x: unknown) => (typeof x === 'string' ? x.slice(0, 400) : '');
      const kind = (['quiz', 'write', 'board', 'invest'] as const).find((x) => x === v.kind) ?? 'quiz';
      const ts = Array.isArray(v.teacherScore) && v.teacherScore.length === 4 && v.teacherScore.every((x) => [0, 1, 2].includes(x as number)) ? (v.teacherScore as number[]) : undefined;
      out.log[k] = { eventId: k, stage: str(v.stage), kind, prompt: str(v.prompt), firstAnswer: str(v.firstAnswer), latestAnswer: str(v.latestAnswer), attempts: num(v.attempts), hintsUsed: num(v.hintsUsed), writtenText: str(v.writtenText), createdAt: num(v.createdAt), updatedAt: num(v.updatedAt), teacherScore: ts, teacherComment: typeof v.teacherComment === 'string' ? v.teacherComment.slice(0, 400) : undefined };
    }
    if (isObj(raw.diagnosis) && Array.isArray(raw.diagnosis.answers) && isStrArr(raw.diagnosis.recommended)) out.diagnosis = { answers: raw.diagnosis.answers.filter((x): x is number => typeof x === 'number').slice(0, 3), recommended: raw.diagnosis.recommended.slice(0, 4) };
    if (isObj(raw.invest)) {
      const i = raw.invest;
      out.invest = {
        cash: Math.max(0, num(i.cash)), seeded: i.seeded === true, tutorialDone: i.tutorialDone === true, realized: num(i.realized), nextLot: Math.max(1, num(i.nextLot, 1)),
        lots: Array.isArray(i.lots) ? i.lots.filter(isObj).filter((l) => typeof l.id === 'string' && typeof l.model === 'string').slice(0, 60).map((l) => ({
          id: l.id as string, model: l.model as string, principal: Math.max(0, num(l.principal)), value: Math.max(0, num(l.value)), acquiredStage: typeof l.acquiredStage === 'string' ? l.acquiredStage : 'stage01', boughtAt: num(l.boughtAt),
          history: Array.isArray(l.history) ? l.history.filter(isObj).slice(0, 10).map((h) => ({ stage: String(h.stage), pct: num(h.pct), before: num(h.before), after: num(h.after) })) : [],
        })) : [],
        trades: Array.isArray(i.trades) ? i.trades.filter(isObj).slice(-200).map((t) => ({ at: num(t.at), kind: (['buy', 'sell', 'toWallet', 'fromWallet', 'seed'] as const).find((k) => k === t.kind) ?? 'buy', model: typeof t.model === 'string' ? t.model : undefined, amount: num(t.amount) })) : [],
      };
    }
    out.processed = isStrArr(raw.processed) ? [...new Set(raw.processed)].slice(0, 2000) : [];
    out.party = isStrArr(raw.party) ? (raw.party.slice(0, 3) as MonsterId[]) : [];
    if (isObj(raw.worksheet)) {
      const w = raw.worksheet;
      out.worksheet = {
        trip: Array.isArray(w.trip) ? w.trip.filter(isObj).slice(0, 8).map((r) => ({ era: typeof r.era === 'string' ? r.era.slice(0, 40) : '', before: Math.max(0, num(r.before)), after: Math.max(0, num(r.after)), a: Math.max(0, num(r.a)), b: Math.max(0, num(r.b)), s: Math.max(0, num(r.s)) })) : [],
        pick: typeof w.pick === 'string' ? w.pick.slice(0, 20) : '', at: num(w.at),
      };
      const pg = w.prog;
      if (isObj(pg) && Array.isArray(pg.rows)) out.worksheet.prog = { k: Math.max(0, Math.min(8, Math.floor(num(pg.k)))), money: Math.max(0, num(pg.money)), rows: pg.rows.filter(isObj).slice(0, 8).map((r) => ({ era: typeof r.era === 'string' ? r.era.slice(0, 40) : '', before: Math.max(0, num(r.before)), after: Math.max(0, num(r.after)), a: Math.max(0, num(r.a)), b: Math.max(0, num(r.b)), s: Math.max(0, num(r.s)) })) };
    }
    if (isObj(raw.boardProg)) for (const r of REGIONS) { const p = sanitizeProgress(raw.boardProg[r]); if (p) (out.boardProg ??= {})[r] = p; }
    return out;
  }
  // ---- migration from an older save
  const ids = Object.keys(save.monsters) as MonsterId[];
  for (const id of ids) {
    const m = save.monsters[id];
    if (!m || m.borrowed) continue;
    const list: string[] = ['join'];
    for (const [st, best] of Object.entries(save.stageBest)) if (best?.success && best.team.includes(id)) list.push(`plan:${st}`);
    for (const t of save.techs) if (t.split('-').includes(id)) list.push(`link:${t}`);
    if (id === save.partner && save.flags['p.cleared']) list.push('prologue:delivery');
    out.achievements[id] = list;
  }
  for (const r of REGIONS) {
    if (save.stages[r] === 'cleared') out.regions[r] = 'cleared';
    else if (save.stages[r] === 'open' && save.clues.some((c) => STAGE_CLUE_PREFIX[r].test(c))) out.regions[r] = 'exploring';
  }
  // XP for what was already done (silent: rewards of passed levels count as paid)
  let xp = 0;
  xp += save.clues.length * XP.firstClue;
  xp += Math.max(0, ids.filter((id) => !save.monsters[id]?.borrowed).length - 1) * XP.firstRecruit;
  xp += save.techs.length * XP.firstTechDiscovery;
  xp += REGIONS.filter((r) => save.stages[r] === 'cleared').length * (XP.boardApproved + XP.firstBossVictory);
  out.xp = xp;
  out.levelPaid = LEVELS.filter((l) => l.level > 1 && l.xp <= xp).map((l) => l.level);
  for (const r of REGIONS) if (save.stages[r] === 'cleared') out.processed.push(`restore:${r}`, `invest:update:${r}`, `xp:board:${r}`, `xp:boss:${r}`);
  if (save.stages.stage01 === 'cleared') {
    out.invest.cash = 3000; out.invest.seeded = true;
    out.invest.trades.push({ at: Date.now(), kind: 'seed', amount: 3000 });
    out.processed.push('invest:seed');
  }
  return out;
}
