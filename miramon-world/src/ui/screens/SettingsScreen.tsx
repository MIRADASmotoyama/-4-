import { Btn, Panel, useGame } from '../components/common';
import { store } from '../../core/store';
import { writeSettings } from '../../core/save';
import { applyVolume, sfx } from '../../core/audio';
import type { Settings } from '../../core/types';

export function SettingsPanel({ onClose }: { onClose: () => void }) {
  const g = useGame();
  const st = g.settings;
  const set = (patch: Partial<Settings>) => {
    store.setSettings(patch);
    writeSettings(store.get().settings);
    applyVolume();
  };
  return (
    <Panel title="せってい" icon="settings" className="pop" style={{ width: 680 }}>
      <div data-testid="settings" className="col" style={{ gap: 16, fontSize: 20, fontWeight: 800 }}>
        <label className="row">BGM の音量<input type="range" min={0} max={1} step={0.1} value={st.bgm} onChange={(e) => set({ bgm: Number(e.target.value) })} style={{ flex: 1, height: 36 }} data-testid="vol-bgm" /></label>
        <label className="row">効果音の音量<input type="range" min={0} max={1} step={0.1} value={st.se} onChange={(e) => { set({ se: Number(e.target.value) }); sfx('click'); }} style={{ flex: 1, height: 36 }} data-testid="vol-se" /></label>
        <div className="row">ミュート<div className="spacer" /><Btn size="small" variant={st.mute ? 'red' : undefined} onClick={() => set({ mute: !st.mute })} testId="toggle-mute">{st.mute ? 'オン（音なし）' : 'オフ'}</Btn></div>
        <div className="row">ふりがな（ルビ）<div className="spacer" /><Btn size="small" variant={st.ruby ? 'green' : undefined} onClick={() => set({ ruby: !st.ruby })} testId="toggle-ruby">{st.ruby ? '表示する' : '表示しない'}</Btn></div>
        <div className="row">動きをへらす（演出軽減）<div className="spacer" /><Btn size="small" variant={st.reduceMotion ? 'green' : undefined} onClick={() => set({ reduceMotion: !st.reduceMotion })} testId="toggle-motion">{st.reduceMotion ? 'オン' : 'オフ'}</Btn></div>
        <div className="row">文字の速さ<div className="spacer" />
          {(['slow', 'normal', 'fast'] as const).map((s) => <Btn key={s} size="small" variant={st.textSpeed === s ? 'gold' : undefined} onClick={() => set({ textSpeed: s })}>{s === 'slow' ? 'ゆっくり' : s === 'normal' ? 'ふつう' : 'はやい'}</Btn>)}
        </div>
        <div className="muted" style={{ fontSize: 15 }}>MIRAMON WORLD 体験版 Ver.1.0　／　このゲームはインターネットにデータを送りません。セーブはこの端末のブラウザ内だけに保存されます。</div>
        <div style={{ textAlign: 'center' }}><Btn variant="gold" onClick={onClose} testId="settings-close">とじる</Btn></div>
      </div>
    </Panel>
  );
}
