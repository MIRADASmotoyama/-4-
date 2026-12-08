// v5 第3ステージ「あしたの電気を読め」— forecast + energy management + strategy (no time pressure).
// Read facility usage → predict tomorrow's use per time block → predict which blocks run short with the old plant →
// choose generation / storage / saving / smart cards and a priority order → run the day → compare → other weather days.
import { useState } from 'react';
import { WriteBox } from '../components/Quiz';
import { Btn } from '../components/common';
import { sfx } from '../../core/audio';
import { toast } from '../../core/engine';
import { store } from '../../core/store';
import { MONSTER_MAP } from '../../content/monsters';
import type { MonsterId } from '../../core/types';
import {
  BLOCKS, BLOCK_LABEL, FACILITIES, FAC_LABEL, FAC_NOTE, S3_BASE, S3_CARDS, USE, WEATHER, baseShortBlocks, forecastScore, s3Evaluate, s3Simulate, s3Solved, s3Stakeholders, s3Valid, totalUse,
  type Block, type Facility, type S3Day, type WeatherId,
} from '../../core/v5/s3';
import { predGap, runBlock } from '../../core/v5/state';
import { ChangePicker, EvalPanel, Hint5, Msg, OrderList, RegionLinkCards, ReasonPicker, Stepper, Voices } from './common5';
import { doRun, giveKey, QuestShell, useQuest, usePlanInputs } from './questKit';

const LABELS = ['問題', '施設を読む', 'あしたを予測', '計画', '結果', '別の天気'];
const MAIN: WeatherId = 'cloudy_windy';
const KIND_LABEL = { gen: 'つくる', store: 'ためる', save: 'へらす', smart: '時間をずらす' } as const;
const EVID: Record<string, { title: string; text: string }> = {
  y_forecast: { title: 'あしたの天気予報', text: 'くもり・夕方から強い風' },
  y_use: { title: '時間ごとの使用量', text: '朝50・昼65・夕方65・夜40' },
  y_plant: { title: '古い発電所', text: 'いつも 40 しかつくれない' },
  y_short: { title: '足りない時間の予測', text: '朝・昼・夕方が足りない' },
  y_hospital: { title: '病院', text: '一日中 15 使う。止められない' },
};

export function S3Quest() {
  const { g, q, set, reach } = useQuest('stage03');
  const [cur, setCur] = useState(g.ui.overlayParams.adv && !!g.save.v4?.approved?.stage03 && q.plan.length ? 5 : Math.min(q.phase, 5));
  const go = (n: number) => { sfx('click'); reach(n); setCur(n); };
  const owned = (id: string) => !!g.save.monsters[id as MonsterId] && !g.save.monsters[id as MonsterId]!.borrowed;
  const addFound = (ids: string[]) => set((x) => { for (const id of ids) if (!x.found.includes(id)) x.found.push(id); });
  const order = (q.order as Facility[] | undefined) ?? ['hospital', 'school', 'homes', 'factory'];
  return (
    <QuestShell stage="stage03" title="あしたの電気を読め" labels={LABELS} cur={cur} reached={q.phase} onGo={setCur}>
      {cur === 0 && (
        <>
          <div className="q5-prompt">ボルトマウンテンの町は、夕方から暗くなる。病院の電気まで止まりそうになった日もある。</div>
          <div className="q5-card"><h3>わかっていること</h3><div className="q5-muted">・古い発電所は いつも 40 しかつくれない　・使う量は時間によってちがう<br />・天気のいい昼は電気があまる日もある　・あしたの天気予報が届いた</div></div>
          <div className="q5-card"><h3>最初の仮説</h3><div className="row" style={{ flexWrap: 'wrap', gap: 6 }}>
            {[{ id: 'more', label: '発電所をふやせば解決' }, { id: 'time', label: '時間によって足りなさがちがう' }, { id: 'waste', label: 'むだづかいが多い' }].map((h) => <button type="button" key={h.id} className={`q5-pick ${q.hypo === h.id ? 'sel' : ''}`} onClick={() => set((x) => { x.hypo = h.id; })} data-testid={`s3-hypo-${h.id}`}>{h.label}</button>)}
          </div></div>
          <div className="row" style={{ justifyContent: 'flex-end' }}><Btn variant="gold" disabled={!q.hypo} onClick={() => { addFound(['y_plant', 'y_hospital']); go(1); }} testId="q5-next">施設を調べる</Btn></div>
        </>
      )}
      {cur === 1 && <Read forecast={q.forecast ?? {}} onForecast={(f) => set((x) => { x.forecast = f; })} onNext={() => { addFound(['y_use']); go(2); }} />}
      {cur === 2 && <Shortage pred={q.shortPred ?? []} onPred={(p) => set((x) => { x.shortPred = p; })} onNext={() => { addFound(['y_forecast', 'y_short']); store.setSave((s) => { s.flags['s3.board'] = true; }); go(3); }} />}
      {cur === 3 && <Plan3 owned={owned} links={g.save.techs} found={q.found} plan={q.plan} order={order} weather={MAIN} runs={q.runs.filter((r) => !r.scenario || r.scenario === MAIN).length}
        onPlan={(p) => set((x) => { x.plan = p; })} onOrder={(o) => set((x) => { x.order = o; })} onRan={() => go(4)} />}
      {cur === 4 && <Result3 plan={q.plan} order={order} run={q.runs.filter((r) => !r.scenario || r.scenario === MAIN).slice(-1)[0]} priority={q.priority} onPriority={(a) => set((x) => { x.priority = a; })} onRetry={() => setCur(3)} onNext={() => go(5)} hasKey={!!g.save.v4?.approved?.stage03} />}
      {cur === 5 && <OtherDays owned={owned} links={g.save.techs} found={q.found} plan={q.plan} order={order} runs={q.runs} cleared={q.advanced}
        onPlan={(p) => set((x) => { x.plan = p; })} onOrder={(o) => set((x) => { x.order = o; })} onClear={(w) => set((x) => { if (!x.advanced.includes(w)) x.advanced.push(w); })} />}
    </QuestShell>
  );
}

