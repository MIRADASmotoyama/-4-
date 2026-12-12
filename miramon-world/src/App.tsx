import { TEST_HOOKS } from './core/buildFlags';
import { useEffect, useState, lazy, Suspense, type CSSProperties } from 'react';
import { useGame } from './ui/components/common';
import { LEVEL_NAME, knowledgeText, newKnowledge } from './core/rules/knowledge';
import { TitleScreen } from './ui/screens/TitleScreen';
import { AvatarScreen } from './ui/screens/AvatarScreen';
import { StoryScreen } from './ui/screens/StoryScreen';
import { StarterSelect } from './ui/screens/StarterSelect';
import { EncounterScreen } from './ui/screens/EncounterScreen';
import { MenuScreen } from './ui/screens/MenuScreen';
import { MinigameHost } from './ui/minigames/MinigameHost';
import { DialogueBox } from './ui/components/DialogueBox';
import { Hud, Toasts } from './ui/components/Hud';
import { PhaserGame, getGame } from './game/PhaserGame';
import { bus } from './core/bus';
import { store, check } from './core/store';
import { runActions, startDialogue, saveNow, openScreen, closeOverlay, toast } from './core/engine';
import { getMap } from './content/maps';
import { loadSettings } from './core/save';
import { applyVolume, stopBgm } from './core/audio';
import { ZukanScreen } from './ui/screens/ZukanScreen';
import { BagScreen, NotebookScreen } from './ui/screens/BagScreen';
import { ShopScreen } from './ui/screens/ShopScreen';
import { LabScreen } from './ui/screens/LabScreen';
import { WorldMapScreen, StageIntro } from './ui/screens/WorldMapScreen';
import { BoardScreen } from './ui/screens/BoardScreen';
import { PlacementScreen } from './ui/screens/PlacementScreen';
import { StageCtx } from './ui/stage';
import { RewardScreen } from './ui/screens/RewardScreen';
import { EndingScreen } from './ui/screens/EndingScreen';
import { DiscoveryScreen, MissionScreen } from './ui/screens/DiscoveryScreen';
import { InquiryScreen } from './ui/screens/InquiryScreen';
import { RequestsScreen } from './ui/screens/RequestsScreen';
import { BattleScreen, PartyScreen } from './ui/screens/BattleScreen';
import { Board5Screen } from './ui/screens/Board5Screen';
import { Quest5Screen } from './ui/v5/Quest5Screen';
import { Quest6Screen } from './ui/v6/Quest6Screen';
import { Gold6Screen } from './ui/v6/Gold6Screen';
import { Practice6Screen } from './ui/v6/Practice6';
import { RoomScreen } from './ui/v7/RoomScreen';
import { TrainScreen } from './ui/v7/TrainScreen';
import { SpMissionScreen } from './ui/v5/SpMissionScreen';
import { Links5Screen } from './ui/v5/Links5Screen';
import { Research5Screen } from './ui/v5/Research5Screen';
import { VinesEvent } from './ui/v5/VinesEvent';
import { AfterClearScreen } from './ui/screens/AfterClearScreen';
import { InvestScreen } from './ui/screens/InvestScreen';
import { WorksheetScreen } from './ui/screens/WorksheetScreen';
import { LearningScreen } from './ui/screens/LearningScreen';
import { boardFor } from './content/boards';
import { solvedBoard } from './core/rules/board';

const W = 1280;

function useStageSize() {
  const calc = () => {
    const vw = window.innerWidth, vh = window.innerHeight;
    const ratio = vh / vw;
    const h = Math.round(Math.max(720, Math.min(960, W * ratio)));
    const scale = Math.min(vw / W, vh / h);
    return { h, scale, portrait: vh > vw * 1.05 };
  };
  const [s, set] = useState(calc);
  useEffect(() => {
    const on = () => set(calc());
    window.addEventListener('resize', on);
    window.addEventListener('orientationchange', on);
    return () => { window.removeEventListener('resize', on); window.removeEventListener('orientationchange', on); };
  }, []);
  return s;
}

function useInteractionRouter() {
  useEffect(() => bus.on('interact', ({ id }) => {
    const map = getMap(store.get().save.location.map);
    const def = map.interact.find((i) => i.id === id);
    if (!def) return;
    const rule = def.talk.find((r) => check(r.when));
    if (!rule) return;
    if (rule.dialogue) startDialogue(rule.dialogue);
    if (rule.actions) runActions(rule.actions);
  }), []);
}

function useAutosave() {
  useEffect(() => {
    let last = Date.now();
    const id = window.setInterval(() => {
      const st = store.get();
      if (st.ui.screen === 'explore' && st.save.flags['p.letter']) {
        const now = Date.now();
        store.setSave((s) => { s.playTimeSec += Math.round((now - last) / 1000); });
        last = now;
        saveNow();
      } else last = Date.now();
    }, 20000);
    const vis = () => { if (document.visibilityState === 'hidden' && store.get().save.flags['p.letter']) saveNow(); };
    document.addEventListener('visibilitychange', vis);
    return () => { window.clearInterval(id); document.removeEventListener('visibilitychange', vis); };
  }, []);
}

