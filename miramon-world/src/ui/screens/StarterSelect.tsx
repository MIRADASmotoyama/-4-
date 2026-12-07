import { useState } from 'react';
import { Btn, MonImg, Panel, useGame } from '../components/common';
import { Icon } from '../components/Icon';
import { ATTR_STYLE, MONSTER_MAP } from '../../content/monsters';
import { store } from '../../core/store';
import { addMonster, openScreen, startDialogue } from '../../core/engine';
import { STARTER_IDS, type MonsterId } from '../../core/types';
import { sfx } from '../../core/audio';
import { LabRoom } from './StoryScreen';
import { DIAGNOSIS, diagnose, joinQuiz } from '../../content/pack';
import { QuizRunner } from '../components/Quiz';
import { addAchievement, v4 } from '../../core/v4';

const BLURB: Record<string, string> = {
  tech: 'こわれた機械を直したり、データを分析したりするのが得意。好奇心いっぱいのロボット。',
  agri: '植物を育てるのが得意。食いしん坊で、作物のことなら何でも知っている。',
  ener: '電気をつくって、止まった設備を動かすのが得意。いつも元気いっぱい！',
  logi: '荷物を運ぶのが得意。仲間思いで、配達ルートを考えるのも大好き。',
};

export function StarterSelect() {
  const g = useGame();
  const [sel, setSel] = useState<MonsterId | null>(null);
  const [confirm, setConfirm] = useState(false);
  // 2026-12-07: 3-question interest diagnosis (recommendation only) → free choice → 3-question join quiz
  const [answers, setAnswers] = useState<number[]>([]);
  const [phase, setPhase] = useState<'diag' | 'select' | 'quiz'>('diag');
  const rec = phase === 'diag' ? [] : diagnose(answers);
  const answer = (k: number) => {
    sfx('click');
    const next = [...answers, k];
    setAnswers(next);
    if (next.length >= DIAGNOSIS.questions.length) {
      store.setSave((s) => { v4(s).diagnosis = { answers: next, recommended: diagnose(next) }; });
      setPhase('select');
    }
  };
  const choose = () => {
    if (!sel) return;
    sfx('fanfare');
    store.setSave((s) => {
      addMonster(s, sel);
      s.partner = sel;
      s.companion = sel;
      addAchievement(s, sel, 'join');
    });
    openScreen('story', { kind: 'lab' });
    startDialogue('lab_after_choose');
  };
  if (phase === 'diag') {
    const q = DIAGNOSIS.questions[answers.length];
    return (
      <div className="screen" data-testid="starter">
        <LabRoom />
        <div className="sheet" style={{ inset: '40px 0' }}>
          <div className="diag-wrap" data-testid="diagnosis">
            <span className="ribbon">相棒しんだん（{answers.length + 1} / {DIAGNOSIS.questions.length}）</span>
            <div className="muted" style={{ fontSize: 18, color: '#1d2b53', fontWeight: 800 }}>正解はないよ。気になるものを1つえらんでね。結果は「おすすめ」だけで、最後は自由に選べるよ。</div>
            <div className="diag-q">{q.prompt}</div>
            <div className="diag-opts">
              {q.options.map((o, k) => <Btn key={k} className="diag-opt" onClick={() => answer(k)} testId={`diag-${k}`}>{o.label}</Btn>)}
            </div>
            <Btn size="small" onClick={() => setPhase('select')} testId="diag-skip">しんだんしないで選ぶ</Btn>
          </div>
        </div>
      </div>
    );
  }
  if (phase === 'quiz' && sel) {
    return (
      <div className="screen" data-testid="starter">
        <LabRoom />
        <QuizRunner items={joinQuiz(sel)} stage="prologue" title={`${MONSTER_MAP[sel].name}のことを知ろう`} art={<MonImg id={sel} style={{ height: 120, display: 'block', margin: '0 auto' }} />} onDone={choose} />
      </div>
    );
  }
  return (
    <div className="screen" data-testid="starter">
      <LabRoom />
      <div className="sheet" style={{ inset: '20px 0' }}>
        <div style={{ textAlign: 'center', marginBottom: 14 }}><span className="ribbon">最初の相棒をえらぼう！</span></div>
        <div className="muted" data-testid="starter-note" style={{ textAlign: 'center', fontSize: 18, lineHeight: 1.45, margin: '0 auto 14px', maxWidth: 980, padding: '8px 18px', whiteSpace: 'normal', background: 'rgba(255,248,231,0.94)', border: '3px solid #1d2b53', borderRadius: 16, color: '#1d2b53', position: 'relative', zIndex: 2 }}>{rec.length ? `しんだんのおすすめは「${rec.map((r) => MONSTER_MAP[r].name).join('」「')}」。でも、見た目や好きな気持ちで選んでもだいじょうぶ！` : '見た目で選んでもだいじょうぶ！'} どの子とでも冒険を進められるよ。残りの3体も、あとで仲間にできるチャンスがあるよ。</div>
        <div className="starter-grid">
          {STARTER_IDS.map((id) => {
            const m = MONSTER_MAP[id];
            const st = ATTR_STYLE[m.attribute];
            return (
              <div key={id} className={`starter-card ${sel === id ? 'sel' : ''}`} onClick={() => { sfx('click'); setSel(id); }} data-testid={`starter-${id}`}>
                {rec.includes(id) && <span className="rec-badge" data-testid={`rec-${id}`}>おすすめ</span>}
                <MonImg id={id} />
                <div className="nm">{m.name}</div>
                <div style={{ margin: '6px 0' }}><span className="attr-pill" style={{ background: st.color }}><Icon name={st.icon} size={20} />{m.attribute}</span></div>
                <div style={{ fontSize: 15, fontWeight: 700, lineHeight: 1.45, minHeight: 64 }}>{BLURB[id]}</div>
                <div className="chip" style={{ marginTop: 6 }}><Icon name="spark" size={18} />とくい：{m.fieldSkill}</div>
              </div>
            );
          })}
        </div>
        <div style={{ textAlign: 'center', marginTop: 20 }}>
          <Btn variant="gold" size="big" disabled={!sel} onClick={() => setConfirm(true)} testId="btn-starter-ok">この子にきめる！</Btn>
        </div>
      </div>
      {confirm && sel && (
        <div className="overlay-dim">
          <Panel className="pop" style={{ width: 560, textAlign: 'center' }}>
            <MonImg id={sel} style={{ height: 220 }} />
            <div style={{ fontSize: 26, fontWeight: 900, margin: '8px 0 16px' }}>{MONSTER_MAP[sel].name}を相棒にする？</div>
            <div className="row" style={{ justifyContent: 'center' }}>
              <Btn onClick={() => setConfirm(false)}>もう少し考える</Btn>
              <Btn variant="gold" onClick={() => { setConfirm(false); setPhase('quiz'); }} testId="btn-starter-confirm">相棒にする！</Btn>
            </div>
          </Panel>
        </div>
      )}
      <span style={{ display: 'none' }}>{g.save.player.name}</span>
    </div>
  );
}
