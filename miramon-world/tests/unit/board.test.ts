import { describe, it, expect } from 'vitest';
import { BOARDS } from '../../src/content/boards';
import { CLUE_MAP } from '../../src/content/clues';
import { MONSTER_IDS } from '../../src/core/types';
import {
  autoLayout, solvedBoard, COL_W, classifyEdge, emptyBoard, evaluateMap, evaluateSolutions, evaluateStakeholders, overall, phase1Done, planSlots, sortCheck, unlockedCards,
  type BoardEdge, type BoardState,
} from '../../src/core/rules/board';
import { simulate, type Team } from '../../src/core/rules/stage01';
import { simulate02 } from '../../src/core/rules/stage02';
import { simulate03 } from '../../src/core/rules/stage03';

const coreEdges = (stage: string): BoardEdge[] =>
  BOARDS[stage].relations.filter((r) => r.kind === 'core').map((r, i) => ({ id: `e${i}`, source: r.from, target: r.to, kind: 'cause' }));

describe('board content integrity', () => {
  for (const [stage, def] of Object.entries(BOARDS)) {
    it(`${stage}: references are valid`, () => {
      const ids = def.cards.map((c) => c.id);
      expect(new Set(ids).size).toBe(ids.length);
      expect(ids).toContain(def.issue);
      for (const r of [...def.relations, ...def.misconceptions]) { expect(ids, `${r.from}`).toContain(r.from); expect(ids, `${r.to}`).toContain(r.to); }
      for (const c of def.chains) for (const s of c.steps) expect(ids).toContain(s);
      for (const rc of def.requiredChains) expect(def.chains.map((c) => c.id)).toContain(rc);
      for (const i of def.infos) expect(CLUE_MAP[i.clue], i.clue).toBeDefined();
      for (const c of def.cards) for (const r of c.requires) expect(CLUE_MAP[r], r).toBeDefined();
      for (const s of def.solutions) { for (const t of s.targets) expect(ids).toContain(t); for (const m of s.monsters) expect(MONSTER_IDS).toContain(m); }
      for (const g of def.keyCauses) for (const id of g.ids) expect(ids).toContain(id);
      for (const s of def.stakeholders) {
        expect(s.options.some((o) => o.kind === 'minus')).toBe(true);
        expect(s.options.some((o) => o.kind === 'plus')).toBe(true);
        expect(s.options.some((o) => o.kind === 'wrong')).toBe(true);
      }
      expect(def.stakeholders.length).toBeGreaterThanOrEqual(def.minStakeholders);
    });
    it(`${stage}: every required chain is made of reasonable relations`, () => {
      for (const id of def.requiredChains) {
        const c = def.chains.find((x) => x.id === id)!;
        for (let i = 0; i < c.steps.length - 1; i++) expect(classifyEdge(def, c.steps[i], c.steps[i + 1]).status, `${c.steps[i]}→${c.steps[i + 1]}`).not.toBe('wrong');
      }
    });
  }
  it('stage01 board supports branching and merging (not a single line)', () => {
    const def = BOARDS.stage01;
    const outs = (id: string) => def.relations.filter((r) => r.kind === 'core' && r.from === id).length;
    const ins = (id: string) => def.relations.filter((r) => r.kind === 'core' && r.to === id).length;
    expect(ins('shortage')).toBeGreaterThanOrEqual(3); // merge
    expect(ins('prod')).toBeGreaterThanOrEqual(2); // merge
    expect(outs('price')).toBeGreaterThanOrEqual(2); // branch
  });
});

describe('phase 1: fact / guess sorting', () => {
  it('distinguishes facts, guesses and conditions with hints', () => {
    const def = BOARDS.stage01;
    expect(sortCheck(def, 'i_price', 'sure').ok).toBe(false);
    expect(sortCheck(def, 'i_price', 'sure').hint).toContain('予想');
    expect(sortCheck(def, 'i_env', 'sure').hint).toContain('条件');
    expect(sortCheck(def, 'i_water60', 'sure').ok).toBe(true);
    const st = emptyBoard();
    const clues = ['k_water', 'k_price', 'k_env'];
    expect(phase1Done(def, st, clues)).toBe(false);
    st.sorted = { i_water: 'sure', i_price: 'guess', i_env: 'condition' };
    expect(phase1Done(def, st, clues)).toBe(true);
  });
});

