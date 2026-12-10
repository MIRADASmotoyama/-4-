// v5 investment research (§10): read news → +/− for each business → the key news → invest / save / use → reason →
// prediction → (after the next region) compare. Scores the reasoning, never the profit. Buying in the invest screen is
// unlocked for the round only after this research is recorded (no investing without a reason).
import { useState } from 'react';
import { Btn, CloseBtn, MonImg, useGame } from '../components/common';
import { sfx } from '../../core/audio';
import { closeOverlay, openScreen, saveNow } from '../../core/engine';
import { store } from '../../core/store';
import { MODEL_MAP, NOTICE } from '../../core/rules/invest';
import { v5, type InvestResearch } from '../../core/v5/state';
import { actualChange, PRED, predOf, REASONS, researchBlock, ROUND_MAP, scoreReason, type Sign } from '../../core/v5/research';
import { Hint5, Msg } from './common5';
import { Research51 } from './Research51';

const NEXT: Record<Sign, Sign> = { '?': '+', '+': '-', '-': '?' };
const SIGN_LABEL: Record<Sign, string> = { '?': '・', '+': '＋', '-': '−' };

export function latestRound(stages: Record<string, string>): string | null {
  return (['stage03', 'stage02', 'stage01'] as const).find((x) => stages[x] === 'cleared') ?? null;
}
export const researched = (save: { v5?: { research?: InvestResearch[] } }, round: string) => !!save.v5?.research?.some((r) => r.round === round);

