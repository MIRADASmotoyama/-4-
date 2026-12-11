import { useState } from 'react';
import { arrive, firstTrialDone } from '../../core/region';
import type { RegionId } from '../../core/v4';
import { Btn, CloseBtn, Panel, useGame } from '../components/common';
import { Icon } from '../components/Icon';
import worldJson from '../../data/world.json';
import { closeOverlay, openScreen, runActions, startDialogue } from '../../core/engine';
import { store } from '../../core/store';
import { sfx } from '../../core/audio';
import { Art, hasOfficialArt } from '../components/Art';
import { MonImg } from '../components/common';
import type { MonsterId } from '../../core/types';
import { isV6Stage } from '../../content/v6';

const LOCK_TEXT: Record<string, string> = {
  stage04: 'ボルトマウンテンを解決すると行けるよ（第4〜7は好きな順に行ける）。', stage05: 'ボルトマウンテンを解決すると行けるよ（第4〜7は好きな順に行ける）。',
  stage06: 'ボルトマウンテンを解決すると行けるよ（第4〜7は好きな順に行ける）。', stage07: 'ボルトマウンテンを解決すると行けるよ（第4〜7は好きな順に行ける）。',
  stage08: '第4〜7の4つの地域をすべて解決すると行けるよ。', bonus: 'ボルトマウンテンを解決して、ミラ博士との初めての投資体験をすると行けるよ。',
};

/** Region panel text (design 05). Theme/mechanic come from data/world.json; this adds the description and who lives there. */
const REGION_INFO: Record<string, { desc: string; mons: MonsterId[] }> = {
  prologue: { desc: '人とミラモンがいっしょにくらす、はじまりの町。研究所・ミラマート・配送センターがある。', mons: ['tech', 'agri', 'ener', 'logi'] },
  stage01: { desc: '畑が広がる農業の地域。でも雨が少なく、100人の地域に48人分しか食料が届いていない……。', mons: ['aqua', 'seed', 'dro', 'friz', 'logi'] },
  stage02: { desc: '川と滝の谷にある村。水はあるのに、にごっていてそのまま飲めない。量と質の両方を考えよう。', mons: ['aqua', 'cure'] },
  stage03: { desc: '風が強い山のふもとの町。夕方から夜にかけて電気が足りず、町が暗くなってしまう。', mons: ['ener', 'gear', 'link'] },
  stage04: { desc: '港と浜の町。毎日 10ふくろ のごみが出て、海にも流れこんでいる。回収・分別・流れを止める方法を考えよう。', mons: ['coin', 'gear', 'logi', 'dro', 'tech'] },
  stage05: { desc: '工場と工房の町。注文は 10箱 なのに、届くのは6箱くらい。どの工程で止まっているのかな？', mons: ['gear', 'dro', 'logi', 'link', 'tech'] },
  stage06: { desc: '海にうかぶ島。1日 10件 の予約があるのに、診てもらえない人が出てしまう。お医者さんが決めた方法で届けよう。', mons: ['link', 'friz', 'ener', 'tech', 'cure', 'logi'] },
  stage07: { desc: '大雨のあとの町。避難が必要な家は 10世帯。安全な道・情報・避難所の備えを考えよう。', mons: ['dro', 'tech', 'link', 'logi', 'ener', 'coin'] },
  stage08: { desc: 'ミラワールドの真ん中の大きな町。食料・水・電力の3つがつながっている。これまでの学びを全部使おう。', mons: ['agri', 'friz', 'aqua', 'gear', 'ener', 'link', 'seed'] },
  bonus: { desc: '発展編（自由にあそべる）。練習用の 3,000ミラ を「いま使う・ためる・長く育てる」に分けて、ニュースの4日間を体験しよう。', mons: ['coin'] },
};

/** Which stages are actually playable in this build (others are clearly marked 開発中). */
export const IMPLEMENTED: Record<string, { map: string; intro: string } | 'town'> = {
  prologue: 'town',
  stage01: { map: 'greenland', intro: 's1_arrival' },
  stage02: { map: 'aquavalley', intro: 's2_arrival' },
  stage03: { map: 'voltmountain', intro: 's3_arrival' },
  // v6: stages 4–8 and Gold City are region screens (the field investigation is drawn in the region screen; no walking map yet)
  stage04: { map: '', intro: '' }, stage05: { map: '', intro: '' }, stage06: { map: '', intro: '' }, stage07: { map: '', intro: '' }, stage08: { map: '', intro: '' }, bonus: { map: '', intro: '' },
};

