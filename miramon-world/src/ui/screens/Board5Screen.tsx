// 5-step problem-solving board (2026-12-07): problem → causes → assign (one slot per screen) → impact → verify.
// One question per screen, related picture only; the numbers come from the existing stage rules (board5.ts).
// Success = the key for the final boss. The previous boards (cause map / detailed placement) stay available.
import { useEffect, useMemo, useState } from 'react';
import { Btn, CloseBtn, MonImg, Panel, useGame } from '../components/common';
import { Icon } from '../components/Icon';
import { WriteBox } from '../components/Quiz';
import { MONSTER_MAP } from '../../content/monsters';
import { lessonFor, PACK_MON } from '../../content/pack';
import { closeOverlay, openScreen, toast } from '../../core/engine';
import { store } from '../../core/store';
import { sfx } from '../../core/audio';
import type { MonsterId } from '../../core/types';
import { B5_SLOTS, b5Options, b5Simulate, usedElsewhere, type B5Plan, type B5Result, type B5Stage } from '../../core/rules/board5';
import { STAGE01_TECH } from '../../core/rules/stage01';
import { TECH_MAP } from '../../content/techs';
import { usedActionIds } from '../../content/actions';
import { growthOf } from './placementParts';
import { approve, editedAfterApproval, REGION_NAME } from '../../core/region';
import { hasKey, logAnswer, saveBoardProgress } from '../../core/v4';
import { bus } from '../../core/bus';
import { EVIDENCE, FACTS, HYPOTHESES, PRED_LABEL, WHO_LABEL, altPlan, compareOptions, impactTruth, impactWhy, verifyTable, type BoardProgress, type Pred, type Who } from '../../core/rules/inquiry';
import { boardTechsFor, NOT_ON_BOARD, SKIP_TEXT, toggleTech, type BoardTechStage } from '../../core/rules/miralinkBoard';

const STEPS = ['問題', '原因', '担当', '影響', '検証'];
const RECRUIT_SPOT: Record<string, string> = { aqua: 'cave_crystal', friz: 'cave_ice', seed: 'secret_forest' };
const FLAG = { stage01: 's1', stage02: 's2', stage03: 's3' } as const;
const img = (p?: string) => (p ? `assets/v4/${p.replace('assets/additions/', '').replace(/^board\//, 'board/').replace(/^icons\/(.*)\.png$/, 'icons/$1.webp')}` : '');

