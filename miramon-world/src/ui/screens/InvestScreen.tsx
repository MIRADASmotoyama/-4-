// Investment practice (2026-12-07): fictional learning models only. Investment cash and the adventure wallet are
// separate; buy in 1,000 steps; sell a lot or all lots at the current value; only realised cash moves to the wallet.
import { useState } from 'react';
import { Btn, CloseBtn, MonImg, Panel, useGame } from '../components/common';
import { Icon } from '../components/Icon';
import { WriteBox } from '../components/Quiz';
import { closeOverlay, openScreen, saveNow, toast } from '../../core/engine';
import { store } from '../../core/store';
import { sfx } from '../../core/audio';
import { logAnswer, v4r } from '../../core/v4';
import { MODELS, MODEL_MAP, NOTICE, STEP, buy, extraUnlockLabel, fromWallet, holdingsValue, lotValue, modelUnlocked, sell, toWallet } from '../../core/rules/invest';
import inv from '../../data/pack/investment.json';
import { researched } from '../v5/Research5Screen';

const STAGE_NAME: Record<string, string> = { stage01: 'グリーンランド', stage02: 'アクアバレー', stage03: 'ボルトマウンテン' };

/** A Miramon business: the monster that runs it (official art) with the business icon as a badge. */
export function BizIcon({ id, size = 60 }: { id: string; size?: number }) {
  const m = MODEL_MAP[id];
  return (
    <span className="biz-icon" style={{ width: size, height: size }} data-testid={`biz-${id}`}>
      {m?.monster && <MonImg id={m.monster as never} style={{ width: size, height: size, objectFit: 'contain' }} />}
      <img className="biz-badge" src={`assets/v4/invest/${id}.webp`} alt="" />
    </span>
  );
}

