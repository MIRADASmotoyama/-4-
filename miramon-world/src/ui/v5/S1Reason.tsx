// v5.1 第1地域：推理ボード。矢印を引いたら「根拠の記録」と「確信度」をえらぶ。色ですぐ正誤を出さず、
// 「検証」で 説明できる／まだ情報不足／別の可能性 を返す。情報不足なら調べる場所を示して追加調査へ。
import { useState } from 'react';
import { Btn } from '../components/common';
import { sfx } from '../../core/audio';
import { S1_CONFLICTS, S1_DATA, S1_MAP_CARDS, S1_TESTIMONY } from '../../core/v5/s1';
import { SITE_INFO, VERDICT_LABEL, cardTitle, checkBoard, mapCardText, type Arrow51, type SiteId, type Verdict51 } from '../../core/v5/s1field';
import { Hint5, Msg } from './common5';

const POS: Record<string, [number, number]> = {
  rain: [9, 14], water: [33, 14], labor: [9, 40], grow: [57, 26], cold: [9, 66], spoil: [33, 66], ugly: [33, 90], few: [74, 52], price: [91, 26], cantbuy: [91, 80], eatmore: [60, 88],
};
const VCOL: Record<Verdict51, string> = { explained: '#2f9e44', needInfo: '#f08c00', needPick: '#f08c00', alternative: '#e03131', held: '#8a93a8' };
const VICON: Record<Verdict51, string> = { explained: '◎', needInfo: '？', needPick: '？', alternative: '×', held: '…' };
export const HYPOS = [
  { id: 'farm', label: '畑でつくる量が少ない' },
  { id: 'store', label: '倉庫で傷んでいる' },
  { id: 'truck', label: 'トラックが足りない' },
  { id: 'market', label: '市場ですてている' },
  { id: 'eat', label: 'みんなが前よりたくさん食べる' },
];

