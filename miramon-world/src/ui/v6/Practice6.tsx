// v6 練習口座：ミラ博士との初めての投資体験（必須・第1ステージのあと）と、いつでも使える練習口座の画面。
// 練習用 3,000ミラ（ぼうけんのおさいふには移せない）。お金が足りなくなったら無料で3,000ミラにもどせる（投資の経験は残る）。
import { useState } from 'react';
import { CloseBtn, MonImg, useGame } from '../components/common';
import { closeOverlay, saveNow } from '../../core/engine';
import { store } from '../../core/store';
import { sfx } from '../../core/audio';
import { DOMAINS, DOMAIN_MAP, PRACTICE_NOTICE, canReset, completeFirst, firstInvestDone, lotValue, practiceBuy, practiceNextDay, practiceReset, practiceSell, practiceValue } from '../../core/v6/finance6';
import { v6r } from '../../core/v6/state';
import { syncOpen6 } from '../../core/v6/open6';
import type { MonsterId } from '../../core/types';
import { Mira } from './kit6';

const FIRST_DOMAINS = ['farm', 'cold', 'food', 'water', 'electric', 'seedlab'];
const REFLECT = ['ニュースで値段が変わることがわかった', '応援する理由を先に考えるのが大事', '減ることもあるので、分けて考えたい', '事業の「夢」を知ると応援したくなる'];

/** The required first experience. `onDone` is called after the reflection is saved (once). */
export function FirstInvest6({ onDone }: { onDone: () => void }) {
  const g = useGame();
  const p = v6r(g.save).practice;
  const [pick, setPick] = useState('');
  const [reflect, setReflect] = useState('');
  const bought = p.lots.length > 0 || !!p.first;
  const first = p.first;
  if (first) {
    const D = DOMAIN_MAP[first.domain];
    return (
      <div className="pi6" data-testid="first6-done">
        <Mira>ニュースのあと、{D.name}は {first.before.toLocaleString()}ミラ → <b>{first.after.toLocaleString()}ミラ</b> になった。増えることも、減ることもある。それでも、どの事業の何を応援したいかを考えるのが投資の第一歩じゃ。</Mira>
        <div className="g6-news">{first.news}</div>
        <div>きみのふり返り：{first.reflection}</div>
        <button type="button" className="btn gold" onClick={onDone} data-testid="first6-next">つぎへ</button>
      </div>
    );
  }
  return (
    <div className="pi6" data-testid="first6">
      <Mira>ここからは「練習口座」で、ミラ博士といっしょに初めての投資を体験しよう。練習用の 3,000ミラ を使う。ぼうけんのおさいふのお金は減らないぞ。</Mira>
      <div className="s6-note">{PRACTICE_NOTICE}</div>
      {!bought ? (
        <>
          <b>① どの事業を応援する？（1,000ミラ）　夢と、何が良いかを読んでえらぼう</b>
          <div className="s6-doms">{FIRST_DOMAINS.map((d) => { const D = DOMAIN_MAP[d]; return <button type="button" key={d} className={`s6-dom ${pick === d ? 'sel' : ''}`} onClick={() => setPick(d)} data-testid={`first6-dom-${d}`}><MonImg id={D.monster as MonsterId} /><b>{D.name}</b><small>夢：{D.dream}</small><small>良いところ：{D.good}</small></button>; })}</div>
          <button type="button" className="btn gold" disabled={!pick} onClick={() => { sfx('ok'); store.setSave((s) => { practiceBuy(s, pick, 1000); }); saveNow(); }} data-testid="first6-buy">1,000ミラで応援する</button>
        </>
      ) : (
        <>
          <b>② 1日たって、ニュースが出た。値段はどうなるかな？ そのあと、ふり返りをえらぼう</b>
          <div className="row" style={{ gap: 6, flexWrap: 'wrap' }}>{REFLECT.map((r) => <button type="button" key={r} className={`q5-pick ${reflect === r ? 'sel' : ''}`} onClick={() => setReflect(r)} data-testid={`first6-ref-${REFLECT.indexOf(r)}`}>{r}</button>)}</div>
          <button type="button" className="btn gold" disabled={!reflect} onClick={() => { sfx('fanfare'); store.setSave((s) => { if (completeFirst(s, reflect)) syncOpen6(s); }); saveNow(); }} data-testid="first6-news">ニュースを見る</button>
        </>
      )}
    </div>
  );
}

/** The practice account (menu). */
export function Practice6Screen() {
  const g = useGame();
  const p = v6r(g.save).practice;
  const [news, setNews] = useState<ReturnType<typeof practiceNextDay> | null>(null);
  const [msg, setMsg] = useState('');
  const set = (f: Parameters<typeof store.setSave>[0]) => { store.setSave(f); saveNow(); };
  const exp = Object.keys(v6r(g.save).exp);
  return (
    <div className="q6 g6" data-testid="practice6">
      <CloseBtn onClick={() => { saveNow(); closeOverlay(); }} />
      <h2 className="e6-title">練習口座</h2>
      <div className="s6-note">{PRACTICE_NOTICE}</div>
      {!firstInvestDone(g.save) ? <FirstInvest6 onDone={() => undefined} /> : (
        <>
          <div className="p6-metrics"><span>現金<b>{p.cash.toLocaleString()}</b>ミラ</span><span>応援中<b>{practiceValue(g.save).toLocaleString()}</b>ミラ</span><span>{p.day}日目</span></div>
          <div className="g6-hold">{p.lots.map((l) => <button type="button" key={l.id} className="q5-pick" onClick={() => { set((s) => { practiceSell(s, l.id); }); setMsg(`${DOMAIN_MAP[l.domain].name}を売って、練習口座の現金にもどした`); }} data-testid={`pr6-sell-${l.id}`}>{DOMAIN_MAP[l.domain].name} {lotValue(l).toLocaleString()}ミラ（売る）</button>)}</div>
          <b>応援する事業（1,000ミラ）</b>
          <div className="s6-doms">{DOMAINS.map((d) => <button type="button" key={d.id} className="s6-dom" disabled={p.cash < 1000} onClick={() => { let e: string | null = null; set((s) => { e = practiceBuy(s, d.id, 1000); }); setMsg(e ?? `${d.name}に1,000ミラ`); }} data-testid={`pr6-buy-${d.id}`}><MonImg id={d.monster as MonsterId} /><b>{d.name}</b><small>{d.good}</small>{exp.includes(d.id) && <em className="pr6-exp">投資経験あり</em>}</button>)}</div>
          <div className="row" style={{ gap: 8 }}>
            <button type="button" className="btn" onClick={() => { let r: ReturnType<typeof practiceNextDay> | null = null; set((s) => { r = practiceNextDay(s); }); setNews(r); }} data-testid="pr6-next">次の日のニュース</button>
            {canReset(g.save) && <button type="button" className="btn" onClick={() => set((s) => { practiceReset(s); })} data-testid="pr6-reset">3,000ミラにもどす（経験は残る）</button>}
          </div>
          {news && <div className="g6-news" data-testid="pr6-news">{news.text}{news.changes.map((c, i) => <span key={i}>{DOMAIN_MAP[c.domain].name}：{c.before.toLocaleString()} → {c.after.toLocaleString()}ミラ</span>)}</div>}
          {msg && <div className="s6-msg">{msg}</div>}
          <div className="s6-note">投資の経験（買ったことがある事業）は、進化やミラリンクの条件になる。もうけたかどうかは条件にならない。経験：{exp.map((d) => DOMAIN_MAP[d]?.name).filter(Boolean).join('・') || 'まだない'}</div>
        </>
      )}
    </div>
  );
}
