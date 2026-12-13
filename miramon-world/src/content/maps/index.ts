import type { MapDef } from './types';
import { TOWN } from './town';
import { FOREST } from './forest';
import { GREENLAND } from './greenland';
import { AQUAVALLEY, VOLTMOUNTAIN } from './stages23';

export const MAPS: Record<string, MapDef> = {
  town: TOWN,
  forest: FOREST,
  greenland: GREENLAND,
  aquavalley: AQUAVALLEY,
  voltmountain: VOLTMOUNTAIN,
};

export function getMap(id: string): MapDef {
  return MAPS[id] ?? TOWN;
}
