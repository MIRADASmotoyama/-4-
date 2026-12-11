import { describe, it, expect } from 'vitest';
import { applySupport, autoActs, resolveTurn, startBattle, type BattleState } from '../../src/core/rules/battle';
import { V6_TEAMS, V6_OBJECTIVES } from '../../src/core/v6/bosses6';
import { STAGES6, V6_STAGE_IDS } from '../../src/content/v6';
import type { MonsterId } from '../../src/core/types';

const play = (stage: string, team: string[], support: boolean, max = 40) => {
  let s: BattleState = startBattle(stage, 'final', team as MonsterId[], { weakKnown: true, foresight: true });
  if (support) s = applySupport(s, { label: 'x', nodes: [...new Set(Object.values(STAGES6[stage as 'stage04'].supportNode))] });
  for (let t = 0; t < max && !s.result; t++) s = resolveTurn(s, autoActs(s, []));
  return s;
};

describe('v6 bosses: objective first, several teams win, HP alone never wins', () => {
  for (const id of V6_STAGE_IDS) {
    it(`${id}: every example team wins with the plan's support`, () => {
      for (const team of V6_TEAMS[id]) {
        const s = play(id, team, true);
        expect(s.result, `${id} ${team.join(',')}`).toBe('win');
        expect(s.guardBroken).toBe(true);
      }
    });
    it(`${id}: a team without the right roles and without support cannot win by HP`, () => {
      const roles = new Set(V6_OBJECTIVES[id].nodes!.flatMap((n) => n.roles));
      const others = ['agri', 'aqua', 'seed', 'friz', 'cure', 'coin', 'ener', 'gear', 'logi', 'dro', 'tech', 'link'].filter((m) => !roles.has(m));
      const team = others.slice(0, 3);
      if (team.length < 1) return;
      const s = play(id, team, false);
      expect(s.result).not.toBe('win');
    });
    it(`${id}: with the plan's support even an off-role team can win (no forced Mira-Link)`, () => {
      const s = play(id, ['agri', 'aqua', 'seed'].filter((m) => m) as string[], true, 60);
      expect(s.result).toBe('win');
    });
  }
});
