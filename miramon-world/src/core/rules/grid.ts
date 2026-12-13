// Rotation-grid puzzle logic (circuit / water pipes). Pure functions, unit tested.
export const N = 1, E = 2, S = 4, W = 8;
export type TileKind = 'I' | 'L' | 'T' | 'X' | 'E' | 'S' | 'G';
export interface Tile { kind: TileKind; rot: number; fixed?: boolean }

const BASE: Record<TileKind, number> = { I: N | S, L: N | E, T: N | E | S, X: N | E | S | W, E: 0, S: E, G: W };

export function rotateMask(mask: number, rot: number): number {
  let m = mask;
  for (let i = 0; i < ((rot % 4) + 4) % 4; i++) {
    m = ((m << 1) | (m >> 3)) & 15;
  }
  return m;
}

export function mask(t: Tile) {
  return rotateMask(BASE[t.kind], t.rot);
}

export function solved(grid: Tile[][]): { ok: boolean; lit: boolean[][] } {
  const h = grid.length, w = grid[0].length;
  const lit = grid.map((r) => r.map(() => false));
  let sx = -1, sy = -1;
  grid.forEach((r, y) => r.forEach((t, x) => { if (t.kind === 'S') { sx = x; sy = y; } }));
  if (sx < 0) return { ok: false, lit };
  const q: [number, number][] = [[sx, sy]];
  lit[sy][sx] = true;
  let ok = false;
  const dirs: [number, number, number, number][] = [[0, -1, N, S], [1, 0, E, W], [0, 1, S, N], [-1, 0, W, E]];
  while (q.length) {
    const [x, y] = q.shift()!;
    const m = mask(grid[y][x]);
    if (grid[y][x].kind === 'G') ok = true;
    for (const [dx, dy, out, inn] of dirs) {
      if (!(m & out)) continue;
      const nx = x + dx, ny = y + dy;
      if (nx < 0 || ny < 0 || nx >= w || ny >= h || lit[ny][nx]) continue;
      if (mask(grid[ny][nx]) & inn) {
        lit[ny][nx] = true;
        q.push([nx, ny]);
      }
    }
  }
  return { ok, lit };
}

/** Parse a puzzle from compact strings like "S0 L1 I0" (kind+solution rotation); scramble = rotations added. */
export function parsePuzzle(rows: string[], scramble: number[][]): Tile[][] {
  return rows.map((r, y) =>
    r.split(' ').map((tok, x) => {
      const kind = tok[0] as TileKind;
      const rot = Number(tok[1] ?? 0);
      const fixed = kind === 'S' || kind === 'G' || kind === 'E' || tok.endsWith('*');
      return { kind, rot: fixed ? rot : (rot + (scramble[y]?.[x] ?? 0)) % 4, fixed };
    }),
  );
}

// --- puzzles (each verified solvable by unit tests: solution = scramble removed) ---
export const CIRCUIT_PUZZLE = {
  rows: ['S0 L2 I0', 'L1 L0 L2', 'I0 T0 G1'],
  scramble: [[0, 1, 1], [2, 2, 1], [1, 2, 0]],
};

export const PIPE_PUZZLE = {
  rows: ['S0 I1 L2 L1', 'L0 E0 I0 E0', 'E0 I0 L0 L2', 'E0 E0 E0 G1'],
  scramble: [[0, 1, 2, 2], [1, 0, 1, 0], [0, 1, 3, 1], [0, 0, 0, 0]],
};