function Overlay() {
  const g = useGame();
  switch (g.ui.overlay) {
    case 'story': return <StoryScreen />;
    case 'starter': return <StarterSelect />;
    case 'minigame': return <MinigameHost />;
    case 'encounter': return <EncounterScreen />;
    case 'menu': return <MenuScreen />;
    case 'zukan': return <ZukanScreen />;
    case 'bag': return <BagScreen />;
    case 'notebook': return <NotebookScreen />;
    case 'shop': return <ShopScreen />;
    case 'lab': return <LabScreen />;
    case 'worldmap': return <WorldMapScreen />;
    case 'stageIntro': return <StageIntro />;
    case 'board': return <BoardScreen />;
    case 'placement': return <PlacementScreen />;
    case 'reward': return <RewardScreen />;
    case 'ending': return <EndingScreen />;
    case 'discovery': return <DiscoveryScreen />;
    case 'mission': return <MissionScreen />;
    case 'inquiry': return <InquiryScreen />;
    case 'requests': return <RequestsScreen />;
    case 'battle': return <BattleScreen key={JSON.stringify(g.ui.overlayParams)} />;
    case 'party': return <PartyScreen />;
    case 'board5': return <Board5Screen key={String(g.ui.overlayParams.stage)} />;
    case 'quest5': return <Quest5Screen key={String(g.ui.overlayParams.stage)} />;
    case 'spmission': return <SpMissionScreen key={String(g.ui.overlayParams.id)} />;
    case 'links5': return <Links5Screen />;
    case 'research5': return <Research5Screen />;
    case 'vines51': return <VinesEvent />;
    case 'quest6': return <Quest6Screen key={`${String(g.ui.overlayParams.stage)}-${g.ui.overlayParams.ending ? 'e' : 'q'}`} />;
    case 'gold6': return <Gold6Screen />;
    case 'practice6': return <Practice6Screen />;
    case 'room': return <RoomScreen />;
    case 'train': return <TrainScreen key={String(g.ui.overlayParams.mon)} />;
    case 'afterClear': return <AfterClearScreen />;
    case 'invest': return <InvestScreen />;
    case 'learning': return <LearningScreen />;
    case 'worksheet': return <WorksheetScreen />;
    default: return null;
  }
}

/** Announce newly reached industry knowledge once (short toast; the full text lives in the zukan). */
function useKnowledgeAnnouncer() {
  const g = useGame();
  const { monsters, stageBest } = g.save;
  useEffect(() => {
    const fresh = newKnowledge(store.get().save);
    if (!fresh.length) return;
    store.setSave((sv) => { sv.knowledge = [...sv.knowledge, ...fresh]; });
    const top = knowledgeText(fresh[fresh.length - 1]);
    if (top) toast(`知識を発見！「${top.field.field}」${LEVEL_NAME[top.level - 1]}${fresh.length > 1 ? ` ほか${fresh.length - 1}件` : ''} — 図鑑の「攻略本」で読めるよ`);
  }, [monsters, stageBest]);
}

export function App() {
  const g = useGame();
  const { h, scale, portrait } = useStageSize();
  const [forceLandscape, setForce] = useState(false);
  useInteractionRouter();
  useAutosave();
  useKnowledgeAnnouncer();
  useEffect(() => {
    store.setSettings(loadSettings());
    applyVolume();
    const w = window as unknown as { __MW?: Record<string, unknown> };
    // debug helper (tests): fill a stage's problem board with a reasonable finished plan
    const solveBoard = (stage: string) => {
      const def = boardFor(stage);
      if (!def) return false;
      const flag = { stage01: 's1', stage02: 's2', stage03: 's3' }[stage] ?? stage;
      store.setSave((sv) => { sv.boards[stage] = solvedBoard(def); sv.flags[`${flag}.board`] = true; });
      return true;
    };
    if (TEST_HOOKS) w.__MW = { ...(w.__MW ?? {}), store, runActions, openScreen, closeOverlay, startDialogue, bus, solveBoard };
  }, []);
  // pause the world while a full-screen overlay covers it; resume when it closes or the tab returns
  const overlay = g.ui.overlay;
  useEffect(() => {
    const game = getGame();
    if (!game) return;
    const sc = game.scene.getScene('world');
    if (!sc) return;
    const cover = overlay && overlay !== 'menu';
    if (cover && sc.scene.isActive()) sc.scene.pause();
    if (!cover && sc.scene.isPaused()) sc.scene.resume();
  }, [overlay]);
  useEffect(() => {
    const vis = () => {
      if (document.visibilityState === 'hidden') stopBgm();
    };
    document.addEventListener('visibilitychange', vis);
    return () => document.removeEventListener('visibilitychange', vis);
  }, []);
  const screen = g.ui.screen;
  const showWorld = screen === 'explore';
  return (
    <div className={`viewport ${g.settings.reduceMotion ? 'reduce-motion' : ''} ${g.settings.ruby ? '' : 'no-ruby'}`}>
      <StageCtx.Provider value={{ scale, w: W, h }}>
      <div className={`stage ${scale < 0.98 ? 'stage-small' : ''}`} style={{ width: W, height: h, transform: `scale(${scale})`, ['--s' as string]: Math.max(0.5, scale) } as CSSProperties} data-testid="stage">
        {showWorld && <PhaserGame width={W} height={h} />}
        {screen === 'title' && <TitleScreen />}
        {screen === 'avatar' && <AvatarScreen />}
        {showWorld && !g.ui.overlay && <Hud />}
        {g.ui.overlay && <div className="layer"><Overlay /></div>}
        <DialogueBox />
        <Toasts />
      </div>
      </StageCtx.Provider>
      <div className={`rotate-hint ${portrait && !forceLandscape ? 'show' : ''}`}>
        <svg width="120" height="120" viewBox="0 0 48 48"><rect x="14" y="4" width="20" height="36" rx="4" fill="none" stroke="#fff" strokeWidth="3" /><path d="M6 30 Q4 44 20 44" fill="none" stroke="#ffd23f" strokeWidth="3" /><path d="M16 40 L20 44 L16 47" fill="none" stroke="#ffd23f" strokeWidth="3" /></svg>
        <div>MIRAMON WORLD は<br />よこ画面でのプレイがおすすめです</div>
        <button className="btn gold" onClick={() => setForce(true)}>このままあそぶ</button>
      </div>
    </div>
  );
}

export { Suspense, lazy };
