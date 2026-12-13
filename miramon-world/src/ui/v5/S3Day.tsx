// v5.1 第3地域：制御室のタイムライン。朝→昼→夕方→夜 を子どもが1つずつ進めて、発電・蓄電（ためる/使う）・
// 使う量・施設ごとの明かり（停電）を見る。時間制限なし。数値は s3Simulate。
import { useState } from 'react';
import { WriteBox } from '../components/Quiz';
import { Btn } from '../components/common';
import { Icon } from '../components/Icon';
import { sfx } from '../../core/audio';
import { toast } from '../../core/engine';
import { MONSTER_MAP } from '../../content/monsters';
import type { MonsterId } from '../../core/types';
import { BLOCKS, BLOCK_LABEL, FACILITIES, FAC_LABEL, FAC_NOTE, S3_BASE, S3_CARD_MAP, S3_CARDS, WEATHER, s3Demand, s3Evaluate, s3Simulate, s3Stakeholders, s3Valid, type Block, type Facility, type S3Day, type WeatherId } from '../../core/v5/s3';
import { S3_EVID, firstShort, planKinds } from '../../core/v5/s3day';
import { FIT_LABEL, evidenceFit, type Attempt } from '../../core/v5/attempts';
import { predGap } from '../../core/v5/state';
import { EvalPanel, Hint5, Msg, OrderList, ReasonPicker, Stepper, Voices } from './common5';
import { AttemptLog } from './AttemptLog';
import { doRun, recordAttempt } from './questKit';

export const KIND_LABEL = { gen: 'つくる', store: 'ためる', save: 'へらす', smart: '時間をずらす' } as const;
export const cardLabel3 = (id: string) => S3_CARD_MAP[id]?.label.split('：').pop() ?? id;
const costOf = (ids: string[]) => ids.reduce((a, id) => a + (S3_CARD_MAP[id]?.cost ?? 0), 0);
const WICON: Record<WeatherId, string> = { sunny: '☀', cloudy_windy: '☁💨', rainy_calm: '☔' };

/** shown = how many blocks are revealed (0–4). pick = predicted first short block. */
export function Timeline({ day, plan, order, shown, pick, onPick }: { day: S3Day; plan: string[]; order: Facility[]; shown: number; pick?: string | null; onPick?: (b: Block) => void }) {
  const d = s3Demand(plan);
  const cap = plan.reduce((a, id) => a + (S3_CARD_MAP[id]?.battery ?? 0), 0);
  let bat = 0;
  return (
    <div className="v51-tl" data-testid="s3-timeline" data-shown={shown}>
      {day.blocks.map((b, i) => {
        bat += b.toBattery - b.fromBattery;
        const on = i < shown;
        return (
          <button type="button" key={b.block} className={`v51-tl-col ${on ? 'on' : ''} ${on && b.short ? 'short' : ''} ${pick === b.block ? 'sel' : ''}`} onClick={() => onPick?.(b.block)} disabled={!onPick} data-testid={`s3-tl-${b.block}`}>
            <b className="v51-tl-h">{BLOCK_LABEL[b.block]} <span>{WICON[day.weather]}</span></b>
            <div className="v51-tl-bars">
              <i className="sup" style={{ height: on ? `${Math.min(100, b.supply)}%` : '0%' }}><em>{on ? b.supply : ''}</em></i>
              <i className="use" style={{ height: on ? `${Math.min(100, b.need)}%` : '0%' }}><em>{on ? b.need : ''}</em></i>
            </div>
            <div className="v51-tl-bat" title="蓄電池"><i style={{ width: on && cap ? `${(bat / cap) * 100}%` : '0%' }} /><small>{cap ? (on ? `電池 ${bat}/${cap}${b.toBattery ? `（+${b.toBattery}ためた）` : ''}${b.fromBattery ? `（−${b.fromBattery}使った）` : ''}` : '電池 ?') : '電池なし'}</small></div>
            <div className="v51-tl-fac">
              {FACILITIES.map((f) => {
                const off = on && !!b.shortBy[f];
                return <span key={f} className={`${off ? 'off' : on ? 'lit' : ''}`} data-testid={on ? `s3-light-${b.block}-${f}` : undefined}>{FAC_LABEL[f]}{on && d[f][b.block] ? (off ? '✕' : '💡') : ''}</span>;
              })}
            </div>
            {on && b.short > 0 && <span className="v51-jam">足りない {b.short}</span>}
            {pick === b.block && <span className="v51-guess">予想</span>}
          </button>
        );
      })}
    </div>
  );
}

