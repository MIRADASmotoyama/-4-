import { useState } from 'react';
import { Btn, CloseBtn, Panel, useGame } from '../components/common';
import { Icon } from '../components/Icon';
import worldJson from '../../data/world.json';
import { closeOverlay, openScreen, runActions, startDialogue } from '../../core/engine';
import { store } from '../../core/store';
import { sfx } from '../../core/audio';

/** Which stages are actually playable in this build (others are clearly marked 開発中). */
export const IMPLEMENTED: Record<string, { map: string; intro: string } | 'town'> = {
  prologue: 'town',
  stage01: { map: 'greenland', intro: 's1_arrival' },
  stage02: { map: 'aquavalley', intro: 's2_arrival' },
  stage03: { map: 'voltmountain', intro: 's3_arrival' },
};

const POS: Record<string, [number, number, string]> = {
  prologue: [20, 62, '#2a5bd7'],
  stage01: [33, 40, '#3fa34d'],
  stage02: [48, 66, '#1fa7d8'],
  stage03: [58, 30, '#e9a300'],
  stage04: [72, 64, '#2f7fe0'],
  stage05: [82, 38, '#8a6fc9'],
  stage06: [88, 72, '#e46a8c'],
  stage07: [64, 84, '#e0733a'],
  stage08: [50, 18, '#1d2b53'],
  bonus: [12, 26, '#c99a1c'],
};

export function WorldMapScreen() {
  const g = useGame();
  const s = g.save;
  const [sel, setSel] = useState<string>(s.stages.stage01 === 'cleared' ? 'stage02' : 'stage01');
  const st = worldJson.stages.find((x) => x.id === sel)!;
  const status = s.stages[sel] ?? 'locked';
  const impl = IMPLEMENTED[sel];
  const go = () => {
    sfx('open');
    if (impl === 'town') { runActions([{ type: 'goto', map: 'town', x: 1200, y: 1540 }]); return; }
    if (!impl) return;
    openScreen('stageIntro', { stage: sel });
  };
  return (
    <div className="screen" style={{ background: 'radial-gradient(circle at 50% 50%, #8fe3ff 0%, #4cc3f0 45%, #2a6fd6 100%)' }} data-testid="worldmap">
      <svg viewBox="0 0 1280 900" preserveAspectRatio="xMidYMid meet" style={{ position: 'absolute', left: 0, top: 40, width: '64%', height: 'calc(100% - 40px)' }}>
        <defs>
          <pattern id="waves" width="80" height="40" patternUnits="userSpaceOnUse"><path d="M0 20 Q20 10 40 20 T80 20" fill="none" stroke="rgba(255,255,255,0.35)" strokeWidth="3" /></pattern>
        </defs>
        <rect width="1280" height="900" fill="url(#waves)" />
        <g stroke="#1d2b53" strokeWidth="7" strokeLinejoin="round">
          <path d="M120 520 Q90 380 200 330 Q260 200 420 250 Q520 150 640 210 Q760 120 900 200 Q1060 180 1120 320 Q1220 420 1130 560 Q1160 700 1000 760 Q860 840 700 780 Q560 860 420 780 Q260 800 200 680 Q100 640 120 520 Z" fill="#9be06a" />
          <path d="M560 120 Q620 60 700 100 Q720 150 660 170 Q600 170 560 120 Z" fill="#b6c2d9" />
          <path d="M80 170 Q140 120 210 170 Q200 240 130 250 Q70 230 80 170 Z" fill="#ffe27a" />
        </g>
        <g fill="#6fbf4a" stroke="#1d2b53" strokeWidth="4">
          {[[300, 400], [340, 430], [760, 300], [800, 330], [900, 600], [520, 560], [1000, 420]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r="22" />)}
        </g>
        <g fill="#c9b48f" stroke="#1d2b53" strokeWidth="4">
          {[[700, 260], [740, 240], [780, 270]].map(([x, y], i) => <path key={i} d={`M${x - 40} ${y + 30} L${x} ${y - 30} L${x + 40} ${y + 30} Z`} />)}
        </g>
        <path d="M256 558 Q330 420 422 360 Q520 500 614 594 Q680 400 742 270 Q840 500 922 576 Q1000 420 1050 342 Q1100 560 1126 648 Q980 700 820 756 Q700 640 640 162" fill="none" stroke="#fff8e7" strokeWidth="8" strokeDasharray="4 18" strokeLinecap="round" />
      </svg>
      <div className="screen-title-bar"><span className="panel-title"><Icon name="globe" size={30} />ワールドマップ</span></div>
      <CloseBtn onClick={closeOverlay} />
      {worldJson.stages.map((w) => {
        const [x0, y, color] = POS[w.id];
        const x = 3 + x0 * 0.58;
        const stt = s.stages[w.id] ?? 'locked';
        const isImpl = !!IMPLEMENTED[w.id];
        const label = stt === 'locked' && w.id !== 'prologue' ? 'locked' : stt;
        return (
          <div key={w.id} className={`wm-node ${label === 'locked' ? 'locked' : stt === 'open' ? 'open' : ''}`} style={{ left: `${x}%`, top: `${y}%` }} onClick={() => { setSel(w.id); sfx('click'); }} data-testid={`wm-${w.id}`}>
            <div className="wm-pin" style={{ background: color, outline: sel === w.id ? '6px solid #ffd23f' : 'none' }}>{stt === 'cleared' ? '★' : label === 'locked' ? <Icon name="lock" size={36} /> : w.id === 'prologue' ? <Icon name="home" size={36} /> : w.id === 'bonus' ? '¥' : w.id.slice(-1)}</div>
            <div className="wm-label">{w.name}{!isImpl && <span className="wip" style={{ marginLeft: 6 }}>開発中</span>}</div>
          </div>
        );
      })}
      <Panel style={{ position: 'absolute', right: 24, top: 90, bottom: 24, width: 380, display: 'flex', flexDirection: 'column' }}>
        <div className="row"><b style={{ fontSize: 26 }}>{st.name}</b>{status === 'cleared' && <span className="chip" style={{ background: '#c8f0b8' }}>解決ずみ</span>}</div>
        <div style={{ fontSize: 18, fontWeight: 800, margin: '6px 0' }}>テーマ：{st.theme}</div>
        <div style={{ fontSize: 16, fontWeight: 700 }}>しくみ：{st.mechanic}</div>
        {!impl && <div className="panel" style={{ marginTop: 10, padding: 10, fontSize: 15 }}><span className="wip">開発中</span> このエリアはまだ作っているところです。完成をお楽しみに！</div>}
        {impl && status === 'locked' && sel !== 'prologue' && <div className="muted" style={{ marginTop: 10 }}>前のステージを解決すると行けるよ。</div>}
        <div style={{ marginTop: 12, textAlign: 'right' }}>
          <Btn variant="gold" disabled={!impl || (status === 'locked' && sel !== 'prologue')} onClick={go} testId="btn-wm-go">{sel === 'prologue' ? 'ミラタウンにもどる' : 'この地域へ行く'}</Btn>
        </div>
      </Panel>
    </div>
  );
}

