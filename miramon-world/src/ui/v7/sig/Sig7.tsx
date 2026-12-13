// v7: the shell of the 12 signature games (one dedicated board per monster, src/ui/v7/sig/Sig*.tsx).
// Order: goal and rules → predict → operate the board (state changes as you go) → result with a concrete hint →
// reflection. Several plans can succeed; the judge is core/v7/sig7 (the pack's reference model). The example plans in
// the data are never shown.
import { useEffect, useState, type ComponentType } from 'react';
import { Btn } from '../../components/common';
import { Art } from '../../components/Art';
import { saveNow } from '../../../core/engine';
import { store } from '../../../core/store';
import { evaluateSignature, type SigCase, type SigResult } from '../../../core/v7/sig7';
import { recordGame, type Payout } from '../../../core/v7/bond';
import { SIG_INFO } from '../../../core/v7/data7';
import type { MonsterId } from '../../../core/types';
import { PayoutView, Predict, Reflect, ResultHead, type Pred } from '../Result7';
import { SIG_A } from './SigA';
import { SIG_B } from './SigB';
import { SIG_C } from './SigC';

/* eslint-disable @typescript-eslint/no-explicit-any */
export interface PlayProps { c: SigCase; plan: any; set: (p: any) => void; result: SigResult | null; mon: MonsterId }
export interface SigModule {
  /** rules shown before playing (observable information first) */
  rules: (c: SigCase) => string[];
  init: (c: SigCase) => any;
  complete: (c: SigCase, plan: any) => boolean;
  Play: ComponentType<PlayProps>;
  /** a concrete improvement hint for a failed plan */
  hint: (c: SigCase, plan: any, r: SigResult) => string;
  success: string;
  /** what the plan becomes when the judge reads it */
  toInput?: (c: SigCase, plan: any) => any;
}

const MODULES: Record<MonsterId, SigModule> = { ...SIG_A, ...SIG_B, ...SIG_C } as Record<MonsterId, SigModule>;

export function Sig7({ mon, cases, ci, onBack, onCase }: { mon: MonsterId; cases: SigCase[]; ci: number; onBack: () => void; onCase: (ci: number) => void }) {
  const mod = MODULES[mon];
  const c = cases[ci];
  const saved = store.get().save.bond?.active;
  const resume = saved?.kind === 'sig' && saved.caseId === c.id ? (saved.state as { plan: any; pred: Pred | null }) : null;
  const [plan, setPlan] = useState<any>(resume?.plan ?? mod.init(c));
  const [pred, setPred] = useState<Pred | null>(resume?.pred ?? null);
  const [result, setResult] = useState<SigResult | null>(null);
  const [pay, setPay] = useState<Payout | null>(null);
  const [rpay, setRpay] = useState<Payout | null>(null);
  const complete = mod.complete(c, plan);
  const info = SIG_INFO[mon];

  useEffect(() => {
    if (result) return;
    store.setSave((sv) => { if (sv.bond) sv.bond.active = { kind: 'sig', caseId: c.id, state: { plan, pred }, at: Date.now() }; });
  }, [plan, pred, result, c.id]);

  const run = () => {
    const r = evaluateSignature(c, mod.toInput ? mod.toInput(c, plan) : plan);
    let p: Payout = { bond: 0, exp: 0, ups: [], events: [] };
    store.setSave((sv) => {
      p = recordGame(sv, mon, c.id, { complete, success: r.ok, metrics: { plan } });
      if (sv.bond) sv.bond.active = null;
    });
    saveNow();
    setResult(r);
    setPay(p);
  };
  const reset = () => { setPlan(mod.init(c)); setResult(null); setPay(null); setRpay(null); };

  return (
    <div className="s7-wrap sig7" data-testid="sig7" data-mon={mon} data-case={c.id}>
      <Art slot={`v7.bond.backdrop.${mon}`} fit="cover" className="s7-bg" />
      <div className="s7-head">
        <div>
          <div className="s7-title">{info.title}<span className="s7-skill">代表ゲーム・{info.skill}</span></div>
          <div className="s7-intro">{info.intro}</div>
        </div>
      </div>
      <div className="s7-tabs" role="tablist">
        {cases.map((x, i) => <button key={x.id} type="button" role="tab" aria-selected={i === ci} className={`b7-chip ${i === ci ? 'on' : ''}`} data-testid={`sig7-case-${i}`} onClick={() => onCase(i)}>{i === 0 ? '初級' : '応用（条件が変わる）'}{store.get().save.bond?.cases[x.id]?.success ? ' ✓' : ''}</button>)}
      </div>
      <ul className="sig7-rules" data-testid="sig7-rules">{mod.rules(c).map((r, i) => <li key={i}>{r}</li>)}</ul>
      <div className={`s7-board sig7-board ${result?.ok ? 'win' : ''}`}>
        <mod.Play c={c} plan={plan} set={(p) => { if (!result) setPlan(p); }} result={result} mon={mon} />
      </div>
      {!result ? (
        <div className="s7-foot">
          <Predict value={pred} onChange={setPred} />
          <div className="row" style={{ gap: 8 }}>
            <Btn size="small" onClick={reset} testId="sig7-reset">最初からやり直す</Btn>
            <div className="spacer" />
            {!complete && <span className="muted" data-testid="sig7-incomplete">作戦を最後まで決めると、結果が見られるよ</span>}
            <Btn variant="gold" icon="play" disabled={!complete} onClick={run} testId="sig7-run">結果を見る</Btn>
          </div>
        </div>
      ) : (
        <div className="s7-result">
          <ResultHead mon={mon} ok={result.ok} pred={pred} text={result.ok ? mod.success : `ヒント：${mod.hint(c, plan, result)}`} />
          <PayoutView p={pay} />
          {rpay && <PayoutView p={rpay} />}
          <Reflect mon={mon} caseId={c.id} onDone={setRpay} />
          <div className="row" style={{ gap: 8, marginTop: 8 }}>
            <Btn onClick={onBack} testId="sig7-back">ゲームをえらぶ</Btn>
            <div className="spacer" />
            {!result.ok && <Btn onClick={() => { setResult(null); setPay(null); setRpay(null); }} testId="sig7-retry">作戦を直す</Btn>}
            {result.ok && ci + 1 < cases.length && <Btn variant="gold" onClick={() => onCase(ci + 1)} testId="sig7-next">応用にちょうせん</Btn>}
            {result.ok && <Btn onClick={reset} testId="sig7-again">べつの作戦もためす</Btn>}
          </div>
        </div>
      )}
    </div>
  );
}
