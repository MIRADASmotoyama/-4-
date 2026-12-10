// v5.1 第2地域：水の道の設計キャンバス。設備の枠をタップしてカードを置き、家庭・畑・工場をどちらの線（飲み水／畑・工場用）に
// つなぐかを決め、もれの場所を見つけて直す。「水を流す」と線の太さ・もれのしずく・使う人のメーターで結果が出る（数値は s2Simulate）。
import { useState } from 'react';
import { WriteBox } from '../components/Quiz';
import { Btn } from '../components/common';
import { Art } from '../components/Art';
import { Icon } from '../components/Icon';
import { sfx } from '../../core/audio';
import { toast } from '../../core/engine';
import { MONSTER_MAP } from '../../content/monsters';
import type { MonsterId } from '../../core/types';
import { S2_BASE, S2_CARD_MAP, S2_CARDS, S2_PART_LABEL, S2_SCENARIO, s2Evaluate, s2Stakeholders, s2Valid, type S2Flow, type S2Order, type S2Part, type S2Scenario } from '../../core/v5/s2';
import { S2_EVID, USERS2, connProblem, connReady, leakSpots, planParts, s2Run, s2RunSolved, type Conn, type Line, type User2 } from '../../core/v5/s2net';
import { FIT_LABEL, evidenceFit, type Attempt } from '../../core/v5/attempts';
import { predGap } from '../../core/v5/state';
import { EvalPanel, Hint5, Msg, ReasonPicker, Stepper, Voices } from './common5';
import { AttemptLog } from './AttemptLog';
import { doRun, recordAttempt } from './questKit';

const SLOTS: { part: S2Part; x: number; y: number; icon: string }[] = [
  { part: 'source', x: 9, y: 52, icon: 'drop' }, { part: 'clean', x: 25, y: 30, icon: 'lab' }, { part: 'tank', x: 42, y: 30, icon: 'box' },
  { part: 'pipe', x: 58, y: 52, icon: 'gear' }, { part: 'reuse', x: 42, y: 76, icon: 'leaf' }, { part: 'use', x: 66, y: 87, icon: 'quest' },
];
export const cardLabel2 = (id: string) => (id.startsWith('conn:') ? 'つなぎ方' : id.startsWith('order:') ? '先に送る所' : S2_CARD_MAP[id]?.label.split('：').pop() ?? id);
/** Pseudo ids so that a change of connections or of the valve counts as a change in the attempt record. */
export const connIds = (conn: Conn, order: S2Order) => [`conn:${conn.homes ?? '-'}/${conn.farm ?? '-'}/${conn.factory ?? '-'}`, `order:${order}`];
const costOf = (ids: string[]) => ids.reduce((a, id) => a + (S2_CARD_MAP[id]?.cost ?? 0), 0);

