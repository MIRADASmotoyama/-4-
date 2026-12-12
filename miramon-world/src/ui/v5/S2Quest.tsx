// v5.1 第2ステージ「水の道をつくれ」— 村の蛇口と水源を見る → 水の実験室（検査・浄水の順番をビーカーで）→
// サンドレインの襲来（実験室を2ターン守る・負けなし）→ 水の道の設計キャンバス → 結果 → 雨が降らない週（転用）→ 鍵。
import { useState } from 'react';
import { Btn } from '../components/common';
import { Art } from '../components/Art';
import { sfx } from '../../core/audio';
import { closeOverlay, saveNow, startDialogue, toast } from '../../core/engine';
import { store } from '../../core/store';
import type { MonsterId } from '../../core/types';
import { REGION_STATES } from '../../core/v4';
import { S2_BASE, S2_CARD_MAP, S2_PART_LABEL, S2_SCENARIO, s2Evaluate, type S2Order, type S2Part, type S2Scenario } from '../../core/v5/s2';
import { S2_TRANSFER, s2Run, s2RunSolved, type Conn, type Line, type User2 } from '../../core/v5/s2net';
import type { Attempt } from '../../core/v5/attempts';
import { Hint5, Msg, RegionLinkCards, Stepper } from './common5';
import { AttemptLog } from './AttemptLog';
import { giveKey, QuestShell, recordAttempt, useQuest } from './questKit';
import { S2Lab } from './S2Lab';
import { EarlyBoard, EarlyPuzzle } from '../v6/Early6';
import { NetCanvas, S2Design, S2Result, cardLabel2, connIds } from './S2Net';

const LABELS = ['村の水道', '水の実験室', '推理ボード', '解決パズル', '水の道の設計', '結果', '雨が降らない週', '発展（任意）'];
const HYPOS = [
  { id: 'amount', label: '川の水の量が足りない' },
  { id: 'quality', label: '水がにごっていて飲めない' },
  { id: 'leak', label: '運ぶとちゅうでもれている' },
  { id: 'use', label: 'みんなが水を使いすぎている' },
];
const VILLAGE_SPOTS = [
  { id: 'tap', label: '村の蛇口', x: 30, y: 62, find: 'x_tap', text: '蛇口をひねると、茶色い水がちょろちょろ出るだけ。' },
  { id: 'pipe', label: '古い水道管', x: 52, y: 80, find: 'x_leak', text: '古い管のつなぎ目から、水がしみ出している。送った水の半分が、とちゅうでもれているらしい。' },
  { id: 'river', label: '川', x: 78, y: 40, find: 'x_river', text: '川には水がたっぷり。でも茶色くにごっている。' },
  { id: 'spring', label: 'わき水', x: 14, y: 34, find: 'x_spring', text: '岩のすき間から、すきとおった水が少しずつわいている。' },
];

