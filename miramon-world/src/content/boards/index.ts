import type { BoardDef } from './types';
import { BOARD_STAGE01 } from './stage01';
import { BOARD_STAGE02, BOARD_STAGE03 } from './stage23';

export const BOARDS: Record<string, BoardDef> = {
  stage01: BOARD_STAGE01,
  stage02: BOARD_STAGE02,
  stage03: BOARD_STAGE03,
};
export function boardFor(stage: string): BoardDef | undefined {
  return BOARDS[stage];
}