export function S1Reason({ found, talked, arrows, settled, hypo, hypoAfter, checks, onArrows, onSettle, onHypoAfter, onCheck, onField, onNext }: {
  found: string[]; talked: string[]; arrows: Arrow51[]; settled: string[]; hypo?: string; hypoAfter?: string; checks: number;
  onArrows: (a: Arrow51[]) => void; onSettle: (c: string) => void; onHypoAfter: (h: string) => void; onCheck: () => void; onField: (s?: SiteId) => void; onNext: () => void;
}) {
  const [from, setFrom] = useState<string | null>(null);
  const [sel, setSel] = useState<number | null>(arrows.length ? arrows.length - 1 : null);
  const [shown, setShown] = useState<string | null>(null); // JSON of the arrows at the last verification
  const [claim, setClaim] = useState<Record<string, string>>({});
  const chk = checkBoard(arrows, [...found, ...talked]);
  const key = JSON.stringify(arrows);
  const verified = shown === key;
  const W = 820; const H = 360;
  const tapNode = (id: string) => {
    if (!from) { setFrom(id); sfx('click'); return; }
    if (from === id) { setFrom(null); return; }
    const i = arrows.findIndex((a) => a.from === from && a.to === id);
    if (i >= 0) { setSel(i); setFrom(null); return; }
    sfx('link');
    const next = [...arrows, { from, to: id }].slice(-24);
    onArrows(next);
    setSel(next.length - 1);
    setFrom(null);
  };
  const edit = (i: number, f: (a: Arrow51) => Arrow51) => onArrows(arrows.map((a, j) => (j === i ? f(a) : a)));
  const evCards = [...S1_DATA.filter((d) => found.includes(d.id)).map((d) => ({ id: d.id, t: d.title, kind: '記録' })), ...S1_TESTIMONY.filter((t) => talked.includes(t.id)).map((t) => ({ id: t.id, t: t.who, kind: '証言' }))];
  const a = sel !== null ? arrows[sel] : undefined;
  const verify = () => { sfx(chk.ready ? 'ok' : 'click'); setShown(key); onCheck(); };
  return (
    <div className="v51-reason">
      <div className="q5-prompt" style={{ fontSize: 21 }}>原因 → 結果 の矢印を引いて、それぞれの「根拠」をえらぼう。えらび終わったら「検証」。</div>
      <div className="row" style={{ gap: 12, alignItems: 'flex-start' }}>
        <div className="q5-map" style={{ width: W, height: H, flex: 'none' }} data-testid="s1-board">
          <svg width={W} height={H}>
            <defs>{Object.entries(VCOL).map(([k, c]) => <marker key={k} id={`v51-${k}`} viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0 L10 5 L0 10 z" fill={c} /></marker>)}</defs>
            {arrows.map((ar, i) => {
              const [x1, y1] = POS[ar.from] ?? [0, 0]; const [x2, y2] = POS[ar.to] ?? [0, 0];
              const X1 = (x1 / 100) * W, Y1 = (y1 / 100) * H, X2 = (x2 / 100) * W, Y2 = (y2 / 100) * H;
              const d = Math.hypot(X2 - X1, Y2 - Y1) || 1; const k = 70 / d;
              const ex = X2 - (X2 - X1) * k, ey = Y2 - (Y2 - Y1) * k * 0.4;
              const v: Verdict51 = verified ? chk.res[i].v : 'held';
              return <g key={i} data-testid={`s1-arrow-${ar.from}-${ar.to}`} data-verdict={verified ? v : 'unchecked'}>
                <line x1={X1} y1={Y1} x2={ex} y2={ey} stroke={VCOL[v]} strokeWidth={sel === i ? 8 : 5} strokeDasharray={verified && v === 'explained' ? undefined : '10 6'} markerEnd={`url(#v51-${v})`} />
                {verified && <text x={(X1 + ex) / 2} y={(Y1 + ey) / 2 - 6} fontSize={22} fontWeight={900} fill={VCOL[v]} textAnchor="middle">{VICON[v]}</text>}
                <line className="hit" x1={X1} y1={Y1} x2={ex} y2={ey} stroke="transparent" strokeWidth={24} onClick={() => { sfx('click'); setSel(i); }} />
              </g>;
            })}
          </svg>
          {S1_MAP_CARDS.map((c) => <button type="button" key={c.id} className={`q5-node ${c.kind === 'distractor' ? 'cause' : c.kind} ${from === c.id ? 'from' : ''}`} style={{ left: `${POS[c.id][0]}%`, top: `${POS[c.id][1]}%` }} onClick={() => tapNode(c.id)} data-testid={`s1-node-${c.id}`}>{c.text}</button>)}
        </div>
        <div className="q5-card v51-arrow-panel" style={{ flex: 1, minWidth: 0 }} data-testid="s1-arrow-panel">
          {!a ? <div className="q5-muted">カードを2つ順番にタップすると矢印になる。矢印をタップすると、ここで根拠をえらべる。</div> : (
            <>
              <b>{mapCardText(a.from)} → {mapCardText(a.to)}</b>
              <div className="q5-muted">この矢印の根拠は？（2つまで）</div>
              <div className="row" style={{ flexWrap: 'wrap', gap: 4 }}>
                {evCards.map((c) => {
                  const on = a.ev?.includes(c.id);
                  return <button type="button" key={c.id} className={`q5-pick v51-chip ${on ? 'sel' : ''}`} onClick={() => edit(sel!, (x) => ({ ...x, ev: on ? (x.ev ?? []).filter((y) => y !== c.id) : [...(x.ev ?? []), c.id].slice(-2) }))} data-testid={`s1-ev-${c.id}`}><small>{c.kind}</small>{c.t}</button>;
                })}
              </div>
              <div className="row" style={{ gap: 6, marginTop: 4 }}>
                <button type="button" className={`q5-pick v51-chip ${a.conf === 'sure' ? 'sel' : ''}`} onClick={() => edit(sel!, (x) => ({ ...x, conf: 'sure' }))} data-testid="s1-conf-sure">たしか</button>
                <button type="button" className={`q5-pick v51-chip ${a.conf === 'maybe' ? 'sel' : ''}`} onClick={() => edit(sel!, (x) => ({ ...x, conf: 'maybe' }))} data-testid="s1-conf-maybe">たぶん</button>
                <button type="button" className="q5-pick v51-chip" onClick={() => { onArrows(arrows.filter((_, j) => j !== sel)); setSel(null); }} data-testid="s1-arrow-del">矢印を消す</button>
              </div>
              {verified && sel !== null && chk.res[sel] && <Msg kind={chk.res[sel].v === 'explained' ? 'ok' : chk.res[sel].v === 'alternative' ? 'ng' : 'info'} testId="s1-arrow-verdict">{VICON[chk.res[sel].v]} {VERDICT_LABEL[chk.res[sel].v]}：{chk.res[sel].note}</Msg>}
            </>
          )}
        </div>
      </div>
      <div className="row" style={{ gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
        <Btn variant="blue" icon="scope" onClick={verify} disabled={!arrows.length} testId="s1-verify">検証する</Btn>
        {verified && <span className="chip" data-testid="s1-verify-sum">◎説明できる {chk.explained}・？情報不足 {chk.needInfo}・×別の可能性 {chk.alternative}・…保留 {chk.held}</span>}
        <Btn size="small" icon="map" onClick={() => onField()} testId="s1-more-field">調査にもどる</Btn>
      </div>
      {verified && (
        <Msg kind={chk.ready ? 'ok' : 'info'} testId="s1-board-status">
          「店に並ぶ量が少ない」まで記録で説明できた原因：{chk.rootsLinked.length}つ（{chk.rootsLinked.map(mapCardText).join('・') || 'まだない'}）。{chk.ready ? '原因は1つではなさそうだ。' : '3つ以上の原因を、説明できる矢印でつなげよう。'}
          {chk.res.filter((r) => r.v === 'needInfo' && r.site).slice(0, 1).map((r) => <span key="go">　<button type="button" className="q5-pick v51-chip" onClick={() => onField(r.site)} data-testid="s1-go-needed">「{SITE_INFO[r.site!].label}」を調べに行く</button></span>)}
        </Msg>
      )}
      <details className="q5-card" data-testid="s1-claims">
        <summary style={{ fontWeight: 900, cursor: 'pointer', minHeight: 44 }}>確かめたい話（話のくいちがい）を記録でたしかめる（任意）</summary>
        {S1_CONFLICTS.map((c) => {
          const done = settled.includes(c.id);
          return (
            <div key={c.id} style={{ marginTop: 6 }} data-testid={`s1-claim-${c.id}`}>
              <div style={{ fontWeight: 800 }}>{c.question}</div>
              {done ? <Msg kind="ok">{c.answer}</Msg> : (
                <div className="row" style={{ flexWrap: 'wrap', gap: 4 }}>
                  {S1_DATA.filter((d) => found.includes(d.id)).map((d) => <button type="button" key={d.id} className="q5-pick v51-chip" onClick={() => { if (c.settle.includes(d.id)) { sfx('ok'); onSettle(c.id); } else { sfx('click'); setClaim((m) => ({ ...m, [c.id]: `「${d.title}」では、この2人の話のどちらが正しいかは決めきれない。2人が話している「もの」の数字は？` })); } }} data-testid={`s1-settle-${c.id}-${d.id}`}>{cardTitle(d.id)}</button>)}
                </div>
              )}
              {!done && claim[c.id] && <Msg kind="info">{claim[c.id]}</Msg>}
            </div>
          );
        })}
      </details>
      {verified && chk.ready && (
        <div className="q5-card">
          <div style={{ fontWeight: 900 }}>最初の仮説は「{HYPOS.find((h) => h.id === hypo)?.label ?? '—'}」。調べたあとの考えは？</div>
          <div className="row" style={{ flexWrap: 'wrap', gap: 6 }}>
            {[{ id: 'many', label: '原因はいくつもある（流れの何か所かが弱い）' }, ...HYPOS.filter((h) => h.id !== 'eat')].map((h) => <button type="button" key={h.id} className={`q5-pick ${hypoAfter === h.id ? 'sel' : ''}`} onClick={() => onHypoAfter(h.id)} data-testid={`s1-after-${h.id}`}>{h.label}</button>)}
          </div>
        </div>
      )}
      <Hint5 id="s1.map" />
      <div className="row" style={{ justifyContent: 'space-between' }}>
        <span className="q5-muted">検証した回数 {checks}（回数は評価に使わない）</span>
        <Btn variant="gold" disabled={!verified || !chk.ready || !hypoAfter} onClick={onNext} testId="q5-next">物流ラインで作戦を立てる</Btn>
      </div>
    </div>
  );
}
