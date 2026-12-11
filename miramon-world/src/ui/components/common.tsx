import { Fragment, useEffect, useState, useSyncExternalStore, type ReactNode } from 'react';
import { store, type GameState } from '../../core/store';
import { sfx } from '../../core/audio';
import { Icon } from './Icon';
import { recoloredUrl } from '../../game/recolor';
import type { MonsterId, PlayerProfile } from '../../core/types';
import { monsterImage } from '../../content/monsters';
import { autoMarkup } from '../../ruby/segment';

export function useGame(): GameState {
  return useSyncExternalStore(store.subscribe, store.get, store.get);
}

/** Renders text with {漢字|かんじ} ruby markup. */
export function RubyText({ text: raw }: { text: string }) {
  const text = autoMarkup(raw); // v6: every kanji gets furigana (explicit markup wins)
  const parts: ReactNode[] = [];
  const re = /\{([^|}]+)\|([^}]+)\}/g;
  let last = 0;
  let m: RegExpExecArray | null;
  let i = 0;
  while ((m = re.exec(text))) {
    if (m.index > last) parts.push(<Fragment key={i++}>{text.slice(last, m.index)}</Fragment>);
    parts.push(
      <ruby key={i++}>
        {m[1]}
        <rt data-r={m[2]} />
      </ruby>,
    );
    last = m.index + m[0].length;
  }
  if (last < text.length) parts.push(<Fragment key={i++}>{text.slice(last)}</Fragment>);
  return <>{parts}</>;
}

export function stripRuby(text: string) {
  return text.replace(/\{([^|}]+)\|([^}]+)\}/g, '$1');
}

export function Btn({ children, onClick, variant, size, icon, disabled, className, testId, title }: {
  children?: ReactNode; onClick?: () => void; variant?: 'gold' | 'blue' | 'green' | 'red'; size?: 'big' | 'small';
  icon?: string; disabled?: boolean; className?: string; testId?: string; title?: string;
}) {
  return (
    <button
      type="button"
      title={title}
      data-testid={testId}
      className={['btn', variant, size, className].filter(Boolean).join(' ')}
      disabled={disabled}
      onClick={() => {
        if (disabled) return;
        sfx('click');
        onClick?.();
      }}
    >
      {icon && <Icon name={icon} />}
      {children}
    </button>
  );
}

export function CloseBtn({ onClick, label = 'とじる' }: { onClick: () => void; label?: string }) {
  return (
    <div className="close-x">
      <Btn size="small" icon="close" onClick={onClick} testId="close">{label}</Btn>
    </div>
  );
}

export function MonImg({ id, form = 1, silhouette, className, style }: { id: MonsterId; form?: number; silhouette?: boolean; className?: string; style?: React.CSSProperties }) {
  const src = monsterImage(id, form).replace('.png', '.webp');
  return <img src={src} alt="" draggable={false} className={[className, silhouette ? 'silhouette' : ''].filter(Boolean).join(' ')} style={style} />;
}

/** Protagonist full-body art with preset recolor. */
export function HeroImg({ p, className, style, kind = 'full' }: { p: PlayerProfile; className?: string; style?: React.CSSProperties; kind?: 'full' | 'front' }) {
  const base = kind === 'full' ? `assets/chars/hero_${p.gender}.webp` : `assets/chars/${p.gender}_front.webp`;
  const [src, setSrc] = useState(base);
  useEffect(() => {
    let alive = true;
    recoloredUrl(base, p.jacket, p.hair, kind === 'full' ? 0.3 : 0.42).then((u) => alive && setSrc(u)).catch(() => alive && setSrc(base));
    return () => { alive = false; };
  }, [base, p.jacket, p.hair, kind]);
  return <img src={src} alt="" draggable={false} className={className} style={style} />;
}

export function Coin({ value }: { value: number }) {
  return (
    <div className="hud-money" data-testid="mira">
      <div className="coin">M</div>
      {value.toLocaleString()} <span style={{ fontSize: 16 }}>ミラ</span>
    </div>
  );
}

export function Logo({ scale = 1 }: { scale?: number }) {
  // Dynamic logo (not baked into background). Thick navy outline + gold gradient like the reference.
  return (
    <svg viewBox="0 0 640 300" width={640 * scale} height={300 * scale} className="logo" aria-label="MIRAMON WORLD ミラモンワールド">
      <defs>
        <linearGradient id="lg-gold" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fff3a0" />
          <stop offset="0.45" stopColor="#ffd23f" />
          <stop offset="1" stopColor="#f59a00" />
        </linearGradient>
        <linearGradient id="lg-white" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="1" stopColor="#d7e8ff" />
        </linearGradient>
        <linearGradient id="lg-globe" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#7fd6ff" />
          <stop offset="1" stopColor="#2a6fd6" />
        </linearGradient>
      </defs>
      <ellipse cx="330" cy="150" rx="300" ry="78" fill="none" stroke="#ffd23f" strokeWidth="12" transform="rotate(-8 330 150)" opacity="0.95" />
      <ellipse cx="330" cy="150" rx="300" ry="78" fill="none" stroke="#1d2b53" strokeWidth="3" transform="rotate(-8 330 150)" opacity="0.6" />
      <g fontFamily="'M PLUS Rounded 1c', sans-serif" fontWeight="900" textAnchor="middle" paintOrder="stroke" strokeLinejoin="round">
        <text x="320" y="118" fontSize="112" fill="url(#lg-gold)" stroke="#1d2b53" strokeWidth="18" letterSpacing="2">MIRAMON</text>
        <text x="320" y="118" fontSize="112" fill="none" stroke="#fff" strokeWidth="3" opacity="0.35" letterSpacing="2">MIRAMON</text>
        <text x="320" y="222" fontSize="104" fill="url(#lg-white)" stroke="#1d2b53" strokeWidth="18" letterSpacing="6">W  RLD</text>
      </g>
      <g transform="translate(268 182)">
        <circle r="40" fill="url(#lg-globe)" stroke="#1d2b53" strokeWidth="9" />
        <ellipse rx="16" ry="38" fill="none" stroke="#1d2b53" strokeWidth="4" />
        <path d="M-38 0 H38 M-32 -18 H32 M-32 18 H32" stroke="#1d2b53" strokeWidth="4" />
        <path d="M-22 -26 Q-6 -16 -14 0 Q-4 10 -12 26 M10 -30 Q4 -14 18 -8 Q30 -2 26 14" fill="#8fdc6a" opacity="0.9" />
      </g>
      <g transform="translate(320 262)">
        <path d="M-150 -26 H150 L136 0 L150 26 H-150 L-136 0 Z" fill="#fff3b0" stroke="#1d2b53" strokeWidth="6" strokeLinejoin="round" />
        <text y="11" fontSize="34" fontWeight="900" textAnchor="middle" fill="#1d2b53" fontFamily="'M PLUS Rounded 1c', sans-serif" letterSpacing="3">ミラモンワールド</text>
      </g>
    </svg>
  );
}

export function Panel({ children, className, style, title, icon }: { children: ReactNode; className?: string; style?: React.CSSProperties; title?: string; icon?: string }) {
  return (
    <div className={['panel', className].filter(Boolean).join(' ')} style={style}>
      {title && (
        <div style={{ marginBottom: 12 }}>
          <span className="panel-title">{icon && <Icon name={icon} size={30} />}{title}</span>
        </div>
      )}
      {children}
    </div>
  );
}