/** The canvas. f = the result to show (after a run), or null while designing (numbers hidden). */
export function NetCanvas({ plan, conn, order, f, play, focus, onSlot, onConn, onOrder, onLeak }: {
  plan: string[]; conn: Conn; order: S2Order; f: (S2Flow & { unsafe: boolean }) | null; play: number; focus?: S2Part;
  onSlot?: (p: S2Part) => void; onConn?: (u: User2, l: Line) => void; onOrder?: (o: S2Order) => void; onLeak?: () => void;
}) {
  const leak = f ? f.leak : (plan.some((id) => S2_CARD_MAP[id]?.leakTo !== undefined || S2_CARD_MAP[id]?.leakCut) ? null : S2_BASE.leak);
  const w = (v: number) => Math.max(6, Math.min(26, v * 0.3));
  return (
    <div className="v51-net" data-testid="s2-net" data-play={play}>
      <div className="v51-net-line drink" style={{ height: f ? w(f.drink) : 12 }}><span className={f ? 'flow' : ''} key={`d${play}`} /></div>
      <div className="v51-net-line other" style={{ height: f ? w(f.other) : 12 }}><span className={f ? 'flow' : ''} key={`o${play}`} /></div>
      <div className="v51-net-tag drink">飲み水の線{f && <b data-testid="s2-net-drink"> {f.drink}</b>}</div>
      <div className="v51-net-tag other">畑・工場用の線{f && <b data-testid="s2-net-other"> {f.other}</b>}</div>
      <div className="v51-net-src" style={{ left: '1%', top: '3%' }}>川（にごり）<small>120</small></div>
      {SLOTS.map((s) => {
        const cards = plan.filter((id) => S2_CARD_MAP[id]?.part === s.part);
        return (
          <button type="button" key={s.part} className={`v51-slot ${focus === s.part ? 'sel' : ''} ${cards.length ? 'filled' : ''}`} style={{ left: `${s.x}%`, top: `${s.y}%` }} onClick={() => onSlot?.(s.part)} disabled={!onSlot} data-testid={`s2-slot-${s.part}`}>
            <Icon name={s.icon} size={22} /><b>{S2_PART_LABEL[s.part]}</b>
            {cards.map((id) => <span key={id}>{cardLabel2(id)}</span>)}
            {!cards.length && <small>タップして置く</small>}
          </button>
        );
      })}
      <div className="v51-leaks" style={{ left: '58%', top: '66%' }} data-testid="s2-leaks">
        {leak === null ? <small>もれ：流してみるまでわからない</small> : Array.from({ length: leakSpots(leak) }, (_, i) => <button type="button" key={`${play}-${i}`} className="v51-drip" style={{ animationDelay: `${i * 0.2}s` }} onClick={onLeak} disabled={!onLeak} data-testid={`s2-leak-${i}`} aria-label="もれている場所"><i /></button>)}
        {leak !== null && <small data-testid="s2-leak-label">もれ {Math.round(leak * 100)}%{f ? `（${f.lost} むだ）` : ''}</small>}
      </div>
      <div className="v51-users">
      {USERS2.map((u) => {
        const v = f ? f[u.id] : null;
        const need = f ? (u.id === 'homes' ? f.homesNeed : u.id === 'farm' ? f.farmNeed : f.factoryNeed) : u.need;
        return (
          <div key={u.id} className={`v51-user ${conn[u.id] ?? 'none'}`} data-testid={`s2-user-${u.id}`}>
            <b>{u.label}</b><small>{u.note}・必要 {need}</small>
            <div className="row" style={{ gap: 4 }}>
              {(['drink', 'other'] as Line[]).map((l) => <button type="button" key={l} className={`v51-sock ${l} ${conn[u.id] === l ? 'on' : ''}`} disabled={!onConn} onClick={() => onConn?.(u.id, l)} data-testid={`s2-conn-${u.id}-${l}`}>{l === 'drink' ? '飲み水' : '畑・工場用'}</button>)}
            </div>
            {v !== null && <div className="v51-gauge"><i style={{ width: `${Math.min(100, (v / need) * 100)}%` }} className={v >= need ? 'ok' : ''} /><em data-testid={`s2-got-${u.id}`}>{v}/{need}</em></div>}
          </div>
        );
      })}
      </div>
      <button type="button" className="v51-valve" disabled={!onOrder} onClick={() => onOrder?.(order === 'farm' ? 'factory' : 'farm')} data-testid="s2-valve">足りないとき先に送る：<b>{order === 'farm' ? '畑' : '工場'}</b></button>
      {f?.unsafe && <div className="v51-net-warn" data-testid="s2-unsafe">⚠ 家庭に検査していない水が届いた</div>}
    </div>
  );
}

function Tray({ part, owned, links, plan, onPlan }: { part: S2Part; owned: (id: string) => boolean; links: string[]; plan: string[]; onPlan: (p: string[]) => void }) {
  const toggle = (id: string) => {
    const c = S2_CARD_MAP[id];
    if (plan.includes(id)) { sfx('click'); onPlan(plan.filter((x) => x !== id)); return; }
    let next = [...plan, id];
    if (c.leakTo !== undefined) next = next.filter((x) => x === id || S2_CARD_MAP[x]?.leakTo === undefined);
    const v = s2Valid(next, owned, links);
    if (!v.ok) { sfx('ng'); toast(v.why ?? 'えらべない'); return; }
    if (costOf(next) > S2_BASE.budget) { sfx('ng'); toast(`予算 ${S2_BASE.budget}ミラ をこえてしまう`); return; }
    sfx('click'); onPlan(next);
  };
  return (
    <div className="v51-tray" data-testid={`s2-tray-${part}`}>
      <b>{S2_PART_LABEL[part]}に置けるもの</b>
      <div className="row" style={{ gap: 6, flexWrap: 'wrap' }}>
        {S2_CARDS.filter((c) => c.part === part && (!c.link || links.includes(c.link))).map((c) => {
          const lock = !!c.mon && !owned(c.mon);
          return <button type="button" key={c.id} className={`q5-pick ${plan.includes(c.id) ? 'sel' : ''}`} disabled={lock} onClick={() => toggle(c.id)} data-testid={`s2-card-${c.id}`} style={{ fontSize: 14, maxWidth: 260 }}>{c.label}<small>{lock ? `${MONSTER_MAP[c.mon as MonsterId]?.name ?? ''}はまだ仲間じゃない` : `${c.effect}／${c.cost}ミラ・維持 ${c.upkeep}`}</small></button>;
        })}
      </div>
    </div>
  );
}