export function Board5Screen() {
  const g = useGame();
  const stage = (g.ui.overlayParams.stage as B5Stage) ?? 'stage01';
  const lesson = lessonFor(stage);
  const st = (id: string) => lesson.steps.find((x) => x.id === id)!;
  const prev = g.save.v4?.approved?.[stage];
  // v4.1 mid-way save: question position, plan, links/evidence, hypothesis, predictions
  const [saved] = useState<BoardProgress | undefined>(() => (g.ui.overlayParams.step === undefined ? g.save.v4?.boardProg?.[stage] : undefined));
  const [step, setStep] = useState<number>(Number(g.ui.overlayParams.step ?? saved?.step ?? (g.save.flags[`${FLAG[stage]}.board`] ? 2 : 0)));
  const [plan, setPlan] = useState<B5Plan>(() => saved?.plan ?? (prev?.plan as B5Plan) ?? (stage === 'stage02' ? { route: 'B' } : {}));
  const [techs, setTechs] = useState<string[]>(saved?.techs ?? prev?.techs ?? []);
  const [slotIdx, setSlotIdx] = useState(saved?.slotIdx ?? 0);
  const [links, setLinks] = useState<number[]>(saved?.links ?? []);
  const [evidence, setEvidence] = useState<Record<number, string>>(saved?.evidence ?? {});
  const [hypo, setHypo] = useState<boolean>(saved?.hypo ?? false);
  const [preds, setPreds] = useState<Partial<Record<Who, Pred>>>(saved?.preds ?? {});
  const [verified, setVerified] = useState(false);
  const growth = useMemo(() => growthOf(), []);
  const res = b5Simulate(stage, plan, techs, growth, g.save.techs);
  useEffect(() => {
    if (verified && res.success) return; // cleared when the key is approved
    store.setSave((s) => saveBoardProgress(s, stage, { step, slotIdx, plan, techs, links, evidence, hypo, preds, at: Date.now() }));
  }, [step, slotIdx, plan, techs, links, evidence, hypo, preds]); // eslint-disable-line react-hooks/exhaustive-deps
  const go = (n: number) => { sfx('click'); setStep(n); };
  /** back to the adventure to recruit: the board state is saved; walk there with the 行き先 navigation when the place is on this map */
  const goRecruit = (id: string) => {
    sfx('click');
    const spot = (g.ui.navList ?? []).find((n) => n.id === RECRUIT_SPOT[id] || n.id.endsWith(`wild_${id}`));
    closeOverlay();
    toast(`${PACK_MON[id as MonsterId]?.recruitment.place ?? ''}へ。仲間にしたら、本部からボードの続きができるよ`);
    if (spot) setTimeout(() => bus.emit('navTo', { id: spot.id }), 400);
  };
  const art = (paths?: string[], i = 0) => paths?.length ? <img src={img(paths[Math.min(i, paths.length - 1)])} alt="" data-testid="b5-art" /> : null;
  const head = (
    <div className="b5-head">
      <span className="panel-title"><Icon name="chart" size={28} />課題解決ボード：{REGION_NAME[stage]}</span>
      <div className="b5-steps" data-testid="b5-steps">{STEPS.map((x, i) => <span key={x} className={i === step ? 'on' : i < step ? 'done' : ''}>{i + 1}.{x}</span>)}</div>
      {saved && <span className="chip" data-testid="b5-resumed">前回の続きから</span>}
      <span className="chip">{step + 1}/5</span>
    </div>
  );
  return (
    <div className="b5" data-testid="board5">
      {head}
      <CloseBtn onClick={closeOverlay} />
      {step === 0 && <ProblemStep stage={stage} s={st('problem')} art={art(st('problem').visualCandidates)} clues={g.save.clues} onOk={() => go(1)} />}
      {step === 1 && <CausesStep stage={stage} s={st('causes')} art={(i) => art(st('causes').visualCandidates, i)} clues={g.save.clues}
        links={links} evidence={evidence} hypo={hypo} onLink={setLinks} onEvidence={setEvidence} onHypo={setHypo}
        onOk={() => { store.setSave((s) => { s.flags[`${FLAG[stage]}.board`] = true; }); go(2); }} onBack={() => go(0)} />}
      {step === 2 && (() => {
        const slots = B5_SLOTS[stage];
        const sl = slots[slotIdx];
        const card = st('assign').cards?.[sl.card];
        const opts = b5Options(stage, sl.key, growth);
        const owned = (id: string) => !!g.save.monsters[id as MonsterId] && !g.save.monsters[id as MonsterId]!.borrowed;
        const isMon = (id: string) => id in MONSTER_MAP;
        const cur = plan[sl.key];
        return (
          <>
            <div className="b5-body">
              <div className="b5-art">{art(st('assign').visualCandidates, sl.card)}<div className="muted" style={{ fontWeight: 800 }}>{card?.benefit ? `よい点：${card.benefit}` : ''}<br />{card?.tradeoff ? `気をつける点：${card.tradeoff}` : ''}</div></div>
              <div className="b5-main">
                <div className="row" style={{ gap: 6 }}>{slots.map((x, i) => <span key={x.key} className={`chip ${i === slotIdx ? '' : 'mini'}`} style={{ background: i === slotIdx ? '#ffd23f' : plan[x.key] ? '#c8f0b8' : '#fff' }}>{x.label}{plan[x.key] ? '✓' : ''}</span>)}</div>
                <div className="b5-prompt" data-testid="b5-slot">{sl.label}：{sl.kind === 'route' ? 'どのルートで水を運ぶ？' : `${card?.solution ?? ''}。だれに任せる？`}</div>
                {sl.optional && <div className="muted" style={{ fontWeight: 800 }}>この枠はなくても成功できることがあるよ（費用と効果をくらべよう）。</div>}
                <div className="b5-slot">
                  {opts.map((o) => {
                    const mon = isMon(o.id);
                    const have = !mon || owned(o.id);
                    const busy = have && usedElsewhere(stage, plan, sl.key, o.id);
                    return (
                      <div key={o.id} className="b5-candwrap">
                      <button type="button" className={`b5-cand ${cur === o.id ? 'sel' : ''} ${!have || busy ? 'locked' : ''}`} disabled={busy}
                        onClick={() => { if (!have) { sfx('ng'); toast(`${MONSTER_MAP[o.id as MonsterId]?.name ?? o.id}はまだ仲間じゃない。「仲間にしに行く」で会いに行こう`); return; } sfx('click'); setPlan((p) => ({ ...p, [sl.key]: o.id })); setVerified(false); }} data-testid={`b5-opt-${o.id}`}>
                        {mon ? <MonImg id={o.id as MonsterId} form={g.save.monsters[o.id as MonsterId]?.form} silhouette={!have} /> : <Icon name={sl.kind === 'route' ? 'map' : 'home'} size={60} />}
                        <div>{mon ? MONSTER_MAP[o.id as MonsterId].name : o.label}{o.evo ? '（進化）' : ''}</div>
                        <div style={{ fontSize: 14 }}>{have ? o.effect : 'まだ仲間じゃない'}</div>
                        <div style={{ fontSize: 14 }}>{o.cost}ミラ</div>
                        {!have && <div className="where">いる場所：{PACK_MON[o.id as MonsterId]?.recruitment.place ?? '？'}</div>}
                        {busy && <div className="where">ほかの枠で活やく中</div>}
                      </button>
                      {!have && <button type="button" className="b5-goto" onClick={() => goRecruit(o.id)} data-testid={`b5-goto-${o.id}`}>仲間にしに行く</button>}
                      </div>
                    );
                  })}
                  {sl.optional && <button type="button" className={`b5-cand ${!cur ? 'sel' : ''}`} onClick={() => { setPlan((p) => ({ ...p, [sl.key]: undefined })); setVerified(false); }} data-testid="b5-opt-none"><Icon name="close" size={60} /><div>なし</div><div style={{ fontSize: 14 }}>費用 0</div></button>}
                </div>
                {/* v4.1 F: the comparison uses the space under the candidates (open by default) */}
                <CompareTable stage={stage} slot={sl.key} growth={growth} owned={owned} />
              </div>
            </div>
            <div className="b5-foot">
              <Btn icon="back" onClick={() => (slotIdx > 0 ? setSlotIdx(slotIdx - 1) : go(1))}>もどる</Btn>
              <span className="chip">予算 {res.cost}/{res.budget}ミラ（プロジェクト用。おこづかいは減らない）</span>
              <Btn variant="gold" disabled={!cur && !sl.optional} onClick={() => (slotIdx + 1 < slots.length ? setSlotIdx(slotIdx + 1) : go(3))} testId="b5-next">つぎへ</Btn>
            </div>
          </>
        );
      })()}
      {step === 3 && (
        <>
          <div className="b5-body">
            <div className="b5-art">{art(st('impact').visualCandidates, 0)}{art(st('impact').visualCandidates, 1)}</div>
            <div className="b5-main">
              <div className="b5-prompt">{st('impact').prompt}</div>
              <ImpactPredict stage={stage} res={res} preds={preds} onPred={(w, p) => { sfx('click'); setPreds((x) => ({ ...x, [w]: p })); }}
                alt={altPlan(stage, plan, techs, (id) => !!g.save.monsters[id as MonsterId] && !g.save.monsters[id as MonsterId]!.borrowed, growth, g.save.techs)} />
              <WriteBox eventId={`write:${stage}.impact`} stage={stage} prompt={st('impact').reflection ?? 'この計画で、だれにどんな影響がある？'} />
            </div>
          </div>
          <div className="b5-foot"><Btn icon="back" onClick={() => { setSlotIdx(B5_SLOTS[stage].length - 1); go(2); }}>もどる</Btn><span /><Btn variant="gold" disabled={Object.keys(preds).length < 3} onClick={() => go(4)} testId="b5-next">つぎへ</Btn></div>
        </>
      )}
      {step === 4 && (
        <>
          <div className="b5-body">
            <div className="b5-art">{art(st('verify').visualCandidates, verified && res.success ? 2 : 0)}</div>
            <div className="b5-main">
              <div className="b5-prompt">{st('verify').prompt}</div>
              {stage === 'stage01' && STAGE01_TECH.filter((t) => g.save.techs.includes(t.id)).length > 0 && (
                <div className="row" style={{ flexWrap: 'wrap', gap: 6 }}><b>技術カード：</b>{STAGE01_TECH.filter((t) => g.save.techs.includes(t.id)).map((t) => <Btn key={t.id} size="small" variant={techs.includes(t.id) ? 'blue' : undefined} onClick={() => { setTechs((x) => (x.includes(t.id) ? x.filter((y) => y !== t.id) : [...x, t.id])); setVerified(false); }} testId={`b5-tech-${t.id}`}>{TECH_MAP[t.id].name}（{t.cost}ミラ）</Btn>)}</div>
              )}
              {stage !== 'stage01' && <BoardTechCards stage={stage} plan={plan} techs={techs} growth={growth} onToggle={(id) => { sfx('click'); setTechs((x) => toggleTech(x, id)); setVerified(false); }} />}
              <VerifyTable stage={stage} plan={plan} techs={techs} growth={growth} discovered={g.save.techs} />
              {!verified ? (
                <Btn variant="gold" size="big" disabled={res.overBudget} onClick={() => {
                  setVerified(true);
                  sfx(res.success ? 'fanfare' : 'ng');
                  store.setSave((s) => logAnswer(s, { eventId: `board:${stage}.verify`, stage, kind: 'board', prompt: '作戦の検証', answer: `${res.success ? '成功' : '不足'}：${res.team.join('+')}${(stage === 'stage01' ? techs : res.techApplied ?? []).length ? `／技術：${(stage === 'stage01' ? techs : res.techApplied ?? []).map((t) => TECH_MAP[t]?.name ?? t).join('・')}` : ''}` }));
                  const used = stage === 'stage01' ? techs : (res.techApplied ?? []);
                  if (res.success) store.setSave((s) => saveBoardProgress(s, stage, null));
                  if (res.success) approve({ stage, team: res.team, techs: used, plan: { ...plan }, score: res.score, usedActions: usedActionIds(stage === 'stage01' ? { stage, team: plan, techs } : stage === 'stage02' ? { stage, plan: { ...plan, route: (plan.route as 'A' | 'B') ?? 'B' }, techs: used } : { stage, plan, techs: used }) });
                  else editedAfterApproval(stage);
                }} testId="b5-verify">{res.overBudget ? `予算オーバー（${res.cost}/${res.budget}）` : 'この作戦で確かめる'}</Btn>
              ) : (
                <>
                  {res.meters.map((m) => (
                    <div key={m.label} className="b5-meter"><span>{m.label}</span><div className={`bar ${m.ok ? '' : 'ng'}`}><i style={{ width: `${Math.min(100, (m.value / m.max) * 100)}%` }} /><u style={{ left: `${Math.min(100, (m.goal / m.max) * 100)}%` }} /></div><span>{m.value}{m.unit}{m.ok ? ' ✓' : ' ✗'}</span></div>
                  ))}
                  {res.success ? (
                    <div className="b5-key" data-testid="b5-success"><img src="assets/v4/icons/boss_key.webp" alt="" style={{ width: 64, height: 64 }} />作戦成功！ 「作戦の鍵」を手に入れた。この鍵でボスのバリアを開けられる。</div>
                  ) : (
                    <Panel style={{ padding: 10 }} data-testid="b5-fail"><b>まだ足りないところ（1つずつ直そう）：</b><div style={{ fontWeight: 800, margin: '4px 0' }}>{res.hints[0] ?? '目標にとどかなかった。'}</div>
                      {res.weak && <Btn size="small" icon="back" onClick={() => { setSlotIdx(Math.max(0, B5_SLOTS[stage].findIndex((x) => x.key === res.weak))); setVerified(false); go(2); }} testId="b5-fix">「{B5_SLOTS[stage].find((x) => x.key === res.weak)?.label}」を見直す</Btn>}
                    </Panel>
                  )}
                </>
              )}
            </div>
          </div>
          <div className="b5-foot">
            <Btn icon="back" onClick={() => { setVerified(false); go(3); }}>もどる</Btn>
            <div className="row" style={{ gap: 6 }}>
              <Btn size="small" icon="chart" onClick={() => openScreen('placement', { stage, team: stage === 'stage01' ? plan : undefined })} testId="b5-detail">くわしい配置画面</Btn>
              <Btn size="small" icon="book" onClick={() => openScreen('board', { stage })} testId="b5-oldboard">原因マップ（前のボード）</Btn>
            </div>
            {verified && res.success && hasKey(g.save, stage)
              ? <Btn variant="gold" size="big" onClick={() => openScreen('party', { stage, mode: 'final' })} testId="b5-boss">鍵を持ってボスへ</Btn>
              : <Btn onClick={() => { if (!res.success && verified) toast('作戦はあとで見直せるよ。プロジェクト本部からもう一度開ける'); closeOverlay(); }}>とじる</Btn>}
          </div>
        </>
      )}
    </div>
  );
}

