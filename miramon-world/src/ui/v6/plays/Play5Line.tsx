// 第5 テックシティ・クラフトシティ「検品ライン」：箱が1つずつ流れてくる。外箱・中身・ラベルの3か所を点検してから
// 「出荷する」か「直す台へ」をえらぶ。点検をとばして出荷はできない（とばすとどうなるかを見せる）。
import { useState } from 'react';
import { sfx } from '../../../core/audio';
import { Mira } from '../kit6';
import { PARTS, BOXES, type Part } from './data6';

export function Play5Line({ onDone, done }: { onDone: (r: Record<string, unknown>) => void; done: boolean }) {
  const [i, setI] = useState(0);
  const [seen, setSeen] = useState<Part[]>([]);
  const [msg, setMsg] = useState('箱を流すよ。3か所を点検してから、出荷するか直すかを決めよう。');
  const [res, setRes] = useState({ shipped: 0, fixed: 0, wrong: 0, skipTried: 0 });
  const b = BOXES[i];
  const allSeen = PARTS.every((p) => seen.includes(p.id));
  const look = (p: Part) => { sfx('click'); if (!seen.includes(p)) setSeen([...seen, p]); };
  const decide = (ship: boolean) => {
    if (!b) return;
    if (!allSeen) { sfx('ng'); setRes({ ...res, skipTried: res.skipTried + 1 }); setMsg('点検をとばすと、こわれた箱やあて先のない箱がお店に届いてしまう。3か所ぜんぶ見てから決めよう。'); return; }
    const ok = ship === !b.bad;
    if (!ok) { sfx('ng'); setRes({ ...res, wrong: res.wrong + 1 }); setMsg(ship ? `この箱は「${b.note[b.bad!]}」。出荷すると、お店の人がこまるよ。` : 'この箱は問題がないみたい。もう一度見てみよう。'); return; }
    sfx('ok');
    setRes({ ...res, shipped: res.shipped + (ship ? 1 : 0), fixed: res.fixed + (ship ? 0 : 1) });
    setMsg(ship ? `${b.to}へ出荷！` : '直す台へ。直したら、もう一度点検して出荷する。');
    setI(i + 1);
    setSeen([]);
  };
  return (
    <div className="pl5" data-testid="play5">
      <Mira>{msg}</Mira>
      <div className="pl5-line">
        <div className="pl5-belt">{BOXES.map((x, k) => <span key={x.id} className={`pl5-b ${k < i ? 'gone' : k === i ? 'cur' : ''}`}>{x.id}</span>)}</div>
        {b ? (
          <div className="pl5-box" data-testid={`pl5-box-${b.id}`}>
            <b>箱 {b.id}（{b.to}）</b>
            <div className="pl5-parts">
              {PARTS.map((p) => (
                <button type="button" key={p.id} className={`pl5-part ${seen.includes(p.id) ? (b.bad === p.id ? 'bad' : 'ok') : ''}`} onClick={() => look(p.id)} data-testid={`pl5-look-${p.id}`}>
                  <b>{p.label}を点検</b><small>{seen.includes(p.id) ? b.note[p.id] : '？'}</small>
                </button>
              ))}
            </div>
            <div className="pl5-act">
              <button type="button" className="btn gold" onClick={() => decide(true)} data-testid="pl5-ship">出荷する</button>
              <button type="button" className="btn" onClick={() => decide(false)} data-testid="pl5-fix">直す台へ</button>
            </div>
          </div>
        ) : <div className="pl5-box" data-testid="pl5-clear">8箱すべて点検できた！ 出荷 {res.shipped}箱・直す台 {res.fixed}箱</div>}
      </div>
      {!b && (
        <div className="pl4-learn">
          <b>わかったこと</b>：検品は時間がかかるけど、とばすと こわれた箱が届いて信用がなくなる。速くするには、検品をとばすのではなく、点検を手伝うしくみ（カメラやセンサー）や、ラインの流れを整えることが大切。
          <button type="button" className="btn gold" onClick={() => onDone(res)} data-testid="play-done">{done ? 'つぎへ' : '検品の仕事をおえる'}</button>
        </div>
      )}
    </div>
  );
}
