// Shared pieces of the project (placement) screens for stages 1-3.
import { Btn, MonImg } from '../components/common';
import { Art } from '../components/Art';
import { openScreen } from '../../core/engine';
import { boardFor } from '../../content/boards';
import { store } from '../../core/store';
import type { MonsterId } from '../../core/types';
import { levelForExp } from '../../content/monsters';
import { GEAR_LEVELS } from '../../content/items';
import type { Growth } from '../../core/rules/stage01';

/** Team handed over from the problem-solving board (slot → monster id), if any. */
export function boardTeam(): Record<string, string> | null {
  const t = store.get().ui.overlayParams.team;
  return t && typeof t === 'object' ? (t as Record<string, string>) : null;
}
export function BackToBoard({ stage }: { stage: string }) {
  if (!boardFor(stage)) return null;
  return <Btn size="small" icon="chart" onClick={() => openScreen('board', { stage })} testId="btn-to-board">ボードにもどる</Btn>;
}

/** Facility strip for stages 2/3 (design 07 concept): shows the flow through each facility and who works there. */
export interface Station { key: string; label: string; art: string | string[]; mon?: string; value?: string; ok?: boolean }
export function Diorama({ stations, running, sky }: { stations: Station[]; running: boolean; sky: string }) {
  return (
    <div className={`diorama ${running ? 'running' : ''}`} style={{ background: sky }} data-testid="diorama">
      <svg className="dio-flow" viewBox="0 0 1000 100" preserveAspectRatio="none"><path d="M40 70 H960" className="dio-road" />{running && <path d="M40 70 H960" className="flow-water" />}</svg>
      {stations.map((st, i) => (
        <div key={st.key} className="dio-st" style={{ left: `${(i + 0.5) * (100 / stations.length)}%` }}>
          <Art slot={st.art} size={84} iconScale={0.55} className="dio-art" />
          {st.mon && <MonImg id={st.mon as MonsterId} className={`dio-mon ${running ? 'working' : ''}`} />}
          <div className="dio-nm">{st.label}</div>
          {st.value && <div className={`dio-val ${st.ok === false ? 'bad' : st.ok ? 'good' : ''}`}>{st.value}</div>}
        </div>
      ))}
    </div>
  );
}

/** Small 解決前 → 解決後 table used by the stage 2 / 3 results. */
export function CompareMini({ rows }: { rows: [string, string | number, string | number, boolean][] }) {
  return (
    <table className="pr-table" style={{ fontSize: 14, marginTop: 8 }} data-testid="compare">
      <thead><tr><th></th><th>解決前</th><th></th><th>解決後</th></tr></thead>
      <tbody>{rows.map(([l, b, a, good]) => <tr key={l}><th>{l}</th><td>{b}</td><td className="ar">→</td><td className={good ? 'good' : 'bad'}>{a}</td></tr>)}</tbody>
    </table>
  );
}

export function ownedNonBorrowed(): MonsterId[] {
  const s = store.get().save;
  return (Object.keys(s.monsters) as MonsterId[]).filter((id) => !s.monsters[id]?.borrowed);
}

export function Meter({ label, value, max, goal, color, suffix = '' }: { label: string; value: number; max: number; goal?: number; color: string; suffix?: string }) {
  return (
    <div className="meter" style={{ margin: '6px 0' }}>
      <span style={{ width: 120 }}>{label}</span>
      <div className="bar"><div style={{ width: `${Math.min(100, (value / max) * 100)}%`, background: color }} />{goal !== undefined && <div className="goal" style={{ left: `${(goal / max) * 100}%` }} />}</div>
      <span style={{ width: 90, textAlign: 'right' }}>{value}{suffix}</span>
    </div>
  );
}

/** Level / form of every owned monster (used by the stage rules for level and evolution effects). */
export function growthOf(): Growth {
  const s = store.get().save;
  return Object.fromEntries(ownedNonBorrowed().map((id) => { const m = s.monsters[id]; return [id, { level: (m?.level ?? 1) + (GEAR_LEVELS[m?.gear ?? ''] ?? 0), form: m?.form ?? 1 }]; }));
}
/** EXP for the monsters that worked on a cleared project (same as stage 1). */
export function giveWorkExp(ids: string[], amount = 40) {
  store.setSave((sv) => { for (const id of ids) { const m = sv.monsters[id as MonsterId]; if (m) { m.exp += amount; m.level = levelForExp(m.exp); } } });
}
