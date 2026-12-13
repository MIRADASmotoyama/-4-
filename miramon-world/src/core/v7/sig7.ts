// v7 signature games: the twelve reference models from the bond pack (signature_engine.mjs), typed.
// Pure functions; the screens (src/ui/v7/sig/*) build the plan step by step and call these to judge it.
/* eslint-disable @typescript-eslint/no-explicit-any */

export type SigCase = Record<string, any> & { id: string; monster: string; level: number };
export interface SigResult { ok: boolean; [k: string]: unknown }

const int = (x: unknown, min = 0, max = Infinity): x is number => Number.isInteger(x) && (x as number) >= min && (x as number) <= max;
const vec = (v: unknown, n: number): v is number[] => Array.isArray(v) && v.length === n && v.every((x) => int(x));
const sum = (v: number[]) => v.reduce((a, b) => a + b, 0);
const edgeAt = (edges: [string, string, number][], a: string, b: string) => edges.find((e) => (e[0] === a && e[1] === b) || (e[0] === b && e[1] === a));

export interface Vehicle { cargo: string[]; path: string[] }

/** logi and cure: cargo on vehicles, paths on a road/sea graph, deadlines */
export function transport(c: SigCase, v: { vehicles: Vehicle[] }): SigResult & { delivered?: Record<string, number>; reason?: string } {
  if (!v || !Array.isArray(v.vehicles) || v.vehicles.length !== c.vehicles.length) return { ok: false, reason: 'plan' };
  const delivered: Record<string, number> = {};
  const seen = new Set<string>();
  for (let i = 0; i < c.vehicles.length; i++) {
    const veh = c.vehicles[i]; const a = v.vehicles[i];
    if (!a || !Array.isArray(a.cargo) || !Array.isArray(a.path) || a.path[0] !== c.start) return { ok: false, reason: 'start' };
    let weight = 0;
    for (const id of a.cargo) {
      const l = c.loads.find((x: any) => x.id === id);
      if (!l || seen.has(id)) return { ok: false, reason: 'dup' };
      if (l.cold && !veh.cold) return { ok: false, reason: 'cold', load: id } as any;
      weight += l.size; seen.add(id);
    }
    if (weight > veh.capacity) return { ok: false, reason: 'capacity', vehicle: i } as any;
    let t = 0;
    for (let j = 1; j < a.path.length; j++) {
      const e = edgeAt(c.edges, a.path[j - 1], a.path[j]);
      if (!e) return { ok: false, reason: 'road' };
      t += e[2];
      for (const id of a.cargo) {
        const l = c.loads.find((x: any) => x.id === id);
        if (l.to === a.path[j] && delivered[id] === undefined) delivered[id] = t;
      }
    }
  }
  const ok = c.loads.every((l: any) => delivered[l.id] !== undefined && delivered[l.id] <= l.deadline);
  return { ok, delivered, reason: ok ? undefined : 'late' };
}

