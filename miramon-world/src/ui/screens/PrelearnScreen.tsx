// 2026-12-07 事前学習「ミラモン投資タイムトラベル」（MIRADAS タイムトラベラー投資家！の進め方をミラワールドに置きかえた練習）。
// 練習用マネー 3,000 で4つの時代を旅する。毎時代：時代を知る → 3人の話 → 1,000ずつ預ける → 結果 → なぜ？ → 次の時代へ。
// 本物の「投資用のお金」は動かない。残るのは学習記録（クイズの初回の答え・旅の結果・選んだ理由）だけ。
import { useState } from 'react';
import { Btn, CloseBtn, MonImg, Panel } from '../components/common';
import { Art } from '../components/Art';
import { QuizRunner, WriteBox } from '../components/Quiz';
import { closeOverlay } from '../../core/engine';
import { store } from '../../core/store';
import { sfx } from '../../core/audio';
import { logAnswer, once, recordTrip, saveTripProgress, v4r } from '../../core/v4';
import { PL_ERAS, PL_FICTION, PL_LESSON, PL_NOT_SAFE, PL_PROFIT, PL_SAVINGS_NOTE, PL_START, PL_STEP, plSettle, plStrategy, plUnits, type PlAlloc } from '../../content/prelearn';

type Phase = 'resume' | 'intro0' | 'intro1' | 'era' | 'talk' | 'alloc' | 'result' | 'why' | 'lesson' | 'final';
/** labels for the three places (v4.1: business features instead of 挑戦/安定) */
export const allocText = (a: number, b: number, s: number) => `1つ目 ${a}・2つ目 ${b}・ちょきん箱 ${s}`;
const fmt = (n: number) => n.toLocaleString();

const Navi = ({ children }: { children: React.ReactNode }) => (
  <div className="coin-say" data-testid="pl-navi">
    <Art slot="tt.navigator" size={72} />
    <div><b>タイムトラベル案内：コインモン</b><div>{children}</div></div>
  </div>
);