describe('phase 2: cause map evaluation', () => {
  it('core relations complete the map for every stage', () => {
    for (const stage of Object.keys(BOARDS)) {
      const ev = evaluateMap(BOARDS[stage], coreEdges(stage));
      expect(ev.wrong, stage).toBe(0);
      expect(ev.complete, stage).toBe(true);
    }
  });
  it('wrong arrows are flagged with a hint, never with the answer', () => {
    const def = BOARDS.stage01;
    const edges = [...coreEdges('stage01'), { id: 'x', source: 'price', target: 'shortage', kind: 'cause' as const }];
    const ev = evaluateMap(def, edges);
    expect(ev.status.x).toBe('wrong');
    expect(ev.complete).toBe(false);
    expect(ev.advice[0]).toContain('順番');
    expect(classifyEdge(def, 'prod', 'rain').status).toBe('wrong'); // reversed
  });
  it('shortcut arrows are accepted but suggest the missing middle card', () => {
    const c = classifyEdge(BOARDS.stage01, 'labor', 'prod');
    expect(c.status).toBe('skip');
    expect(c.hint).toContain('農作業が間に合わない');
  });
  it('hints become more concrete after repeated checks', () => {
    const def = BOARDS.stage01;
    const partial = coreEdges('stage01').filter((e) => !(e.source === 'cold'));
    expect(evaluateMap(def, partial, 0).advice.join()).not.toContain('ヒント：');
    expect(evaluateMap(def, partial, 1).advice.join()).toContain('冷蔵設備が足りない');
  });
});

describe('phase 3: stakeholders', () => {
  it('needs enough viewpoints, at least one opportunity, and no wrong impacts', () => {
    const def = BOARDS.stage01;
    const pick: Record<string, string[]> = { residents: ['a'], farmers: ['a'], logistics: ['a'], market: ['a'] };
    expect(evaluateStakeholders(def, pick).complete).toBe(false); // no plus
    pick.farmers = ['a', 'b'];
    expect(evaluateStakeholders(def, pick).complete).toBe(true);
    pick.nature = ['c'];
    const ev = evaluateStakeholders(def, pick);
    expect(ev.complete).toBe(false);
    expect(ev.wrong.length).toBe(1);
  });
});

function solvedState(stage: string, sols: { id: string; monsters: string[]; to: string[] }[]): BoardState {
  const st = emptyBoard();
  st.edges = coreEdges(stage);
  st.solutions = sols.map((s) => ({ id: s.id, monsters: s.monsters, demeritSeen: true }));
  sols.forEach((s) => s.to.forEach((t, i) => st.edges.push({ id: `s-${s.id}-${i}`, source: s.id, target: t, kind: 'solution' })));
  return st;
}

describe('phase 4-6: solutions → plan → project', () => {
  it('stage01: a full plan covers all key causes and maps to a successful project', () => {
    const st = solvedState('stage01', [
      { id: 'sol_water', monsters: ['aqua'], to: ['water'] },
      { id: 'sol_auto', monsters: ['tech'], to: ['labor'] },
      { id: 'sol_cold', monsters: ['friz'], to: ['spoil'] },
      { id: 'sol_logi', monsters: ['logi'], to: ['truck'] },
    ]);
    const ev = evaluateSolutions(BOARDS.stage01, st, ['aqua', 'tech', 'friz', 'logi']);
    expect(ev.complete).toBe(true);
    expect(ev.missing).toEqual([]);
    const slots = planSlots(BOARDS.stage01, st);
    expect(slots).toEqual({ water: 'aqua', farm: 'tech', storage: 'friz', delivery: 'logi' });
    expect(simulate(slots as Team).success).toBe(true);
  });
  it('a different valid plan (seed breeding) also works — no single fixed answer', () => {
    const st = solvedState('stage01', [
      { id: 'sol_water', monsters: ['aqua'], to: ['rain'] },
      { id: 'sol_breed', monsters: ['seed'], to: ['prod', 'water'] },
      { id: 'sol_cold', monsters: ['friz'], to: ['cold'] },
      { id: 'sol_logi', monsters: ['logi'], to: ['reach'] },
    ]);
    expect(evaluateSolutions(BOARDS.stage01, st, ['aqua', 'seed', 'friz', 'logi']).complete).toBe(true);
    expect(simulate(planSlots(BOARDS.stage01, st) as Team).success).toBe(true);
  });
  it('reports missing monsters for the collect phase and flags traps', () => {
    const st = solvedState('stage01', [
      { id: 'sol_water', monsters: ['aqua'], to: ['water'] },
      { id: 'trap_forest', monsters: ['agri'], to: ['prod'] },
    ]);
    const ev = evaluateSolutions(BOARDS.stage01, st, ['agri']);
    expect(ev.missing).toEqual(['aqua']);
    expect(ev.traps.length).toBe(1);
    expect(ev.complete).toBe(false);
    expect(ev.covered.find((c) => c.label === '保存')!.ok).toBe(false);
  });
  it('linking a solution to an unrelated cause gives a hint', () => {
    const st = solvedState('stage01', [{ id: 'sol_logi', monsters: ['logi'], to: ['rain'] }]);
    expect(evaluateSolutions(BOARDS.stage01, st, ['logi']).wrongLinks.length).toBe(1);
  });
  it('stage02 / stage03 plans map onto their own project mechanics', () => {
    const s2 = solvedState('stage02', [
      { id: 'sol_purify', monsters: ['aqua'], to: ['dirty'] },
      { id: 'sol_pipe', monsters: ['gear'], to: ['leak'] },
      { id: 'sol_routeB', monsters: [], to: ['loss'] },
    ]);
    const p2 = planSlots(BOARDS.stage02, s2);
    expect(p2).toEqual({ purifier: 'aqua', pipe: 'gear', route: 'B' });
    expect(simulate02({ purifier: p2.purifier, pipe: p2.pipe, route: 'B' }).success).toBe(true);
    const s3 = solvedState('stage03', [
      { id: 'sol_solar', monsters: ['ener'], to: ['oldplant'] },
      { id: 'sol_wind', monsters: ['gear'], to: ['lowsupply'] },
      { id: 'sol_battery', monsters: ['tech'], to: ['nostorage'] },
      { id: 'sol_shift', monsters: ['link'], to: ['peak'] },
    ]);
    const p3 = planSlots(BOARDS.stage03, s3);
    expect(p3).toEqual({ gen1: 'ener', gen2: 'gear', storage: 'tech', saving: 'link' });
    expect(simulate03(p3).success).toBe(true);
    expect(evaluateSolutions(BOARDS.stage03, s3, ['ener', 'gear', 'tech', 'link']).complete).toBe(true);
  });
  it('overall evaluation rates six criteria, not the number of arrows', () => {
    const st = solvedState('stage01', [
      { id: 'sol_water', monsters: ['aqua'], to: ['water'] },
      { id: 'sol_auto', monsters: ['tech'], to: ['labor'] },
      { id: 'sol_cold', monsters: ['friz'], to: ['spoil'] },
      { id: 'sol_logi', monsters: ['logi'], to: ['truck'] },
    ]);
    st.stakeholders = { residents: ['a'], farmers: ['a', 'b'], logistics: ['a'], market: ['a'], nature: ['a'], future: ['b'] };
    const allClues = Object.keys(CLUE_MAP);
    const c = overall(BOARDS.stage01, st, allClues, ['aqua', 'tech', 'friz', 'logi']);
    expect(c.length).toBe(6);
    expect(c.every((x) => x.stars === 3)).toBe(true);
    const spam = { ...st, edges: [...st.edges, ...Array.from({ length: 10 }, (_, i) => ({ id: `w${i}`, source: 'household', target: 'rain', kind: 'cause' as const }))] };
    expect(overall(BOARDS.stage01, spam, allClues, []).find((x) => x.id === 'logic')!.stars).toBe(1);
  });
});

