// Procedural cel-shaded art painted on 2D canvases (ground, trees, props, effects).
// Style rules (design tokens): navy outline #1d2b53, warm sunlight from top-left,
// 2-tone cel shading + small highlight, saturated "anime" palette.

export const INK = '#1d2b53';

/** deterministic PRNG so maps look identical on every load */
export function rng(seed: number) {
  let s = seed >>> 0 || 1;
  return () => {
    s ^= s << 13; s >>>= 0;
    s ^= s >>> 17;
    s ^= s << 5; s >>>= 0;
    return (s >>> 0) / 4294967296;
  };
}

export function makeCanvas(w: number, h: number) {
  const c = document.createElement('canvas');
  c.width = Math.ceil(w);
  c.height = Math.ceil(h);
  const ctx = c.getContext('2d')!;
  return { c, ctx };
}

function blob(ctx: CanvasRenderingContext2D, cx: number, cy: number, r: number) {
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
}

// ---------------------------------------------------------------- trees
export function paintTree(variant: 'round' | 'pine' | 'fruit' | 'blossom' = 'round', seed = 1) {
  const R = rng(seed);
  const W = 170, H = 210;
  const { c, ctx } = makeCanvas(W, H);
  ctx.lineJoin = 'round';
  // trunk
  ctx.fillStyle = '#8a5a34';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(W / 2 - 13, H - 12);
  ctx.quadraticCurveTo(W / 2 - 8, H - 60, W / 2 - 10, H - 92);
  ctx.lineTo(W / 2 + 10, H - 92);
  ctx.quadraticCurveTo(W / 2 + 8, H - 60, W / 2 + 15, H - 12);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#6b4226';
  ctx.fillRect(W / 2 + 2, H - 88, 6, 70);

  if (variant === 'pine') {
    const layers = 4;
    for (let i = 0; i < layers; i++) {
      const y = 22 + i * 36;
      const hw = 34 + i * 17;
      ctx.beginPath();
      ctx.moveTo(W / 2, y - 10);
      ctx.quadraticCurveTo(W / 2 + hw * 0.5, y + 20, W / 2 + hw, y + 52);
      ctx.quadraticCurveTo(W / 2, y + 62, W / 2 - hw, y + 52);
      ctx.quadraticCurveTo(W / 2 - hw * 0.5, y + 20, W / 2, y - 10);
      ctx.closePath();
      ctx.fillStyle = '#2f8a4a';
      ctx.fill();
      ctx.lineWidth = 4;
      ctx.strokeStyle = INK;
      ctx.stroke();
      ctx.save();
      ctx.clip();
      ctx.fillStyle = '#226b3a';
      ctx.fillRect(W / 2 + 4, y - 12, hw + 10, 80);
      ctx.fillStyle = '#5cc06a';
      ctx.beginPath();
      ctx.ellipse(W / 2 - hw * 0.35, y + 26, hw * 0.25, 10, -0.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    return c;
  }

  const base = variant === 'blossom' ? '#f2a6c8' : '#4fb35a';
  const dark = variant === 'blossom' ? '#d9739f' : '#2f8a45';
  const light = variant === 'blossom' ? '#ffd6e8' : '#8fdc6a';
  const clusters: [number, number, number][] = [
    [W / 2, 62, 50], [W / 2 - 42, 92, 38], [W / 2 + 42, 92, 38], [W / 2 - 18, 112, 36], [W / 2 + 22, 116, 36],
    [W / 2 - 30, 52, 30], [W / 2 + 32, 56, 30],
  ];
  // outline pass
  ctx.fillStyle = INK;
  for (const [x, y, r] of clusters) {
    blob(ctx, x, y, r + 4);
    ctx.fill();
  }
  // base
  ctx.fillStyle = base;
  for (const [x, y, r] of clusters) {
    blob(ctx, x, y, r);
    ctx.fill();
  }
  // shadow (cel) on lower-right of each cluster
  ctx.save();
  ctx.beginPath();
  for (const [x, y, r] of clusters) ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.clip();
  ctx.fillStyle = dark;
  for (const [x, y, r] of clusters) {
    blob(ctx, x + r * 0.35, y + r * 0.4, r * 0.85);
    ctx.fill();
  }
  // re-light top-left
  ctx.fillStyle = base;
  for (const [x, y, r] of clusters) {
    blob(ctx, x - r * 0.18, y - r * 0.2, r * 0.72);
    ctx.fill();
  }
  // highlights
  ctx.fillStyle = light;
  for (const [x, y, r] of clusters) {
    ctx.beginPath();
    ctx.ellipse(x - r * 0.35, y - r * 0.38, r * 0.32, r * 0.18, -0.6, 0, Math.PI * 2);
    ctx.fill();
  }
  // leaf strokes
  ctx.strokeStyle = dark;
  ctx.lineWidth = 2.5;
  for (let i = 0; i < 18; i++) {
    const [x, y, r] = clusters[Math.floor(R() * clusters.length)];
    const a = R() * Math.PI * 2;
    const px = x + Math.cos(a) * r * 0.6, py = y + Math.sin(a) * r * 0.6;
    ctx.beginPath();
    ctx.arc(px, py, 7, Math.PI * 0.1, Math.PI * 0.9);
    ctx.stroke();
  }
  if (variant === 'fruit' || variant === 'blossom') {
    for (let i = 0; i < 9; i++) {
      const [x, y, r] = clusters[Math.floor(R() * clusters.length)];
      const a = R() * Math.PI * 2;
      const px = x + Math.cos(a) * r * 0.55, py = y + Math.sin(a) * r * 0.55;
      ctx.fillStyle = INK;
      blob(ctx, px, py, variant === 'fruit' ? 8 : 6);
      ctx.fill();
      ctx.fillStyle = variant === 'fruit' ? '#ef4b3a' : '#ffffff';
      blob(ctx, px, py, variant === 'fruit' ? 6 : 4.5);
      ctx.fill();
      if (variant === 'fruit') {
        ctx.fillStyle = '#ffb3a6';
        blob(ctx, px - 2, py - 2, 2);
        ctx.fill();
      }
    }
  }
  ctx.restore();
  return c;
}

export function paintBush(seed = 1, flowers = true) {
  const R = rng(seed);
  const { c, ctx } = makeCanvas(96, 64);
  const cl: [number, number, number][] = [[30, 38, 22], [52, 32, 24], [72, 40, 20], [48, 46, 22]];
  ctx.fillStyle = INK;
  for (const [x, y, r] of cl) { blob(ctx, x, y, r + 3.5); ctx.fill(); }
  ctx.fillStyle = '#45a852';
  for (const [x, y, r] of cl) { blob(ctx, x, y, r); ctx.fill(); }
  ctx.save();
  ctx.beginPath();
  for (const [x, y, r] of cl) ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.clip();
  ctx.fillStyle = '#2f8540';
  ctx.fillRect(0, 46, 96, 30);
  ctx.fillStyle = '#86d86a';
  for (const [x, y, r] of cl) {
    ctx.beginPath();
    ctx.ellipse(x - r * 0.3, y - r * 0.4, r * 0.35, r * 0.18, -0.5, 0, Math.PI * 2);
    ctx.fill();
  }
  if (flowers) {
    const cols = ['#ff6f91', '#ffd23f', '#ffffff', '#b38cff'];
    const col = cols[Math.floor(R() * cols.length)];
    for (let i = 0; i < 7; i++) {
      const x = 16 + R() * 64, y = 20 + R() * 30;
      ctx.fillStyle = INK; blob(ctx, x, y, 4.5); ctx.fill();
      ctx.fillStyle = col; blob(ctx, x, y, 3.2); ctx.fill();
    }
  }
  ctx.restore();
  return c;
}

export function paintFlowerPatch(seed = 1) {
  const R = rng(seed);
  const { c, ctx } = makeCanvas(80, 44);
  const cols = ['#ff6f91', '#ffd23f', '#ffffff', '#b38cff', '#ff9a3c'];
  for (let i = 0; i < 11; i++) {
    const x = 8 + R() * 64, y = 8 + R() * 28;
    ctx.strokeStyle = '#2f8540';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(x, y + 4); ctx.lineTo(x + 1, y + 11); ctx.stroke();
    const col = cols[Math.floor(R() * cols.length)];
    for (let p = 0; p < 5; p++) {
      const a = (p / 5) * Math.PI * 2;
      ctx.fillStyle = INK; blob(ctx, x + Math.cos(a) * 3.2, y + Math.sin(a) * 3.2, 3.2); ctx.fill();
    }
    for (let p = 0; p < 5; p++) {
      const a = (p / 5) * Math.PI * 2;
      ctx.fillStyle = col; blob(ctx, x + Math.cos(a) * 3.2, y + Math.sin(a) * 3.2, 2.3); ctx.fill();
    }
    ctx.fillStyle = '#ffcf33'; blob(ctx, x, y, 1.8); ctx.fill();
  }
  return c;
}

export function paintRock(seed = 1, big = false) {
  const R = rng(seed);
  const w = big ? 110 : 64, h = big ? 80 : 46;
  const { c, ctx } = makeCanvas(w, h);
  ctx.beginPath();
  const n = 9;
  for (let i = 0; i <= n; i++) {
    const a = Math.PI + (i / n) * Math.PI;
    const rx = (w / 2 - 6) * (0.85 + R() * 0.15), ry = (h - 10) * (0.8 + R() * 0.2);
    const x = w / 2 + Math.cos(a) * rx, y = h - 6 + Math.sin(a) * ry;
    i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
  }
  ctx.closePath();
  ctx.fillStyle = '#a7afc2';
  ctx.fill();
  ctx.save(); ctx.clip();
  ctx.fillStyle = '#7f88a3'; ctx.fillRect(w * 0.45, 0, w, h);
  ctx.fillStyle = '#d4dae6'; ctx.beginPath(); ctx.ellipse(w * 0.32, h * 0.38, w * 0.16, h * 0.12, -0.4, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
  ctx.lineWidth = 3.5; ctx.strokeStyle = INK; ctx.lineJoin = 'round'; ctx.stroke();
  return c;
}

export function paintFence(len = 160) {
  const { c, ctx } = makeCanvas(len, 50);
  ctx.lineJoin = 'round';
  const rail = (y: number) => {
    ctx.fillStyle = INK; ctx.fillRect(0, y - 2, len, 12);
    ctx.fillStyle = '#d9a066'; ctx.fillRect(2, y, len - 4, 8);
    ctx.fillStyle = '#b57a44'; ctx.fillRect(2, y + 5, len - 4, 3);
  };
  rail(14); rail(30);
  for (let x = 6; x < len - 4; x += 38) {
    ctx.fillStyle = INK; ctx.fillRect(x - 2, 2, 16, 46);
    ctx.fillStyle = '#e8b77d'; ctx.fillRect(x, 4, 12, 42);
    ctx.fillStyle = '#b57a44'; ctx.fillRect(x + 8, 4, 4, 42);
  }
  return c;
}

export function paintLamp() {
  const { c, ctx } = makeCanvas(40, 130);
  ctx.fillStyle = INK; ctx.fillRect(16, 30, 9, 96);
  ctx.fillStyle = '#4a5f8f'; ctx.fillRect(18, 30, 5, 94);
  ctx.fillStyle = INK; ctx.fillRect(8, 118, 25, 10);
  ctx.beginPath(); ctx.moveTo(6, 30); ctx.lineTo(34, 30); ctx.lineTo(28, 6); ctx.lineTo(12, 6); ctx.closePath();
  ctx.fillStyle = '#fff3b0'; ctx.fill(); ctx.lineWidth = 3.5; ctx.strokeStyle = INK; ctx.stroke();
  ctx.fillStyle = '#4a5f8f'; ctx.fillRect(9, 2, 22, 6);
  return c;
}

export function paintSign(color = '#e8b77d') {
  const { c, ctx } = makeCanvas(84, 80);
  ctx.fillStyle = INK; ctx.fillRect(36, 30, 12, 48);
  ctx.fillStyle = '#b57a44'; ctx.fillRect(38, 30, 8, 46);
  ctx.beginPath();
  ctx.roundRect(4, 6, 76, 34, 8);
  ctx.fillStyle = color; ctx.fill();
  ctx.lineWidth = 4; ctx.strokeStyle = INK; ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,0.45)'; ctx.fillRect(10, 11, 64, 5);
  return c;
}

export function paintCrate() {
  const { c, ctx } = makeCanvas(56, 52);
  ctx.beginPath(); ctx.roundRect(4, 6, 48, 42, 4);
  ctx.fillStyle = '#d9a066'; ctx.fill(); ctx.lineWidth = 3.5; ctx.strokeStyle = INK; ctx.stroke();
  ctx.fillStyle = '#b57a44'; ctx.fillRect(6, 22, 44, 5); ctx.fillRect(6, 36, 44, 4);
  ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(6, 8); ctx.lineTo(50, 46); ctx.stroke();
  return c;
}

export function paintVegCrate(kind: 'tomato' | 'cabbage' | 'carrot' | 'empty') {
  const { c, ctx } = makeCanvas(70, 56);
  const R = rng(kind.length * 7);
  if (kind !== 'empty') {
    const col = kind === 'tomato' ? '#ef4b3a' : kind === 'cabbage' ? '#7ccf5a' : '#ff8a2a';
    for (let i = 0; i < 9; i++) {
      const x = 14 + (i % 4) * 14 + R() * 4, y = 16 + Math.floor(i / 4) * 7 + R() * 3;
      ctx.fillStyle = INK; blob(ctx, x, y, 9); ctx.fill();
      ctx.fillStyle = col; blob(ctx, x, y, 7); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.5)'; blob(ctx, x - 2, y - 3, 2); ctx.fill();
    }
  }
  ctx.beginPath(); ctx.roundRect(4, 22, 62, 30, 4);
  ctx.fillStyle = '#c98d55'; ctx.fill(); ctx.lineWidth = 3.5; ctx.strokeStyle = INK; ctx.stroke();
  ctx.fillStyle = '#a86e3a'; ctx.fillRect(6, 34, 58, 4);
  return c;
}

export function paintChest(open = false) {
  const { c, ctx } = makeCanvas(64, 58);
  ctx.lineJoin = 'round';
  ctx.beginPath(); ctx.roundRect(6, 24, 52, 30, 5);
  ctx.fillStyle = '#c0673a'; ctx.fill(); ctx.lineWidth = 3.5; ctx.strokeStyle = INK; ctx.stroke();
  ctx.fillStyle = '#ffcf33'; ctx.fillRect(6, 34, 52, 6); ctx.strokeRect(6, 34, 52, 6);
  if (!open) {
    ctx.beginPath(); ctx.moveTo(6, 26); ctx.quadraticCurveTo(32, 2, 58, 26); ctx.closePath();
    ctx.fillStyle = '#d97a45'; ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#ffcf33'; ctx.beginPath(); ctx.roundRect(26, 26, 12, 14, 3); ctx.fill(); ctx.stroke();
  } else {
    ctx.beginPath(); ctx.moveTo(6, 24); ctx.lineTo(14, 4); ctx.lineTo(50, 4); ctx.lineTo(58, 24); ctx.closePath();
    ctx.fillStyle = '#7a3a1e'; ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#fff3b0'; ctx.beginPath(); ctx.ellipse(32, 26, 18, 5, 0, 0, Math.PI * 2); ctx.fill();
  }
  return c;
}

export function paintSparkle() {
  const { c, ctx } = makeCanvas(48, 48);
  ctx.translate(24, 24);
  ctx.beginPath();
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const r = i % 2 === 0 ? 22 : 6;
    ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
  }
  ctx.closePath();
  ctx.fillStyle = '#fff6b3'; ctx.fill();
  ctx.lineWidth = 2; ctx.strokeStyle = '#ffb300'; ctx.stroke();
  return c;
}

