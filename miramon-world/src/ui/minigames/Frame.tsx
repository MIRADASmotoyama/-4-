import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import { Btn, MonImg } from '../components/common';
import { Icon } from '../components/Icon';
import type { MonsterId } from '../../core/types';
import { sfx } from '../../core/audio';

export interface MiniProps {
  onSuccess: () => void;
  onExit: () => void;
  helper?: MonsterId | null;
  variant?: string;
}

const THEMES: Record<string, string> = {
  lab: 'radial-gradient(circle at 50% 0%, #e8f7ff, #bfe3ff 55%, #8fb3d6)',
  farm: 'linear-gradient(180deg, #bfe8ff 0%, #e8f7ff 40%, #9be06a 40.5%, #6fbf4a 100%)',
  forest: 'radial-gradient(circle at 50% 30%, #d8f5b0, #6fbf4a 60%, #3f8f3a)',
  cave: 'radial-gradient(circle at 50% 40%, #5b6fd6, #2b2a6a 60%, #17153a)',
  ice: 'radial-gradient(circle at 50% 30%, #ffffff, #cdeeff 50%, #7fb8e8)',
  town: 'linear-gradient(180deg, #bfe8ff 0%, #e8f7ff 45%, #e6dcc6 45.5%, #d6c8a8 100%)',
  factory: 'radial-gradient(circle at 50% 30%, #e6e9f2, #a7afc2 60%, #6f7896)',
  meadow: 'radial-gradient(circle at 50% 30%, #fff6fb, #ffd6e8 40%, #9be06a 70%)',
};

/** One line shown on the clear banner: what the monster's ability did / what it means (set per game by the host). */
export const MiniNote = createContext<string | undefined>(undefined);

export function Frame({ title, help, theme = 'lab', helper, hint, onExit, children, done, doneText = 'クリア！', onDone, testId }: {
  title: string; help: string; theme?: keyof typeof THEMES; helper?: MonsterId | null; hint?: string;
  onExit: () => void; children: ReactNode; done?: boolean; doneText?: string; onDone?: () => void; testId?: string;
}) {
  const [showHint, setShowHint] = useState(false);
  const note = useContext(MiniNote);
  const doneRef = useRef(onDone);
  doneRef.current = onDone;
  useEffect(() => {
    if (done) {
      sfx('fanfare');
      const t = window.setTimeout(() => doneRef.current?.(), note ? 2200 : 1700);
      return () => window.clearTimeout(t);
    }
  }, [done, note]);
  return (
    <div className="mg" style={{ background: THEMES[theme] }} data-testid={testId ?? 'minigame'}>
      <div className="mg-head">
        <span className="panel-title"><Icon name="spark" size={28} />{title}</span>
        <div className="mg-help">{help}</div>
        <div className="spacer" />
        {hint && <Btn size="small" icon="hint" onClick={() => setShowHint(!showHint)} testId="mg-hint">ヒント</Btn>}
        <Btn size="small" icon="close" onClick={onExit} testId="mg-exit">やめる</Btn>
      </div>
      {showHint && hint && <div className="panel pop" style={{ position: 'absolute', right: 24, top: 90, width: 380, zIndex: 20, fontSize: 18 }}>💡 {hint}</div>}
      <div className="mg-body">{children}</div>
      {helper && (
        <div style={{ position: 'absolute', left: 20, bottom: 10, height: 190, pointerEvents: 'none' }}>
          <MonImg id={helper} style={{ height: '100%', filter: 'drop-shadow(0 10px 10px rgba(0,0,0,0.3))', animation: 'floaty 2s ease-in-out infinite' }} />
        </div>
      )}
      {done && (
        <div className="overlay-dim" style={{ background: 'rgba(255,255,255,0.25)' }}>
          <div className="mg-burst" aria-hidden>{Array.from({ length: 10 }, (_, i) => <i key={i} style={{ ['--a' as string]: `${i * 36}deg` }} />)}</div>
          <div className="result-banner col" style={{ alignItems: 'center', gap: 10 }}>
            <span className="ribbon">{doneText}</span>
            {helper && <MonImg id={helper} className="mg-cheer" style={{ height: 120 }} />}
            {note && <div className="mg-note pop" data-testid="mg-note"><Icon name="book" size={22} />{note}</div>}
          </div>
        </div>
      )}
    </div>
  );
}