export function Research5Screen() {
  const g = useGame();
  const roundId = String(g.ui.overlayParams.round ?? latestRound(g.save.stages as Record<string, string>) ?? '');
  const from = g.ui.overlayParams.from as string | undefined;
  const r = ROUND_MAP[roundId];
  const [picks, setPicks] = useState<Record<string, Sign>>({});
  const [key, setKey] = useState('');
  const [choice, setChoice] = useState('');
  const [reason, setReason] = useState('');
  const [pred, setPred] = useState('');
  const [text, setText] = useState('');
  const [done, setDone] = useState<{ score: number; notes: string[] } | null>(null);
  const history = g.save.v5?.research ?? [];
  const back = () => (from === 'invest' ? openScreen('invest', g.ui.overlayParams.stage ? { from: 'afterClear', stage: g.ui.overlayParams.stage } : {}) : closeOverlay());
  if (!r) return (
    <div className="screen mission5" data-testid="research5"><CloseBtn onClick={back} /><div className="q5-body"><Msg kind="info">グリーンランドを救うと、事業の調べ学習ができるよ。</Msg></div></div>
  );
  // v5.1: one business, information that pulls both ways, judgement quality separate from profit (older saves keep the v5 table)
  if (!g.save.flags['v51.legacy']) return (
    <div className="screen mission5" data-testid="research5" data-round={r.id}>
      <div className="q5-head"><span className="q5-title">事業を調べて決めよう（{r.next ? 'つぎの地域の前' : '第3ステージのあと'}）</span><span className="q5-muted" style={{ fontSize: 14 }}>{NOTICE}</span></div>
      <CloseBtn onClick={back} />
      <div className="q5-body"><Research51 round={r.id} back={back} /></div>
    </div>
  );
  const block = researchBlock(r, picks, key, reason, choice, pred);
  const save = () => {
    if (block) return;
    const sc = scoreReason(r, picks, key, reason, choice);
    store.setSave((s) => {
      v5(s).research.push({ at: Date.now(), round: r.id, picks, key, reason: text ? `${reason}｜${text.slice(0, 200)}` : reason, choice, pred, reasonScore: sc.score });
      v5(s).research = v5(s).research.slice(-20);
    });
    saveNow(); sfx('ok'); setDone(sc);
  };
  return (
    <div className="screen mission5" data-testid="research5" data-round={r.id}>
      <div className="q5-head"><span className="q5-title">事業を調べて決めよう（{r.next ? 'つぎの地域の前' : '第3ステージのあと'}）</span><span className="q5-muted" style={{ fontSize: 14 }}>{NOTICE}</span></div>
      <CloseBtn onClick={back} />
      <div className="q5-body"><div className="q5-main">
        <div className="row" style={{ gap: 10, alignItems: 'center' }}><MonImg id="coin" style={{ height: 80 }} /><div className="q5-prompt" style={{ flex: 1 }}>ニュースを読んで、それぞれの事業にとって「よいこと（＋）」か「心配なこと（−）」か考えよう。わからなければ「・」のままでいい。投資しないのも立派な判断だよ。</div></div>
        <div className="q5-card" style={{ overflowX: 'auto' }}>
          <table className="q5-table" data-testid="r5-table" style={{ width: '100%' }}>
            <thead><tr><th>ニュース</th>{r.models.map((m) => <th key={m} style={{ fontSize: 13 }}><MonImg id={MODEL_MAP[m].monster as never} style={{ height: 32 }} /><br />{MODEL_MAP[m].name.replace(/^.*「|」.*$/g, '')}</th>)}<th>大事</th></tr></thead>
            <tbody>{r.news.map((n) => (
              <tr key={n.id}>
                <td style={{ textAlign: 'left', fontSize: 14, maxWidth: 360 }}>{n.text}</td>
                {r.models.map((m) => { const k = `${n.id}:${m}`; const v = picks[k] ?? '?'; return <td key={m}><button type="button" className={`q5-pick ${v !== '?' ? 'sel' : ''}`} style={{ minWidth: 44, minHeight: 44, padding: 0 }} onClick={() => { sfx('click'); setPicks({ ...picks, [k]: NEXT[v] }); setDone(null); }} data-testid={`r5-pick-${n.id}-${m}`}>{SIGN_LABEL[v]}</button></td>; })}
                <td><button type="button" className={`q5-pick ${key === n.id ? 'sel' : ''}`} style={{ minWidth: 44, minHeight: 44 }} onClick={() => { sfx('click'); setKey(n.id); setDone(null); }} data-testid={`r5-key-${n.id}`}>★</button></td>
              </tr>
            ))}</tbody>
          </table>
        </div>
        <div className="q5-card">
          <h3>どうする？</h3>
          <div className="row" style={{ flexWrap: 'wrap', gap: 6 }}>
            {r.models.map((m) => <button type="button" key={m} className={`q5-pick ${choice === m ? 'sel' : ''}`} onClick={() => { setChoice(m); setDone(null); }} data-testid={`r5-choice-${m}`}>{MODEL_MAP[m].name}に投資</button>)}
            <button type="button" className={`q5-pick ${choice === 'save' ? 'sel' : ''}`} onClick={() => { setChoice('save'); setDone(null); }} data-testid="r5-choice-save">投資しないで残す</button>
            <button type="button" className={`q5-pick ${choice === 'use' ? 'sel' : ''}`} onClick={() => { setChoice('use'); setDone(null); }} data-testid="r5-choice-use">冒険の買い物に使う</button>
          </div>
          <h3>理由</h3>
          <div className="row" style={{ flexWrap: 'wrap', gap: 6 }}>{REASONS.map((x) => <button type="button" key={x.id} className={`q5-pick ${reason === x.id ? 'sel' : ''}`} onClick={() => { setReason(x.id); setDone(null); }} data-testid={`r5-reason-${x.id}`}>{x.label}</button>)}</div>
          <textarea className="q5-text" maxLength={200} value={text} onChange={(e) => setText(e.target.value)} placeholder="（自由に）自分の言葉で理由を書こう。先生が読むよ（点数はつかない）" data-testid="r5-text" style={{ width: '100%', minHeight: 60, fontSize: 16 }} />
          {r.models.includes(choice) && (
            <>
              <h3>つぎの地域のあと、この事業の評価額はどうなると思う？</h3>
              <div className="row" style={{ gap: 6 }}>{PRED.map((p) => <button type="button" key={p.id} className={`q5-pick ${pred === p.id ? 'sel' : ''}`} onClick={() => { setPred(p.id); setDone(null); }} data-testid={`r5-pred-${p.id}`}>{p.label}</button>)}</div>
              {!r.next && <div className="q5-muted">今回の範囲（第3ステージまで）では、このあと評価額は変わらない。予想は記録として残るよ。</div>}
            </>
          )}
          <div className="row" style={{ justifyContent: 'space-between', marginTop: 8 }}>
            <span className="q5-muted" data-testid="r5-block">{block ?? '記録できるよ'}</span>
            <Btn variant="gold" disabled={!!block || !!done} onClick={save} testId="r5-save">この判断を記録する</Btn>
          </div>
        </div>
        {done && (
          <>
            <Msg kind="ok" testId="r5-done">記録した！ 理由の見直しポイント（もうけたかどうかでは評価しないよ）：<br />{done.notes.map((x) => `・${x}`).join('　')}</Msg>
            <div className="row" style={{ justifyContent: 'flex-end' }}>{r.models.includes(choice) ? <Btn variant="gold" onClick={() => openScreen('invest', g.ui.overlayParams.stage ? { from: 'afterClear', stage: g.ui.overlayParams.stage } : {})} testId="r5-to-invest">投資の画面へ（買うかは自分で決める）</Btn> : <Btn onClick={back} testId="r5-back">もどる</Btn>}</div>
          </>
        )}
        <Hint5 id="invest" />
        {history.length > 0 && (
          <div className="q5-card" data-testid="r5-history">
            <h3>これまでの判断と、その後</h3>
            {history.map((h, i) => {
              const ch = MODEL_MAP[h.choice] ? actualChange(h.round, h.choice) : null;
              const cleared = ROUND_MAP[h.round]?.next ? g.save.stages[ROUND_MAP[h.round].next!] === 'cleared' : false;
              return (
                <div key={i} style={{ fontSize: 15, fontWeight: 800, borderTop: i ? '2px dashed #c9d6e8' : undefined, padding: '4px 0' }} data-testid={`r5-h-${i}`}>
                  {h.round}：{MODEL_MAP[h.choice]?.name ?? (h.choice === 'save' ? '残した' : '使った')}／予想 {PRED.find((p) => p.id === h.pred)?.label ?? '—'}
                  {ch && cleared && <>　→ 結果 {ch.pct >= 0 ? '+' : ''}{ch.pct}%（{ch.news}）{predOf(ch.pct) === h.pred ? '予想どおり' : '予想とちがった。どの情報を見落としていた？'}</>}
                  {ch && !cleared && <span className="q5-muted">　→ つぎの地域を救うと結果がわかる</span>}
                </div>
              );
            })}
          </div>
        )}
      </div></div>
    </div>
  );
}
