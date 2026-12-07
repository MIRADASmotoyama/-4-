import { useGame } from '../components/common';
import { addAchievement, awardXp } from '../../core/v4';
import { RepairGame, GrowGame, CarryGame } from './AbilityGames';
import { RotateGridGame } from './RotateGrid';
import { SeedGame, PartsGame, IceGame, HerbGame, GearGame, AntennaGame, BudgetGame } from './RecruitGames';
import { DeliveryFix } from './DeliveryFix';
import { QuizRecruit, AbilityBattle } from './RecruitEvents';
import { MiniNote } from './Frame';
import { closeOverlay, openScreen, runActions, startDialogue, toast, addMonster, gainExp } from '../../core/engine';
import { store } from '../../core/store';
import type { MonsterId } from '../../core/types';
import { MONSTER_MAP } from '../../content/monsters';
import { sfx } from '../../core/audio';

export type GameId = 'repair' | 'grow' | 'circuit' | 'carry' | 'pipes' | 'seeds' | 'parts' | 'ice' | 'herbs' | 'gears' | 'antenna' | 'budget' | 'deliveryFix' | 'quiz_seed' | 'battle_spoil';

export const ABILITY_GAME: Record<string, GameId> = { tech: 'repair', agri: 'grow', ener: 'circuit', logi: 'carry' };

/** One line per game, shown when it is cleared: what the monster's ability did and what it means (12/06). */
export const GAME_NOTES: Partial<Record<GameId, string>> = {
  repair: 'こわれた所を見つけて直すと、止まっていた機械がまた動き出す。',
  grow: '水・光・温度のバランスがそろうと、作物はよく育つ。',
  circuit: '電気は、切れ目なくつながった道（回路）だけを流れる。',
  pipes: '管がすき間なくつながると、水はもれずに遠くまで届く。',
  carry: '傷みやすい物から先に運ぶと、食べ物のむだが減る。',
  seeds: '種によって、育つのに合う場所（日なた・日かげ・水べ）がちがう。',
  parts: '部品を設計図どおりに組むと、ドローンは空から畑を見回れる。',
  ice: '冷やしたまま運ぶと、食べ物は長持ちする（コールドチェーン）。',
  herbs: '形とにおい、2つの特ちょうで見分けると まちがえにくい。',
  gears: '大きさの合う歯車をかみ合わせると、力が次へ伝わる。',
  antenna: '向きと周波数が合うと、電波は遠くまでよく届く。',
  budget: '必要な働きを先に決めると、予算の中でそろえやすい。',
};

export function renderGame(game: GameId, helper: MonsterId | null, onSuccess: () => void, onExit: () => void) {
  return <MiniNote.Provider value={GAME_NOTES[game]}>{renderInner(game, helper, onSuccess, onExit)}</MiniNote.Provider>;
}
function renderInner(game: GameId, helper: MonsterId | null, onSuccess: () => void, onExit: () => void) {
  const p = { onSuccess, onExit, helper };
  switch (game) {
    case 'repair': return <RepairGame {...p} />;
    case 'grow': return <GrowGame {...p} />;
    case 'circuit': return <RotateGridGame {...p} kind="circuit" />;
    case 'pipes': return <RotateGridGame {...p} kind="pipes" />;
    case 'carry': return <CarryGame {...p} />;
    case 'seeds': return <SeedGame {...p} />;
    case 'parts': return <PartsGame {...p} />;
    case 'ice': return <IceGame {...p} />;
    case 'herbs': return <HerbGame {...p} />;
    case 'gears': return <GearGame {...p} />;
    case 'antenna': return <AntennaGame {...p} />;
    case 'budget': return <BudgetGame {...p} />;
    case 'deliveryFix': return <DeliveryFix onSuccess={onSuccess} onExit={onExit} />;
    case 'quiz_seed': return <QuizRecruit {...p} id={game} />;
    case 'battle_spoil': return <AbilityBattle {...p} id={game} />;
  }
}

/** Minigame overlay used for the starter ability tutorial and the prologue delivery fix. */
let lastSuccessAt = 0;
/** Guards against double-taps triggering a success twice (rewards are granted once). */
function once(fn: () => void) {
  return () => {
    const now = Date.now();
    if (now - lastSuccessAt < 1500) return;
    lastSuccessAt = now;
    fn();
  };
}

export function MinigameHost() {
  const g = useGame();
  const params = g.ui.overlayParams as { game?: string };
  const partner = g.save.partner;
  if (params.game === 'ability' && partner) {
    const gid = ABILITY_GAME[partner];
    return renderGame(gid, partner, once(() => {
      let ups: string[] = [];
      store.setSave((s) => { gainExp(s, 20, partner); addAchievement(s, partner, `mg:${gid}`); ups = awardXp(s, 'firstMiniGame', `mg:${gid}`); });
      ups.forEach(toast);
      sfx('levelup');
      openScreen('story', { kind: 'lab' });
      startDialogue('lab_after_ability');
    }), () => {
      toast('いつでもやり直せるよ！ もう一度チャレンジしよう');
      openScreen('story', { kind: 'lab' });
      startDialogue('lab_after_choose');
    });
  }
  if (params.game === 'deliveryFix') {
    return renderGame('deliveryFix', null, once(() => {
      store.setSave((s) => {
        if (s.partner) addAchievement(s, s.partner, 'prologue:delivery');
        // borrowed helpers go back to their owners, but you can recruit them later
        for (const id of Object.keys(s.monsters) as MonsterId[]) {
          if (s.monsters[id]?.borrowed) {
            delete s.monsters[id];
            if (s.companion === id) s.companion = s.partner;
          }
        }
      });
      closeOverlay();
      runActions([{ type: 'fx', kind: 'restore' }]);
      startDialogue('prologue_clear');
    }), () => closeOverlay());
  }
  return null;
}

export function recruit(id: MonsterId, game?: string) {
  let ups: string[] = [];
  store.setSave((s) => {
    addMonster(s, id);
    addAchievement(s, id, 'join');
    if (game) addAchievement(s, id, `mg:${game}`);
    ups = [...awardXp(s, 'firstRecruit', `recruit:${id}`), ...(game ? awardXp(s, 'firstMiniGame', `mg:${game}`) : [])];
  });
  sfx('fanfare');
  toast(`${MONSTER_MAP[id].name}が 仲間になった！ 図鑑に登録された！`);
  ups.forEach(toast);
}
