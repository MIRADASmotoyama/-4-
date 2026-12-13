// Core type definitions shared by rules, content, UI and Phaser.
import monstersJson from '../data/monsters.json';
import type { BoardState } from './rules/board';
import type { V4State } from './v4';
import type { V5State } from './v5/state';
import type { V6State } from './v6/state';

export type MonsterId =
  | 'tech' | 'agri' | 'ener' | 'logi' | 'aqua' | 'seed'
  | 'dro' | 'friz' | 'gear' | 'coin' | 'cure' | 'link';

export const MONSTER_IDS: MonsterId[] = monstersJson.monsters.map((m) => m.id as MonsterId);
export const STARTER_IDS: MonsterId[] = ['tech', 'agri', 'ener', 'logi'];

export interface EvolutionDef { form: number; name: string; skill: string }
export interface MonsterDef {
  id: MonsterId;
  number: number;
  name: string;
  attribute: string;
  design: string;
  personality: string;
  fieldSkill: string;
  projectSkill: string;
  location: string;
  recruitment: string;
  starter: boolean;
  evolutions: EvolutionDef[];
  assetKey: string;
}

export type Gender = 'boy' | 'girl';
export type HairColor = 'brown' | 'black' | 'blond' | 'chestnut';
export type JacketColor = 'red' | 'blue' | 'yellow' | 'green';

export interface PlayerProfile {
  name: string;
  gender: Gender;
  hair: HairColor;
  jacket: JacketColor;
}

export interface OwnedMonster {
  id: MonsterId;
  level: number;
  exp: number;
  form: 1 | 2 | 3;
  obtainedAt: number;
  /** true when the monster is only borrowed from an NPC (temporary help) */
  borrowed?: boolean;
  /** equipment bought in the shop (e.g. work_gloves: works like +2 levels on the project boards) */
  gear?: string;
}

export type StageStatus = 'locked' | 'open' | 'cleared';

export interface SaveData {
  version: 1;
  createdAt: number;
  updatedAt: number;
  playTimeSec: number;
  player: PlayerProfile;
  location: { map: string; x: number; y: number };
  partner: MonsterId | null;
  companion: MonsterId | null;
  monsters: Partial<Record<MonsterId, OwnedMonster>>;
  seen: MonsterId[];
  techs: string[];
  clues: string[];
  flags: Record<string, boolean | number | string>;
  stages: Record<string, StageStatus>;
  stageBest: Record<string, StageResultSummary>;
  mira: number;
  items: Record<string, number>;
  labDecor: string[];
  opened: string[]; // opened chests / gathered points
  /** problem-solving board progress per stage (added 2026-11-30; older saves get {}) */
  boards: Record<string, BoardState>;
  favorites: string[];
  /** added 2026-12-03 (older v1 saves get defaults): action ids used in each stage's successful plan */
  usedActions: Record<string, string[]>;
  /** business case ids opened in REAL WORLD DISCOVERY */
  discovered: string[];
  /** applied missions after a stage clear */
  missions: Record<string, { cleared: boolean; team: string[]; at: number }>;
  /** own-solution submissions + research points (teacher-confirmed only) */
  inquiry: InquiryState;
  /** added 2026-12-04: industry-knowledge ids already announced ("agri:2"); older saves get what they had already reached */
  knowledge: string[];
  /** added 2026-12-07 (pack rebuild): player level, achievements, regions, learning log, investment. Older saves are migrated. */
  v4?: V4State;
  /** added 2026-12-08 (v5 inquiry RPG): thinking record, specialty missions, experiments, research. Optional. */
  v5?: V5State;
  /** added 2026-12-11 (v6): stages 4–8, the reasoning board / puzzle per region, practice investing. Optional. */
  v6?: V6State;
  /** added 2026-12-13 (v7): bond (親密度), training games and quizzes, the hero's room. Optional. */
  bond?: import('./v7/bondSave').BondState;
}

