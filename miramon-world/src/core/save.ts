// Versioned local save with backup rotation, validation and recovery.
// No network transmission. Only a nickname is stored (no personal data).
import type { MonsterId, SaveData, Settings } from './types';
import { DEFAULT_SETTINGS, MONSTER_IDS } from './types';
import { emptyInquiry, sanitizeInquiry } from './inquiry';
import { reachedKnowledge } from './rules/knowledge';
import { emptyV4, sanitizeV4 } from './v4';
import { emptyV5, sanitizeV5 } from './v5/state';
import { emptyV6, sanitizeV6 } from './v6/state';
import { syncOpen6 } from './v6/open6';
import { MIGRATION_FLAG, migrateEarly } from './v6/early';
import { sanitizeBond } from './v7/bondSave';
import { LINK_ALIASES } from '../content/pack';

export const SAVE_KEY = 'miramon-world/save/v1';
export const BACKUP_KEY = 'miramon-world/save/v1.bak';
/** the raw save as it was before the v6-final migration (written once, never overwritten) */
export const PRE_V6F_KEY = 'miramon-world/save/v1.before-v6final';
export const SETTINGS_KEY = 'miramon-world/settings/v1';
export const CURRENT_VERSION = 1;
export const START_MIRA = 200; // provisional spec value

export interface KVStorage {
  getItem(k: string): string | null;
  setItem(k: string, v: string): void;
  removeItem(k: string): void;
}

function defaultStorage(): KVStorage | null {
  try {
    if (typeof localStorage !== 'undefined') return localStorage;
  } catch {
    /* storage blocked */
  }
  return null;
}

export function newSave(): SaveData {
  const now = Date.now();
  return {
    version: 1,
    createdAt: now,
    updatedAt: now,
    playTimeSec: 0,
    player: { name: 'ミラ', gender: 'boy', hair: 'brown', jacket: 'red' },
    location: { map: 'home', x: 0, y: 0 },
    partner: null,
    companion: null,
    monsters: {},
    seen: [],
    techs: [],
    clues: [],
    flags: { [MIGRATION_FLAG]: true }, // made with v6 final: stages 1–3 already use the new steps
    stages: { prologue: 'open', stage01: 'locked', stage02: 'locked', stage03: 'locked' },
    stageBest: {},
    mira: START_MIRA,
    items: {},
    labDecor: [],
    opened: [],
    boards: {},
    favorites: [],
    usedActions: {},
    discovered: [],
    missions: {},
    inquiry: emptyInquiry(),
    knowledge: [],
    v5: { ...emptyV5(), ver: 51 },
    v4: emptyV4(),
    v6: emptyV6(),
  };
}

const isObj = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v);
const isStrArr = (v: unknown): v is string[] => Array.isArray(v) && v.every((x) => typeof x === 'string');

/**
 * Validate and repair save data. Returns null if unrecoverable.
 * Unknown/invalid fields are reset to defaults instead of crashing the game.
 */
