// v7: training with one Miramon — 6 games (5 short + its own signature game) and 13 quizzes. Opened from the room;
// closing returns to the room. Only owned, not borrowed monsters can be trained. Nothing here is required by the story.
import { useState } from 'react';
import { Btn, MonImg, useGame } from '../components/common';
import { Art } from '../components/Art';
import { Icon } from '../components/Icon';
import { closeOverlay } from '../../core/engine';
import { bondOf, canTrain, rankOf } from '../../core/v7/bond';
import { bondPack, SIG_INFO } from '../../core/v7/data7';
import { MONSTER_MAP } from '../../content/monsters';
import { TALK7 } from '../../content/v7/talk7';
import type { MonsterId } from '../../core/types';
import { Short7 } from './Short7';
import { Quiz7 } from './Quiz7';
import { Sig7 } from './sig/Sig7';
import { propsFor } from './theme7';

type View = { k: 'select' } | { k: 'short'; gi: number; ci: number } | { k: 'sig'; ci: number } | { k: 'quiz' };
const TYPE_ICON: Record<string, string> = { sort: 'box', order: 'next', evidence: 'scope', allocate: 'chart', build: 'wrench', route: 'map', schedule: 'shelf' };

export function TrainScreen() {
  const g = useGame();
  const s = g.save;
  const mon = g.ui.overlayParams.mon as MonsterId;
  const pack = bondPack(mon);
  const active = s.bond?.active;
  const initial = (): View => {
    if (g.ui.overlayParams.view === 'quiz') return { k: 'quiz' };
    if (g.ui.overlayParams.first) return { k: 'short', gi: 0, ci: 0 };
    return { k: 'select' };
  };
  const [view, setView] = useState<View>(initial);
  if (!pack || !canTrain(s, mon)) {
    return (
      <div className="overlay-dim" data-testid="train-locked">
        <div className="panel pop" style={{ width: 560, padding: 24 }}>
          <b>この仲間とは、まだいっしょに遊べないよ。</b>
          <div className="muted">仲間になったミラモン（借りている仲間はのぞく）と遊べるよ。</div>
          <div className="row" style={{ marginTop: 12 }}><div className="spacer" /><Btn onClick={closeOverlay} testId="train-close">部屋にもどる</Btn></div>
        </div>
      </div>
    );
  }
  const name = MONSTER_MAP[mon].name;
  const bond = bondOf(s, mon);
  const rec = s.bond?.cases ?? {};
  const resumeTarget = (() => {
    if (!active) return null;
    const gi = pack.games.findIndex((x) => x.cases.some((c) => c.id === active.caseId));
    if (active.kind === 'short' && gi >= 0) return { k: 'short', gi, ci: pack.games[gi].cases.findIndex((c) => c.id === active.caseId) } as View;
    const si = pack.signature.findIndex((c) => c.id === active.caseId);
    if (active.kind === 'sig' && si >= 0) return { k: 'sig', ci: si } as View;
    return null;
  })();

  return (
    <div className="t7-screen" data-testid="train" data-mon={mon}>
      <div className="t7-bar">
        <div className="t7-mon"><MonImg id={mon} form={s.monsters[mon]?.form} /></div>
        <div style={{ minWidth: 0 }}>
          <b className="t7-name">{name}といっしょに</b>
          <div className="t7-sub" data-testid="train-bond">レベル {s.monsters[mon]?.level}・親密度 {bond}（{rankOf(bond).name}）</div>
        </div>
        <div className="spacer" />
        {view.k !== 'select' && <Btn size="small" icon="back" onClick={() => setView({ k: 'select' })} testId="train-select">ゲームをえらぶ</Btn>}
        <Btn size="small" icon="home" onClick={closeOverlay} testId="train-close">部屋にもどる</Btn>
      </div>
      <div className="t7-body">
        {view.k === 'select' && (
          <div className="t7-select" data-testid="train-list">
            <div className="t7-say">「{TALK7[mon].play}」 <span className="muted">{TALK7[mon].tech}</span></div>
            {resumeTarget && <Btn variant="blue" icon="play" onClick={() => setView(resumeTarget)} testId="train-resume">とちゅうのゲームを続ける</Btn>}
            <div className="t7-grid">
              <button type="button" className="t7-tile sig" data-testid="train-sig" onClick={() => setView({ k: 'sig', ci: 0 })}>
                <Art slot={propsFor(mon)[0]} size={64} />
                <span className="t7-badge">代表ゲーム</span>
                <b>{SIG_INFO[mon].title}</b><small>{SIG_INFO[mon].skill}</small>
                <span className="t7-done">{pack.signature.filter((c) => rec[c.id]?.success).length} / {pack.signature.length}</span>
              </button>
              {pack.games.map((gm, gi) => (
                <button key={gm.id} type="button" className="t7-tile" data-testid={`train-game-${gi}`} onClick={() => setView({ k: 'short', gi, ci: 0 })}>
                  <Icon name={TYPE_ICON[gm.type] ?? 'play'} size={40} />
                  <b>{gm.title}</b><small>{gm.skill}</small>
                  <span className="t7-done">{gm.cases.filter((c) => rec[c.id]?.success).length} / {gm.cases.length}</span>
                </button>
              ))}
              <button type="button" className="t7-tile quiz" data-testid="train-quiz" onClick={() => setView({ k: 'quiz' })}>
                <Icon name="book" size={40} />
                <b>専門クイズ</b><small>{pack.quizzes.length}問</small>
                <span className="t7-done">{pack.quizzes.filter((q) => s.bond?.quiz[q.id]?.correct).length} / {pack.quizzes.length}</span>
              </button>
            </div>
            <div className="muted" style={{ marginTop: 8 }}>はじめての挑戦・はじめての成功・ふりかえりで、親密度と経験値が上がるよ（同じごほうびは1回だけ）。まちがえても何も減らないよ。</div>
          </div>
        )}
        {view.k === 'short' && <Short7 key={pack.games[view.gi].cases[view.ci].id} mon={mon} game={pack.games[view.gi]} ci={view.ci} onBack={() => setView({ k: 'select' })} onCase={(ci) => setView({ k: 'short', gi: view.gi, ci })} />}
        {view.k === 'sig' && <Sig7 key={pack.signature[view.ci].id} mon={mon} cases={pack.signature} ci={view.ci} onBack={() => setView({ k: 'select' })} onCase={(ci) => setView({ k: 'sig', ci })} />}
        {view.k === 'quiz' && <Quiz7 mon={mon} quizzes={pack.quizzes} onBack={() => setView({ k: 'select' })} />}
      </div>
    </div>
  );
}
