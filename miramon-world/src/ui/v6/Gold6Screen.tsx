// 発展編 ゴールドシティ：3,000ミラ（練習用）を分ける → 架空ニュースの4日間 → ふり返り。何度でもやり直せる。
import { bgFor, hasOfficialArt } from '../components/Art';
import { useState } from 'react';
import { CloseBtn, MonImg, useGame } from '../components/common';
import { closeOverlay, saveNow } from '../../core/engine';
import { store } from '../../core/store';
import { sfx } from '../../core/audio';
import { DOMAINS, DOMAIN_MAP } from '../../core/v6/finance6';
import { GOLD_DAYS, GOLD_START, goldDay, goldFinish, goldR, goldReset, goldSplit, goldSummary } from '../../core/v6/gold';
import type { MonsterId } from '../../core/types';
import { Mira } from './kit6';

const PARTS: { id: 'now' | 'save' | 'long'; label: string; text: string }[] = [
  { id: 'now', label: 'いま使う', text: '町に必要な物を買う（使ったお金はもどらないが、役に立つ）' },
  { id: 'save', label: 'ためる', text: '減らないが、増えもしない' },
  { id: 'long', label: '長く育てる', text: '事業を応援する。増えることも減ることもある' },
];

export function Gold6Screen() {
  const g = useGame();
  const gold = goldR(g.save);
  const [split, setSplit] = useState({ now: 1000, save: 1000, long: 1000 });
  const [picks, setPicks] = useState<Record<string, number>>({});
  const [sell, setSell] = useState<string[]>([]);
  const [err, setErr] = useState('');
  const [last, setLast] = useState<ReturnType<typeof goldDay>>(null);
  const set = (f: Parameters<typeof store.setSave>[0]) => { store.setSave(f); saveNow(); };
  const step = (k: 'now' | 'save' | 'long', d: number) => { sfx('click'); setSplit({ ...split, [k]: Math.max(0, split[k] + d) }); };
  const pick = (d: string, v: number) => { sfx('click'); setPicks({ ...picks, [d]: Math.max(0, (picks[d] ?? 0) + v) }); };
  const sum = split.now + split.save + split.long;
  const sm = goldSummary(gold);
  return (
    <div className="q6 g6" data-testid="gold6" style={hasOfficialArt('v6.gold.bg') ? { background: bgFor('v6.gold.bg', '', 0.35) } : undefined}>
      <CloseBtn onClick={() => { saveNow(); closeOverlay(); }} />
      <h2 className="e6-title">発展編 ゴールドシティ</h2>
      <div className="s6-note">練習用の {GOLD_START.toLocaleString()}ミラ を使う体験です。ぼうけんのおさいふとは別。事業はミラモンたちの架空の事業で、実在の会社とは関係ありません。投資しない（長く育てる 0ミラ）のも、ひとつの選び方です。</div>
      {!gold.split && (
        <div className="g6-split" data-testid="g6-split">
          <Mira who="coin">お金の使い道は3つ。どれが正解、ではないよ。何のために、どれくらい分けるかを考えよう。</Mira>
          <div className="g6-parts">
            {PARTS.map((p) => (
              <div key={p.id} className="g6-part" data-testid={`g6-part-${p.id}`}>
                <b>{p.label}</b><small>{p.text}</small>
                <div className="q5-stepper"><button type="button" onClick={() => step(p.id, -500)} data-testid={`g6-${p.id}-minus`}>−</button><b>{split[p.id].toLocaleString()}ミラ</b><button type="button" onClick={() => step(p.id, 500)} data-testid={`g6-${p.id}-plus`}>＋</button></div>
              </div>
            ))}
          </div>
          <div className={sum === GOLD_START ? '' : 'g6-warn'}>合計 {sum.toLocaleString()} / {GOLD_START.toLocaleString()}ミラ</div>
          {split.long > 0 && (
            <div className="g6-doms"><b>「長く育てる」{split.long.toLocaleString()}ミラ を、応援したい事業に分けよう（500ミラずつ）</b>
              <div className="s6-doms">{DOMAINS.map((d) => (
                <div key={d.id} className={`s6-dom ${picks[d.id] ? 'sel' : ''}`} data-testid={`g6-dom-${d.id}`}>
                  <MonImg id={d.monster as MonsterId} /><b>{d.name}</b><small>{d.good}</small>
                  <div className="q5-stepper"><button type="button" onClick={() => pick(d.id, -500)}>−</button><b>{(picks[d.id] ?? 0).toLocaleString()}</b><button type="button" onClick={() => pick(d.id, 500)} data-testid={`g6-dom-${d.id}-plus`}>＋</button></div>
                </div>
              ))}</div>
            </div>
          )}
          {err && <div className="g6-warn" data-testid="g6-err">{err}</div>}
          <button type="button" className="btn gold" onClick={() => { let e: string | null = null; set((s) => { e = goldSplit(s, split, split.long ? picks : {}); }); setErr(e ?? ''); if (!e) sfx('ok'); }} data-testid="g6-start">この分け方で始める</button>
        </div>
      )}
      {gold.split && !gold.done && (
        <div className="g6-day" data-testid="g6-day">
          <Mira who="coin">{gold.day + 1}日目。ニュースが出る前に、持ち続けるか、売ってためるかを決めよう。</Mira>
          {last && <div className="g6-news" data-testid="g6-news">{last.text}<div>{last.changes.map((c) => <span key={c.domain}>{DOMAIN_MAP[c.domain].name}：{c.before.toLocaleString()} → {c.after.toLocaleString()}ミラ（{c.pct >= 0 ? '+' : ''}{c.pct}%）</span>)}</div></div>}
          <div className="g6-hold">
            {Object.entries(gold.holdings).map(([d, v]) => (
              <button type="button" key={d} className={`q5-pick ${sell.includes(d) ? 'sel' : ''}`} onClick={() => setSell(sell.includes(d) ? sell.filter((x) => x !== d) : [...sell, d])} data-testid={`g6-sell-${d}`}>{DOMAIN_MAP[d].name} {Math.round(v).toLocaleString()}ミラ：{sell.includes(d) ? '売ってためる' : '持ち続ける'}</button>
            ))}
            {!Object.keys(gold.holdings).length && <span>応援している事業はない（ためたお金は減らない）</span>}
          </div>
          <div>ためたお金：{gold.cash.toLocaleString()}ミラ・使ったお金：{(gold.split.now).toLocaleString()}ミラ</div>
          <button type="button" className="btn gold" onClick={() => { let res: ReturnType<typeof goldDay> = null; set((s) => { res = goldDay(s, sell); goldFinish(s); }); setLast(res); setSell([]); sfx('ok'); }} data-testid="g6-next">ニュースを見る（{gold.day + 1}/{GOLD_DAYS}日目）</button>
        </div>
      )}
      {gold.done && (
        <div className="g6-end" data-testid="g6-end">
          {last && <div className="g6-news">{last.text}</div>}
          <div className="p6-metrics"><span>使った<b>{sm.used.toLocaleString()}</b>ミラ</span><span>ためた<b>{sm.saved.toLocaleString()}</b>ミラ</span><span>育てている<b>{sm.invested.toLocaleString()}</b>ミラ</span><span>合計<b>{sm.total.toLocaleString()}</b>ミラ（はじめ {sm.start.toLocaleString()}）</span></div>
          <Mira who="coin">ニュースで増えた事業も、減った事業もあったね。いくつかに分けておくと、1つが減っても全部は減りにくい。「何のためのお金か」を先に決めておくのが大事なんだ。</Mira>
          <button type="button" className="btn" onClick={() => { set((s) => goldReset(s)); setLast(null); setPicks({}); }} data-testid="g6-again">別の分け方でもう一度</button>
          <button type="button" className="btn gold" onClick={() => closeOverlay()} data-testid="g6-close">ゴールドシティを出る</button>
        </div>
      )}
    </div>
  );
}
