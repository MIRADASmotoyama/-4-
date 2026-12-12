// v7: one short game (brief → predict → play → result → reflect). Theme = the monster's backdrop and pieces; the
// board is drawn in code. Unfinished plans are kept in save.bond.active so a closed game can be continued.
import { useEffect, useState } from 'react';
import { Btn } from '../components/common';
import { Art } from '../components/Art';
import { saveNow } from '../../core/engine';
import { store } from '../../core/store';
import { evaluateShort, initialAnswer, isCompleteAttempt, type Answer, type Judge, type ShortGame } from '../../core/v7/engine7';
import { recordGame, type Payout } from '../../core/v7/bond';
import type { MonsterId } from '../../core/types';
import { Board7, HOW7 } from './ShortBoards7';
import { PayoutView, Predict, Reflect, ResultHead, type Pred } from './Result7';
import { propsFor } from './theme7';

export function Short7({ mon, game, ci, onBack, onCase }: { mon: MonsterId; game: ShortGame; ci: number; onBack: () => void; onCase: (ci: number) => void }) {
  const c = game.cases[ci];
  const saved = store.get().save.bond?.active;
  const resume = saved?.kind === 'short' && saved.caseId === c.id ? (saved.state as { v: Answer; pred: Pred | null }) : null;
  const tries = store.get().save.bond?.cases[c.id]?.tries ?? 0;
  const [v, setV] = useState<Answer>(resume?.v ?? initialAnswer(game.type, c));
  const [pred, setPred] = useState<Pred | null>(resume?.pred ?? null);
  const [judge, setJudge] = useState<Judge | null>(null);
  const [pay, setPay] = useState<Payout | null>(null);
  const [rpay, setRpay] = useState<Payout | null>(null);
  const [seed] = useState(() => tries * 7919 + c.id.length * 31 + 7);
  const complete = isCompleteAttempt(game.type, c, v);

  // keep the plan in the save while playing (resume after closing the game or reloading)
  useEffect(() => {
    if (judge) return;
    store.setSave((sv) => { if (sv.bond) sv.bond.active = { kind: 'short', caseId: c.id, state: { v, pred }, at: Date.now() }; });
  }, [v, pred, judge, c.id]);

  const run = () => {
    const j = evaluateShort(game.type, c, v);
    let p: Payout = { bond: 0, exp: 0, ups: [], events: [] };
    store.setSave((sv) => {
      p = recordGame(sv, mon, c.id, { complete, success: j.ok, metrics: { answer: v } });
      if (sv.bond) sv.bond.active = null;
    });
    saveNow();
    setJudge(j);
    setPay(p);
  };
  const retry = () => { setJudge(null); setPay(null); setRpay(null); };
  const reset = () => { setV(initialAnswer(game.type, c)); setJudge(null); };
  const marks = judge ? judge.detail : null;
  const props = propsFor(mon);

  return (
    <div className="s7-wrap" data-testid="short7" data-game={game.id} data-case={c.id}>
      <Art slot={`v7.bond.backdrop.${mon}`} fit="cover" className="s7-bg" />
      <div className="s7-head">
        <div>
          <div className="s7-title">{game.title}<span className="s7-skill">{game.skill}</span></div>
          <div className="s7-intro">{game.intro}</div>
        </div>
        <div className="s7-props" aria-hidden>{props.slice(0, 3).map((p) => <Art key={p} slot={p} size={56} />)}</div>
      </div>
      <div className="s7-tabs" role="tablist">
        {game.cases.map((x, i) => <button key={x.id} type="button" role="tab" aria-selected={i === ci} className={`b7-chip ${i === ci ? 'on' : ''}`} data-testid={`s7-case-${i}`} onClick={() => onCase(i)}>{i === 0 ? '初級' : '応用'}{store.get().save.bond?.cases[x.id]?.success ? ' ✓' : ''}</button>)}
      </div>
      <div className="s7-goal" data-testid="s7-goal"><b>もくてき：</b>{c.prompt}</div>
      <div className="s7-how"><b>あそびかた：</b>{HOW7[game.type]}</div>
      <div className={`s7-board ${judge?.ok ? 'win' : ''}`}>
        <Board7 type={game.type} c={c} v={v} set={(x) => { if (!judge) setV(x); }} seed={seed} marks={marks} />
      </div>
      {!judge ? (
        <div className="s7-foot">
          <Predict value={pred} onChange={setPred} />
          <div className="row" style={{ gap: 8 }}>
            <Btn size="small" onClick={reset} testId="s7-reset">やり直す</Btn>
            <div className="spacer" />
            {!complete && <span className="muted" data-testid="s7-incomplete">全部決めると「ためす」が押せるよ</span>}
            <Btn variant="gold" icon="play" disabled={!complete} onClick={run} testId="s7-run">ためす</Btn>
          </div>
        </div>
      ) : (
        <div className="s7-result">
          <ResultHead mon={mon} ok={judge.ok} pred={pred} text={judge.ok ? game.success : `ヒント：${game.hint}`} />
          <PayoutView p={pay} />
          {rpay && <PayoutView p={rpay} />}
          <Reflect mon={mon} caseId={c.id} onDone={setRpay} />
          <div className="row" style={{ gap: 8, marginTop: 8 }}>
            <Btn onClick={onBack} testId="s7-back">ゲームをえらぶ</Btn>
            <div className="spacer" />
            {!judge.ok && <Btn onClick={retry} testId="s7-retry">今の作戦を直す</Btn>}
            {judge.ok && ci + 1 < game.cases.length && <Btn variant="gold" onClick={() => onCase(ci + 1)} testId="s7-next">応用にちょうせん</Btn>}
            {judge.ok && <Btn onClick={() => { reset(); setPay(null); setRpay(null); }} testId="s7-again">べつの作戦もためす</Btn>}
          </div>
        </div>
      )}
    </div>
  );
}
