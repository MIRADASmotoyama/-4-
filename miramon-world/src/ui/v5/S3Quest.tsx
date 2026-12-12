// v5.1 第3ステージ「あしたの電気を読め」— 病院からの連絡（戦闘なし）→ 町の施設のメーターを調べる → 制御室（予報と使用量の予測）→
// 計画して1日を時間ごとに動かす → 結果 → 雨で風のない日（転用）→ 鍵 → 嵐の決戦。時間制限なし。
import { useState } from 'react';
import { Btn } from '../components/common';
import { Art } from '../components/Art';
import { sfx } from '../../core/audio';
import { toast } from '../../core/engine';
import { store } from '../../core/store';
import type { MonsterId } from '../../core/types';
import { BLOCKS, BLOCK_LABEL, WEATHER, forecastScore, s3Evaluate, s3Simulate, s3Solved, type Block, type Facility, type WeatherId } from '../../core/v5/s3';
import { S3_MAIN, S3_SPOTS, S3_TRANSFER, firstShort } from '../../core/v5/s3day';
import type { Attempt } from '../../core/v5/attempts';
import { Hint5, Msg, RegionLinkCards, Stepper } from './common5';
import { AttemptLog } from './AttemptLog';
import { giveKey, QuestShell, recordAttempt, useQuest } from './questKit';
import { EarlyBoard, EarlyPuzzle } from '../v6/Early6';
import { CardTray3, S3Plan, S3Result, Timeline, cardLabel3 } from './S3Day';

const LABELS = ['病院からの連絡', '制御室', '推理ボード', '解決パズル', '計画', '1日を動かす', '雨で風のない日', '発展（任意）'];
const HYPOS = [{ id: 'more', label: '発電所をふやせば解決' }, { id: 'time', label: '時間によって足りなさがちがう' }, { id: 'waste', label: 'むだづかいが多い' }];

export function S3Quest() {
  const { g, q, set, reach } = useQuest('stage03');
  const hasKey = !!g.save.v4?.approved?.stage03;
  const [cur, setCur] = useState(g.ui.overlayParams.adv && hasKey && q.plan.length ? 7 : Math.min(q.phase, 6));
  const go = (n: number) => { sfx('click'); reach(n); setCur(n); };
  const owned = (id: string) => !!g.save.monsters[id as MonsterId] && !g.save.monsters[id as MonsterId]!.borrowed;
  const addFound = (ids: string[]) => set((x) => { for (const id of ids) if (!x.found.includes(id)) x.found.push(id); });
  const order = (q.order as Facility[] | undefined) ?? ['hospital', 'school', 'homes', 'factory'];
  const history = g.save.v5?.attempts ?? [];
  const planProps = { owned, links: g.save.techs, found: q.found, plan: q.plan, order, onPlan: (p: string[]) => set((x) => { x.plan = p; }), onOrder: (o: Facility[]) => set((x) => { x.order = o; }) };
  return (
    <QuestShell stage="stage03" title="あしたの電気を読め" labels={LABELS} cur={cur} reached={q.phase} onGo={setCur}>
      {cur === 0 && <Call found={q.found} hypo={q.hypo} onFound={addFound} onHypo={(h) => set((x) => { x.hypo = h; })} onNext={() => go(1)} />}
      {cur === 1 && <Control forecast={q.forecast ?? {}} onForecast={(f) => set((x) => { x.forecast = f; })} onNext={() => { addFound(['y_use', 'y_forecast']); store.setSave((s) => { s.flags['s3.board'] = true; }); go(2); }} />}
      {cur === 2 && <EarlyBoard id="stage03" backLabel="病院からの連絡（メーター）にもどる" onBack={() => setCur(0)} onDone={() => go(3)} />}
      {cur === 3 && <EarlyPuzzle id="stage03" hasKey={hasKey} onDone={() => go(4)} />}
      {cur === 4 && <S3Plan {...planProps} weather={S3_MAIN} onRan={() => go(5)} />}
      {cur === 5 && <S3Result key={q.runs.length} plan={q.plan} order={order} weather={S3_MAIN} run={q.runs.filter((r) => !r.scenario || r.scenario === S3_MAIN).slice(-1)[0]} history={history} priority={q.priority} onPriority={(a) => set((x) => { x.priority = a; })} onRetry={() => setCur(4)} onNext={() => go(6)} nextLabel="次へ：雨で風のない日でもためす" />}
      {cur === 6 && <S3Transfer {...planProps} transfer={q.transfer} history={history} hasKey={hasKey} onSave={(t) => set((x) => { x.transfer = t; })}
        onKey={() => { reach(7); const ev = s3Evaluate(q.plan, order, S3_MAIN); giveKey('stage03', q.plan, { 足りない電気: ev.day.short, 費用: ev.day.cost }, { order: order.join(','), transfer: q.transfer?.after ?? 0 }); }} />}
      {cur === 7 && <Advanced3 {...planProps} runs={q.runs} cleared={q.advanced} onClear={(w) => set((x) => { if (!x.advanced.includes(w)) x.advanced.push(w); })} history={history} />}
    </QuestShell>
  );
}