export function paintShadow(w = 64, h = 20) {
  const { c, ctx } = makeCanvas(w, h);
  const g = ctx.createRadialGradient(w / 2, h / 2, 2, w / 2, h / 2, w / 2);
  g.addColorStop(0, 'rgba(20,40,40,0.38)');
  g.addColorStop(1, 'rgba(20,40,40,0)');
  ctx.fillStyle = g;
  ctx.beginPath(); ctx.ellipse(w / 2, h / 2, w / 2, h / 2, 0, 0, Math.PI * 2); ctx.fill();
  return c;
}

/** Glowing pickup / gather spot */
export function paintGatherSpot() {
  const { c, ctx } = makeCanvas(60, 60);
  const g = ctx.createRadialGradient(30, 30, 2, 30, 30, 28);
  g.addColorStop(0, 'rgba(255,255,220,0.95)');
  g.addColorStop(0.4, 'rgba(140,240,200,0.6)');
  g.addColorStop(1, 'rgba(140,240,200,0)');
  ctx.fillStyle = g; ctx.fillRect(0, 0, 60, 60);
  return c;
}

/** Crystal cluster used for cave entrances / decorations */
export function paintCrystal(color = '#7fe3ff', seed = 3) {
  const R = rng(seed);
  const { c, ctx } = makeCanvas(90, 110);
  const shards = [[45, 100, 18, 80], [25, 100, 12, 52], [66, 100, 13, 60], [55, 100, 9, 40]];
  for (const [x, y, w, h] of shards) {
    const tilt = (R() - 0.5) * 10;
    ctx.beginPath();
    ctx.moveTo(x - w, y);
    ctx.lineTo(x - w * 0.8 + tilt, y - h * 0.75);
    ctx.lineTo(x + tilt, y - h);
    ctx.lineTo(x + w * 0.8 + tilt, y - h * 0.75);
    ctx.lineTo(x + w, y);
    ctx.closePath();
    ctx.fillStyle = color; ctx.fill();
    ctx.save(); ctx.clip();
    ctx.fillStyle = 'rgba(255,255,255,0.55)'; ctx.fillRect(x - w, y - h, w * 0.7, h);
    ctx.fillStyle = 'rgba(20,60,140,0.25)'; ctx.fillRect(x + 2, y - h, w, h);
    ctx.restore();
    ctx.lineWidth = 3; ctx.strokeStyle = INK; ctx.lineJoin = 'round'; ctx.stroke();
  }
  return c;
}

