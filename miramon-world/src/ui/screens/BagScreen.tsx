import { useState } from 'react';
import { Btn, CloseBtn, MonImg, Panel, useGame } from '../components/common';
import { Icon } from '../components/Icon';
import { ITEMS, ITEM_MAP, FOOD_EXP } from '../../content/items';
import { CLUES, CLUE_MAP, KIND_LABEL } from '../../content/clues';
import { closeOverlay, gainExp, openScreen, toast } from '../../core/engine';
import { store } from '../../core/store';
import type { MonsterId } from '../../core/types';
import { MONSTER_MAP } from '../../content/monsters';
import { sfx } from '../../core/audio';
import { stage01Counts } from '../../core/engine';
import { STAGE01_BOARD_REQ } from '../../content/clues';

export function BagScreen() {
  const g = useGame();
  const s = g.save;
  const [sel, setSel] = useState<string | null>(null);
  const owned = ITEMS.filter((i) => (s.items[i.id] ?? 0) > 0);
  const item = sel ? ITEM_MAP[sel] : null;
  const feed = (mid: MonsterId) => {
    if (!item || !FOOD_EXP[item.id]) return;
    let ups: string[] = [];
    store.setSave((sv) => {
      sv.items[item.id] = (sv.items[item.id] ?? 0) - 1;
      if (sv.items[item.id] <= 0) delete sv.items[item.id];
      ups = gainExp(sv, FOOD_EXP[item.id], mid);
    });
    sfx('get');
    toast(`${MONSTER_MAP[mid].name}は よろこんでいる！ 経験値 +${FOOD_EXP[item.id]}`);
    ups.forEach(toast);
  };
  return (
    <div className="screen" style={{ background: 'linear-gradient(180deg,#ffe6b0,#e0a052)' }} data-testid="bag">
      <div className="sheet">
        <div className="sheet-head"><span className="panel-title"><Icon name="bag" size={30} />もちもの</span><div className="spacer" /></div>
        <CloseBtn onClick={closeOverlay} />
        <div className="sheet-body">
          <div className="scroll grid" style={{ flex: 1, gridTemplateColumns: 'repeat(4, 1fr)', alignContent: 'start' }}>
            {owned.length === 0 && <div className="panel">まだ何も持っていないよ。</div>}
            {owned.map((it) => (
              <div key={it.id} className={`card click ${sel === it.id ? 'sel' : ''}`} onClick={() => setSel(it.id)} style={{ textAlign: 'center' }}>
                <Icon name={it.icon} size={64} />
                <div style={{ fontWeight: 900 }}>{it.name}</div>
                <div className="chip">×{s.items[it.id]}</div>
              </div>
            ))}
          </div>
          <Panel style={{ width: 420 }}>
            {item ? (
              <div className="col">
                <div className="row"><Icon name={item.icon} size={70} /><div style={{ fontSize: 26, fontWeight: 900 }}>{item.name}</div></div>
                <div style={{ fontSize: 18, fontWeight: 700 }}>{item.desc}</div>
                {FOOD_EXP[item.id] && (
                  <>
                    <div style={{ fontWeight: 900 }}>だれにあげる？</div>
                    <div className="row" style={{ flexWrap: 'wrap' }}>
                      {(Object.keys(s.monsters) as MonsterId[]).filter((m) => !s.monsters[m]?.borrowed).map((m) => (
                        <div key={m} className="mini-mon" onClick={() => feed(m)} title={MONSTER_MAP[m].name}><MonImg id={m} form={s.monsters[m]?.form} /><span className="lv">Lv.{s.monsters[m]?.level}</span></div>
                      ))}
                    </div>
                  </>
                )}
                {item.category === 'decor' && <Btn onClick={() => openScreen('lab', { tab: 'decor' })}>研究所に飾る</Btn>}
              </div>
            ) : <div className="muted">アイテムをえらんでね。</div>}
          </Panel>
        </div>
      </div>
    </div>
  );
}

export function NotebookScreen() {
  const g = useGame();
  const s = g.save;
  const mapId = s.location.map;
  const stage = mapId === 'greenland' ? 'stage01' : s.flags['p.cleared'] ? 'stage01' : 'prologue';
  const [tab, setTab] = useState<string>(stage);
  const list = CLUES.filter((c) => c.stage === tab);
  const counts = stage01Counts();
  return (
    <div className="screen" style={{ background: 'linear-gradient(180deg,#fff3b0,#f3e2b6)' }} data-testid="notebook">
      <div className="sheet">
        <div className="sheet-head">
          <span className="panel-title"><Icon name="quest" size={30} />冒険ノート</span>
          <div className="tabs">
            <button className={`tab ${tab === 'prologue' ? 'on' : ''}`} onClick={() => setTab('prologue')}>ミラタウン</button>
            {s.stages.stage01 !== 'locked' && <button className={`tab ${tab === 'stage01' ? 'on' : ''}`} onClick={() => setTab('stage01')}>グリーンランド</button>}
            {s.stages.stage02 !== 'locked' && <button className={`tab ${tab === 'stage02' ? 'on' : ''}`} onClick={() => setTab('stage02')}>アクアバレー</button>}
            {s.stages.stage03 !== 'locked' && <button className={`tab ${tab === 'stage03' ? 'on' : ''}`} onClick={() => setTab('stage03')}>ボルトマウンテン</button>}
          </div>
          <div className="spacer" />
        </div>
        <CloseBtn onClick={closeOverlay} />
        {tab === 'stage01' && (
          <div className="panel" style={{ marginBottom: 12, padding: 12, fontSize: 18, fontWeight: 800 }}>
            聞き込み {counts.testimony}/6・調査 {counts.evidence}/7　{s.flags['s1.board'] ? '✓ 課題解決ボード完成' : counts.testimony >= STAGE01_BOARD_REQ.testimony && counts.evidence >= STAGE01_BOARD_REQ.evidence ? '→ プロジェクト本部で課題解決ボードを使おう！' : `（聞き込み${STAGE01_BOARD_REQ.testimony}・調査${STAGE01_BOARD_REQ.evidence}でボードが使えるよ）`}
            {s.flags['s1.board'] && mapId === 'greenland' && <Btn size="small" variant="gold" onClick={() => openScreen('board', { stage: 'stage01' })}>ボードを見る</Btn>}
          </div>
        )}
        <div className="scroll grid" style={{ flex: 1, gridTemplateColumns: 'repeat(3, 1fr)', alignContent: 'start' }}>
          {list.map((c) => {
            const got = s.clues.includes(c.id);
            return (
              <div key={c.id} className="card" style={{ opacity: got ? 1 : 0.5, background: got ? '#fff' : '#eee' }} data-testid={`clue-${c.id}`}>
                <div className="row"><Icon name={c.icon} size={36} /><b style={{ fontSize: 19 }}>{got ? c.title : '？？？'}</b><span className={`chip tag-${c.kind}`}>{KIND_LABEL[c.kind]}</span></div>
                {got ? <div style={{ fontSize: 16, fontWeight: 700, marginTop: 4 }}>{c.text}</div> : <div className="muted" style={{ fontSize: 15 }}>まだ見つけていない手がかり</div>}
                {got && <div className="muted" style={{ fontSize: 14 }}>出どころ：{c.source}</div>}
              </div>
            );
          })}
          {list.length === 0 && <div className="panel">このエリアの手がかりは、現地で集まるよ。</div>}
        </div>
      </div>
      <span style={{ display: 'none' }}>{Object.keys(CLUE_MAP).length}</span>
    </div>
  );
}
