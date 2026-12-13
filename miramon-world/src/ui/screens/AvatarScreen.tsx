import { useState } from 'react';
import { Btn, HeroImg, Panel, useGame } from '../components/common';
import { Icon } from '../components/Icon';
import { store } from '../../core/store';
import { openScreen, startDialogue } from '../../core/engine';
import type { Gender, HairColor, JacketColor } from '../../core/types';

const HAIRS: { id: HairColor; label: string; color: string }[] = [
  { id: 'brown', label: 'ちゃいろ', color: '#7a4a24' },
  { id: 'black', label: 'くろ', color: '#2a2a3a' },
  { id: 'chestnut', label: 'くりいろ', color: '#9a3e22' },
  { id: 'blond', label: 'きんいろ', color: '#e8c050' },
];
const JACKETS: { id: JacketColor; label: string; color: string }[] = [
  { id: 'red', label: 'あか', color: '#e94b3c' },
  { id: 'blue', label: 'あお', color: '#2f6fe0' },
  { id: 'yellow', label: 'きいろ', color: '#ffc928' },
  { id: 'green', label: 'みどり', color: '#3fa34d' },
];

/** Nickname only — no personal data is collected. */
export function sanitizeName(raw: string) {
  return raw.replace(/[<>"'`\\]/g, '').replace(/\s+/g, ' ').trim().slice(0, 8);
}

export function AvatarScreen() {
  const g = useGame();
  const p = g.save.player;
  const [name, setName] = useState(p.name === 'ミラ' ? '' : p.name);
  const set = (patch: Partial<typeof p>) => store.setSave((s) => { s.player = { ...s.player, ...patch }; });
  const ok = sanitizeName(name).length > 0;
  const decide = () => {
    set({ name: sanitizeName(name) || 'ミラ' });
    store.setSave((s) => { s.location = { map: 'town', x: 560, y: 860 }; });
    openScreen('explore');
    openScreen('story', { kind: 'home' });
    startDialogue('home_morning');
  };
  return (
    <div className="screen avatar-screen" data-testid="avatar">
      <div className="screen-bg" style={{ backgroundImage: 'url(assets/bg/title.jpg)', filter: 'blur(2px) brightness(1.05)', transform: 'scale(1.05)' }} />
      <HeroImg p={p} className="avatar-hero" />
      <div className="avatar-panel">
        <div style={{ textAlign: 'center', marginBottom: -18, position: 'relative', zIndex: 2 }}><span className="ribbon">主人公をつくろう！</span></div>
        <Panel>
          <div className="muted" style={{ textAlign: 'center', marginTop: 12, fontSize: 16 }}>すがたを えらんで、キミだけの ぼうけんしゃを つくろう！（あとから研究所で変えられるよ）</div>
          <div className="label"><Icon name="star" size={26} />ニックネーム <span className="muted" style={{ fontSize: 15 }}>（本名は入れないでね・8文字まで）</span></div>
          <input className="name-input" value={name} maxLength={8} placeholder="なまえを入れてね" onChange={(e) => setName(e.target.value)} data-testid="name-input" />
          <div className="label"><Icon name="home" size={26} />タイプ</div>
          <div className="opt-row">
            {(['boy', 'girl'] as Gender[]).map((gd) => (
              <button key={gd} className={`opt ${p.gender === gd ? 'on' : ''}`} onClick={() => set({ gender: gd })} data-testid={`gender-${gd}`} style={{ padding: 4 }}>
                <img src={`assets/chars/${gd}_front.webp`} alt="" style={{ height: 58 }} />
                <span style={{ padding: '0 10px' }}>{gd === 'boy' ? 'タイプA' : 'タイプB'}</span>
              </button>
            ))}
          </div>
          <div className="label"><Icon name="spark" size={26} />かみのいろ</div>
          <div className="opt-row">
            {HAIRS.map((h) => (
              <button key={h.id} className={`opt ${p.hair === h.id ? 'on' : ''}`} onClick={() => set({ hair: h.id })} data-testid={`hair-${h.id}`}>
                <span className="swatch" style={{ background: h.color }} /><span style={{ marginLeft: 8 }}>{h.label}</span>
              </button>
            ))}
          </div>
          <div className="label"><Icon name="bag" size={26} />ジャケットのいろ</div>
          <div className="opt-row">
            {JACKETS.map((j) => (
              <button key={j.id} className={`opt ${p.jacket === j.id ? 'on' : ''}`} onClick={() => set({ jacket: j.id })} data-testid={`jacket-${j.id}`}>
                <span className="swatch" style={{ background: j.color }} /><span style={{ marginLeft: 8 }}>{j.label}</span>
              </button>
            ))}
          </div>
          <div className="row" style={{ marginTop: 22 }}>
            <Btn icon="back" onClick={() => openScreen('title')}>もどる</Btn>
            <div className="spacer" />
            <Btn variant="gold" size="big" onClick={decide} disabled={!ok} testId="btn-avatar-ok">このすがたで はじめる <Icon name="next" /></Btn>
          </div>
        </Panel>
      </div>
    </div>
  );
}
