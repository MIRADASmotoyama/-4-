// v5.1 第1ステージ「消えた食料のなぞ」— 現地調査の探偵ゲーム ＋ 動く物流ライン。
// 市場の異変 → 地図の5地点を自由順で調査 → 推理ボード（矢印ごとに根拠→検証）→ 物流ラインで作戦・実行 → 結果 → 別の日（転用）→ 鍵。
import { useState } from 'react';
import { Btn } from '../components/common';
import { Art } from '../components/Art';
import { sfx } from '../../core/audio';
import { store } from '../../core/store';
import type { MonsterId } from '../../core/types';
import { S1_FUTURE, S1_NODE_LABEL, s1Evaluate, s1Simulate } from '../../core/v5/s1';
import type { SiteId } from '../../core/v5/s1field';
import { AFTER_PROBLEMS, S1_FUTURE_GOAL } from '../../core/v5/regionlinks';
import { Hint5, Msg, RegionLinkCards } from './common5';
import { giveKey, QuestShell, useQuest } from './questKit';
import { S1Field } from './S1Field';
import { HYPOS, S1Reason } from './S1Reason';
import { FlowLine } from './FlowLine';
import { S1Plan, S1Result, S1Transfer, marksOf } from './S1Plan';

const LABELS = ['市場の異変', '現地調査', '推理ボード', '物流ライン', '結果', '別の日', '発展（任意）'];

export function S1Quest() {
  const { g, q, set, reach } = useQuest('stage01');
  const hasKey = g.save.v4?.regions?.stage01 === 'planApproved' || !!g.save.v4?.approved?.stage01;
  const [cur, setCur] = useState(g.ui.overlayParams.adv && hasKey && q.plan.length ? 6 : Math.min(q.phase, 5));
  const [fieldAt, setFieldAt] = useState<SiteId | undefined>(undefined);
  const go = (n: number) => { sfx('click'); reach(n); setCur(n); };
  const owned = (id: string) => !!g.save.monsters[id as MonsterId] && !g.save.monsters[id as MonsterId]!.borrowed;
  const history = g.save.v5?.attempts ?? [];
  const add = (k: 'talked' | 'found' | 'visitOrder', id: string) => set((x) => { const l = (x[k] ??= []); if (!l.includes(id)) l.push(id); });
  return (
    <QuestShell stage="stage01" title="消えた食料のなぞ" labels={LABELS} cur={cur} reached={q.phase} onGo={setCur}>
      {cur === 0 && <Mystery hypo={q.hypo} onHypo={(h) => set((x) => { x.hypo = h; })} onNext={() => go(1)} />}
      {cur === 1 && <S1Field key={fieldAt ?? 'map'} start={fieldAt} talked={q.talked} found={q.found} visitOrder={q.visitOrder ?? []} firstWhy={q.firstWhy}
        onVisit={(s) => add('visitOrder', s)} onWhy={(w) => set((x) => { x.firstWhy = w; })} onTalk={(t) => add('talked', t)} onFind={(d) => add('found', d)} onNext={() => { setFieldAt(undefined); go(2); }} />}
      {cur === 2 && <S1Reason found={q.found} talked={q.talked} arrows={q.arrows} settled={q.settled} hypo={q.hypo} hypoAfter={q.hypoAfter} checks={q.checks ?? 0}
        onArrows={(a) => set((x) => { x.arrows = a; })} onSettle={(c) => set((x) => { if (!x.settled.includes(c)) x.settled.push(c); })} onHypoAfter={(h) => set((x) => { x.hypoAfter = h; })}
        onCheck={() => set((x) => { x.checks = (x.checks ?? 0) + 1; })} onField={(s) => { setFieldAt(s); setCur(1); }}
        onNext={() => { set((x) => { if (!x.discoveries.includes('food:many-causes')) x.discoveries.push('food:many-causes'); }); store.setSave((sv) => { sv.flags['s1.board'] = true; }); go(3); }} />}
      {cur === 3 && <S1Plan owned={owned} links={g.save.techs} found={q.found} plan={q.plan} runs={q.runs.length} onPlan={(p) => set((x) => { x.plan = p; })} onRan={() => go(4)} />}
      {cur === 4 && <S1Result plan={q.plan} lastRun={q.runs[q.runs.length - 1]} history={history} owned={owned} priority={q.priority} onPriority={(a) => set((x) => { x.priority = a; })} onRetry={() => setCur(3)} passed={q.passed} onNext={() => go(5)} />}
      {cur === 5 && <S1Transfer plan={q.plan} owned={owned} links={g.save.techs} transfer={q.transfer} history={history} hasKey={hasKey}
        onSave={(t) => set((x) => { x.transfer = t; })}
        onKey={() => { reach(6); const ev = s1Evaluate(q.plan); giveKey('stage01', q.plan, { 食べられる量: ev.flow.eaten, 費用: ev.flow.cost }, { transfer: q.transfer?.after ?? 0 }); }} />}
      {cur === 6 && <Future1 plan={q.plan} cleared={q.advanced.includes('future')} onClear={() => set((x) => { if (!x.advanced.includes('future')) x.advanced.push('future'); })} onEdit={() => setCur(3)} />}
    </QuestShell>
  );
}

