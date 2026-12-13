// v7 tests: finds a valid plan for a short-game case (brute force on the small boards). Used by unit and E2E tests only.
import { evaluateShort, type AllocateCase, type AnyCase, type Answer, type BuildCase, type GameType, type RouteCase, type ScheduleCase } from '../../src/core/v7/engine7';

export function solve(type: GameType, c: AnyCase): Answer | null {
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