type LessonStep = ReturnType<typeof lessonFor>['steps'][number];

/** 1. 問題：住民の声と調査の数字（事実）を見てから、何が起きているかを選ぶ。答えは先に出さない。 */
function ProblemStep({ stage, s, art, clues, onOk }: { stage: B5Stage; s: LessonStep; art: React.ReactNode; clues: string[]; onOk: () => void }) {
  const [picked, setPicked] = useState<number | null>(null);
  const ok = picked === s.answerIndex;
  return (
    <>
      <div className="b5-body">
        <div className="b5-art">{art}</div>
        <div className="b5-main">
          <div className="b5-facts" data-testid="b5-facts"><b>わかっている事実（聞きこみ・調査）</b>
            {FACTS[stage].map((f) => {
              const known = !f.clue || clues.includes(f.clue);
              return <div key={f.id} className={`b5-fact ${known ? '' : 'unknown'}`} data-testid={`b5-fact-${f.id}`}><span className="who">{f.who}</span>{known ? f.text : 'まだ調べていない（調べるとわかる）'}</div>;
            })}
          </div>
          <div className="b5-prompt" data-testid="b5-problem">{s.prompt}</div>
          {s.options!.map((o, k) => (
            <button key={k} type="button" className={`quiz-opt ${picked === k ? (ok ? 'ok' : 'ng') : ''}`} data-testid={`b5-p-${k}`} onClick={() => {
              setPicked(k); sfx(k === s.answerIndex ? 'ok' : 'ng');
              store.setSave((sv) => logAnswer(sv, { eventId: `board:${stage}.problem`, stage, kind: 'board', prompt: s.prompt, answer: o }));
            }}>{o}</button>
          ))}
          {picked !== null && <div className={`quiz-explain ${ok ? 'ok' : 'ng'}`}><Icon name={ok ? 'check' : 'hint'} size={22} />{ok ? 'そのとおり！ 事実の数字から、いちばん困っていることがわかるね。' : s.wrongHint}</div>}
        </div>
      </div>
      <div className="b5-foot"><span /><span /><Btn variant="gold" disabled={!ok} onClick={onOk} testId="b5-next">つぎへ</Btn></div>
    </>
  );
}