function Mystery({ hypo, onHypo, onNext }: { hypo?: string; onHypo: (h: string) => void; onNext: () => void }) {
  return (
    <>
      <div className="row" style={{ gap: 12, alignItems: 'stretch' }}>
        <div className="v51-scene v51-mystery" data-testid="s1-mystery">
          <Art slot="v5.s1.site.market" fit="cover" />
          <div className="v51-shelf-meter" data-testid="s1-shelf-meter"><b>今日 市場に並んだ野菜</b><div><i style={{ width: '48%' }} /><em style={{ left: '100%' }}>必要 100人分</em></div><span>48人分</span></div>
          <div className="v51-price"><s>キャベツ 100ミラ</s><b>150ミラ</b></div>
        </div>
        <div className="q5-card" style={{ width: 300, flex: 'none' }}>
          <h3>なにが起きている？</h3>
          <div className="q5-muted">町の100人が食べる野菜が、48人分しか並んでいない。値段も上がった。食べ物は 畑 → 倉庫 → 配送センター → 市場 を通って届く。</div>
          <div style={{ fontWeight: 900, marginTop: 8 }}>いちばんの原因は、どこだと思う？</div>
          <div className="col" style={{ gap: 6, marginTop: 6 }}>{HYPOS.map((h) => <button type="button" key={h.id} className={`q5-pick ${hypo === h.id ? 'sel' : ''}`} onClick={() => { sfx('click'); onHypo(h.id); }} data-testid={`s1-hypo-${h.id}`}>{h.label}</button>)}</div>
        </div>
      </div>
      <Hint5 id="s1.hypo" />
      <div className="row" style={{ justifyContent: 'flex-end' }}><Btn variant="gold" disabled={!hypo} onClick={onNext} testId="q5-next">現地を調べに行く</Btn></div>
    </>
  );
}

/** Optional advanced problem after the key: the same plan in a harder year (more people, less rain). */
function Future1({ plan, cleared, onClear, onEdit }: { plan: string[]; cleared: boolean; onClear: () => void; onEdit: () => void }) {
  const p = AFTER_PROBLEMS.find((x) => x.id === 'ap_s1_future')!;
  const [ran, setRan] = useState(0);
  const f = s1Simulate(plan, S1_FUTURE);
  const ok = f.eaten >= S1_FUTURE_GOAL;
  return (
    <>
      <div className="q5-prompt">{p.title}：{p.text}</div>
      {!ran ? (
        <div className="row" style={{ gap: 8 }}>
          <Btn variant="gold" onClick={() => { setRan(1); if (ok) { sfx('fanfare'); onClear(); } else sfx('ng'); }} testId="s1-fut-run">今の作戦でためす</Btn>
          <Btn icon="back" onClick={onEdit} testId="s1-fut-edit">作戦を見直す</Btn>
        </div>
      ) : (
        <>
          <FlowLine f={f} play={ran} goal={S1_FUTURE_GOAL} title="未来の年の1日" marks={marksOf(plan)} />
          <Msg kind={ok ? 'ok' : 'ng'} testId="s1-fut-res">{ok ? `${f.eaten}人分 食べられた！ 水や品種、保存の工夫が、条件が悪い年のそなえになった。` : `${f.eaten}人分（目標 ${S1_FUTURE_GOAL}）。いちばん弱いのは「${S1_NODE_LABEL[f.bottleneck]}」。雨がへると、どこが先に足りなくなる？`}</Msg>
          <div className="row" style={{ gap: 8 }}><Btn onClick={() => setRan((r) => r + 1)} testId="s1-fut-again">もう一度</Btn><Btn icon="back" onClick={onEdit}>作戦を見直す</Btn></div>
        </>
      )}
      {cleared && <Msg kind="info" testId="s1-fut-cleared">発展ミッション クリアずみ</Msg>}
      <RegionLinkCards stage="stage01" />
    </>
  );
}
