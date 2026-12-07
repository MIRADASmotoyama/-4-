// After a region is restored (2026-12-07): summary → [stage02/03] fictional news & price update → reason quiz →
// Dr. Mira's explanation → real-company discovery (names only now, official sources) → [stage01] 3,000 seed money +
// Coinmon/Dr. Mira tutorial → optional investing → [stage03] mid-ending + dream writing.
// The update itself was already applied once, in the restore transaction (core/region.ts).
import { useEffect, useState } from 'react';
import { Btn, MonImg, Panel, useGame } from '../components/common';
import { Icon } from '../components/Icon';
import { BizIcon } from './InvestScreen';
import { Art } from '../components/Art';
import { QuizRunner, WriteBox } from '../components/Quiz';
import { closeOverlay, openScreen } from '../../core/engine';
import { store } from '../../core/store';
import { sfx } from '../../core/audio';
import { markCleared, REGION_NAME } from '../../core/region';
import { done, once, v4r, type RegionId } from '../../core/v4';
import { PrelearnSim } from './PrelearnScreen';
import { MODEL_MAP, NOTICE, SEED, STEP, buy, modelUnlocked, roundHalfUp, seedOnce, updatesFor, MODELS } from '../../core/rules/invest';
import { COMPANY_CARDS, companyUnlocked, storyScene } from '../../content/pack';
import { MONSTER_MAP } from '../../content/monsters';
import tutorial from '../../data/pack/finance_tutorial.json';
import econ from '../../data/pack/economy_learning.json';

type Step = 'summary' | 'update' | 'reason' | 'professor' | 'company' | 'seed' | 'prelearn' | 'tutorial' | 'invest' | 'dream';

export function stepsFor(stage: RegionId, heldUpdated: boolean, prelearnDone = false): Step[] {
  // 12/07: the practice time-travel (事前学習) comes before the first real investment, once
  if (stage === 'stage01') return prelearnDone ? ['summary', 'company', 'seed', 'tutorial', 'invest'] : ['summary', 'company', 'seed', 'prelearn', 'tutorial', 'invest'];
  const s: Step[] = ['summary', 'update'];
  if (heldUpdated) s.push('reason');
  s.push('professor', 'company', 'invest');
  if (stage === 'stage03') s.push('dream');
  return s;
}

const Speaker = ({ who, children }: { who: 'dr_mira' | 'coin'; children: React.ReactNode }) => (
  <div className="coin-say" data-testid={`say-${who}`}>
    {who === 'coin' ? <MonImg id="coin" /> : <img src="assets/chars/dr_mira.webp" alt="ミラ博士" />}
    <div><b>{who === 'coin' ? 'コインモン' : 'ミラ博士'}</b><div>{children}</div></div>
  </div>
);