/** Cave mouth (dark arch in rock) */
export function paintCave(tint: 'crystal' | 'ice' = 'crystal') {
  const { c, ctx } = makeCanvas(240, 190);
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(6, 186); ctx.quadraticCurveTo(0, 60, 70, 24); ctx.quadraticCurveTo(120, 0, 170, 24);
  ctx.quadraticCurveTo(240, 60, 234, 186); ctx.closePath();
  ctx.fillStyle = tint === 'ice' ? '#b9d4ea' : '#8c8fa8'; ctx.fill();
  ctx.save(); ctx.clip();
  ctx.fillStyle = tint === 'ice' ? '#8fb3d6' : '#6c6f8c'; ctx.fillRect(120, 0, 140, 190);
  ctx.fillStyle = tint === 'ice' ? '#e8f6ff' : '#b4b7cc';
  ctx.beginPath(); ctx.ellipse(70, 60, 40, 18, -0.4, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
  ctx.lineWidth = 5; ctx.strokeStyle = INK; ctx.stroke();
  // mouth
  ctx.beginPath();
  ctx.moveTo(62, 186); ctx.quadraticCurveTo(60, 92, 120, 84); ctx.quadraticCurveTo(180, 92, 178, 186); ctx.closePath();
  const g = ctx.createLinearGradient(0, 84, 0, 186);
  g.addColorStop(0, tint === 'ice' ? '#2b4f7a' : '#2b2140');
  g.addColorStop(1, tint === 'ice' ? '#5e9ad1' : '#4b3a75');
  ctx.fillStyle = g; ctx.fill();
  ctx.lineWidth = 5; ctx.stroke();
  return c;
}

// ---------------------------------------------------------------- ground
export type GroundKind = 'grass' | 'path' | 'plaza' | 'field' | 'dryfield' | 'water' | 'drywater' | 'sand' | 'soil' | 'stone' | 'forest' | 'snow' | 'wood';

const GROUND_COLORS: Record<GroundKind, string> = {
  grass: '#7ccf5c',
  path: '#ead7a8',
  plaza: '#e6dcc6',
  field: '#8a5a34',
  dryfield: '#c79a62',
  water: '#4cc3f0',
  drywater: '#b88a58',
  sand: '#f0dca0',
  soil: '#9a6a3e',
  stone: '#b9b4a6',
  forest: '#4f9e48',
  snow: '#eaf4ff',
  wood: '#c99560',
};

export function paintGrass(ctx: CanvasRenderingContext2D, w: number, h: number, seed = 7, base = GROUND_COLORS.grass, biome: 'meadow' | 'desert' | 'snow' = 'meadow') {
  if (biome === 'desert') return paintDesert(ctx, w, h, seed, base);
  if (biome === 'snow') return paintSnow(ctx, w, h, seed, base);
  const R = rng(seed);
  ctx.fillStyle = base;
  ctx.fillRect(0, 0, w, h);
  // large soft patches
  for (let i = 0; i < (w * h) / 9000; i++) {
    const x = R() * w, y = R() * h, r = 40 + R() * 90;
    ctx.fillStyle = R() > 0.5 ? 'rgba(255,255,180,0.10)' : 'rgba(30,110,40,0.10)';
    ctx.beginPath(); ctx.ellipse(x, y, r, r * 0.6, 0, 0, Math.PI * 2); ctx.fill();
  }
  // grass tufts
  for (let i = 0; i < (w * h) / 900; i++) {
    const x = R() * w, y = R() * h;
    ctx.strokeStyle = R() > 0.5 ? 'rgba(40,120,50,0.55)' : 'rgba(180,240,120,0.6)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x - 4, y); ctx.lineTo(x - 2, y - 7);
    ctx.moveTo(x, y); ctx.lineTo(x + 1, y - 9);
    ctx.moveTo(x + 4, y); ctx.lineTo(x + 5, y - 6);
    ctx.stroke();
  }
  // tiny flowers
  const cols = ['#ffffff', '#ffe066', '#ff8fb1'];
  for (let i = 0; i < (w * h) / 6000; i++) {
    const x = R() * w, y = R() * h;
    ctx.fillStyle = cols[Math.floor(R() * cols.length)];
    blob(ctx, x, y, 2.4); ctx.fill();
  }
}

/** Dry, cracked sandy ground (Aqua Valley before the water returns). */
export function paintDesert(ctx: CanvasRenderingContext2D, w: number, h: number, seed = 7, base = '#e8cf8e') {
  const R = rng(seed);
  ctx.fillStyle = base;
  ctx.fillRect(0, 0, w, h);
  for (let i = 0; i < (w * h) / 9000; i++) {
    const x = R() * w, y = R() * h, r = 50 + R() * 110;
    ctx.fillStyle = R() > 0.5 ? 'rgba(255,240,200,0.22)' : 'rgba(170,120,60,0.14)';
    ctx.beginPath(); ctx.ellipse(x, y, r, r * 0.45, 0, 0, Math.PI * 2); ctx.fill();
  }
  // dunes ripples
  ctx.strokeStyle = 'rgba(170,125,70,0.35)';
  ctx.lineWidth = 2;
  for (let i = 0; i < (w * h) / 14000; i++) {
    const x = R() * w, y = R() * h, l = 30 + R() * 50;
    ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + l / 2, y - 6, x + l, y); ctx.stroke();
  }
  // cracks
  ctx.strokeStyle = 'rgba(120,80,40,0.45)';
  for (let i = 0; i < (w * h) / 22000; i++) {
    let x = R() * w, y = R() * h;
    ctx.beginPath(); ctx.moveTo(x, y);
    for (let k = 0; k < 4; k++) { x += (R() - 0.5) * 26; y += (R() - 0.5) * 18; ctx.lineTo(x, y); }
    ctx.stroke();
  }
  // dry tufts + pebbles
  for (let i = 0; i < (w * h) / 5000; i++) {
    const x = R() * w, y = R() * h;
    if (R() > 0.5) {
      ctx.strokeStyle = 'rgba(160,130,60,0.7)';
      ctx.beginPath(); ctx.moveTo(x - 3, y); ctx.lineTo(x - 5, y - 6); ctx.moveTo(x, y); ctx.lineTo(x + 1, y - 7); ctx.moveTo(x + 3, y); ctx.lineTo(x + 6, y - 5); ctx.stroke();
    } else {
      ctx.fillStyle = 'rgba(150,120,90,0.6)';
      blob(ctx, x, y, 2.6); ctx.fill();
    }
  }
}