function Read({ forecast, onForecast, onNext }: { forecast: Record<string, number>; onForecast: (f: Record<string, number>) => void; onNext: () => void }) {
  const [checked, setChecked] = useState(false);
  const sc = forecastScore(forecast as Partial<Record<Block, number>>);
  const all = BLOCKS.every((b) => forecast[b] !== undefined);
  return (
    <>
      <div className="q5-prompt">4つの施設は、時間ごとにどれだけ電気を使う？ カードを読んで、町全体の使う量を予測しよう。</div>
      <div className="row" style={{ gap: 8 }}>
        {FACILITIES.map((f) => (
          <div key={f} className="q5-card" style={{ flex: 1 }}>
            <h3>{FAC_LABEL[f]}</h3><div className="q5-muted" style={{ fontSize: 14 }}>{FAC_NOTE[f]}</div>
            <div style={{ fontWeight: 900, fontSize: 16 }}>{BLOCKS.map((b) => `${BLOCK_LABEL[b]} ${USE[f][b]}`).join('・')}</div>
          </div>
        ))}
      </div>
      <div className="q5-card" data-testid="s3-forecast">
        <h3>あしたの町全体の使う量（予測）</h3>
        <div className="row" style={{ gap: 16, flexWrap: 'wrap' }}>{BLOCKS.map((b) => <span key={b} style={{ fontWeight: 900 }}>{BLOCK_LABEL[b]} <Stepper value={forecast[b] ?? null} onChange={(v) => { onForecast({ ...forecast, [b]: v }); setChecked(false); }} step={5} max={120} testId={`s3-fc-${b}`} /></span>)}</div>
        <Btn variant="blue" disabled={!all} onClick={() => { setChecked(true); sfx('ok'); }} testId="s3-fc-check">本当の量とくらべる</Btn>
      </div>
      {checked && (
        <div className="q5-bars" data-testid="s3-fc-bars">
          {sc.map((x) => (
            <div key={x.block} className="col">
              <div className="row" style={{ alignItems: 'flex-end', gap: 4, height: '100%', width: '100%' }}>
                <div className="bar" style={{ height: `${x.pred}%`, background: '#ffd23f', flex: 1 }} title="予測" />
                <div className="bar" style={{ height: `${x.real}%`, background: '#4aa3ff', flex: 1 }} title="本当" />
              </div>
              <span>{BLOCK_LABEL[x.block]}：予測{x.pred}／本当{x.real}{x.close ? ' ◎' : ''}</span>
            </div>
          ))}
        </div>
      )}
      {checked && <Msg kind="info" testId="s3-fc-msg">黄色が予測、青が本当の量。{sc.filter((x) => x.close).length}/4 の時間帯が ほぼ予測どおり（±10）。ずれた時間は、どの施設を読みちがえたかな？</Msg>}
      <Hint5 id="s3.forecast" />
      <div className="row" style={{ justifyContent: 'flex-end' }}><Btn variant="gold" disabled={!checked} onClick={onNext} testId="q5-next">あしたの天気を読む</Btn></div>
    </>
  );
}