export function AfterClearScreen() {
  const g = useGame();
  const stage = (g.ui.overlayParams.stage as RegionId) ?? 'stage01';
  const updates = updatesFor(stage);
  const lots = v4r(g.save).invest.lots;
  const held = updates.filter((u) => lots.some((l) => l.model === u.model && l.history.some((h) => h.stage === stage)));
  const [prelearnAtStart] = useState(() => done(g.save, 'prelearn:done'));
  const steps = stepsFor(stage, held.length > 0, prelearnAtStart);
  const [i, setI] = useState(0);
  const step = steps[i];
  useEffect(() => { markCleared(stage); }, [stage]);
  const next = () => {
    sfx('click');
    if (i + 1 < steps.length) setI(i + 1);
    else finish();
  };
  const finish = () => {
    store.setSave((s) => { once(s, `after:${stage}`); });
    if (stage === 'stage03' && !g.save.flags['trial.ending']) openScreen('ending');
    else closeOverlay();
  };
  const restore = { stage01: 'greenland', stage02: 'aquavalley', stage03: 'voltmountain' }[stage];
  return (
    <div className="ac" data-testid="after-clear" style={{ backgroundImage: `linear-gradient(rgba(255,248,231,.55), rgba(191,230,255,.55)), url(assets/v4/restore/${({ stage01: 'greenland', stage02: 'aquavalley', stage03: 'voltmountain' } as Record<string, string>)[stage]}_after.webp)`, backgroundSize: 'cover', backgroundPosition: 'center' }}>
      <Panel className="ac-panel pop">
        <div className="row" style={{ justifyContent: 'space-between' }}>
          <span className="ribbon" style={{ fontSize: 22 }}>{REGION_NAME[stage]}　ふりかえり</span>
          <span className="chip" data-testid="ac-step">{i + 1} / {steps.length}</span>
        </div>
        {step === 'summary' && (
          <>
            <div className="row" style={{ gap: 10 }}>
              <figure style={{ margin: 0, flex: 1 }}><img src={`assets/v4/restore/${restore}_before.webp`} alt="" style={{ width: '100%', borderRadius: 14, border: '4px solid #1d2b53' }} /><figcaption className="chip">解決前</figcaption></figure>
              <div style={{ fontSize: 40, fontWeight: 900 }}>→</div>
              <figure style={{ margin: 0, flex: 1 }}><img src={`assets/v4/restore/${restore}_after.webp`} alt="" style={{ width: '100%', borderRadius: 14, border: '4px solid #1d2b53' }} /><figcaption className="chip">解決後</figcaption></figure>
            </div>
            <div style={{ fontSize: 19, fontWeight: 800 }}>{storyScene(stage, 'restore')?.line}</div>
            <div style={{ fontSize: 17, fontWeight: 700 }} data-testid="ac-team">作戦で活やくした仲間：{(g.save.stageBest[stage]?.team ?? []).map((id) => MONSTER_MAP[id as keyof typeof MONSTER_MAP]?.name ?? id).join('・') || '-'}　／　結果：{Object.entries(g.save.stageBest[stage]?.score ?? {}).map(([k, v]) => `${k} ${v}`).join('、')}</div>
            <WriteBox eventId={`write:${stage}.method`} stage={stage} prompt={econ.learningLog.writePrompts[1]} compact />
          </>
        )}
        {step === 'update' && (
          <>
            <div className="inv-notice" data-testid="ac-notice">{NOTICE}</div>
            <Speaker who="dr_mira">地域が変わると、それを支える事業の評価も変わることがある。架空のニュースを見てみよう。</Speaker>
            <div className="news-grid">{updates.map((u) => {
              const mine = lots.filter((l) => l.model === u.model && l.history.some((h) => h.stage === stage));
              const before = roundHalfUp(mine.reduce((a, l) => a + (l.history.find((h) => h.stage === stage)?.before ?? 0), 0));
              const after = roundHalfUp(mine.reduce((a, l) => a + (l.history.find((h) => h.stage === stage)?.after ?? 0), 0));
              return (
                <div key={u.model} className="news" data-testid={`news-${u.model}`}>
                  <span className="tag">架空ニュース</span> <BizIcon id={u.model} size={40} /> <b>{MODEL_MAP[u.model].name}</b>　<span className={u.pct >= 0 ? 'up' : 'down'}>{u.pct >= 0 ? '▲ +' : '▼ '}{u.pct}%</span>
                  <div style={{ fontWeight: 700 }}>{u.fictionalNews}</div>
                  {mine.length > 0 ? <div style={{ fontWeight: 900 }} data-testid={`mine-${u.model}`}>キミの保有：{before.toLocaleString()} → {after.toLocaleString()} ミラ（売るまで確定しない）</div> : <div className="muted">キミは持っていなかった</div>}
                </div>
              );
            })}</div>
          </>
        )}
        {step === 'reason' && (
          <QuizRunner items={held.map((u) => ({ id: u.quiz.id, prompt: `${MODEL_MAP[u.model].name}：${u.quiz.prompt}`, options: u.quiz.options, answerIndex: u.quiz.answerIndex, explanation: u.quiz.explanation }))} stage={stage} title="変化の理由を考えよう" onDone={next} />
        )}
        {step === 'professor' && (
          <>
            <Speaker who="dr_mira">評価額は、社会の変化や費用の変化で上がることも下がることもある。上がり続ける決まりも、必ず下がる決まりもないんじゃ。売るまで利益や損失は確定しないぞ。</Speaker>
            {updates.map((u) => <div key={u.model} className="lg-row"><b>{MODEL_MAP[u.model].name}</b>：{u.quiz.explanation}</div>)}
            <WriteBox eventId={`write:${stage}.invest`} stage={stage} prompt={econ.learningLog.writePrompts[4]} compact />
          </>
        )}
        {step === 'company' && <CompanyStep stage={stage} />}
        {step === 'seed' && <SeedStep />}
        {step === 'prelearn' && <PrelearnSim onDone={next} />}
        {step === 'tutorial' && <TutorialStep onDone={next} />}
        {step === 'invest' && (
          <>
            <Speaker who="coin">投資は「しなくてもいい」よ。今のお金：投資用 {v4r(g.save).invest.cash.toLocaleString()} ミラ／冒険のおさいふ {g.save.mira.toLocaleString()} ミラ。メニューの「投資」からいつでも見直せるよ。</Speaker>
            {stage === 'stage03' && <div className="muted" style={{ fontWeight: 800 }}>今回の冒険はここまで。第3で選べるようになった事業は、今回の範囲では次の変動がないよ。</div>}
            <div className="row"><Btn icon="chart" onClick={() => openScreen('invest', { from: 'afterClear', stage })} testId="ac-open-invest">投資の画面を見る</Btn></div>
          </>
        )}
        {step === 'dream' && (
          <>
            <Speaker who="dr_mira">3つの地域を救ったね。食料・水・電気は、たくさんの専門の力がつながって届いているんじゃ。</Speaker>
            <WriteBox eventId="write:dream" stage={stage} prompt={econ.learningLog.writePrompts[5]} />
          </>
        )}
        {step !== 'reason' && step !== 'tutorial' && step !== 'prelearn' && (
          <div className="row" style={{ justifyContent: 'flex-end' }}>
            <Btn variant="gold" onClick={next} testId="ac-next">{i + 1 < steps.length ? 'つぎへ' : stage === 'stage03' ? 'エンディングへ' : 'マップへもどる'}</Btn>
          </div>
        )}
      </Panel>
    </div>
  );
}

