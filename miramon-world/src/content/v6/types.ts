// v6 region content (stages 4–8): investigation spots → board cards → puzzle → battle → recovery → the Miramon's story.
import type { BoardDef } from '../../core/v6/board3';
import type { StageKey } from '../../core/v6/sim';

export interface Spot6 {
  id: string;
  label: string;
  /** position on the region scene (percent) */
  x: number;
  y: number;
  /** who talks there (a local resident, shown by name; region portraits are not made yet) and what they say; 1–3 cards */
  who: string;
  line: string;
  cards: string[];
}
export interface Recruit6 { monster: string; where: string; line: string; q: string; options: string[]; answer: number; why: string }
export interface Source6 { org: string; title: string; url: string; checked: string }
export interface Stage6 {
  id: string;
  key: StageKey;
  name: string;
  title: string;
  /** colours of the temporary scene (no official art yet) */
  sky: string;
  ground: string;
  intro: string[];
  spots: Spot6[];
  board: BoardDef;
  /** puzzle slot → the main cause it answers */
  slotCause: Record<string, string>;
  /** how the result numbers read for children (unit, goal) */
  units: { main: string; goal: string; transfer: string };
  /** one line per metric: [key, label, unit] */
  metrics: [string, string, string][];
  recruits: Recruit6[];
  /** battle support from the residents in the approved plan: slot → objective node */
  supportNode: Record<string, string>;
  before: string;
  after: string;
  /** the Miramon explains Japan's real technology / efforts (never "Japan solved it completely") */
  story: { monster: string; lines: string[]; sources: Source6[] };
  /** related business domains for "which business would you support?" */
  domains: string[];
}

/** what the shared puzzle screen needs from a region (stages 1–8) */
export type PuzzleStage = Pick<Stage6, 'key' | 'board' | 'slotCause' | 'units' | 'metrics'>;