export function sanitize(raw: unknown): SaveData | null {
  if (!isObj(raw)) return null;
  if (raw.version !== CURRENT_VERSION) {
    // future: migrations. Unknown versions are rejected.
    return null;
  }
  const base = newSave();
  const out: SaveData = { ...base };
  if (typeof raw.createdAt === 'number') out.createdAt = raw.createdAt;
  if (typeof raw.updatedAt === 'number') out.updatedAt = raw.updatedAt;
  if (typeof raw.playTimeSec === 'number' && raw.playTimeSec >= 0) out.playTimeSec = raw.playTimeSec;
  if (isObj(raw.player)) {
    const p = raw.player;
    out.player = {
      name: typeof p.name === 'string' && p.name.trim() ? p.name.slice(0, 8) : base.player.name,
      gender: p.gender === 'girl' ? 'girl' : 'boy',
      hair: ['brown', 'black', 'blond', 'chestnut'].includes(p.hair as string) ? (p.hair as SaveData['player']['hair']) : 'brown',
      jacket: ['red', 'blue', 'yellow', 'green'].includes(p.jacket as string) ? (p.jacket as SaveData['player']['jacket']) : 'red',
    };
  } else return null;
  if (isObj(raw.location) && typeof raw.location.map === 'string') {
    out.location = {
      map: raw.location.map,
      x: Number(raw.location.x) || 0,
      y: Number(raw.location.y) || 0,
    };
  }
  const validId = (v: unknown): v is MonsterId => typeof v === 'string' && (MONSTER_IDS as string[]).includes(v);
  out.partner = validId(raw.partner) ? raw.partner : null;
  out.companion = validId(raw.companion) ? raw.companion : null;
  out.monsters = {};
  if (isObj(raw.monsters)) {
    for (const [k, v] of Object.entries(raw.monsters)) {
      if (!validId(k) || !isObj(v)) continue;
      const level = Math.max(1, Math.min(99, Math.floor(Number(v.level) || 1)));
      const form = [1, 2, 3].includes(Number(v.form)) ? (Number(v.form) as 1 | 2 | 3) : 1;
      out.monsters[k] = {
        id: k,
        level,
        exp: Math.max(0, Number(v.exp) || 0),
        form,
        obtainedAt: Number(v.obtainedAt) || Date.now(),
        borrowed: v.borrowed === true ? true : undefined,
        gear: v.gear === 'work_gloves' ? 'work_gloves' : undefined,
      };
    }
  }
  if (out.partner && !out.monsters[out.partner]) out.partner = null;
  if (out.companion && !out.monsters[out.companion]) out.companion = out.partner;
  out.seen = isStrArr(raw.seen) ? (raw.seen.filter(validId) as MonsterId[]) : [];
  // 2026-12-07: old Mira-Link ids (logi-friz, seed-agri, tech-link) map to the canonical registry ids
  out.techs = isStrArr(raw.techs) ? [...new Set(raw.techs.map((t) => LINK_ALIASES[t] ?? t))] : [];
  out.clues = isStrArr(raw.clues) ? [...new Set(raw.clues)] : [];
  out.opened = isStrArr(raw.opened) ? [...new Set(raw.opened)] : [];
  out.labDecor = isStrArr(raw.labDecor) ? raw.labDecor.slice(0, 6) : [];
  out.flags = {};
  if (isObj(raw.flags)) {
    for (const [k, v] of Object.entries(raw.flags)) {
      if (['boolean', 'number', 'string'].includes(typeof v)) out.flags[k] = v as boolean | number | string;
    }
  }
  out.stages = { ...base.stages };
  if (isObj(raw.stages)) {
    for (const [k, v] of Object.entries(raw.stages)) {
      if (v === 'locked' || v === 'open' || v === 'cleared') out.stages[k] = v;
    }
  }
  out.stageBest = isObj(raw.stageBest) ? (raw.stageBest as SaveData['stageBest']) : {};
  out.mira = Math.max(0, Math.floor(Number(raw.mira)));
  if (!Number.isFinite(out.mira)) out.mira = START_MIRA;
  out.items = {};
  if (isObj(raw.items)) {
    for (const [k, v] of Object.entries(raw.items)) {
      const n = Math.floor(Number(v));
      if (n > 0) out.items[k] = Math.min(999, n);
    }
  }
  out.boards = {};
  if (isObj(raw.boards)) {
    for (const [k, v] of Object.entries(raw.boards)) {
      const b = sanitizeBoard(v);
      if (b) out.boards[k] = b;
    }
  }
  out.favorites = isStrArr(raw.favorites) ? raw.favorites.filter((x) => (MONSTER_IDS as string[]).includes(x)).slice(0, 12) : [];
  // ---- fields added 2026-12-03 (still save v1: missing → defaults)
  out.usedActions = {};
  if (isObj(raw.usedActions)) for (const [k, v] of Object.entries(raw.usedActions)) if (isStrArr(v)) out.usedActions[k] = [...new Set(v)].slice(0, 40);
  out.discovered = isStrArr(raw.discovered) ? [...new Set(raw.discovered)].slice(0, 200) : [];
  out.missions = {};
  if (isObj(raw.missions)) {
    for (const [k, v] of Object.entries(raw.missions)) {
      if (isObj(v) && isStrArr(v.team)) out.missions[k] = { cleared: v.cleared === true, team: v.team.slice(0, 4), at: Number(v.at) || 0 };
    }
  }
  out.inquiry = sanitizeInquiry(raw.inquiry);
  // older saves: treat what was already reached as known, so the player is not flooded with discoveries
  out.knowledge = isStrArr(raw.knowledge) ? [...new Set(raw.knowledge)].slice(0, 100) : reachedKnowledge(out);
  // ---- 2026-12-07 rebuild block (older saves are migrated, never reset)
  out.v4 = sanitizeV4(raw.v4, out);
  // ---- 2026-12-08 v5 block (optional; missing in older saves)
  const v5 = sanitizeV5(raw.v5);
  if (v5) out.v5 = v5;
  else delete out.v5; // (base came from newSave, which marks v5.1)
  // ---- 2026-12-10 v5.1: a save made before v5.1 keeps the old boards (and their key); new saves use the v5.1 routes only
  if (out.v5?.ver !== 51) out.flags['v51.legacy'] = true;
  // ---- 2026-12-11 v6 block (optional; an older save gets it on first use, nothing is reset)
  const v6s = sanitizeV6(raw.v6);
  if (v6s) out.v6 = v6s;
  else delete out.v6;
  // regions 4–8 open from the progress already made (stage03 cleared → 4–7 open); never closes anything
  syncOpen6(out);
  // ---- 2026-12-12 v6 final: stages 1–3 on the shared 3-column board + puzzle (once; nothing is lost)
  migrateEarly(out);
  // ---- 2026-12-13 v7: bond / training games (optional; an older save starts at bond 0, nothing else changes)
  const bond = sanitizeBond(raw.bond);
  if (bond) out.bond = bond;
  else delete out.bond;
  return out;
}

