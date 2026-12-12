// v6 shared UI bits: Dr. Mira's navigation bubble, the region step bar, Miramon names, a temporary scene (no region art yet).
import { bgFor, hasOfficialArt } from '../components/Art';
import { useState, type ReactNode } from 'react';
import { MONSTER_MAP } from '../../content/monsters';
import type { MonsterId } from '../../core/types';
import { MonImg, useGame } from '../components/common';
import { store } from '../../core/store';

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
/** Region scene: the official background (art slot v6.bg.<stage>) once delivered, else the labelled placeholder colours. */
export function Scene6({ sky, ground, children, testId, art }: { sky: string; ground: string; children?: ReactNode; testId?: string; art?: string }) {
  const official = !!art && hasOfficialArt(art);
  return (
    <div className="m6-scene" style={{ background: official ? bgFor(art!, sky, 0) : sky }} data-testid={testId} data-art={art} data-art-state={official ? 'official' : 'fallback'}>
      {!official && <div className="m6-ground" style={{ background: ground }} />}
      {!official && <span className="m6-wip">背景イラスト準備中（仮の色）</span>}
      {children}
    </div>
  );
}

/** effect of a plan card / helper: s3 = electricity per time of day (朝・昼・夕方・夜), s8 = [gain, electricity it uses] */
export function fmtVal(v: number | number[], unit: string): string {
  if (!Array.isArray(v)) return `+${v}${unit}`;
  if (v.length === 4) return ['朝', '昼', '夕方', '夜'].map((t, i) => `${t}+${v[i]}`).join(' ');
  return `+${v[0]}${unit}${v[1] ? `（電気を${v[1]}使う）` : ''}`;
}

/**
 * ミラ博士のナビ（v6 final）：はじめての画面で「目的 → 操作 → 見るところ」を3つまでの吹き出しで。
 * 「わかった」で たたむ（セーブに記録）。たたんだ後も「?」で いつでも開ける。
 */
export function MiraNav({ id, steps, testId = 'mira-nav' }: { id: string; steps: string[]; testId?: string }) {
  const g = useGame();
  const seen = !!g.save.flags[`nav:${id}`];
  const [open, setOpen] = useState(!seen);
  if (!open) return <button type="button" className="mnav-open" onClick={() => setOpen(true)} data-testid={`${testId}-open`} aria-label="ミラ博士の説明をもう一度見る"><img src="assets/chars/dr_mira.webp" alt="" />？ 説明</button>;
  return (
    <div className="mnav" data-testid={testId} data-nav={id}>
      <img src="assets/chars/dr_mira.webp" alt="ミラ博士" />
      <ol>{steps.slice(0, 3).map((s, i) => <li key={i} className="m6-bubble" data-testid={`${testId}-${i}`}>{s}</li>)}</ol>
      <button type="button" className="btn" onClick={() => { setOpen(false); store.setSave((s) => { s.flags[`nav:${id}`] = true; }); }} data-testid={`${testId}-ok`}>わかった</button>
    </div>
  );
}
