// Runtime recolor of the protagonist art (hair & jacket presets).
// Works on the original generated art: red jacket/shoes hue band and brown hair hue band.
import type { HairColor, JacketColor } from '../core/types';

export const JACKET_HUE: Record<JacketColor, number | null> = { red: null, blue: 215, yellow: 45, green: 130 };
export const HAIR_TINT: Record<HairColor, { h: number; s: number; l: number } | null> = {
  brown: null,
  black: { h: 225, s: 0.25, l: -0.22 },
  blond: { h: 42, s: 0.15, l: 0.2 },
  chestnut: { h: 12, s: 0.12, l: -0.05 },
};

function rgb2hsl(r: number, g: number, b: number) {
  r /= 255; g /= 255; b /= 255;
  const max = Math.max(r, g, b), min = Math.min(r, g, b);
  let h = 0, s = 0;
  const l = (max + min) / 2;
  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    if (max === r) h = (g - b) / d + (g < b ? 6 : 0);
    else if (max === g) h = (b - r) / d + 2;
    else h = (r - g) / d + 4;
    h *= 60;
  }
  return [h, s, l];
}

function hsl2rgb(h: number, s: number, l: number) {
  h = ((h % 360) + 360) % 360 / 360;
  if (s === 0) return [l * 255, l * 255, l * 255];
  const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
  const p = 2 * l - q;
  const f = (t: number) => {
    if (t < 0) t += 1;
    if (t > 1) t -= 1;
    if (t < 1 / 6) return p + (q - p) * 6 * t;
    if (t < 1 / 2) return q;
    if (t < 2 / 3) return p + (q - p) * (2 / 3 - t) * 6;
    return p;
  };
  return [f(h + 1 / 3) * 255, f(h) * 255, f(h - 1 / 3) * 255];
}

/**
 * @param hairBand fraction of image height (from top) where hair can appear
 */
export function recolorCanvas(src: CanvasImageSource & { width: number; height: number }, jacket: JacketColor, hair: HairColor, hairBand = 0.3) {
  const c = document.createElement('canvas');
  c.width = src.width;
  c.height = src.height;
  const ctx = c.getContext('2d', { willReadFrequently: true })!;
  ctx.drawImage(src, 0, 0);
  const jh = JACKET_HUE[jacket];
  const ht = HAIR_TINT[hair];
  if (jh === null && ht === null) return c;
  const img = ctx.getImageData(0, 0, c.width, c.height);
  const d = img.data;
  const hairMaxY = Math.floor(c.height * hairBand);
  for (let i = 0; i < d.length; i += 4) {
    if (d[i + 3] < 10) continue;
    const [h, s, l] = rgb2hsl(d[i], d[i + 1], d[i + 2]);
    const y = Math.floor(i / 4 / c.width);
    let nh = h, ns = s, nl = l, changed = false;
    // jacket / shoes: saturated reds
    if (jh !== null && s > 0.42 && l > 0.18 && l < 0.82 && (h < 14 || h > 342)) {
      nh = jh;
      if (jacket === 'yellow') { nl = Math.min(0.85, l + 0.12); ns = Math.min(1, s); }
      if (jacket === 'blue') { nl = l * 0.95; }
      if (jacket === 'green') { nl = l * 0.92; ns = s * 0.85; }
      changed = true;
    } else if (ht && y < hairMaxY && h >= 14 && h <= 42 && s > 0.28 && l > 0.08 && l < 0.62) {
      // hair: brown band near the top only (avoids skin & backpack)
      nh = ht.h + (h - 28) * 0.3;
      ns = Math.max(0, Math.min(1, s + ht.s));
      nl = Math.max(0.04, Math.min(0.85, l + ht.l));
      changed = true;
    }
    if (changed) {
      const [r, g, b] = hsl2rgb(nh, ns, nl);
      d[i] = r; d[i + 1] = g; d[i + 2] = b;
    }
  }
  ctx.putImageData(img, 0, 0);
  return c;
}

const cache = new Map<string, string>();
/** For React <img>: returns a data URL (cached). */
export async function recoloredUrl(url: string, jacket: JacketColor, hair: HairColor, hairBand = 0.3): Promise<string> {
  const key = `${url}|${jacket}|${hair}|${hairBand}`;
  if (cache.has(key)) return cache.get(key)!;
  if (jacket === 'red' && hair === 'brown') return url;
  const img = new Image();
  img.src = url;
  await img.decode();
  const c = recolorCanvas(img, jacket, hair, hairBand);
  const out = c.toDataURL('image/png');
  cache.set(key, out);
  return out;
}