export function S2Quest() {
  const { g, q, set, reach } = useQuest('stage02');
  const hasKey = !!g.save.v4?.approved?.stage02;
  const [cur, setCur] = useState(g.ui.overlayParams.adv && hasKey && q.plan.length ? 7 : Math.min(q.phase, 6));
  const go = (n: number) => { sfx('click'); reach(n); setCur(n); };
  const owned = (id: string) => !!g.save.monsters[id as MonsterId] && !g.save.monsters[id as MonsterId]!.borrowed;
  const addFound = (ids: string[]) => set((x) => { for (const id of ids) if (!x.found.includes(id)) x.found.push(id); });
  const conn = (q.slots ?? {}) as Conn;
  const order = (q.order?.[0] as S2Order) ?? 'farm';
  const history = g.save.v5?.attempts ?? [];
  const normalRuns = q.runs.filter((r) => !r.scenario || r.scenario === 'normal');
  const designProps = {
    owned, links: g.save.techs, found: q.found, plan: q.plan, conn, order,
    onPlan: (p: string[]) => set((x) => { x.plan = p; }), onConn: (u: User2, l: Line) => set((x) => { x.slots = { ...(x.slots ?? {}), [u]: l }; }),
    onOrder: (o: S2Order) => set((x) => { x.order = [o]; }), onFound: (id: string) => addFound([id]),
  };
  const afterLab = () => {
    set((x) => { if (!x.discoveries.includes('water:quality')) x.discoveries.push('water:quality'); });
    addFound(['x_need']);
    store.setSave((s) => { s.flags['s2.board'] = true; });
    const st = g.save.v4?.regions?.stage02 ?? 'arrived';
    reach(2);
    if (REGION_STATES.indexOf(st) < REGION_STATES.indexOf('firstBossDone')) { saveNow(); closeOverlay(); startDialogue('s2_raid'); return; }
    go(2);
  };
  return (
    <QuestShell stage="stage02" title="水の道をつくれ" labels={LABELS} cur={cur} reached={q.phase} onGo={setCur}>
      {cur === 0 && <Village found={q.found} hypo={q.hypo} onFound={addFound} onHypo={(h) => set((x) => { x.hypo = h; })} onNext={() => go(1)} />}
      {cur === 1 && <S2Lab found={q.found} tried={q.experiment ?? []} onFound={addFound} onTry={(o) => set((x) => { x.experiment = [...(x.experiment ?? []), o].slice(-6); })} onNext={afterLab} />}
      {cur === 2 && <EarlyBoard id="stage02" backLabel="村の水道にもどる" onBack={() => setCur(0)} onDone={() => go(3)} />}
      {cur === 3 && <EarlyPuzzle id="stage02" hasKey={hasKey} onDone={() => go(4)} />}
      {cur === 4 && <S2Design {...designProps} onRan={() => go(5)} />}
      {cur === 5 && <S2Result plan={q.plan} conn={conn} order={order} run={normalRuns.slice(-1)[0]} history={history} priority={q.priority} onPriority={(a) => set((x) => { x.priority = a; })} onRetry={() => setCur(4)} onNext={() => go(6)} />}
      {cur === 6 && <S2Transfer plan={q.plan} conn={conn} order={order} owned={owned} links={g.save.techs} transfer={q.transfer} history={history} hasKey={hasKey}
        onSave={(t) => set((x) => { x.transfer = t; })}
        onKey={() => { reach(7); const ev = s2Evaluate(q.plan, order); giveKey('stage02', q.plan, { 家庭の水: ev.flow.homes, 全体: ev.flow.served, 費用: ev.flow.cost }, { order, transfer: q.transfer?.after ?? 0 }); }} />}
      {cur === 7 && <Advanced2 {...designProps} cleared={q.advanced} onClear={(sc) => set((x) => { if (!x.advanced.includes(sc)) x.advanced.push(sc); if (!x.discoveries.includes(`water:${sc}`)) x.discoveries.push(`water:${sc}`); })} />}
    </QuestShell>
  );
}

function Village({ found, hypo, onFound, onHypo, onNext }: { found: string[]; hypo?: string; onFound: (ids: string[]) => void; onHypo: (h: string) => void; onNext: () => void }) {
  const [said, setSaid] = useState<(typeof VILLAGE_SPOTS)[number] | null>(null);
  return (
    <>
      <div className="row" style={{ gap: 12, alignItems: 'stretch' }}>
        <div className="v51-scene v51-mystery" data-testid="s2-village">
          <Art slot="v4.restore.aquavalley_before" fit="cover" />
          {VILLAGE_SPOTS.map((s) => (
            <button type="button" key={s.id} className={`v51-spot ${s.find ? 'record' : 'look'} ${s.find && found.includes(s.find) ? 'got' : ''}`} style={{ left: `${s.x}%`, top: `${s.y}%` }} onClick={() => { setSaid(s); if (s.find && !found.includes(s.find)) { sfx('clue'); onFound([s.find]); } else sfx('click'); }} data-testid={`s2-spot-${s.id}`}>
              <span>{s.label}</span>
            </button>
          ))}
          {said?.id === 'tap' && <div className="v51-tap-drip" data-testid="s2-tap-drip"><i /><i /><i /></div>}
          {said && <div className="v51-bubble" data-testid="s2-bubble"><span className="q5-tag">{said.find ? '記録' : '観察'}</span>{said.text}</div>}
        </div>
        <div className="q5-card" style={{ width: 300, flex: 'none' }}>
          <h3>なにが起きている？</h3>
          <div className="q5-muted">川には水がたっぷりあるのに、村の人は安全な水が飲めない。村の中を調べてみよう。</div>
          <div style={{ fontWeight: 900, marginTop: 8 }}>いちばんの原因は？（予想）</div>
          <div className="col" style={{ gap: 6, marginTop: 6 }}>{HYPOS.map((h) => <button type="button" key={h.id} className={`q5-pick ${hypo === h.id ? 'sel' : ''}`} onClick={() => { sfx('click'); onHypo(h.id); }} data-testid={`s2-hypo-${h.id}`}>{h.label}</button>)}</div>
        </div>
      </div>
      <Hint5 id="s2.hypo" />
      <div className="row" style={{ justifyContent: 'flex-end' }}><Btn variant="gold" disabled={!hypo || !found.includes('x_tap')} onClick={onNext} testId="q5-next">水を実験室で調べる</Btn></div>
      {!found.includes('x_tap') && <small className="q5-muted">村の蛇口を調べてから、実験室へ行こう。</small>}
    </>
  );
}