function Shortage({ pred, onPred, onNext }: { pred: string[]; onPred: (p: string[]) => void; onNext: () => void }) {
  const [shown, setShown] = useState(false);
  const truth = baseShortBlocks(MAIN);
  return (
    <>
      <div className="q5-prompt">天気予報：「{WEATHER[MAIN].forecast}」<br />古い発電所（いつも 40）だけだと、どの時間に電気が足りなくなる？</div>
      <div className="row" style={{ gap: 6 }}>{BLOCKS.map((b) => <button type="button" key={b} className={`q5-pick ${pred.includes(b) ? 'sel' : ''}`} onClick={() => { onPred(pred.includes(b) ? pred.filter((x) => x !== b) : [...pred, b]); setShown(false); }} data-testid={`s3-short-${b}`}>{BLOCK_LABEL[b]}（使う量 {totalUse(USE, b)}）</button>)}</div>
      <Btn variant="blue" disabled={!pred.length} onClick={() => { setShown(true); sfx('ok'); }} testId="s3-short-check">予測をたしかめる</Btn>
      {shown && <Msg kind={truth.every((b) => pred.includes(b)) && pred.every((b) => truth.includes(b as Block)) ? 'ok' : 'info'} testId="s3-short-msg">足りなくなるのは：{truth.map((b) => BLOCK_LABEL[b]).join('・')}。発電は一日中 40 なので、使う量が 40 をこえる時間が足りない。夜は 40 でぎりぎり。</Msg>}
      <Hint5 id="s3.plan" />
      <div className="row" style={{ justifyContent: 'flex-end' }}><Btn variant="gold" disabled={!shown} onClick={onNext} testId="q5-next">電気の計画を立てる</Btn></div>
    </>
  );
}

