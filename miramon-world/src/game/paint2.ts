// Extra map props for before/after scenes (12/06): lamps off/on, village well, reservoir rim,
// stopped power plant, battery house. Same cel style as paint.ts (navy outline, 2-tone shading).
import { INK, makeCanvas } from './paint';

/** Street lamp. on=false: grey glass, no light (power shortage). on=true: warm glass + soft halo. */
export function paintStreetLamp(on: boolean) {
  const { c, ctx } = makeCanvas(120, 170);
  const ox = 40; // lamp body is centered in a wider canvas so the halo fits
  if (on) {
    const g = ctx.createRadialGradient(ox + 20, 58, 6, ox + 20, 58, 58);
    g.addColorStop(0, 'rgba(255,236,150,0.85)'); g.addColorStop(0.45, 'rgba(255,220,120,0.35)'); g.addColorStop(1, 'rgba(255,220,120,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(ox + 20, 58, 58, 0, Math.PI * 2); ctx.fill();
  }
  ctx.fillStyle = INK; ctx.fillRect(ox + 16, 70, 9, 96);
  ctx.fillStyle = '#4a5f8f'; ctx.fillRect(ox + 18, 70, 5, 94);
  ctx.fillStyle = INK; ctx.fillRect(ox + 8, 158, 25, 10);
  ctx.beginPath(); ctx.moveTo(ox + 6, 70); ctx.lineTo(ox + 34, 70); ctx.lineTo(ox + 28, 46); ctx.lineTo(ox + 12, 46); ctx.closePath();
  ctx.fillStyle = on ? '#ffe680' : '#8d96ab'; ctx.fill(); ctx.lineWidth = 3.5; ctx.strokeStyle = INK; ctx.stroke();
  if (!on) { ctx.fillStyle = 'rgba(255,255,255,0.25)'; ctx.fillRect(ox + 13, 50, 4, 16); }
  ctx.fillStyle = '#4a5f8f'; ctx.fillRect(ox + 9, 42, 22, 6);
  return c;
}

/** Stone village well with a rope and bucket. full=true shows clear water inside. */
export function paintWell(full: boolean) {
  const { c, ctx } = makeCanvas(130, 150);
  ctx.lineJoin = 'round'; ctx.strokeStyle = INK; ctx.lineWidth = 4;
  // posts + roof
  ctx.fillStyle = '#8a5a34'; ctx.fillRect(22, 20, 10, 90); ctx.fillRect(98, 20, 10, 90); ctx.strokeRect(22, 20, 10, 90); ctx.strokeRect(98, 20, 10, 90);
  ctx.beginPath(); ctx.moveTo(8, 28); ctx.lineTo(65, 4); ctx.lineTo(122, 28); ctx.closePath(); ctx.fillStyle = '#c0673a'; ctx.fill(); ctx.stroke();
  ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(65, 30); ctx.lineTo(65, 70); ctx.stroke();
  ctx.beginPath(); ctx.roundRect(56, 68, 18, 16, 3); ctx.fillStyle = '#b57a44'; ctx.fill(); ctx.stroke();
  // stone ring
  ctx.lineWidth = 4;
  ctx.beginPath(); ctx.ellipse(65, 104, 54, 18, 0, 0, Math.PI * 2); ctx.fillStyle = full ? '#5fc3f0' : '#6b5a48'; ctx.fill(); ctx.stroke();
  if (full) { ctx.fillStyle = 'rgba(255,255,255,0.7)'; ctx.fillRect(44, 100, 18, 3); ctx.fillRect(72, 106, 12, 3); }
  ctx.beginPath(); ctx.moveTo(11, 104); ctx.lineTo(11, 130); ctx.ellipse(65, 130, 54, 18, 0, Math.PI, 0, true); ctx.lineTo(119, 104); ctx.ellipse(65, 104, 54, 18, 0, 0, Math.PI, false);
  ctx.fillStyle = '#c9c2b4'; ctx.fill(); ctx.stroke();
  ctx.strokeStyle = '#9a9384'; ctx.lineWidth = 2;
  for (const x of [30, 52, 78, 100]) { ctx.beginPath(); ctx.moveTo(x, 120); ctx.lineTo(x, 140); ctx.stroke(); }
  return c;
}

/** Small battery shed with a green charge meter (Volt Mountain after the fix). */
export function paintBatteryHouse() {
  const { c, ctx } = makeCanvas(150, 130);
  ctx.lineJoin = 'round'; ctx.strokeStyle = INK; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.roundRect(16, 40, 118, 84, 6); ctx.fillStyle = '#e6ebf4'; ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(6, 46); ctx.lineTo(75, 10); ctx.lineTo(144, 46); ctx.closePath(); ctx.fillStyle = '#4a7bd1'; ctx.fill(); ctx.stroke();
  // battery icon with charge bars
  ctx.beginPath(); ctx.roundRect(46, 62, 58, 34, 5); ctx.fillStyle = '#ffffff'; ctx.fill(); ctx.stroke();
  ctx.fillStyle = INK; ctx.fillRect(104, 72, 6, 14);
  ctx.fillStyle = '#4cc46a'; for (let i = 0; i < 3; i++) ctx.fillRect(51 + i * 17, 67, 13, 24);
  ctx.fillStyle = '#ffe680'; ctx.beginPath(); ctx.arc(30, 108, 5, 0, Math.PI * 2); ctx.fill(); ctx.lineWidth = 2; ctx.stroke();
  return c;
}

/** Old power plant that has stopped: grey roof, dark door, no bolt light. */
export function paintPlantStopped() {
  const { c, ctx } = makeCanvas(180, 170);
  ctx.lineJoin = 'round'; ctx.strokeStyle = INK; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.roundRect(24, 70, 132, 92, 6); ctx.fillStyle = '#c4c8d2'; ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#a6acba'; ctx.fillRect(96, 74, 56, 86);
  ctx.beginPath(); ctx.moveTo(10, 76); ctx.lineTo(90, 20); ctx.lineTo(170, 76); ctx.closePath(); ctx.fillStyle = '#9a8a6a'; ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.roundRect(70, 104, 40, 58, 4); ctx.fillStyle = '#3a4560'; ctx.fill(); ctx.stroke();
  // dark bolt emblem
  ctx.beginPath(); ctx.moveTo(92, 30); ctx.lineTo(80, 56); ctx.lineTo(92, 54); ctx.lineTo(84, 72); ctx.lineTo(102, 46); ctx.lineTo(90, 48); ctx.closePath();
  ctx.fillStyle = '#7a8296'; ctx.fill(); ctx.lineWidth = 3; ctx.stroke();
  // loose cable
  ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(156, 100); ctx.quadraticCurveTo(178, 140, 150, 162); ctx.stroke();
  return c;
}