export function CardTray3({ plan, owned, links, onPlan, base }: { plan: string[]; owned: (id: string) => boolean; links: string[]; onPlan: (p: string[]) => void; base?: string[] }) {
  const toggle = (id: string) => {
    const c = S3_CARD_MAP[id];
    if (plan.includes(id)) { sfx('click'); onPlan(plan.filter((x) => x !== id)); return; }
    const next = [...plan, id];
    const v = s3Valid(next, owned, links);
    if (!v.ok) { sfx('ng'); toast(v.why ?? 'えらべない'); return; }
    if (costOf(next) > S3_BASE.budget) { sfx('ng'); toast(`予算 ${S3_BASE.budget}ミラ をこえてしまう`); return; }
    if (base && (next.filter((x) => !base.includes(x)).length > 1 || base.filter((x) => !next.includes(x)).length > 1)) { sfx('ng'); toast('この日は「1か所だけ」変えよう（1つ外して1つ足す まで）'); return; }
    sfx('click'); onPlan(next); void c;
  };
  const cost = costOf(plan);
  return (
    <>
      <div className="row" style={{ gap: 8, alignItems: 'center' }}>
        <span style={{ fontWeight: 900 }} data-testid="s3-budget">予算 {cost}/{S3_BASE.budget}ミラ</span>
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
    </>
  );
}

export function S3Plan({ owned, links, found, plan, order, weather, onPlan, onOrder, onRan }: { owned: (id: string) => boolean; links: string[]; found: string[]; plan: string[]; order: Facility[]; weather: WeatherId; onPlan: (p: string[]) => void; onOrder: (o: Facility[]) => void; onRan: () => void }) {
  const [pred, setPred] = useState<number | null>(null);
  const [pick, setPick] = useState<Block | 'none' | null>(null);
  const [reasons, setReasons] = useState<string[]>([]);
  const cards = Object.entries(S3_EVID).filter(([id]) => found.includes(id)).map(([id, c]) => ({ id, ...c }));
  const fit = evidenceFit('stage03', reasons, planKinds(plan));
  const base = s3Simulate([], weather, order);
  const block = pred === null ? '足りない電気の合計を予想しよう' : !pick ? '最初に足りなくなりそうな時間を、タイムラインでタップしよう' : !reasons.length ? '根拠にする記録を1つ以上えらぼう' : !plan.length ? 'カードを1つ以上えらぼう' : null;
  const run = () => {
    if (block) return;
    const ev = s3Evaluate(plan, order, weather);
    if (!doRun('stage03', { at: Date.now(), plan: [...plan], order: [...order], scenario: weather, pred: { value: pred!, weak: pick! }, reasons, result: { value: ev.day.short, pass: ev.pass, weak: ev.day.hospitalOk ? '' : 'hospital', stars: ev.axes.map((a) => a.stars) } })) return;
    recordAttempt({ kind: 'region', scenarioId: weather === 'cloudy_windy' ? 'stage03' : `stage03@${weather}`, planIds: [...plan, `prio:${order[0]}`], evidenceIds: reasons, predictedValue: pred!, predictedBottleneck: pick!, selectedReason: reasons[0], hintPrefix: 's3.',
      actualMetrics: { value: ev.day.short, jam: firstShort(ev.day) ?? 'none', hospital: ev.day.hospitalOk ? 1 : 0, cost: ev.day.cost, upkeep: ev.day.upkeep, fit: fit.fit } });
    sfx('fanfare'); onRan();
  };
  return (
    <>
      <div className="q5-prompt">あした（{WEATHER[weather].label}）の電気の計画。今の発電所だけだと下のようになる。最初に足りなくなる時間を予想してタップ。</div>
      <Timeline day={base} plan={[]} order={order} shown={0} pick={pick} onPick={(b) => { sfx('click'); setPick(b); }} />
      <CardTray3 plan={plan} owned={owned} links={links} onPlan={onPlan} />
      <div className="q5-card">
        <div style={{ fontWeight: 900 }}>足りないとき、最後まで電気を守る順番（上ほど優先）</div>
        <OrderList items={FACILITIES.map((f) => ({ id: f, label: `${FAC_LABEL[f]}：${FAC_NOTE[f]}` }))} order={order} onChange={(o) => onOrder(o as Facility[])} testId="s3-prio" />
        <Hint5 id="s3.priority" />
      </div>
      <div className="q5-card" data-testid="s3-predict">
        <h3>動かす前に予想しよう</h3>
        <div className="row" style={{ gap: 16, flexWrap: 'wrap', alignItems: 'center' }}>
          <span style={{ fontWeight: 900 }}>1日で「足りない電気」の合計は？ <Stepper value={pred} onChange={setPred} step={5} max={100} testId="s3-pred" /></span>
          <span style={{ fontWeight: 900 }} data-testid="s3-pred-first">最初に足りなくなる時間：{pick === 'none' ? 'どの時間も足りる' : pick ? BLOCK_LABEL[pick] : '（タイムラインをタップ）'}</span>
          <button type="button" className={`q5-pick v51-chip ${pick === 'none' ? 'sel' : ''}`} onClick={() => setPick('none')} data-testid="s3-pick-none">どの時間も足りると思う</button>
        </div>
        <ReasonPicker cards={cards} sel={reasons} onChange={setReasons} label="この計画の根拠にする記録" />
        {reasons.length > 0 && plan.length > 0 && <div className={`v51-fit ${fit.fit}`} data-testid="s3-fit" data-fit={fit.fit}><b>{FIT_LABEL[fit.fit]}</b>{fit.per.map((p) => <small key={p.id}>・{S3_EVID[p.id]?.title}：{p.note}</small>)}</div>}
        <div className="row" style={{ justifyContent: 'space-between', marginTop: 6 }}>
          <span className="q5-muted" data-testid="s3-block">{block ?? '準備OK！ 1日を動かしてみよう'}</span>
          <Btn variant="gold" disabled={!!block} onClick={run} testId="s3-run">あしたを動かしてみる！</Btn>
        </div>
      </div>
      <Hint5 id="s3.plan" />
    </>
  );
}

