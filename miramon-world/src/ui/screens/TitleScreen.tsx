import { useState } from 'react';
import { Btn, Logo, MonImg, useGame } from '../components/common';
import { hasSave, loadSave, deleteSave, newSave } from '../../core/save';
import { store } from '../../core/store';
import { openScreen, toast } from '../../core/engine';
import { playBgm, unlockAudio, sfx } from '../../core/audio';
import { SettingsPanel } from './SettingsScreen';

export function TitleScreen() {
  const g = useGame();
  const [confirmNew, setConfirmNew] = useState(false);
  const [settings, setSettings] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const saved = hasSave();

  const start = () => {
    unlockAudio();
    if (saved) { setConfirmNew(true); return; }
    beginNew();
  };
  const beginNew = () => {
    deleteSave();
    store.replaceSave(newSave());
    store.setUi({ dialogue: null, dialogueQueue: [] });
    openScreen('avatar');
  };
  const cont = () => {
    unlockAudio();
    const r = loadSave();
    if (r.status === 'ok' || r.status === 'recovered') {
      store.replaceSave(r.save);
      if (r.status === 'recovered') toast('セーブデータの一部がこわれていたため、ひとつ前のデータから再開しました');
      if (!r.save.flags['p.letter']) { openScreen('avatar'); return; }
      openScreen('explore');
      sfx('ok');
    } else if (r.status === 'corrupt') {
      setMsg('セーブデータを読みこめませんでした。「はじめる」から新しく始めてください。');
    } else {
      setMsg('セーブデータがありません。「はじめる」から始めよう！');
    }
  };

  return (
    <div className="screen title-screen" onPointerDown={() => { unlockAudio(); playBgm('title'); }} data-testid="title">
      <div className="screen-bg title-bg" style={{ backgroundImage: 'url(assets/bg/title.jpg)' }} />
      <div className="title-sun" />
      <div className="title-brand">MIRADAS</div>
      <div className="title-chars">
        <MonImg id="tech" className="t-tech" />
        <MonImg id="ener" className="t-ener" />
        <img src="assets/chars/hero_boy.webp" className="t-hero" alt="" />
        <MonImg id="agri" className="t-agri" />
        <MonImg id="logi" className="t-logi" />
      </div>
      <div className="title-right">
        <div className="title-logo"><Logo scale={0.95} /></div>
        <div className="title-copy">キミの発見が、世界を変える。</div>
        <div className="title-buttons">
          <Btn variant="gold" size="big" icon="play" onClick={start} testId="btn-start">はじめる</Btn>
          <Btn icon="book" onClick={cont} disabled={!saved} testId="btn-continue">つづきから</Btn>
          <Btn icon="settings" onClick={() => setSettings(true)} testId="btn-settings">せってい</Btn>
        </div>
        {msg && <div className="panel" style={{ marginTop: 16, fontSize: 18, padding: 14 }}>{msg}</div>}
      </div>
      <div className="title-foot">MIRAMON WORLD 体験版 Ver.1.0　© MIRADAS — 教育用オリジナルゲーム　画像：AI生成素材（ChatGPT・Canva）・プロシージャル描画</div>
      {confirmNew && (
        <div className="overlay-dim">
          <div className="panel pop" style={{ width: 620, textAlign: 'center' }} data-testid="confirm-new">
            <div style={{ fontSize: 26, fontWeight: 900, marginBottom: 12 }}>セーブデータがあります</div>
            <div style={{ fontSize: 19, marginBottom: 22 }}>新しく始めると、今までの記録は消えてしまいます。<br />本当に最初から始めますか？</div>
            <div className="row" style={{ justifyContent: 'center' }}>
              <Btn onClick={() => setConfirmNew(false)}>やめる</Btn>
              <Btn variant="red" onClick={beginNew} testId="btn-confirm-new">最初から始める</Btn>
            </div>
          </div>
        </div>
      )}
      {settings && (
        <div className="overlay-dim">
          <SettingsPanel onClose={() => setSettings(false)} />
        </div>
      )}
      {g.settings.mute && <div className="chip" style={{ position: 'absolute', left: 20, bottom: 20 }}>音：オフ</div>}
    </div>
  );
}
