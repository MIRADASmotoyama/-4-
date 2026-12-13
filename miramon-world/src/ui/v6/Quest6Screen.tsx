// v6 地域クエスト（第4〜8ステージ）：到着 → 初戦（地域ごとのギミック）→ 現地調査 → 推理ボード → なかま → 地域の仕事（ステージ固有）
// → 解決パズル → ボス戦（目的達成で守りがとける）→ 復興 → ミラモンの話（実在の取り組み・出典）→ 応援する事業（練習口座）→ クリア。
import { useState } from 'react';
import { CloseBtn, useGame } from '../components/common';
import { closeOverlay, openScreen, saveNow, toast } from '../../core/engine';
import { store } from '../../core/store';
import { sfx } from '../../core/audio';
import { stage6, type V6StageId } from '../../content/v6';
import { advance6, region6, region6r, stepIndex, type V6Step } from '../../core/v6/state';
import { approvePlan6, arrive6, clear6, ctx6, editedAfterApprove6, owned6, recruit6, saveStory6, visitSpot } from '../../core/v6/flow';
import { practiceBuy, practiceReset } from '../../core/v6/finance6';
import { Board3View } from './Board3View';
import { Puzzle6 } from './Puzzle6';
import { Arrive6, Brief6, Field6, Recovery6, Recruit6, Story6, Support6 } from './Steps6';
import { MiraNav, StepBar6 } from './kit6';
import { nav6 } from '../../content/v6/nav6';
import { Play4Harbor } from './plays/Play4Harbor';
import { Play5Line } from './plays/Play5Line';
import { Play6Clinic } from './plays/Play6Clinic';
import { Play7Hazard } from './plays/Play7Hazard';
import { Play8Diorama } from './plays/Play8Diorama';
import { Ending6 } from './Ending6';
import { Advanced6 } from './Advanced6';
import type { SaveData } from '../../core/types';

const UI_STEPS: V6Step[] = ['arrive', 'field', 'board', 'recruit', 'play', 'puzzle', 'battle', 'recovery', 'story', 'invest'];
const PLAYS = { stage04: Play4Harbor, stage05: Play5Line, stage06: Play6Clinic, stage07: Play7Hazard, stage08: Play8Diorama } as const;

