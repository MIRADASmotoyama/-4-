// v5 Mira-Link experiments: understand the two abilities → predict → run the same plan with / without the link
// (numbers from the region models) → discover → where it helps in quests → real world → battle move.
// Used when a link is first discovered in the lab (replaces the 1-question quiz) and as a notebook of all 13 links.
import { useState } from 'react';
import { Btn, CloseBtn, MonImg, Panel, useGame } from '../components/common';
import { sfx } from '../../core/audio';
import { closeOverlay, saveNow } from '../../core/engine';
import { store } from '../../core/store';
import { MONSTER_MAP } from '../../content/monsters';
import { TECH_MAP } from '../../content/techs';
import { REGION_NAME } from '../../core/region';
import type { MonsterId } from '../../core/types';
import { LINK_SPECS, LINK_SPEC_MAP, PRED_OPTS } from '../../core/v5/links5';
import { LINK_CONDS, experimentAt, linkConclusion } from '../../core/v5/links51';
import { recordAttempt } from './questKit';
import { v5 } from '../../core/v5/state';
import { Msg } from './common5';

export function LinkExperiment({ id, onDone, onCancel, doneLabel = 'この技術を登録する' }: { id: string; onDone: () => void; onCancel?: () => void; doneLabel?: string }) {
  const g = useGame();
  const l = LINK_SPEC_MAP[id];
  const t = TECH_MAP[id];
  const conds = LINK_CONDS[id] ?? [];
  const tried = Object.keys(g.save.v5?.linkExp?.[id] ?? {});
  const [cond, setCond] = useState<string>(conds.find((c) => !tried.includes(c.id))?.id ?? conds[0]?.id);
  const [pred, setPred] = useState<string | null>(null);
  const [ran, setRan] = useState<string | null>(null);
  const [learn, setLearn] = useState(false);
  if (!l || !conds.length) return null;
  const c = conds.find((x) => x.id === cond)!;
  const ex = experimentAt(id, cond);
  const mons = (t?.monsters ?? []) as MonsterId[];
  const max = Math.max(1, ex.without, ex.with);
  const run = () => {
    sfx('link');
    store.setSave((s) => {
      const st = v5(s);
      if (!st.lab[id]) st.lab[id] = { pred: pred!, ok: pred === ex.better, at: Date.now() };
      (st.linkExp[id] ??= {})[cond] = { with: ex.with, without: ex.without, at: Date.now() };
    });
    recordAttempt({ kind: 'link', scenarioId: `link:${id}@${cond}`, planIds: [l.card], evidenceIds: [], predictedBottleneck: pred!, hintPrefix: `link.${id}`, actualMetrics: { value: ex.with, without: ex.without, better: ex.better } });
    setRan(cond);
  };
  const triedNow = [...new Set([...tried, ...(ran ? [ran] : [])])];
  const concl = linkConclusion(id, triedNow);
  return (
    <div className="q5-card" data-testid="link5-exp" data-link={id} style={{ maxWidth: 940, margin: '0 auto' }}>
      {onCancel && <CloseBtn onClick={onCancel} />}
      <h3>ミラリンク実験：{t?.name ?? id}</h3>
      <div className="row" style={{ gap: 10, alignItems: 'center' }}>
        {mons.map((m) => <div key={m} className="col" style={{ alignItems: 'center' }}><MonImg id={m} style={{ height: 80 }} /><small style={{ fontWeight: 900 }}>{MONSTER_MAP[m]?.name}：{MONSTER_MAP[m]?.fieldSkill}</small></div>)}
        <div style={{ flex: 1, fontWeight: 900, fontSize: 18 }}>{l.meaning}</div>
      </div>
      {!learn && (
        <>
          <div className="q5-prompt" data-testid="link5-q" style={{ fontSize: 19 }}>{l.question}<br /><span className="q5-muted" style={{ fontSize: 15 }}>{REGION_NAME[l.region]}で、同じ作戦にリンクを「足す／足さない」でくらべる。<b>条件を変えて2回以上</b>ためそう。</span></div>
          <div className="row" style={{ gap: 6, flexWrap: 'wrap' }} data-testid="link5-conds">
            {conds.map((x) => <button type="button" key={x.id} className={`q5-pick ${cond === x.id ? 'sel' : triedNow.includes(x.id) ? 'ok' : ''}`} onClick={() => { sfx('click'); setCond(x.id); setPred(null); }} data-testid={`link5-cond-${x.id}`}>{x.label}{triedNow.includes(x.id) ? ' ✓' : ''}<small>{x.text}</small></button>)}
          </div>
          {ran !== cond ? (
            <>
              <div style={{ fontWeight: 900 }}>「{c.label}」で、{ex.measure}は リンクを足すと？</div>
              <div className="row" style={{ gap: 6 }}>{PRED_OPTS.map((o) => <button type="button" key={o.id} className={`q5-pick ${pred === o.id ? 'sel' : ''}`} onClick={() => { sfx('click'); setPred(o.id); }} data-testid={`link5-pred-${o.id}`}>{o.label}</button>)}</div>
              <div className="row" style={{ justifyContent: 'flex-end' }}><Btn variant="gold" disabled={!pred} onClick={run} testId="link5-run">この条件で実験する</Btn></div>
            </>
          ) : (
            <>
              <div className="q5-bars" style={{ height: 140 }} data-testid="link5-bars">
                {[{ k: 'without', label: 'リンクなし', v: ex.without, c: '#c9d6e8' }, { k: 'with', label: 'リンクあり', v: ex.with, c: '#ffd23f' }].map((x) => (
                  <div key={x.k} className="col"><div className="bar" style={{ height: `${(x.v / max) * 100}%`, background: x.c, width: '60%' }} /><span>{x.label}：{x.v}{ex.unit}</span></div>
                ))}
              </div>
              <Msg kind={pred === ex.better ? 'ok' : 'info'} testId="link5-res">「{c.label}」：{ex.measure} {ex.without}{ex.unit} → {ex.with}{ex.unit}（{ex.lowerBetter ? '少ないほどよい' : '多いほどよい'}）。リンクの費用 {ex.cost}ミラ・維持費 {ex.upkeep >= 0 ? '+' : ''}{ex.upkeep}。{pred === ex.better ? '予想どおり。' : `予想は「${PRED_OPTS.find((o) => o.id === pred)?.label}」だった。`}{ex.better === 'same' ? 'この条件では、リンクを足しても変わらなかった。' : ''}</Msg>
            </>
          )}
          <table className="v51-log-table" data-testid="link5-table"><thead><tr><th>条件</th><th>リンクなし</th><th>リンクあり</th><th>費用・維持費</th></tr></thead>
            <tbody>{conds.filter((x) => triedNow.includes(x.id)).map((x) => { const r = experimentAt(id, x.id); return <tr key={x.id}><td>{x.label}</td><td>{r.without}{r.unit}</td><td><b>{r.with}{r.unit}</b></td><td>{r.cost}ミラ・{r.upkeep >= 0 ? '+' : ''}{r.upkeep}</td></tr>; })}</tbody></table>
          {concl ? <Msg kind="info" testId="link5-concl">{concl}</Msg> : <small className="q5-muted">ほかの条件もためすと、わかったことがまとまる（あと {2 - triedNow.length} つ）。</small>}
          {concl && <div className="row" style={{ justifyContent: 'flex-end' }}><Btn variant="blue" onClick={() => setLearn(true)} testId="link5-learn">わかったことを見る</Btn></div>}
        </>
      )}
      {learn && (
        <>
          <div className="q5-card" data-testid="link5-learned">
            <div><b>くらべてわかったこと：</b>{concl}</div>
            <div><b>探究ミッションでの効果：</b>{l.questEffect}</div>
            <div><b>現実の世界では：</b>{l.real}</div>
            <div><b>ボス戦では：</b>{l.battle}</div>
            <div className="q5-muted" style={{ fontSize: 14 }}>ミラリンクは使わなくてもクリアできる。そのときの弱いところと費用を見て、使うか決めよう。</div>
          </div>
          <div className="row" style={{ justifyContent: 'flex-end' }}><Btn variant="gold" onClick={() => { saveNow(); onDone(); }} testId="link5-done">{doneLabel}</Btn></div>
        </>
      )}
    </div>
  );
}