export function PrelearnSim({ onDone, stage = 'stage01' }: { onDone: () => void; stage?: string }) {
  const saved = v4r(store.get().save).worksheet?.prog;
  const [phase, setPhase] = useState<Phase>(saved && saved.k > 0 && saved.k < PL_ERAS.length ? 'resume' : 'intro0');
  const [k, setK] = useState(0);
  const [money, setMoney] = useState(PL_START);
  const [alloc, setAlloc] = useState<PlAlloc>({ a: 0, b: 0, s: 0 });
  const [history, setHistory] = useState<{ era: string; before: number; after: number; alloc: PlAlloc }[]>([]);
  const resume = () => {
    if (!saved) return;
    setK(saved.k); setMoney(saved.money);
    setHistory(saved.rows.map((r) => ({ era: r.era, before: r.before, after: r.after, alloc: { a: r.a, b: r.b, s: r.s } })));
    go('era');
  };
  const restart = () => { store.setSave((sv) => saveTripProgress(sv, null)); go('intro0'); };
  const era = PL_ERAS[k];
  const units = plUnits(money);
  const left = units - alloc.a - alloc.b - alloc.s;
  const settled = phase === 'result' || phase === 'why' ? plSettle(era, money, alloc) : null;
  const go = (p: Phase) => { sfx('click'); setPhase(p); };
  const add = (key: keyof PlAlloc, d: number) => setAlloc((x) => ({ ...x, [key]: Math.max(0, x[key] + d) }));
  const settle = () => {
    const r = plSettle(era, money, alloc);
    setHistory((h) => [...h, { era: era.title, before: money, after: r.total, alloc }]);
    go('result');
  };
  const nextEra = () => {
    const r = plSettle(era, money, alloc);
    setMoney(r.total);
    setAlloc({ a: 0, b: 0, s: 0 });
    // v4.1: keep the journey after every era (you can stop here and continue next time)
    store.setSave((sv) => saveTripProgress(sv, { k: k + 1, money: r.total, rows: history.map((h) => ({ era: h.era, before: h.before, after: h.after, a: h.alloc.a, b: h.alloc.b, s: h.alloc.s })) }));
    if (k + 1 < PL_ERAS.length) { setK(k + 1); go('era'); } else go('lesson');
  };
  const finish = () => {
    const last = history[history.length - 1]?.after ?? PL_START;
    store.setSave((s) => {
      once(s, 'prelearn:done');
      recordTrip(s, history.map((h) => ({ era: h.era, before: h.before, after: h.after, a: h.alloc.a, b: h.alloc.b, s: h.alloc.s })));
      saveTripProgress(s, null);
      logAnswer(s, { eventId: 'prelearn:result', stage, kind: 'invest', prompt: '事前学習（タイムトラベル）の結果', answer: `${fmt(PL_START)} → ${fmt(last)} ミラ（${history.map((h) => `${h.era}: ${allocText(h.alloc.a, h.alloc.b, h.alloc.s)}`).join(' / ')}）` });
    });
    sfx('ok');
    onDone();
  };
  const last = history[history.length - 1]?.after ?? money;
  return (
    <div className="pl" data-testid="prelearn">
      <div className="row" style={{ justifyContent: 'space-between' }}>
        <span className="ribbon" style={{ fontSize: 20 }}>事前学習：ミラモン投資タイムトラベル</span>
        <span className="chip" data-testid="pl-money">練習用マネー {fmt(phase === 'final' || phase === 'lesson' ? last : money)}</span>
      </div>
      <div className="pl-fiction" data-testid="pl-fiction">{PL_FICTION}</div>
      {phase === 'resume' && saved && (
        <>
          <Navi>前の旅のつづきがあるよ。時代 {saved.k} まで進んで、練習用マネーは {fmt(saved.money)}。</Navi>
          <div className="row" style={{ justifyContent: 'flex-end', gap: 8 }}>
            <Btn onClick={restart} testId="pl-restart">はじめから</Btn>
            <Btn variant="gold" onClick={resume} testId="pl-resume">時代 {saved.k + 1} からつづける</Btn>
          </div>
        </>
      )}
      {phase === 'intro0' && (
        <>
          <Navi>これから、練習用マネー {fmt(PL_START)} を持って、ミラワールドの「昔」へタイムトラベルするよ。本物の投資用のお金は使わないから、安心して試してね。</Navi>
          <div className="pl-two">
            <div className="pl-card"><MonImg id="coin" style={{ width: 90, height: 90 }} /><b>貯金（ちょきん箱）</b><div>お金を入れておく。へらないけれど、ふえない。</div><div className="muted" style={{ fontSize: 14 }}>{PL_SAVINGS_NOTE}</div></div>
            <div className="pl-card"><Art slot="v4.invest.farm" size={90} /><b>投資（ミラモンの事業を応援）</b><div>ミラモンの事業にお金を託す。うまくいくとふえる。うまくいかないとへる。</div></div>
          </div>
          <div className="pl-profit" data-testid="pl-profit">
            <b>事業の「利益」って？</b>
            <div>売上 {PL_PROFIT.sales} − 費用 {PL_PROFIT.cost} ＝ 利益 <b>{PL_PROFIT.profit}</b></div>
            <div>同じ売上でも、費用が {PL_PROFIT.costUp} にふえると　{PL_PROFIT.sales} − {PL_PROFIT.costUp} ＝ 利益 <b>{PL_PROFIT.profitUp}</b>（利益がへると、事業の評価が下がることがある）</div>
          </div>
          <div className="row" style={{ justifyContent: 'flex-end' }}><Btn variant="gold" onClick={() => go('intro1')} testId="pl-next">つぎへ</Btn></div>
        </>
      )}
      {phase === 'intro1' && (
        <>
          <Navi>旅の進め方は4ステップ。①時代を知る ②3人の話を聞く ③1,000ずつ預け先を決める ④結果を見て「なぜ？」を考える。これを4つの時代でくり返すよ。正解はないよ。</Navi>
          <ol className="pl-steps"><li>時代を知る</li><li>話を聞く</li><li>{fmt(PL_STEP)}ずつ預ける</li><li>結果と「なぜ？」</li></ol>
          <div className="row" style={{ justifyContent: 'flex-end' }}><Btn variant="gold" onClick={() => go('era')} testId="pl-next">出発！</Btn></div>
        </>
      )}
      {phase === 'era' && (
        <>
          <div className="pl-era">
            <Art slot={[era.slot]} size={undefined} fit="cover" style={{ width: 360, height: 220, borderRadius: 14, border: '4px solid #1d2b53' }} />
            <div style={{ flex: 1 }}>
              <div className="chip">時代 {era.no} / {PL_ERAS.length}　{era.years}</div>
              <h3 style={{ margin: '6px 0' }} data-testid="pl-era-title">{era.title}</h3>
              <div style={{ fontWeight: 800, fontSize: 18 }}>{era.scene}</div>
              <ul className="pl-news">{era.news.map((n) => <li key={n}>{n}</li>)}</ul>
            </div>
          </div>
          <div className="row" style={{ justifyContent: 'flex-end' }}><Btn variant="gold" onClick={() => go('talk')} testId="pl-next">3人の話を聞く</Btn></div>
        </>
      )}
      {phase === 'talk' && (
        <>
          <div className="pl-talks">
            {era.choices.map((c) => (
              <div key={c.key} className={`pl-talk ${c.key}`} data-testid={`pl-talk-${c.key}`}>
                {c.monster && <MonImg id={c.monster as never} style={{ width: 84, height: 84 }} />}
                <div><span className="tag">{c.tag}</span><b style={{ display: 'block' }}>{c.name}</b><div>「{c.talk}」</div></div>
              </div>
            ))}
          </div>
          <div className="muted" style={{ fontWeight: 800 }} data-testid="pl-notsafe">{PL_NOT_SAFE}</div>
          <div className="row" style={{ justifyContent: 'flex-end' }}><Btn variant="gold" onClick={() => go('alloc')} testId="pl-next">預け先を決める</Btn></div>
        </>
      )}
      {phase === 'alloc' && (
        <>
          <Navi>{fmt(money)} のうち {units} こ分（{fmt(PL_STEP)}ずつ）を預けよう。{money % PL_STEP ? `はんぱの ${fmt(money % PL_STEP)} はちょきん箱に入るよ。` : ''}全部を1つに入れても、分けてもいいよ。</Navi>
          <div className="pl-tray" data-testid="pl-tray">のこりのチップ：{Array.from({ length: left }, (_, i) => <span key={i} className="pl-chip">1,000</span>)}{left === 0 && <span className="muted">ぜんぶ置いたよ</span>}{money % PL_STEP ? <span className="muted">（はんぱ {fmt(money % PL_STEP)} → ちょきん箱）</span> : null}</div>
          <div className="pl-alloc">
            {era.choices.map((c) => (
              <div key={c.key} className={`pl-talk ${c.key}`}>
                {c.monster && <MonImg id={c.monster as never} style={{ width: 64, height: 64 }} />}
                <div style={{ flex: 1 }}><span className="tag">{c.tag}</span><b style={{ display: 'block' }}>{c.name}</b><div className="pl-chips" data-testid={`pl-chips-${c.key}`}>{Array.from({ length: alloc[c.key] }, (_, i) => <span key={i} className="pl-chip">1,000</span>)}</div></div>
                <div className="row" style={{ gap: 4 }}>
                  <Btn size="small" disabled={alloc[c.key] <= 0} onClick={() => add(c.key, -1)} testId={`pl-minus-${c.key}`}>−</Btn>
                  <b style={{ minWidth: 70, textAlign: 'center' }} data-testid={`pl-amt-${c.key}`}>{fmt(alloc[c.key] * PL_STEP)}</b>
                  <Btn size="small" disabled={left <= 0} onClick={() => add(c.key, 1)} testId={`pl-plus-${c.key}`}>＋</Btn>
                </div>
              </div>
            ))}
          </div>
          <div className="row" style={{ justifyContent: 'space-between' }}>
            <Btn size="small" onClick={() => { const t = Math.floor(units / 3); setAlloc({ a: t, b: t, s: units - 2 * t }); }} testId="pl-split">まよったら：分けてみる</Btn>
            <b data-testid="pl-left">のこり {left} こ</b>
            <Btn variant="gold" disabled={left !== 0} onClick={settle} testId="pl-go">この預け方で時代を進める</Btn>
          </div>
        </>
      )}
      {phase === 'result' && settled && (
        <>
          <div className="pl-alloc" data-testid="pl-result">
            {era.choices.map((c) => {
              const p = settled.parts.find((x) => x.key === c.key)!;
              return (
                <div key={c.key} className={`pl-talk ${c.key}`}>
                  {c.monster && <MonImg id={c.monster as never} style={{ width: 56, height: 56 }} />}
                  <div style={{ flex: 1 }}><b>{c.name}</b><div style={{ fontSize: 15 }}>{c.why}</div></div>
                  <div className="pl-calc" data-testid={`pl-calc-${c.key}`}><span>預けた {fmt(p.put)}</span><span className={c.pct > 0 ? 'up' : c.pct < 0 ? 'down' : ''}>{c.pct > 0 ? '+' : c.pct < 0 ? '' : '±'}{c.pct}%</span><span>今回 {p.after - p.put >= 0 ? '+' : ''}{fmt(p.after - p.put)}</span><b>→ {fmt(p.after)}</b></div>
                </div>
              );
            })}
          </div>
          <div className="pl-total">この時代の結果：{fmt(money)} → <b className={settled.total >= money ? 'up' : 'down'}>{fmt(settled.total)}</b> ミラ</div>
          {era.after && <div className="quiz-explain" data-testid="pl-after">{era.after}</div>}
          <div className="row" style={{ justifyContent: 'flex-end' }}><Btn variant="gold" onClick={() => go('why')} testId="pl-next">「なぜ？」を考える</Btn></div>
        </>
      )}
      {phase === 'why' && <QuizRunner items={[era.quiz]} stage={stage} title={`時代 ${era.no}：なぜ？`} onDone={nextEra} />}
      {phase === 'lesson' && <QuizRunner items={[PL_LESSON]} stage={stage} title="旅のあとの質問" onDone={() => go('final')} />}
      {phase === 'final' && (
        <>
          <div className="pl-total" data-testid="pl-final">旅の結果：{fmt(PL_START)} → <b className={last >= PL_START ? 'up' : 'down'}>{fmt(last)}</b> 練習用マネー</div>
          <table className="pl-table"><tbody>
            {history.map((h) => <tr key={h.era}><td>{h.era}</td><td>{allocText(h.alloc.a, h.alloc.b, h.alloc.s)}</td><td>{fmt(h.before)} → {fmt(h.after)}</td></tr>)}
          </tbody></table>
          <div className="muted" style={{ fontWeight: 800 }}>くらべてみよう（同じ旅を1つのやり方で続けたら）：ぜんぶちょきん箱 {fmt(plStrategy('s'))}／ぜんぶ2つ目の事業 {fmt(plStrategy('b'))}／ぜんぶ1つ目の事業 {fmt(plStrategy('a'))}／毎回3つに分ける {fmt(plStrategy('split'))}。どのやり方にも、へった時代があったね。</div>
          <Navi>大事なのは金額より「なぜそこを選んだか」。お金×時間、そしてどこに託すかで結果が変わる。次は本物の「投資用のお金」で、ミラモンの事業を応援してみよう。</Navi>
          <WriteBox eventId="write:prelearn.reason" stage={stage} prompt="どうしてその預け方にした？ 旅で気づいたことは？" compact />
          <div className="row" style={{ justifyContent: 'flex-end' }}><Btn variant="gold" onClick={finish} testId="pl-done">事前学習をおわる</Btn></div>
        </>
      )}
    </div>
  );
}

/** Overlay version (from the investment screen or the learning menu): replayable any time. */
export function PrelearnScreen() {
  return (
    <div className="screen" style={{ background: 'linear-gradient(#bfe6ff, #fff8e7)' }}>
      <div style={{ position: 'absolute', top: 12, right: 14, zIndex: 5 }}><CloseBtn onClick={closeOverlay} /></div>
      <Panel className="pl-panel pop"><PrelearnSim onDone={closeOverlay} /></Panel>
    </div>
  );
}
