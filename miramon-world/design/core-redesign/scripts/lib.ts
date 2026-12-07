// Shared helpers for the core-redesign analysis (read-only; never imported by the game).
import { writeFileSync, mkdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';

export const OUT = resolve(__dirname, '../data');
export function writeCsv(name: string, rows: Record<string, unknown>[]) {
  const p = resolve(OUT, name);
  mkdirSync(dirname(p), { recursive: true });
  if (!rows.length) { writeFileSync(p, ''); return; }
  const keys = Object.keys(rows[0]);
  const esc = (v: unknown) => { const s = v === undefined || v === null ? '' : String(v); return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s; };
  writeFileSync(p, '﻿' + [keys.join(','), ...rows.map((r) => keys.map((k) => esc(r[k])).join(','))].join('\n') + '\n');
}
export function writeJson(name: string, obj: unknown) {
  writeFileSync(resolve(OUT, name), JSON.stringify(obj, null, 1) + '\n');
}
/** all subsets of a list */
export function subsets<T>(xs: T[]): T[][] {
  const out: T[][] = [[]];
  for (const x of xs) { const n = out.length; for (let i = 0; i < n; i++) out.push([...out[i], x]); }
  return out;
}
export function cartesian<T>(lists: T[][]): T[][] {
  return lists.reduce<T[][]>((acc, l) => acc.flatMap((a) => l.map((x) => [...a, x])), [[]]);
}
export interface Scored { key: string; cost: number; env: number; out: number; success: boolean; monsters: string[]; techs: string[] }
/** Pareto filter over successes: minimise cost, maximise env and output. */
export function dominated(a: Scored, all: Scored[]): string | null {
  for (const b of all) {
    if (b === a || !b.success) continue;
    const ge = b.cost <= a.cost && b.env >= a.env && b.out >= a.out;
    const gt = b.cost < a.cost || b.env > a.env || b.out > a.out;
    if (ge && gt) return b.key;
  }
  return null;
}
export function adoption(succ: Scored[], universe: string[]) {
  return Object.fromEntries(universe.map((m) => [m, succ.length ? Math.round((succ.filter((s) => s.monsters.includes(m)).length / succ.length) * 1000) / 10 : 0]));
}
/** first-play obtainable monsters when each stage starts (from src/content/maps/*: town, forest, greenland, stages23). */
export const OBTAINABLE = {
  prologue: ['tech', 'agri', 'logi'],
  stage01: ['tech', 'agri', 'logi', 'ener', 'coin', 'aqua', 'friz', 'seed', 'dro'],
  stage02: ['tech', 'agri', 'logi', 'ener', 'coin', 'aqua', 'friz', 'seed', 'dro', 'cure'],
  stage03: ['tech', 'agri', 'logi', 'ener', 'coin', 'aqua', 'friz', 'seed', 'dro', 'cure', 'gear', 'link'],
} as const;
export const ALL12 = ['tech', 'agri', 'ener', 'logi', 'aqua', 'seed', 'dro', 'friz', 'gear', 'coin', 'cure', 'link'];