export function InvestScreen() {
  const g = useGame();
  const s = g.save;
  const st = v4r(s).invest;
  const [confirm, setConfirm] = useState<{ kind: 'buy'; model: string; amount: number } | { kind: 'sell'; ids: string[] } | null>(null);
  const [amounts, setAmounts] = useState<Record<string, number>>({});
  const [guess, setGuess] = useState<string | null>(null);
  const stageNow = (['stage03', 'stage02', 'stage01'] as const).find((x) => s.stages[x] === 'cleared') ?? 'stage01';
  const value = holdingsValue(s);
  const principal = st.lots.reduce((a, l) => a + l.principal, 0);
  const from = g.ui.overlayParams.from as string | undefined;
  const back = () => (from === 'afterClear' ? openScreen('afterClear', { stage: g.ui.overlayParams.stage }) : closeOverlay());
  const doConfirm = () => {
    if (!confirm) return;
    let msg = '';
    store.setSave((sv) => {
      if (confirm.kind === 'buy') {
        const e = buy(sv, confirm.model, confirm.amount, stageNow);
        msg = e ?? `${MODEL_MAP[confirm.model].name}に ${confirm.amount.toLocaleString()} ミラ投資した`;
        // v4.1: optional prediction before buying (kept in the learning log; never required)
        if (!e && guess) logAnswer(sv, { eventId: `invest:predict:${confirm.model}:${stageNow}`, stage: stageNow, kind: 'invest', prompt: `${MODEL_MAP[confirm.model].name}：つぎの地域のあと、評価額はどうなると思う？`, answer: guess });
      }
      else { const got = sell(sv, confirm.ids); msg = `${confirm.ids.length}口を売って ${got.toLocaleString()} ミラになった（投資用のお金へ）`; }
    });
    sfx('ok'); toast(msg); setConfirm(null); setGuess(null); saveNow();
  };
  const byModel = MODELS.map((m) => ({ m, lots: st.lots.filter((l) => l.model === m.id) }));
  // v5 (§10): no investing without research — buying unlocks for this round once the reasoning is recorded
  const needResearch = !researched(s, stageNow);
  const openResearch = () => openScreen('research5', { from: 'invest', round: stageNow, ...(from === 'afterClear' ? { stage: g.ui.overlayParams.stage } : {}) });
  return (
    <div className="inv" data-testid="invest">
      <div className="b5-head"><span className="panel-title"><Icon name="chart" size={28} />投資のれんしゅう</span><div className="inv-notice" data-testid="inv-notice">{NOTICE}</div></div>
      <CloseBtn onClick={back} />
      <div className="inv-body">
        <div className="inv-col">
          <div className="inv-money">
            <div data-testid="inv-cash"><span>投資用のお金（現金）</span><b>{st.cash.toLocaleString()} ミラ</b></div>
            <div data-testid="inv-value"><span>持っている事業の評価額</span><b>{value.toLocaleString()} ミラ</b><span className={value - principal >= 0 ? 'up' : 'down'} style={{ fontSize: 14 }}>（元本 {principal.toLocaleString()}／{value - principal >= 0 ? '+' : ''}{(value - principal).toLocaleString()}・売るまで確定しない）</span></div>
            <div data-testid="inv-wallet"><span>冒険のおさいふ</span><b>{s.mira.toLocaleString()} ミラ</b></div>
          </div>
          <div className="row" style={{ gap: 8, alignItems: 'center' }} data-testid="inv-research">
            {needResearch ? <><b style={{ flex: 1, fontSize: 15 }}>買う前に、ニュースを読んで理由を決めよう（投資しない判断もOK）。</b><Btn variant="gold" icon="scope" onClick={openResearch} testId="inv-research-open">事業を調べる</Btn></> : <><span style={{ flex: 1, fontSize: 15, fontWeight: 800 }}>この回の調べ学習は記録ずみ。</span><Btn size="small" icon="scope" onClick={openResearch} testId="inv-research-open">調べた記録を見る</Btn></>}
          </div>
          <div className="coin-say"><MonImg id="coin" /><div><b>コインモン</b><div>使うお金・残すお金・投資するお金を分けて考えよう。全部を投資しなくてもいいよ。利息や手数料はないし、ランキングもないよ。</div></div></div>
          <div className="row" style={{ gap: 6, flexWrap: 'wrap' }}>
            <Btn size="small" disabled={st.cash < STEP} onClick={() => { store.setSave((sv) => { toWallet(sv, STEP); }); sfx('ok'); }} testId="inv-to-wallet">投資用 → おさいふへ {STEP.toLocaleString()}</Btn>
            <Btn size="small" disabled={st.cash <= 0} onClick={() => { const n = st.cash; store.setSave((sv) => { toWallet(sv, n); }); sfx('ok'); }} testId="inv-to-wallet-all">現金を全部おさいふへ</Btn>
            <Btn size="small" disabled={s.mira < STEP} onClick={() => { store.setSave((sv) => { fromWallet(sv, STEP); }); sfx('ok'); }} testId="inv-from-wallet">おさいふ → 投資用へ {STEP.toLocaleString()}</Btn>
          </div>
          <div className="muted" style={{ fontSize: 14, fontWeight: 800 }} data-testid="inv-wallet-rule">きまり：投資用のお金（現金）は、元本も利益も いつでも おさいふへ移せる（移すと冒険の買い物に使える）。事業を売ったお金は、まず投資用のお金に入る。</div>
          <Panel style={{ padding: 10 }}>
            <b>持っている口（ロット）</b>{st.lots.length > 0 && <Btn size="small" variant="red" onClick={() => setConfirm({ kind: 'sell', ids: st.lots.map((l) => l.id) })} testId="inv-sell-all">全部売る</Btn>}
            <div className="col" style={{ gap: 6, marginTop: 6 }}>
              {st.lots.length === 0 && <div className="muted">まだ持っていないよ。</div>}
              {st.lots.map((l) => {
                const v = lotValue(l);
                return (
                  <div key={l.id} className="inv-lot" data-testid={`lot-${l.id}`}>
                    <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}><BizIcon id={l.model} size={36} /><div>{MODEL_MAP[l.model]?.name}<div className="muted" style={{ fontSize: 14 }}>{STAGE_NAME[l.acquiredStage]}のあとに購入・元本 {l.principal.toLocaleString()}{l.history.length ? `・変化 ${l.history.map((h) => `${h.pct >= 0 ? '+' : ''}${h.pct}%`).join(' → ')}` : ''}</div></div></div>
                    <b className={v >= l.principal ? 'up' : 'down'}>{v.toLocaleString()}</b>
                    <Btn size="small" onClick={() => setConfirm({ kind: 'sell', ids: [l.id] })} testId={`sell-${l.id}`}>売る</Btn>
                  </div>
                );
              })}
            </div>
          </Panel>
          <WriteBox eventId={`write:invest.${stageNow}`} stage={stageNow} prompt={inv.recordPrompts[1]} compact />
        </div>
        <div className="inv-col">
          {byModel.map(({ m, lots }) => {
            const open = modelUnlocked(s, m);
            const a = amounts[m.id] ?? STEP;
            return (
              <div key={m.id} className={`inv-model ${open ? '' : 'locked'}`} data-testid={`model-${m.id}`}>
                <BizIcon id={m.id} size={84} />
                <div><b>{m.name}</b>{lots.length > 0 && <span className="chip mini" style={{ marginLeft: 6 }}>{lots.length}口</span>}<div style={{ fontSize: 14, fontWeight: 700 }}>{open ? m.description : s.stages[m.unlockStage] !== 'cleared' ? `${STAGE_NAME[m.unlockStage]}を救うと選べる` : extraUnlockLabel(m)}</div></div>
                {open ? (
                  <div className="row" style={{ gap: 4 }}>
                    <Btn size="small" disabled={a <= STEP} onClick={() => setAmounts((x) => ({ ...x, [m.id]: a - STEP }))}>−</Btn>
                    <b style={{ minWidth: 60, textAlign: 'center' }}>{a.toLocaleString()}</b>
                    <Btn size="small" disabled={a + STEP > st.cash} onClick={() => setAmounts((x) => ({ ...x, [m.id]: a + STEP }))}>＋</Btn>
                    <Btn size="small" variant="gold" disabled={st.cash < a || needResearch} onClick={() => setConfirm({ kind: 'buy', model: m.id, amount: a })} testId={`buy-${m.id}`}>買う</Btn>
                  </div>
                ) : <Icon name="lock" size={34} />}
              </div>
            );
          })}
        </div>
      </div>
      {confirm && (
        <div className="overlay-dim" data-testid="inv-confirm">
          <Panel className="pop" style={{ width: 600, textAlign: 'center' }}>
            <div style={{ fontSize: 22, fontWeight: 900, marginBottom: 10 }}>
              {confirm.kind === 'buy' ? `${MODEL_MAP[confirm.model].name}に ${confirm.amount.toLocaleString()} ミラ投資する？` : `${confirm.ids.length}口を今の評価額（${confirm.ids.reduce((a, id) => a + lotValue(st.lots.find((l) => l.id === id)!), 0).toLocaleString()} ミラ）で売る？`}
            </div>
            {confirm.kind === 'buy' && (
              <div className="inv-guess" data-testid="inv-guess"><b>（えらばなくてもOK）つぎの地域のあと、どうなると思う？</b>
                <div className="row" style={{ gap: 6, justifyContent: 'center' }}>{['上がりそう', 'あまり変わらなそう', '下がりそう'].map((x) => <Btn key={x} size="small" variant={guess === x ? 'blue' : undefined} onClick={() => setGuess(guess === x ? null : x)} testId={`inv-guess-${x}`}>{x}</Btn>)}</div>
              </div>
            )}
            <div className="muted" style={{ marginBottom: 12 }}>{confirm.kind === 'buy' ? '評価額は上がることも下がることもあるよ。' : '売ったお金は「投資用のお金」に入る。冒険に使うなら、おさいふへ移そう。'}</div>
            <div className="row" style={{ justifyContent: 'center' }}><Btn onClick={() => { setConfirm(null); setGuess(null); }}>やめる</Btn><Btn variant="gold" onClick={doConfirm} testId="inv-confirm-ok">はい</Btn></div>
          </Panel>
        </div>
      )}
    </div>
  );
}
