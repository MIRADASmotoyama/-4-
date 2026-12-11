// v6 shared UI bits: Dr. Mira's navigation bubble, the region step bar, Miramon names, a temporary scene (no region art yet).
import type { ReactNode } from 'react';
import { MONSTER_MAP } from '../../content/monsters';
import type { MonsterId } from '../../core/types';
import { MonImg } from '../components/common';

export const monLabel = (id: string) => (MONSTER_MAP as Record<string, { name: string }>)[id]?.name ?? id;

/** ミラ博士のナビ（いつも画面の同じ場所。次にやることを1つだけ言う）. */
export function Mira({ children, who = 'mira', testId = 'mira6' }: { children: ReactNode; who?: 'mira' | string; testId?: string }) {
  return (
    <div className="m6-mira" data-testid={testId}>
      {who === 'mira' ? <img src="assets/chars/dr_mira.webp" alt="ミラ博士" /> : <MonImg id={who as MonsterId} />}
      <div className="m6-bubble">{children}</div>
    </div>
  );
}

export const STEP_LABEL: Record<string, string> = {
  arrive: '到着', encounter: 'ボスと出会う', field: '現地調査', board: '推理ボード', recruit: 'なかま', play: '地域の仕事',
  puzzle: '解決パズル', battle: 'ボス戦', recovery: '復興', story: 'ミラモンの話', invest: '応援する事業', done: 'クリア',
};

export function StepBar6({ steps, cur, reached, onGo }: { steps: string[]; cur: string; reached: number; onGo: (s: string) => void }) {
  return (
    <div className="m6-steps" data-testid="m6-steps">
      {steps.map((s, i) => (
        <button type="button" key={s} disabled={i > reached} className={`${s === cur ? 'cur' : ''} ${i < reached ? 'done' : ''}`} onClick={() => onGo(s)} data-testid={`m6-step-${s}`}>
          <i>{i + 1}</i>{STEP_LABEL[s]}
        </button>
      ))}
    </div>
  );
}

/** Temporary region scene: sky + ground colours from the content; clearly labelled until official art exists. */
export function Scene6({ sky, ground, children, testId }: { sky: string; ground: string; children?: ReactNode; testId?: string }) {
  return (
    <div className="m6-scene" style={{ background: sky }} data-testid={testId}>
      <div className="m6-ground" style={{ background: ground }} />
      <span className="m6-wip">背景イラスト準備中（仮の色）</span>
      {children}
    </div>
  );
}

export const fmtVal = (v: number | number[], unit: string) => (Array.isArray(v) ? `+${v[0]}${unit}（電力 −${v[1]}${unit}）` : `+${v}${unit}`);
