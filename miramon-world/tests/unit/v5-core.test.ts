// v5 (2026-12-08): inquiry RPG core rules — several valid plans, single-lever plans fail, prediction/reason before running,
// specialty missions resist random answers, Mira-Links are never required, boss battles reward strategy over mashing.
import { describe, it, expect } from 'vitest';
import { S1_CARDS, S1_GOAL, s1Evaluate, s1Simulate, s1Valid, checkMap, S1_TRUE_ARROWS, S1_ROOTS, judgeArrow } from '../../src/core/v5/s1';
import { S2_CARDS, s2Evaluate, s2Simulate, s2Valid, s2Solved, purifyOrder } from '../../src/core/v5/s2';
import { S3_CARDS, s3Evaluate, s3Simulate, s3Valid, s3Solved, forecastScore } from '../../src/core/v5/s3';
import { MISSIONS, checkStep, randomAnswer, type Answer, type Step } from '../../src/core/v5/missions';
import { LINK_SPECS, experiment } from '../../src/core/v5/links5';
import { runBlock, sanitizeV5, emptyV5 } from '../../src/core/v5/state';
import { applySupport, startBattle, resolveTurn, autoActs, type BattleState, type Act } from '../../src/core/rules/battle';
import type { MonsterId } from '../../src/core/types';
import linksJson from '../../src/data/links.json';

function subsets<T>(xs: T[], f: (s: T[]) => void) { for (let m = 0; m < (1 << xs.length); m++) f(xs.filter((_, i) => m & (1 << i))); }
const STARTERS = ['tech', 'agri', 'ener', 'logi'];
let seed = 7;
const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);

describe('stage 1 food flow', () => {
  it('matches the map clues (water 60, farm 60, keep 80%, delivery 70, arrivals 48)', () => {
    const f = s1Simulate([]);
    expect([f.water, f.produced, f.stored, f.delivered]).toEqual([60, 60, 48, 48]);
  });
  it('raising production only does not solve it (storage and trucks stop the flow)', () => {
    for (const p of [['w_pump', 'f_hire'], ['w_pump', 'f_hire', 'f_expand'], ['m_aqua', 'm_agri']]) expect(s1Simulate(p).eaten).toBeLessThan(S1_GOAL);
  });
  it('several different plans pass for every starter once aqua and friz have joined', () => {
    for (const st of STARTERS) {
      const owned = [st, 'aqua', 'friz'];
      const cand = S1_CARDS.filter((c) => !c.link && (!c.mon || owned.includes(c.mon))).map((c) => c.id);
      let pass = 0;
      subsets(cand, (ids) => { if (s1Valid(ids).ok && s1Evaluate(ids).pass) pass++; });
      expect(pass, st).toBeGreaterThanOrEqual(10);
    }
  });
  it('no single plan is best on every axis (trade-offs exist)', () => {
    const a = s1Evaluate(['m_aqua', 'm_agri', 'm_friz', 'm_logi', 'k_outlet', 's_fifo', 's_fridge']);
    const b = s1Evaluate(['m_aqua', 'm_agri', 'm_friz', 'm_logi', 'k_outlet', 's_fifo', 'm_seed']);
    expect(a.pass || b.pass).toBe(true);
    const stars = (e: typeof a) => e.axes.map((x) => x.stars);
    expect(stars(a)).not.toEqual(stars(b));
  });
  it('causal map: arrows need evidence; shortcuts are accepted; the distractor has no evidence', () => {
    expect(judgeArrow(S1_TRUE_ARROWS, 'cold', 'spoil', [])).toBe('needProof');
    expect(judgeArrow(S1_TRUE_ARROWS, 'cold', 'spoil', ['d_cold'])).toBe('proven');
    expect(judgeArrow(S1_TRUE_ARROWS, 'rain', 'few', [])).toBe('shortcut');
    expect(judgeArrow(S1_TRUE_ARROWS, 'eatmore', 'few', ['d_eat'])).toBe('noEvidence');
    const all = ['d_water', 'd_farm', 'd_cold', 'd_shelf', 'd_price'];
    expect(checkMap(S1_TRUE_ARROWS, [{ from: 'rain', to: 'water' }, { from: 'water', to: 'grow' }, { from: 'grow', to: 'few' }], all, S1_ROOTS, 'few').ready).toBe(false);
    expect(checkMap(S1_TRUE_ARROWS, [{ from: 'rain', to: 'few' }, { from: 'cold', to: 'few' }, { from: 'ugly', to: 'few' }], all, S1_ROOTS, 'few').ready).toBe(true);
  });
});

