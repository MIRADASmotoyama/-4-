// v6 final: stages 1–3 — the same 推理ボード（事実 → 原因 → 影響）and 解決パズル（1つの原因に複数のミラモン）as stages 4–8,
// placed inside each region's quest (S1/S2/S3Quest). State: save.v6.regions[stage0X] (edges, placed, helpers, runs, approved).
import { saveNow, toast } from '../../core/engine';
import { store } from '../../core/store';
import { sfx } from '../../core/audio';
import { EARLY, type EarlyId } from '../../content/v6/early';
import { earlyFound, earlyMissing } from '../../core/v6/early';
import { approvePlan6, ctx6, editedAfterApprove6 } from '../../core/v6/flow';
import { region6, region6r } from '../../core/v6/state';
import { useGame } from '../components/common';
import { Board3View } from './Board3View';
import { Puzzle6 } from './Puzzle6';
import { MiraNav, monLabel } from './kit6';
import { multiPlans } from '../../core/v6/multi';
import recruitJson from '../../data/recruitment.json' with { type: 'json' };

const RECRUITS = (recruitJson as { recruits: { id: string; stage: string; place: string }[] }).recruits;
/** Miramon that make the plan possible, met in this or an earlier region (never a dead end: they wait on the map). */
function whoToMeet(id: EarlyId, owned: string[]): { id: string; place: string }[] {
  const k = EARLY[id].key;
  const order = ['stage01', 'stage02', 'stage03'];
  const met = RECRUITS.filter((r) => order.indexOf(r.stage) <= order.indexOf(id) && !owned.includes(r.id));
  return met.filter((r) => multiPlans(k, { owned: [...owned, r.id] }).some((p) => p.success)).map((r) => ({ id: r.id, place: r.place }));
}

const set = (f: Parameters<typeof store.setSave>[0]) => { store.setSave(f); saveNow(); };

export function EarlyBoard({ id, onDone, onBack, backLabel }: { id: EarlyId; onDone: () => void; onBack: () => void; backLabel: string }) {
  const g = useGame();
  const st = EARLY[id];
  const r = region6r(g.save, id);
  const found = earlyFound(g.save, id);
  const missing = earlyMissing(g.save, id);
  return (
    <div className="col" style={{ gap: 8 }} data-testid="early-board" data-stage={id}>
      <MiraNav id={`${id}.board`} steps={st.nav.board} />
      {r.migrated && (
        <div className="early-migrated" data-testid="early-migrated">
          前の版のセーブから引きついだボード（記録から自動でつないだ）。このまま進めても、やり直してもいいよ。
          <button type="button" className="q5-pick" onClick={() => { sfx('click'); set((s) => { const x = region6(s, id); x.edges = []; x.migrated = false; }); }} data-testid="early-redo">ボードをやり直す</button>
        </div>
      )}
      {missing.length > 0 && (
        <div className="early-missing" data-testid="early-missing">
          まだ見ていない記録：{missing.map((m) => <span key={m.id}>「{m.where}」</span>)}
          <button type="button" className="q5-pick" onClick={onBack} data-testid="early-back">{backLabel}</button>
        </div>
      )}
      <Board3View def={st.board} found={found} edges={r.edges} onEdges={(e) => set((s) => { region6(s, id).edges = e; })} onDone={onDone} doneLabel="この推理で解決パズルへ" />
    </div>
  );
}

export function EarlyPuzzle({ id, onDone, hasKey }: { id: EarlyId; onDone: () => void; hasKey: boolean }) {
  const g = useGame();
  const st = EARLY[id];
  const prog = region6r(g.save, id);
  const c = ctx6(g.save);
  const helpers = prog.helpers ?? {};
  const approved = !!prog.approved && !editedAfterApprove6(g.save, id, prog.placed, helpers);
  const stuck = !prog.approved && !multiPlans(st.key, c).some((p) => p.success);
  const meet = stuck ? whoToMeet(id, c.owned) : [];
  return (
    <div className="col" style={{ gap: 8 }} data-testid="early-puzzle" data-stage={id}>
      <MiraNav id={`${id}.puzzle`} steps={st.nav.puzzle} />
      {prog.migrated && !prog.approved && (
        <div className="early-migrated" data-testid="early-puzzle-migrated">
          前の版のセーブで、この地域の作戦はもう決まっている。パズルはためしてもいいし、とばして次へ進んでもいい。
          <button type="button" className="q5-pick" onClick={onDone} data-testid="early-puzzle-skip">次へ進む</button>
        </div>
      )}
      {stuck && (
        <div className="early-missing" data-testid="early-need-friends">
          ミラ博士「今の仲間だけでは、目標にとどく作戦がまだ組めない。なかまをふやしてから、もう一度来よう（ここまでの記録は消えない）」
          {meet.slice(0, 4).map((m) => <span key={m.id}>{monLabel(m.id)}：{m.place}</span>)}
        </div>
      )}
      {approved && <button type="button" className="btn gold" onClick={onDone} data-testid="early-puzzle-next">決めた作戦を、地域の仕事でためす</button>}
      <Puzzle6 st={st} owned={c.owned} forms={c.forms} links={c.links} placed={prog.placed} helpers={helpers} runs={prog.runs} found={earlyFound(g.save, id)} approved={approved}
        approveLabel={hasKey ? 'この作戦に決める' : 'この作戦に決めて、地域の仕事でためす'}
        onPlaced={(p) => set((s) => { region6(s, id).placed = Object.fromEntries(Object.entries(p).filter(([, v]) => !!v)) as Record<string, string>; })}
        onHelpers={(h) => set((s) => { region6(s, id).helpers = Object.fromEntries(Object.entries(h).filter(([, l]) => l.length)); })}
        onRun={(run) => set((s) => { const r = region6(s, id); r.runs = [...r.runs.slice(-29), run]; })}
        onApprove={(reason) => {
          let ok = false;
          set((s) => { const r = region6(s, id); ok = approvePlan6(s, id, r.placed, reason, r.helpers ?? {}); });
          if (ok) { toast('作戦が決まった！ 次は地域の仕事で、くわしくためそう'); onDone(); }
        }} />
    </div>
  );
}