function Call({ found, hypo, onFound, onHypo, onNext }: { found: string[]; hypo?: string; onFound: (ids: string[]) => void; onHypo: (h: string) => void; onNext: () => void }) {
  const [said, setSaid] = useState<(typeof S3_SPOTS)[number] | null>(null);
  const meters = ['y_hospital', 'y_plant', 'u_homes', 'u_factory'].filter((x) => found.includes(x)).length;
  return (
    <>
      <div className="row" style={{ gap: 12, alignItems: 'stretch' }}>
        <div className="v51-scene v51-mystery" data-testid="s3-town">
          <Art slot="bg.voltmountain.before" fit="cover" />
          {S3_SPOTS.map((s) => (
            <button type="button" key={s.id} className={`v51-spot ${s.find ? 'record' : 'look'} ${s.find && found.includes(s.find) ? 'got' : ''}`} style={{ left: `${s.x}%`, top: `${s.y}%` }} onClick={() => { setSaid(s); if (s.find && !found.includes(s.find)) { sfx('clue'); onFound([s.find]); } else sfx('click'); }} data-testid={`s3-spot-${s.id}`}>
              <span>{s.label}</span>
            </button>
          ))}
          {said && <div className="v51-bubble" data-testid="s3-bubble"><span className="q5-tag">{said.find ? '記録' : '観察'}</span>{said.text}</div>}
        </div>
        <div className="q5-card" style={{ width: 300, flex: 'none' }}>
          <h3>病院からの連絡</h3>
          <div className="q5-muted">「夕方になると、病院の明かりがちらつくんです。このままだと、いつか止まってしまう……」町の施設のメーターを調べよう（{meters}/4）。</div>
          <div style={{ fontWeight: 900, marginTop: 8 }}>いちばんの原因は？（予想）</div>
          <div className="col" style={{ gap: 6, marginTop: 6 }}>{HYPOS.map((h) => <button type="button" key={h.id} className={`q5-pick ${hypo === h.id ? 'sel' : ''}`} onClick={() => { sfx('click'); onHypo(h.id); }} data-testid={`s3-hypo-${h.id}`}>{h.label}</button>)}</div>
        </div>
      </div>
      <Hint5 id="s3.call" steps={['病院はいつ電気を使う？', '発電所と、家・工場のメーターを見くらべよう。', '使う量が多い時間と、つくれる量を時間ごとにならべてみよう。', '発電所は一日中 40。使う量が 40 をこえる時間に、足りなくなる。']} />
      <div className="row" style={{ justifyContent: 'flex-end' }}><Btn variant="gold" disabled={!hypo || meters < 2} onClick={onNext} testId="q5-next">制御室へ行く</Btn></div>
      {meters < 2 && <small className="q5-muted">メーターを2つ以上調べてから、制御室へ行こう。</small>}
    </>
  );
}

