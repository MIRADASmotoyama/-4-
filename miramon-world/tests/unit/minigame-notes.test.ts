import { describe, it, expect } from 'vitest';
import { GAME_NOTES } from '../../src/ui/minigames/MinigameHost';

describe('minigame clear notes (one line, linked to the ability)', () => {
  it('every ability / recruit minigame has a short one-line note', () => {
    const games = ['repair', 'grow', 'circuit', 'pipes', 'carry', 'seeds', 'parts', 'ice', 'herbs', 'gears', 'antenna', 'budget'] as const;
    for (const g of games) {
      const n = GAME_NOTES[g];
      expect(n, g).toBeTruthy();
      expect(n!.length, g).toBeLessThanOrEqual(40);
      expect(n!.includes('\n')).toBe(false);
    }
  });
});