export function S2Design({ owned, links, found, plan, conn, order, scenario = 'normal', onPlan, onConn, onOrder, onFound, onRan }: {
  owned: (id: string) => boolean; links: string[]; found: string[]; plan: string[]; conn: Conn; order: S2Order; scenario?: S2Scenario;
  onPlan: (p: string[]) => void; onConn: (u: User2, l: Line) => void; onOrder: (o: S2Order) => void; onFound: (id: string) => void; onRan: () => void;
}) {
  const [focus, setFocus] = useState<S2Part>('clean');
  const [pred, setPred] = useState<number | null>(null);
  const [reasons, setReasons] = useState<string[]>([]);
  const cards = Object.entries(S2_EVID).filter(([id]) => found.includes(id)).map(([id, c]) => ({ id, ...c }));
  const fit = evidenceFit('stage02', reasons, planParts(plan));
  const cost = costOf(plan);
  const block = pred === null ? '家庭に届く飲み水の予想を入れよう' : !reasons.length ? '根拠にする記録を1つ以上えらぼう' : !connReady(conn) ? '家庭・畑・工場を、どちらかの線につなごう' : !plan.length ? '設備を1つ以上置こう' : null;
  const run = () => {
    if (block) return;
    const ev = s2Evaluate(plan, order, scenario);
    const f = s2Run(plan, conn, scenario, order);
    const pass = ev.pass && s2RunSolved(f);
    if (!doRun('stage02', { at: Date.now(), plan: [...plan], order: [order], scenario, pred: { value: pred! }, reasons, result: { value: f.homes, pass, weak: f.weak, stars: ev.axes.map((a) => a.stars) } })) return;
    recordAttempt({ kind: 'region', scenarioId: scenario === 'normal' ? 'stage02' : `stage02@${scenario}`, planIds: [...plan, ...connIds(conn, order)], evidenceIds: reasons, predictedValue: pred!, selectedReason: reasons[0], hintPrefix: 's2.',
      actualMetrics: { value: f.homes, served: f.served, leak: Math.round(f.leak * 100), cost: f.cost, upkeep: f.upkeep, fit: fit.fit, unsafe: f.unsafe ? 1 : 0 } });
    sfx('fanfare'); onRan();
  };
  return (
    <>
      <div className="q5-prompt">水の道を組み立てよう。枠をタップして設備を置き、家庭・畑・工場をどちらの線につなぐか決める。{scenario !== 'normal' ? `（${S2_SCENARIO[scenario].label}）` : ''}</div>
      <div className="row" style={{ gap: 10, alignItems: 'stretch' }}>
        <NetCanvas plan={plan} conn={conn} order={order} f={null} play={0} focus={focus} onSlot={(p) => { sfx('click'); setFocus(p); }} onConn={(u, l) => { sfx('click'); onConn(u, l); }} onOrder={(o) => { sfx('click'); onOrder(o); }}
          onLeak={() => { sfx('clue'); setFocus('pipe'); if (!found.includes('x_leak')) onFound('x_leak'); toast('古い管のつなぎ目から水がもれている。水道管の枠で直せる'); }} />
        <div className="v51-net-ref"><Art slot="v5.s2.network" fit="cover" /><small>水の道のしくみ（説明図）</small></div>
      </div>
      <div className="row" style={{ gap: 8, alignItems: 'center' }}>
        <span style={{ fontWeight: 900 }} data-testid="s2-budget">予算 {cost}/{S2_BASE.budget}ミラ</span>
        <div className="q5-budget" style={{ flex: 1 }}><div style={{ width: `${Math.min(100, (cost / S2_BASE.budget) * 100)}%` }} /></div>
      </div>
      <Tray part={focus} owned={owned} links={links} plan={plan} onPlan={onPlan} />
      <div className="q5-card" data-testid="s2-predict">
        <h3>水を流す前に予想しよう</h3>
        <span style={{ fontWeight: 900 }}>家庭に届く「飲める水」は？（必要 {S2_SCENARIO[scenario].homes}） <Stepper value={pred} onChange={setPred} step={5} max={80} testId="s2-pred" /></span>
        <ReasonPicker cards={cards} sel={reasons} onChange={setReasons} label="この設計の根拠にする記録" />
        {reasons.length > 0 && plan.length > 0 && <div className={`v51-fit ${fit.fit}`} data-testid="s2-fit" data-fit={fit.fit}><b>{FIT_LABEL[fit.fit]}</b>{fit.per.map((p) => <small key={p.id}>・{S2_EVID[p.id]?.title}：{p.note}</small>)}</div>}
        {connProblem(conn) && <Msg kind="info" testId="s2-conn-warn">{connProblem(conn)}（このまま流すこともできる）</Msg>}
        <div className="row" style={{ justifyContent: 'space-between', marginTop: 6 }}>
          <span className="q5-muted" data-testid="s2-block">{block ?? '準備OK！ 水を流してみよう'}</span>
          <Btn variant="gold" disabled={!!block} onClick={run} testId="s2-run">水を流してみる！</Btn>
        </div>
      </div>
      <Hint5 id={scenario === 'normal' ? 's2.plan' : 's2.adv'} />
    </>
  );
}

