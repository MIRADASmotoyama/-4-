// v4.1 C: board inquiry rules (facts / evidence / hypotheses / compare / impact predictions / verify / mid-way save / key gate)
import { describe, expect, it } from 'vitest';
import { LESSONS } from '../../src/content/pack';
import { B5_SLOTS, b5Options, b5Simulate, type B5Plan, type B5Stage } from '../../src/core/rules/board5';
import { EVIDENCE, FACTS, HYPOTHESES, altPlan, compareOptions, impactTruth, impactWhy, sanitizeProgress, verifyTable } from '../../src/core/rules/inquiry';
import { CLUES } from '../../src/content/clues';
import { newSave } from '../../src/core/save';
import { sanitizeV4, saveBoardProgress, v4 } from '../../src/core/v4';
import { store } from '../../src/core/store';
import { approve } from '../../src/core/region';

const STAGES: B5Stage[] = ['stage01', 'stage02', 'stage03'];
const all = () => true;

/** every combination of the slot options (optional slots may be empty) */
function plans(stage: B5Stage): B5Plan[] {
  let out: B5Plan[] = [{}];
  for (const sl of B5_SLOTS[stage]) {
    const ids: (string | undefined)[] = b5Options(stage, sl.key).map((o) => o.id);
    if (sl.optional) ids.push(undefined);
    out = out.flatMap((p) => ids.map((id) => ({ ...p, [sl.key]: id })));
  }
  return out;
}

describe('v4.1 inquiry data', () => {
  it('evidence: one card per cause chain, real clue ids, distinct', () => {
    for (const st of STAGES) {
      const chains = LESSONS.find((l) => l.stage === st)!.steps.find((s) => s.id === 'causes')!.chains!;
      expect(EVIDENCE[st].length).toBe(chains.length);
      expect(new Set(EVIDENCE[st].map((e) => e.id)).size).toBe(chains.length);
      for (const e of EVIDENCE[st]) if (e.clue) expect(CLUES.some((c) => c.id === e.clue && c.stage === st)).toBe(true);
    }
  });
  it('facts: clue ids exist; the problem answer is not written in the facts', () => {
    for (const st of STAGES) {
      const problem = LESSONS.find((l) => l.stage === st)!.steps.find((s) => s.id === 'problem')!;
      const answer = problem.options![problem.answerIndex!];
      for (const f of FACTS[st]) {
        if (f.clue) expect(CLUES.some((c) => c.id === f.clue)).toBe(true);
        expect(f.text.includes(answer)).toBe(false);
      }
    }
  });
  it('hypotheses: exactly one strong and one weak, both with a reason', () => {
    for (const st of STAGES) {
      expect(HYPOTHESES[st].filter((h) => h.strong).length).toBe(1);
      expect(HYPOTHESES[st].filter((h) => !h.strong).length).toBe(1);
      for (const h of HYPOTHESES[st]) expect(h.why.length).toBeGreaterThan(10);
    }
  });
});

describe('v4.1 compare / impact / alternative / verify use only the existing calculation', () => {
  it('compareOptions matches the option list (cost and ability) and names a strength and a limit', () => {
    for (const st of STAGES) for (const sl of B5_SLOTS[st]) {
      const opts = b5Options(st, sl.key);
      const cmp = compareOptions(st, sl.key);
      expect(cmp.map((c) => [c.id, c.cost, c.ability])).toEqual(opts.map((o) => [o.id, o.cost, o.effect]));
      for (const c of cmp) { expect(c.strength).toBeTruthy(); expect(c.limit).toBeTruthy(); }
    }
  });
  it('impact truth is read from the meters; a success plan helps residents in every region', () => {
    for (const st of STAGES) {
      const ok = plans(st).map((p) => b5Simulate(st, p, [])).filter((r) => r.success);
      expect(ok.length).toBeGreaterThan(0);
      for (const r of ok) expect(impactTruth(st, r).residents).toBe('ok');
    }
  });
  it('stage 1: when food is grown but storage is weak, the explanation says it spoils (water→grow→keep→deliver)', () => {
    const weak = plans('stage01').map((p) => b5Simulate('stage01', p, [])).find((r) => r.meters[1].ok && !r.meters[2].ok);
    if (weak) expect(impactWhy('stage01', weak, 'residents')).toContain('保存');
    for (const st of STAGES) for (const p of plans(st).slice(0, 40)) {
      const r = b5Simulate(st, p, []);
      for (const w of ['residents', 'farmers', 'industry'] as const) expect(impactWhy(st, r, w).length).toBeGreaterThan(5);
    }
  });
  it('altPlan changes exactly one slot and its result equals b5Simulate of that plan', () => {
    for (const st of STAGES) {
      const base = plans(st).find((p) => b5Simulate(st, p, []).success)!;
      const alt = altPlan(st, base, [], all)!;
      expect(alt).toBeTruthy();
      const changed = Object.keys({ ...base, ...alt.plan }).filter((k) => base[k] !== alt.plan[k]);
      expect(changed).toEqual([alt.slot]);
      expect(alt.res).toEqual(b5Simulate(st, alt.plan, []));
    }
  });
  it('altPlan never proposes a monster that is not owned', () => {
    const owned = (id: string) => ['aqua', 'agri', 'friz', 'logi'].includes(id);
    const alt = altPlan('stage01', { water: 'aqua', farm: 'agri', storage: 'friz', delivery: 'logi' }, [], owned)!;
    expect(alt.to === undefined || owned(alt.to) || alt.to.startsWith('local_')).toBe(true);
  });
  it('verifyTable: before = no project, after = b5Simulate, goal and budget shown together', () => {
    for (const st of STAGES) {
      const p = plans(st).find((x) => b5Simulate(st, x, []).success)!;
      const t = verifyTable(st, p, []);
      const r = b5Simulate(st, p, []);
      expect(t.rows.map((x) => x.after)).toEqual(r.meters.map((m) => m.value));
      expect(t.rows.map((x) => x.goal)).toEqual(r.meters.map((m) => m.goal));
      expect(t.budget).toBe(r.budget);
      expect(t.cost).toBe(r.cost);
      const before = b5Simulate(st, st === 'stage02' ? { route: p.route } : {}, []);
      expect(t.rows.map((x) => x.before)).toEqual(before.meters.map((m) => m.value));
    }
  });
});