describe('layout', () => {
  it('auto layout places every card without stacking two on the same spot', () => {
    const def = BOARDS.stage01;
    const ids = unlockedCards(def, Object.keys(CLUE_MAP)).map((c) => c.id).concat(['sol_water', 'sol_logi']);
    const pos = autoLayout(def, ids, coreEdges('stage01'));
    expect(pos.length).toBe(ids.length);
    const keys = new Set(pos.map((p) => `${p.x},${p.y}`));
    expect(keys.size).toBe(pos.length);
    const shortage = pos.find((p) => p.id === 'shortage')!;
    const rain = pos.find((p) => p.id === 'rain')!;
    expect(shortage.x).toBeGreaterThan(rain.x);
  });
});

describe('board layout & reference plan (2026-11-30 UI)', () => {
  it('auto layout keeps every board within 4 columns so cards stay readable at 1280px', () => {
    for (const def of Object.values(BOARDS)) {
      const ids = def.cards.map((c) => c.id);
      const pos = autoLayout(def, ids, coreEdges(def.stage));
      expect(Math.max(...pos.map((p) => p.x))).toBeLessThanOrEqual(3 * COL_W);
      expect(new Set(pos.map((p) => `${p.x},${p.y}`)).size).toBe(pos.length);
    }
  });
  it('default card positions never overlap', () => {
    for (const def of Object.values(BOARDS)) {
      const r = def.cards.map((c) => ({ id: c.id, x: c.col * COL_W, y: c.row * 132, w: c.role === 'issue' ? 226 : 210, h: c.role === 'issue' ? 128 : 104 }));
      for (const a of r) for (const b of r) {
        if (a.id >= b.id) continue;
        const hit = a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
        expect(hit, `${def.stage}: ${a.id} overlaps ${b.id}`).toBe(false);
      }
    }
  });
  it('the reference plan of every stage passes all checks', () => {
    for (const def of Object.values(BOARDS)) {
      const st = solvedBoard(def);
      const clues = def.infos.map((i) => i.clue);
      const owned = MONSTER_IDS as string[];
      expect(evaluateMap(def, st.edges).complete, def.stage).toBe(true);
      expect(evaluateStakeholders(def, st.stakeholders).complete, def.stage).toBe(true);
      expect(evaluateSolutions(def, st, owned).complete, def.stage).toBe(true);
      expect(phase1Done(def, st, clues)).toBe(true);
      expect(overall(def, st, clues, owned).every((c) => c.stars >= 2)).toBe(true);
    }
  });
});
