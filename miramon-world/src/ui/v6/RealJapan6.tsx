// v6 final: 「日本の実際」カード（第4〜8地域）。ミラモンが日本の取り組みと企業を紹介し、できないこと（限界）も伝える。
// 実在企業は紹介のみ（投資対象・損失・事故の表現なし）。出典URLと確認状態を必ず表示する。
import { REAL_CHECKED, REAL_JAPAN } from '../../content/v6/realJapan';
import { MonImg } from '../components/common';
import type { MonsterId } from '../../core/types';
import { monLabel } from './kit6';

export function RealJapan6({ id }: { id: string }) {
  const r = REAL_JAPAN[id];
  if (!r) return null;
  const src = [...r.effort.sources, ...r.company.sources];
  return (
    <div className="rj6" data-testid="real-japan">
      <div className="rj6-voices">
        {r.voices.map((v, i) => (
          <div key={i} className="rj6-voice" data-testid={`real-voice-${i}`}><MonImg id={v.monster as MonsterId} /><p><b>{monLabel(v.monster)}</b>{v.line}</p></div>
        ))}
      </div>
      <div className="rj6-cards">
        <div className="rj6-card"><b>日本の取り組み</b><p>{r.effort.text}</p></div>
        <div className="rj6-card" data-testid="real-company"><b>日本の会社：{r.company.name}</b><p>{r.company.text}</p><p className="rj6-limit" data-testid="real-limit">できないこと・注意：{r.company.limit}</p></div>
      </div>
      <div className="rj6-q" data-testid="real-question"><b>考えてみよう</b>{r.question}</div>
      <div className="rj6-src" data-testid="real-src">出典：{src.map((s) => <span key={s.url}>{s.org} <code data-noruby>{s.url}</code></span>)}<small>{REAL_CHECKED}。実在の会社は学ぶための紹介で、ゲームの投資の対象ではありません。</small></div>
    </div>
  );
}
