// 第6 ライフアイランド「予約カードの仕分け」：10件の予約カードには、お医者さんが決めた受け方（オンラインでよい／対面が必要）が書いてある。
// 子どもは診断しない。カードの指定どおりに「オンラインの枠」か「本土へ行く船の便」に入れ、必要な支援（冷やす薬・通信の手伝い）も確かめる。
import { useState } from 'react';
import { sfx } from '../../../core/audio';
import { Mira } from '../kit6';
import { CARDS, LANES, type Lane } from './data6';

export function Play6Clinic({ onDone, done }: { onDone: (r: Record<string, unknown>) => void; done: boolean }) {
  const [where, setWhere] = useState<Record<string, Lane>>({});
  const [sel, setSel] = useState<string | null>(null);
  const [msg, setMsg] = useState('予約カードには、お医者さんが決めた受け方が書いてある。わたしたちは診断しない。カードのとおりに、枠に入れよう。');
  const [tries, setTries] = useState(0);
  const put = (lane: Lane) => {
    const c = CARDS.find((x) => x.id === sel);
    if (!c) { setMsg('まずカードを1まいえらぼう'); return; }
    const L = LANES.find((x) => x.id === lane)!;
    if (c.method !== lane) { sfx('ng'); setTries(tries + 1); setMsg(`${c.who}のカードには「${c.method === 'boat' ? '対面が必要' : 'オンラインでよい'}」と書いてある。受け方を決めるのはお医者さん。わたしたちはそのとおりに届けるしくみを考えよう。`); return; }
    if (Object.values(where).filter((x) => x === lane).length >= L.max) { sfx('ng'); setMsg('この枠はいっぱい。'); return; }
    sfx('ok');
    setWhere({ ...where, [c.id]: lane });
    setSel(null);
    setMsg(c.need ? `${c.who}は「${c.need}」が必要。パズルで、この支援もそろえよう。` : `${c.who}の予約を入れた。`);
  };
  const left = CARDS.filter((c) => !where[c.id]);
  const needs = [...new Set(CARDS.map((c) => c.need).filter(Boolean))] as string[];
  return (
    <div className="pl6" data-testid="play6">
      <Mira>{msg}</Mira>
      <div className="pl6-cards">
        {left.map((c) => (
          <button type="button" key={c.id} className={`pl6-card ${sel === c.id ? 'sel' : ''}`} onClick={() => { sfx('click'); setSel(c.id); }} data-testid={`pl6-card-${c.id}`}>
            <b>{c.who}</b><span className={`pl6-m m-${c.method}`}>医師の指定：{c.method === 'boat' ? '対面が必要' : 'オンラインでよい'}</span>{c.need && <small>必要な支援：{c.need}</small>}
          </button>
        ))}
        {!left.length && <div className="pl6-clear" data-testid="pl6-clear">10件の予約が、指定どおりの受け方に入った！</div>}
      </div>
      <div className="pl6-lanes">
        {LANES.map((L) => (
          <button type="button" key={L.id} className={`pl6-lane l-${L.id}`} onClick={() => put(L.id)} data-testid={`pl6-lane-${L.id}`}>
            <b>{L.label}</b><span>{Object.values(where).filter((x) => x === L.id).length} / {L.max}件</span>
            <div>{CARDS.filter((c) => where[c.id] === L.id).map((c) => <i key={c.id}>{c.who.slice(0, 2)}</i>)}</div>
          </button>
        ))}
      </div>
      {!left.length && (
        <div className="pl4-learn">
          <b>わかったこと</b>：受け方はお医者さんが決める。でも、通信が切れたり（オンライン）、船に間に合わなかったり（対面）、薬を冷やせなかったりすると届かない。必要な支援：{needs.join('・')}。
          <button type="button" className="btn gold" onClick={() => onDone({ wrongTries: tries })} data-testid="play-done">{done ? 'つぎへ' : '予約の仕事をおえる'}</button>
        </div>
      )}
    </div>
  );
}
