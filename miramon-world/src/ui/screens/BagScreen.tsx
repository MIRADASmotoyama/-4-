import { STATUS_LABEL, rankFor } from '../../core/inquiry';
import { useState } from 'react';
import { Btn, CloseBtn, MonImg, Panel, useGame } from '../components/common';
import { Icon } from '../components/Icon';
import { ITEMS, ITEM_MAP, FOOD_EXP } from '../../content/items';
import { CLUES, CLUE_MAP, KIND_LABEL, NODE_LABEL } from '../../content/clues';
import { closeOverlay, gainExp, openScreen, toast } from '../../core/engine';
import { store } from '../../core/store';
import type { MonsterId } from '../../core/types';
import { MONSTER_MAP } from '../../content/monsters';
import { sfx } from '../../core/audio';
import { stage01Counts } from '../../core/engine';
import { STAGE01_BOARD_REQ } from '../../content/clues';
import { Art } from '../components/Art';
import { boardFor } from '../../content/boards';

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
            {owned.map((it) => (
              <div key={it.id} className={`card click ${sel === it.id ? 'sel' : ''}`} onClick={() => setSel(it.id)} style={{ textAlign: 'center' }} data-testid={`bag-${it.id}`}>
                <Art slot={`item.${it.id}`} size={72} iconScale={0.85} style={{ margin: '0 auto' }} />
                <div style={{ fontWeight: 900 }}>{it.name}</div>
                <div className="chip">×{s.items[it.id]}</div>
              </div>
            ))}
            {Array.from({ length: Math.max(0, 8 - owned.length) }, (_, i) => <div key={`e${i}`} className="bag-empty">＋</div>)}
          </div>
          <Panel style={{ width: 420 }}>
            {item ? (
              <div className="col">
                <div className="row"><Art slot={`item.${item.id}`} size={84} iconScale={0.85} /><div style={{ fontSize: 26, fontWeight: 900 }}>{item.name}</div></div>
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
            ) : (
              <div className="bag-guide"><div className="bubble">アイテムを<br />えらんでね。</div><Art slot="char.tech.guide" size={220} iconScale={0.6} /></div>
            )}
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
  const stage = mapId === 'aquavalley' ? 'stage02' : mapId === 'voltmountain' ? 'stage03' : mapId === 'greenland' ? 'stage01' : s.flags['p.cleared'] ? 'stage01' : 'prologue';
  const [tab, setTab] = useState<string>(stage);
  const list = CLUES.filter((c) => c.stage === tab);
  const counts = stage01Counts();
  // auto-sorted note: by kind (fact / data / guess / condition) or by topic (water, farm, ...)
  const [sortBy, setSortBy] = useState<'kind' | 'node'>('kind');
  const groupOf = (c: (typeof CLUES)[number]) => (sortBy === 'kind' ? KIND_LABEL[c.kind] : NODE_LABEL[c.node ?? ''] ?? 'そのほか');
  const groups: [string, typeof list][] = [];
  for (const c of list) { const k = groupOf(c); const gr = groups.find((x) => x[0] === k); if (gr) gr[1].push(c); else groups.push([k, [c]]); }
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
        {(s.inquiry.submissions.length > 0 || s.stages.stage03 === 'cleared') && (
          <div className="panel row" style={{ marginBottom: 8, padding: 8, fontSize: 16, fontWeight: 800, gap: 8 }} data-testid="nb-inquiry">
            <Icon name="hint" size={24} />じぶんの解決策 {s.inquiry.submissions.length}件・研究ポイント {s.inquiry.rp}（{rankFor(s.inquiry.rp)}）
            {s.inquiry.submissions.slice(-1).map((x) => <span key={x.id} className="chip">{x.method.slice(0, 16)}…：{STATUS_LABEL[x.status]}{x.teacherComment ? `・先生「${x.teacherComment.slice(0, 14)}」` : ''}</span>)}
            <div className="spacer" />
            <Btn size="small" onClick={() => openScreen('inquiry', { stage: 'stage03' })} testId="nb-inquiry-open">ひらく</Btn>
          </div>
        )}
        {tab === 'stage01' && (
          <div className="panel" style={{ marginBottom: 12, padding: 12, fontSize: 18, fontWeight: 800 }}>
            聞き込み {counts.testimony}/6・調査 {counts.evidence}/7　{s.flags['s1.board'] ? '✓ 課題解決ボード完成' : counts.testimony >= STAGE01_BOARD_REQ.testimony && counts.evidence >= STAGE01_BOARD_REQ.evidence ? '→ プロジェクト本部で課題解決ボードを使おう！' : `（聞き込み${STAGE01_BOARD_REQ.testimony}・調査${STAGE01_BOARD_REQ.evidence}でボードが使えるよ）`}
            {s.flags['s1.board'] && mapId === 'greenland' && <Btn size="small" variant="gold" onClick={() => openScreen('board', { stage: 'stage01' })}>ボードを見る</Btn>}
          </div>
        )}
        {list.length > 0 && (() => { const n = list.filter((c) => s.clues.includes(c.id)).length; return (
          <div className="nb-prog" data-testid="nb-progress"><Icon name="check" size={26} /><b>見つけた手がかり {n}/{list.length}</b><div className="bar">{list.map((c, i) => <span key={i} className={i < n ? 'on' : ''} />)}</div>
            {boardFor(tab) && s.boards[tab] && <Btn size="small" icon="chart" onClick={() => openScreen('board', { stage: tab })} testId="nb-board">ボードを見る</Btn>}
          </div>
        ); })()}
        {list.length > 0 && (
          <div className="row" style={{ gap: 6, marginBottom: 6 }}>
            <b style={{ fontSize: 15 }}>自動で整理：</b>
            <button type="button" className={`tab ${sortBy === 'kind' ? 'on' : ''}`} onClick={() => setSortBy('kind')} data-testid="nb-sort-kind">種類べつ（事実・データ・予想・条件）</button>
            <button type="button" className={`tab ${sortBy === 'node' ? 'on' : ''}`} onClick={() => setSortBy('node')} data-testid="nb-sort-node">話題べつ（水・畑・保管…）</button>
          </div>
        )}
        <div className="scroll grid" style={{ flex: 1, gridTemplateColumns: 'repeat(3, 1fr)', alignContent: 'start' }}>
          {groups.map(([k, cs]) => [<div key={`h-${k}`} className="nb-group" data-testid={`nb-group-${k}`}>{k}（{cs.filter((c) => s.clues.includes(c.id)).length}/{cs.length}）</div>, ...cs.map((c) => {
            const got = s.clues.includes(c.id);
            const art = boardFor(c.stage)?.infos.find((i) => i.clue === c.id)?.art;
            return (
              <div key={c.id} className={`card nb-card ${got ? '' : 'locked'}`} data-testid={`clue-${c.id}`}>
                <div className="row"><Icon name={got ? c.icon : 'lock'} size={32} /><b style={{ fontSize: 18 }}>{got ? c.title : '？？？'}</b><span className={`chip tag-${c.kind}`} style={{ marginLeft: 'auto' }}>{KIND_LABEL[c.kind]}</span></div>
                {got ? (
                  <div className="row" style={{ alignItems: 'flex-start', marginTop: 4 }}>
                    {art && <Art slot={art} size={64} iconScale={0.55} style={{ borderRadius: 10, border: '2px solid #1d2b53', background: '#eef6ff' }} />}
                    <div><div style={{ fontSize: 15, fontWeight: 700 }}>{c.text}</div><div className="muted" style={{ fontSize: 13 }}>出どころ：{c.source}</div></div>
                  </div>
                ) : <div className="muted" style={{ fontSize: 15, textAlign: 'center', padding: '10px 0' }}>まだ見つけていない手がかり{(s.items.scope ?? 0) > 0 && <div className="scope-hint" data-testid={`scope-${c.id}`}><Icon name="scope" size={18} />ミラスコープ：{c.source}を調べてみよう</div>}</div>}
              </div>
            );
          })])}
          {list.length === 0 && <div className="panel">このエリアの手がかりは、現地で集まるよ。</div>}
        </div>
      </div>
      <span style={{ display: 'none' }}>{Object.keys(CLUE_MAP).length}</span>
    </div>
  );
}