describe('stage 2 water network', () => {
  it('nothing built: no drinking water; purification order matters', () => {
    expect(s2Simulate([]).homes).toBe(0);
    expect(purifyOrder(['settle', 'filter', 'disinfect']).quality).toBe(3);
    expect(purifyOrder(['filter', 'settle', 'disinfect']).quality).toBe(1);
  });
  it('a plan that works in a normal week can fail in a dry week (advanced mission), and a different plan fixes it', () => {
    const base = ['src_spring', 'm_aqua', 'p_fix'];
    expect(s2Evaluate(base).pass).toBe(true);
    expect(s2Solved(s2Simulate(base, 'drought'))).toBe(false);
    expect(s2Solved(s2Simulate([...base, 't_tank', 'r_reuse'], 'drought'))).toBe(true);
  });
  it('Mira-Links change the result (stage 2 links matter) but are never required', () => {
    const plan = ['src_spring', 'm_aqua', 'p_fix'];
    expect(s2Simulate([...plan, 'l_link-tech']).served).toBeGreaterThan(s2Simulate(plan).served);
    const nolink = S2_CARDS.filter((c) => !c.link).map((c) => c.id);
    let any = false;
    subsets(nolink.slice(0, 14), (ids) => { if (!any && s2Valid(ids).ok && s2Evaluate(ids).pass) any = true; });
    expect(any).toBe(true);
  });
  it('every starter can pass the base week with friends met by then', () => {
    for (const st of STARTERS) {
      const owned = [st, 'aqua', 'cure'];
      const cand = S2_CARDS.filter((c) => !c.link && (!c.mon || owned.includes(c.mon))).map((c) => c.id);
      let pass = 0;
      subsets(cand, (ids) => { if (s2Valid(ids).ok && s2Evaluate(ids).pass) pass++; });
      expect(pass, st).toBeGreaterThanOrEqual(10);
    }
  });
});

describe('stage 3 energy forecast', () => {
  it('forecast scoring compares with the real totals', () => {
    const r = forecastScore({ morning: 50, day: 60, evening: 80, night: 40 });
    expect(r.map((x) => x.close)).toEqual([true, true, false, true]);
  });
  it('priority changes who is short, not how much', () => {
    const ids = ['m_ener'];
    const a = s3Simulate(ids, 'cloudy_windy', ['hospital', 'school', 'homes', 'factory']);
    const b = s3Simulate(ids, 'cloudy_windy', ['hospital', 'factory', 'school', 'homes']);
    expect(a.short).toBe(b.short);
    expect(JSON.stringify(a.blocks.map((x) => x.shortBy))).not.toBe(JSON.stringify(b.blocks.map((x) => x.shortBy)));
  });
  it('several plans pass for every starter; old plant alone fails', () => {
    expect(s3Solved(s3Simulate([], 'cloudy_windy'))).toBe(false);
    for (const st of STARTERS) {
      const owned = [st, 'aqua', 'gear', 'link', 'coin'];
      const cand = S3_CARDS.filter((c) => !c.link && (!c.mon || owned.includes(c.mon))).map((c) => c.id);
      let pass = 0;
      subsets(cand, (ids) => { if (s3Valid(ids).ok && s3Evaluate(ids, ['hospital', 'school', 'homes', 'factory'], 'cloudy_windy').pass) pass++; });
      expect(pass, st).toBeGreaterThanOrEqual(5);
    }
  });
});

describe('run needs thinking (anti brute force)', () => {
  it('prediction and a reason card are required (v5.1: the change is detected automatically, not asked)', () => {
    expect(runBlock({ runs: [] }, { pred: null, reasons: ['d_cold'] })).toMatch(/予想/);
    expect(runBlock({ runs: [] }, { pred: 60, reasons: [] })).toMatch(/理由/);
    expect(runBlock({ runs: [] }, { pred: 60, reasons: ['d_cold'] })).toBeNull();
    const one = { runs: [{}] } as never;
    expect(runBlock(one, { pred: 60, reasons: ['d_cold'] })).toBeNull();
    expect(runBlock(one, { pred: null, reasons: ['d_cold'] })).toMatch(/予想/);
  });
  it('v5 save block sanitises garbage and keeps old saves loadable', () => {
    expect(sanitizeV5(undefined)).toBeUndefined();
    const s = sanitizeV5({ quests: { stage01: { phase: 99, runs: [{ pred: { value: 'x' } }], arrows: [{ from: 1 }] } }, hints: { a: 9 } })!;
    expect(s.quests.stage01!.phase).toBe(20);
    expect(s.hints.a).toBe(4);
    expect(s.quests.stage01!.arrows).toEqual([]);
    expect(Object.keys(emptyV5())).toContain('missions');
  });
});

