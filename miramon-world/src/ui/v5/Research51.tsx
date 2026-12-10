// v5.1 investment research screen: one business, information that pulls both ways, the child's own judgement.
// Sort cards → connect "customers/sales" and "costs" → unknowns → range → none / part / more → reason → record.
// Judgement quality is shown at once; profit or loss (with a possible surprise) only after the next region — separately.
import { useState } from 'react';
import { Btn, MonImg, useGame } from '../components/common';
import { Art, hasOfficialArt } from '../components/Art';
import { sfx } from '../../core/audio';
import { openScreen, saveNow } from '../../core/engine';
import { store } from '../../core/store';
import { MODEL_MAP } from '../../core/rules/invest';
import { v5 } from '../../core/v5/state';
import { REASONS, ROUND_MAP } from '../../core/v5/research';
import { AMOUNT_LABEL, TYPE_LABEL, caseOf, caseOutcome, casesFor, decisionBlock, judgeQuality, predFromRange, type Amount, type Decision, type InfoType, type Quality } from '../../core/v5/research51';
import { Hint5, Msg, Stepper } from './common5';
import { recordAttempt } from './questKit';

const short = (m: string) => MODEL_MAP[m]?.name.replace(/^.*「|」.*$/g, '') ?? m;

export function Research51({ round, back }: { round: string; back: () => void }) {
  const g = useGame();
  const cases = casesFor(round);
  const [model, setModel] = useState('');
  const c = model ? caseOf(round, model) : undefined;
  const [d, setD] = useState<Decision>({ tags: {}, sales: '', cost: '', unknowns: [], range: [0, 0], amount: 'none', reason: '' });
  const [text, setText] = useState('');
  const [quality, setQuality] = useState<Quality[] | null>(null);
  const set = (p: Partial<Decision>) => { setD({ ...d, ...p }); setQuality(null); };
  const history = (g.save.v5?.research ?? []).filter((h) => h.v51);
  const block = c ? decisionBlock(c, d) : 'しらべる事業をえらぼう';
  const record = () => {
    if (!c || block) return;
    const q = judgeQuality(c, d);
    const ok = q.filter((x) => x.ok).map((x) => x.id);
    const tagsOk = c.cards.filter((x) => d.tags[x.id] === x.type).length;
    const choice = d.amount === 'none' ? 'save' : c.model;
    store.setSave((s) => {
      v5(s).research.push({ at: Date.now(), round, picks: {}, key: d.sales, reason: text ? `${d.reason}｜${text.slice(0, 200)}` : d.reason, choice, pred: predFromRange(d.range), reasonScore: Math.min(3, Math.floor(ok.length / 2)), v51: { model: c.model, sales: d.sales, cost: d.noCost ? 'none' : d.cost, unknowns: d.unknowns, range: d.range, amount: d.amount, quality: ok, tagsOk } });
      v5(s).research = v5(s).research.slice(-20);
    });
    recordAttempt({ kind: 'invest', scenarioId: `invest:${round}@${c.model}`, planIds: [d.sales, d.noCost ? 'no-cost' : d.cost, `amount:${d.amount}`], evidenceIds: [d.sales, d.cost].filter(Boolean), predictedRange: d.range, actualMetrics: { value: '—', quality: ok.length }, selectedReason: d.reason, hintPrefix: 'invest' });
    saveNow(); sfx('ok'); setQuality(q);
  };
  const card = (id: string) => c?.cards.find((x) => x.id === id);
  return (
    <div className="q5-main" data-testid="r51">
      {hasOfficialArt('v5.research.news') && <div className="v51-r-banner"><Art slot="v5.research.news" fit="cover" style={{ width: '100%', height: '100%', position: 'absolute', inset: 0 }} /><b>コインモンの調べ学習：同じ事業に、よい知らせと心配な知らせ</b></div>}
      <div className="q5-card">
        <h3>どの事業を調べる？（架空のミラモン事業・学習用の数値）</h3>
        <div className="row" style={{ gap: 8, flexWrap: 'wrap' }}>
          {cases.map((x) => <button type="button" key={x.model} className={`q5-pick ${model === x.model ? 'sel' : ''}`} onClick={() => { sfx('click'); setModel(x.model); setD({ tags: {}, sales: '', cost: '', unknowns: [], range: [0, 0], amount: 'none', reason: '' }); setQuality(null); }} data-testid={`r51-case-${x.model}`}><MonImg id={MODEL_MAP[x.model].monster as never} style={{ height: 40 }} />{MODEL_MAP[x.model].name}</button>)}
        </div>
      </div>
      {c && (
        <>
          <div className="q5-card">
            <h3>① 情報カードを分けよう：事実？ 予報？ 意見？ うわさ？ ／ ② 2枚を「売上」と「費用」につなごう</h3>
            <div className="v51-r-cards">
              {c.cards.map((x) => (
                <div key={x.id} className={`v51-r-card ${d.sales === x.id ? 'to-sales' : ''} ${d.cost === x.id ? 'to-cost' : ''}`} data-testid={`r51-card-${x.id}`}>
                  <div style={{ fontWeight: 900, fontSize: 15 }}>{x.text}{x.est && <small className="q5-muted">（{x.est}）</small>}</div>
                  <div className="row" style={{ gap: 4, flexWrap: 'wrap' }}>
                    {(Object.keys(TYPE_LABEL) as InfoType[]).map((t) => <button type="button" key={t} className={`v51-r-tag ${d.tags[x.id] === t ? 'on' : ''}`} onClick={() => { sfx('click'); set({ tags: { ...d.tags, [x.id]: t } }); }} data-testid={`r51-tag-${x.id}-${t}`}>{TYPE_LABEL[t]}</button>)}
                  </div>
                  <div className="row" style={{ gap: 4 }}>
                    <button type="button" className={`v51-r-link sales ${d.sales === x.id ? 'on' : ''}`} onClick={() => { sfx('link'); set({ sales: d.sales === x.id ? '' : x.id, cost: d.cost === x.id ? '' : d.cost }); }} data-testid={`r51-sales-${x.id}`}>→ お客さん・売上</button>
                    <button type="button" className={`v51-r-link cost ${d.cost === x.id ? 'on' : ''}`} onClick={() => { sfx('link'); set({ cost: d.cost === x.id ? '' : x.id, sales: d.sales === x.id ? '' : d.sales, noCost: false }); }} data-testid={`r51-cost-${x.id}`}>→ 費用</button>
                  </div>
                </div>
              ))}
            </div>
            <div className="v51-r-chain" data-testid="r51-chain">
              <span className="node biz">{short(c.model)}</span>
              <span className="col" style={{ gap: 6 }}>
                <span className="node sales">お客さん・売上：{card(d.sales)?.est ?? (d.sales ? '？' : 'カードをつなごう')}</span>
                <span className="node cost">費用：{d.noCost ? '情報なし' : card(d.cost)?.est ?? (d.cost ? '？' : 'カードをつなごう')}</span>
              </span>
              <span className={`v51-r-scale ${d.sales && (d.cost || d.noCost) ? 'ready' : ''}`} data-testid="r51-scale"><i /><b>利益は？</b><small>{d.sales && d.cost ? '売上もふえ、費用もふえる。どちらが大きいかは まだ分からない' : d.sales && d.noCost ? '費用の情報がない＝費用が変わらないとは限らない' : ''}</small></span>
            </div>
            {!c.cards.some((x) => x.side === 'cost') && <button type="button" className={`q5-pick ${d.noCost ? 'sel' : ''}`} onClick={() => set({ noCost: !d.noCost, cost: '' })} data-testid="r51-nocost">費用の情報はない</button>}
          </div>
          <div className="q5-card">
            <h3>③ まだ分からないことは？（いくつでも）</h3>
            <div className="row" style={{ gap: 6, flexWrap: 'wrap' }}>{c.unknowns.map((u) => { const on = d.unknowns.includes(u.id); return <button type="button" key={u.id} className={`q5-pick ${on ? 'sel' : ''}`} onClick={() => set({ unknowns: on ? d.unknowns.filter((x) => x !== u.id) : [...d.unknowns, u.id] })} data-testid={`r51-unk-${u.id}`}>{u.text}</button>; })}</div>
            <h3>④ つぎの地域のあと、評価額はどれくらい変わる？（幅で予想）</h3>
            <div className="row" style={{ gap: 10, alignItems: 'center', flexWrap: 'wrap' }}>
              <span>下は</span><Stepper value={d.range[0]} onChange={(n) => set({ range: [n, d.range[1]] })} step={5} min={-40} max={40} unit="%" testId="r51-lo" />
              <span>上は</span><Stepper value={d.range[1]} onChange={(n) => set({ range: [d.range[0], n] })} step={5} min={-40} max={40} unit="%" testId="r51-hi" />
            </div>
            <div className="v51-r-axis" data-testid="r51-axis"><i style={{ left: `${((Math.min(...d.range) + 40) / 80) * 100}%`, width: `${(Math.abs(d.range[1] - d.range[0]) / 80) * 100}%` }} /><em style={{ left: '50%' }}>0</em></div>
            {!ROUND_MAP[round]?.next && <div className="q5-muted">第3ステージまでの範囲では、このあとの結果は出ない。予想として残すよ。</div>}
            <h3>⑤ どうする？</h3>
            <div className="row" style={{ gap: 6, flexWrap: 'wrap' }}>{(Object.keys(AMOUNT_LABEL) as Amount[]).map((a) => <button type="button" key={a} className={`q5-pick ${d.amount === a ? 'sel' : ''}`} onClick={() => set({ amount: a })} data-testid={`r51-amt-${a}`}>{AMOUNT_LABEL[a]}</button>)}</div>
            <h3>⑥ 理由</h3>
            <div className="row" style={{ flexWrap: 'wrap', gap: 6 }}>{REASONS.map((x) => <button type="button" key={x.id} className={`q5-pick ${d.reason === x.id ? 'sel' : ''}`} onClick={() => set({ reason: x.id })} data-testid={`r51-reason-${x.id}`}>{x.label}</button>)}</div>
            <textarea className="q5-text" maxLength={200} value={text} onChange={(e) => setText(e.target.value)} placeholder="（自由に）自分の言葉で。先生が読むよ（点数はつかない）" data-testid="r51-text" style={{ width: '100%', minHeight: 56, fontSize: 16 }} />
            <div className="row" style={{ justifyContent: 'space-between', marginTop: 8 }}>
              <span className="q5-muted" data-testid="r51-block">{block ?? '記録できるよ'}</span>
              <Btn variant="gold" disabled={!!block || !!quality} onClick={record} testId="r51-save">この判断を記録する</Btn>
            </div>
          </div>
          {quality && (
            <div className="q5-card" data-testid="r51-quality">
              <h3>判断のしかた（もうかったかどうかとは別に見るよ）</h3>
              {quality.map((q) => <div key={q.id} className={`v51-r-q ${q.ok ? 'ok' : 'todo'}`} data-testid={`r51-q-${q.id}`}><b>{q.ok ? '✓' : '△'} {q.label}</b><small>{q.note}</small></div>)}
              <Msg kind="info" testId="r51-later">結果（評価額の変化）は、つぎの地域を救ったあとに「これまでの判断と、その後」でわかる。予想外のことが起きることもある。</Msg>
              <div className="row" style={{ justifyContent: 'flex-end', gap: 8 }}>
                {d.amount !== 'none' ? <Btn variant="gold" onClick={() => openScreen('invest', g.ui.overlayParams.stage ? { from: 'afterClear', stage: g.ui.overlayParams.stage } : {})} testId="r5-to-invest">投資の画面へ（いくら買うかは自分で決める）</Btn> : <Btn onClick={back} testId="r5-back">もどる</Btn>}
              </div>
            </div>
          )}
        </>
      )}
      {history.length > 0 && (
        <div className="q5-card" data-testid="r51-history">
          <h3>これまでの判断と、その後</h3>
          <table className="v51-log-table"><thead><tr><th>いつ</th><th>事業</th><th>判断のしかた</th><th>予想の幅</th><th>結果（損益）</th></tr></thead>
            <tbody>{history.map((h, i) => {
              const cs = caseOf(h.round, h.v51!.model);
              const out = cs ? caseOutcome(cs) : null;
              const cleared = ROUND_MAP[h.round]?.next ? g.save.stages[ROUND_MAP[h.round].next!] === 'cleared' : false;
              const inRange = out ? out.pct >= h.v51!.range[0] && out.pct <= h.v51!.range[1] : false;
              return (
                <tr key={i} data-testid={`r51-h-${i}`}>
                  <td>{h.round}</td><td>{short(h.v51!.model)}／{AMOUNT_LABEL[h.v51!.amount as Amount] ?? h.v51!.amount}</td>
                  <td>{h.v51!.quality.length}/6 できた</td><td>{h.v51!.range[0]}〜{h.v51!.range[1]}%</td>
                  <td>{!out ? 'このあとは まだ分からない' : !cleared ? 'つぎの地域を救うとわかる' : <>{out.pct >= 0 ? '+' : ''}{out.pct}%（{inRange ? '幅の中' : '幅の外'}）{out.surprise && <><br /><small>予想外：{out.surprise}</small></>}</>}</td>
                </tr>
              );
            })}</tbody></table>
        </div>
      )}
      <Hint5 id="invest" />
    </div>
  );
}
