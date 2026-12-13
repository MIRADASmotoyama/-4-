// v5.1: the "do it" part of a specialty mission. After the thinking steps, the child operates a small simulation
// (knobs → run → bars grow) over the mission's scene art. When it works, ONE condition changes; the same setting is
// re-run automatically so the child sees whether it still works, then adjusts it (transfer). Every run is recorded.
import { useEffect, useState } from 'react';
import { Btn } from '../components/common';
import { Art, hasOfficialArt } from '../components/Art';
import { sfx } from '../../core/audio';
import { MISSION_SIMS, simInit, type MissionSim, type SimOut } from '../../core/v5/missionSims';
import { Msg, Stepper } from './common5';
import { recordAttempt } from './questKit';
import { AttemptLog } from './AttemptLog';
import { useGame } from '../components/common';

const idsOf = (v: Record<string, number>) => Object.entries(v).map(([k, x]) => `${k}=${x}`);
function labelOf(sim: MissionSim) {
  return (id: string) => {
    const [k, x] = id.split('=');
    const kn = sim.knobs.find((q) => q.id === k);
    return kn ? `${kn.label.replace(/（.*?）/g, '')} ${x}${kn.unit}` : id;
  };
}

export function SimBars({ out, testId }: { out: SimOut; testId: string }) {
  const [grow, setGrow] = useState(false);
  useEffect(() => { setGrow(false); const t = setTimeout(() => setGrow(true), 30); return () => clearTimeout(t); }, [out]);
  return (
    <div className="v51-simbars" data-testid={testId}>
      {out.bars.map((b) => (
        <div key={b.label} className={`v51-simbar ${b.bad ? 'bad' : 'ok'}`}>
          <span>{b.label}</span>
          <div className="v51-simtrack">
            <i style={{ width: grow ? `${Math.min(100, (b.v / b.max) * 100)}%` : 0 }} />
            {b.goal !== undefined && <em style={{ left: `${Math.min(100, (b.goal / b.max) * 100)}%` }} title={`目安 ${b.goal}`} />}
          </div>
          <b>{b.v}</b>
        </div>
      ))}
    </div>
  );
}

export function MissionSimPanel({ missionId, onDone }: { missionId: string; onDone: () => void }) {
  const g = useGame();
  const sim = MISSION_SIMS[missionId];
  const [ci, setCi] = useState(0);
  const [val, setVal] = useState<Record<string, number>>(() => simInit(sim));
  const [out, setOut] = useState<SimOut | null>(null);
  const [carry, setCarry] = useState<SimOut | null>(null);
  const [solved, setSolved] = useState<[boolean, boolean]>([false, false]);
  const cond = sim.conds[ci];
  const label = labelOf(sim);
  const run = () => {
    const r = sim.run(val, cond.id);
    setOut(r); sfx(r.ok ? 'ok' : 'ng');
    recordAttempt({ kind: ci ? 'transfer' : 'mission', scenarioId: `mission:${missionId}@${cond.id}`, planIds: idsOf(val), evidenceIds: [], actualMetrics: { value: r.ok ? '○' : '×', ok: r.ok ? 1 : 0 }, hintPrefix: `m.${missionId}` });
    if (r.ok) setSolved((s) => (ci ? [s[0], true] : [true, s[1]]));
  };
  const toNext = () => {
    // Same setting under the changed condition, run automatically so the child SEES the effect of the change.
    const r = sim.run(val, sim.conds[1].id);
    setCarry(r); setOut(null); setCi(1); sfx(r.ok ? 'ok' : 'ng');
  };
  const log = (g.save.v5?.attempts ?? []).filter((a) => a.scenarioId.startsWith(`mission:${missionId}@`));
  return (
    <div className="v51-simwrap" data-testid="m5-sim" data-cond={cond.id}>
      {hasOfficialArt(`v5.mission.${missionId}`) && <div className="v51-simart"><Art slot={`v5.mission.${missionId}`} fit="cover" style={{ width: "100%", height: "100%", position: "absolute", inset: 0 }} /></div>}
      <div className="q5-card v51-simcard">
        <h3>やってみよう：{sim.intro}</h3>
        <div className={`v51-simcond ${ci ? 'changed' : ''}`} data-testid="m5-sim-cond">{ci ? '条件が変わった！ ' : '条件：'}<b>{cond.label}</b>（{cond.text}）</div>
        {ci === 1 && carry && (
          !out && <SimBars out={carry} testId="m5-sim-carry-bars" />
        )}
        {ci === 1 && carry && (
          <Msg kind={carry.ok ? 'ok' : 'ng'} testId="m5-sim-carry">さっきと同じ設定のまま動かすと… {carry.ok ? 'まだうまくいく。でも、なぜだろう？ 設定を変えてたしかめてもよい。' : `うまくいかない：${carry.note}`}</Msg>
        )}
        <div className="col" style={{ gap: 6 }}>
          {sim.knobs.map((k) => (
            <div key={k.id} className="row" style={{ justifyContent: 'space-between', gap: 8 }}>
              <span style={{ fontWeight: 900 }}>{k.label}</span>
              <Stepper value={val[k.id]} onChange={(n) => { setVal({ ...val, [k.id]: n }); setOut(null); }} step={k.step} min={k.min} max={k.max} unit={k.unit} testId={`m5-k-${k.id}`} />
            </div>
          ))}
        </div>
        <div className="row" style={{ justifyContent: 'flex-end', gap: 8, marginTop: 6 }}>
          <Btn variant="blue" onClick={run} testId="m5-sim-run">動かしてみる</Btn>
        </div>
        {out && <><SimBars out={out} testId="m5-sim-bars" /><Msg kind={out.ok ? 'ok' : 'ng'} testId="m5-sim-msg">{out.note}</Msg></>}
        {out?.ok && ci === 0 && <div className="row" style={{ justifyContent: 'flex-end' }}><Btn variant="gold" onClick={toNext} testId="m5-sim-next">次の日へ（条件が1つ変わる）</Btn></div>}
        {solved[1] && ci === 1 && out?.ok && <div className="row" style={{ justifyContent: 'flex-end' }}><Btn variant="gold" onClick={onDone} testId="m5-sim-done">ミッション完了へ</Btn></div>}
      </div>
      <AttemptLog list={log} label={label} valueName="結果" testId="m5-sim-log" />
    </div>
  );
}
