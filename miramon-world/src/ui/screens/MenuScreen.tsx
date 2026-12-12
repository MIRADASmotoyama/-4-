import { useState } from 'react';
import { Btn, HeroImg, Panel, useGame } from '../components/common';
import { closeOverlay, openRoom, openScreen, saveNow, toast } from '../../core/engine';
import { playerLevel, v4r } from '../../core/v4';
import { loadSave, deleteSave, newSave } from '../../core/save';
import { store } from '../../core/store';
import { SettingsPanel } from './SettingsScreen';
import { bus } from '../../core/bus';
import { stopBgm } from '../../core/audio';

export function MenuScreen() {
  const g = useGame();
  const [sub, setSub] = useState<'main' | 'settings' | 'reset'>('main');
  const s = g.save;
  const min = Math.floor(s.playTimeSec / 60);
  if (sub === 'settings') return <div className="overlay-dim"><SettingsPanel onClose={() => setSub('main')} /></div>;
  return (
    <div className="overlay-dim" data-testid="menu">
      {sub === 'main' ? (
        <Panel title="メニュー" icon="menu" className="pop" style={{ width: 820 }}>
          <div className="menu-prof">
            <div className="face"><HeroImg p={s.player} kind="front" /></div>
            <b>{s.player.name}</b>
            <span data-testid="menu-plv">ぼうけんレベル {playerLevel(v4r(s).xp)}</span><span>プレイ時間 {min}分</span><span>なかま {Object.keys(s.monsters).filter((k) => !s.monsters[k as keyof typeof s.monsters]?.borrowed).length}体</span><span>技術 {s.techs.length}個</span>
          </div>
          {/* 2026-12-07 menu: 冒険ノート / 仲間・進化 / ミラリンク / 図鑑 / 装備・アイテム / ショップ / 投資 / 学習記録 / 授業ワークシート / 設定 (no jobs) */}
          <div className="grid" style={{ gridTemplateColumns: '1fr 1fr 1fr' }}>
            <Btn icon="home" variant="gold" onClick={() => { if (s.flags['p.starter']) openRoom(); else toast('相棒と出会ったら、自分の部屋が使えるようになるよ'); }} testId="menu-room">部屋に帰る</Btn>
            <Btn icon="quest" onClick={() => openScreen('notebook')} testId="menu-notebook">冒険ノート</Btn>
            <Btn icon="monster" onClick={() => openScreen('lab', { tab: 'evo' })} testId="menu-companions">仲間・進化</Btn>
            <Btn icon="link" onClick={() => openScreen('lab', { tab: 'link' })} testId="menu-link">ミラリンク</Btn>
            <Btn icon="book" onClick={() => openScreen('zukan')} testId="menu-zukan">図鑑</Btn>
            <Btn icon="bag" onClick={() => openScreen('bag')} testId="menu-bag">装備・アイテム</Btn>
            <Btn icon="shop" onClick={() => openScreen('shop')} testId="menu-shop">ショップ</Btn>
            <Btn icon="chart" onClick={() => { if (v4r(s).invest.seeded) openScreen('invest'); else toast('グリーンランドを救うと、投資の練習ができるようになるよ'); }} testId="menu-invest">投資</Btn>
            <Btn icon="coin" onClick={() => { if (v4r(s).invest.seeded) openScreen('practice6'); else toast('グリーンランドを救うと、練習口座が使えるようになるよ'); }} testId="menu-practice6">練習口座</Btn>
            <Btn icon="poster" onClick={() => openScreen('learning')} testId="menu-learning">学習記録</Btn>
            <Btn icon="quest" onClick={() => openScreen('worksheet')} testId="menu-worksheet">授業ワークシート</Btn>
            <Btn icon="settings" onClick={() => setSub('settings')} testId="btn-open-settings">設定</Btn>
            <Btn icon="map" onClick={() => { if (s.flags['p.cleared']) openScreen('worldmap'); else toast('ワールドゲートはまだ開いていないよ'); }}>ワールドマップ</Btn>
            <Btn icon="save" variant="blue" onClick={() => saveNow(false)} testId="btn-save">セーブする</Btn>
            <Btn icon="book" onClick={() => {
              const r = loadSave();
              if (r.status === 'ok' || r.status === 'recovered') { store.replaceSave(r.save); closeOverlay(); bus.emit('gotoMap', { map: r.save.location.map, x: r.save.location.x, y: r.save.location.y }); toast('セーブした所から再開しました'); }
              else toast('読みこめるセーブデータがありません');
            }} testId="btn-load">ロードする</Btn>
            {s.stages.stage03 === 'cleared' && <Btn icon="star" variant="gold" onClick={() => openScreen('ending')} testId="btn-ending">冒険修了証</Btn>}
            <Btn icon="home" onClick={() => { saveNow(); stopBgm(); store.setUi({ screen: 'title', overlay: null, dialogue: null, busy: true }); }} testId="btn-to-title">タイトルへ</Btn>
          </div>
          <div className="row" style={{ marginTop: 16 }}>
            <Btn size="small" variant="red" onClick={() => setSub('reset')}>データを消す</Btn>
            <div className="spacer" />
            <Btn variant="gold" onClick={closeOverlay} testId="menu-close">ゲームにもどる</Btn>
          </div>
        </Panel>
      ) : (
        <Panel className="pop" style={{ width: 600, textAlign: 'center' }}>
          <div style={{ fontSize: 24, fontWeight: 900, marginBottom: 12 }}>本当にセーブデータを消しますか？</div>
          <div style={{ marginBottom: 18 }}>消したデータは元にもどせません。</div>
          <div className="row" style={{ justifyContent: 'center' }}>
            <Btn onClick={() => setSub('main')}>やめる</Btn>
            <Btn variant="red" onClick={() => { deleteSave(); store.replaceSave(newSave()); stopBgm(); store.setUi({ screen: 'title', overlay: null, dialogue: null }); }} testId="btn-reset-confirm">消す</Btn>
          </div>
        </Panel>
      )}
    </div>
  );
}