export type SubmissionStatus = 'draft' | 'pending' | 'needsRevision' | 'approved';
export interface SubmissionSnapshot { version: number; at: number; status: SubmissionStatus; method: string; reason: string; monsters: string[] }
export interface Submission {
  id: string;
  stageId: string;
  missionId: string;
  version: number;
  status: SubmissionStatus;
  method: string;
  reason: string;
  monsters: string[];
  /** game = tried with the in-game plan; inquiry = an idea to research (never simulated) */
  kind: 'game' | 'inquiry';
  gameResult: string;
  createdAt: number;
  updatedAt: number;
  teacherComment?: string;
  oral?: boolean;
  history: SubmissionSnapshot[];
}
export interface EvaluationRecord {
  evaluationId: string;
  evalVersion: number;
  submissionId: string;
  submissionVersion: number;
  points: Record<string, number>;
  total: number;
  delta: number;
  status: 'approved' | 'needsRevision';
  comment: string;
  oral: boolean;
  at: number;
  keyId: string;
}
export interface InquiryState {
  submissions: Submission[];
  /** submissionId -> what has been granted so far (prevents double grants) */
  ledger: Record<string, { evaluationId: string; evalVersion: number; granted: number }>;
  evaluations: EvaluationRecord[];
  rp: number;
  /** registered teacher public keys (prototype; see TEACHER_REVIEW_DESIGN.md) */
  teacherKeys: { keyId: string; jwk: JsonWebKey; addedAt: number }[];
}

export interface StageResultSummary {
  success: boolean;
  team: string[];
  score: Record<string, number>;
  at: number;
}

export interface Settings {
  bgm: number; // 0..1
  se: number; // 0..1
  mute: boolean;
  reduceMotion: boolean;
  ruby: boolean;
  textSpeed: 'slow' | 'normal' | 'fast';
}

export const DEFAULT_SETTINGS: Settings = {
  bgm: 0.5,
  se: 0.7,
  mute: false,
  reduceMotion: false,
  ruby: true,
  textSpeed: 'normal',
};

// ---- Conditions & actions used by dialogue / map content ----
export type Condition =
  | { flag: string; eq?: boolean | number | string; not?: boolean }
  | { has: MonsterId; not?: boolean }
  | { clue: string; not?: boolean }
  | { tech: string; not?: boolean }
  | { stage: string; status: StageStatus; not?: boolean }
  | { all: Condition[] }
  | { any: Condition[] };

export type Action =
  | { type: 'flag'; key: string; value?: boolean | number | string }
  | { type: 'clue'; id: string }
  | { type: 'mira'; amount: number }
  | { type: 'item'; id: string; n?: number }
  | { type: 'exp'; amount: number; target?: 'party' | MonsterId }
  | { type: 'monster'; id: MonsterId; borrowed?: boolean }
  | { type: 'seen'; id: MonsterId }
  | { type: 'open'; screen: ScreenId; params?: Record<string, unknown> }
  | { type: 'goto'; map: string; x?: number; y?: number }
  | { type: 'dialogue'; id: string }
  | { type: 'toast'; text: string }
  | { type: 'stage'; id: string; status: StageStatus }
  | { type: 'save' }
  | { type: 'close' }
  | { type: 'fx'; kind: 'restore' | 'sparkle' };

export type ScreenId =
  | 'title' | 'avatar' | 'story' | 'explore' | 'starter' | 'minigame'
  | 'encounter' | 'board' | 'placement' | 'worldmap' | 'lab' | 'zukan'
  | 'shop' | 'bag' | 'menu' | 'settings' | 'notebook' | 'stageIntro' | 'reward' | 'ending' | 'discovery' | 'mission' | 'inquiry' | 'requests'
  | 'battle' | 'party' | 'board5' | 'afterClear' | 'invest' | 'learning' | 'quiz' | 'companions' | 'worksheet' | 'quest5' | 'spmission' | 'links5' | 'research5' | 'vines51' | 'quest6' | 'gold6' | 'practice6' | 'room' | 'train';

export interface DialogueLine {
  /** speaker id (npc id, 'player', 'partner', monster id) or null for narration */
  s?: string | null;
  /** text. {漢字|かんじ} renders as ruby */
  t: string;
  /** optional expression or portrait override key */
  img?: string;
}

export interface DialogueChoice {
  label: string;
  actions?: Action[];
  next?: string; // dialogue id
}

export interface Dialogue {
  id: string;
  lines: DialogueLine[];
  choices?: DialogueChoice[];
  onEnd?: Action[];
}
