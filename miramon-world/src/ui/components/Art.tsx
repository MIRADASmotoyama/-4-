// <Art slot="..."/> — shows the official illustration for an art slot when the file exists in public/assets
// (detected by scripts/scan-assets.mjs → src/data/available-assets.json), otherwise a clearly-marked fallback
// built from existing approved art or UI icons. Never invents new placeholder artwork.
import type { CSSProperties } from 'react';
import slotsJson from '../../data/art-slots.runtime.json';
import available from '../../data/available-assets.json';
import { Icon } from './Icon';
import { ITEM_MAP } from '../../content/items';

export interface ArtSlot { id: string; file: string; fallback: string }
const SLOTS: Record<string, ArtSlot> = Object.fromEntries(Object.entries(slotsJson as Record<string, string[]>).map(([id, [file, fallback]]) => [id, { id, file, fallback }]));
const HAVE = new Set(available as string[]);

/** Resolved source for a slot: { kind:'img', src } when official art (or approved fallback image) exists. */
export function resolveArt(slot: string): { kind: 'img'; src: string; official: boolean } | { kind: 'icon'; name: string } | { kind: 'none' } {
  const s = SLOTS[slot];
  if (!s) return { kind: 'none' };
  if (HAVE.has(s.file)) return { kind: 'img', src: s.file, official: true };
  const fb = s.fallback;
  if (fb.startsWith('img:')) return { kind: 'img', src: fb.slice(4), official: false };
  if (fb.startsWith('icon:item:')) return { kind: 'icon', name: ITEM_MAP[fb.slice(10)]?.icon ?? 'box' };
  if (fb.startsWith('icon:')) return { kind: 'icon', name: fb.slice(5) };
  return { kind: 'none' };
}
export function hasOfficialArt(slot: string) {
  const s = SLOTS[slot];
  return !!s && HAVE.has(s.file);
}
/** CSS background for a screen: the official background art when delivered, else the given fallback (v4.1). */
export function bgFor(slot: string, fallback: string, veil = 0.25): string {
  const s = SLOTS[slot];
  return s && HAVE.has(s.file) ? `linear-gradient(rgba(255,255,255,${veil}),rgba(255,255,255,${veil})), url(${s.file}) center / cover no-repeat` : fallback;
}
export function artSlot(slot: string): ArtSlot | undefined {
  return SLOTS[slot];
}

export function Art({ slot: slotIn, size, className, style, fit = 'contain', iconScale = 0.62, badge = false }: {
  /** one slot id, or a preference list: the first slot that has official art is used */
  slot: string | string[]; size?: number; className?: string; style?: CSSProperties; fit?: 'contain' | 'cover'; iconScale?: number; badge?: boolean;
}) {
  const list = Array.isArray(slotIn) ? slotIn : [slotIn];
  const slot = list.find((x) => hasOfficialArt(x)) ?? list[0];
  const r = resolveArt(slot);
  const box: CSSProperties = { width: size, height: size, position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden', flex: 'none', ...style };
  const pending = r.kind !== 'img' || !r.official;
  return (
    <div className={['art', pending ? 'art-pending' : 'art-official', className].filter(Boolean).join(' ')} style={box} data-art={slot} data-art-state={pending ? 'fallback' : 'official'}>
      {r.kind === 'img' && <img src={r.src} alt="" draggable={false} style={{ width: '100%', height: '100%', objectFit: fit }} />}
      {r.kind === 'icon' && <Icon name={r.name} size={Math.round((size ?? 80) * iconScale)} />}
      {r.kind === 'none' && <Icon name="spark" size={Math.round((size ?? 80) * iconScale)} />}
      {badge && pending && <span className="art-badge">イラスト準備中</span>}
    </div>
  );
}