/** Snowy ground with blue shadows and sparkles (Volt Mountain). */
export function paintSnow(ctx: CanvasRenderingContext2D, w: number, h: number, seed = 7, base = '#eef5fd') {
  const R = rng(seed);
  ctx.fillStyle = base;
  ctx.fillRect(0, 0, w, h);
  for (let i = 0; i < (w * h) / 8000; i++) {
    const x = R() * w, y = R() * h, r = 50 + R() * 120;
    ctx.fillStyle = R() > 0.55 ? 'rgba(255,255,255,0.6)' : 'rgba(140,175,220,0.16)';
    ctx.beginPath(); ctx.ellipse(x, y, r, r * 0.5, 0, 0, Math.PI * 2); ctx.fill();
  }
  // footprints of wind (drifts)
  ctx.strokeStyle = 'rgba(150,180,220,0.4)';
  ctx.lineWidth = 2;
  for (let i = 0; i < (w * h) / 16000; i++) {
    const x = R() * w, y = R() * h, l = 40 + R() * 60;
    ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + l / 2, y + 8, x + l, y); ctx.stroke();
  }
  // a few grass tips poking through
  for (let i = 0; i < (w * h) / 9000; i++) {
    const x = R() * w, y = R() * h;
    ctx.strokeStyle = 'rgba(90,140,90,0.45)';
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 1, y - 6); ctx.stroke();
  }
  // sparkles
  for (let i = 0; i < (w * h) / 7000; i++) {
    const x = R() * w, y = R() * h;
    ctx.fillStyle = 'rgba(255,255,255,0.95)';
    blob(ctx, x, y, 1.8); ctx.fill();
  }
}

