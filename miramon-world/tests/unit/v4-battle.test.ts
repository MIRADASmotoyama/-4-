// 2026-12-07: boss battles (pack battle.json) — every starter can win without equipment, investment or evolution.
import { describe, it, expect } from 'vitest';
import { startBattle, resolveTurn, autoActs, bossForStage, bossMove, usableLinks, PARTY_MAX, type Act } from '../../src/core/rules/battle';
import type { MonsterId } from '../../src/core/types';

function run(stage: string, party: MonsterId[], techs: string[] = [], max = 40) {
  let s = startBattle(stage, 'final', party, { v5: false });
  for (let i = 0; i < max && !s.result; i++) s = resolveTurn(s, autoActs(s, techs));
  return s;
}

describe('boss battle rules', () => {
  it('party is capped at 3 and HP starts full', () => {
    const s = startBattle('stage01', 'final', ['tech', 'agri', 'aqua', 'logi'], { v5: false });
    expect(s.party.length).toBe(PARTY_MAX);
    expect(s.party.every((f) => f.hp === 100)).toBe(true);
    expect(s.boss.hp).toBe(210);
  });
  it('telegraph shows the real target of a single attack before choosing', () => {
    const s = startBattle('stage01', 'final', ['tech', 'agri'], { v5: false });
    expect(bossMove(s).type).toBe('single');
    const t = s.target!;
    const after = resolveTurn(s, [{ kind: 'attack' }, { kind: 'attack' }]);
    expect(after.party[t].hp).toBe(100 - 24);
    expect(after.party[1 - t].hp).toBe(100);
  });
  it('interrupt blocks the regen heal; missing it lets the boss heal', () => {
    let s = startBattle('stage01', 'final', ['ener', 'logi'], { v5: false });
    s = resolveTurn(s, [{ kind: 'attack' }, { kind: 'attack' }]); // vine
    expect(bossMove(s).id).toBe('regen');
    const hp = s.boss.hp;
    const healed = resolveTurn(s, [{ kind: 'attack' }, { kind: 'attack' }]);
    expect(healed.boss.hp).toBe(Math.min(210, hp - 44 + 30));
    const blocked = resolveTurn(s, [{ kind: 'interrupt' }, { kind: 'attack' }]);
    expect(blocked.boss.hp).toBe(hp - 8 - 22);
  });
  it('guard reduces damage to 40%; shield absorbs first', () => {
    let s = startBattle('stage01', 'final', ['ener', 'agri'], { v5: false });
    s = resolveTurn(s, [{ kind: 'attack' }, { kind: 'attack' }]);
    s = resolveTurn(s, [{ kind: 'interrupt' }, { kind: 'attack' }]);
    expect(bossMove(s).id).toBe('quake'); // 20 to everyone
    const g = resolveTurn(s, [{ kind: 'guard' }, { kind: 'attack' }]);
    expect(s.party[0].hp - g.party[0].hp).toBe(8);
    const sh = resolveTurn(s, [{ kind: 'attack' }, { kind: 'special' }]); // agri leaf guard 18
    expect(s.party[0].hp - sh.party[0].hp).toBe(2);
  });
  it('voltreis burst is weakened only when the charge was interrupted', () => {
    let s = startBattle('stage03', 'final', ['tech', 'ener', 'gear'], { v5: false });
    s = resolveTurn(s, [{ kind: 'guard' }, { kind: 'guard' }, { kind: 'guard' }]);
    const weak = resolveTurn(resolveTurn(s, [{ kind: 'special' }, { kind: 'attack' }, { kind: 'attack' }]), [{ kind: 'attack' }, { kind: 'attack' }, { kind: 'attack' }]);
    const strong = resolveTurn(resolveTurn(s, [{ kind: 'attack' }, { kind: 'attack' }, { kind: 'attack' }]), [{ kind: 'attack' }, { kind: 'attack' }, { kind: 'attack' }]);
    expect(weak.log.join()).toContain('全員に 16');
    expect(strong.log.join()).toContain('全員に 36');
  });
  it('first trial: barrier, nobody is knocked out, retreat after 2 turns', () => {
    let s = startBattle('stage02', 'initial', ['logi']);
    s = resolveTurn(s, [{ kind: 'attack' }]);
    expect(s.boss.hp).toBe(250);
    s = resolveTurn(s, [{ kind: 'attack' }]);
    expect(s.result).toBe('retreat');
    expect(s.party[0].hp).toBeGreaterThan(0);
  });
  it('link gauge: +25 per turn, link needs both members and a discovered tech, consumes both actions', () => {
    let s = startBattle('stage01', 'final', ['agri', 'aqua', 'logi'], { v5: false });
    for (let i = 0; i < 4; i++) s = resolveTurn(s, [{ kind: 'guard' }, { kind: 'guard' }, { kind: 'guard' }]);
    expect(s.gauge).toBe(100);
    expect(usableLinks(s, [])).toEqual([]);
    expect(usableLinks(s, ['agri-aqua']).map((l) => l.id)).toEqual(['agri-aqua']);
    const hp = s.boss.hp;
    expect(bossMove(s).id).toBe('regen');
    const link: Act = { kind: 'link', link: 'agri-aqua' };
    const after = resolveTurn(s, [link, link, { kind: 'interrupt' }]);
    expect(hp - after.boss.hp).toBe(36 + 8); // recipe's own battleEffects (no common 70) + the third member's interrupt
    expect(after.party.every((f) => f.hp === s.party[0].hp || f.hp >= 0)).toBe(true);
    expect(after.gauge).toBe(0);
  });
  it('all four starters win every final boss with a 3-member party, no equipment/evolution/investment', () => {
    const parties: Record<string, MonsterId[][]> = {
      stage01: [['tech', 'agri', 'logi'], ['agri', 'aqua', 'friz'], ['ener', 'aqua', 'agri'], ['logi', 'friz', 'agri']],
      stage02: [['tech', 'aqua', 'gear'], ['agri', 'aqua', 'dro'], ['ener', 'aqua', 'cure'], ['logi', 'aqua', 'gear']],
      stage03: [['tech', 'ener', 'gear'], ['agri', 'ener', 'link'], ['ener', 'gear', 'coin'], ['logi', 'ener', 'link']],
    };
    for (const [stage, list] of Object.entries(parties)) for (const p of list) {
      const s = run(stage, p);
      expect(s.result, `${stage} ${p.join('+')}`).toBe('win');
    }
  });
  it('starter + one helper (2 members) can also win stage 1', () => {
    for (const st of ['tech', 'agri', 'ener', 'logi'] as MonsterId[]) {
      const helper: MonsterId = st === 'agri' ? 'aqua' : 'agri';
      expect(run('stage01', [st, helper]).result, st).toBe('win');
    }
  });
  it('boss data matches the pack', () => {
    expect(bossForStage('stage02').name).toBe('サンドレイン');
    expect(bossForStage('stage03').hp).toBe(300);
  });
});
