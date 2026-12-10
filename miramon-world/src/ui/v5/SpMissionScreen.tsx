// v5 specialty missions: a Miramon joins / evolves after a mission that USES its specialty (allocate, order, sort, pick).
// Each step is checked by rules (several answers can pass). A wrong answer says what is off (never the answer) and can be
// retried without penalty. Tries and hints are recorded for the teacher (v5.missions).
import { useState } from 'react';
import { Btn, CloseBtn, MonImg, useGame } from '../components/common';
import { Art, hasOfficialArt } from '../components/Art';
import { sfx } from '../../core/audio';
import { closeOverlay, saveNow } from '../../core/engine';
import { store } from '../../core/store';
import { MONSTER_MAP } from '../../content/monsters';
import { checkStep, MISSION_MAP, type Answer, type Check, type Mission, type Step } from '../../core/v5/missions';
import { v5 } from '../../core/v5/state';
import { Hint5, Msg, OrderList, Stepper, Table5 } from './common5';
import { MissionSimPanel } from './MissionSim';
import { MISSION_SIMS } from '../../core/v5/missionSims';

function initAnswer(step: Step): Answer {
  switch (step.kind) {
    case 'allocate': return Object.fromEntries(step.targets.map((t) => [t.id, 0]));
    case 'order': return step.items.map((i) => i.id);
    case 'sort': return {};
    case 'pick': return [];
  }
}

function StepInput({ step, value, onChange, testId }: { step: Step; value: Answer; onChange: (a: Answer) => void; testId: string }) {
  if (step.kind === 'allocate') {
    const v = value as Record<string, number>;
    const sum = Object.values(v).reduce((a, b) => a + b, 0);
    return (
      <div className="col" style={{ gap: 6 }}>
        {step.targets.map((t) => (
          <div key={t.id} className="row" style={{ justifyContent: 'space-between', gap: 8 }}>
            <span style={{ fontWeight: 900 }}>{t.label}{t.note && <small className="q5-muted">（{t.note}）</small>}</span>
            <Stepper value={v[t.id] ?? 0} onChange={(n) => onChange({ ...v, [t.id]: n })} step={step.step} max={step.total} unit={step.unit} testId={`${testId}-a-${t.id}`} />
          </div>
        ))}
        <div style={{ fontWeight: 900 }} data-testid={`${testId}-sum`}>合計 {sum}/{step.total}{step.unit}{sum < step.total ? `（のこり ${step.total - sum}）` : ''}</div>
      </div>
    );
  }
  if (step.kind === 'order') {
    return <OrderList items={step.items} order={value as string[]} onChange={onChange} testId={`${testId}-o`} />;
  }
  if (step.kind === 'sort') {
    const m = value as Record<string, string>;
    return (
      <div className="q5-sort" style={{ gridTemplateColumns: '1fr' }}>
        {step.items.map((it) => (
          <div key={it.id} className="row" style={{ gap: 6, flexWrap: 'wrap', alignItems: 'center' }}>
            <span style={{ fontWeight: 900, minWidth: 220 }}>{it.label}{it.note && <small className="q5-muted">（{it.note}）</small>}</span>
            {step.bins.map((b) => <button type="button" key={b.id} className={`q5-pick ${m[it.id] === b.id ? 'sel' : ''}`} onClick={() => { sfx('click'); onChange({ ...m, [it.id]: b.id }); }} data-testid={`${testId}-s-${it.id}-${b.id}`}>{b.label}</button>)}
          </div>
        ))}
      </div>
    );
  }
  const ids = value as string[];
  return (
    <div className="q5-grid" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))' }}>
      {step.options.map((o) => {
        const on = ids.includes(o.id);
        return <button type="button" key={o.id} className={`q5-pick ${on ? 'sel' : ''}`} onClick={() => { sfx('click'); onChange(on ? ids.filter((x) => x !== o.id) : [...ids, o.id].slice(-step.max)); }} data-testid={`${testId}-p-${o.id}`}>{o.label}{o.note && <small>{o.note}</small>}</button>;
      })}
    </div>
  );
}

const complete = (step: Step, a: Answer) => step.kind === 'sort' ? step.items.every((i) => (a as Record<string, string>)[i.id]) : step.kind === 'pick' ? (a as string[]).length >= step.min : true;

