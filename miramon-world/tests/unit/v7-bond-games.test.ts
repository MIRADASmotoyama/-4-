// v7: 72 training games (60 short + 12 signature) = 144 conditions, 156 quizzes. Every condition is checked for
// success (a solver finds a valid plan and the judge accepts it), failure (the untouched / a wrong plan is rejected)
// and invalid input (garbage never passes, never throws).
import { describe, expect, it } from 'vitest';
import { BOND_ORDER, bondPack, SIG_INFO } from '../../src/core/v7/data7';
import { evaluateShort, initialAnswer, isCompleteAttempt, normalizeNumber, quizCheck, shuffled, type AllocateCase, type AnyCase, type Answer, type BuildCase, type GameType, type RouteCase, type ScheduleCase } from '../../src/core/v7/engine7';
import { evaluateSignature } from '../../src/core/v7/sig7';

function solve(type: GameType, c: AnyCase): Answer | null {
  switch (type) {
    case 'sort': return (c as { items: { group: string }[] }).items.map((x) => x.group);
    case 'order': return (c as { items: string[] }).items.map((_, i) => i);
    case 'evidence': return (c as { items: { correct: boolean }[] }).items.flatMap((x, i) => (x.correct ? [i] : []));
    case 'allocate': {
      const k = c as AllocateCase;
      const v = k.rows.map((r) => r.lo);
      let left = k.total - v.reduce((a, b) => a + b, 0);
      k.rows.forEach((r, i) => { const add = Math.max(0, Math.min(left, r.hi - v[i])); v[i] += add; left -= add; });
      return left === 0 ? v : null;
    }
    case 'build': {
      const k = c as BuildCase;
      for (let m = 1; m < 1 << k.items.length; m++) {
        const v = k.items.flatMap((_, i) => (m & (1 << i) ? [i] : []));
        if (evaluateShort('build', c, v).ok) return v;
      }
      return null;
    }
    case 'route': {
      const k = c as RouteCase;
      const dfs = (p: string[]): string[] | null => {
        if (evaluateShort('route', c, p).ok) return p;
        if (p.length > k.nodes.length + 2) return null;
        const last = p[p.length - 1];
        for (const e of k.edges) {
          const n = e.a === last ? e.b : e.b === last ? e.a : null;
          if (n && p.filter((x) => x === n).length < 2) { const r = dfs([...p, n]); if (r) return r; }
        }
        return null;
      };
      return dfs([k.start]);
    }
    case 'schedule': {
      const k = c as ScheduleCase;
      const a: (string | null)[] = k.items.map(() => null);
      const go = (i: number): boolean => {
        if (i === k.items.length) return evaluateShort('schedule', c, a).ok;
        for (const b of k.items[i].allowed) { a[i] = b; if (go(i + 1)) return true; }
        a[i] = null;
        return false;
      };
      return go(0) ? [...a] : null;
    }
  }
}

/** a complete but wrong plan for the failure check */
function wrong(type: GameType, c: AnyCase): Answer {
  switch (type) {
    case 'sort': { const k = c as { groups: string[]; items: { group: string }[] }; return k.items.map((x) => k.groups.find((g) => g !== x.group)!); }
    case 'order': return (c as { items: string[] }).items.map((_, i, a) => a.length - 1 - i);
    case 'evidence': return (c as { items: { correct: boolean }[] }).items.flatMap((x, i) => (!x.correct ? [i] : []));
    case 'allocate': { const k = c as AllocateCase; return k.rows.map((_, i) => (i === 0 ? k.total : 0)); }
    case 'build': return [];
    case 'route': { const k = c as RouteCase; return [k.start, k.end]; }
    case 'schedule': { const k = c as ScheduleCase; return k.items.map(() => k.bins[0].label); }
  }
}

const GARBAGE: unknown[] = [null, undefined, 'abc', 42, {}, [null], [-1], ['x', 'y'], [1.5], [99, 99]];

describe('v7 data: 12 monsters × (5 short games × 2 + 2 signature) and 13 quizzes', () => {
  it('counts match the pack (60 short / 12 signature / 144 conditions / 156 quizzes)', () => {
    let games = 0, cases = 0, sig = 0, quizzes = 0;
    for (const m of BOND_ORDER) {
      const p = bondPack(m);
      expect(p.monster.id).toBe(m);
      games += p.games.length; cases += p.games.reduce((s, g) => s + g.cases.length, 0); sig += p.signature.length; quizzes += p.quizzes.length;
      expect(SIG_INFO[m].title.length).toBeGreaterThan(0);
    }
    expect([games, cases + sig, sig, quizzes]).toEqual([60, 144, 24, 156]);
  });
  it('ids are unique', () => {
    const ids = BOND_ORDER.flatMap((m) => { const p = bondPack(m); return [...p.games.flatMap((g) => g.cases.map((c) => c.id)), ...p.signature.map((s) => s.id), ...p.quizzes.map((q) => q.id)]; });
    expect(new Set(ids).size).toBe(ids.length);
  });
});

