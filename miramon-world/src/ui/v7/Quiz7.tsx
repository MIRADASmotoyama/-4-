// v7: the 13 specialty quizzes of one monster. After every answer: right / not yet, the explanation and the answer.
// Wrong answers never take anything away; the history (tries, first correct) is kept in save.bond.quiz.
import { useState } from 'react';
import { Btn, MonImg } from '../components/common';
import { saveNow } from '../../core/engine';
import { store } from '../../core/store';
import { quizCheck, shuffled, type Quiz } from '../../core/v7/engine7';
import { recordQuiz, type Payout } from '../../core/v7/bond';
import type { MonsterId } from '../../core/types';
import { useGame } from '../components/common';
import { PayoutView } from './Result7';

const LV = ['', 'きほん', 'けいさん', 'ちょうせん'];
const fmt = (a: Quiz['answer']) => (Array.isArray(a) ? a.join('、') : String(a));

export function Quiz7({ mon, quizzes, onBack }: { mon: MonsterId; quizzes: Quiz[]; onBack: () => void }) {
  const g = useGame();
  const rec = g.save.bond?.quiz ?? {};
  const [qi, setQi] = useState<number | null>(null);
  if (qi === null) {
    const right = quizzes.filter((q) => rec[q.id]?.correct).length;
    return (
      <div className="q7-list" data-testid="quiz7-list">
        <div className="row"><b style={{ fontSize: 20 }}>専門クイズ</b><span className="muted" style={{ marginLeft: 10 }} data-testid="quiz7-count">正解 {right} / {quizzes.length}</span><div className="spacer" /><Btn size="small" onClick={onBack} testId="quiz7-back">ゲームをえらぶ</Btn></div>
        <div className="q7-grid">
          {quizzes.map((q, i) => {
            const r = rec[q.id];
            return (
              <button key={q.id} type="button" className={`q7-tile ${r?.correct ? 'ok' : r?.answered ? 'tried' : ''}`} data-testid={`quiz7-q-${i}`} onClick={() => setQi(i)}>
                <span className="n">{i + 1}</span><small>{LV[q.level]}</small>{r?.correct ? '✓' : r?.answered ? `${r.tries}回` : ''}
              </button>
            );
          })}
        </div>
      </div>
    );
  }
  return <QuizOne key={quizzes[qi].id} mon={mon} q={quizzes[qi]} n={qi} total={quizzes.length} onList={() => setQi(null)} onNext={qi + 1 < quizzes.length ? () => setQi(qi + 1) : null} />;
}

function QuizOne({ mon, q, n, total, onList, onNext }: { mon: MonsterId; q: Quiz; n: number; total: number; onList: () => void; onNext: (() => void) | null }) {
  const tries = store.get().save.bond?.quiz[q.id]?.tries ?? 0;
  const [opts] = useState(() => (q.options ? shuffled(q.options, tries * 13 + n + 3) : []));
  const [pick, setPick] = useState<string[]>([]);
  const [num, setNum] = useState('');
  const [res, setRes] = useState<{ ok: boolean; pay: Payout } | null>(null);
  const answer = () => {
    const v = q.type === 'multi' ? pick : q.type === 'number' ? num : pick[0];
    const ok = quizCheck(q, v);
    let pay: Payout = { bond: 0, exp: 0, ups: [], events: [] };
    store.setSave((sv) => { pay = recordQuiz(sv, mon, q.id, ok); });
    saveNow();
    setRes({ ok, pay });
  };
  const ready = q.type === 'number' ? num.trim().length > 0 : q.type === 'multi' ? pick.length > 0 : pick.length === 1;
  return (
    <div className="q7-one" data-testid="quiz7-one" data-quiz={q.id}>
      <div className="row"><b>第{n + 1}問 / {total}</b><span className="muted" style={{ marginLeft: 8 }}>{LV[q.level]}{q.type === 'multi' ? '（正しいものを全部）' : ''}</span><div className="spacer" /><Btn size="small" onClick={onList} testId="quiz7-list-btn">問題の一覧</Btn></div>
      <div className="q7-question" data-testid="quiz7-question">{q.question}</div>
      {q.type === 'number' ? (
        <div className="row" style={{ gap: 8 }}>
          <input className="r7-input q7-num" inputMode="numeric" value={num} disabled={!!res} onChange={(e) => setNum(e.target.value)} aria-label="答えの数" data-testid="quiz7-num" />
          <span className="muted">数字で答えよう</span>
        </div>
      ) : (
        <div className="q7-opts">
          {opts.map((o) => (
            <button key={o} type="button" disabled={!!res} className={`q7-opt ${pick.includes(o) ? 'on' : ''} ${res && (Array.isArray(q.answer) ? q.answer.includes(o) : q.answer === o) ? 'answer' : ''}`} aria-pressed={pick.includes(o)} data-testid={`quiz7-opt-${opts.indexOf(o)}`} data-opt={o}
              onClick={() => setPick(q.type === 'multi' ? (pick.includes(o) ? pick.filter((x) => x !== o) : [...pick, o]) : [o])}>{o}</button>
          ))}
        </div>
      )}
      {!res ? (
        <div className="row" style={{ marginTop: 10 }}><div className="spacer" /><Btn variant="gold" disabled={!ready} onClick={answer} testId="quiz7-answer">答える</Btn></div>
      ) : (
        <div className={`q7-res ${res.ok ? 'ok' : 'ng'}`} data-testid={res.ok ? 'quiz7-right' : 'quiz7-wrong'}>
          <div className="row" style={{ gap: 10, alignItems: 'flex-start' }}>
            <div className="r7-mon small"><MonImg id={mon} /></div>
            <div style={{ flex: 1 }}>
              <b>{res.ok ? '正解！' : 'ざんねん。でも大丈夫、説明を読んでみよう'}</b>
              <div data-testid="quiz7-answer-text">答え：{fmt(q.answer)}</div>
              <div data-testid="quiz7-explain">{q.explanation}</div>
              {!res.ok && <div className="muted">ヒント：{q.hint}</div>}
            </div>
          </div>
          <PayoutView p={res.pay} />
          <div className="row" style={{ gap: 8, marginTop: 6 }}>
            {!res.ok && <Btn onClick={() => { setRes(null); setPick([]); setNum(''); }} testId="quiz7-retry">もう一度</Btn>}
            <div className="spacer" />
            {onNext ? <Btn variant="gold" onClick={onNext} testId="quiz7-next">つぎの問題</Btn> : <Btn variant="gold" onClick={onList} testId="quiz7-done">一覧へ</Btn>}
          </div>
        </div>
      )}
    </div>
  );
}