function CompanyStep({ stage }: { stage: RegionId }) {
  const g = useGame();
  const cards = COMPANY_CARDS.filter((c) => c.stage === stage);
  const unlocked = (c: (typeof cards)[number]) => companyUnlocked(g.save as never, c);
  return (
    <>
      <Panel style={{ padding: 10 }}><b>現実の世界にも、同じような技術で社会を支える会社があるよ。</b><div className="muted" style={{ fontSize: 14 }}>実在企業の事業紹介です（公式サイトで確認）。協賛・推奨ではなく、投資の対象でもありません。ゲームの架空ニュースとは関係ありません。</div></Panel>
      <div className="tt-banner" data-testid="ac-timetravel">
        <Art slot="tt.company" size={undefined} fit="cover" style={{ width: 200, height: 112, borderRadius: 12, border: '3px solid #1d2b53' }} />
        <div><b>タイムトラベラーになって、現実の世界をのぞいてみよう</b><div style={{ fontSize: 15, fontWeight: 700 }}>ミラモンの事業と同じような仕事を、現実の会社は昔から続けて、今も新しい技術で進めているよ。（紹介だけで、投資の対象ではありません）</div></div>
      </div>
      <div className="col" style={{ gap: 8 }} data-testid="ac-companies">
        {cards.map((c) => unlocked(c) ? (
          <div key={c.id} className="inv-model" data-testid={`co-${c.id}`}>
            <img src={`assets/v4/company/${c.id}.webp`} alt="" />
            <div><b style={{ fontSize: 18 }}>{c.displayName}</b>　<span className="chip mini">{c.field}</span><div style={{ fontWeight: 700 }}>{c.business}</div><div className="row" style={{ gap: 4, fontSize: 14, fontWeight: 800 }} data-testid={`co-mon-${c.id}`}>ミラモンでいうと：{c.monsterTags.map((m) => <span key={m} className="chip mini"><MonImg id={m as never} style={{ width: 22, height: 22, verticalAlign: 'middle' }} />{MONSTER_MAP[m as keyof typeof MONSTER_MAP]?.name}</span>)}の仕事に近い分野</div><div style={{ fontSize: 13 }}>出典：{c.sourceUrl}（確認日 {c.sourceChecked}）</div></div>
            <span />
          </div>
        ) : (
          <div key={c.id} className="inv-model locked" data-testid={`co-locked-${c.id}`}><Icon name="lock" size={50} /><div><b>？？？</b><div className="muted">条件を満たすと紹介される会社（ヒント：{c.extraUnlock?.includes('form') ? 'ミラモンの進化' : '技術の発見'}）</div></div><span /></div>
        ))}
      </div>
      <div className="row"><Btn size="small" icon="globe" onClick={() => openScreen('discovery', { stage })} testId="ac-discovery">現実世界への扉（くわしく）</Btn></div>
    </>
  );
}