/**
 * 2. 原因：原因 → 結果をつなぎ、そのつながりを支える証拠カードを1枚ずつ選ぶ。
 * 全部つないだら、強い仮説と不十分な仮説をくらべる。つないだ関係は画面に残る。
 */
function CausesStep({ stage, s, art, clues, links, evidence, hypo, onLink, onEvidence, onHypo, onOk, onBack }: {
  stage: B5Stage; s: LessonStep; art: (i: number) => React.ReactNode; clues: string[];
  links: number[]; evidence: Record<number, string>; hypo: boolean;
  onLink: (x: number[]) => void; onEvidence: (x: Record<number, string>) => void; onHypo: (x: boolean) => void; onOk: () => void; onBack: () => void;
}) {
  const chains = (s.chains ?? []).map((c) => c.split('→'));
  const effects = useMemo(() => chains.map((c, i) => ({ i, t: c[1] })).sort((a, b) => (a.t.length * 7 + a.i * 3) % 5 - (b.t.length * 7 + b.i * 3) % 5), [s]); // eslint-disable-line react-hooks/exhaustive-deps
  const evCards = EVIDENCE[stage];
  const evOrder = useMemo(() => evCards.map((_, i) => i).sort((a, b) => ((a * 5 + 3) % 7) - ((b * 5 + 3) % 7)), [evCards]);
  const hypos = HYPOTHESES[stage];
  const hypoOrder = stage === 'stage02' ? [1, 0] : [0, 1];
  const [cause, setCause] = useState<number | null>(null);
  const [miss, setMiss] = useState<number | null>(null);
  const [evMiss, setEvMiss] = useState<string | null>(null);
  const [hPick, setHPick] = useState<number | null>(hypo ? hypos.findIndex((h) => h.strong) : null);
  const needEv = links.find((i) => !evidence[i]);
  const pickEffect = (i: number) => {
    if (cause === null || needEv !== undefined) return;
    if (i === cause) { sfx('ok'); onLink([...links, i]); setCause(null); setMiss(null); }
    else { sfx('ng'); setMiss(i); store.setSave((sv) => logAnswer(sv, { eventId: `board:${stage}.causes`, stage, kind: 'board', prompt: s.prompt, answer: `${chains[cause][0]}→${chains[i][1]}`, hint: true })); }
  };
  const pickEvidence = (id: string) => {
    if (needEv === undefined) return;
    if (evCards[needEv]?.id === id) { sfx('ok'); onEvidence({ ...evidence, [needEv]: id }); setEvMiss(null); }
    else { sfx('ng'); setEvMiss(id); store.setSave((sv) => logAnswer(sv, { eventId: `board:${stage}.evidence`, stage, kind: 'board', prompt: '原因と結果を支える証拠', answer: `${chains[needEv][0]}：${evCards.find((e) => e.id === id)?.title ?? id}`, hint: true })); }
  };
  const allLinked = links.length === chains.length && needEv === undefined;
  const evTitle = (id?: string) => evCards.find((e) => e.id === id)?.title ?? '';
  return (
    <>
      <div className="b5-body">
        <div className="b5-art">{art(cause ?? links[links.length - 1] ?? 0)}
          <div className="b5-graph" data-testid="b5-graph"><b>キミがつないだ「原因 → 結果」</b>{links.length ? links.map((i) => <div key={i} className="edge">{chains[i][0]}<span className="arrow">→</span>{chains[i][1]}<span className="arrow">→</span>困りごと{evidence[i] && <span className="ev" data-testid={`b5-edge-ev-${i}`}>証拠：{evTitle(evidence[i])}</span>}</div>) : <span className="muted">まだない</span>}</div>
        </div>
        <div className="b5-main">
          <div className="b5-prompt">{s.prompt}</div>
          {needEv === undefined && !allLinked && <div className="muted" style={{ fontWeight: 800 }}>左の「原因」をえらんでから、右の「その結果」をえらぼう。</div>}
          {needEv === undefined && !allLinked && (
            <div className="b5-chain">
              <div className="col" style={{ gap: 8 }}>{chains.map((c, i) => <button key={i} type="button" className={`b5-card ${links.includes(i) ? 'ok' : cause === i ? 'sel' : ''}`} disabled={links.includes(i)} onClick={() => { sfx('click'); setCause(i); setMiss(null); }} data-testid={`b5-cause-${i}`}>{c[0]}</button>)}</div>
              <div style={{ textAlign: 'center', fontSize: 34, fontWeight: 900 }}>→</div>
              <div className="col" style={{ gap: 8 }}>{effects.map(({ i, t }) => <button key={i} type="button" className={`b5-card ${links.includes(i) ? 'ok' : miss === i ? 'ng' : ''}`} disabled={links.includes(i)} onClick={() => pickEffect(i)} data-testid={`b5-effect-${i}`}>{t}</button>)}</div>
            </div>
          )}
          {miss !== null && needEv === undefined && <div className="quiz-explain ng"><Icon name="hint" size={22} />その原因からは、その結果にはつながりにくいよ。もう一度考えてみよう。</div>}
          {needEv !== undefined && (
            <div data-testid="b5-evidence">
              <div className="b5-prompt" style={{ fontSize: 19 }}>「{chains[needEv][0]} → {chains[needEv][1]}」を支える証拠はどれ？</div>
              <div className="b5-evs">{evOrder.map((k) => { const e = evCards[k]; const known = !e.clue || clues.includes(e.clue); return (
                <button key={e.id} type="button" className={`b5-evcard ${evMiss === e.id ? 'ng' : ''}`} disabled={Object.values(evidence).includes(e.id)} onClick={() => pickEvidence(e.id)} data-testid={`b5-ev-${e.id}`}>
                  <b>{e.title}</b><span>{e.text}</span>{!known && <i>（まだ自分では調べていない記録）</i>}
                </button>); })}</div>
              {evMiss && <div className="quiz-explain ng"><Icon name="hint" size={22} />その記録は、別のつながりの証拠だよ。「原因」と同じことが書かれている記録をさがそう。</div>}
            </div>
          )}
          {allLinked && (
            <div data-testid="b5-hypo">
              <div className="b5-prompt" style={{ fontSize: 19 }}>2つの説明をくらべよう。証拠でより説明できるのはどっち？</div>
              {hypoOrder.map((k) => (
                <button key={k} type="button" className={`quiz-opt ${hPick === k ? (hypos[k].strong ? 'ok' : 'ng') : ''}`} onClick={() => {
                  setHPick(k); sfx(hypos[k].strong ? 'ok' : 'ng'); if (hypos[k].strong) onHypo(true);
                  store.setSave((sv) => logAnswer(sv, { eventId: `board:${stage}.hypothesis`, stage, kind: 'board', prompt: '仮説をくらべる', answer: hypos[k].text }));
                }} data-testid={`b5-hypo-${k}`}>{hypos[k].text}</button>
              ))}
              {hPick !== null && <div className={`quiz-explain ${hypos[hPick].strong ? 'ok' : 'ng'}`} data-testid="b5-hypo-why"><Icon name={hypos[hPick].strong ? 'check' : 'hint'} size={22} />{hypos[hPick].why}{hypos[hPick].strong ? '' : ' もう一方もくらべてみよう。'}</div>}
              {hypo && <div className="muted" style={{ fontWeight: 800 }} data-testid="b5-hypo-weak">不十分な説明：{hypos.find((h) => !h.strong)!.text} → {hypos.find((h) => !h.strong)!.why}</div>}
            </div>
          )}
        </div>
      </div>
      <div className="b5-foot"><Btn icon="back" onClick={onBack}>もどる</Btn><span /><Btn variant="gold" disabled={!allLinked || !hypo} onClick={onOk} testId="b5-next">つぎへ</Btn></div>
    </>
  );
}