function strokePath(ctx: CanvasRenderingContext2D, pts: [number, number][]) {
  ctx.beginPath();
  ctx.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
}

/** Cobblestone path along a polyline */
export function paintPath(ctx: CanvasRenderingContext2D, pts: [number, number][], width: number, seed = 3, kind: 'cobble' | 'dirt' = 'cobble') {
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  strokePath(ctx, pts);
  ctx.strokeStyle = 'rgba(40,60,40,0.25)';
  ctx.lineWidth = width + 14;
  ctx.stroke();
  strokePath(ctx, pts);
  ctx.strokeStyle = kind === 'dirt' ? '#c9a46a' : '#cdb98d';
  ctx.lineWidth = width + 6;
  ctx.stroke();
  strokePath(ctx, pts);
  ctx.strokeStyle = kind === 'dirt' ? '#e2c48e' : GROUND_COLORS.path;
  ctx.lineWidth = width;
  ctx.stroke();
  if (kind === 'cobble') {
    // stones
    const R = rng(seed);
    ctx.save();
    strokePath(ctx, pts);
    ctx.lineWidth = width - 6;
    ctx.strokeStyle = '#000';
    // clip to path via offscreen trick: draw stones then mask using globalCompositeOperation
    ctx.restore();
    for (let i = 0; i < pts.length - 1; i++) {
      const [x1, y1] = pts[i], [x2, y2] = pts[i + 1];
      const len = Math.hypot(x2 - x1, y2 - y1);
      const steps = Math.floor(len / 22);
      for (let s = 0; s <= steps; s++) {
        const t = s / Math.max(1, steps);
        const cx = x1 + (x2 - x1) * t, cy = y1 + (y2 - y1) * t;
        const nx = -(y2 - y1) / len, ny = (x2 - x1) / len;
        for (let k = -2; k <= 2; k++) {
          const off = (k / 2) * (width / 2 - 12) + (R() - 0.5) * 6;
          const sx = cx + nx * off + (R() - 0.5) * 8, sy = cy + ny * off + (R() - 0.5) * 8;
          ctx.fillStyle = R() > 0.5 ? '#f3e6c4' : '#e0cda0';
          ctx.strokeStyle = 'rgba(150,120,80,0.55)';
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.roundRect(sx - 8, sy - 6, 16 + R() * 4, 11 + R() * 3, 4);
          ctx.fill();
          ctx.stroke();
        }
      }
    }
  }
}