const POS: Record<string, [number, number, string]> = {
  prologue: [20, 62, '#2a5bd7'],
  stage01: [33, 40, '#3fa34d'],
  stage02: [48, 66, '#1fa7d8'],
  stage03: [60, 34, '#e9a300'],
  stage04: [70, 62, '#2f7fe0'],
  stage05: [86, 44, '#8a6fc9'],
  stage06: [90, 76, '#e46a8c'],
  stage07: [64, 84, '#e0733a'],
  stage08: [40, 13, '#1d2b53'],
  bonus: [12, 26, '#c99a1c'],
};

export function WorldMapScreen() {
  const g = useGame();
  const s = g.save;
  const [sel, setSel] = useState<string>(s.stages.stage01 !== 'cleared' ? 'stage01' : (['stage02', 'stage03', 'stage04', 'stage05', 'stage06', 'stage07', 'stage08'].find((x) => s.stages[x] === 'open') ?? 'stage02'));
  const st = worldJson.stages.find((x) => x.id === sel)!;
  const status = s.stages[sel] ?? 'locked';
  const impl = IMPLEMENTED[sel];
  const go = () => {
    sfx('open');
    if (impl === 'town') { runActions([{ type: 'goto', map: 'town', x: 1200, y: 1540 }]); return; }
    if (!impl) return;
    if (isV6Stage(sel)) { openScreen('quest6', { stage: sel }); return; }
    if (sel === 'bonus') { openScreen('gold6'); return; }
    openScreen('stageIntro', { stage: sel });
  };
  return (
    <div className="screen" style={{ background: 'radial-gradient(circle at 50% 50%, #8fe3ff 0%, #4cc3f0 45%, #2a6fd6 100%)' }} data-testid="worldmap">
      {hasOfficialArt('bg.worldmap') && <Art slot="bg.worldmap" fit="cover" style={{ position: 'absolute', left: 0, top: 40, width: '64%', height: 'calc(100% - 40px)' }} />}
      <svg viewBox="0 0 1280 900" preserveAspectRatio="xMidYMid meet" style={{ position: 'absolute', left: 0, top: 40, width: '64%', height: 'calc(100% - 40px)', display: hasOfficialArt('bg.worldmap') ? 'none' : undefined }}>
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
          <div key={w.id} className={`wm-node ${label === 'locked' ? 'locked' : stt === 'open' ? 'open' : ''}`} style={{ left: `${x}%`, top: `${y}%`, zIndex: isImpl ? 3 : 1 }} onClick={() => { setSel(w.id); sfx('click'); }} data-testid={`wm-${w.id}`}>
            <div className="wm-pin" style={{ background: color, outline: sel === w.id ? '6px solid #ffd23f' : 'none' }}>{stt === 'cleared' ? '★' : label === 'locked' ? <Icon name="lock" size={36} /> : w.id === 'prologue' ? <Icon name="home" size={36} /> : w.id === 'bonus' ? '¥' : w.id.slice(-1)}</div>
            <div className="wm-label">{w.name}{!isImpl && <span className="wip" style={{ marginLeft: 6 }}>開発中</span>}</div>
          </div>
        );
      })}
      <Panel style={{ position: 'absolute', right: 24, top: 90, bottom: 24, width: 380, display: 'flex', flexDirection: 'column' }}>
        <div className="row"><b style={{ fontSize: 26 }}>{st.name}</b>{status === 'cleared' && <span className="chip" style={{ background: '#c8f0b8' }}>解決ずみ</span>}{!impl && <span className="wip">開発中</span>}</div>
        <Art slot={`region.${sel}`} size={200} badge fit="cover" style={{ width: '100%', height: 150, borderRadius: 16, border: '4px solid #1d2b53', background: 'linear-gradient(180deg,#bfe8ff,#9be06a)', margin: '6px 0' }} iconScale={0.4} />
        <div style={{ fontSize: 17, fontWeight: 800 }}>テーマ：{st.theme}</div>
        <div style={{ fontSize: 15, fontWeight: 700 }}>しくみ：{st.mechanic}</div>
        {REGION_INFO[sel] && <div style={{ fontSize: 14.5, fontWeight: 700, marginTop: 4, lineHeight: 1.45 }} data-testid="wm-desc">{REGION_INFO[sel].desc}</div>}
        {REGION_INFO[sel] && (
          <div style={{ marginTop: 6 }}>
            <b style={{ fontSize: 14 }}>出会えるミラモン</b>
            <div className="row" style={{ gap: 4, flexWrap: 'wrap' }}>
              {REGION_INFO[sel].mons.map((m) => <div key={m} className="mini-mon" style={{ width: 54, height: 54 }} title={s.seen.includes(m) ? m : '？？？'}><MonImg id={m} silhouette={!s.seen.includes(m)} style={{ width: 46, height: 46, objectFit: 'contain' }} /></div>)}
            </div>
          </div>
        )}
        {!impl && <div className="panel" style={{ marginTop: 10, padding: 10, fontSize: 15 }}>このエリアはまだ作っているところです。完成をお楽しみに！</div>}
        {impl && status === 'locked' && sel !== 'prologue' && <div className="muted" style={{ marginTop: 10 }} data-testid="wm-lock">{LOCK_TEXT[sel] ?? '前のステージを解決すると行けるよ。'}</div>}
        <div style={{ marginTop: 'auto', paddingTop: 8, textAlign: 'right' }}>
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
    // v5.1 (2026-12-10): each region opens differently (no common "first battle on arrival"):
    // stage01 = a short vine obstruction event, stage02 = Sandrain comes later (after the water experiment),
    // stage03 = a call from the hospital (no battle). The internal region state is kept for save compatibility.
    if (['stage01', 'stage02', 'stage03'].includes(stageId) && arrive(stageId as RegionId)) {
      if (stageId === 'stage01') startDialogue('s1_vines');
      if (stageId === 'stage03') firstTrialDone('stage03', []);
    }
  };
  const theme: Record<string, string> = { stage01: 'linear-gradient(180deg,#bfe8ff,#9be06a)', stage02: 'linear-gradient(180deg,#bfe8ff,#4cc3f0)', stage03: 'linear-gradient(180deg,#ffe6b0,#9bc96a)' };
  return (
    <div className="screen center" style={{ background: theme[stageId] }} data-testid="stage-intro">
      <div className="burst" />
      <Panel className="pop" style={{ width: 860, textAlign: 'center' }}>
        <div className="ribbon" style={{ marginBottom: 12 }}>STAGE {stageId.slice(-2)}　{st.name}</div>
        <div className="row" style={{ alignItems: 'stretch', gap: 14, textAlign: 'left' }}>
          <Art slot={`region.${stageId}`} size={260} badge fit="cover" iconScale={0.4} style={{ width: 300, height: 180, borderRadius: 16, border: '4px solid #1d2b53', background: 'linear-gradient(180deg,#bfe8ff,#9be06a)' }} />
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: 28, fontWeight: 900 }}>{st.theme}</div>
            <div style={{ fontSize: 16, fontWeight: 700, marginTop: 4, lineHeight: 1.5 }}>{REGION_INFO[stageId]?.desc}</div>
            <div className="row" style={{ gap: 4, marginTop: 6 }}>{REGION_INFO[stageId]?.mons.map((m) => <MonImg key={m} id={m} silhouette={!g.save.seen.includes(m)} style={{ width: 44, height: 44, objectFit: 'contain' }} />)}</div>
          </div>
        </div>
        <div className="stage-flow">{['到着', '聞き込み', '現地調査', '課題解決ボード', '仲間さがし', '計画・実行', '世界の変化'].map((x, i) => <span key={x}>{i > 0 && <b>›</b>}{x}</span>)}</div>
        <div className="row" style={{ justifyContent: 'center' }}>
          <Btn onClick={() => openScreen('worldmap')}>もどる</Btn>
          <Btn variant="gold" size="big" onClick={go} testId="btn-stage-go">出発！</Btn>
        </div>
      </Panel>
      <span style={{ display: 'none' }}>{closeOverlay.name}</span>
    </div>
  );
}