function SeedStep() {
  const g = useGame();
  const [given, setGiven] = useState<boolean | null>(null);
  useEffect(() => { let ok = false; store.setSave((s) => { ok = seedOnce(s); }); setGiven(ok); if (ok) sfx('fanfare'); }, []);
  return (
    <>
      <Speaker who="dr_mira">グリーンランドを救ったお礼に、町の人たちから「投資の練習用のお金」{SEED.toLocaleString()}ミラが届いたよ。</Speaker>
      <div className="inv-money" data-testid="ac-seed">
        <div><span>投資用のお金</span><b>{v4r(g.save).invest.cash.toLocaleString()} ミラ</b></div>
        <div><span>冒険のおさいふ</span><b>{g.save.mira.toLocaleString()} ミラ</b></div>
        <div><span>受け取り</span><b>{given === false ? '受け取りずみ' : '1回だけ'}</b></div>
      </div>
    </>
  );
}

function TutorialStep({ onDone }: { onDone: () => void }) {
  const g = useGame();
  const lines = tutorial.firstTutorial;
  const [k, setK] = useState(0);
  const [amount, setAmount] = useState<number | null>(null);
  const [model, setModel] = useState<string | null>(null);
  const [err, setErr] = useState('');
  const L = lines[k];
  const choices = (L as { choices?: number[] }).choices;
  const avail = MODELS.filter((m) => m.unlockStage === 'stage01' && modelUnlocked(g.save, m));
  const done = () => { store.setSave((s) => { s.v4!.invest.tutorialDone = true; }); onDone(); };
  const advance = () => {
    if (choices) {
      if (amount === null) return;
      if (amount > 0) {
        if (!model) return;
        let e: string | null = null;
        store.setSave((s) => { e = buy(s, model, amount, 'stage01'); });
        if (e) { setErr(e); return; }
        sfx('ok');
      }
    }
    if (k + 1 < lines.length) setK(k + 1); else done();
  };
  return (
    <>
      <Speaker who={L.speaker as 'dr_mira' | 'coin'}>{L.line}</Speaker>
      {(L as { examples?: { principal: number; pct: number; value: number }[] }).examples && <div className="row" style={{ gap: 10 }}>{(L as { examples: { principal: number; pct: number; value: number }[] }).examples.map((e) => <div key={e.pct} className="news"><b>{e.principal.toLocaleString()} → <span className={e.pct >= 0 ? 'up' : 'down'}>{e.pct >= 0 ? '+' : ''}{e.pct}%</span> → {e.value.toLocaleString()} ミラ</b></div>)}</div>}
      {choices && (
        <>
          <div className="row" style={{ gap: 8 }}>{choices.map((c) => <Btn key={c} variant={amount === c ? 'gold' : undefined} onClick={() => { setAmount(c); setErr(''); }} testId={`tut-amt-${c}`}>{c === 0 ? '投資しない（0）' : `${c.toLocaleString()} ミラ`}</Btn>)}</div>
          {amount !== null && amount > 0 && (
            <div className="col" style={{ gap: 6 }}>
              <b>どのミラモンの事業を応援する？（{STEP.toLocaleString()}ミラずつ。ミラモンたちの架空の事業）</b>
              {avail.map((m) => <div key={m.id} className={`inv-model ${model === m.id ? '' : ''}`} style={{ background: model === m.id ? '#fff3b0' : undefined, cursor: 'pointer' }} onClick={() => setModel(m.id)} data-testid={`tut-model-${m.id}`}><BizIcon id={m.id} /><div><b>{m.name}</b><div style={{ fontSize: 14 }}>{m.description}</div></div><span>{model === m.id ? '✓' : ''}</span></div>)}
            </div>
          )}
          {err && <div className="quiz-explain ng">{err}</div>}
        </>
      )}
      <div className="row" style={{ justifyContent: 'flex-end' }}>
        <Btn variant="gold" disabled={!!choices && (amount === null || (amount > 0 && !model))} onClick={advance} testId="tut-next">{k + 1 < lines.length ? 'つぎへ' : 'わかった！'}</Btn>
      </div>
      {k === lines.length - 1 && <WriteBox eventId="write:stage01.invest" stage="stage01" prompt={tutorial.reflection[1]} compact />}
    </>
  );
}