export function paintPlaza(ctx: CanvasRenderingContext2D, x: number, y: number, r: number) {
  ctx.fillStyle = 'rgba(40,60,40,0.25)';
  ctx.beginPath(); ctx.ellipse(x, y + 4, r + 10, (r + 10) * 0.78, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#cdb98d';
  ctx.beginPath(); ctx.ellipse(x, y, r + 4, (r + 4) * 0.78, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = GROUND_COLORS.plaza;
  ctx.beginPath(); ctx.ellipse(x, y, r, r * 0.78, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = 'rgba(150,130,100,0.5)';
  ctx.lineWidth = 2;
  for (let rr = r * 0.25; rr < r; rr += 26) {
    ctx.beginPath(); ctx.ellipse(x, y, rr, rr * 0.78, 0, 0, Math.PI * 2); ctx.stroke();
  }
  for (let a = 0; a < Math.PI * 2; a += Math.PI / 12) {
    ctx.beginPath();
    ctx.moveTo(x + Math.cos(a) * r * 0.25, y + Math.sin(a) * r * 0.25 * 0.78);
    ctx.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r * 0.78);
    ctx.stroke();
  }
}

export function paintRect(ctx: CanvasRenderingContext2D, kind: GroundKind, x: number, y: number, w: number, h: number, seed = 5) {
  const R = rng(seed);
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, kind === 'water' || kind === 'drywater' ? 26 : 12);
  ctx.fillStyle = 'rgba(30,50,30,0.25)';
  ctx.translate(0, 5);
  ctx.fill();
  ctx.translate(0, -5);
  ctx.fillStyle = GROUND_COLORS[kind];
  ctx.fill();
  ctx.clip();
  if (kind === 'field' || kind === 'dryfield') {
    // crop rows
    for (let ry = y + 14; ry < y + h - 6; ry += 24) {
      ctx.fillStyle = kind === 'field' ? '#6b4226' : '#a47a48';
      ctx.fillRect(x, ry + 10, w, 6);
      for (let rx = x + 12; rx < x + w - 6; rx += 20) {
        if (kind === 'field') {
          ctx.fillStyle = INK; blob(ctx, rx, ry + 6, 9); ctx.fill();
          ctx.fillStyle = R() > 0.7 ? '#8fdc6a' : '#4fb35a'; blob(ctx, rx, ry + 6, 7); ctx.fill();
          ctx.fillStyle = '#c4f29a'; blob(ctx, rx - 2, ry + 3, 2.5); ctx.fill();
        } else {
          ctx.strokeStyle = '#8a6a3a'; ctx.lineWidth = 2;
          ctx.beginPath(); ctx.moveTo(rx - 4, ry + 10); ctx.lineTo(rx, ry + 2); ctx.lineTo(rx + 4, ry + 10); ctx.stroke();
        }
      }
    }
    if (kind === 'dryfield') {
      ctx.strokeStyle = 'rgba(120,80,40,0.5)'; ctx.lineWidth = 1.5;
      for (let i = 0; i < (w * h) / 1800; i++) {
        const cx = x + R() * w, cy = y + R() * h;
        ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + 8, cy + 3); ctx.lineTo(cx + 12, cy - 4); ctx.stroke();
      }
    }
  } else if (kind === 'water') {
    const g = ctx.createLinearGradient(x, y, x, y + h);
    g.addColorStop(0, '#6fd8ff'); g.addColorStop(1, '#2fa3dc');
    ctx.fillStyle = g; ctx.fillRect(x, y, w, h);
    ctx.strokeStyle = 'rgba(255,255,255,0.7)'; ctx.lineWidth = 3;
    for (let i = 0; i < (w * h) / 2500; i++) {
      const cx = x + R() * w, cy = y + R() * h;
      ctx.beginPath(); ctx.arc(cx, cy, 8, Math.PI * 1.1, Math.PI * 1.9); ctx.stroke();
    }
  } else if (kind === 'drywater') {
    ctx.strokeStyle = 'rgba(110,70,30,0.6)'; ctx.lineWidth = 2;
    for (let i = 0; i < (w * h) / 1200; i++) {
      const cx = x + R() * w, cy = y + R() * h;
      ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + 10, cy + 4); ctx.lineTo(cx + 14, cy - 5); ctx.lineTo(cx + 22, cy); ctx.stroke();
    }
  } else if (kind === 'stone' || kind === 'plaza' || kind === 'wood') {
    ctx.strokeStyle = kind === 'wood' ? 'rgba(120,80,40,0.5)' : 'rgba(110,100,90,0.45)';
    ctx.lineWidth = 2;
    const step = kind === 'wood' ? 20 : 34;
    for (let yy = y; yy < y + h; yy += step) {
      ctx.beginPath(); ctx.moveTo(x, yy); ctx.lineTo(x + w, yy); ctx.stroke();
      if (kind !== 'wood') for (let xx = x + ((yy / step) % 2) * 20; xx < x + w; xx += 40) { ctx.beginPath(); ctx.moveTo(xx, yy); ctx.lineTo(xx, yy + step); ctx.stroke(); }
    }
  } else if (kind === 'forest') {
    paintGrass(ctx, w + x, h + y, seed, GROUND_COLORS.forest);
  } else if (kind === 'snow') {
    ctx.fillStyle = 'rgba(180,210,240,0.5)';
    for (let i = 0; i < (w * h) / 3000; i++) { blob(ctx, x + R() * w, y + R() * h, 10 + R() * 20); ctx.fill(); }
  }
  ctx.restore();
  ctx.lineWidth = kind === 'water' ? 6 : 4;
  ctx.strokeStyle = kind === 'water' ? '#e9f7ff' : kind === 'field' ? '#6b4226' : 'rgba(29,43,83,0.35)';
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, kind === 'water' || kind === 'drywater' ? 26 : 12);
  ctx.stroke();
}

