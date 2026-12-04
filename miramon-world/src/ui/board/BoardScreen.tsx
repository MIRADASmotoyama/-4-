// 課題解決ボード（6フェーズ）— layout follows docs/design/2026-11-30/01_problem_board.png.
// Logic lives in core/rules/board.ts (unit tested); this file is UI + state wiring only.
import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import './board.css';
import { Btn, MonImg, RubyText, useGame } from '../components/common';
import { Icon } from '../components/Icon';
import { Art, hasOfficialArt } from '../components/Art';
import { useStage } from '../stage';
import { FlowCanvas, ReactFlowProvider, ZoomTools, nodePositions, type FlowActions } from './FlowCanvas';
import { boardFor } from '../../content/boards';
import { INFO_TAG_LABEL, SORT_BIN_LABEL, type BoardDef, type SortBin } from '../../content/boards/types';
import {
  PHASES, autoLayout, emptyBoard, evaluateMap, evaluateSolutions, evaluateStakeholders, overall, phase1Done, planSlots,
  sortCheck, unlockedInfos, type BoardState, type EdgeStatus, type Phase, areaOf } from '../../core/rules/board';
import { MONSTER_MAP } from '../../content/monsters';
import { actionFor, candidatesForSolution, roleOf } from '../../content/actions';
import { GuidedMap } from './GuidedMap';
import { chainEdges, type GuidedQuestion } from '../../core/rules/guided';
import { closeOverlay, openScreen, runActions, saveNow, toast } from '../../core/engine';
import { store } from '../../core/store';
import { sfx } from '../../core/audio';
import type { MonsterId } from '../../core/types';
import { StageJourney } from '../components/StageJourney';

const REGION: Record<string, { name: string; stage: string; flag: string; before: string; after: string }> = {
  stage01: { name: 'グリーンランド', stage: '第1ステージ', flag: 's1', before: 'bg.greenland.before', after: 'bg.greenland.after' },
  stage02: { name: 'アクアバレー', stage: '第2ステージ', flag: 's2', before: 'bg.aquavalley.before', after: 'bg.aquavalley.after' },
  stage03: { name: 'ボルトマウンテン', stage: '第3ステージ', flag: 's3', before: 'bg.voltmountain.before', after: 'bg.voltmountain.after' },
};
const HELP: Record<Phase, string> = {
  1: '集めた情報を「事実」「予想」「条件」に分けよう',
  2: '「原因 → 結果」の順に矢印でつなごう',
  3: 'だれに、どんな影響があるか考えよう',
  4: '原因に合う解決策とミラモンを選ぼう',
  5: 'プランに必要なミラモンを仲間にしよう',
  6: 'プランをふり返って、実行しよう',
};
const INTRO: Record<Phase, string> = {
  1: 'まずは集めた情報を整理しよう。カードを下の3つのわくへドラッグするか、カードをタップしてから、わくをタップしてね。',
  2: '原因から結果へ矢印をつなごう。カードをタップ → つなげたい先のカードをタップ（または黄色い丸から引っぱる）。1枚から何本出してもいいよ。できたら「博士にみてもらう」！',
  3: '課題が起きると、だれにどんな影響があるかな？ それぞれの立場で、起こりそうなことを選ぼう。悪いことだけでなく、チャンスもあるかも。',
  4: '右の「解決のアイデア」をボードに置いて、解決カード → 効きそうな原因カード へ矢印をつなごう。「くわしく」で担当ミラモンと、費用・デメリットも確かめてね。',
  5: 'プランに必要なミラモンはそろっているかな？ まだ仲間でないミラモンは、地域を探してみよう。プランを変えてもいいんだよ。',
  6: '6つの観点でプランをふり返ろう。準備ができたら「このプランで実行！」 結果を見て、何度でも作り直せるよ。',
};
type Tone = 'info' | 'warn' | 'good';

function ownedIds(): string[] {
  const s = store.get().save;
  return (Object.keys(s.monsters) as MonsterId[]).filter((id) => !s.monsters[id]?.borrowed);
}

export function BoardScreen() {
  const g = useGame();
  const stage = (g.ui.overlayParams.stage as string) ?? 'stage01';
  const def = boardFor(stage);
  if (!def) return null;
  return <ReactFlowProvider><Board def={def} stage={stage} /></ReactFlowProvider>;
}

