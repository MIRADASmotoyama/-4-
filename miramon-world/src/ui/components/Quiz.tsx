// Shared knowledge-quiz runner (join 3, evolution 3, Mira-Link, investment reason, board problem).
// Wrong answers show the explanation and a retry (no penalty). The first answer of every question is kept in the
// learning log for the teacher; nothing is sent anywhere.
import { TEST_HOOKS } from '../../core/buildFlags';
import { useEffect, useState } from 'react';
import { Btn, Panel } from './common';
import { Icon } from './Icon';
import { store } from '../../core/store';
import { logAnswer, logWrite, v4r } from '../../core/v4';
import { sfx } from '../../core/audio';
import type { QuizItem } from '../../content/pack';

export function QuizRunner({ items, stage, title, onDone, onCancel, art }: {
  items: QuizItem[]; stage: string; title: string; onDone: () => void; onCancel?: () => void; art?: React.ReactNode;
}) {
  const [i, setI] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const q = items[i];
  useEffect(() => {
    const w = window as unknown as { __MW?: Record<string, unknown> };
    if (TEST_HOOKS && w.__MW && q) w.__MW.quizAnswer = q.answerIndex; // test hook (E2E build only)
  }, [q]);
  if (!q) { onDone(); return null; }
  const correct = picked === q.answerIndex;
  const choose = (k: number) => {
    if (picked !== null && correct) return;
    setPicked(k);
    sfx(k === q.answerIndex ? 'ok' : 'ng');
    store.setSave((s) => logAnswer(s, { eventId: `quiz:${q.id}`, stage, kind: 'quiz', prompt: q.prompt, answer: q.options[k] }));
  };
  const next = () => {
    if (!correct) { setPicked(null); return; } // retry the same question
    setPicked(null);
    if (i + 1 >= items.length) onDone();
    else setI(i + 1);
  };
  return (
    <div className="quiz-wrap" data-testid="quiz">
      <Panel className="quiz-panel pop">
        <div className="row" style={{ justifyContent: 'space-between', marginBottom: 6 }}>
          <span className="ribbon" style={{ fontSize: 20 }}>{title}</span>
          <span className="chip" data-testid="quiz-progress">{i + 1} / {items.length} 問</span>
        </div>
        {art}
        <div className="quiz-q">{q.prompt}</div>
        <div className="quiz-opts">
          {q.options.map((o, k) => {
            const state = picked === null ? '' : k === q.answerIndex && correct ? 'ok' : k === picked ? 'ng' : '';
            return (
              <button key={k} type="button" className={`quiz-opt ${state}`} onClick={() => choose(k)} data-testid={`quiz-opt-${k}`}>
                <span className="quiz-mark">{state === 'ok' ? '○' : state === 'ng' ? '×' : String.fromCharCode(65 + k)}</span>{o}
              </button>
            );
          })}
        </div>
        {picked !== null && (
          <div className={`quiz-explain ${correct ? 'ok' : 'ng'}`} data-testid="quiz-explain">
            <Icon name={correct ? 'check' : 'hint'} size={24} />
            <div><b>{correct ? 'せいかい！' : 'おしい！ もう一度考えてみよう'}</b><div>{q.explanation}</div></div>
          </div>
        )}
        <div className="row" style={{ justifyContent: 'space-between', marginTop: 10 }}>
          {onCancel ? <Btn size="small" icon="back" onClick={onCancel} testId="quiz-cancel">あとで</Btn> : <span />}
          <Btn variant="gold" disabled={picked === null} onClick={next} testId="quiz-next">{picked !== null && !correct ? 'もう一度' : i + 1 >= items.length ? 'おわり' : 'つぎへ'}</Btn>
        </div>
      </Panel>
    </div>
  );
}

/** Short written answer, saved to the learning log (optional — never blocks progress). */
export function WriteBox({ eventId, stage, prompt, onSaved, compact }: { eventId: string; stage: string; prompt: string; onSaved?: () => void; compact?: boolean }) {
  const prev = v4r(store.get().save).log[eventId]?.writtenText ?? '';
  const [text, setText] = useState(prev);
  const [saved, setSaved] = useState(false);
  return (
    <div className="write-box" data-testid={`write-${eventId}`}>
      <div className="write-prompt"><Icon name="quest" size={20} />{prompt}<span className="muted">（書かなくても先へ進めるよ）</span></div>
      <textarea value={text} rows={compact ? 2 : 3} maxLength={400} onChange={(e) => { setText(e.target.value); setSaved(false); }} placeholder="自分の言葉で書いてみよう" data-testid="write-text" />
      <div className="row" style={{ justifyContent: 'flex-end', gap: 8 }}>
        {saved && <span className="chip" style={{ background: '#e6f7e6' }}>学習記録に保存した</span>}
        <Btn size="small" disabled={!text.trim()} onClick={() => { store.setSave((s) => logWrite(s, { eventId, stage, prompt, text })); setSaved(true); onSaved?.(); }} testId="write-save">保存</Btn>
      </div>
    </div>
  );
}