function sanitizeBoard(v: unknown): SaveData['boards'][string] | null {
  if (!isObj(v)) return null;
  const phase = [1, 2, 3, 4, 5, 6].includes(Number(v.phase)) ? (Number(v.phase) as 1) : 1;
  const maxPhase = [1, 2, 3, 4, 5, 6].includes(Number(v.maxPhase)) ? (Number(v.maxPhase) as 1) : phase;
  const sorted: Record<string, 'sure' | 'guess' | 'condition'> = {};
  if (isObj(v.sorted)) for (const [k, b] of Object.entries(v.sorted)) if (b === 'sure' || b === 'guess' || b === 'condition') sorted[k] = b;
  const pos = Array.isArray(v.pos) ? v.pos.filter((p): p is { id: string; x: number; y: number } => isObj(p) && typeof p.id === 'string' && Number.isFinite(p.x) && Number.isFinite(p.y)).slice(0, 80) : [];
  const edges = Array.isArray(v.edges) ? v.edges.filter((e): e is { id: string; source: string; target: string; kind: 'cause' | 'solution' } => isObj(e) && typeof e.id === 'string' && typeof e.source === 'string' && typeof e.target === 'string' && (e.kind === 'cause' || e.kind === 'solution')).slice(0, 120) : [];
  const stakeholders: Record<string, string[]> = {};
  if (isObj(v.stakeholders)) for (const [k, a] of Object.entries(v.stakeholders)) if (isStrArr(a)) stakeholders[k] = a.slice(0, 6);
  const solutions = Array.isArray(v.solutions) ? v.solutions.filter((x): x is { id: string; monsters: string[]; demeritSeen: boolean } => isObj(x) && typeof x.id === 'string' && isStrArr(x.monsters)).map((x) => ({ id: x.id, monsters: x.monsters.slice(0, 3), demeritSeen: x.demeritSeen === true })).slice(0, 20) : [];
  return { phase, maxPhase: Math.max(phase, maxPhase) as 1, sorted, sortMistakes: Math.max(0, Number(v.sortMistakes) || 0), pos, edges, stakeholders, solutions, checks: Math.max(0, Number(v.checks) || 0), done: v.done === true };
}