function Board({ def, stage }: { def: BoardDef; stage: string }) {
  const g = useGame();
  const { h } = useStage();
  const clues = g.save.clues;
  const region = REGION[stage];
  const [st, setStRaw] = useState<BoardState>(() => structuredClone(store.get().save.boards[stage] ?? emptyBoard()));
  const stRef = useRef(st);
  const history = useRef<BoardState[]>([]);
  const [, bump] = useState(0);
  const update = useCallback((fn: (d: BoardState) => void, undoable = true) => {
    const prev = stRef.current;
    const next = structuredClone(prev);
    fn(next);
    if (undoable) { history.current = [...history.current.slice(-39), prev]; bump((x) => x + 1); }
    stRef.current = next;
    setStRaw(next);
    store.setSave((sv) => { sv.boards[stage] = next; }); // write through immediately (the board may close right after)
  }, [stage]);
  const undo = () => {
    const p = history.current.pop();
    if (!p) return;
    stRef.current = p;
    setStRaw(p);
    store.setSave((sv) => { sv.boards[stage] = p; });
    bump((x) => x + 1);
    setStatuses({});
    say('ひとつ前にもどしたよ。');
  };

  const phase = st.phase;
  const [msg, setMsg] = useState<{ text: string; tone: Tone }>({ text: INTRO[phase], tone: 'info' });
  const say = (text: string, tone: Tone = 'info') => setMsg({ text, tone });
  const [pending, setPending] = useState<string | null>(null);
  const [statuses, setStatuses] = useState<Record<string, EdgeStatus>>({});
  const [hints, setHints] = useState<Record<string, string>>({});
  const [fitKey, setFitKey] = useState(0);
  const [wide, setWide] = useState(false);
  const [help, setHelp] = useState(false);
  const [solOpen, setSolOpen] = useState<string | null>(null);
  const owned = ownedIds();
  const tall = h >= 840;

  const goPhase = (p: Phase) => {
    if (p > st.maxPhase) { sfx('ng'); say('前のステップを終えると進めるよ。', 'warn'); return; }
    update((d) => { d.phase = p; }, false);
    setPending(null);
    setStatuses({});
    say(INTRO[p]);
    if (p === 2 || p === 4) setFitKey((k) => k + 1);
  };
  const advance = (from: Phase) => {
    const to = Math.min(6, from + 1) as Phase;
    update((d) => { d.phase = to; d.maxPhase = Math.max(d.maxPhase, to) as Phase; }, false);
    setPending(null);
    setStatuses({});
    setMsg({ text: INTRO[to], tone: 'info' });
    if (to === 2 || to === 4) setFitKey((k) => k + 1);
    sfx('ok');
    saveNow();
  };

  // ------------------------------------------------------------ flow actions (phase 2 & 4)
  const mode = phase === 4 ? 'plan' : 'map';
  const isSol = (id: string) => def.solutions.some((s) => s.id === id);
  const card = (id: string) => def.cards.find((c) => c.id === id);
  const cardOpen = (id: string) => { const c = card(id); return !!c && (c.requires.length === 0 || c.requires.some((r) => clues.includes(r))); };
  const title = (id: string) => card(id)?.title ?? def.solutions.find((s) => s.id === id)?.title ?? id;
  const connect = (a: string, b: string) => {
    let source = a, target = b;
    if (mode === 'plan') {
      if (isSol(b) && !isSol(a)) { source = b; target = a; }
      if (!isSol(source) || isSol(target)) { say('解決カードと、原因・影響のカードをつなごう。', 'warn'); return; }
    } else if (isSol(a) || isSol(b)) return;
    if (!cardOpen(target) || (!isSol(source) && !cardOpen(source))) { say('まだ手がかりが足りないカードとはつなげないよ。調査を続けよう。', 'warn'); sfx('ng'); return; }
    if (source === target) return;
    const kind = isSol(source) ? 'solution' : 'cause';
    const id = `${kind === 'cause' ? 'c' : 's'}--${source}--${target}`;
    if (st.edges.some((e) => e.id === id)) { say('その矢印はもうあるよ。消したいときは矢印をタップして × をおそう。'); return; }
    update((d) => {
      d.edges.push({ id, source, target, kind });
      // first link of a solution: move it from the bottom "not linked yet" lane into the lane left of the map,
      // level with its target, so the gold arrow is short and does not cross other cards
      if (kind === 'solution' && !d.pos.some((p) => p.id === source)) {
        const all = nodePositions(def, d, 'plan', clues);
        const cardsOnly = all.filter((o) => !isSol(o.id));
        const t = all.find((o) => o.id === target)!;
        const x = Math.min(...cardsOnly.map((o) => o.x)) - 262;
        let y = t.y;
        const lane = all.filter((o) => o.id !== source && Math.abs(o.x - x) < 50);
        for (let i = 0; i < 10; i++) { const hit = lane.find((o) => y < o.y + o.h + 10 && y + 112 + 10 > o.y); if (!hit) break; y = hit.y + hit.h + 14; }
        d.pos.push({ id: source, x, y });
      }
    });
    if (kind === 'solution' && !st.pos.some((p) => p.id === source)) setFitKey((k) => k + 1);
    sfx('link');
    const n = st.edges.filter((e) => e.kind === kind).length + 1;
    say(kind === 'cause' ? `「${title(source)}」→「${title(target)}」をつないだよ（矢印 ${n}本）。ほかにも つながりはないかな？` : `「${title(source)}」で「${title(target)}」を解決する、とつないだよ。`);
  };
  const actions: FlowActions = {
    tapNode(id) {
      if (!isSol(id) && !cardOpen(id)) { say('このカードはまだ使えない。住民の話を聞いたり、現地を調べたりしよう。', 'warn'); sfx('ng'); return; }
      if (mode === 'map' && isSol(id)) return;
      if (!pending) { setPending(id); sfx('click'); say(mode === 'map' ? `「${title(id)}」から矢印を出すよ。つなげたい先のカードをタップしてね（もう一度タップでやめる）。` : isSol(id) ? `「${title(id)}」が効きそうな原因のカードをタップしよう。` : `「${title(id)}」に効きそうな解決カードをタップしよう。`); return; }
      if (pending === id) { setPending(null); say('つなぐのをやめたよ。'); return; }
      if (mode === 'plan' && isSol(pending) === isSol(id)) { setPending(id); return; }
      connect(pending, id);
      setPending(null);
    },
    connect,
    deleteEdge(id) {
      if (!st.edges.some((e) => e.id === id)) return;
      update((d) => { d.edges = d.edges.filter((e) => e.id !== id); });
      setStatuses((s) => { const n = { ...s }; delete n[id]; return n; });
      sfx('click');
      say('矢印を消したよ。');
    },
    moveNode(id, x, y) {
      const others = nodePositions(def, stRef.current, mode, clues).filter((o) => o.id !== id);
      const me = nodePositions(def, stRef.current, mode, clues).find((o) => o.id === id);
      const w = me?.w ?? 210, hh = me?.h ?? 104;
      let ny = y;
      for (let i = 0; i < 8; i++) {
        const hit = others.find((o) => x < o.x + o.w + 10 && x + w + 10 > o.x && ny < o.y + o.h + 10 && ny + hh + 10 > o.y);
        if (!hit) break;
        ny = hit.y + hit.h + 16;
      }
      update((d) => { d.pos = [...d.pos.filter((p) => p.id !== id), { id, x: Math.round(x), y: Math.round(ny) }]; });
    },
    showEvidence(cid) {
      const c = card(cid);
      if (!c) return;
      const list = c.evidence.map((eid) => def.infos.find((i) => i.id === eid)).filter(Boolean).map((i) => clues.includes(i!.clue) ? `「${i!.title}」（${INFO_TAG_LABEL[i!.tag]}：${i!.source}）` : '？？？（まだ調べていない）');
      say(`「${c.title}」の根拠：${list.join('、')}${c.guess ? '。※これは「予想」のカードだよ。' : ''}`);
    },
    openSolution(id) { setSolOpen(id); },
    explainEdge(id) { const h2 = hints[id]; if (h2) say(`ミラ博士のヒント：${h2}`, 'warn'); },
    clearPending() { if (pending) { setPending(null); } },
  };

  const arrange = () => {
    const ids = def.cards.map((c) => c.id);
    const lay = autoLayout(def, ids, st.edges.filter((e) => e.kind === 'cause'));
    update((d) => { d.pos = [...lay, ...(mode === 'plan' ? [] : d.pos.filter((p) => isSol(p.id)))]; });
    setFitKey((k) => k + 1);
    say('カードを整列したよ。矢印のつながりはそのまま。');
  };

  // ------------------------------------------------------------ checks
  const checkMap = () => {
    const checks = st.checks + 1;
    update((d) => { d.checks = checks; }, false);
    const ev = evaluateMap(def, st.edges, checks);
    setStatuses(ev.status);
    setHints(ev.hints);
    if (ev.complete) {
      say('すばらしい整理だ！ 課題は1つの原因だけで起きていたわけじゃないね。大事なつながりが全部見えたよ。次は、だれにどんな影響があるか考えよう。', 'good');
      sfx('fanfare');
    } else {
      const concrete = ev.advice.find((x) => x.startsWith('ヒント：'));
      say(`ミラ博士：${ev.advice[0]}${concrete && concrete !== ev.advice[0] ? ` ${concrete}` : ''}${ev.wrong ? '（赤い「!」をタップするとヒント）' : ''}`, 'warn');
      sfx('ng');
    }
  };
  const onGuided = (q: GuidedQuestion) => {
    update((d) => { for (const e of chainEdges(q)) if (!d.edges.some((x) => x.id === e.id)) d.edges.push(e); });
    const ev = evaluateMap(def, stRef.current.edges, st.checks);
    if (ev.complete) {
      setStatuses(ev.status);
      setHints(ev.hints);
      setTimeout(() => say('全部のつながりが見えたね！ 課題は1つの原因だけで起きていたわけじゃない。右の「次へ」で、だれにどんな影響があるか考えよう。', 'good'), 1400);
      sfx('fanfare');
    }
  };
  const checkStake = () => {
    update((d) => { d.checks += 1; }, false);
    const ev = evaluateStakeholders(def, st.stakeholders);
    if (ev.complete) { say(`いろいろな立場から考えられたね（${ev.analyzed}つの立場）。困ることだけでなく、新しいチャンスにも気づけたのがすごい！`, 'good'); sfx('fanfare'); }
    else { say(`ミラ博士：${ev.advice.slice(0, 2).join(' ')}`, 'warn'); sfx('ng'); }
    setStakeChecked(true);
  };
  const [stakeChecked, setStakeChecked] = useState(false);
  const checkPlan = () => {
    update((d) => { d.checks += 1; }, false);
    const ev = evaluateSolutions(def, st, owned);
    if (ev.complete) {
      say('原因に合った解決策を組み合わせられたね！ 費用やデメリットも考えた、いいプランだ。', 'good');
      sfx('fanfare');
      const f = `${region.flag}.board`;
      if (!store.get().save.flags[f]) {
        runActions([{ type: 'flag', key: f, value: true }, { type: 'exp', amount: 20 }, { type: 'save' }]);
        toast('課題解決プランができた！（経験値+20）');
      }
    } else { say(`ミラ博士：${ev.advice.slice(0, 2).join(' ')}`, 'warn'); sfx('ng'); }
  };

  const mapEval = useMemo(() => evaluateMap(def, st.edges, st.checks), [def, st.edges, st.checks]);
  const solEval = useMemo(() => evaluateSolutions(def, st, owned), [def, st, owned]);
  const stakeEval = useMemo(() => evaluateStakeholders(def, st.stakeholders), [def, st.stakeholders]);
  const canNext: Record<Phase, boolean> = {
    1: phase1Done(def, st, clues),
    2: mapEval.complete && Object.keys(statuses).length > 0 || (mapEval.complete && st.maxPhase > 2),
    3: stakeEval.complete && (stakeChecked || st.maxPhase > 3),
    4: solEval.complete && (!!store.get().save.flags[`${region.flag}.board`]),
    5: solEval.missing.length === 0 && solEval.chosen.length > 0,
    6: true,
  };

  const execute = () => {
    const team = planSlots(def, st);
    update((d) => { d.done = true; }, false);
    const f = `${region.flag}.board`;
    if (!store.get().save.flags[f]) runActions([{ type: 'flag', key: f, value: true }]);
    saveNow();
    sfx('fanfare');
    closeOverlay();
    openScreen('placement', { stage, team, fromBoard: true });
  };
  const close = () => { saveNow(); closeOverlay(); };

  // ------------------------------------------------------------ render pieces
  const planPanel = (
    <PlanPanel def={def} st={st} phase={phase} owned={owned} clues={clues} statuses={statuses} mapEval={mapEval} stakeEval={stakeEval}
      onAddSol={(id) => {
        if (st.solutions.some((p) => p.id === id)) { setSolOpen(id); return; }
        update((d) => { d.solutions.push({ id, monsters: [], demeritSeen: false }); });
        setFitKey((k) => k + 1);
        sfx('ok');
        say(`「${def.solutions.find((s) => s.id === id)?.title}」をボードに置いたよ。効きそうな原因カードとつなごう。`);
      }}
      onNext={() => advance(phase)} canNext={canNext[phase]}
      onCheck={phase === 2 ? checkMap : phase === 3 ? checkStake : phase === 4 ? checkPlan : undefined}
      onExec={execute} onBack={() => goPhase(4)}
    />
  );

  const tools = (phase === 2 || phase === 4) && (
    <>
      <button type="button" className="pb-tool" onClick={undo} disabled={history.current.length === 0} data-testid="btn-undo"><Icon name="back" size={20} />もどす</button>
      <button type="button" className="pb-tool" onClick={arrange} data-testid="btn-arrange"><Icon name="chart" size={20} />整列</button>
      <ZoomTools onFit={() => setFitKey((k) => k + 1)} />
      <button type="button" className={`pb-tool ${wide ? 'gold' : ''}`} onClick={() => { setWide((w) => !w); setTimeout(() => setFitKey((k) => k + 1), 60); }} data-testid="btn-wide">{wide ? 'もどす' : '広げる'}</button>
    </>
  );

  let main: ReactNode = null;
  if (phase === 1) main = <SortPhase def={def} st={st} clues={clues} say={say} update={update} undo={undo} canUndo={history.current.length > 0} />;
  else if (phase === 2 || phase === 4) main = (
    <>
      <div className="pb-sec">
        <span className="pill"><Icon name={phase === 2 ? 'link' : 'hint'} size={22} />{phase === 2 ? '原因と影響のつながり（因果マップ）' : '解決プラン（解決カード → 原因）'}</span>
        <div className="tools">{tools}</div>
      </div>
      {phase === 2 && def.difficulty === 'easy' && !wide && <GuidedMap def={def} st={st} clues={clues} onCorrect={onGuided} say={say} />}
      <div className="pb-canvas">
        <FlowCanvas def={def} st={st} mode={mode} clues={clues} statuses={statuses} pending={pending} actions={actions} fitKey={fitKey} />
        {wide && <div className="pb-bubble"><img src="assets/chars/dr_mira.webp" alt="" /><RubyText text={msg.text} /></div>}
      </div>
    </>
  );
  else if (phase === 3) main = <StakePhase def={def} st={st} update={update} checked={stakeChecked} />;
  else if (phase === 5) main = <CollectPhase def={def} st={st} owned={owned} onSeek={(m) => { saveNow(); closeOverlay(); toast(`${MONSTER_MAP[m as MonsterId].name}をさがしに行こう！ ${def.monsterHints[m as MonsterId] ?? ''}`); }} />;
  else main = <ReviewPhase def={def} st={st} owned={owned} clues={clues} />;

  return (
    <div className="pb" data-testid="board">
      <div className="pb-wrap">
        <div className="pb-head">
          <div className="pb-loc"><Icon name="pin" size={26} />{region.name}<span className="st">{region.stage}</span></div>
          <StageJourney stage={stage} compact />
          <div className="pb-title" title={def.title}><Icon name="gear" size={40} className="gear l" /><Icon name="chart" size={34} />課題解決ボード<Icon name="gear" size={40} className="gear r" /></div>
          <div className="pb-help"><Icon name="hint" size={28} /><span>{HELP[phase]}</span><button type="button" onClick={() => setHelp(true)} data-testid="btn-help">?</button></div>
          <Btn size="small" icon="close" onClick={close} testId="close" className="pb-close">とじる</Btn>
        </div>
        <div className="pb-body">
          <div className={`pb-steps ${wide || phase === 2 || phase === 4 ? 'mini' : ''}`}>
            {PHASES.map((p) => (
              <button type="button" key={p.id} className={`pb-step ${p.id === phase ? 'on' : ''} ${p.id < st.maxPhase || (p.id === 6 && st.done) ? 'done' : ''} ${p.id > st.maxPhase ? 'lock' : ''}`} onClick={() => goPhase(p.id)} data-testid={`phase-${p.id}`} title={`${p.id}. ${p.label}`}>
                <span className="no">{p.id < st.maxPhase ? '✓' : p.id}</span>
                <span className="lbl">{(p.id === 1 || areaOf(p.id).phases[0] === p.id) && <em className="pb-area" data-testid={`area-${areaOf(p.id).id}`}>{areaOf(p.id).id}. {areaOf(p.id).label}</em>}{p.label}<small>{p.sub}</small></span>
              </button>
            ))}
            <div className="pb-hintbox"><span className="ttl"><Icon name="hint" size={18} />ヒント</span><div>{phase === 2 ? 'カードは動かしても矢印がついてくるよ。2本指（ホイール）で拡大・縮小。' : phase === 4 ? '1つの原因に、いくつ解決策をつないでもいいよ。' : phase === 1 ? '「〜かも」「悩んでいる」は予想のサイン。' : phase === 3 ? '同じ立場でも、困ることとチャンスの両方があるよ。' : '何度でもボードにもどって考え直せるよ。'}</div></div>
          </div>
          <div className="pb-main">{main}</div>
          {!wide && <div className="pb-plan" data-testid="plan-panel">{planPanel}</div>}
        </div>
        <div className={`pb-bottom ${tall ? 'tall' : ''} ${wide ? 'hide' : ''}`}>
          <div className="pb-doc">
            <img className="dr" src="assets/chars/dr_mira.webp" alt="" />
            <div className={`say ${msg.tone}`} data-testid="doc-msg"><span className="nm">ミラ博士</span><RubyText text={msg.text} /></div>
          </div>
          <div className="pb-learn"><span className="nm"><Icon name="book" size={18} />学びのポイント</span><ul>{def.learning.map((l) => <li key={l}>{l}</li>)}</ul></div>
          <div className="pb-ba"><span className="nm"><Icon name="star" size={18} />完成イメージ</span>
            <div className="pics">
              <BeforeAfter slot={region.before} label="解決前" icon="shelf" />
              <span className="arrow">»</span>
              <BeforeAfter slot={region.after} label="解決後" icon="star" />
            </div>
          </div>
        </div>
      </div>
      {help && <HelpModal onClose={() => setHelp(false)} />}
      {solOpen && <SolutionModal def={def} st={st} id={solOpen} owned={owned} onClose={() => setSolOpen(null)} update={update} say={say} />}
    </div>
  );
}

