import { useState } from 'react';
import { Btn, HeroImg, MonImg, Panel, RubyText, useGame } from '../components/common';
import { Icon } from '../components/Icon';
import { ATTR_STYLE, MONSTER_MAP } from '../../content/monsters';
import { closeOverlay, runActions } from '../../core/engine';
import { renderGame, recruit, type GameId } from '../minigames/MinigameHost';
import type { MonsterId } from '../../core/types';
import { store } from '../../core/store';
import { sfx } from '../../core/audio';
import { QuizRunner } from '../components/Quiz';
import { MissionRunner } from '../v5/SpMissionScreen';
import { missionFor } from '../../core/v5/missions';
import { joinQuiz, PACK_MON } from '../../content/pack';

const BG: Record<string, string> = {
  town: 'url(assets/bg/title.jpg)',
  forest: 'radial-gradient(circle at 50% 30%, #e8ffd0, #8fcf5c 50%, #3f8f3a)',
  greenland: 'url(assets/bg/title.jpg)',
  cave: 'radial-gradient(circle at 50% 40%, #6f8af0, #2b2a6a 60%, #17153a)',
};

const LINES: Partial<Record<MonsterId, string>> = {
  tech: 'ピピッ！ この{装置|そうち}、こわれてるみたい……。いっしょに直してくれる？',
  agri: 'アグリ〜！ 芽がなかなか育たないの。手伝ってくれる？',
  ener: 'ビリビリッ！ 発電小屋の{回路|かいろ}がバラバラなんだ！',
  logi: 'ワンッ！ 荷物を届けたいけど、届け先がわからなくなっちゃった……。',
  aqua: '……泉に、水が来ないの。水路を直してほしいな。',
  seed: '（もじもじ……）3つの種を、さがしているの……。',
  dro: 'ブーン……部品がたりなくて、飛べないんだ！ 早く飛びたい！',
  friz: 'ふぁ〜……氷の結晶、とけちゃう前に祭壇へ運びたいなあ。',
  gear: 'ゴゴゴ……歯車がかみ合わない。職人のウデが鳴るのに……。',
  coin: 'チュチュッ！ 予算の中で道具をそろえるの、手伝ってくれる？',
  cure: 'ぴょこ……仲間が元気がないの。薬草をさがしてるんだ。',
  link: 'ピロロ♪ アンテナの向きがズレちゃって、電波が届かない〜！',
};

export function EncounterScreen() {
  const g = useGame();
  const params = g.ui.overlayParams as { monster: MonsterId; game: GameId };
  const id = params.monster;
  const m = MONSTER_MAP[id];
  const [phase, setPhase] = useState<'meet' | 'detail' | 'play' | 'quiz' | 'joined'>('meet');
  const [skipped, setSkipped] = useState(false);
  if (!m) return null;
  const st = ATTR_STYLE[m.attribute];
  const mapId = g.save.location.map;
  const bg = mapId === 'forest' ? BG.forest : ['aqua', 'friz'].includes(id) ? BG.cave : BG.town;
  if (phase === 'play') {
    return renderGame(params.game, id, () => {
      if (store.get().save.monsters[id] && !store.get().save.monsters[id]!.borrowed) { setPhase('joined'); return; }
      setPhase('quiz'); // v5: recruit mission (was the 3-question join quiz)
    }, () => setPhase('meet'));
  }
  if (phase === 'quiz') {
    const stage = PACK_MON[id]?.recruitment.stage ?? 'stage01';
    return (
      <div className="screen" data-testid="encounter">
        <div className="encounter-bg" style={{ backgroundImage: bg, background: bg.startsWith('url') ? undefined : bg }} />
        {/* v5: a specialty mission that USES the monster's skill replaces the join quiz (quiz kept as a fallback) */}
        {missionFor(id, 'recruit') ? (
          <MissionRunner mission={missionFor(id, 'recruit')!} onCancel={() => setPhase('meet')} onDone={() => {
            recruit(id, skipped ? undefined : params.game);
            runActions([{ type: 'exp', amount: 15 }]);
            setPhase('joined');
          }} />
        ) : (
          <QuizRunner items={joinQuiz(id)} stage={stage} title={`${m.name}の得意分野クイズ`} art={<MonImg id={id} style={{ height: 120, display: 'block', margin: '0 auto' }} />} onDone={() => {
            recruit(id, params.game);
            runActions([{ type: 'exp', amount: 15 }]);
            setPhase('joined');
          }} />
        )}
      </div>
    );
  }
  const alreadySeen = g.save.seen.includes(id);
  return (
    <div className="screen" data-testid="encounter">
      <div className="encounter-bg" style={{ backgroundImage: bg, background: bg.startsWith('url') ? undefined : bg }} />
      <div className="burst" style={{ left: '46%' }} />
      <HeroImg p={g.save.player} className="encounter-hero" />
      <MonImg id={id} className="encounter-mon" />
      <div className="encounter-info pop">
        <Panel>
          <div className="row"><span className="attr-pill" style={{ background: st.color }}><Icon name={st.icon} size={20} />{m.attribute}</span><span className="muted">No.{String(m.number).padStart(3, '0')}</span></div>
          <div style={{ fontSize: 40, fontWeight: 900, margin: '6px 0' }}>{m.name}</div>
          <div className="row" style={{ flexWrap: 'wrap', gap: 8 }}>
            <span className="chip">とくい：{m.fieldSkill}</span>
            <span className="chip">せいかく：{m.personality}</span>
          </div>
          {phase === 'detail' && (
            <div style={{ marginTop: 10, fontSize: 17, fontWeight: 700, lineHeight: 1.6 }}>
              {m.design}。プロジェクトでは「{m.projectSkill}」で活やくする。<br />
              仲間にする方法：{m.recruitment}
            </div>
          )}
        </Panel>
      </div>
      {phase !== 'joined' ? (
        <>
          <div className="encounter-actions">
            <Btn variant="gold" size="big" icon="heart" onClick={() => { sfx('ok'); if (!alreadySeen) store.setSave((s) => { s.seen.push(id); }); setSkipped(false); setPhase('play'); }} testId="btn-recruit">なかまにする！</Btn>
            <Btn icon="scope" onClick={() => { sfx('ok'); if (!alreadySeen) store.setSave((s) => { s.seen.push(id); }); if (store.get().save.monsters[id] && !store.get().save.monsters[id]!.borrowed) { setPhase('joined'); return; } setSkipped(true); setPhase('quiz'); }} testId="btn-skip-game">ミニゲームなしでミッションへ</Btn>
            <Btn icon="book" onClick={() => setPhase('detail')} testId="btn-detail">くわしくみる</Btn>
            <Btn icon="back" onClick={() => { if (!alreadySeen) store.setSave((s) => { s.seen.push(id); }); closeOverlay(); }} testId="btn-later">またあとで</Btn>
          </div>
          <div className="dialogue" style={{ width: 'calc(100% - 480px)', left: 'calc(50% - 200px)' }}>
            <div className="box"><div className="name">{m.name}</div><RubyText text={LINES[id] ?? ''} /></div>
          </div>
        </>
      ) : (
        <>
          <div className="result-banner" style={{ top: '22%' }}><span className="ribbon">{m.name}が 仲間になった！</span></div>
          <div className="encounter-actions">
            <Btn variant="gold" size="big" onClick={closeOverlay} testId="btn-joined-ok">やったね！</Btn>
          </div>
        </>
      )}
    </div>
  );
}