function Control({ forecast, onForecast, onNext }: { forecast: Record<string, number>; onForecast: (f: Record<string, number>) => void; onNext: () => void }) {
  const [checked, setChecked] = useState(false);
  const sc = forecastScore(forecast as Partial<Record<Block, number>>);
  const all = BLOCKS.every((b) => forecast[b] !== undefined);
  return (
    <>
      <div className="row" style={{ gap: 10, alignItems: 'stretch' }}>
        <div className="v51-scene v51-ctrl" data-testid="s3-control"><Art slot="v5.s3.forecast" fit="cover" /><div className="v51-forecast-card"><b>あしたの予報</b>{WEATHER[S3_MAIN].forecast}</div></div>
        <div className="v51-scene v51-ctrl"><Art slot="v5.s3.grid" fit="cover" /><div className="v51-forecast-card"><b>町の電気のしくみ</b>つくる（発電）→ ためる（電池）→ 使う（施設）</div></div>
      </div>
      <div className="q5-card" data-testid="s3-forecast">
        <h3>あしたの町全体の使う量を、メーターから予測して制御室のボードに入れよう</h3>
        <div className="row" style={{ gap: 16, flexWrap: 'wrap' }}>{BLOCKS.map((b) => <span key={b} style={{ fontWeight: 900 }}>{BLOCK_LABEL[b]} <Stepper value={forecast[b] ?? null} onChange={(v) => { onForecast({ ...forecast, [b]: v }); setChecked(false); }} step={5} max={120} testId={`s3-fc-${b}`} /></span>)}</div>
        <Btn variant="blue" disabled={!all} onClick={() => { setChecked(true); sfx('ok'); }} testId="s3-fc-check">きのうの実際の記録とくらべる</Btn>
      </div>
      {checked && (
        <div className="q5-bars" data-testid="s3-fc-bars">
          {sc.map((x) => (
            <div key={x.block} className="col">
              <div className="row" style={{ alignItems: 'flex-end', gap: 4, height: '100%', width: '100%' }}>
                <div className="bar" style={{ height: `${x.pred}%`, background: '#ffd23f', flex: 1 }} title="予測" />
                <div className="bar" style={{ height: `${x.real}%`, background: '#4aa3ff', flex: 1 }} title="記録" />
              </div>
              <span>{BLOCK_LABEL[x.block]}：予測{x.pred}／記録{x.real}{x.close ? ' ◎' : ''}</span>
            </div>
          ))}
        </div>
      )}
      {checked && <Msg kind="info" testId="s3-fc-msg">黄色が予測、青が記録。{sc.filter((x) => x.close).length}/4 の時間帯が ほぼ予測どおり（±10）。発電所は一日中 40。40 をこえる時間はどこ？</Msg>}
      <Hint5 id="s3.forecast" />
      <div className="row" style={{ justifyContent: 'flex-end' }}><Btn variant="gold" disabled={!checked} onClick={onNext} testId="q5-next">あしたの計画を立てる</Btn></div>
    </>
  );
}