describe('v4.1 board mid-way save', () => {
  it('saves question position / plan / links / evidence / predictions and survives sanitize (reload)', () => {
    const s = newSave();
    saveBoardProgress(s, 'stage02', { step: 3, slotIdx: 2, plan: { purifier: 'aqua', pipe: 'logi', route: 'B' }, techs: ['link-tech'], links: [0, 2], evidence: { 0: 'ev_muddy' }, hypo: true, preds: { residents: 'ok', farmers: 'short' }, at: 5 });
    const back = sanitizeV4(JSON.parse(JSON.stringify(v4(s))), s);
    expect(back.boardProg?.stage02).toEqual({ step: 3, slotIdx: 2, plan: { purifier: 'aqua', pipe: 'logi', route: 'B' }, techs: ['link-tech'], links: [0, 2], evidence: { 0: 'ev_muddy' }, hypo: true, preds: { residents: 'ok', farmers: 'short' }, at: 5 });
    saveBoardProgress(s, 'stage02', null);
    expect(v4(s).boardProg?.stage02).toBeUndefined();
  });
  it('broken progress data is cleaned (no crash, bounded values)', () => {
    const p = sanitizeProgress({ step: 99, slotIdx: -4, plan: { a: 5, b: 'x' }, links: [1, 'x', 99], evidence: { 1: 'ev', 50: 'y' }, preds: { residents: 'maybe', farmers: 'ok' } })!;
    expect(p.step).toBe(4);
    expect(p.slotIdx).toBe(0);
    expect(p.plan).toEqual({ b: 'x' });
    expect(p.links).toEqual([1]);
    expect(p.evidence).toEqual({ 1: 'ev' });
    expect(p.preds).toEqual({ farmers: 'ok' });
    expect(sanitizeProgress('garbage')).toBeUndefined();
  });
});

describe('v4.1 key gate: every board needs the problem/cause thinking first', () => {
  it('approve() refuses before the cause step and accepts after it', () => {
    const s = newSave();
    s.stages.stage01 = 'open';
    v4(s).regions.stage01 = 'exploring';
    store.replaceSave(s);
    const plan = { stage: 'stage01' as const, team: ['aqua', 'agri', 'friz', 'logi'], techs: [], plan: {}, score: {}, usedActions: [] };
    expect(approve(plan)).toBe(false);
    expect(store.get().save.v4?.approved?.stage01).toBeUndefined();
    store.setSave((x) => { x.flags['s1.board'] = true; });
    // v5.1: a save made by v5.1 cannot take the key from an old board (only from a v5 plan) …
    expect(approve(plan)).toBe(false);
    expect(approve({ ...plan, plan: { v5: 'm_friz,m_logi' } })).toBe(true);
    store.setSave((x) => { delete x.v4!.approved.stage01; x.v4!.regions.stage01 = 'exploring'; x.flags['v51.legacy'] = true; });
    // … a save made before v5.1 keeps the old boards
    expect(approve(plan)).toBe(true);
    expect(store.get().save.v4?.approved?.stage01).toBeTruthy();
  });
});
