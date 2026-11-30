// Problem-solving board content model (data only; logic lives in core/rules/board.ts).
import type { MonsterId } from '../../core/types';

/** Where a piece of information came from / how sure it is. */
export type InfoTag = 'testimony' | 'fact' | 'data' | 'guess' | 'condition';
export const INFO_TAG_LABEL: Record<InfoTag, string> = {
  testimony: '住民の証言',
  fact: '現地の事実',
  data: '数値データ',
  guess: '予想・仮説',
  condition: '解決の条件',
};
/** Phase-1 sorting bins: is it certain, a guess, or a condition for the solution? */
export type SortBin = 'sure' | 'guess' | 'condition';
export const SORT_BIN_LABEL: Record<SortBin, string> = { sure: 'たしかな事実・データ', guess: '予想（まだわからない）', condition: '解決するときの条件' };

export interface InfoCard {
  id: string;
  clue: string; // clue id that unlocks the card
  title: string;
  text: string;
  tag: InfoTag;
  source: string;
  bin: SortBin;
  art: string; // art slot id
}

export type MapRole = 'cause' | 'effect' | 'issue' | 'impact';
export interface MapCard {
  id: string;
  title: string;
  text: string;
  role: MapRole;
  /** any of these clue ids unlocks the card ([] = always available) */
  requires: string[];
  /** info cards that support this card (shown as evidence) */
  evidence: string[];
  guess?: boolean;
  art: string;
  col: number; // default column (0 = left)
  row: number; // default row
}

/** A cause→effect relation that is reasonable. */
export interface Relation {
  from: string;
  to: string;
  /** core = part of a key chain, ok = also reasonable, skip = reasonable but skips a step */
  kind: 'core' | 'ok' | 'skip';
  note?: string;
}

/** A misconception with a tailored hint (shown instead of the generic one). */
export interface Misconception { from: string; to: string; hint: string }

export interface Chain { id: string; label: string; steps: string[] }

export interface StakeholderOption { id: string; text: string; kind: 'minus' | 'plus' | 'wrong'; why?: string }
export interface Stakeholder { id: string; name: string; art: string; options: StakeholderOption[] }

export interface SolutionCard {
  id: string;
  title: string;
  text: string;
  art: string;
  /** map card ids this solution addresses */
  targets: string[];
  /** monsters whose abilities fit; first = best */
  monsters: MonsterId[];
  cost: string;
  demerit: string;
  /** placement slot this solution maps to (stage specific) */
  slot?: string;
  /** a tempting but problematic idea */
  trap?: string;
  tech?: string; // related Mira-Link tech
}

export interface BoardDef {
  stage: string;
  title: string;
  issue: string; // id of the central issue card
  difficulty: 'easy' | 'normal' | 'free';
  intro: string;
  infos: InfoCard[];
  cards: MapCard[];
  relations: Relation[];
  misconceptions: Misconception[];
  chains: Chain[];
  /** chains that must be complete to finish phase 2 */
  requiredChains: string[];
  stakeholders: Stakeholder[];
  minStakeholders: number;
  solutions: SolutionCard[];
  /** groups of map card ids; the plan should address at least one card of each group */
  keyCauses: { label: string; ids: string[] }[];
  learning: string[];
  /** where to find each monster in this stage (phase 5) */
  monsterHints: Partial<Record<MonsterId, string>>;
}