/** Small "完成イメージ" pictures: the full before/after background when it exists, else the simple diagram (Expansion pack). */
const COMPARE_OF: Record<string, string> = {
  'bg.greenland.before': 'compare.food.before', 'bg.greenland.after': 'compare.food.after', 'bg.aquavalley.before': 'compare.water.before',
  'bg.aquavalley.after': 'compare.water.after', 'bg.voltmountain.before': 'compare.power.before', 'bg.voltmountain.after': 'compare.power.after',
};
function BeforeAfter({ slot: main, label, icon }: { slot: string; label: string; icon: string }) {
  const slot = hasOfficialArt(main) || !COMPARE_OF[main] || !hasOfficialArt(COMPARE_OF[main]) ? main : COMPARE_OF[main];
  return (
    <div className="pic" data-art={slot}>
      {hasOfficialArt(slot) ? <Art slot={slot} fit="cover" style={{ width: '100%', height: '100%' }} /> : (
        <div className="art-pending" style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'flex-start', paddingTop: 4, fontSize: 10.5, fontWeight: 800, color: '#5a6a90' }}>
          <Icon name={icon} size={26} />イラスト準備中
        </div>
      )}
      <span className="cap">{label}</span>
    </div>
  );
}

// ================================================================== right panel
function PlanPanel({ def, st, phase, owned, clues, statuses, mapEval, stakeEval, onAddSol, onNext, canNext, onCheck, onExec, onBack }: {
  def: BoardDef; st: BoardState; phase: Phase; owned: string[]; clues: string[]; statuses: Record<string, EdgeStatus>;
  mapEval: ReturnType<typeof evaluateMap>; stakeEval: ReturnType<typeof evaluateStakeholders>;
  onAddSol: (id: string) => void; onNext: () => void; canNext: boolean; onCheck?: () => void; onExec: () => void; onBack: () => void;
}) {
  const checked = Object.keys(statuses).length > 0 || st.checks > 0;
  let body: ReactNode = null;
  if (phase === 1) {
    const infos = unlockedInfos(def, clues);
    const sorted = infos.filter((i) => st.sorted[i.id] === i.bin).length;
    body = (
      <>
        <div className="pb-prog">整理した情報<div className="bar"><div style={{ width: `${(sorted / Math.max(1, infos.length)) * 100}%` }} /></div>{sorted}/{infos.length}</div>
        {(['sure', 'guess', 'condition'] as SortBin[]).map((b) => <div key={b} className="pb-li"><span className={`itag ${b === 'sure' ? 'fact' : b}`}>{SORT_BIN_LABEL[b]}</span>{infos.filter((i) => st.sorted[i.id] === b).length}枚</div>)}
        {def.infos.length > infos.length && <div className="pb-li muted">まだ見つけていない情報があと{def.infos.length - infos.length}枚。調査すると増えるよ。</div>}
        <div className="pb-li muted">まちがえた回数 {st.sortMistakes}（何度でもやり直せるよ）</div>
      </>
    );
  } else if (phase === 2) {
    const n = st.edges.filter((e) => e.kind === 'cause').length;
    body = (
      <>
        <div className="pb-li"><Icon name="link" size={22} />つないだ矢印：<b>{n}本</b></div>
        {!checked && <div className="pb-li muted">つなぎ終わったら「博士にみてもらう」を押そう。答えではなく、ヒントをくれるよ。</div>}
        {checked && mapEval.chains.filter((c) => def.requiredChains.includes(c.id)).map((c) => (
          <div key={c.id} className="pb-prog" data-testid={`chain-${c.id}`}>
            <span style={{ whiteSpace: 'nowrap' }}>{c.label}</span>
            {def.difficulty === 'free' ? <span className={c.complete ? 'ok' : 'ng'} style={{ marginLeft: 'auto' }}>{c.complete ? '✓' : '…'}</span> : <><div className="bar"><div style={{ width: `${(c.done / c.total) * 100}%` }} /></div><span className={c.complete ? 'ok' : ''} style={{ width: 26, textAlign: 'right', color: c.complete ? '#2fb04f' : undefined }}>{c.complete ? '✓' : `${c.done}/${c.total}`}</span></>}
          </div>
        ))}
        {checked && mapEval.wrong > 0 && <div className="pb-li"><span className="ng">見直したい矢印：{mapEval.wrong}本</span></div>}
      </>
    );
  } else if (phase === 3) {
    body = (
      <>
        <div className="pb-prog">考えた立場<div className="bar"><div style={{ width: `${Math.min(1, stakeEval.analyzed / def.minStakeholders) * 100}%` }} /></div>{stakeEval.analyzed}/{def.minStakeholders}</div>
        <div className="pb-li">{stakeEval.plus ? <span className="ok">◯ チャンスにも注目できた</span> : <span className="muted">プラスの影響（チャンス）はあるかな？</span>}</div>
        <div className="pb-li muted">{def.minStakeholders}つ以上の立場で考えよう。1つの立場で2つまで選べるよ。</div>
      </>
    );
  } else if (phase === 4) {
    body = (
      <>
        <div className="pb-li" style={{ fontWeight: 900 }}><Icon name="hint" size={22} />解決のアイデア</div>
        {def.solutions.map((s) => {
          const placed = st.solutions.find((p) => p.id === s.id);
          return (
            <div key={s.id} className="row" style={{ gap: 6, background: placed ? '#fff6c9' : '#fff', border: '3px solid #1d2b53', borderRadius: 12, padding: 4 }}>
              <Art slot={s.art} size={40} style={{ borderRadius: 8 }} />
              <div style={{ flex: 1, fontSize: 13, fontWeight: 900, lineHeight: 1.2 }}>{s.title}{placed && <div style={{ display: 'flex', gap: 2, marginTop: 2 }}>{placed.monsters.map((m) => <MonImg key={m} id={m as MonsterId} style={{ width: 22, height: 22, objectFit: 'contain' }} />)}</div>}</div>
              <button type="button" className="pb-tool" style={{ height: 32, padding: '0 8px', fontSize: 13 }} onClick={() => onAddSol(s.id)} data-testid={`sol-add-${s.id}`}>{placed ? 'くわしく' : '置く'}</button>
            </div>
          );
        })}
      </>
    );
  } else if (phase === 5) {
    const ev = evaluateSolutions(def, st, owned);
    body = (
      <>
        <div className="pb-prog">そろった仲間<div className="bar"><div style={{ width: `${(ev.chosen.length ? (ev.chosen.length - ev.missing.length) / ev.chosen.length : 0) * 100}%` }} /></div>{ev.chosen.length - ev.missing.length}/{ev.chosen.length}</div>
        {ev.missing.length > 0 ? <div className="pb-li muted">足りないミラモンを仲間にするか、プランを変えよう。</div> : <div className="pb-li"><span className="ok">◯ 必要な仲間がそろった！</span></div>}
      </>
    );
  } else {
    const slots = planSlots(def, st);
    body = (
      <>
        <div className="pb-li" style={{ fontWeight: 900 }}><Icon name="monster" size={22} />担当するミラモン</div>
        {Object.entries(slots).map(([k, v]) => <div key={k} className="pb-li">{SLOT_LABEL[k] ?? k}：{k === 'route' ? `ルート${v}` : <><MonImg id={v as MonsterId} style={{ width: 28, height: 28, objectFit: 'contain' }} />{MONSTER_MAP[v as MonsterId]?.name}</>}</div>)}
        {Object.keys(slots).length === 0 && <div className="pb-li muted">まだ担当が決まっていないよ。</div>}
      </>
    );
  }
  return (
    <>
      <div className="head"><Icon name="star" size={22} />{phase === 4 ? '解決のアイデア' : '解決プラン'}</div>
      <div className="body">{body}</div>
      <div className="foot">
        {onCheck && <Btn variant="blue" onClick={onCheck} testId="btn-check">博士にみてもらう</Btn>}
        {phase < 6 && <Btn variant="gold" onClick={onNext} disabled={!canNext} testId="btn-next">{phase === 5 ? 'プランを確かめる' : 'つぎへ'}</Btn>}
        {phase === 5 && <Btn size="small" onClick={onBack} testId="btn-replan">プランを見直す</Btn>}
        {phase === 6 && <Btn variant="gold" icon="play" onClick={onExec} testId="btn-exec" className="exec">このプランで実行！</Btn>}
      </div>
    </>
  );
}
const SLOT_LABEL: Record<string, string> = { water: '水源', farm: '農場', storage: '倉庫・保存', delivery: '配送', purifier: '浄水', pipe: '水道管', monitor: '見回り', route: '水道ルート', gen1: '発電①', gen2: '発電②', saving: '省エネ' };

