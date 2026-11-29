// Pure logic for small mini-games (unit tested).
export const ICE_MAP = {
  w: 7,
  h: 5,
  start: [0, 0] as [number, number],
  cells: [
    'S..#...',
    '.H.V.#.',
    '.#...#.',
    '.V.#H..',
    '#...#.G',
  ],
};

export interface IceState { x: number; y: number; melt: number; steps: number; done: boolean; failed: boolean }

export function iceCell(x: number, y: number) {
  return ICE_MAP.cells[y]?.[x] ?? '#';
}

export function iceStep(st: IceState, dx: number, dy: number, ventsOn: boolean): IceState {
  if (st.done || st.failed) return st;
  const nx = st.x + dx, ny = st.y + dy;
  if (Math.abs(dx) + Math.abs(dy) !== 1) return st;
  if (nx < 0 || ny < 0 || nx >= ICE_MAP.w || ny >= ICE_MAP.h) return st;
  const c = iceCell(nx, ny);
  if (c === '#') return st;
  let melt = st.melt + 1;
  if (c === 'H') melt += 45;
  if (c === 'V' && ventsOn) melt += 40;
  const done = c === 'G' && melt < 100;
  return { x: nx, y: ny, melt: Math.min(100, melt), steps: st.steps + 1, done, failed: melt >= 100 };
}