describe('v7 short games: 120 conditions', () => {
  for (const m of BOND_ORDER) for (const g of bondPack(m).games) for (const c of g.cases) {
    it(`${c.id} (${g.type}) success / failure / invalid`, () => {
      const sol = solve(g.type, c);
      expect(sol, 'a valid plan exists').not.toBeNull();
      expect(evaluateShort(g.type, c, sol!).ok).toBe(true);
      expect(isCompleteAttempt(g.type, c, sol!)).toBe(true);
      // the untouched board is neither a success nor a rewarded attempt
      const init = initialAnswer(g.type, c);
      expect(evaluateShort(g.type, c, init).ok).toBe(false);
      expect(isCompleteAttempt(g.type, c, init)).toBe(false);
      expect(evaluateShort(g.type, c, wrong(g.type, c)).ok).toBe(false);
      for (const x of GARBAGE) expect(() => evaluateShort(g.type, c, x as Answer)).not.toThrow();
      for (const x of GARBAGE) expect(evaluateShort(g.type, c, x as Answer).ok).toBe(false);
    });
  }
});

describe('v7 signature games: 24 conditions', () => {
  for (const m of BOND_ORDER) for (const c of bondPack(m).signature) {
    it(`${c.id} example plan passes, example failure and garbage fail`, () => {
      expect(evaluateSignature(c, c.exampleSolution).ok).toBe(true);
      expect(evaluateSignature(c, c.exampleFailure).ok).toBe(false);
      for (const x of [...GARBAGE, { vehicles: [] }, { days: [] }, { plots: [9, 9, 9] }, { price: 99 }, { lines: [0, 0] }, { actions: [{ type: 'fly' }] }]) {
        expect(() => evaluateSignature(c, x)).not.toThrow();
        expect(evaluateSignature(c, x).ok).toBe(false);
      }
    });
  }
  it('more than one plan is accepted (examples are not the only answer)', () => {
    const agri = bondPack('agri').signature[0];
    expect(evaluateSignature(agri, { days: [[2, 3, 1], [1, 2, 0], [2, 3, 1]] }).ok).toBe(true);
    expect(evaluateSignature(agri, { days: [[2, 3, 1], [2, 2, 0], [2, 3, 1]] }).ok).toBe(true);
    const seed = bondPack('seed').signature[0];
    let seedOk = 0;
    for (let a = 0; a <= seed.plots; a++) for (let b = 0; a + b <= seed.plots; b++) if (evaluateSignature(seed, { plots: [a, b, seed.plots - a - b] }).ok) seedOk++;
    expect(seedOk).toBeGreaterThanOrEqual(2);
    const coin = bondPack('coin').signature[1];
    expect([3, 4, 5].filter((p) => evaluateSignature(coin, { price: p }).ok).length).toBeGreaterThanOrEqual(2);
    const gear = bondPack('gear').signature[0];
    expect([[1], [1, 2]].filter((u) => evaluateSignature(gear, { upgrades: u }).ok).length).toBe(2);
    const logi = bondPack('logi').signature[0];
    const alt = { vehicles: [{ cargo: ['coldA', 'normalA'], path: ['倉庫', '店A'] }, { cargo: ['normalB'], path: ['倉庫', '店A', '病院'] }] };
    expect(evaluateSignature(logi, alt).ok).toBe(true);
  });
  it('gives the reason for a failed transport plan (cold / capacity / late)', () => {
    const logi = bondPack('logi').signature[0];
    expect(evaluateSignature(logi, logi.exampleFailure).reason).toBe('cold');
    const over = { vehicles: [{ cargo: ['coldA', 'normalA', 'normalB'], path: ['倉庫', '店A'] }, { cargo: [], path: ['倉庫'] }] };
    expect(evaluateSignature(logi, over).reason).toBe('capacity');
  });
});

describe('v7 quizzes: 156 (explanation, answer, history-ready ids)', () => {
  for (const m of BOND_ORDER) for (const q of bondPack(m).quizzes) {
    it(`${q.id} (${q.type}) right / wrong / invalid`, () => {
      expect(q.explanation.length).toBeGreaterThan(4);
      expect(q.hint.length).toBeGreaterThan(2);
      if (q.type === 'number') {
        expect(quizCheck(q, String(q.answer))).toBe(true);
        expect(quizCheck(q, String(q.answer).replace(/\d/g, (d) => String.fromCharCode(d.charCodeAt(0) + 0xfee0)))).toBe(true);
        expect(quizCheck(q, String(Number(q.answer) + 1))).toBe(false);
        for (const x of ['', 'あ', '1.5', '１２３４５６７８９']) expect(quizCheck(q, x)).toBe(String(q.answer) === normalizeNumber(x));
      } else if (q.type === 'multi') {
        const a = q.answer as string[];
        expect(a.every((x) => q.options!.includes(x))).toBe(true);
        expect(quizCheck(q, [...a].reverse())).toBe(true);
        expect(quizCheck(q, a.slice(1))).toBe(false);
        expect(quizCheck(q, [...a, ...q.options!.filter((x) => !a.includes(x)).slice(0, 1)])).toBe(false);
        expect(quizCheck(q, [a[0], a[0]])).toBe(false);
      } else {
        expect(q.options).toContain(q.answer);
        for (const o of q.options!) expect(quizCheck(q, o)).toBe(o === q.answer);
      }
      expect(quizCheck(q, null)).toBe(false);
    });
  }
  it('shuffle is deterministic and keeps every option', () => {
    const xs = ['a', 'b', 'c', 'd'];
    expect(shuffled(xs, 7)).toEqual(shuffled(xs, 7));
    expect([...shuffled(xs, 7)].sort()).toEqual(xs);
  });
});
