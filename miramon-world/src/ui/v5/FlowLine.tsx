// v5.1: the food supply line that RUNS. Boxes move station to station; what spoils, waits or is thrown away falls off
// under the station where it happens; the market shelf fills up to what people can eat. All numbers come from s1Simulate.
import { useEffect, useState } from 'react';
import { Icon } from '../components/Icon';
import { sfx } from '../../core/audio';
import { S1_NODE_LABEL, type S1Flow, type S1Node } from '../../core/v5/s1';

const STATIONS: { id: S1Node; icon: string }[] = [
  { id: 'water', icon: 'drop' }, { id: 'farm', icon: 'leaf' }, { id: 'store', icon: 'box' }, { id: 'truck', icon: 'truck' }, { id: 'market', icon: 'shop' },
];
export function stationValues(f: S1Flow) {
  return {
    water: { v: f.water, loss: 0, lossText: '' },
    farm: { v: f.produced, loss: 0, lossText: '' },
    store: { v: f.stored + f.direct, loss: f.lossStore, lossText: '傷んだ' },
    truck: { v: f.delivered, loss: f.lossTruck, lossText: '運べず待つ' },
    market: { v: f.eaten, loss: f.lossMarket, lossText: 'すてた' },
  } as Record<S1Node, { v: number; loss: number; lossText: string }>;
}
const crates = (n: number) => Math.min(12, Math.max(n > 0 ? 1 : 0, Math.round(n / 5)));

/**
 * play: change it to replay the run. editable: tap a station to choose it (predicting the first jam).
 * marks: cards placed on each station (labels), shown as chips under the station.
 */
export function FlowLine({ f, play, goal, title, pick, onPick, marks, still }: {
  f: S1Flow; play: number; goal: number; title: string; pick?: S1Node | null; onPick?: (n: S1Node) => void; marks?: Partial<Record<S1Node, string[]>>; still?: boolean;
}) {
  const [step, setStep] = useState(still ? 6 : 0);
  useEffect(() => {
    if (still) { setStep(6); return; }
    setStep(0);
    let i = 0;
    const t = window.setInterval(() => { i++; setStep(i); if (i <= 5) sfx('tick'); if (i >= 6) window.clearInterval(t); }, 650);
    return () => window.clearInterval(t);
  }, [play, still]);
  const val = stationValues(f);
  const shelf = step >= 6 ? f.eaten : 0;
  return (
    <div className="v51-line" data-testid="s1-line" data-step={step}>
      <div className="v51-line-title">{title}</div>
      <div className="v51-line-row">
        {STATIONS.map((s, i) => {
          const on = step > i;
          const v = val[s.id];
          const jam = step >= 6 && f.bottleneck === s.id;
          return (
            <div key={s.id} className="v51-st-wrap">
              {i > 0 && (
                <div className={`v51-track ${step === i ? 'moving' : ''} ${on ? 'done' : ''}`}>
                  {step === i && Array.from({ length: crates(val[STATIONS[i - 1].id].v) }, (_, k) => <span key={k} className="v51-crate" style={{ animationDelay: `${k * 0.05}s` }} />)}
                </div>
              )}
              <button type="button" className={`v51-st ${on ? 'on' : ''} ${jam ? 'jam' : ''} ${pick === s.id ? 'sel' : ''}`} onClick={() => onPick?.(s.id)} disabled={!onPick} data-testid={`s1-st-${s.id}`}>
                <Icon name={s.icon} size={34} />
                <b>{S1_NODE_LABEL[s.id]}</b>
                <span className="v51-st-v" data-testid={`s1-st-v-${s.id}`}>{on ? v.v : '?'}</span>
                {jam && <span className="v51-jam" data-testid="s1-jam">ここで つまった</span>}
                {pick === s.id && <span className="v51-guess">予想</span>}
              </button>
              <div className="v51-loss" data-testid={`s1-loss-${s.id}`}>
                {on && v.loss > 0 && <>{Array.from({ length: crates(v.loss) }, (_, k) => <span key={k} className="v51-crate bad" />)}<small>{v.lossText} {v.loss}</small></>}
              </div>
              {marks?.[s.id]?.length ? <div className="v51-marks">{marks[s.id]!.map((m) => <span key={m}>{m}</span>)}</div> : null}
            </div>
          );
        })}
        <div className="v51-shelf" data-testid="s1-shelf">
          <b>食卓</b>
          <div className="v51-shelf-bar"><i style={{ height: `${Math.min(100, (shelf / f.demand) * 100)}%` }} /><em style={{ bottom: `${(goal / f.demand) * 100}%` }}>目標 {goal}</em></div>
          <span className="v51-st-v">{step >= 6 ? f.eaten : '?'}</span>
          <small>／必要 {f.demand}</small>
        </div>
      </div>
    </div>
  );
}