export function S2Result({ plan, conn, order, run, history, priority, onPriority, onRetry, onNext }: {
  plan: string[]; conn: Conn; order: S2Order; run?: { pred: { value: number } }; history: Attempt[]; priority?: string; onPriority: (a: string) => void; onRetry: () => void; onNext: () => void;
}) {
  const ev = s2Evaluate(plan, order);
  const f = s2Run(plan, conn, 'normal', order);
  const pass = ev.pass && s2RunSolved(f);
  if (!run) return <Msg kind="info">まだ水を流していないよ。</Msg>;
  return (
    <>
      <div className="q5-prompt" data-testid="s2-result">{pass ? '安全な水が、村に届いた！' : f.unsafe ? '家庭に、飲み水の検査をしていない水が届いてしまった。' : 'まだ足りない。水の道のどこが弱い？'}</div>
      <NetCanvas plan={plan} conn={conn} order={order} f={f} play={history.length} />
      <div className="q5-cmp">
        <div data-testid="s2-cmp-pred">予想：家庭に <span className="big">{run.pred.value}</span></div>
        <div data-testid="s2-cmp-real">結果：家庭に <span className="big">{f.homes}</span>／{f.homesNeed}・全体 {f.served}／{f.need}<br /><span className="q5-muted">{predGap(run.pred.value, f.homes).label}</span></div>
      </div>
      <div className="q5-card"><h3>使う人の声</h3><Voices list={f.unsafe ? [{ who: '家庭', ok: false, text: '水は来たけれど、飲んでいいのか心配。おなかをこわした人が出た' }, ...s2Stakeholders(f).slice(1)] : s2Stakeholders(f)} /></div>
      <AttemptLog list={history.filter((h) => h.scenarioId === 'stage02')} label={cardLabel2} valueName="家庭の飲み水" />
      <EvalPanel ev={ev} priority={priority} onPriority={onPriority} />
      <WriteBox eventId="write:stage02.choose" stage="stage02" prompt="なぜこの水の道にした？ 予想とちがったところは、なぜだと思う？" compact />
      <div className="row" style={{ justifyContent: 'space-between' }}>
        <Btn icon="back" onClick={onRetry} testId="s2-retry">設計を直す</Btn>
        {pass && <Btn variant="gold" onClick={onNext} testId="s2-to-transfer">次へ：雨が降らない週でもためす</Btn>}
      </div>
    </>
  );
}
