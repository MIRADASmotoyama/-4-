// v7: shared pieces of the training games — prediction (never graded), result with the monster's voice,
// reflection (one tap or own words) and the bond / EXP payout. Rewards go through core/v7/bond (once per event id).
import { useState, type ReactNode } from 'react';
import { Btn, MonImg } from '../components/common';
import { store } from '../../core/store';
import { recordReflection, type Payout } from '../../core/v7/bond';
import type { MonsterId } from '../../core/types';

export type Pred = 'ok' | 'near' | 'unknown';
export const PRED_LABEL: Record<Pred, string> = { ok: 'うまくいきそう', near: '少し足りないかも', unknown: 'わからない、ためしてみる' };

export function Predict({ value, onChange }: { value: Pred | null; onChange: (p: Pred) => void }) {
  return (
    <div className="r7-pred" data-testid="r7-pred">
      <b>ためす前に予想しよう：</b>
      {(Object.keys(PRED_LABEL) as Pred[]).map((p) => (
        <button key={p} type="button" className={`b7-chip ${value === p ? 'on' : ''}`} aria-pressed={value === p} data-testid={`r7-pred-${p}`} onClick={() => onChange(p)}>{PRED_LABEL[p]}</button>
      ))}
    </div>
  );
}

export function PayoutView({ p }: { p: Payout | null }) {
  if (!p || (!p.bond && !p.exp)) return <div className="r7-pay none" data-testid="r7-pay">（ごほうびはもう受け取ったよ。何回でも練習できるよ）</div>;
  return (
    <div className="r7-pay" data-testid="r7-pay">
      {p.bond > 0 && <span className="heart" data-testid="r7-pay-bond">親密度 +{p.bond}</span>}
      {p.exp > 0 && <span className="exp" data-testid="r7-pay-exp">経験値 +{p.exp}</span>}
      {p.ups.map((u, i) => <span key={i} className="up">{u}</span>)}
    </div>
  );
}

const REFLECT = ['条件をもう一度読む', '数字をくらべて考える', 'ほかの組み合わせもためす', 'いちばん足りない所から直す', '理由を言葉にしてみる'];

export function Reflect({ mon, caseId, onDone }: { mon: MonsterId; caseId: string; onDone: (p: Payout) => void }) {
  const [txt, setTxt] = useState('');
  const [done, setDone] = useState(false);
  const save = (note: string) => {
    let pay: Payout = { bond: 0, exp: 0, ups: [], events: [] };
    store.setSave((sv) => { pay = recordReflection(sv, mon, caseId, note); });
    setDone(true);
    onDone(pay);
  };
  if (done) return <div className="r7-reflect done" data-testid="r7-reflect-done">ふりかえりを記録したよ。</div>;
  return (
    <div className="r7-reflect" data-testid="r7-reflect">
      <b>ふりかえり：つぎはどうする？</b>
      <div className="row" style={{ flexWrap: 'wrap', gap: 6 }}>
        {REFLECT.map((r, i) => <button key={r} type="button" className="b7-chip" data-testid={`r7-reflect-${i}`} onClick={() => save(r)}>{r}</button>)}
      </div>
      <div className="row" style={{ gap: 6, marginTop: 6 }}>
        <input className="r7-input" value={txt} maxLength={120} placeholder="自分の言葉で書いてもいいよ" onChange={(e) => setTxt(e.target.value)} data-testid="r7-reflect-text" />
        <Btn size="small" disabled={txt.trim().length < 2} onClick={() => save(txt)} testId="r7-reflect-save">記録する</Btn>
      </div>
    </div>
  );
}

/** the monster says how it went; success → the world moves (CSS), failure → a concrete hint, never a penalty */
export function ResultHead({ mon, ok, pred, text, children }: { mon: MonsterId; ok: boolean; pred: Pred | null; text: string; children?: ReactNode }) {
  const hit = pred === 'unknown' || pred === null ? null : (pred === 'ok') === ok;
  return (
    <div className={`r7-head ${ok ? 'ok' : 'ng'}`} data-testid={ok ? 'r7-success' : 'r7-retry'}>
      <div className={`r7-mon ${ok ? 'joy' : ''}`}><MonImg id={mon} /></div>
      <div style={{ flex: 1 }}>
        <div className="r7-title">{ok ? 'やったね！ 作戦成功！' : 'おしい！ もう少しで届きそう'}</div>
        <div className="r7-text">{text}</div>
        {pred && <div className="r7-predres" data-testid="r7-predres">予想：{PRED_LABEL[pred]}{hit === null ? '' : hit ? ' → 予想どおり！' : ' → 予想とちがったね。どこがちがったか見てみよう'}</div>}
        {children}
      </div>
    </div>
  );
}