// ================================================================== phase 1: sort information
function SortPhase({ def, st, clues, say, update }: { def: BoardDef; st: BoardState; clues: string[]; say: (t: string, tone?: Tone) => void; update: (fn: (d: BoardState) => void, undoable?: boolean) => void; undo: () => void; canUndo: boolean }) {
  const { scale } = useStage();
  const infos = unlockedInfos(def, clues);
  const remaining = infos.filter((i) => st.sorted[i.id] !== i.bin);
  const [sel, setSel] = useState<string | null>(null);
  const [drag, setDrag] = useState<{ id: string; x: number; y: number } | null>(null);
  const [hot, setHot] = useState<SortBin | null>(null);
  const [shake, setShake] = useState<string | null>(null);
  const start = useRef<{ id: string; sx: number; sy: number; moved: boolean } | null>(null);
  const sort = (id: string, bin: SortBin) => {
    if (st.sorted[id] === def.infos.find((i) => i.id === id)?.bin) return;
    const r = sortCheck(def, id, bin);
    const info = def.infos.find((i) => i.id === id)!;
    if (r.ok) {
      update((d) => { d.sorted[id] = bin; });
      sfx('ok');
      const left = infos.filter((i) => i.id !== id && st.sorted[i.id] !== i.bin).length;
      say(left === 0 ? 'ぜんぶ整理できた！ 事実と予想を分けると、何が本当に起きているかが見えてくるね。「つぎへ」で原因をつなげよう。' : `そのとおり！「${info.title}」は${SORT_BIN_LABEL[bin]}だね。（あと${left}枚）`, left === 0 ? 'good' : 'info');
    } else {
      update((d) => { d.sortMistakes += 1; }, false);
      sfx('ng');
      setShake(id);
      setTimeout(() => setShake(null), 400);
      say(`ミラ博士：${r.hint}`, 'warn');
    }
    setSel(null);
  };
  const stageRect = () => (document.querySelector('[data-testid=stage]') as HTMLElement).getBoundingClientRect();
  const binAt = (x: number, y: number) => (document.elementFromPoint(x, y)?.closest('[data-bin]') as HTMLElement | null)?.dataset.bin as SortBin | undefined;
  return (
    <>
      <div className="pb-sec"><span className="pill"><Icon name="scope" size={22} />調査で集めた情報（証拠カード）</span><div className="tools"><span className="chip">{infos.length}枚</span></div></div>
      {remaining.length > 0 && <div className="pb-infos">
        {remaining.map((i) => {
          const done = st.sorted[i.id] === i.bin;
          return (
            <div key={i.id} data-testid={`info-${i.id}`} className={`icard ${sel === i.id ? 'sel' : ''} ${done ? 'done' : ''} ${drag?.id === i.id ? 'dragging' : ''} ${shake === i.id ? 'shake' : ''}`}
              onPointerDown={(e) => { if (done) return; start.current = { id: i.id, sx: e.clientX, sy: e.clientY, moved: false }; (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId); }}
              onPointerMove={(e) => {
                const s0 = start.current;
                if (!s0 || s0.id !== i.id) return;
                if (!s0.moved && Math.hypot(e.clientX - s0.sx, e.clientY - s0.sy) < 8) return;
                s0.moved = true;
                const r = stageRect();
                setDrag({ id: i.id, x: (e.clientX - r.left) / scale, y: (e.clientY - r.top) / scale });
                setHot(binAt(e.clientX, e.clientY) ?? null);
              }}
              onPointerUp={(e) => {
                const s0 = start.current;
                start.current = null;
                setDrag(null);
                setHot(null);
                if (!s0 || s0.id !== i.id) return;
                if (s0.moved) { const b = binAt(e.clientX, e.clientY); if (b) sort(i.id, b); return; }
                setSel((x) => (x === i.id ? null : i.id));
                sfx('click');
              }}
              onPointerCancel={() => { start.current = null; setDrag(null); setHot(null); }}>
              <Art slot={i.art} size={58} className="art" />
              <div style={{ minWidth: 0, flex: 1 }}>
                <div className="t">{i.title}</div>
                <div className="x">{i.text}</div>
                <div className="ft"><span className={`itag ${i.tag}`}>{INFO_TAG_LABEL[i.tag]}</span><span className="src">出典：{i.source}</span></div>
              </div>
            </div>
          );
        })}
      </div>}
      {remaining.length === 0 && <div className="pb-li" style={{ padding: '0 14px 6px', fontSize: 16 }}><span className="ok">◯ ぜんぶ整理できた！</span>　「つぎへ」で原因をつなげよう。</div>}
      <div className={`pb-bins ${remaining.length === 0 ? 'big' : ''}`}>
        {(['sure', 'guess', 'condition'] as SortBin[]).map((b) => (
          <div key={b} data-bin={b} data-testid={`bin-${b}`} className={`bin ${b} ${hot === b ? 'hot' : ''}`}
            onClick={() => { if (sel) sort(sel, b); else say('先に情報カードをタップして選んでから、わくをタップしよう。'); }}>
            <div className="bt"><Icon name={b === 'sure' ? 'check' : b === 'guess' ? 'hint' : 'tree'} size={24} />{SORT_BIN_LABEL[b]}<span className="n">{infos.filter((i) => st.sorted[i.id] === b).length}枚</span></div>
            <div className="items">{infos.filter((i) => st.sorted[i.id] === b).map((i) => <span key={i.id}>{i.title}</span>)}</div>
          </div>
        ))}
      </div>
      {drag && (() => { const i = def.infos.find((x) => x.id === drag.id)!; return (
        <div className="drag-ghost icard" style={{ left: drag.x, top: drag.y, position: 'fixed' }}><div className="t">{i.title}</div></div>
      ); })()}
    </>
  );
}

