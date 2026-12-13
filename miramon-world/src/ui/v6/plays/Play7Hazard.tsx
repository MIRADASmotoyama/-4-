// 第7 リカバリータウン「ハザードマップを重ねる」：3つの地区（合わせて10世帯）から避難所までの道をえらぶ。
// 地図に「浸水のおそれ」「土砂くずれのおそれ」を重ねて見ると、安全な道がわかる。危ない道をえらんでも減点なし（理由を見て直す）。
import { useState } from 'react';
import { sfx } from '../../../core/audio';
import { Mira } from '../kit6';
import { CELL, COLS, ROWS, FLOOD, SLIDE, SHELTER, GROUPS, danger } from './data6';

export function Play7Hazard({ onDone, done }: { onDone: (r: Record<string, unknown>) => void; done: boolean }) {
  const [layer, setLayer] = useState(false);
  const [usedLayer, setUsedLayer] = useState(false);
  const [pick, setPick] = useState<Record<string, string>>({});
  const [checked, setChecked] = useState(false);
  const [msg, setMsg] = useState('3つの地区から、高台の避難所までの道をえらぼう。「ハザードマップを重ねる」で、危ない場所を確かめられるよ。');
  const route = (g: string) => GROUPS.find((x) => x.id === g)!.routes.find((r) => r.id === pick[g]);
  const allPicked = GROUPS.every((g) => pick[g.id]);
  const unsafe = GROUPS.filter((g) => { const r = route(g.id); return r && (danger(r.path).flood || danger(r.path).slide); });
  const safeHomes = GROUPS.filter((g) => route(g.id) && !unsafe.includes(g)).reduce((a, g) => a + g.homes, 0);
  const check = () => {
    setChecked(true);
    if (unsafe.length) { sfx('ng'); setMsg(`${unsafe.map((g) => g.label).join('・')}の道は、${unsafe.map((g) => { const d = danger(route(g.id)!.path); return d.flood ? '浸水' : '土砂くずれ'; }).join('・')}のおそれがある場所を通る。ハザードマップを重ねて、別の道をえらぼう。`); }
    else { sfx('fanfare'); setMsg('10世帯すべてが、危ない場所を通らずに避難所へ行ける道が見つかった！'); }
  };
  return (
    <div className="pl7" data-testid="play7">
      <Mira>{msg}</Mira>
      <div className="row" style={{ gap: 12, alignItems: 'flex-start' }}>
        <svg width={COLS * CELL} height={ROWS * CELL} className="pl7-map" data-testid="pl7-map">
          {Array.from({ length: ROWS }, (_, y) => Array.from({ length: COLS }, (_, x) => <rect key={`${x}-${y}`} x={x * CELL} y={y * CELL} width={CELL} height={CELL} className={`pl7-c ${y >= 5 ? 'river' : y === 0 ? 'hill' : ''}`} />))}
          {layer && [...FLOOD].map((k) => { const [x, y] = k.split(',').map(Number); return <rect key={`f${k}`} x={x * CELL} y={y * CELL} width={CELL} height={CELL} className="pl7-flood" />; })}
          {layer && [...SLIDE].map((k) => { const [x, y] = k.split(',').map(Number); return <rect key={`s${k}`} x={x * CELL} y={y * CELL} width={CELL} height={CELL} className="pl7-slide" />; })}
          {GROUPS.map((g) => { const r = route(g.id); return r ? <polyline key={g.id} points={r.path.map(([x, y]) => `${x * CELL + CELL / 2},${y * CELL + CELL / 2}`).join(' ')} className={`pl7-route g-${g.id} ${checked && unsafe.includes(g) ? 'bad' : ''}`} /> : null; })}
          {GROUPS.map((g) => <g key={`h${g.id}`}><rect x={g.at[0] * CELL + 8} y={g.at[1] * CELL + 8} width={CELL - 16} height={CELL - 16} rx="6" className={`pl7-home g-${g.id}`} /><text x={g.at[0] * CELL + CELL / 2} y={g.at[1] * CELL + CELL / 2 + 6} className="pl7-t">{g.homes}</text></g>)}
          <rect x={SHELTER[0] * CELL + 4} y={4} width={CELL - 8} height={CELL - 8} rx="8" className="pl7-shelter" /><text x={SHELTER[0] * CELL + CELL / 2} y={CELL / 2 + 6} className="pl7-t">ひなん</text>
        </svg>
        <div className="pl7-side">
          <button type="button" className={`btn ${layer ? 'blue' : ''}`} onClick={() => { sfx('click'); setLayer(!layer); setUsedLayer(true); }} data-testid="pl7-layer">{layer ? 'ハザードマップを外す' : 'ハザードマップを重ねる'}</button>
          {layer && <div className="pl7-legend"><span className="f">浸水のおそれ</span><span className="s">土砂くずれのおそれ</span></div>}
          {GROUPS.map((g) => (
            <div key={g.id} className="pl7-g">
              <b className={`g-${g.id}`}>{g.label}</b>
              {g.routes.map((r) => <button type="button" key={r.id} className={`q5-pick ${pick[g.id] === r.id ? 'sel' : ''}`} onClick={() => { sfx('click'); setPick({ ...pick, [g.id]: r.id }); setChecked(false); }} data-testid={`pl7-route-${r.id}`}>{r.label}</button>)}
            </div>
          ))}
          <button type="button" className="btn gold" disabled={!allPicked} onClick={check} data-testid="pl7-check">この道で避難できるか確かめる</button>
          {checked && <div data-testid="pl7-safe">安全に避難できる世帯：{safeHomes} / 10世帯</div>}
        </div>
      </div>
      {checked && !unsafe.length && (
        <div className="pl4-learn">
          <b>わかったこと</b>：近道が安全とはかぎらない。ハザードマップを重ねると、浸水や土砂くずれのおそれがある場所がわかる。災害が起きる前に、家族で避難の道を確かめておくことが大切。
          <button type="button" className="btn gold" onClick={() => onDone({ usedLayer, picks: pick })} data-testid="play-done">{done ? 'つぎへ' : '避難の道の仕事をおえる'}</button>
        </div>
      )}
    </div>
  );
}
