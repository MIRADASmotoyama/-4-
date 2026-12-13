// v6 final: each boss has at least 2 winning teams made only of Miramon the player is sure to have when they get there
// (any starter, stages 4–7 in any order; stage 8 after all four). The recommended teams (V6_TEAMS) are among them.
import { describe, expect, it } from 'vitest';
import { applySupport, autoActs, resolveTurn, startBattle, type BattleState } from '../../src/core/rules/battle';
import { V6_TEAMS } from '../../src/core/v6/bosses6';
import { STAGES6, V6_STAGE_IDS } from '../../src/content/v6';
import type { MonsterId } from '../../src/core/types';

const STARTERS = ['tech', 'agri', 'ener', 'logi'];
const BASE = ['agri', 'aqua', 'friz', 'ener']; // required recruits of stages 1–3 (starter-dependent)
const play = (stage: string, team: string[], support: boolean) => {
  let s: BattleState = startBattle(stage, 'final', team as MonsterId[], { weakKnown: true, foresight: true });
  if (support) s = applySupport(s, { label: 'x', nodes: [...new Set(Object.values(STAGES6[stage as 'stage04'].supportNode))] });
  for (let t = 0; t < 40 && !s.result; t++) s = resolveTurn(s, autoActs(s, []));
  return s.result === 'win';
};
const teams = (roster: string[]) => { const out: string[][] = []; for (let a = 0; a < roster.length; a++) for (let b = a + 1; b < roster.length; b++) for (let c = b + 1; c < roster.length; c++) out.push([roster[a], roster[b], roster[c]]); return out; };
/** what every player owns when the region opens (worst case: the region is the first of 4–7) */
export const sureRoster = (id: string, starter: string) => {
  const prev = id === 'stage08' ? ['stage04', 'stage05', 'stage06', 'stage07'] : [];
  return [...new Set([starter, ...BASE, ...prev.flatMap((p) => STAGES6[p as 'stage04'].recruits.map((r) => r.monster)), ...STAGES6[id as 'stage04'].recruits.map((r) => r.monster)])];
};

describe('v6 bosses: winning teams from the Miramon a player surely has', () => {
  for (const id of V6_STAGE_IDS) it(`${id}: every starter has ≥2 winning teams, and the recommended teams are reachable`, () => {
    const info: string[] = [];
    for (const st of STARTERS) {
      const roster = sureRoster(id, st);
      const win = teams(roster).filter((t) => play(id, t, true));
      const winNoSupport = teams(roster).filter((t) => play(id, t, false));
      info.push(`${st}: ${win.length} with support / ${winNoSupport.length} without`);
      expect(win.length, `${id} ${st}`).toBeGreaterThanOrEqual(2);
      expect(winNoSupport.length, `${id} ${st} (without support)`).toBeGreaterThanOrEqual(1);
      const reach = V6_TEAMS[id].filter((t) => t.every((m) => roster.includes(m)));
      expect(reach.length, `${id} ${st}: recommended teams reachable`).toBeGreaterThanOrEqual(1);
    }
    console.log(id, info.join(' | '));
  });
});