// ================================================================== phase 3: stakeholders
function StakePhase({ def, st, update, checked }: { def: BoardDef; st: BoardState; update: (fn: (d: BoardState) => void, undoable?: boolean) => void; checked: boolean }) {
  const issue = def.cards.find((c) => c.id === def.issue)!;
  return (
    <>
      <div className="pb-sec"><span className="pill"><Icon name="heart" size={22} />「{issue.title}」は、だれにどんな影響がある？</span></div>
      <div className="pb-stakes">
        {def.stakeholders.map((s) => {
          const chosen = st.stakeholders[s.id] ?? [];
          const ok = s.options.some((o) => chosen.includes(o.id) && o.kind !== 'wrong');
          return (
            <div key={s.id} className={`stake ${ok ? 'ok' : ''}`} data-testid={`stake-${s.id}`}>
              <div className="sh"><Art slot={s.art} size={40} className="art" />{s.name}</div>
              {s.options.map((o) => {
                const on = chosen.includes(o.id);
                return (
                  <button key={o.id} type="button" className={`sopt ${on ? 'on' : ''} ${on && checked && o.kind === 'wrong' ? 'bad' : ''}`} data-testid={`sopt-${s.id}-${o.id}`}
                    onClick={() => { sfx('click'); update((d) => { const cur = d.stakeholders[s.id] ?? []; d.stakeholders[s.id] = cur.includes(o.id) ? cur.filter((x) => x !== o.id) : [...cur, o.id].slice(-2); }); }}>
                    {o.text}
                  </button>
                );
              })}
            </div>
          );
        })}
      </div>
    </>
  );
}