type Tr = { pred: number; same: number; changed?: string[]; after?: number; done: boolean };
function S2Transfer({ plan, conn, order, owned, links, transfer, history, hasKey, onSave, onKey }: {
  plan: string[]; conn: Conn; order: S2Order; owned: (id: string) => boolean; links: string[]; transfer?: Tr; history: Attempt[]; hasKey: boolean; onSave: (t: Tr) => void; onKey: () => void;
}) {
  const sc = S2_TRANSFER.scenario;
  const [pred, setPred] = useState<number | null>(null);
  const [mine, setMine] = useState<string[]>(plan);
  const [play, setPlay] = useState(0);
  const [focus, setFocus] = useState<S2Part>('tank');
  const same = s2Run(plan, conn, sc, order);
  const after = s2Run(mine, conn, sc, order);
  const changed = [...mine.filter((x) => !plan.includes(x)), ...plan.filter((x) => !mine.includes(x))];
  const stage = !transfer ? 0 : !transfer.done ? 1 : 2;
  const pick = (id: string) => {
    const has = mine.includes(id);
    let next = has ? mine.filter((x) => x !== id) : [...mine, id];
    if (!has && S2_CARD_MAP[id].leakTo !== undefined) next = next.filter((x) => x === id || S2_CARD_MAP[x]?.leakTo === undefined);
    const add = next.filter((x) => !plan.includes(x)).length; const rem = plan.filter((x) => !next.includes(x)).length;
    if (add > 1 || rem > 1) { sfx('ng'); toast('この週は「1か所だけ」変えよう（1つ外して1つ足す まで）'); return; }
    if (next.reduce((a, x) => a + (S2_CARD_MAP[x]?.cost ?? 0), 0) > S2_BASE.budget) { sfx('ng'); toast(`予算 ${S2_BASE.budget}ミラ をこえてしまう`); return; }
    sfx('click'); setMine(next);
  };
  const runSame = () => { sfx('fanfare'); setPlay((p) => p + 1); onSave({ pred: pred!, same: same.homes, done: false }); recordAttempt({ kind: 'transfer', scenarioId: `stage02@${sc}`, planIds: [...plan, ...connIds(conn, order)], evidenceIds: [], predictedValue: pred!, hintPrefix: 's2.', actualMetrics: { value: same.homes, served: same.served } }); };
  const runAfter = () => { sfx('fanfare'); setPlay((p) => p + 1); onSave({ pred: transfer!.pred, same: transfer!.same, changed, after: after.homes, done: true }); recordAttempt({ kind: 'transfer', scenarioId: `stage02@${sc}`, planIds: [...mine, ...connIds(conn, order)], evidenceIds: [], hintPrefix: 's2.', actualMetrics: { value: after.homes, served: after.served } }); };
  return (
    <>
      <div className="q5-prompt" data-testid="s2-transfer">{S2_TRANSFER.label}：{S2_TRANSFER.text}</div>
      {stage === 0 && (
        <div className="q5-card">
          <h3>同じ水の道のままだと、家庭に届く飲み水は？（必要 {S2_SCENARIO[sc].homes}）</h3>
          <div className="row" style={{ gap: 12, alignItems: 'center' }}><Stepper value={pred} onChange={setPred} step={5} max={80} testId="s2-tr-pred" /><Btn variant="gold" disabled={pred === null} onClick={runSame} testId="s2-tr-run">同じ設計で流す</Btn></div>
        </div>
      )}
      {stage >= 1 && <NetCanvas plan={stage === 1 ? plan : mine} conn={conn} order={order} f={stage === 1 ? same : after} play={play} focus={stage === 1 ? focus : undefined} onSlot={stage === 1 ? setFocus : undefined} />}
      {stage === 1 && (
        <>
          <Msg kind="info" testId="s2-tr-same">予想 {transfer!.pred} → 結果 家庭に {same.homes}／{same.homesNeed}・全体 {same.served}／{same.need}。1か所だけ変えて、もう一度流そう。</Msg>
          <div className="v51-tray">
            <b>枠をタップして、変える設備をえらぶ（今：{S2_PART_LABEL[focus]}）</b>
            <div className="row" style={{ gap: 6, flexWrap: 'wrap' }}>
              {Object.values(S2_CARD_MAP).filter((c) => c.part === focus && (!c.link || links.includes(c.link)) && (!c.mon || owned(c.mon))).map((c) => <button type="button" key={c.id} className={`q5-pick ${mine.includes(c.id) ? 'sel' : ''}`} onClick={() => pick(c.id)} data-testid={`s2-card-${c.id}`} style={{ fontSize: 14, maxWidth: 260 }}>{c.label}<small>{c.effect}／{c.cost}ミラ</small></button>)}
            </div>
          </div>
          <div className="row" style={{ justifyContent: 'space-between' }}>
            <span className="q5-muted" data-testid="s2-tr-diff">{changed.length ? `変えた：${changed.map(cardLabel2).join('・')}` : 'まだ何も変えていない'}</span>
            <Btn variant="gold" disabled={!changed.length} onClick={runAfter} testId="s2-tr-run2">変えた設計で流す</Btn>
          </div>
        </>
      )}
      {stage === 2 && (
        <>
          <Msg kind={s2RunSolved(after) ? 'ok' : 'info'} testId="s2-tr-res">同じ設計 家庭に {transfer!.same} → 1か所変えて {transfer!.after}（全体 {same.served} → {after.served}）。{transfer!.after! > transfer!.same ? '変えた設備が、雨が降らない週の弱いところをおぎなった。' : after.served > same.served ? `家庭の水は同じでも、畑・工場をふくむ全体は ${same.served} → ${after.served} にふえた。` : '数は変わらなかった（へった）。この週に へったのは、どの水だった？'}</Msg>
          <AttemptLog list={history.filter((h) => h.scenarioId === `stage02@${sc}`)} label={cardLabel2} valueName="家庭の飲み水" testId="s2-tr-log" />
          <div className="row" style={{ justifyContent: 'space-between' }}>
            <Btn onClick={() => { setMine(plan); onSave({ pred: transfer!.pred, same: transfer!.same, done: false }); }} testId="s2-tr-again">別の1か所でためす</Btn>
            {!hasKey ? <Btn variant="gold" onClick={onKey} testId="s2-key">ふだんの週の設計で 鍵を受けとる</Btn> : <Msg kind="ok" testId="s2-keyed">作戦の鍵を持っている。本部から「水の吸収を止める決戦へ」。</Msg>}
          </div>
        </>
      )}
      <Hint5 id="s2.transfer" steps={['雨が降らない週に、へったのはどの水？', '飲み水の線と、畑・工場用の線のメーターを見くらべよう。', '雨がなくても使える水を、前もってためておく設備はある？', '貯水タンクは、雨が降らない週に飲める水をおぎなえる。畑の水を節約する工夫でも、飲み水を家庭に回せる。']} />
    </>
  );
}