export function DayChart({ day, title }: { day: S3Day; title: string }) {
  const max = 100;
  return (
    <div className="q5-card" data-testid="s3-day">
      <h3>{title}（{WEATHER[day.weather].label}）</h3>
      <div className="q5-bars" style={{ height: 190 }}>
        {day.blocks.map((b) => (
          <div key={b.block} className="col">
            <div className="row" style={{ alignItems: 'flex-end', gap: 4, height: '100%', width: '100%' }}>
              <div className="bar" style={{ height: `${(Math.min(max, b.supply) / max) * 100}%`, background: '#ffd23f', flex: 1 }} title="つくる" />
              <div className="bar" style={{ height: `${(Math.min(max, b.need) / max) * 100}%`, background: b.short ? '#ff8a7a' : '#8fdc6a', flex: 1 }} title="使う" />
            </div>
            <span>{BLOCK_LABEL[b.block]}：つくる{b.supply}／使う{b.need}</span>
            <span style={{ fontSize: 13 }}>{b.toBattery ? `ためた ${b.toBattery}` : ''}{b.fromBattery ? `電池から ${b.fromBattery}` : ''}{b.short ? ` 足りない ${b.short}（${Object.entries(b.shortBy).map(([f, v]) => `${FAC_LABEL[f as Facility]}${v}`).join('・')}）` : ''}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

function Plan3({ owned, links, found, plan, order, weather, runs, onPlan, onOrder, onRan }: { owned: (id: string) => boolean; links: string[]; found: string[]; plan: string[]; order: Facility[]; weather: WeatherId; runs: number; onPlan: (p: string[]) => void; onOrder: (o: Facility[]) => void; onRan: () => void }) {
  const inp = usePlanInputs();
  const cost = plan.reduce((a, id) => a + (S3_CARDS.find((c) => c.id === id)?.cost ?? 0), 0);
  const cards = Object.entries(EVID).filter(([id]) => found.includes(id)).map(([id, c]) => ({ id, ...c }));
  const toggle = (id: string) => {
    const c = S3_CARDS.find((x) => x.id === id)!;
    if (plan.includes(id)) { onPlan(plan.filter((x) => x !== id)); return; }
    const next = [...plan, id];
    const v = s3Valid(next, owned, links);
    if (!v.ok) { sfx('ng'); toast(v.why ?? 'えらべない'); return; }
    if (cost + c.cost > S3_BASE.budget) { sfx('ng'); toast(`予算 ${S3_BASE.budget}ミラ をこえてしまう`); return; }
    sfx('click'); onPlan(next);
  };
  const block = runBlock({ runs: new Array(runs).fill(0) as never }, { pred: inp.pred, reasons: inp.reasons, change: inp.change });
  const run = () => {
    if (block) return;
    const ev = s3Evaluate(plan, order, weather);
    if (doRun('stage03', { at: Date.now(), plan: [...plan], order: [...order], scenario: weather, pred: { value: inp.pred! }, reasons: inp.reasons, change: inp.change ?? undefined, result: { value: ev.day.short, pass: ev.pass, weak: ev.day.hospitalOk ? '' : 'hospital', stars: ev.axes.map((a) => a.stars) } })) { sfx('fanfare'); inp.reset(); onRan(); }
  };
  return (
    <>
      <div className="q5-prompt">あした（{WEATHER[weather].label}）のための計画。つくる・ためる・へらす・時間をずらす を組み合わせよう。</div>
      <div className="row" style={{ gap: 8, alignItems: 'center' }}>
        <span style={{ fontWeight: 900 }}>予算 {cost}/{S3_BASE.budget}ミラ</span>
        <div className="q5-budget" style={{ flex: 1 }}><div style={{ width: `${Math.min(100, (cost / S3_BASE.budget) * 100)}%` }} /></div>
      </div>
      <div className="row" style={{ gap: 8, alignItems: 'flex-start' }}>
        {(Object.keys(KIND_LABEL) as (keyof typeof KIND_LABEL)[]).map((k) => (
          <div key={k} className="col" style={{ flex: 1, gap: 6, minWidth: 0 }}>
            <b style={{ textAlign: 'center' }}>{KIND_LABEL[k]}</b>
            {S3_CARDS.filter((c) => c.kind === k && (!c.link || links.includes(c.link))).map((c) => {
              const lock = !!c.mon && !owned(c.mon);
              return <button type="button" key={c.id} className={`q5-pick ${plan.includes(c.id) ? 'sel' : ''}`} disabled={lock} onClick={() => toggle(c.id)} data-testid={`s3-card-${c.id}`} style={{ fontSize: 14 }}>{c.label}<small>{lock ? `${MONSTER_MAP[c.mon as MonsterId]?.name ?? ''}はまだ仲間じゃない` : `${c.effect}／${c.cost}ミラ・維持 ${c.upkeep}`}</small></button>;
            })}
          </div>
        ))}
      </div>
      <div className="q5-card">
        <div style={{ fontWeight: 900 }}>足りないとき、最後まで電気を守る順番（上ほど優先）</div>
        <OrderList items={FACILITIES.map((f) => ({ id: f, label: `${FAC_LABEL[f]}：${FAC_NOTE[f]}` }))} order={order} onChange={(o) => onOrder(o as Facility[])} testId="s3-prio" />
        <Hint5 id="s3.priority" />
      </div>
      <div className="q5-card" data-testid="s3-predict">
        <h3>実行する前に予想しよう</h3>
        <span style={{ fontWeight: 900 }}>1日で「足りない電気」の合計は？（0 なら停電なし） <Stepper value={inp.pred} onChange={inp.setPred} step={5} max={100} testId="s3-pred" /></span>
        <ReasonPicker cards={cards} sel={inp.reasons} onChange={inp.setReasons} />
        {runs > 0 && <ChangePicker value={inp.change} onChange={inp.setChange} />}
        <div className="row" style={{ justifyContent: 'space-between', marginTop: 6 }}>
          <span className="q5-muted" data-testid="s3-block">{block ?? '準備OK！'}</span>
          <Btn variant="gold" disabled={!!block} onClick={run} testId="s3-run">あしたを動かしてみる！</Btn>
        </div>
      </div>
    </>
  );
}

function Result3({ plan, order, run, priority, onPriority, onRetry, onNext, hasKey }: { plan: string[]; order: Facility[]; run?: { pred: { value: number } }; priority?: string; onPriority: (a: string) => void; onRetry: () => void; onNext: () => void; hasKey: boolean }) {
  const ev = s3Evaluate(plan, order, MAIN);
  const [keyed, setKeyed] = useState(hasKey);
  if (!run) return <Msg kind="info">まだ動かしていないよ。</Msg>;
  return (
    <>
      <div className="q5-prompt" data-testid="s3-result">{ev.pass ? '病院の電気を守り、町の明かりもほぼ足りた！' : 'まだ停電する時間がある。どの時間？ だれが困った？'}</div>
      <DayChart day={ev.day} title="あしたの電気" />
      <div className="q5-cmp">
        <div data-testid="s3-cmp-pred">予想：足りない電気 <span className="big">{run.pred.value}</span></div>
        <div data-testid="s3-cmp-real">結果：足りない電気 <span className="big">{ev.day.short}</span>（ゆるせるのは {Math.floor(ev.day.need * 0.05)} まで）<br /><span className="q5-muted">{predGap(run.pred.value, ev.day.short).label}</span></div>
      </div>
      <div className="q5-card"><h3>施設ごとの結果（優先した順番の えいきょう）</h3><Voices list={s3Stakeholders(ev.day)} /></div>
      <EvalPanel ev={ev} priority={priority} onPriority={onPriority} />
      <WriteBox eventId="write:stage03.choose" stage="stage03" prompt="作戦をくらべて、なぜこの作戦にした？ 次に同じ問題が起きたら、どうする？" compact />
      <div className="row" style={{ justifyContent: 'space-between' }}>
        <Btn icon="back" onClick={onRetry} testId="s3-retry">計画を見直す</Btn>
        {ev.pass && !keyed && <Btn variant="gold" onClick={() => { if (giveKey('stage03', plan, { 足りない電気: ev.day.short, 費用: ev.day.cost }, { order: order.join(',') })) setKeyed(true); }} testId="s3-key">この計画で鍵を受けとる</Btn>}
        {keyed && <Btn variant="blue" onClick={onNext} testId="s3-adv">別の天気の日もためす（任意）</Btn>}
      </div>
      {keyed && <Msg kind="ok" testId="s3-keyed">作戦の鍵を持っている。天気が変わっても使える計画か、ためしてみよう（ボスにはいつでも挑める）。</Msg>}
    </>
  );
}

function OtherDays({ owned, links, found, plan, order, runs, cleared, onPlan, onOrder, onClear }: { owned: (id: string) => boolean; links: string[]; found: string[]; plan: string[]; order: Facility[]; runs: { scenario?: string }[]; cleared: string[]; onPlan: (p: string[]) => void; onOrder: (o: Facility[]) => void; onClear: (w: string) => void }) {
  const [w, setW] = useState<WeatherId>('rainy_calm');
  const [ran, setRan] = useState(false);
  const day = s3Simulate(plan, w, order);
  return (
    <>
      <div className="q5-prompt">別の日の予報が届いた。同じ計画で だいじょうぶ？</div>
      <div className="row" style={{ gap: 6 }}>{(['sunny', 'rainy_calm'] as WeatherId[]).map((x) => <button type="button" key={x} className={`q5-pick ${w === x ? 'sel' : cleared.includes(x) ? 'ok' : ''}`} onClick={() => { setW(x); setRan(false); }} data-testid={`s3-w-${x}`}>{WEATHER[x].label}{cleared.includes(x) ? ' ✓' : ''}<small>{WEATHER[x].forecast}</small></button>)}</div>
      {!ran ? <Plan3 owned={owned} links={links} found={found} plan={plan} order={order} weather={w} runs={runs.filter((r) => r.scenario === w).length} onPlan={onPlan} onOrder={onOrder} onRan={() => { setRan(true); const p = store.get().save.v5?.quests?.stage03?.plan ?? plan; if (s3Solved(s3Simulate(p, w, order))) onClear(w); }} />
        : (
          <>
            <DayChart day={day} title="その日の電気" />
            <Msg kind={s3Solved(day) ? 'ok' : 'ng'} testId="s3-adv-res">{s3Solved(day) ? '天気が変わっても、病院を守れた！ 天気にたよらない発電やためる工夫が効いたね。' : '足りなくなった。この天気では、どの発電が弱くなる？ 天気にたよらない方法も組み合わせよう。'}</Msg>
            <Btn onClick={() => setRan(false)} testId="s3-adv-again">計画にもどる</Btn>
          </>
        )}
      <RegionLinkCards stage="stage03" />
    </>
  );
}