export function Quest6Screen() {
  const g = useGame();
  const id = g.ui.overlayParams.stage as V6StageId;
  const st = stage6(id)!;
  const prog = region6r(g.save, id);
  const reachedStep: V6Step = prog.step === 'encounter' ? 'arrive' : prog.step;
  const reached = prog.step === 'done' ? UI_STEPS.length - 1 : Math.max(0, UI_STEPS.indexOf(reachedStep));
  const [cur, setCur] = useState<V6Step>(prog.step === 'done' ? 'invest' : UI_STEPS[reached]);
  const set = (f: Parameters<typeof store.setSave>[0]) => { store.setSave(f); saveNow(); };
  const go = (to: V6Step) => { sfx('click'); set((s) => advance6(s, id, to)); setCur(to); };
  const owned = owned6(g.save);
  const c6 = ctx6(g.save);
  /** changing the plan after approval removes the key (before the battle is won) */
  const unapprove = (s: SaveData) => {
    const r = region6(s, id);
    if (r.approved && editedAfterApprove6(s, id, r.placed, r.helpers ?? {}) && stepIndex(r.step) <= stepIndex('battle')) { r.approved = undefined; r.step = 'puzzle'; toast('作戦を変えたので、作戦の鍵は使えなくなった。もう一度決めよう'); }
  };
  const Play = PLAYS[id];
  const nav = nav6(id, cur);
  if (prog.step === 'done' && id === 'stage08' && g.ui.overlayParams.ending) return <Ending6 />;
  return (
    <div className="q6" data-testid="quest6" data-stage={id}>
      <div className="q6-head">
        <span className="q6-title">{st.name}：{st.title}</span>
        <StepBar6 steps={UI_STEPS} cur={cur} reached={reached} onGo={(s) => setCur(s as V6Step)} />
      </div>
      <CloseBtn onClick={() => { saveNow(); closeOverlay(); }} />
      <div className="q6-body" data-testid="q6-body">
        {nav && <MiraNav key={`${id}:${cur}`} id={`${id}:${cur}`} steps={nav} />}
        {cur === 'arrive' && <Arrive6 st={st} onFight={() => { set((s) => arrive6(s, id)); openScreen('battle', { stage: id, mode: 'initial' }); }} />}
        {cur === 'field' && <Field6 st={st} prog={prog} onVisit={(sp) => set((s) => visitSpot(s, id, sp))} onNext={() => go('board')} />}
        {cur === 'board' && <Board3View def={st.board} found={prog.found} edges={prog.edges} onEdges={(e) => set((s) => { region6(s, id).edges = e; })} onDone={() => go('recruit')} />}
        {cur === 'recruit' && <Recruit6 st={st} owned={owned} onRecruit={(m) => { set((s) => recruit6(s, id, m)); toast('なかまになった！'); }} onNext={() => go('play')} />}
        {cur === 'play' && <Play done={stepIndex(prog.step) > stepIndex('play')} onDone={(r) => { set((s) => { region6(s, id).play = r; }); go('puzzle'); }} />}
        {cur === 'puzzle' && prog.step === 'done' && <Advanced6 stage={id} prog={prog} />}
        {cur === 'puzzle' && (
          <Puzzle6 st={st} owned={owned} placed={prog.placed} helpers={prog.helpers ?? {}} forms={c6.forms} links={c6.links} runs={prog.runs} found={prog.found}
            approved={!!prog.approved && !editedAfterApprove6(g.save, id, prog.placed, prog.helpers ?? {})}
            onPlaced={(p) => set((s) => {
              const r = region6(s, id);
              r.placed = Object.fromEntries(Object.entries(p).filter(([, v]) => !!v)) as Record<string, string>;
              unapprove(s);
            })}
            onHelpers={(h) => set((s) => { const r = region6(s, id); r.helpers = Object.fromEntries(Object.entries(h).filter(([, l]) => l.length)); unapprove(s); })}
            onRun={(run) => set((s) => { const r = region6(s, id); r.runs = [...r.runs.slice(-29), run]; })}
            onApprove={(reason) => { let ok = false; set((s) => { const r = region6(s, id); ok = approvePlan6(s, id, r.placed, reason, r.helpers ?? {}); }); if (!ok) return; if (prog.step === 'done') { toast('新しい作戦を記録した（クリアはそのまま）'); return; } toast('作戦の鍵を手に入れた！'); setCur('battle'); }} />
        )}
        {cur === 'battle' && <Brief6 st={st} onGo={() => openScreen('party', { stage: id, mode: 'final' })} />}
        {cur === 'recovery' && <Recovery6 st={st} prog={prog} onNext={() => go('story')} />}
        {cur === 'story' && <Story6 st={st} saved={prog.story} onSave={(x) => { set((s) => saveStory6(s, id, x)); setCur('invest'); }} />}
        {cur === 'invest' && (
          <Support6 st={st} save={g.save} story={prog.story}
            onBuy={(d) => { let e: string | null = null; set((s) => { e = practiceBuy(s, d, 1000); }); return e; }}
            onReset={() => set((s) => { practiceReset(s); })}
            done={prog.step === 'done'} onAdvanced={() => setCur('puzzle')}
            onFinish={() => {
              set((s) => clear6(s, id));
              sfx('fanfare');
              if (id === 'stage08') { openScreen('quest6', { stage: id, ending: 1 }); return; }
              closeOverlay();
              toast(`${st.name}をクリアした！ ワールドマップから次の地域へ行こう`);
            }} />
        )}
      </div>
    </div>
  );
}
