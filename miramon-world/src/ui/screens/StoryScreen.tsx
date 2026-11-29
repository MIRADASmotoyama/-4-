import { Btn, RubyText, useGame } from '../components/common';
import { startDialogue, substitute } from '../../core/engine';
import { store } from '../../core/store';
import { sfx } from '../../core/audio';

const LETTER = `{name}くんへ

キミにお願いがある。この世界には、まだ{発見|はっけん}されていないミラモンがたくさんいる。そして今、世界各地で人々がさまざまな{問題|もんだい}を{抱|かか}えている。

世界を{冒険|ぼうけん}し、そこで{暮|く}らす人々の話を聞いてほしい。何が必要なのかを考え、ミラモンたちの力をつなげるんだ。

キミなら、きっとこの世界の未来を変えられる。`;

export function HomeRoom() {
  return (
    <div className="room" data-testid="room-home">
      <div className="window" style={{ backgroundImage: 'url(assets/bg/title.jpg)', backgroundSize: 'cover', backgroundPosition: '60% 40%' }} />
      <div className="curtain" style={{ right: 'calc(12% + 26% - 2%)' }} />
      <div className="curtain" style={{ right: '8%' }} />
      <div className="shelf"><i style={{ top: '33%' }} /><i style={{ top: '66%' }} /></div>
      <div className="rug" />
    </div>
  );
}

export function LabRoom() {
  return (
    <div className="lab-room" data-testid="room-lab">
      <div className="dome" />
      <svg className="atom" viewBox="0 0 100 100"><g fill="none" stroke="#1d2b53" strokeWidth="5"><ellipse cx="50" cy="50" rx="44" ry="16" /><ellipse cx="50" cy="50" rx="44" ry="16" transform="rotate(60 50 50)" /><ellipse cx="50" cy="50" rx="44" ry="16" transform="rotate(120 50 50)" /></g><circle cx="50" cy="50" r="9" fill="#ffd23f" stroke="#1d2b53" strokeWidth="4" /></svg>
      <div className="monitor" style={{ left: '6%' }} />
      <div className="monitor" style={{ right: '6%' }} />
      <div className="tube" style={{ left: '28%' }} />
      <div className="tube" style={{ right: '28%' }} />
      <div className="desk" style={{ left: '35%' }} />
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
