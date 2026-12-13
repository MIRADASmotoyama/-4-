// 第4 トレードポート「港の仕分け」：浜と川で集めたごみを、1つずつ「資源にもどす／燃えるごみ／危ない物はスタッフにわたす」に分ける。
// 危ない物（電池・ライター・注射針のような物）は自分でさわらず、必ず大人のスタッフにわたす。まちがえても減点なし（理由を見て、もう一度）。
import { useState } from 'react';
import { sfx } from '../../../core/audio';
import { Mira } from '../kit6';
import { BINS, ITEMS, type Bin } from './data6';

export function Play4Harbor({ onDone, done }: { onDone: (r: Record<string, unknown>) => void; done: boolean }) {
  const [queue, setQueue] = useState(ITEMS.map((x) => x.id));
  const [first, setFirst] = useState<Record<string, boolean>>({});
  const [msg, setMsg] = useState('ベルトコンベアにごみが流れてくる。1つずつ、どこに分けるかえらぼう。');
  const [touched, setTouched] = useState(0);
  const cur = ITEMS.find((x) => x.id === queue[0]);
  const sorted = ITEMS.length - queue.length;
  const pick = (b: Bin) => {
    if (!cur) return;
    const ok = cur.bin === b;
    if (first[cur.id] === undefined) setFirst({ ...first, [cur.id]: ok });
    if (ok) { sfx('ok'); setMsg(`正解！ ${cur.why}`); setQueue(queue.slice(1)); }
    else {
      sfx('ng');
      if (cur.bin === 'staff') setTouched(touched + 1);
      setMsg(`${cur.bin === 'staff' ? 'まって！ ' : ''}${cur.why}（あとでもう一度出てくるよ）`);
      setQueue([...queue.slice(1), cur.id]);
    }
  };
  const right = Object.values(first).filter(Boolean).length;
  return (
    <div className="pl4" data-testid="play4">
      <Mira>{msg}</Mira>
      <div className="pl4-belt">
        <div className="pl4-count">分けた数 {sorted} / {ITEMS.length}</div>
        {cur ? (
          <div className="pl4-item" data-testid={`pl4-item-${cur.id}`}><span className="pl4-ic">{cur.icon}</span><b>{cur.label}</b></div>
        ) : (
          <div className="pl4-item done" data-testid="pl4-clear">ぜんぶ分けられた！ 1回目で正解：{right} / {ITEMS.length}</div>
        )}
        <div className="pl4-next">{queue.slice(1, 4).map((id) => <span key={id}>{ITEMS.find((x) => x.id === id)!.icon}</span>)}</div>
      </div>
      <div className="pl4-bins">
        {BINS.map((b) => (
          <button type="button" key={b.id} className={`pl4-bin b-${b.id}`} disabled={!cur} onClick={() => pick(b.id)} data-testid={`pl4-bin-${b.id}`}>
            <b>{b.label}</b><small>{b.sub}</small>
          </button>
        ))}
      </div>
      {!cur && (
        <div className="pl4-learn">
          <b>わかったこと</b>：集めたごみを分けると、資源にもどせる物が多い。でも、海に流れこむ前に止めないと、ごみは毎日もどってくる。危ない物は、自分でさわらずに大人にわたす。
          <button type="button" className="btn gold" onClick={() => onDone({ right, total: ITEMS.length, staffMistakes: touched })} data-testid="play-done">{done ? 'つぎへ' : '港の仕事をおえる'}</button>
        </div>
      )}
    </div>
  );
}
