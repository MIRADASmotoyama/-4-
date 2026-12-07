import { rng } from '../../game/paint';
import type { MapObject, PropKey } from './types';

const TREE_COLLIDER = { w: 44, h: 22 };

/** Scatter trees inside a rectangle, avoiding keep-out rectangles. */
export function forest(
  seed: number,
  x: number,
  y: number,
  w: number,
  h: number,
  density = 1,
  avoid: [number, number, number, number][] = [],
  kinds: PropKey[] = ['tree', 'tree', 'pine', 'fruitTree'],
): MapObject[] {
  const R = rng(seed);
  const out: MapObject[] = [];
  const step = 110 / Math.sqrt(density);
  for (let yy = y; yy < y + h; yy += step * 0.75) {
    for (let xx = x; xx < x + w; xx += step) {
      const px = xx + (R() - 0.5) * step * 0.8;
      const py = yy + (R() - 0.5) * step * 0.5;
      if (avoid.some(([ax, ay, aw, ah]) => px > ax && px < ax + aw && py > ay && py < ay + ah)) continue;
      out.push({ prop: kinds[Math.floor(R() * kinds.length)], x: Math.round(px), y: Math.round(py), scale: 0.85 + R() * 0.35, collider: TREE_COLLIDER, anim: 'sway' });
    }
  }
  return out;
}

export function row(prop: PropKey, x1: number, y1: number, x2: number, y2: number, n: number, collider: MapObject['collider'] = false, scale = 1): MapObject[] {
  const out: MapObject[] = [];
  for (let i = 0; i < n; i++) {
    const t = n === 1 ? 0 : i / (n - 1);
    out.push({ prop, x: Math.round(x1 + (x2 - x1) * t), y: Math.round(y1 + (y2 - y1) * t), collider, scale });
  }
  return out;
}

export function scatter(seed: number, prop: PropKey, x: number, y: number, w: number, h: number, n: number, scale = 1): MapObject[] {
  const R = rng(seed);
  return Array.from({ length: n }, () => ({ prop, x: Math.round(x + R() * w), y: Math.round(y + R() * h), scale: scale * (0.85 + R() * 0.3), collider: false as const }));
}