/** Notebook of all 13 links: discovered ones can be re-run; others show which two abilities might combine. */
export function Links5Screen() {
  const g = useGame();
  const [open, setOpen] = useState<string | null>(null);
  const lab = g.save.v5?.lab ?? {};
  return (
    <div className="screen mission5" data-testid="links5">
      <div className="q5-head"><span className="q5-title">ミラリンク実験ノート（{g.save.techs.filter((t) => LINK_SPEC_MAP[t]).length}/13）</span></div>
      <CloseBtn onClick={() => closeOverlay()} />
      <div className="q5-body"><div className="q5-main">
        {open ? <LinkExperiment id={open} onDone={() => setOpen(null)} onCancel={() => setOpen(null)} doneLabel="ノートにもどる" /> : (
          <div className="q5-grid" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))' }}>
            {LINK_SPECS.map((l) => {
              const known = g.save.techs.includes(l.id);
              const t = TECH_MAP[l.id];
              return (
                <Panel key={l.id} style={{ padding: 10 }}>
                  <div style={{ fontWeight: 900, fontSize: 18 }}>{known ? t?.name : '？？？'}</div>
                  <div className="q5-muted" style={{ fontSize: 14 }}>{known ? l.meaning : `${(t?.monsters ?? []).map((m) => MONSTER_MAP[m as MonsterId]?.fieldSkill).join(' ＋ ')} を組み合わせると…？`}</div>
                  {known && <div style={{ fontSize: 14, fontWeight: 800 }}>{Object.keys(g.save.v5?.linkExp?.[l.id] ?? {}).length ? `ためした条件 ${Object.keys(g.save.v5?.linkExp?.[l.id] ?? {}).length}/${LINK_CONDS[l.id]?.length ?? 0}` : lab[l.id] ? '前の版で1回実験した' : 'まだ実験していない'}</div>}
                  {known && <Btn onClick={() => setOpen(l.id)} testId={`links5-open-${l.id}`}>実験する</Btn>}
                </Panel>
              );
            })}
          </div>
        )}
      </div></div>
    </div>
  );
}