function Advanced2({ cleared, onClear, ...p }: { owned: (id: string) => boolean; links: string[]; found: string[]; plan: string[]; conn: Conn; order: S2Order; onPlan: (p: string[]) => void; onConn: (u: User2, l: Line) => void; onOrder: (o: S2Order) => void; onFound: (id: string) => void; cleared: string[]; onClear: (sc: string) => void }) {
  const sc: S2Scenario = 'growth';
  const [ran, setRan] = useState(0);
  const f = s2Run(p.plan, p.conn, sc, p.order);
  return (
    <>
      <div className="q5-prompt">発展：{S2_SCENARIO[sc].label}（{S2_SCENARIO[sc].text}）。今の水の道で、だいじょうぶ？</div>
      {!ran ? <S2Design {...p} scenario={sc} onRan={() => { setRan((r) => r + 1); const sv = store.get().save.v5?.quests?.stage02; if (s2RunSolved(s2Run(sv?.plan ?? p.plan, (sv?.slots ?? p.conn) as Conn, sc, p.order))) onClear(sc); }} />
        : (
          <>
            <NetCanvas plan={p.plan} conn={p.conn} order={p.order} f={f} play={ran} />
            <Msg kind={s2RunSolved(f) ? 'ok' : 'ng'} testId="s2-adv-res">{s2RunSolved(f) ? '人がふえても、家庭に飲める水が届いた！' : '足りなくなった。どの水が足りない？ 浄水の量や、再利用・節約で補おう。'}</Msg>
            <Btn onClick={() => setRan(0)} testId="s2-adv-again">設計にもどる</Btn>
          </>
        )}
      {cleared.includes(sc) && <Msg kind="info" testId="s2-adv-cleared">発展ミッション クリアずみ</Msg>}
      <RegionLinkCards stage="stage02" />
    </>
  );
}