// ================================================================== phase 4 detail: solution + monster choice
function SolutionModal({ def, st, id, owned, onClose, update, say }: { def: BoardDef; st: BoardState; id: string; owned: string[]; onClose: () => void; update: (fn: (d: BoardState) => void, undoable?: boolean) => void; say: (t: string, tone?: Tone) => void }) {
  const s = def.solutions.find((x) => x.id === id)!;
  const placed = st.solutions.find((p) => p.id === id);
  const seen = store.get().save.seen;
  useEffect(() => {
    if (placed && !placed.demeritSeen) update((d) => { const p = d.solutions.find((x) => x.id === id); if (p) p.demeritSeen = true; }, false);
  }, [id]); // eslint-disable-line react-hooks/exhaustive-deps
  const toggle = (m: string) => {
    if (!placed) return;
    sfx('click');
    update((d) => {
      const p = d.solutions.find((x) => x.id === id)!;
      p.monsters = p.monsters.includes(m) ? p.monsters.filter((x) => x !== m) : [...p.monsters, m].slice(-2);
    });
  };
  return (
    <div className="overlay-dim" onClick={onClose} data-testid="sol-modal">
      <div className="panel pop" style={{ width: 900, maxHeight: '92%', overflowY: 'auto', padding: 16 }} onClick={(e) => e.stopPropagation()}>
        <div className="row" style={{ alignItems: 'flex-start', gap: 14 }}>
          <Art slot={s.art} size={150} badge style={{ border: '4px solid #1d2b53', borderRadius: 16, background: '#eef6ff' }} />
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: 26, fontWeight: 900 }}>{s.title}</div>
            <div style={{ fontSize: 17, fontWeight: 800, margin: '4px 0 8px' }}>{s.text}</div>
            <div className="row" style={{ gap: 8, alignItems: 'stretch' }}>
              <div className="card" style={{ flex: 1, padding: 8, background: '#fffbe6' }}><b><Icon name="coin" size={22} />費用</b><div style={{ fontWeight: 800 }}>{s.cost}</div></div>
              <div className="card" style={{ flex: 2, padding: 8, background: '#fff1ea' }} data-testid="sol-demerit"><b><Icon name="hint" size={22} />デメリット・気をつけること</b><div style={{ fontWeight: 800 }}>{s.demerit}</div></div>
            </div>
          </div>
        </div>
        {placed && (
          <div className="row" style={{ flexWrap: 'wrap', gap: 6, marginTop: 10 }} data-testid="sol-links">
            <b style={{ fontSize: 16 }}>効きそうな原因：</b>
            {st.edges.filter((e) => e.source === id).length === 0 && <span className="muted" style={{ fontSize: 14 }}>まだつないでいないよ（ボードで、このカード → 原因カードの順にタップ）</span>}
            {st.edges.filter((e) => e.source === id).map((e) => (
              <span key={e.id} className="chip" style={{ background: '#fff6c9' }}>{def.cards.find((c) => c.id === e.target)?.title}
                <button type="button" onClick={() => update((d) => { d.edges = d.edges.filter((x) => x.id !== e.id); })} style={{ border: 'none', background: 'none', color: '#e94b3c', fontWeight: 900, fontSize: 16, cursor: 'pointer', padding: '0 0 0 4px' }} aria-label="つながりを消す" data-testid={`sol-unlink-${e.target}`}>×</button>
              </span>
            ))}
          </div>
        )}
        {(() => {
          const cands = candidatesForSolution(def.stage, id);
          if (cands.length === 0) return <div className="card" style={{ marginTop: 12, padding: 10, fontWeight: 800 }} data-testid="sol-no-monster">この解決策は、ミラモンの力ではなく「どこに・どうつくるか」を選ぶ案だよ。担当のミラモンはいらないよ。</div>;
          return (
            <>
              <div style={{ fontSize: 19, fontWeight: 900, margin: '12px 0 2px' }}>この仕事ができるミラモン（{cands.length}体）から選ぼう{cands.length > 1 ? '（2体まで）' : ''}</div>
              <div className="muted" style={{ fontSize: 14, marginBottom: 6 }}>この解決策に関係のある専門の役割をもつミラモンだけが出ているよ。</div>
              <div className="pick-grid" data-testid="mon-candidates">
                {cands.map((mid) => {
                  const m = MONSTER_MAP[mid];
                  const a = actionFor(def.stage, id, mid);
                  const on = !!placed?.monsters.includes(m.id);
                  const have = owned.includes(m.id);
                  return (
                    <button key={m.id} type="button" className={`pick ${on ? 'on' : ''} ${have ? '' : 'away'}`} onClick={() => toggle(m.id)} data-testid={`mon-pick-${m.id}`} disabled={!placed}>
                      <MonImg id={m.id} silhouette={!seen.includes(m.id)} />
                      <div className="n">{m.name}</div>
                      <div className="s"><b>{a?.roleType === 'support' ? 'サポート' : '担当'}</b>：{roleOf(m.id)?.role}</div>
                      <div className="s">{a?.work}</div>
                      <div className="s" style={{ color: have ? '#2fb04f' : '#c27c00' }}>{have ? 'なかま' : 'まだ仲間じゃない'}</div>
                    </button>
                  );
                })}
              </div>
            </>
          );
        })()}
        <div className="row" style={{ marginTop: 12 }}>
          {placed && <Btn size="small" variant="red" onClick={() => { update((d) => { d.solutions = d.solutions.filter((p) => p.id !== id); d.edges = d.edges.filter((e) => e.source !== id); d.pos = d.pos.filter((p) => p.id !== id); }); say(`「${s.title}」をボードから外したよ。`); onClose(); }} testId="btn-sol-remove">ボードから外す</Btn>}
          <div className="spacer" />
          <Btn variant="gold" onClick={onClose} testId="btn-sol-close">決定</Btn>
        </div>
      </div>
    </div>
  );
}

