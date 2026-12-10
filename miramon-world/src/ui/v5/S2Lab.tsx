// v5.1 第2地域：水の実験室。3つの水を検査台にのせて検査（検査済みの印が付く）→ 浄水の順番を並べて、
// ビーカーの中で1手ずつ実際に起きることを見る（どろがしずむ／フィルターがつまる／消毒がききにくい）。
import { useEffect, useState } from 'react';
import { Btn } from '../components/common';
import { Art } from '../components/Art';
import { sfx } from '../../core/audio';
import { S2_SAMPLES, S2_STEPS, purifyOrder } from '../../core/v5/s2';
import { Hint5, Msg, OrderList } from './common5';

interface Beaker { mud: boolean; fine: boolean; germs: boolean; clog: boolean; note: string }
/** What happens in the beaker after each step (same rule as purifyOrder, shown one step at a time). */
export function beakerSteps(order: string[]): Beaker[] {
  let b: Beaker = { mud: true, fine: true, germs: true, clog: false, note: '川の水：どろ・こまかいごみ・目に見えない菌' };
  const out: Beaker[] = [b];
  for (const s of order) {
    if (b.clog) break;
    if (s === 'settle') b = { ...b, mud: false, note: 'しずめる：大きなどろが底にしずんだ' };
    else if (s === 'filter') b = b.mud ? { ...b, clog: true, note: 'こす：どろでフィルターがつまった！' } : { ...b, fine: false, note: 'こす：こまかいごみが取れて、すきとおった' };
    else if (s === 'disinfect') b = b.mud || b.fine ? { ...b, note: '消毒：にごりがじゃまして、ききにくい' } : { ...b, germs: false, note: '消毒：菌がへった' };
    out.push(b);
  }
  return out;
}

export function S2Lab({ found, tried, onFound, onTry, onNext }: { found: string[]; tried: string[]; onFound: (ids: string[]) => void; onTry: (o: string) => void; onNext: () => void }) {
  const [bench, setBench] = useState<string | null>(null);
  const [testing, setTesting] = useState(false);
  const [order, setOrder] = useState<string[]>(['filter', 'settle', 'disinfect']);
  const [pred, setPred] = useState<number | null>(null);
  const [step, setStep] = useState(-1);
  const [res, setRes] = useState<ReturnType<typeof purifyOrder> | null>(null);
  const tested = S2_SAMPLES.filter((s) => found.includes(`x_${s.id}`));
  const frames = beakerSteps(order);
  const test = (id: string) => {
    sfx('click'); setBench(id); setTesting(true);
    window.setTimeout(() => { setTesting(false); sfx('clue'); onFound([`x_${id}`]); }, 900);
  };
  useEffect(() => {
    if (step < 0 || step >= frames.length - 1) return;
    const t = window.setTimeout(() => { setStep((s) => s + 1); sfx('tick'); }, 750);
    return () => window.clearTimeout(t);
  }, [step, frames.length]);
  useEffect(() => {
    if (step >= 0 && step === frames.length - 1 && !res) {
      const r = purifyOrder(order);
      setRes(r); onTry(order.join('>'));
      if (r.quality === 3) onFound(['x_order']);
      sfx(r.quality === 3 ? 'ok' : 'ng');
    }
  }, [step]); // eslint-disable-line react-hooks/exhaustive-deps
  const cur = step >= 0 ? frames[Math.min(step, frames.length - 1)] : frames[0];
  const sample = S2_SAMPLES.find((s) => s.id === bench);
  return (
    <>
      <div className="v51-lab">
        <div className="v51-scene v51-lab-scene" data-testid="s2-lab">
          <Art slot="v5.s2.lab" fit="cover" />
          {S2_SAMPLES.map((s, i) => {
            const done = found.includes(`x_${s.id}`);
            return (
              <button type="button" key={s.id} className={`v51-bottle ${s.id} ${done ? 'done' : ''} ${bench === s.id ? 'on' : ''}`} style={{ left: `${18 + i * 16}%` }} disabled={testing} onClick={() => test(s.id)} data-testid={`s2-sample-${s.id}`}>
                <i /><b>{s.label}</b>{done && <span className="v51-stamp">検査ずみ</span>}
              </button>
            );
          })}
          {sample && (
            <div className="v51-bubble" data-testid="s2-bench">
              {testing ? <b>検査台で調べている……</b> : <><span className="q5-tag">検査</span><b>{sample.label}</b>（見た目：{sample.look}・量：{sample.amount}）　{sample.test}</>}
            </div>
          )}
        </div>
        <div className="v51-note-side">
          <h3>検査の記録</h3>
          {S2_SAMPLES.map((s) => <div key={s.id} className={`v51-card ${found.includes(`x_${s.id}`) ? 'rec' : ''}`} data-testid={`s2-test-${s.id}`}>{s.label}<small>{found.includes(`x_${s.id}`) ? (s.quality === 3 ? '飲み水の基準に合う（量は少ない）' : s.quality === 2 ? '飲み水の基準に合わない。畑・工場なら使える' : 'このままでは使えない') : 'まだ調べていない'}</small></div>)}
        </div>
      </div>
      {tested.length === 3 && (
        <div className="q5-card" data-testid="s2-purify">
          <h3>川の水を飲める水にする：順番を決めて、ビーカーで動かしてみよう</h3>
          <div className="row" style={{ gap: 12, alignItems: 'flex-start' }}>
            <div style={{ flex: 1 }}>
              <OrderList items={S2_STEPS.map((x) => ({ id: x.id, label: `${x.label}：${x.why}` }))} order={order} onChange={(o) => { setOrder(o); setRes(null); setStep(-1); }} testId="s2-ord" />
              <div style={{ fontWeight: 900, marginTop: 8 }}>動かす前に予想：この順番だと水は？</div>
              <div className="row" style={{ gap: 6, flexWrap: 'wrap' }}>{[{ v: 3, l: '飲める水になる' }, { v: 2, l: '畑なら使える' }, { v: 1, l: 'にごったまま' }].map((o) => <button type="button" key={o.v} className={`q5-pick ${pred === o.v ? 'sel' : ''}`} onClick={() => setPred(o.v)} data-testid={`s2-exp-pred-${o.v}`}>{o.l}</button>)}</div>
            </div>
            <div className="v51-beaker-wrap">
              <div className={`v51-beaker ${cur.mud ? 'mud' : ''} ${cur.fine ? 'fine' : ''} ${cur.germs ? 'germs' : ''} ${cur.clog ? 'clog' : ''}`} data-testid="s2-beaker"><i /><em /></div>
              <div className="v51-beaker-note" data-testid="s2-beaker-note">{cur.note}</div>
              <Btn variant="blue" disabled={pred === null || (step >= 0 && !res)} onClick={() => { setRes(null); setStep(0); sfx('click'); }} testId="s2-exp-run">ビーカーで動かす</Btn>
            </div>
          </div>
          {res && <Msg kind={res.quality === 3 ? 'ok' : 'ng'} testId="s2-exp-res">{res.text}（予想は{pred === res.quality ? '当たった' : 'はずれた'}）</Msg>}
          <div className="q5-muted">ためした順番：{tried.length ? tried.map((t) => t.split('>').map((x) => S2_STEPS.find((s) => s.id === x)?.label.split('（')[0]).join('→')).join('／') : 'まだない'}</div>
        </div>
      )}
      <Hint5 id="s2.exp" />
      <div className="row" style={{ justifyContent: 'flex-end' }}><Btn variant="gold" disabled={!found.includes('x_order')} onClick={onNext} testId="q5-next">水の道を設計しに行く</Btn></div>
    </>
  );
}