/** Water channel along polyline (dry or flowing) */
export function paintChannel(ctx: CanvasRenderingContext2D, pts: [number, number][], width: number, flowing: boolean) {
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  strokePath(ctx, pts);
  ctx.strokeStyle = '#8f8a7a'; ctx.lineWidth = width + 12; ctx.stroke();
  strokePath(ctx, pts);
  ctx.strokeStyle = '#c9c2ad'; ctx.lineWidth = width + 6; ctx.stroke();
  strokePath(ctx, pts);
  ctx.strokeStyle = flowing ? '#3fb7ea' : '#b88a58'; ctx.lineWidth = width; ctx.stroke();
  if (flowing) {
    strokePath(ctx, pts);
    ctx.setLineDash([10, 18]);
    ctx.strokeStyle = 'rgba(255,255,255,0.75)'; ctx.lineWidth = 3; ctx.stroke();
    ctx.setLineDash([]);
  } else {
    strokePath(ctx, pts);
    ctx.setLineDash([4, 14]);
    ctx.strokeStyle = 'rgba(110,70,30,0.6)'; ctx.lineWidth = 2; ctx.stroke();
    ctx.setLineDash([]);
  }
}

export { GROUND_COLORS };

export function paintFountain() {
  const { c, ctx } = makeCanvas(260, 230);
  ctx.lineJoin = 'round';
  const cx = 130;
  // basin
  ctx.beginPath(); ctx.ellipse(cx, 170, 118, 50, 0, 0, Math.PI * 2);
  ctx.fillStyle = '#c9c2ad'; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = INK; ctx.stroke();
  ctx.beginPath(); ctx.ellipse(cx, 160, 100, 38, 0, 0, Math.PI * 2);
  const g = ctx.createLinearGradient(0, 120, 0, 200); g.addColorStop(0, '#8fe3ff'); g.addColorStop(1, '#2fa3dc');
  ctx.fillStyle = g; ctx.fill(); ctx.lineWidth = 3; ctx.stroke();
  ctx.strokeStyle = 'rgba(255,255,255,0.8)'; ctx.lineWidth = 3;
  for (const [x, y] of [[90, 158], [160, 168], [120, 176], [176, 150]]) { ctx.beginPath(); ctx.arc(x, y, 10, Math.PI * 1.1, Math.PI * 1.9); ctx.stroke(); }
  // pillar
  ctx.fillStyle = '#e6dcc6'; ctx.strokeStyle = INK; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.roundRect(cx - 16, 70, 32, 92, 6); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.ellipse(cx, 72, 46, 16, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  // crystal on top
  ctx.beginPath(); ctx.moveTo(cx, 6); ctx.lineTo(cx + 22, 40); ctx.lineTo(cx, 70); ctx.lineTo(cx - 22, 40); ctx.closePath();
  ctx.fillStyle = '#7fe3ff'; ctx.fill(); ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,0.7)'; ctx.beginPath(); ctx.moveTo(cx, 12); ctx.lineTo(cx - 14, 40); ctx.lineTo(cx, 62); ctx.closePath(); ctx.fill();
  // water arcs
  ctx.strokeStyle = 'rgba(160,230,255,0.9)'; ctx.lineWidth = 5;
  for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(cx + s * 30, 74); ctx.quadraticCurveTo(cx + s * 80, 70, cx + s * 86, 140); ctx.stroke(); }
  return c;
}

export function paintTent(color = '#ffcf33') {
  const { c, ctx } = makeCanvas(220, 170);
  ctx.lineJoin = 'round'; ctx.strokeStyle = INK; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(110, 10); ctx.lineTo(210, 150); ctx.lineTo(10, 150); ctx.closePath();
  ctx.fillStyle = color; ctx.fill(); ctx.stroke();
  ctx.save(); ctx.clip();
  ctx.fillStyle = '#ffffff';
  for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.moveTo(110, 10); ctx.lineTo(10 + i * 50, 150); ctx.lineTo(35 + i * 50, 150); ctx.closePath(); ctx.fill(); }
  ctx.fillStyle = 'rgba(29,43,83,0.18)'; ctx.fillRect(110, 0, 120, 160);
  ctx.restore();
  ctx.beginPath(); ctx.moveTo(110, 10); ctx.lineTo(210, 150); ctx.lineTo(10, 150); ctx.closePath(); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(84, 150); ctx.lineTo(110, 70); ctx.lineTo(136, 150); ctx.closePath();
  ctx.fillStyle = '#5a3a7a'; ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#e94b3c'; ctx.beginPath(); ctx.moveTo(110, 10); ctx.lineTo(110, -2); ctx.lineTo(132, 4); ctx.lineTo(110, 10); ctx.fill();
  ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(110, 10); ctx.lineTo(110, -4); ctx.stroke();
  return c;
}

export function paintTruck(color = '#ffffff', cargo = true) {
  const { c, ctx } = makeCanvas(150, 96);
  ctx.lineJoin = 'round'; ctx.strokeStyle = INK; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.roundRect(6, 14, 92, 58, 6); ctx.fillStyle = cargo ? '#eef3fb' : '#dfe6f2'; ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#2f7fe0'; ctx.fillRect(10, 52, 84, 8);
  ctx.beginPath(); ctx.moveTo(98, 28); ctx.lineTo(126, 28); ctx.lineTo(142, 50); ctx.lineTo(142, 72); ctx.lineTo(98, 72); ctx.closePath();
  ctx.fillStyle = color; ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(104, 34); ctx.lineTo(124, 34); ctx.lineTo(134, 50); ctx.lineTo(104, 50); ctx.closePath();
  ctx.fillStyle = '#9fdcff'; ctx.fill(); ctx.lineWidth = 3; ctx.stroke();
  for (const x of [30, 118]) {
    ctx.beginPath(); ctx.arc(x, 76, 13, 0, Math.PI * 2); ctx.fillStyle = '#2b3550'; ctx.fill(); ctx.lineWidth = 4; ctx.stroke();
    ctx.beginPath(); ctx.arc(x, 76, 5, 0, Math.PI * 2); ctx.fillStyle = '#c9d2e6'; ctx.fill();
  }
  if (cargo) {
    for (const [x, y] of [[14, 22], [40, 22], [66, 22]]) {
      ctx.beginPath(); ctx.roundRect(x, y, 22, 22, 3); ctx.fillStyle = '#d9a066'; ctx.fill(); ctx.lineWidth = 2.5; ctx.stroke();
    }
  }
  return c;
}

