// v6: which regions are open (no engine import, so save.ts can call it at load time).
import type { SaveData } from '../types';
import { firstInvestDone } from './finance6';

export const MID4 = ['stage04', 'stage05', 'stage06', 'stage07'] as const;

/** Open what the progress allows (idempotent; never closes or un-clears anything). Called on load and after each clear. */
export function syncOpen6(s: SaveData) {
  const open = (id: string) => { if (!s.stages[id] || s.stages[id] === 'locked') s.stages[id] = 'open'; };
  if (s.stages.stage03 === 'cleared') MID4.forEach(open);
  if (MID4.every((id) => s.stages[id] === 'cleared')) open('stage08');
  if (s.stages.stage03 === 'cleared' && firstInvestDone(s)) open('bonus');
}

