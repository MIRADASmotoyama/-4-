// New recruit methods (2026-12-04 redesign): a short quiz and an ability "crisis battle".
// Never a dead end: wrong answers explain why, and a working choice is always available.
import { bgFor } from '../components/Art';
import { useState } from 'react';
import { Frame, type MiniProps } from './Frame';
import { Btn, MonImg, useGame } from '../components/common';
import { Icon } from '../components/Icon';
import { sfx } from '../../core/audio';
import { MONSTER_MAP } from '../../content/monsters';
import { BATTLES, QUIZZES, type BattleDef } from '../../content/recruitEvents';
import type { MonsterId } from '../../core/types';

// ---------------------------------------------------------------- QUIZ
export function QuizRecruit({ id, onSuccess, onExit, helper }: MiniProps & { id: string }) {
  const q = QUIZZES[id];
  const [i, setI] = useState(0);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [done, setDone] = useState(false);
  const cur = q.questions[i];
  const pick = (k: number) => {
    const c = cur.choices[k];
    if (c.ok) {
      sfx('ok');
      setMsg({ ok: true, text: cur.why });
    } else {
      sfx('ng');
      setMsg({ ok: false, text: c.hint ?? 'もう一度考えてみよう。' });
    }
  };
  const next = () => {
    setMsg(null);
    if (i + 1 < q.questions.length) setI(i + 1);
    else setDone(true);
  };
  return (
    <Frame title={q.title} help={q.help} theme={q.theme} helper={helper} onExit={onExit} done={done} doneText={q.doneText} onDone={onSuccess} testId="mg-quiz">
      <div className="quiz-box" data-testid={`quiz-${id}`}>
        <div className="quiz-who"><MonImg id={q.monster} style={{ height: 150 }} /></div>
        <div className="quiz-main">
          <div className="quiz-n">{i + 1} / {q.questions.length}</div>
          <div className="quiz-q">{cur.q}</div>
          <div className="quiz-ch">
            {cur.choices.map((c, k) => (
              <button key={c.label} type="button" className="quiz-btn" disabled={msg?.ok} onClick={() => pick(k)} data-testid={`quiz-choice-${k}`}>{c.label}</button>
            ))}
          </div>
          {msg && (
            <div className={`quiz-msg ${msg.ok ? 'ok' : 'ng'}`} data-testid="quiz-msg">
              <Icon name={msg.ok ? 'check' : 'hint'} size={26} />
              <span>{msg.text}</span>
              {msg.ok && <Btn variant="gold" size="small" onClick={next} testId="quiz-next">{i + 1 < q.questions.length ? 'つぎへ' : 'おわり'}</Btn>}
            </div>
          )}
        </div>
      </div>
    </Frame>
  );
}

// ---------------------------------------------------------------- CRISIS BATTLE
/** Each turn the player picks whose ability to use. The right kind of work fixes that part of the crisis. */
export function AbilityBattle({ id, onSuccess, onExit }: MiniProps & { id: string }) {
  const g = useGame();
  const def: BattleDef = BATTLES[id];
  const owned = (Object.keys(g.save.monsters) as MonsterId[]).filter((m) => !g.save.monsters[m]?.borrowed);
  const [phase, setPhase] = useState(0);
  const [gauge, setGauge] = useState(100);
  const [misses, setMisses] = useState(0);
  const [log, setLog] = useState<{ ok: boolean; text: string } | null>(null);
  const [cut, setCut] = useState<string | null>(null);
  const [done, setDone] = useState(false);
  const ph = def.phases[phase];
  const step = Math.ceil(100 / def.phases.length);
  // choices: every owned monster, the wild monster as an ally, and the residents
  const choices: { key: string; mon?: MonsterId; label: string; ok: boolean; text: string }[] = [
    ...owned.map((m) => {
      const good = ph.good[m];
      return { key: m, mon: m, label: `${MONSTER_MAP[m].name}：${good ?? def.weak[m] ?? MONSTER_MAP[m].fieldSkill}`, ok: !!good, text: good ? ph.goodWhy : `${MONSTER_MAP[m].name}の得意は「${MONSTER_MAP[m].fieldSkill}」。${ph.need}` };
    }),
    { key: 'ally', mon: def.ally, label: `${MONSTER_MAP[def.ally].name}に力を借りる：${ph.ally}`, ok: true, text: ph.allyWhy },
    ...(ph.local ? [{ key: 'local', label: `${ph.local}`, ok: true, text: ph.localWhy ?? '' }] : []),
  ];
  const use = (c: (typeof choices)[number]) => {
    if (done || cut) return;
    if (c.ok) {
      sfx('link');
      setCut(c.mon ?? 'local');
      window.setTimeout(() => {
        setCut(null);
        setLog({ ok: true, text: c.text });
        const ng = Math.max(0, gauge - step);
        setGauge(ng);
        setMisses(0);
        if (phase + 1 >= def.phases.length || ng <= 0) { setDone(true); sfx('fanfare'); } else setPhase(phase + 1);
      }, 900);
    } else {
      sfx('ng');
      setMisses((m) => m + 1);
      setGauge((x) => Math.max(step * (def.phases.length - phase) - Math.floor(step / 2), x - 5));
      setLog({ ok: false, text: c.text });
    }
  };
  return (
    <Frame title={def.title} help={def.help} theme={def.theme} onExit={onExit} done={done} doneText={def.doneText} onDone={onSuccess} testId="mg-battle">
      <div className="battle" data-testid={`battle-${id}`}>
        <div className="battle-stage" style={id === 'battle_spoil' ? { background: bgFor('bg.recruit.ice_storage', '', 0.2) || undefined } : undefined}>
          <div className="battle-crisis">
            <Icon name={ph.icon} size={64} />
            <div>
              <div className="battle-ph">ピンチ {phase + 1} / {def.phases.length}</div>
              <div className="battle-text">{ph.text}</div>
            </div>
          </div>
          <div className="battle-gauge"><span>{def.gaugeLabel}</span><div className="bar"><div style={{ width: `${gauge}%` }} /></div><b>{gauge}</b></div>
          <MonImg id={def.ally} className="battle-ally" />
          {cut && cut !== 'local' && <div className="battle-cut pop"><MonImg id={cut as MonsterId} style={{ height: 180 }} /><span>能力発動！</span></div>}
          {cut === 'local' && <div className="battle-cut pop"><Icon name="home" size={90} /><span>みんなで協力！</span></div>}
        </div>
        <div className="battle-cmd">
          <div className="battle-ask">だれの力を使う？</div>
          {choices.map((c) => (
            <button key={c.key} type="button" className={`battle-btn ${misses >= 2 && c.ok ? 'hint' : ''}`} onClick={() => use(c)} data-testid={`battle-${c.key}`}>
              {c.mon ? <MonImg id={c.mon} style={{ height: 44 }} /> : <Icon name="home" size={36} />}
              <span>{c.label}</span>
            </button>
          ))}
          {log && <div className={`quiz-msg ${log.ok ? 'ok' : 'ng'}`} data-testid="battle-log"><Icon name={log.ok ? 'check' : 'hint'} size={24} /><span>{log.text}</span></div>}
        </div>
      </div>
    </Frame>
  );
}
