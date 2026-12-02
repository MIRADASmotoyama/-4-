import type React from 'react';
// Hand-made UI icons (SVG, navy outline + flat cel fill) matching the reference UI style.
import type { CSSProperties } from 'react';

const S = { stroke: '#1d2b53', strokeWidth: 3.2, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const };

const ICONS: Record<string, React.ReactElement> = {
  play: <path d="M14 9 L36 24 L14 39 Z" fill="#1d2b53" />,
  book: (
    <g {...S}>
      <path d="M6 12 Q16 8 24 13 Q32 8 42 12 V38 Q32 34 24 39 Q16 34 6 38 Z" fill="#fff" />
      <path d="M24 13 V39" fill="none" />
      <path d="M11 18 H19 M11 24 H19 M29 18 H37 M29 24 H37" fill="none" strokeWidth={2.4} />
    </g>
  ),
  gear: (
    <g {...S}>
      <path d="M24 6 l4 0 1 5 4 2 4-3 3 3-3 4 2 4 5 1 0 4-5 1-2 4 3 4-3 3-4-3-4 2-1 5-4 0-1-5-4-2-4 3-3-3 3-4-2-4-5-1 0-4 5-1 2-4-3-4 3-3 4 3 4-2z" fill="#2f7fe0" />
      <circle cx="26" cy="24" r="6" fill="#fff" />
    </g>
  ),
  bag: (
    <g {...S}>
      <path d="M12 18 Q12 12 18 12 H30 Q36 12 36 18 V38 Q36 42 32 42 H16 Q12 42 12 38 Z" fill="#e0733a" />
      <path d="M18 12 Q18 5 24 5 Q30 5 30 12" fill="none" />
      <rect x="17" y="24" width="14" height="9" rx="2" fill="#ffd23f" />
    </g>
  ),
  monster: (
    <g {...S}>
      <path d="M10 22 L8 8 L18 15 Q24 12 30 15 L40 8 L38 22 Q42 30 36 37 Q24 46 12 37 Q6 30 10 22 Z" fill="#5ab8ff" />
      <circle cx="19" cy="26" r="3" fill="#1d2b53" stroke="none" />
      <circle cx="29" cy="26" r="3" fill="#1d2b53" stroke="none" />
      <path d="M20 33 Q24 36 28 33" fill="none" />
    </g>
  ),
  quest: (
    <g {...S}>
      <path d="M10 8 H34 Q38 8 38 12 V40 H14 Q10 40 10 36 Z" fill="#fff3b0" />
      <path d="M16 17 H32 M16 24 H32 M16 31 H26" fill="none" />
      <circle cx="37" cy="36" r="7" fill="#e94b3c" />
      <path d="M37 32 V36.5 M37 39.5 V40" stroke="#fff" />
    </g>
  ),
  menu: (
    <g {...S}>
      <rect x="8" y="10" width="32" height="6" rx="3" fill="#1d2b53" />
      <rect x="8" y="21" width="32" height="6" rx="3" fill="#1d2b53" />
      <rect x="8" y="32" width="32" height="6" rx="3" fill="#1d2b53" />
    </g>
  ),
  map: (
    <g {...S}>
      <path d="M6 12 L17 8 L31 12 L42 8 V36 L31 40 L17 36 L6 40 Z" fill="#8fdc6a" />
      <path d="M17 8 V36 M31 12 V40" fill="none" />
      <circle cx="24" cy="22" r="4" fill="#e94b3c" />
    </g>
  ),
  lab: (
    <g {...S}>
      <path d="M18 6 H30 M20 6 V18 L9 38 Q7 42 12 42 H36 Q41 42 39 38 L28 18 V6" fill="#dff2ff" />
      <path d="M13 32 H35 L38 38 Q39 41 36 41 H12 Q9 41 10 38 Z" fill="#5ab8ff" />
      <circle cx="21" cy="35" r="2" fill="#fff" stroke="none" />
    </g>
  ),
  shop: (
    <g {...S}>
      <path d="M8 18 L12 8 H36 L40 18 Z" fill="#ffd23f" />
      <path d="M8 18 Q12 23 16 18 Q20 23 24 18 Q28 23 32 18 Q36 23 40 18" fill="#fff" />
      <rect x="10" y="20" width="28" height="20" fill="#fff8e7" />
      <rect x="20" y="28" width="9" height="12" fill="#e0733a" />
    </g>
  ),
  save: (
    <g {...S}>
      <path d="M8 8 H34 L40 14 V40 H8 Z" fill="#2f7fe0" />
      <rect x="14" y="8" width="16" height="10" fill="#fff" />
      <rect x="14" y="26" width="20" height="14" fill="#fff" />
    </g>
  ),
  settings: (
    <g {...S}>
      <circle cx="24" cy="24" r="14" fill="#c9d2e6" />
      <circle cx="24" cy="24" r="6" fill="#fff" />
      {[0, 45, 90, 135, 180, 225, 270, 315].map((a) => (
        <rect key={a} x="21" y="4" width="6" height="8" rx="2" fill="#c9d2e6" transform={`rotate(${a} 24 24)`} />
      ))}
    </g>
  ),
  home: (
    <g {...S}>
      <path d="M6 24 L24 8 L42 24" fill="none" />
      <path d="M11 21 V40 H37 V21" fill="#fff8e7" />
      <rect x="20" y="28" width="8" height="12" fill="#e0733a" />
    </g>
  ),
  close: (
    <g {...S} strokeWidth={5}>
      <path d="M13 13 L35 35 M35 13 L13 35" fill="none" />
    </g>
  ),
  back: <g {...S} strokeWidth={5}><path d="M28 10 L14 24 L28 38" fill="none" /></g>,
  next: <g {...S} strokeWidth={5}><path d="M18 10 L32 24 L18 38" fill="none" /></g>,
  pin: (
    <g {...S}>
      <path d="M24 44 Q10 28 10 19 Q10 6 24 6 Q38 6 38 19 Q38 28 24 44 Z" fill="#e94b3c" />
      <circle cx="24" cy="19" r="6" fill="#fff" />
    </g>
  ),
  spark: (
    <g {...S}>
      <path d="M24 4 L28 18 L42 22 L28 26 L24 42 L20 26 L6 22 L20 18 Z" fill="#ffd23f" />
    </g>
  ),
  link: (
    <g {...S}>
      <circle cx="16" cy="24" r="10" fill="#7fe3ff" />
      <circle cx="32" cy="24" r="10" fill="#ffd23f" fillOpacity={0.85} />
      <path d="M24 14 L27 21 L24 24 L27 31" fill="none" stroke="#fff" />
    </g>
  ),
  up: (
    <g {...S}>
      <path d="M24 6 L40 24 H30 V42 H18 V24 H8 Z" fill="#3fa34d" />
    </g>
  ),
  check: <g {...S} strokeWidth={5}><path d="M10 25 L20 35 L38 13" fill="none" stroke="#3fa34d" /></g>,
  drop: <g {...S}><path d="M24 6 Q38 24 36 31 Q34 42 24 42 Q14 42 12 31 Q10 24 24 6 Z" fill="#5ab8ff" /><path d="M18 30 Q18 36 24 37" fill="none" stroke="#fff" /></g>,
  leaf: <g {...S}><path d="M8 40 Q8 10 40 8 Q40 38 8 40 Z" fill="#6fcf5a" /><path d="M10 38 Q22 26 34 14" fill="none" /></g>,
  box: <g {...S}><path d="M6 16 L24 8 L42 16 V34 L24 42 L6 34 Z" fill="#e0a052" /><path d="M6 16 L24 24 L42 16 M24 24 V42" fill="none" /></g>,
  truck: <g {...S}><rect x="4" y="12" width="26" height="20" rx="2" fill="#fff" /><path d="M30 18 H38 L44 26 V32 H30 Z" fill="#2f7fe0" /><circle cx="13" cy="35" r="5" fill="#1d2b53" /><circle cx="36" cy="35" r="5" fill="#1d2b53" /></g>,
  shelf: <g {...S}><rect x="8" y="6" width="32" height="36" rx="2" fill="#fff8e7" /><path d="M8 18 H40 M8 30 H40" fill="none" /></g>,
  coin: <g {...S}><circle cx="24" cy="24" r="16" fill="#ffd23f" /><circle cx="24" cy="24" r="10" fill="none" /><text x="24" y="30" textAnchor="middle" fontSize="16" fontWeight="900" fill="#8a5a00" stroke="none">M</text></g>,
  tree: <g {...S}><rect x="21" y="28" width="6" height="14" fill="#8a5a34" /><circle cx="24" cy="20" r="14" fill="#4fb35a" /></g>,
  bolt: <g {...S}><path d="M28 4 L10 28 H22 L18 44 L38 18 H26 Z" fill="#ffd23f" /></g>,
  chart: <g {...S}><path d="M8 40 H42" fill="none" /><rect x="10" y="26" width="7" height="14" fill="#5ab8ff" /><rect x="21" y="18" width="7" height="22" fill="#ffd23f" /><rect x="32" y="10" width="7" height="30" fill="#e94b3c" /></g>,
  heart: <g {...S}><path d="M24 40 Q6 28 8 16 Q12 6 24 14 Q36 6 40 16 Q42 28 24 40 Z" fill="#ff8fb1" /></g>,
  snow: <g {...S}><path d="M24 6 V42 M8 15 L40 33 M8 33 L40 15" fill="none" stroke="#4f86d9" strokeWidth={4} /></g>,
  flower: <g {...S}>{[0, 72, 144, 216, 288].map((a) => <ellipse key={a} cx="24" cy="13" rx="6" ry="9" fill="#ff8fb1" transform={`rotate(${a} 24 24)`} />)}<circle cx="24" cy="24" r="6" fill="#ffd23f" /></g>,
  drone: <g {...S}><ellipse cx="24" cy="28" rx="10" ry="8" fill="#fff" /><path d="M8 16 H18 M30 16 H40 M13 16 V22 M35 16 V22" fill="none" /><circle cx="24" cy="28" r="3" fill="#5ab8ff" /></g>,
  wrench: <g {...S}><path d="M30 6 Q40 6 42 14 L36 18 L32 14 L28 18 L32 22 L28 28 Q22 28 20 22 L8 34 Q6 40 12 40 L24 28" fill="#c9d2e6" /></g>,
  signal: <g {...S}><circle cx="24" cy="34" r="4" fill="#3b6fd6" /><path d="M14 26 Q24 16 34 26 M8 20 Q24 4 40 20" fill="none" /></g>,
  riceball: <g {...S}><path d="M24 6 L42 38 H6 Z" fill="#fff" /><rect x="15" y="28" width="18" height="10" fill="#1d2b53" /></g>,
  cookie: <g {...S}><circle cx="24" cy="24" r="16" fill="#e0a052" /><circle cx="18" cy="20" r="2" fill="#6b4226" stroke="none" /><circle cx="28" cy="18" r="2" fill="#6b4226" stroke="none" /><circle cx="26" cy="30" r="2" fill="#6b4226" stroke="none" /></g>,
  berry: <g {...S}><circle cx="18" cy="28" r="9" fill="#c23b6a" /><circle cx="30" cy="30" r="9" fill="#c23b6a" /><path d="M24 20 Q24 10 32 8" fill="none" stroke="#3fa34d" /></g>,
  gem: <g {...S}><path d="M10 18 L18 8 H30 L38 18 L24 42 Z" fill="#8fd0ff" /><path d="M10 18 H38 M18 8 L24 18 L30 8 M24 18 V42" fill="none" strokeWidth={2} /></g>,
  crystal: <g {...S}><path d="M24 4 L34 18 L24 44 L14 18 Z" fill="#7fe3ff" /><path d="M14 18 H34" fill="none" /></g>,
  scope: <g {...S}><circle cx="20" cy="20" r="12" fill="#dff2ff" /><path d="M29 29 L40 40" strokeWidth={6} /></g>,
  plant: <g {...S}><path d="M14 30 H34 L31 42 H17 Z" fill="#e0733a" /><path d="M24 30 Q14 20 16 8 Q26 14 24 30 Q30 16 38 16 Q36 28 24 30" fill="#6fcf5a" /></g>,
  poster: <g {...S}><rect x="6" y="8" width="36" height="30" rx="2" fill="#5ab8ff" /><path d="M10 28 Q16 18 22 26 Q28 14 38 24" fill="#8fdc6a" /></g>,
  rug: <g {...S}><ellipse cx="24" cy="26" rx="20" ry="12" fill="#8a6fc9" /><ellipse cx="24" cy="26" rx="12" ry="6" fill="#ffd23f" /></g>,
  cushion: <g {...S}><rect x="6" y="14" width="36" height="22" rx="10" fill="#ff8fb1" /><circle cx="24" cy="25" r="3" fill="#fff" /></g>,
  star: <g {...S}><path d="M24 4 L29 18 L44 18 L32 27 L36 42 L24 33 L12 42 L16 27 L4 18 L19 18 Z" fill="#ffd23f" /></g>,
  lock: <g {...S}><rect x="10" y="20" width="28" height="22" rx="4" fill="#c9d2e6" /><path d="M16 20 V14 Q16 6 24 6 Q32 6 32 14 V20" fill="none" /></g>,
  hint: <g {...S}><path d="M24 4 Q38 4 38 18 Q38 26 30 30 V34 H18 V30 Q10 26 10 18 Q10 4 24 4 Z" fill="#ffd23f" /><rect x="18" y="36" width="12" height="6" rx="2" fill="#c9d2e6" /></g>,
  company: <g {...S}><rect x="8" y="14" width="18" height="28" fill="#dff2ff" /><rect x="26" y="6" width="14" height="36" fill="#5ab8ff" /><path d="M12 20 H22 M12 28 H22 M30 14 H36 M30 22 H36 M30 30 H36" fill="none" strokeWidth={2} /></g>,
  globe: <g {...S}><circle cx="24" cy="24" r="17" fill="#5ab8ff" /><path d="M10 18 Q18 22 16 30 Q22 34 20 40 M30 8 Q26 16 34 20 Q40 22 40 28" fill="#8fdc6a" /><ellipse cx="24" cy="24" rx="7" ry="17" fill="none" strokeWidth={2} /></g>,
};

export function Icon({ name, size = 36, style, className }: { name: string; size?: number; style?: CSSProperties; className?: string }) {
  return (
    <svg className={className ?? 'ico'} width={size} height={size} viewBox="0 0 48 48" style={style} aria-hidden>
      {ICONS[name] ?? ICONS.spark}
    </svg>
  );
}

/** All icon names (used by the icon reference sheet and its test). */
export const ICON_NAMES = Object.keys(ICONS);