/** Every possible answer for a step (small spaces only). */
function allAnswers(step: Step): Answer[] {
  const perms = <T,>(xs: T[]): T[][] => (xs.length <= 1 ? [xs] : xs.flatMap((x, i) => perms([...xs.slice(0, i), ...xs.slice(i + 1)]).map((p) => [x, ...p])));
  if (step.kind === 'order') return perms(step.items.map((i) => i.id));
  if (step.kind === 'pick') { const out: string[][] = []; subsets(step.options.map((o) => o.id), (s) => { if (s.length >= step.min && s.length <= step.max) out.push(s); }); return out; }
  if (step.kind === 'sort') { let out: Record<string, string>[] = [{}]; for (const it of step.items) out = out.flatMap((m) => step.bins.map((b) => ({ ...m, [it.id]: b.id }))); return out; }
  let out: Record<string, number>[] = [{}];
  for (const t of step.targets) out = out.flatMap((m) => { const used = Object.values(m).reduce((a, b) => a + b, 0); const r: Record<string, number>[] = []; for (let v = 0; v + used <= step.total; v += step.step) r.push({ ...m, [t.id]: v }); return r; });
  return out;
}
describe('specialty missions (12 recruit + 12 evolution)', () => {
  it('there is one recruit and one different evolution mission per Miramon', () => {
    const mons = ['tech', 'agri', 'ener', 'logi', 'aqua', 'seed', 'dro', 'friz', 'gear', 'coin', 'cure', 'link'];
    for (const m of mons) {
      const r = MISSIONS.find((x) => x.id === `${m}.r`); const e = MISSIONS.find((x) => x.id === `${m}.e`);
      expect(r && e, m).toBeTruthy();
      expect(r!.title).not.toBe(e!.title);
    }
  });
  it('every step can be solved, and random answers rarely pass a whole mission', () => {
    for (const ms of MISSIONS) {
      let p = 1;
      for (const st of ms.steps) {
        const all = allAnswers(st);
        const good = all.filter((a) => checkStep(st, a).ok).length;
        expect(good, `${ms.id} ${st.prompt}`).toBeGreaterThan(0);
        let hit = 0;
        for (let i = 0; i < 400; i++) if (checkStep(st, randomAnswer(st, rnd)).ok) hit++;
        p *= hit / 400;
      }
      expect(p, ms.id).toBeLessThan(0.35);
    }
  });
});

describe('Mira-Link experiments (13)', () => {
  it('all 13 links have a spec, an experiment and keep the recipes', () => {
    expect(LINK_SPECS.length).toBe(13);
    expect(new Set(LINK_SPECS.map((l) => l.id))).toEqual(new Set(linksJson.recipes.map((r) => r.id)));
    for (const l of LINK_SPECS) expect(experiment(l.id).better, l.id).toBe('up');
  });
});

describe('v5 boss battles: strategy beats mashing', () => {
  const run = (st: BattleState, pol: (s: BattleState) => Act[]) => { let s = st; for (let i = 0; i < 40 && !s.result; i++) s = resolveTurn(s, pol(s)); return s; };
  const parties: Record<string, MonsterId[][]> = {
    stage01: [['agri', 'aqua', 'friz'], ['tech', 'aqua', 'logi'], ['ener', 'friz', 'logi'], ['logi', 'aqua', 'agri']],
    stage02: [['aqua', 'cure', 'tech'], ['logi', 'aqua', 'cure'], ['agri', 'aqua', 'gear'], ['ener', 'aqua', 'dro']],
    stage03: [['ener', 'link', 'gear'], ['tech', 'aqua', 'link'], ['agri', 'ener', 'gear'], ['logi', 'ener', 'coin']],
  };
  it('attack-only mashing does not win the final battles', () => {
    for (const [stage, list] of Object.entries(parties)) for (const p of list) {
      const s = run(startBattle(stage, 'final', p), (x) => x.party.map(() => ({ kind: 'attack' })));
      expect(s.result, `${stage} ${p}`).not.toBe('win');
    }
  });
  it('the reasoned plan (analyse, region work, interrupt, guard) wins with or without links', () => {
    for (const [stage, list] of Object.entries(parties)) for (const p of list) {
      // v6: a team that cannot do one role needs the approved facility for it (HP alone never wins)
      const start = stage === 'stage01' && p.join() === 'logi,aqua,agri' ? applySupport(startBattle(stage, 'final', p), { label: '倉庫', nodes: ['store'] }) : startBattle(stage, 'final', p);
      const s = run(start, (x) => autoActs(x, []));
      expect(s.result, `${stage} ${p}`).toBe('win');
    }
  });
  it('v6: without the missing role (no facility), HP alone never wins; the guard breaks only with the objective', () => {
    const s = run(startBattle('stage01', 'final', ['logi', 'aqua', 'agri']), (x) => autoActs(x, []));
    expect(s.result).not.toBe('win');
    expect(s.boss.hp).toBeGreaterThan(0);
  });
  it('there is more than one way to win (objective or HP)', () => {
    const wins = new Set<string>();
    for (const [stage, list] of Object.entries(parties)) for (const p of list) { const s = run(startBattle(stage, 'final', p, { weakKnown: true }), (x) => autoActs(x, [])); if (s.winBy) wins.add(`${stage}:${s.winBy}`); }
    expect([...wins].length).toBeGreaterThanOrEqual(3);
  });
});
