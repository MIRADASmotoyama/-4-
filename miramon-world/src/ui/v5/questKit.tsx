// v5 quest helpers: read/update the quest record, give the key (same approve() as the old boards), header.
import { useState, type ReactNode } from 'react';
import { CloseBtn, useGame } from '../components/common';
import { Icon } from '../components/Icon';
import { closeOverlay, saveNow, toast } from '../../core/engine';
import { store } from '../../core/store';
import { approve, REGION_NAME } from '../../core/region';
import { quest, questR, recordRun, v5, type Quest, type QuestRun } from '../../core/v5/state';
import { legacyActions, linksOf, monstersOf } from '../../core/v5/legacy';
import { addAchievement, type RegionId } from '../../core/v4';
import type { MonsterId, SaveData } from '../../core/types';
import { PhaseBar } from './common5';
import { makeAttempt, pushAttempt, type Attempt } from '../../core/v5/attempts';

export const FLAG: Record<RegionId, string> = { stage01: 's1.board', stage02: 's2.board', stage03: 's3.board' };

export function useQuest(stage: RegionId) {
  const g = useGame();
  const q = questR(g.save, stage);
  const set = (f: (q: Quest) => void) => store.setSave((s) => f(quest(s, stage)));
  const reach = (n: number) => set((x) => { x.phase = Math.max(x.phase, n); });
  return { g, q, set, reach };
}

/** Record the run; returns false if the rules refuse it (no prediction / no reason / no change reason). */
export function doRun(stage: RegionId, run: QuestRun): boolean {
  let ok = false;
  store.setSave((s) => { ok = recordRun(s, stage, run); });
  saveNow();
  return ok;
}

/** The plan passed: the cause step is done (flag) and the key is given with the v5 plan snapshot. */
export function giveKey(stage: RegionId, ids: string[], score: Record<string, number>, extra: Record<string, unknown> = {}): boolean {
  store.setSave((s) => {
    s.flags[FLAG[stage]] = true;
    for (const m of monstersOf(stage, ids)) addAchievement(s, m as MonsterId, `plan:${stage}`);
  });
  const ok = approve({ stage, team: monstersOf(stage, ids), techs: linksOf(stage, ids), plan: { v5: ids.join(','), ...extra }, score, usedActions: legacyActions(stage, ids) });
  if (ok) toast('作戦の鍵で、ボスのバリアを開けられる。本部から「作戦の鍵でボスに挑む」を選ぼう');
  return ok;
}

export function QuestShell({ stage, title, labels, cur, reached, onGo, children, foot, side }: { stage: RegionId; title: string; labels: string[]; cur: number; reached: number; onGo: (i: number) => void; children: ReactNode; foot?: ReactNode; side?: ReactNode }) {
  return (
    <div className="q5" data-testid="quest5" data-stage={stage}>
      <div className="q5-head">
        <span className="q5-title"><Icon name="scope" size={28} />{REGION_NAME[stage]}：{title}</span>
        <PhaseBar labels={labels} cur={cur} reached={reached} onGo={onGo} />
      </div>
      <CloseBtn onClick={() => { saveNow(); closeOverlay(); }} />
      <div className="q5-body">
        <div className="q5-main" data-testid="q5-main">{children}</div>
        {side && <div className="q5-side">{side}</div>}
      </div>
      {foot && <div className="q5-foot">{foot}</div>}
    </div>
  );
}

/** Local UI state for the planning step (prediction, reasons, change) — reset after each run. */
export function usePlanInputs() {
  const [pred, setPred] = useState<number | null>(null);
  const [weak, setWeak] = useState<string | null>(null);
  const [reasons, setReasons] = useState<string[]>([]);
  const [change, setChange] = useState<{ what: string; why: string } | null>(null);
  const reset = () => { setPred(null); setWeak(null); setReasons([]); setChange(null); };
  return { pred, setPred, weak, setWeak, reasons, setReasons, change, setChange, reset };
}

/** Highest Dr. Mira hint level used for hint ids starting with `prefix` (0 = solved by themself). */
export function hintLevelFor(save: SaveData, prefix: string): number {
  const h = save.v5?.hints ?? {};
  return Object.entries(h).filter(([k]) => k.startsWith(prefix)).reduce((m, [, v]) => Math.max(m, v as number), 0);
}
/** Record a learning attempt (what was thought → done → seen). The change from the previous attempt is computed. */
export function recordAttempt(x: Omit<Attempt, 'attemptId' | 'changeDiff' | 'at' | 'hintLevel'> & { hintPrefix: string }): Attempt {
  let made: Attempt | null = null;
  store.setSave((s) => {
    const st = v5(s);
    const { hintPrefix, ...rest } = x;
    made = makeAttempt(st.attempts, { ...rest, hintLevel: hintLevelFor(s, hintPrefix) });
    pushAttempt(st.attempts, made);
  });
  saveNow();
  return made!;
}