/** Runs one mission; calls onDone once every step passed. Embeddable (encounter / lab) or as an overlay. */
export function MissionRunner({ mission, onDone, onCancel }: { mission: Mission; onDone: () => void; onCancel?: () => void }) {
  const g = useGame();
  const [i, setI] = useState(0);
  const step = mission.steps[i];
  const [ans, setAns] = useState<Answer>(() => initAnswer(mission.steps[0]));
  const [res, setRes] = useState<(Check & { reveal?: string }) | null>(null);
  const [finished, setFinished] = useState(false);
  // v5.1: after the thinking steps, the child operates the mission's simulation (and a changed condition) before finishing.
  const [simming, setSimming] = useState(false);
  const legacy = !!g.save.flags?.['v51.legacy'];
  const rec = g.save.v5?.missions?.[mission.id];
  const mon = MONSTER_MAP[mission.mon];
  const check = () => {
    const r = checkStep(step, ans);
    const reveal = r.ok && step.kind === 'pick' && step.reveal ? step.reveal(ans as string[]) : undefined;
    setRes({ ...r, reveal });
    sfx(r.ok ? 'ok' : 'ng');
    store.setSave((s) => {
      const m = v5(s).missions;
      const cur = m[mission.id] ?? { done: false, tries: 0, hints: 0, at: Date.now() };
      m[mission.id] = { ...cur, tries: cur.tries + 1, at: Date.now(), hints: v5(s).hints[`m.${mission.id}`] ?? 0 };
    });
  };
  const next = () => {
    if (i + 1 < mission.steps.length) { setI(i + 1); setAns(initAnswer(mission.steps[i + 1])); setRes(null); return; }
    if (MISSION_SIMS[mission.id] && !legacy && !simming) { sfx('click'); setSimming(true); return; }
    finish();
  };
  const finish = () => {
    store.setSave((s) => {
      const v = v5(s);
      const cur = v.missions[mission.id] ?? { done: false, tries: 1, hints: 0, at: Date.now() };
      v.missions[mission.id] = { ...cur, done: true, at: Date.now(), answer: JSON.stringify(ans).slice(0, 200) };
      const q = v.quests.stage01;
      if (q && !q.discoveries.includes(mission.learn)) q.discoveries.push(mission.learn);
    });
    saveNow();
    sfx('fanfare');
    setFinished(true);
  };
  return (
    <div className="mission5" data-testid="mission5" data-mission={mission.id}>
      <div className="q5-head">
        <span className="q5-title">{mission.kind === 'recruit' ? 'なかまミッション' : '進化ミッション'}：{mission.title}</span>
        <span className="q5-muted" data-testid="m5-step">{simming && !finished ? 'やってみよう' : `ステップ ${i + 1}/${mission.steps.length}`}{rec?.tries ? `・ためした回数 ${rec.tries}` : ''}</span>
      </div>
      {onCancel && <CloseBtn onClick={onCancel} />}
      <div className="q5-body">
        <div className="q5-main">
          <div className="row" style={{ gap: 12, alignItems: 'flex-start' }}>
            {simming && !finished ? <MonImg id={mission.mon} style={{ height: 80, flex: 'none' }} /> : hasOfficialArt(`v5.mission.${mission.id}`) ? <Art slot={`v5.mission.${mission.id}`} size={150} /> : <MonImg id={mission.mon} style={{ height: 110, flex: 'none' }} />}
            <div className="q5-prompt" style={{ flex: 1 }}>{mission.story}<br /><span className="q5-muted" style={{ fontSize: 15 }}>{mon?.name}の得意分野：{mon?.projectSkill}</span></div>
          </div>
          {mission.table && <Table5 head={mission.table.head} rows={mission.table.rows} />}
          {simming && !finished ? <MissionSimPanel missionId={mission.id} onDone={finish} /> : !finished ? (
            <>
              <div className="q5-card">
                <h3 data-testid="m5-prompt">{step.prompt}</h3>
                <StepInput key={i} step={step} value={ans} onChange={(a) => { setAns(a); setRes(null); }} testId="m5" />
              </div>
              {res && <Msg kind={res.ok ? 'ok' : 'ng'} testId="m5-msg">{res.msg}{res.reveal && <><br />{res.reveal}</>}</Msg>}
              <div className="row" style={{ justifyContent: 'flex-end', gap: 8 }}>
                {!res?.ok && <Btn variant="blue" disabled={!complete(step, ans)} onClick={check} testId="m5-check">たしかめる</Btn>}
                {res?.ok && <Btn variant="gold" onClick={next} testId="m5-next">{i + 1 < mission.steps.length ? 'つぎへ' : 'ミッション完了！'}</Btn>}
              </div>
              <Hint5 id={`m.${mission.id}`} steps={mission.hints} />
            </>
          ) : (
            <>
              <Msg kind="ok" testId="m5-done">ミッション成功！ わかったこと：{mission.learn}</Msg>
              <div className="row" style={{ justifyContent: 'flex-end' }}><Btn variant="gold" size="big" onClick={onDone} testId="m5-finish">{mission.kind === 'recruit' ? `${mon?.name}と仲間になる` : `${mon?.name}を進化させる`}</Btn></div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

/** Overlay form (practice / replay from the zukan or learning record). Joining and evolving happen in encounter / lab. */
export function SpMissionScreen() {
  const g = useGame();
  const id = String(g.ui.overlayParams.id ?? '');
  const m = MISSION_MAP[id];
  if (!m) return null;
  return <div className="screen"><MissionRunner mission={m} onDone={() => closeOverlay()} onCancel={() => closeOverlay()} /></div>;
}
