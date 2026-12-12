// v7 E2E: the bond data read from disk (Playwright's loader cannot import JSON modules without attributes).
import { readFileSync } from 'node:fs';
import path from 'node:path';
import type { BondPack } from '../../src/core/v7/data7';

export const BOND_ORDER = ['tech', 'agri', 'ener', 'logi', 'aqua', 'seed', 'dro', 'friz', 'gear', 'coin', 'cure', 'link'] as const;
const cache = new Map<string, BondPack>();
export function bondPack(id: string): BondPack {
  if (!cache.has(id)) cache.set(id, JSON.parse(readFileSync(path.resolve(process.cwd(), `src/data/v7/bond_${id}.json`), 'utf8')));
  return cache.get(id)!;
}