// ================================================================== phase 5: collect monsters
function CollectPhase({ def, st, owned, onSeek }: { def: BoardDef; st: BoardState; owned: string[]; onSeek: (m: string) => void }) {
  const ev = evaluateSolutions(def, st, owned);
  return (
    <>
      <div className="pb-sec"><span className="pill"><Icon name="monster" size={22} />プランに必要なミラモン</span></div>
      <div className="pb-list">
        {ev.chosen.length === 0 && <div className="mrow">まだプランにミラモンがいないよ。「解決プラン」にもどって、担当を選ぼう。</div>}
        {ev.chosen.map((m) => {
          const have = owned.includes(m);
          const md = MONSTER_MAP[m as MonsterId];
          const uses = st.solutions.filter((p) => p.monsters.includes(m)).map((p) => def.solutions.find((s) => s.id === p.id)?.title).filter(Boolean);
          return (
            <div key={m} className={`mrow ${have ? 'have' : ''}`} data-testid={`need-${m}`}>
              <MonImg id={m as MonsterId} silhouette={!store.get().save.seen.includes(m as MonsterId)} />
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 900, fontSize: 19 }}>{md.name}<span className="chip" style={{ marginLeft: 8, background: have ? '#c8f5c0' : '#ffe6d6' }}>{have ? 'なかま' : 'まだ仲間じゃない'}</span></div>
                <div style={{ fontSize: 14, fontWeight: 800 }}>担当：{uses.join('・')}</div>
                {!have && <div style={{ fontSize: 14, fontWeight: 800, color: '#c27c00' }}>手がかり：{def.monsterHints[m as MonsterId] ?? md.location}</div>}
              </div>
              {!have && <Btn size="small" variant="green" icon="map" onClick={() => onSeek(m)} testId={`btn-seek-${m}`}>さがしに行く</Btn>}
            </div>
          );
        })}
      </div>
    </>
  );
}