export function paintHut() {
  const { c, ctx } = makeCanvas(180, 170);
  ctx.lineJoin = 'round'; ctx.strokeStyle = INK; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.roundRect(24, 70, 132, 92, 6); ctx.fillStyle = '#d7dbe6'; ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#b8bfd1'; ctx.fillRect(96, 74, 56, 86);
  ctx.beginPath(); ctx.moveTo(10, 76); ctx.lineTo(90, 20); ctx.lineTo(170, 76); ctx.closePath(); ctx.fillStyle = '#e0a52a'; ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.roundRect(70, 104, 40, 58, 4); ctx.fillStyle = '#5a6a8f'; ctx.fill(); ctx.stroke();
  // bolt emblem
  ctx.beginPath(); ctx.moveTo(92, 30); ctx.lineTo(80, 56); ctx.lineTo(92, 54); ctx.lineTo(84, 72); ctx.lineTo(102, 46); ctx.lineTo(90, 48); ctx.closePath();
  ctx.fillStyle = '#fff3b0'; ctx.fill(); ctx.lineWidth = 3; ctx.stroke();
  // cables
  ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(156, 100); ctx.quadraticCurveTo(176, 120, 172, 160); ctx.stroke();
  return c;
}

export function paintConstruction() {
  const { c, ctx } = makeCanvas(300, 200);
  ctx.lineJoin = 'round'; ctx.strokeStyle = INK; ctx.lineWidth = 4;
  // scaffold
  ctx.fillStyle = '#e8eef8';
  ctx.beginPath(); ctx.roundRect(40, 30, 220, 120, 8); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = '#7f88a3'; ctx.lineWidth = 4;
  for (let x = 60; x < 260; x += 40) { ctx.beginPath(); ctx.moveTo(x, 30); ctx.lineTo(x, 150); ctx.stroke(); }
  for (let y = 60; y < 150; y += 40) { ctx.beginPath(); ctx.moveTo(40, y); ctx.lineTo(260, y); ctx.stroke(); }
  // barrier
  for (let i = 0; i < 5; i++) {
    const x = 20 + i * 54;
    ctx.beginPath(); ctx.roundRect(x, 150, 50, 30, 4); ctx.fillStyle = '#ffffff'; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 3.5; ctx.stroke();
    ctx.save(); ctx.clip();
    ctx.fillStyle = '#ff8a2a';
    for (let s = -2; s < 6; s++) { ctx.beginPath(); ctx.moveTo(x + s * 14, 150); ctx.lineTo(x + s * 14 + 8, 150); ctx.lineTo(x + s * 14 + 22, 180); ctx.lineTo(x + s * 14 + 14, 180); ctx.closePath(); ctx.fill(); }
    ctx.restore();
  }
  return c;
}

export function paintBench() {
  const { c, ctx } = makeCanvas(110, 60);
  ctx.lineJoin = 'round'; ctx.strokeStyle = INK; ctx.lineWidth = 3.5;
  ctx.beginPath(); ctx.roundRect(6, 8, 98, 16, 4); ctx.fillStyle = '#d9a066'; ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.roundRect(6, 28, 98, 14, 4); ctx.fillStyle = '#e8b77d'; ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#4a5f8f'; ctx.fillRect(14, 42, 8, 16); ctx.fillRect(88, 42, 8, 16);
  ctx.strokeRect(14, 42, 8, 16); ctx.strokeRect(88, 42, 8, 16);
  return c;
}

export function paintWindmill() {
  const { c, ctx } = makeCanvas(140, 220);
  ctx.lineJoin = 'round'; ctx.strokeStyle = INK; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(62, 70); ctx.lineTo(78, 70); ctx.lineTo(84, 216); ctx.lineTo(56, 216); ctx.closePath();
  ctx.fillStyle = '#f4f7fb'; ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#c9d2e6'; ctx.fillRect(71, 74, 9, 140);
  return c;
}

export function paintWindmillBlades() {
  const { c, ctx } = makeCanvas(140, 140);
  ctx.translate(70, 70); ctx.lineJoin = 'round'; ctx.strokeStyle = INK; ctx.lineWidth = 3.5;
  for (let i = 0; i < 3; i++) {
    ctx.save(); ctx.rotate((i * Math.PI * 2) / 3);
    ctx.beginPath(); ctx.moveTo(-5, 0); ctx.quadraticCurveTo(-9, -40, 0, -66); ctx.quadraticCurveTo(8, -40, 5, 0); ctx.closePath();
    ctx.fillStyle = '#ffffff'; ctx.fill(); ctx.stroke(); ctx.restore();
  }
  ctx.beginPath(); ctx.arc(0, 0, 9, 0, Math.PI * 2); ctx.fillStyle = '#c9d2e6'; ctx.fill(); ctx.stroke();
  return c;
}

export function paintSolarPanel() {
  const { c, ctx } = makeCanvas(120, 80);
  ctx.lineJoin = 'round'; ctx.strokeStyle = INK; ctx.lineWidth = 3.5;
  ctx.beginPath(); ctx.moveTo(10, 50); ctx.lineTo(30, 8); ctx.lineTo(112, 8); ctx.lineTo(96, 50); ctx.closePath();
  ctx.fillStyle = '#2f5fb8'; ctx.fill(); ctx.stroke();
  ctx.strokeStyle = '#9fc4ff'; ctx.lineWidth = 1.5;
  for (let i = 1; i < 4; i++) { ctx.beginPath(); ctx.moveTo(10 + i * 21.5, 50); ctx.lineTo(30 + i * 20.5, 8); ctx.stroke(); }
  ctx.beginPath(); ctx.moveTo(20, 29); ctx.lineTo(104, 29); ctx.stroke();
  ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(60, 50); ctx.lineTo(60, 76); ctx.stroke();
  return c;
}