/** 3. 担当：候補の能力・費用・長所・限界をくらべる（数字は既存の計算の選択肢から）。 */
function CompareTable({ stage, slot, growth, owned }: { stage: B5Stage; slot: string; growth: ReturnType<typeof growthOf>; owned: (id: string) => boolean }) {
  const [open, setOpen] = useState(true);
  const rows = compareOptions(stage, slot, growth);
  if (rows.length < 2) return null;
  const name = (id: string) => (id in MONSTER_MAP ? MONSTER_MAP[id as MonsterId].name : b5Options(stage, slot, growth).find((o) => o.id === id)?.label ?? id);
  return (
    <div>
      <Btn size="small" icon="chart" onClick={() => { sfx('click'); setOpen(!open); }} testId="b5-compare">{open ? 'くらべる表をとじる' : '候補をくらべる（能力・費用・長所・限界）'}</Btn>
      {open && (
        <table className="b5-cmp" data-testid="b5-cmp"><thead><tr><th>候補</th><th>できること</th><th>費用</th><th>長所</th><th>限界</th></tr></thead>
          <tbody>{rows.map((r) => <tr key={r.id} className={id2cls(r.id, owned)}><td>{name(r.id)}{r.id in MONSTER_MAP && !owned(r.id) ? '（未加入）' : ''}</td><td>{r.ability}</td><td>{r.cost}</td><td>{r.strength}</td><td>{r.limit}</td></tr>)}</tbody>
        </table>
      )}
    </div>
  );
}
const id2cls = (id: string, owned: (id: string) => boolean) => (id in MONSTER_MAP && !owned(id) ? 'muted' : '');