export function StageIntro() {
  const g = useGame();
  const stageId = g.ui.overlayParams.stage as string;
  const st = worldJson.stages.find((x) => x.id === stageId)!;
  const impl = IMPLEMENTED[stageId];
  if (!impl || impl === 'town') return null;
  const go = () => {
    const first = !store.get().save.flags[`${stageId}.visited`];
    store.setSave((s) => { s.flags[`${stageId}.visited`] = true; });
    runActions([{ type: 'goto', map: impl.map }]);
    if (first) startDialogue(impl.intro);
  };
  const theme: Record<string, string> = { stage01: 'linear-gradient(180deg,#bfe8ff,#9be06a)', stage02: 'linear-gradient(180deg,#bfe8ff,#4cc3f0)', stage03: 'linear-gradient(180deg,#ffe6b0,#9bc96a)' };
  return (
    <div className="screen center" style={{ background: theme[stageId] }} data-testid="stage-intro">
      <div className="burst" />
      <Panel className="pop" style={{ width: 760, textAlign: 'center' }}>
        <div className="ribbon" style={{ marginBottom: 12 }}>STAGE {stageId.slice(-2)}　{st.name}</div>
        <div style={{ fontSize: 30, fontWeight: 900 }}>{st.theme}</div>
        <div style={{ fontSize: 19, fontWeight: 700, margin: '10px 0 20px' }}>到着 → 聞き込み → 現地調査 → 原因の整理 → 仲間さがし → 計画・実行 → 世界の変化</div>
        <div className="row" style={{ justifyContent: 'center' }}>
          <Btn onClick={() => openScreen('worldmap')}>もどる</Btn>
          <Btn variant="gold" size="big" onClick={go} testId="btn-stage-go">出発！</Btn>
        </div>
      </Panel>
      <span style={{ display: 'none' }}>{closeOverlay.name}</span>
    </div>
  );
}