// ================================================================== phase 6: review
function ReviewPhase({ def, st, owned, clues }: { def: BoardDef; st: BoardState; owned: string[]; clues: string[] }) {
  const crit = overall(def, st, clues, owned);
  return (
    <>
      <div className="pb-sec"><span className="pill"><Icon name="star" size={22} />プランのふり返り（6つの観点）</span><div className="tools"><span className="chip">矢印の数ではなく、考え方を見ているよ</span></div></div>
      <div className="pb-list">
        {crit.map((c) => (
          <div key={c.id} className="crit" data-testid={`crit-${c.id}`}>
            <span className="stars">{[1, 2, 3].map((n) => <span key={n} className={n <= c.stars ? '' : 'off'}>★</span>)}</span>
            <span>{c.label}</span>
            <span className="note">{c.note}</span>
          </div>
        ))}
        <div className="muted" style={{ fontSize: 13, marginTop: 6 }}>★が少ない観点は、ボードにもどって見直すとプランがもっと良くなるよ（★が少なくても実行できます）。</div>
      </div>
    </>
  );
}

function HelpModal({ onClose }: { onClose: () => void }) {
  const rows: [string, string][] = [
    ['カードを動かす', 'カードをドラッグ（指でもマウスでもOK）。矢印はついてくるよ。'],
    ['矢印をつなぐ', 'カードをタップ → つなげたい先のカードをタップ。黄色い丸から白い丸へ引っぱってもつながる。'],
    ['矢印を消す', '矢印をタップして、出てきた × をおす（キーボードの Delete でもOK）。'],
    ['拡大・縮小・移動', '＋ − ボタン、2本指のピンチ、マウスホイール。何もないところをドラッグで移動。'],
    ['整列・広げる', '「整列」でカードを並べ直す。「広げる」でボードを大きく表示。'],
    ['もどす', '「もどす」でひとつ前の操作を取り消し。'],
    ['ヒント', '「博士にみてもらう」で、答えではなくヒントがもらえる。何度でもOK。'],
    ['保存', 'ボードは自動で保存。とじても続きから始められるよ。'],
  ];
  return (
    <div className="overlay-dim" onClick={onClose} data-testid="help-modal">
      <div className="panel pop" style={{ width: 760 }} onClick={(e) => e.stopPropagation()}>
        <div style={{ fontSize: 26, fontWeight: 900, marginBottom: 8 }}>課題解決ボードの使い方</div>
        {rows.map(([a, b]) => <div key={a} className="row" style={{ alignItems: 'flex-start', marginBottom: 6, fontSize: 17, fontWeight: 800 }}><span className="chip" style={{ width: 150, justifyContent: 'center' }}>{a}</span><span style={{ flex: 1 }}>{b}</span></div>)}
        <div className="row" style={{ marginTop: 10 }}><div className="spacer" /><Btn variant="gold" onClick={onClose}>わかった</Btn></div>
      </div>
    </div>
  );
}