/** Step through the day; then compare and show who lost power. */
export function S3Result({ plan, order, weather, run, history, priority, onPriority, onRetry, onNext, nextLabel }: {
  plan: string[]; order: Facility[]; weather: WeatherId; run?: { pred: { value: number; weak?: string } }; history: Attempt[]; priority?: string; onPriority: (a: string) => void; onRetry: () => void; onNext?: () => void; nextLabel?: string;
}) {
  const ev = s3Evaluate(plan, order, weather);
  const [shown, setShown] = useState(0);
  if (!run) return <Msg kind="info">まだ動かしていないよ。</Msg>;
  const cur = ev.day.blocks[shown - 1];
  return (
    <>
      <div className="q5-prompt" data-testid="s3-result">{shown < 4 ? '制御室：時間を1つずつ進めよう。' : ev.pass ? '病院の電気を守り、町の明かりもほぼ足りた！' : 'まだ停電する時間がある。どの時間？ だれが困った？'}</div>
      <Timeline day={ev.day} plan={plan} order={order} shown={shown} pick={run.pred.weak ?? null} />
      {shown < 4 ? (
        <div className="row" style={{ justifyContent: 'space-between', alignItems: 'center' }}>
          <span className="q5-muted" data-testid="s3-step-note">{cur ? `${BLOCK_LABEL[cur.block]}：つくる ${cur.supply}・使う ${cur.need}${cur.toBattery ? `・あまりを ${cur.toBattery} ためた` : ''}${cur.fromBattery ? `・電池から ${cur.fromBattery}` : ''}${cur.short ? `・${cur.short} 足りない` : ''}` : '朝から始めよう'}</span>
          <Btn variant="gold" icon="next" onClick={() => { sfx(ev.day.blocks[shown]?.short ? 'ng' : 'tick'); setShown((s) => s + 1); }} testId="s3-step">{shown === 0 ? '朝にする' : `${BLOCK_LABEL[BLOCKS[shown]]}へ進める`}</Btn>
        </div>
      ) : (
        <>
          <div className="q5-cmp">
            <div data-testid="s3-cmp-pred">予想：足りない電気 <span className="big">{run.pred.value}</span>・最初に足りない「{run.pred.weak === 'none' ? 'なし' : run.pred.weak ? BLOCK_LABEL[run.pred.weak as Block] : '—'}」</div>
            <div data-testid="s3-cmp-real">結果：足りない電気 <span className="big">{ev.day.short}</span>（ゆるせるのは {Math.floor(ev.day.need * 0.05)} まで）・最初に足りない「{firstShort(ev.day) ? BLOCK_LABEL[firstShort(ev.day)!] : 'なし'}」<br /><span className="q5-muted">{predGap(run.pred.value, ev.day.short).label}</span></div>
          </div>
          <div className="q5-card"><h3>施設ごとの結果（守る順番の えいきょう）</h3><Voices list={s3Stakeholders(ev.day)} /></div>
          <AttemptLog list={history.filter((h) => h.scenarioId === (weather === 'cloudy_windy' ? 'stage03' : `stage03@${weather}`))} label={(id) => (id.startsWith('prio:') ? '守る順番' : cardLabel3(id))} valueName="足りない電気" bottleneck={(b) => (b === 'none' ? 'なし' : BLOCK_LABEL[b as Block] ?? b)} />
          <EvalPanel ev={ev} priority={priority} onPriority={onPriority} />
          <WriteBox eventId="write:stage03.choose" stage="stage03" prompt="なぜこの計画にした？ 予想とちがった時間は、なぜだと思う？" compact />
          <div className="row" style={{ justifyContent: 'space-between' }}>
            <Btn icon="back" onClick={onRetry} testId="s3-retry">計画を直す</Btn>
            {ev.pass && onNext && <Btn variant="gold" onClick={onNext} testId="s3-to-transfer">{nextLabel ?? '次へ'}</Btn>}
          </div>
        </>
      )}
    </>
  );
}