type Tr = { pred: number; same: number; changed?: string[]; after?: number; done: boolean };
function S3Transfer({ plan, order, owned, links, transfer, history, hasKey, onSave, onKey }: {
  plan: string[]; order: Facility[]; owned: (id: string) => boolean; links: string[]; transfer?: Tr; history: Attempt[]; hasKey: boolean; onSave: (t: Tr) => void; onKey: () => void;
}) {
  const w = S3_TRANSFER.weather;
  const [pred, setPred] = useState<number | null>(null);
  const [mine, setMine] = useState<string[]>(plan);
  const [shown, setShown] = useState(4);
  const same = s3Simulate(plan, w, order);
  const after = s3Simulate(mine, w, order);
  const changed = [...mine.filter((x) => !plan.includes(x)), ...plan.filter((x) => !mine.includes(x))];
  const stage = !transfer ? 0 : !transfer.done ? 1 : 2;
  const runSame = () => { sfx('fanfare'); setShown(4); onSave({ pred: pred!, same: same.short, done: false }); recordAttempt({ kind: 'transfer', scenarioId: `stage03@${w}`, planIds: [...plan], evidenceIds: [], predictedValue: pred!, hintPrefix: 's3.', actualMetrics: { value: same.short, jam: firstShort(same) ?? 'none' } }); };
  const runAfter = () => { sfx('fanfare'); onSave({ pred: transfer!.pred, same: transfer!.same, changed, after: after.short, done: true }); recordAttempt({ kind: 'transfer', scenarioId: `stage03@${w}`, planIds: [...mine], evidenceIds: [], hintPrefix: 's3.', actualMetrics: { value: after.short, jam: firstShort(after) ?? 'none' } }); };
  return (
    <>
      <div className="q5-prompt" data-testid="s3-transfer">{S3_TRANSFER.label}：{S3_TRANSFER.text}</div>
      {stage === 0 && (
        <div className="q5-card">
          <h3>同じ計画のままだと、足りない電気の合計は？</h3>
          <div className="row" style={{ gap: 12, alignItems: 'center' }}><Stepper value={pred} onChange={setPred} step={5} max={100} testId="s3-tr-pred" /><Btn variant="gold" disabled={pred === null} onClick={runSame} testId="s3-tr-run">同じ計画で動かす</Btn></div>
        </div>
      )}
      {stage >= 1 && <Timeline day={stage === 1 ? same : after} plan={stage === 1 ? plan : mine} order={order} shown={shown} />}
      {stage === 1 && (
        <>
          <Msg kind="info" testId="s3-tr-same">予想 {transfer!.pred} → 結果 足りない電気 {same.short}{same.hospitalOk ? '' : '（病院も停電）'}。1か所だけ変えて、もう一度動かそう。</Msg>
          <CardTray3 plan={mine} owned={owned} links={links} onPlan={setMine} base={plan} />
          <div className="row" style={{ justifyContent: 'space-between' }}>
            <span className="q5-muted" data-testid="s3-tr-diff">{changed.length ? `変えた：${changed.map(cardLabel3).join('・')}` : 'まだ何も変えていない'}</span>
            <Btn variant="gold" disabled={!changed.length} onClick={runAfter} testId="s3-tr-run2">変えた計画で動かす</Btn>
          </div>
        </>
      )}
      {stage === 2 && (
        <>
          <Msg kind={s3Solved(after) ? 'ok' : 'info'} testId="s3-tr-res">同じ計画 足りない {transfer!.same} → 1か所変えて {transfer!.after}。{transfer!.after! < transfer!.same ? '天気にたよらない工夫が、この日の弱いところをおぎなった。' : '数は へらなかった。雨で風のない日に弱くなるのは、どの発電？'}</Msg>
          <AttemptLog list={history.filter((h) => h.scenarioId === `stage03@${w}`)} label={cardLabel3} valueName="足りない電気" testId="s3-tr-log" />
          <div className="row" style={{ justifyContent: 'space-between' }}>
            <Btn onClick={() => { setMine(plan); onSave({ pred: transfer!.pred, same: transfer!.same, done: false }); }} testId="s3-tr-again">別の1か所でためす</Btn>
            {!hasKey ? <Btn variant="gold" onClick={() => { onKey(); toast('嵐の前に、作戦の鍵がそろった'); }} testId="s3-key">あしたの計画で 鍵を受けとる</Btn> : <Msg kind="ok" testId="s3-keyed">作戦の鍵を持っている。本部から「嵐から病院を守る決戦へ」。</Msg>}
          </div>
        </>
      )}
      <Hint5 id="s3.transfer" steps={['雨で風がないと、どの発電が弱くなる？', 'タイムラインで、足りない時間と電池の量を見よう。', '天気にたよらない発電や、使う量をへらす・ずらす工夫はある？', '水力や燃料の発電は天気にたよらない。家庭の夕方の使用をへらす工夫でも、足りない量は小さくなる（燃料はCO2が出る点も考えよう）。']} />
    </>
  );
}

function Advanced3({ cleared, onClear, history, runs, ...p }: { owned: (id: string) => boolean; links: string[]; found: string[]; plan: string[]; order: Facility[]; onPlan: (p: string[]) => void; onOrder: (o: Facility[]) => void; runs: { scenario?: string }[]; cleared: string[]; onClear: (w: string) => void; history: Attempt[] }) {
  const w: WeatherId = 'sunny';
  const [ran, setRan] = useState(false);
  return (
    <>
      <div className="q5-prompt">発展：{WEATHER[w].label}の日（{WEATHER[w].forecast}）。昼にあまる電気を、どう使う？</div>
      {!ran ? <S3Plan {...p} weather={w} onRan={() => { setRan(true); const sv = store.get().save.v5?.quests?.stage03?.plan ?? p.plan; if (s3Solved(s3Simulate(sv, w, p.order))) onClear(w); }} />
        : <S3Result key={runs.length} plan={p.plan} order={p.order} weather={w} run={(store.get().save.v5?.quests?.stage03?.runs ?? []).filter((r) => r.scenario === w).slice(-1)[0]} history={history} onPriority={() => {}} onRetry={() => setRan(false)} />}
      {cleared.includes(w) && <Msg kind="info" testId="s3-adv-cleared">発展ミッション クリアずみ</Msg>}
      <RegionLinkCards stage="stage03" />
    </>
  );
}