/** 4. 影響：住民・農家・お店/産業への影響を先に予想 → 既存の計算で答え合わせ → 別案1つとくらべる。 */
function ImpactPredict({ stage, res, preds, onPred, alt }: { stage: B5Stage; res: B5Result; preds: Partial<Record<Who, Pred>>; onPred: (w: Who, p: Pred) => void; alt: ReturnType<typeof altPlan> }) {
  const truth = impactTruth(stage, res);
  const whos: Who[] = ['residents', 'farmers', 'industry'];
  const allDone = whos.every((w) => preds[w]);
  const [logged, setLogged] = useState(false);
  useEffect(() => {
    if (!allDone || logged) return;
    setLogged(true);
    store.setSave((sv) => logAnswer(sv, { eventId: `board:${stage}.impact.predict`, stage, kind: 'board', prompt: '影響の予想', answer: whos.map((w) => `${WHO_LABEL[stage][w]}：${PRED_LABEL[preds[w]!]}${preds[w] === truth[w] ? '（○）' : '（計算とちがった）'}`).join('／') }));
  }, [allDone]); // eslint-disable-line react-hooks/exhaustive-deps
  const altName = (id?: string) => (!id ? 'なし' : id in MONSTER_MAP ? MONSTER_MAP[id as MonsterId].name : b5Options(stage, alt?.slot ?? '').find((o) => o.id === id)?.label ?? id);
  return (
    <div className="col" style={{ gap: 6 }} data-testid="b5-impact">
      <div className="muted" style={{ fontWeight: 800 }}>まず予想しよう。この作戦で、それぞれの困りごとは解決しそう？</div>
      {whos.map((w) => (
        <div key={w} className="b5-pred" data-testid={`b5-pred-${w}`}>
          <b>{WHO_LABEL[stage][w]}</b>
          {(['ok', 'short'] as Pred[]).map((p) => <button key={p} type="button" className={`b5-pbtn ${preds[w] === p ? 'sel' : ''}`} onClick={() => onPred(w, p)} data-testid={`b5-pred-${w}-${p}`}>{PRED_LABEL[p]}</button>)}
          {allDone && <div className={`quiz-explain ${preds[w] === truth[w] ? 'ok' : 'ng'}`} data-testid={`b5-truth-${w}`}>{preds[w] === truth[w] ? '予想どおり：' : '計算では：'}{PRED_LABEL[truth[w]]}。{impactWhy(stage, res, w)}</div>}
        </div>
      ))}
      {allDone && alt && (
        <div className="b5-alt" data-testid="b5-alt"><b>別の案とくらべよう：</b>「{alt.slotLabel}」を {altName(alt.from)} → {altName(alt.to)} にすると…
          <table className="b5-cmp"><thead><tr><th></th>{res.meters.map((m) => <th key={m.label}>{m.label}</th>)}<th>費用</th><th>結果</th></tr></thead><tbody>
            <tr><td>キミの案</td>{res.meters.map((m) => <td key={m.label}>{m.value}{m.unit}</td>)}<td>{res.cost}</td><td>{res.success ? '成功' : '足りない'}</td></tr>
            <tr><td>別の案</td>{alt.res.meters.map((m) => <td key={m.label}>{m.value}{m.unit}</td>)}<td>{alt.res.cost}</td><td>{alt.res.overBudget ? '予算オーバー' : alt.res.success ? '成功' : '足りない'}</td></tr>
          </tbody></table>
        </div>
      )}
    </div>
  );
}

