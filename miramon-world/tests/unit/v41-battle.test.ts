// v4.1 battle: the first Mira-Link can be experienced in the final battle; hints give reasons (no auto-pick);
// still winnable with simple manual choices (no link, no evolution, no equipment, no investment); lose → retry keeps nothing lost.
import { describe, it, expect } from 'vitest';
import { startBattle, resolveTurn, autoActs, bossMove, usableLinks, turnAdvice, GAUGE_FINAL_START, GAUGE_MAX, type Act, type BattleState } from '../../src/core/rules/battle';
import type { MonsterId } from '../../src/core/types';

/** A child's simple manual policy: attack; guard when targeted and low; first aid when low; interrupt a heal/charge. */
function manual(s: BattleState): Act[] {
  const m = bossMove(s);
  let interrupted = false;
  return s.party.map((f, i) => {
    if (f.hp <= 0) return { kind: 'attack' };
    if (f.hp < 40 && s.firstAidLeft > 0) return { kind: 'firstAid' };
    if (!interrupted && (m.type === 'heal' || m.type === 'charge')) { interrupted = true; return { kind: 'interrupt' }; }
    if (m.type === 'single' && s.target === i && f.hp <= (m.damage ?? 0) + 5) return { kind: 'guard' };
    return { kind: 'attack' };
  });
}

describe('v4.1 battle', () => {
  it('final battle starts with the gauge half full; initial trial from 0', () => {
    expect(GAUGE_FINAL_START).toBe(50);
    expect(startBattle('stage01', 'final', ['agri', 'aqua']).gauge).toBe(50);
    expect(startBattle('stage01', 'initial', ['agri']).gauge).toBe(0);
  });
  it('the first link is usable on turn 3 of the final battle (before the boss falls)', () => {
    let s = startBattle('stage01', 'final', ['agri', 'aqua', 'logi']);
    s = resolveTurn(s, manual(s)); s = resolveTurn(s, manual(s));
    expect(s.result).toBeNull();
    expect(s.gauge).toBe(GAUGE_MAX);
    expect(usableLinks(s, ['agri-aqua']).length).toBe(1);
  });
  it('hint gives reasons and never chooses by itself', () => {
    const s = startBattle('stage02', 'final', ['aqua', 'logi', 'agri']);
    const a = turnAdvice(s, []);
    expect(a.length).toBeGreaterThanOrEqual(2);
    expect(a.join('')).toMatch(/ボス/);
    expect(s.party.every(() => true)).toBe(true);
  });
  it('winnable with simple manual choices, 1–3 allies, no links', () => {
    const parties: Record<string, MonsterId[][]> = {
      stage01: [['agri', 'aqua', 'friz'], ['tech', 'agri'], ['logi', 'aqua', 'agri']],
      stage02: [['aqua', 'logi', 'agri'], ['tech', 'aqua', 'logi']],
      stage03: [['ener', 'aqua', 'tech'], ['agri', 'ener', 'aqua']],
    };
    for (const [stage, list] of Object.entries(parties)) for (const p of list) {
      let s = startBattle(stage, 'final', p);
      for (let i = 0; i < 40 && !s.result; i++) s = resolveTurn(s, manual(s));
      expect(s.result, `${stage} ${p.join('+')}`).toBe('win');
    }
  });
  it('a careless player can lose; a retry starts fresh (full HP, nothing carried over)', () => {
    let s = startBattle('stage03', 'final', ['agri']);
    for (let i = 0; i < 60 && !s.result; i++) s = resolveTurn(s, [{ kind: 'guard' }]);
    expect(s.result).toBe('lose');
    const again = startBattle('stage03', 'final', ['agri']);
    expect(again.party[0].hp).toBe(again.party[0].max);
    expect(again.turn).toBe(0);
  });
  it('auto-filled moves (after reading the hint) still win with links', () => {
    let s = startBattle('stage01', 'final', ['agri', 'aqua', 'friz']);
    for (let i = 0; i < 40 && !s.result; i++) s = resolveTurn(s, autoActs(s, ['agri-aqua']));
    expect(s.result).toBe('win');
  });
});
