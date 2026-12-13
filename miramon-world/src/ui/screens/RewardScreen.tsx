// Quest-clear reward screen (docs/design/2026-11-30/02_delivery_center_sequence.png ⑥ お礼と報酬).
// Shows what rewardActions() granted; it does not grant anything itself.
import { useEffect } from 'react';
import { Btn, HeroImg, MonImg, useGame } from '../components/common';
import { Icon } from '../components/Icon';
import { Art } from '../components/Art';
import { STAGE_REWARDS } from '../../content/rewards';
import { ITEM_MAP } from '../../content/items';
import { MONSTER_MAP } from '../../content/monsters';
import { closeOverlay, openScreen } from '../../core/engine';
import { sfx } from '../../core/audio';
import { StageJourney } from '../components/StageJourney';

export function RewardScreen() {
  const g = useGame();
  const stage = (g.ui.overlayParams.stage as string) ?? 'prologue';
  const r = STAGE_REWARDS[stage];
  const s = g.save;
  const partner = s.partner ? s.monsters[s.partner] : null;
  useEffect(() => { sfx('fanfare'); }, []);
  if (!r) return null;
  return (
    <div className="screen reward-screen" data-testid="reward">
      <div className="burst" />
      <div className="reward-wrap pop">
        <div className="ribbon reward-ribbon"><Icon name="star" size={34} />クエストクリア！<Icon name="star" size={34} /></div>
        <div className="reward-title">{r.title}</div>
        <div className="reward-body">
          <div className="reward-chars">
            <HeroImg p={s.player} className="reward-hero" />
            {s.partner && <MonImg id={s.partner} form={partner?.form} className="reward-mon" />}
          </div>
          <div className="reward-items">
            <div className="reward-item"><div className="ic exp">EXP</div><div><b>経験値</b><span>+{r.exp}</span></div></div>
            <div className="reward-item"><div className="ic coin">M</div><div><b>ミラ</b><span>+{r.mira}</span></div></div>
            {r.items.map(([id, n]) => (
              <div className="reward-item" key={id}><Art slot={`item.${id}`} size={56} iconScale={0.8} /><div><b>{ITEM_MAP[id]?.name ?? id}</b><span>×{n}</span></div></div>
            ))}
            {s.partner && partner && (
              <div className="reward-item lv"><Icon name="up" size={40} /><div><b>{MONSTER_MAP[s.partner].name}</b><span>Lv.{partner.level}</span></div></div>
            )}
          </div>
        </div>
        {r.next && <div className="reward-next"><Icon name="map" size={26} />{r.next}</div>}
        {['stage01', 'stage02', 'stage03'].includes(stage) && s.stages[stage] === 'cleared' && (<>
          <StageJourney stage={stage} />
          <div className="reward-door" data-testid="reward-door"><Icon name="globe" size={26} /><span>キミのミラモンの仕事は、現実の世界ではだれがしているのかな？</span><Btn size="small" icon="globe" onClick={() => openScreen('discovery', { stage })} testId="btn-discovery">現実世界への扉</Btn></div>
        </>)}
        <Btn variant="gold" onClick={() => {
          // 2026-12-07: regions continue with the after-clear sequence (investment update, reason quiz, companies, ...)
          if (['stage01', 'stage02', 'stage03'].includes(stage) && !(s.v4?.processed ?? []).includes(`after:${stage}`)) openScreen('afterClear', { stage });
          else if (stage === 'stage03' && !s.flags['trial.ending']) openScreen('ending');
          else closeOverlay();
        }} testId="btn-reward-ok" className="reward-ok">つぎへ</Btn>
      </div>
    </div>
  );
}