export type LoadResult =
  | { status: 'ok'; save: SaveData }
  | { status: 'recovered'; save: SaveData }
  | { status: 'empty' }
  | { status: 'corrupt' };

export function loadSave(storage: KVStorage | null = defaultStorage()): LoadResult {
  if (!storage) return { status: 'empty' };
  const main = storage.getItem(SAVE_KEY);
  const bak = storage.getItem(BACKUP_KEY);
  if (!main && !bak) return { status: 'empty' };
  const parse = (s: string | null) => {
    if (!s) return null;
    try {
      return sanitize(JSON.parse(s));
    } catch {
      return null;
    }
  };
  const m = parse(main);
  if (m && main) backupBeforeMigration(storage, main);
  if (m) return { status: 'ok', save: m };
  const b = parse(bak);
  if (b) return { status: 'recovered', save: b };
  return { status: 'corrupt' };
}

/** Keep a copy of a save made before v6 final (only once; the migration itself never changes the stored copy). */
function backupBeforeMigration(storage: KVStorage, main: string) {
  try {
    if (storage.getItem(PRE_V6F_KEY)) return;
    const raw = JSON.parse(main) as { flags?: Record<string, unknown> };
    if (raw?.flags?.[MIGRATION_FLAG]) return;
    storage.setItem(PRE_V6F_KEY, main);
  } catch {
    /* a broken save is handled by the caller */
  }
}

export function hasSave(storage: KVStorage | null = defaultStorage()): boolean {
  const r = loadSave(storage);
  return r.status === 'ok' || r.status === 'recovered';
}

export function writeSave(save: SaveData, storage: KVStorage | null = defaultStorage()): boolean {
  if (!storage) return false;
  try {
    const prev = storage.getItem(SAVE_KEY);
    if (prev) storage.setItem(BACKUP_KEY, prev);
    storage.setItem(SAVE_KEY, JSON.stringify({ ...save, updatedAt: Date.now() }));
    return true;
  } catch {
    return false;
  }
}

export function deleteSave(storage: KVStorage | null = defaultStorage()) {
  if (!storage) return;
  storage.removeItem(SAVE_KEY);
  storage.removeItem(BACKUP_KEY);
}

export function loadSettings(storage: KVStorage | null = defaultStorage()): Settings {
  if (!storage) return { ...DEFAULT_SETTINGS };
  try {
    const raw = JSON.parse(storage.getItem(SETTINGS_KEY) || 'null');
    if (!isObj(raw)) return { ...DEFAULT_SETTINGS };
    const clamp = (v: unknown, d: number) => (typeof v === 'number' && v >= 0 && v <= 1 ? v : d);
    return {
      bgm: clamp(raw.bgm, DEFAULT_SETTINGS.bgm),
      se: clamp(raw.se, DEFAULT_SETTINGS.se),
      mute: raw.mute === true,
      reduceMotion: raw.reduceMotion === true,
      ruby: raw.ruby !== false,
      textSpeed: raw.textSpeed === 'slow' || raw.textSpeed === 'fast' ? raw.textSpeed : 'normal',
    };
  } catch {
    return { ...DEFAULT_SETTINGS };
  }
}

export function writeSettings(s: Settings, storage: KVStorage | null = defaultStorage()) {
  try {
    storage?.setItem(SETTINGS_KEY, JSON.stringify(s));
  } catch {
    /* ignore */
  }
}

/** In-memory storage for tests */
export class MemoryStorage implements KVStorage {
  map = new Map<string, string>();
  getItem(k: string) {
    return this.map.has(k) ? this.map.get(k)! : null;
  }
  setItem(k: string, v: string) {
    this.map.set(k, v);
  }
  removeItem(k: string) {
    this.map.delete(k);
  }
}
