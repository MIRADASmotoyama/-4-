// v6 region content index (stages 4–8).
import type { Stage6 } from './types';
import { STAGE04 } from './stage04';
import { STAGE05 } from './stage05';
import { STAGE06 } from './stage06';
import { STAGE07 } from './stage07';
import { STAGE08 } from './stage08';

export type V6StageId = 'stage04' | 'stage05' | 'stage06' | 'stage07' | 'stage08';
export const V6_STAGE_IDS: V6StageId[] = ['stage04', 'stage05', 'stage06', 'stage07', 'stage08'];
export const STAGES6: Record<V6StageId, Stage6> = { stage04: STAGE04, stage05: STAGE05, stage06: STAGE06, stage07: STAGE07, stage08: STAGE08 };
export const isV6Stage = (id: string): id is V6StageId => (V6_STAGE_IDS as string[]).includes(id);
export const stage6 = (id: string): Stage6 | undefined => (isV6Stage(id) ? STAGES6[id] : undefined);
export type { Stage6 } from './types';