/** 5. 検証：今のまま（作戦なし）・キミの作戦・目標・予算を同時に表示。数字は既存の計算だけ。 */
function VerifyTable({ stage, plan, techs, growth, discovered }: { stage: B5Stage; plan: B5Plan; techs: string[]; growth: ReturnType<typeof growthOf>; discovered: string[] }) {
  const t = verifyTable(stage, plan, techs, growth, discovered);
  return (
    <table className="b5-cmp b5-vtable" data-testid="b5-vtable"><thead><tr><th></th><th>今のまま</th><th>キミの作戦</th><th>目標</th></tr></thead><tbody>
      {t.rows.map((r) => <tr key={r.label}><td>{r.label}</td><td>{r.before}{r.unit}</td><td className={r.ok ? 'ok' : 'ng'}>{r.after}{r.unit}</td><td>{r.lowerBetter ? `${r.goal}${r.unit}以下` : `${r.goal}${r.unit}以上`}</td></tr>)}
      <tr><td>費用</td><td>0</td><td className={t.overBudget ? 'ng' : 'ok'}>{t.cost}ミラ</td><td>予算 {t.budget}ミラ以内</td></tr>
    </tbody></table>
  );
}

/** v4.1 Mira-Link tech cards for the stage 2/3 board: cost, precondition, effect and the difference it makes. */
function BoardTechCards({ stage, plan, techs, growth, onToggle }: { stage: BoardTechStage; plan: B5Plan; techs: string[]; growth: ReturnType<typeof growthOf>; onToggle: (id: string) => void }) {
  const g = useGame();
  const cards = boardTechsFor(stage, g.save.techs);
  const off = NOT_ON_BOARD[stage].filter((x) => g.save.techs.includes(x.id));
  if (!cards.length && !off.length) return <div className="muted" style={{ fontWeight: 800 }} data-testid="b5-tech-none">研究所のミラリンクで技術を発見すると、ここで使える技術カードがあるよ（なくても成功できる）。</div>;
  const metric = (r: ReturnType<typeof b5Simulate>) => (stage === 'stage02' ? `もれ ${r.meters[1].value}%・届いた水 ${r.meters[2].value}` : r.meters.slice(0, 3).map((m) => `${m.label}${m.value}/${m.goal}`).join(' '));
  return (
    <div className="b5-techs" data-testid="b5-techs">
      <b>技術カード（えらばなくても成功できる。もう一度おすと外せる）</b>
      <div className="row" style={{ flexWrap: 'wrap', gap: 8 }}>
        {cards.map((t) => {
          const on = techs.includes(t.id);
          const without = b5Simulate(stage, plan, techs.filter((x) => x !== t.id), growth, g.save.techs);
          const withT = b5Simulate(stage, plan, toggleTech(techs.filter((x) => x !== t.id), t.id), growth, g.save.techs);
          const skip = withT.techSkipped?.find((x) => x.id === t.id);
          return (
            <button key={t.id} type="button" className={`b5-tcard ${on ? 'on' : ''}`} aria-pressed={on} onClick={() => onToggle(t.id)} data-testid={`b5-tech-${t.id}`}>
              <div className="row" style={{ gap: 6 }}><Icon name="link" size={22} /><b>{t.label}</b><span className="chip mini">{t.cost}ミラ</span>{on && <span className="chip mini" style={{ background: '#c8f0b8' }}>えらんだ</span>}</div>
              <div>効果：{t.effect}</div>
              <div className="muted">前提：{t.requires}</div>
              <div className="b5-tdiff" data-testid={`b5-tdiff-${t.id}`}>{skip ? `この計画では効果なし（${SKIP_TEXT[skip.reason as keyof typeof SKIP_TEXT]}）` : `なし：${metric(without)} → あり：${metric(withT)}`}</div>
            </button>
          );
        })}
      </div>
      {off.map((x) => <div key={x.id} className="muted" style={{ fontWeight: 700, fontSize: 14 }} data-testid={`b5-tech-off-${x.id}`}>{TECH_MAP[x.id]?.name}：{x.reason}</div>)}
    </div>
  );
}
