import { useMemo, useState } from 'react';
import { Frame, type MiniProps } from './Frame';
import { mask, parsePuzzle, solved, type Tile, N, E, S, W, CIRCUIT_PUZZLE, PIPE_PUZZLE } from '../../core/rules/grid';
import { sfx } from '../../core/audio';
import { MonImg } from '../components/common';

function TileArt({ t, lit, theme }: { t: Tile; lit: boolean; theme: 'wire' | 'water' }) {
  const m = mask(t);
  const color = lit ? (theme === 'wire' ? '#ffd23f' : '#3fb7ea') : theme === 'wire' ? '#8a93ab' : '#b88a58';
  const glow = lit ? (theme === 'wire' ? 'drop-shadow(0 0 8px #ffe680)' : 'drop-shadow(0 0 8px #9fe6ff)') : 'none';
  const seg = (d: number) => {
    const p: Record<number, string> = { [N]: 'M50 50 V0', [E]: 'M50 50 H100', [S]: 'M50 50 V100', [W]: 'M50 50 H0' };
    return p[d];
  };
  const dirs = [N, E, S, W].filter((d) => m & d);
  return (
    <svg viewBox="0 0 100 100" width="100%" height="100%" style={{ filter: glow }}>
      {dirs.map((d) => <path key={'o' + d} d={seg(d)} stroke="#1d2b53" strokeWidth={theme === 'wire' ? 26 : 34} strokeLinecap="round" />)}
      {dirs.map((d) => <path key={'i' + d} d={seg(d)} stroke={color} strokeWidth={theme === 'wire' ? 14 : 22} strokeLinecap="round" />)}
      {t.kind === 'S' && (theme === 'wire'
        ? <g><rect x="18" y="22" width="52" height="56" rx="8" fill="#3fa34d" stroke="#1d2b53" strokeWidth="6" /><rect x="70" y="38" width="10" height="24" fill="#1d2b53" /><text x="44" y="62" textAnchor="middle" fontSize="30" fontWeight="900" fill="#fff">+</text></g>
        : <g><ellipse cx="44" cy="54" rx="34" ry="26" fill="#7fe3ff" stroke="#1d2b53" strokeWidth="6" /><path d="M30 50 Q44 40 58 50" stroke="#fff" strokeWidth="5" fill="none" /></g>)}
      {t.kind === 'G' && (theme === 'wire'
        ? <g><circle cx="52" cy="46" r="26" fill={lit ? '#fff3b0' : '#e6e9f2'} stroke="#1d2b53" strokeWidth="6" /><rect x="40" y="70" width="24" height="14" fill="#8a93ab" stroke="#1d2b53" strokeWidth="5" /></g>
        : <g><path d="M22 60 Q50 20 78 60 Q78 86 50 86 Q22 86 22 60 Z" fill={lit ? '#7fe3ff' : '#c9b48f'} stroke="#1d2b53" strokeWidth="6" /></g>)}
      {!t.fixed && t.kind !== 'E' && <circle cx="50" cy="50" r={theme === 'wire' ? 9 : 12} fill="#1d2b53" />}
    </svg>
  );
}

export function RotateGridGame({ onSuccess, onExit, helper, kind }: MiniProps & { kind: 'circuit' | 'pipes' }) {
  const def = kind === 'circuit' ? CIRCUIT_PUZZLE : PIPE_PUZZLE;
  const [grid, setGrid] = useState<Tile[][]>(() => parsePuzzle(def.rows, def.scramble));
  const [moves, setMoves] = useState(0);
  const res = useMemo(() => solved(grid), [grid]);
  const size = kind === 'circuit' ? 150 : 128;
  const rot = (x: number, y: number) => {
    if (res.ok) return;
    const t = grid[y][x];
    if (t.fixed || t.kind === 'E') return;
    sfx('tick');
    setMoves((m) => m + 1);
    setGrid((g) => g.map((r, yy) => r.map((c, xx) => (xx === x && yy === y ? { ...c, rot: (c.rot + 1) % 4 } : c))));
  };
  const theme = kind === 'circuit' ? 'wire' : 'water';
  return (
    <Frame
      title={kind === 'circuit' ? '回路をつなごう' : '水路をつなごう'}
      help={kind === 'circuit' ? 'パネルをタップして回し、電池から電球まで電気を通そう！' : 'パーツをタップして回し、わき水から泉まで水を通そう！'}
      theme={kind === 'circuit' ? 'lab' : 'cave'}
      helper={helper}
      hint={kind === 'circuit' ? '電池の右がわから、電気の通り道をたどってみよう。光った道はつながっているよ。' : '水がとどいた所は青く光るよ。とちゅうで止まった所の次のパーツを回してみよう。'}
      onExit={onExit}
      done={res.ok}
      doneText={kind === 'circuit' ? '電気がついた！' : '水が流れた！'}
      onDone={onSuccess}
      testId={`mg-${kind}`}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: 40 }}>
        <div style={{ display: 'grid', gridTemplateColumns: `repeat(${grid[0].length}, ${size}px)`, gap: 6, padding: 14, background: kind === 'circuit' ? '#e8eef8' : '#3a3f7a', border: '5px solid #1d2b53', borderRadius: 24, boxShadow: '0 8px 0 rgba(29,43,83,0.4)' }}>
          {grid.map((r, y) => r.map((t, x) => (
            <div key={`${x}-${y}`} data-testid={`tile-${x}-${y}`} onClick={() => rot(x, y)}
              style={{ width: size, height: size, borderRadius: 16, border: '4px solid #1d2b53', background: t.fixed ? (kind === 'circuit' ? '#d7dbe6' : '#2b2a6a') : (kind === 'circuit' ? '#fffdf6' : '#4b4f9a'), cursor: t.fixed ? 'default' : 'pointer', transition: 'transform 0.15s' }}>
              <TileArt t={t} lit={res.lit[y][x]} theme={theme} />
            </div>
          )))}
        </div>
        <div className="panel" style={{ width: 260, textAlign: 'center' }}>
          {helper && <MonImg id={helper} style={{ height: 120 }} />}
          <div style={{ fontWeight: 900, fontSize: 20 }}>回した回数</div>
          <div className="big-num">{moves}</div>
          <div className="muted" style={{ fontSize: 15 }}>何回回してもOK。あせらずに考えよう！</div>
        </div>
      </div>
    </Frame>
  );
}
