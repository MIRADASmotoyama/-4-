// 第8 ミラセントラル「つながりジオラマ」：町の模型で、しくみを1つずつ動かしてみる。食料・水・電力（10点満点）のメーターが
// どう変わるかを見て、「冷蔵や浄水を増やすと電力を使う」つながりを自分で見つける。正解を当てるゲームではなく、試して気づく体験。
import { useState } from 'react';
import { sfx } from '../../../core/audio';
import { Mira } from '../kit6';

type K = 'food' | 'water' | 'power';
const BASE: Record<K, number> = { food: 6, water: 6, power: 7 };
const LABEL: Record<K, string> = { food: '食料', water: '水', power: '電力' };
const TOGGLES: { id: string; label: string; place: string; eff: Partial<Record<K, number>> }[] = [
  { id: 'fridge', label: '冷蔵倉庫を動かす', place: '中央市場', eff: { food: 2, power: -2 } },
  { id: 'purify', label: '浄水の機械を動かす', place: '浄水場', eff: { water: 2, power: -2 } },
  { id: 'solar', label: '屋根に太陽光パネル', place: '発電所', eff: { power: 2 } },
  { id: 'leak', label: '水もれを直す', place: '浄水場', eff: { water: 1 } },
  { id: 'loss', label: '食品ロスをへらす', place: '中央市場', eff: { food: 1 } },
];
const Q = { q: '冷蔵倉庫や浄水の機械を動かすと、ほかに何が変わった？', options: ['電力が下がった', '何も変わらなかった', '水が下がった'], answer: 0 };

export function Play8Diorama({ onDone, done }: { onDone: (r: Record<string, unknown>) => void; done: boolean }) {
  const [on, setOn] = useState<string[]>([]);
  const [tried, setTried] = useState<string[]>([]);
  const [ans, setAns] = useState<number | null>(null);
  const val = (k: K) => Math.max(0, Math.min(10, BASE[k] + on.reduce((a, id) => a + (TOGGLES.find((t) => t.id === id)!.eff[k] ?? 0), 0)));
  const toggle = (id: string) => { sfx('click'); setOn(on.includes(id) ? on.filter((x) => x !== id) : [...on, id]); if (!tried.includes(id)) setTried([...tried, id]); };
  const sawLink = tried.includes('fridge') || tried.includes('purify');
  const enough = tried.length >= 3 && sawLink;
  return (
    <div className="pl8" data-testid="play8">
      <Mira>{ans === Q.answer ? 'そのとおり！ 1つを増やすと、別の所に影響が出る。だから全体のつりあいを考えるのじゃ。' : 'ジオラマのしくみを動かして、メーターがどう変わるか見てみよう。3つ以上ためしてみよう。'}</Mira>
      <div className="pl8-meters" data-testid="pl8-meters">
        {(Object.keys(BASE) as K[]).map((k) => (
          <div key={k} className={`pl8-m m-${k}`} data-testid={`pl8-m-${k}`}>
            <b>{LABEL[k]}</b>
            <div className="pl8-bar">{Array.from({ length: 10 }, (_, i) => <i key={i} className={i < val(k) ? 'on' : ''} />)}<em style={{ left: '80%' }}>目標8</em></div>
            <span>{val(k)}点 / 10点</span>
          </div>
        ))}
      </div>
      <div className="pl8-town">
        {TOGGLES.map((t) => (
          <button type="button" key={t.id} className={`pl8-t ${on.includes(t.id) ? 'on' : ''}`} onClick={() => toggle(t.id)} data-testid={`pl8-t-${t.id}`}>
            <small>{t.place}</small><b>{t.label}</b><span>{on.includes(t.id) ? '動いている' : '止まっている'}</span>
          </button>
        ))}
      </div>
      {enough && (
        <div className="pl8-q" data-testid="pl8-q"><b>{Q.q}</b>
          {Q.options.map((o, i) => <button type="button" key={o} className={`q5-pick ${ans === i ? 'sel' : ''}`} onClick={() => { setAns(i); sfx(i === Q.answer ? 'ok' : 'ng'); }} data-testid={`pl8-a-${i}`}>{o}</button>)}
          {ans !== null && ans !== Q.answer && <span>もう一度、冷蔵倉庫を動かして、電力のメーターを見てみよう。</span>}
        </div>
      )}
      {ans === Q.answer && (
        <div className="pl4-learn">
          <b>わかったこと</b>：食料・水・電力はつながっている。食料や水を増やすしくみは電気を使う。解決パズルでは、3つとも8点以上になる組み合わせをさがそう。
          <button type="button" className="btn gold" onClick={() => onDone({ tried })} data-testid="play-done">{done ? 'つぎへ' : 'ジオラマの調査をおえる'}</button>
        </div>
      )}
    </div>
  );
}