export function evaluateSignature(c: SigCase, v: any): SigResult {
  if (!v || typeof v !== 'object') return { ok: false };
  switch (c.monster) {
    case 'tech': {
      if (!Array.isArray(v.probes) || v.probes.length > 2 || new Set(v.probes).size !== v.probes.length || v.probes.some((x: string) => !(x in c.observations))) return { ok: false };
      const results = Object.fromEntries(v.probes.map((x: string) => [x, c.observations[x]]));
      return { ok: v.probes.includes('repeatA') && v.probes.includes('equipmentA') && v.request === c.correctRequest, results, evidence: v.probes.includes('repeatA') && v.probes.includes('equipmentA') };
    }
    case 'agri': {
      if (!Array.isArray(v.days) || v.days.length !== 3) return { ok: false };
      const growth = [0, 0, 0];
      for (let t = 0; t < 3; t++) {
        const a = v.days[t];
        if (!vec(a, 3) || sum(a) > c.water[t]) return { ok: false };
        a.forEach((x: number, i: number) => { if (x + c.rain[t] >= c.need[i]) growth[i]++; });
      }
      return { ok: sum(growth) >= 8 && growth.every((x) => x >= 2), growth };
    }
    case 'ener': {
      if (!int(v.shift, 0, 1) || !Array.isArray(v.actions) || v.actions.length !== 3) return { ok: false };
      let battery = 0; const periods: any[] = [];
      for (let t = 0; t < 3; t++) {
        const a = v.actions[t]; const d = c.demand[t] + (t === 1 ? v.shift : t === 2 ? -v.shift : 0); const g = c.generation[t];
        if (!a || !int(a.charge) || !int(a.discharge) || (a.charge && a.discharge) || a.charge > Math.max(0, g - d) || a.charge > c.capacity - battery || a.discharge > battery || a.discharge > Math.max(0, d - g)) return { ok: false };
        battery += a.charge - a.discharge;
        periods.push({ demand: d, generation: g, battery, shortage: Math.max(0, d - g - a.discharge) });
      }
      return { ok: periods.every((x) => x.shortage === 0), periods };
    }
    case 'logi': case 'cure': return transport(c, v);
    case 'aqua': {
      if (typeof v.repair !== 'boolean' || !vec(v.water, 3) || sum(v.water) > c.source || v.water[0] > c.treatment) return { ok: false };
      const cost = v.repair ? c.repairCost : 0;
      if (cost > c.budget) return { ok: false };
      const reached = [Math.max(0, v.water[0] - (v.repair ? 0 : c.leak)), v.water[1], v.water[2]];
      return { ok: reached.every((x, i) => x >= c.targets[i]), reached, cost };
    }
    case 'seed': {
      if (!vec(v.plots, 3) || sum(v.plots) !== c.plots) return { ok: false };
      const yields = c.targets.map((_: number, j: number) => sum(v.plots.map((n: number, i: number) => n * c.yields[i][j])));
      return { ok: yields.every((x: number, i: number) => x >= c.targets[i]), yields };
    }
    case 'dro': {
      if (!Array.isArray(v.actions)) return { ok: false };
      let pos = [0, 0]; let battery = c.battery; const photos = new Set<string>(); let charged = false;
      const key = (p: number[]) => p.join(',');
      for (const a of v.actions) {
        if (a.type === 'move') {
          if (!vec(a.to, 2) || a.to.some((n: number) => n > 3) || Math.abs(a.to[0] - pos[0]) + Math.abs(a.to[1] - pos[1]) !== 1 || c.blocked.includes(key(a.to))) return { ok: false };
          battery--; pos = a.to;
        } else if (a.type === 'scan') {
          if (!c.required.includes(key(pos)) || photos.has(key(pos))) return { ok: false };
          battery--; photos.add(key(pos));
        } else if (a.type === 'charge') {
          if (!c.pad || key(pos) !== c.pad || charged) return { ok: false };
          battery = Math.min(c.battery, battery + c.charge); charged = true;
        } else return { ok: false };
        if (battery < 0) return { ok: false };
      }
      return { ok: key(pos) === '0,0' && c.required.every((x: string) => photos.has(x)), battery, photos: [...photos], charged, pos };
    }
    case 'friz': {
      if (!Array.isArray(v.cool) || v.cool.length !== 4 || v.cool.some((x: unknown) => typeof x !== 'boolean') || typeof v.backup !== 'boolean') return { ok: false };
      const cost = (v.backup ? 1 : 0) + v.cool.filter(Boolean).length;
      if (cost > c.budget) return { ok: false, cost, over: true };
      let safe = true; const states: string[] = [];
      for (let i = 0; i < 4; i++) { safe = safe && v.cool[i] && (i !== c.failed || v.backup); states.push(safe ? '条件維持' : '安全確認待ち'); }
      return { ok: safe, states, cost };
    }
    case 'gear': {
      if (!Array.isArray(v.upgrades) || new Set(v.upgrades).size !== v.upgrades.length || v.upgrades.some((i: unknown) => !int(i, 0, 2))) return { ok: false };
      const cost = sum(v.upgrades.map((i: number) => c.upgradeCost[i]));
      if (cost > c.budget) return { ok: false, cost, over: true };
      const cap = c.capacity.map((x: number, i: number) => x + (v.upgrades.includes(i) ? c.upgradeEffect[i] : 0));
      const queue = [0, 0, 0]; let shipped = 0; const rounds: any[] = [];
      for (let t = 0; t < 3; t++) {
        queue[0] += c.input; const done: number[] = [];
        for (let j = 0; j < 3; j++) { const n = Math.min(queue[j], cap[j]); queue[j] -= n; done.push(n); if (j < 2) queue[j + 1] += n; else shipped += n; }
        rounds.push({ done, queue: [...queue], shipped });
      }
      return { ok: shipped >= c.target, shipped, rounds, cost, cap };
    }
    case 'coin': {
      if (!int(v.price, 3, 5)) return { ok: false };
      const sold = Math.min(c.stock, c.demand[v.price - 3]); const revenue = sold * v.price; const profit = revenue - c.cost;
      return { ok: profit >= c.profitTarget && sold >= c.soldTarget, sold, revenue, profit, remaining: c.stock - sold };
    }
    case 'link': {
      if (!Array.isArray(v.lines) || new Set(v.lines).size !== v.lines.length || v.lines.some((i: unknown) => !int(i, 0, c.edges.length - 1)) || v.lines.length > c.budget) return { ok: false };
      const connected = (dest: string, remove = -1) => {
        const visited = new Set(['H']); const q = ['H'];
        while (q.length) {
          const x = q.shift()!;
          for (const i of v.lines) {
            if (i === remove) continue;
            const [a, b] = c.edges[i]; const next = a === x ? b : b === x ? a : null;
            if (next && !visited.has(next)) { visited.add(next); q.push(next); }
          }
        }
        return visited.has(dest);
      };
      const normal = ['S', 'C'].every((x) => connected(x));
      const failures = v.lines.map((i: number) => ({ removed: i, ok: c.protect.every((x: string) => connected(x, i)) }));
      return { ok: normal && failures.every((x: any) => x.ok), normal, failures, reach: { S: connected('S'), C: connected('C') } };
    }
  }
  return { ok: false };
}
