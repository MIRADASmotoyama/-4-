import { Art, hasOfficialArt } from '../components/Art';
import { Btn, RubyText, useGame } from '../components/common';
import { startDialogue, substitute } from '../../core/engine';
import { store } from '../../core/store';
import { sfx } from '../../core/audio';

const LETTER = `{name}くんへ

キミにお願いがある。この世界には、まだ{発見|はっけん}されていないミラモンがたくさんいる。そして今、世界各地で人々がさまざまな{問題|もんだい}を{抱|かか}えている。

世界を{冒険|ぼうけん}し、そこで{暮|く}らす人々の話を聞いてほしい。何が必要なのかを考え、ミラモンたちの力をつなげるんだ。

キミなら、きっとこの世界の未来を変えられる。`;

export function HomeRoom() {
  // official illustration (ChatGPT, art slot bg.home) replaces the CSS room automatically when delivered
  if (hasOfficialArt('bg.home')) return <Art slot="bg.home" fit="cover" style={{ position: 'absolute', inset: 0 }} />;
  return (
    <div className="room2" data-testid="room-home">
      <div className="wall" />
      <div className="floor" />
      <div className="baseboard" />
      <div className="win" style={{ backgroundImage: 'url(assets/bg/title.jpg)' }}><i className="v" /><i className="h" /><div className="sun" /></div>
      <div className="curtain l" /><div className="curtain r" />
      <svg className="poster" viewBox="0 0 160 110"><rect x="3" y="3" width="154" height="104" rx="8" fill="#5ab8ff" stroke="#1d2b53" strokeWidth="5" /><path d="M20 70 Q40 30 70 50 Q90 20 120 40 Q140 60 130 85 Q90 95 60 88 Q30 92 20 70 Z" fill="#9be06a" stroke="#1d2b53" strokeWidth="3" /><circle cx="70" cy="55" r="5" fill="#e94b3c" /><circle cx="110" cy="50" r="5" fill="#ffd23f" /></svg>
      <div className="shelf2">
        <div className="books">{['#e94b3c', '#2f7fe0', '#ffd23f', '#3fa34d', '#8a6fc9', '#e0733a'].map((c, i) => <i key={i} style={{ background: c, height: 54 + (i % 3) * 8 }} />)}</div>
        <img src="assets/monsters/agri.webp" alt="" className="plush" />
      </div>
      <div className="desk2"><div className="lamp" /><div className="envelope"><span>M</span></div></div>
      <div className="bed"><div className="pillow" /><div className="blanket" /></div>
      <div className="rug2" />
      <div className="light" />
    </div>
  );
}

export function LabRoom() {
  if (hasOfficialArt('bg.lab')) return <Art slot="bg.lab" fit="cover" style={{ position: 'absolute', inset: 0 }} />;
  return (
    <div className="lab2" data-testid="room-lab">
      <div className="dome2" />
      <div className="rays" />
      <div className="backwall" />
      <div className="screen-big">
        <svg viewBox="0 0 320 170" width="100%" height="100%"><rect width="320" height="170" fill="#0f2a66" /><path d="M30 110 Q60 50 120 80 Q160 30 220 60 Q280 70 290 120 Q200 150 120 140 Q50 145 30 110 Z" fill="#2fb7ea" opacity="0.5" stroke="#7fe3ff" strokeWidth="3" />{[[80, 95], [150, 70], [220, 90], [260, 115]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r="7" fill="#ffd23f" />)}<path d="M20 20 H120 M20 34 H90" stroke="#7fe3ff" strokeWidth="5" /></svg>
      </div>
      <div className="screen-s l"><i /><i /><i /></div>
      <div className="screen-s r"><i /><i /><i /></div>
      {(['tech', 'aqua', 'ener', 'friz'] as const).map((id, i) => (
        <div key={id} className="capsule" style={{ left: `${8 + i * 23}%` }}><img src={`assets/monsters/${id}.webp`} alt="" /><div className="glass" /><div className="cap-top" /><div className="cap-base" /></div>
      ))}
      <div className="floor2" />
      <div className="console" />
    </div>
  );
}

export function StoryScreen() {
  const g = useGame();
  const kind = (g.ui.overlayParams.kind as string) ?? 'home';
  if (kind === 'letter') {
    return (
      <div className="screen" data-testid="letter">
        <HomeRoom />
        <div className="overlay-dim" style={{ background: 'rgba(13,26,58,0.35)' }}>
          <div className="letter">
            <div className="seal">M</div>
            <div className={g.settings.ruby ? '' : 'no-ruby'} style={{ whiteSpace: 'pre-wrap' }}><RubyText text={substitute(LETTER)} /></div>
            <div className="sign">— ミラ{'博士'}</div>
            <div style={{ textAlign: 'center', marginTop: 20 }}>
              <Btn variant="gold" testId="btn-letter-close" onClick={() => { sfx('ok'); store.setUi({ overlayParams: { kind: 'home' } }); startDialogue('home_after_letter'); }}>手紙をしまう</Btn>
            </div>
          </div>
        </div>
      </div>
    );
  }
  return <div className="screen" data-testid={`story-${kind}`}>{kind === 'lab' ? <LabRoom /> : <HomeRoom />}</div>;
}
