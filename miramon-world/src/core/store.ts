// Minimal observable store. React subscribes via useSyncExternalStore; Phaser subscribes directly.
// The single source of truth for game progress is `save`; `ui` holds transient screen state.
import type { Action, Condition, MonsterId, SaveData, ScreenId, Settings } from './types';
import { DEFAULT_SETTINGS } from './types';
import { newSave } from './save';

export interface DialogueState {
  id: string;
  index: number;
}

export interface UiState {
  screen: ScreenId;
  params: Record<string, unknown>;
  /** stack of overlay panels opened on top of the main screen (menu, zukan...) */
  overlay: ScreenId | null;
  overlayParams: Record<string, unknown>;
  dialogue: DialogueState | null;
  dialogueQueue: string[];
  toast: { text: string; key: number } | null;
  /** true while any modal UI should block world input */
  busy: boolean;
  interactHint: { id: string; label: string } | null;
  /** v4.1: places on the current map the player can walk to with the 行き先 button */
  navList?: { id: string; label: string; kind: string }[];
  /** v4.1: true while the hero walks with the 行き先 button */
  navWalking?: boolean;
  /** v7: true while the hero's room is the base of the open screens (closing one goes back to the room) */
  roomReturn?: boolean;
}

export interface GameState {
  save: SaveData;
  settings: Settings;
  ui: UiState;
}

type Listener = () => void;

const initialUi = (): UiState => ({
  screen: 'title',
  params: {},
  overlay: null,
  overlayParams: {},
  dialogue: null,
  dialogueQueue: [],
  toast: null,
  busy: false,
  interactHint: null,
});

class GameStore {
  private state: GameState;
  private listeners = new Set<Listener>();

  constructor() {
    this.state = { save: newSave(), settings: { ...DEFAULT_SETTINGS }, ui: initialUi() };
  }

  get = (): GameState => this.state;

  subscribe = (fn: Listener): (() => void) => {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  };

  private emit() {
    for (const l of [...this.listeners]) l();
  }

  setSave(update: (s: SaveData) => SaveData | void) {
    const draft = structuredClone(this.state.save);
    const res = update(draft) ?? draft;
    res.updatedAt = Date.now();
    this.state = { ...this.state, save: res };
    this.emit();
  }

  replaceSave(save: SaveData) {
    this.state = { ...this.state, save };
    this.emit();
  }

  setSettings(patch: Partial<Settings>) {
    this.state = { ...this.state, settings: { ...this.state.settings, ...patch } };
    this.emit();
  }

  setUi(patch: Partial<UiState>) {
    this.state = { ...this.state, ui: { ...this.state.ui, ...patch } };
    this.emit();
  }

  resetUi() {
    this.state = { ...this.state, ui: initialUi() };
    this.emit();
  }
}

export const store = new GameStore();

// ---------- helpers ----------
export function getFlag(key: string) {
  return store.get().save.flags[key];
}

export function has(id: MonsterId, includeBorrowed = true) {
  const m = store.get().save.monsters[id];
  if (!m) return false;
  return includeBorrowed || !m.borrowed;
}

export function check(cond: Condition | undefined, save: SaveData = store.get().save): boolean {
  if (!cond) return true;
  if ('all' in cond) return cond.all.every((c) => check(c, save));
  if ('any' in cond) return cond.any.some((c) => check(c, save));
  let r: boolean;
  if ('flag' in cond) {
    const v = save.flags[cond.flag];
    r = cond.eq === undefined ? !!v : v === cond.eq;
  } else if ('has' in cond) {
    r = !!save.monsters[cond.has];
  } else if ('clue' in cond) {
    r = save.clues.includes(cond.clue);
  } else if ('tech' in cond) {
    r = save.techs.includes(cond.tech);
  } else {
    r = save.stages[cond.stage] === cond.status;
  }
  return cond.not ? !r : r;
}

export type ActionHandler = (a: Action) => void;
