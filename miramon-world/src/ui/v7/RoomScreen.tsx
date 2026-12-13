// v7 (2026-12-13): the hero's room — the base for life, training, learning and adventure. It is the inside of the
// existing house (town door), an overlay over the map: leaving returns to the same place, nothing in the adventure
// is reset. The background keeps its aspect ratio (contain); hotspots are % of the shown picture. Every hotspot also
// has a labelled button in the top bar (keyboard / screen reader / small screens).
import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { Btn, MonImg, Panel, useGame } from '../components/common';
import { Art } from '../components/Art';
import { Icon } from '../components/Icon';
import { leaveRoom, openFromRoom, openScreen, saveNow, toast } from '../../core/engine';
import { store } from '../../core/store';
import { v4r, achievements, achievementLabel } from '../../core/v4';
import { bondOf, carpetOf, canTrain, rankOf } from '../../core/v7/bond';
import { evolutionChecks } from '../../core/rules/progression';
import { EXP_TABLE, MONSTER_MAP } from '../../content/monsters';
import { TALK7 } from '../../content/v7/talk7';
import { TECH_MAP } from '../../content/techs';
import type { MonsterId, SaveData } from '../../core/types';

const BG_W = 1672, BG_H = 941;
type Spot = 'desk' | 'shelf' | 'back' | 'board' | 'chest' | 'device' | 'map' | 'bed' | 'cushion' | 'carpet';
/** pack 01_ROOM_AND_GAME_INTEGRATION.md (checked against hero_room.webp) */
const SPOTS: { id: Spot; x: number; y: number; w: number; h: number; label: string; icon: string }[] = [
  { id: 'desk', x: 5, y: 43, w: 20, h: 24, label: '机：学ぶ・クイズ・投資', icon: 'book' },
  { id: 'shelf', x: 28, y: 19, w: 8, h: 35, label: '本棚：図鑑', icon: 'book' },
  { id: 'back', x: 38, y: 16, w: 23, h: 18, label: '棚：記念品', icon: 'star' },
  { id: 'board', x: 42, y: 35, w: 16, h: 12, label: '掲示板：冒険ノート', icon: 'quest' },
  { id: 'chest', x: 40, y: 51, w: 12, h: 10, label: '宝箱：持ち物・装備', icon: 'bag' },
  { id: 'device', x: 61, y: 37, w: 11, h: 23, label: '装置：ミラリンク研究', icon: 'link' },
  { id: 'map', x: 65, y: 18, w: 15, h: 17, label: '地図：冒険へ出発', icon: 'map' },
  { id: 'bed', x: 82, y: 40, w: 17, h: 28, label: 'ベッド：休む・セーブ', icon: 'save' },
  { id: 'cushion', x: 86, y: 69, w: 13, h: 12, label: 'クッション：仲間と話す', icon: 'monster' },
  { id: 'carpet', x: 27, y: 65, w: 56, h: 26, label: 'カーペット：ミラモンと遊ぶ', icon: 'heart' },
];
const SHORT: Record<Spot, string> = { desk: '学ぶ', shelf: '図鑑', back: '記念品', board: 'ノート', chest: '持ち物', device: 'ミラリンク', map: '出発', bed: 'セーブ', cushion: '話す', carpet: '遊ぶ' };
/** carpet places (% of the picture): three monsters side by side on the rug */
const CARPET_POS = [{ x: 40, y: 78 }, { x: 55, y: 80 }, { x: 70, y: 78 }];

/** fit a w:h box inside the parent (contain) */
function useContain(ref: React.RefObject<HTMLDivElement | null>) {
  const [box, setBox] = useState({ w: 1280, h: 720, x: 0, y: 0 });
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const fit = () => {
      const W = el.clientWidth, H = el.clientHeight;
      const s = Math.min(W / BG_W, H / BG_H);
      const w = Math.round(BG_W * s), h = Math.round(BG_H * s);
      setBox({ w, h, x: Math.round((W - w) / 2), y: Math.round((H - h) / 2) });
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(el);
    return () => ro.disconnect();
  }, [ref]);
  return box;
}

export function RoomScreen() {
  const g = useGame();
  const s = g.save;
  const area = useRef<HTMLDivElement>(null);
  const box = useContain(area);
  const [panel, setPanel] = useState<Spot | null>(null);
  const [mon, setMon] = useState<MonsterId | null>(null);
  const [guide, setGuide] = useState(!s.bond?.roomGuide);
  const carpet = carpetOf(s);
  useEffect(() => { store.setUi({ roomReturn: true }); }, []);

  const open = (id: Spot) => {
    setMon(null);
    switch (id) {
      case 'shelf': return openFromRoom('zukan', { tab: 'mon' });
      case 'board': return openFromRoom('notebook');
      case 'chest': return openFromRoom('bag');
      case 'device': return openFromRoom('lab', { tab: 'link' });
      case 'bed': { saveNow(false); return setPanel('bed'); }
      default: return setPanel(id);
    }
  };
  const doneGuide = () => { store.setSave((sv) => { if (!sv.bond) sv.bond = { bond: {}, cases: {}, quiz: {}, ledger: [], carpet: [] }; sv.bond.roomGuide = true; }); setGuide(false); };

  return (
    <div className="rm-screen" data-testid="room">
      <div className="rm-bar">
        <b className="rm-title"><Icon name="home" size={26} />キミの部屋</b>
        <div className="rm-quick" role="toolbar" aria-label="部屋でできること">
          {SPOTS.map((sp) => <button key={sp.id} type="button" className="rm-qbtn" data-testid={`room-btn-${sp.id}`} onClick={() => open(sp.id)}><Icon name={sp.icon} size={22} />{SHORT[sp.id]}</button>)}
          <button type="button" className="rm-qbtn" data-testid="room-guide-again" onClick={() => setGuide(true)}><Icon name="quest" size={22} />案内</button>
        </div>
      </div>
      <div className="rm-area" ref={area}>
        <div className="rm-frame" style={{ width: box.w, height: box.h, left: box.x, top: box.y }} data-testid="room-frame">
          <Art slot="v7.room.bg" fit="contain" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }} />
          {SPOTS.map((sp) => (
            <button key={sp.id} type="button" className={`rm-spot rm-${sp.id}`} data-testid={`room-spot-${sp.id}`} aria-label={sp.label}
              style={{ left: `${sp.x}%`, top: `${sp.y}%`, width: `${sp.w}%`, height: `${sp.h}%` }} onClick={() => open(sp.id)}>
              <span className="rm-tag">{sp.label.split('：')[0]}</span>
            </button>
          ))}
          {carpet.map((id, i) => (
            <button key={id} type="button" className="rm-mon" data-testid={`room-mon-${id}`} aria-label={`${MONSTER_MAP[id].name}と話す`}
              style={{ left: `${CARPET_POS[i].x}%`, top: `${CARPET_POS[i].y}%`, animationDelay: `${i * 0.4}s` }} onClick={() => { setPanel(null); setMon(id); }}>
              <MonImg id={id} form={s.monsters[id]?.form ?? 1} />
            </button>
          ))}
        </div>
      </div>
      {mon && <MonCard id={mon} onClose={() => setMon(null)} />}
      {panel && !mon && <SpotPanel id={panel} save={s} onClose={() => setPanel(null)} onMon={(id) => { setPanel(null); setMon(id); }} />}
      {guide && <RoomGuide save={s} onDone={doneGuide} />}
    </div>
  );
}

function Sheet({ title, icon, children, onClose, testId }: { title: string; icon: string; children: ReactNode; onClose: () => void; testId: string }) {
  return (
    <div className="rm-sheet-wrap" onClick={onClose}>
      <div onClick={(e) => e.stopPropagation()}>
        <Panel title={title} icon={icon} className="pop rm-sheet">
          <div data-testid={testId}>{children}</div>
          <div className="row" style={{ marginTop: 14 }}><div className="spacer" /><Btn onClick={onClose} testId="room-sheet-close">部屋にもどる</Btn></div>
        </Panel>
      </div>
    </div>
  );
}

function Bar({ value, max, color, testId }: { value: number; max: number; color: string; testId?: string }) {
  return <div className="rm-gauge" data-testid={testId}><i style={{ width: `${Math.max(0, Math.min(100, (value / Math.max(1, max)) * 100))}%`, background: color }} /></div>;
}

/** tap a monster on the carpet: talk, play, profile, evolution conditions */
function MonCard({ id, onClose }: { id: MonsterId; onClose: () => void }) {
  const g = useGame();
  const s = g.save;
  const m = s.monsters[id]!;
  const def = MONSTER_MAP[id];
  const bond = bondOf(s, id);
  const rank = rankOf(bond);
  const talk = TALK7[id];
  const ri = Math.min(4, Math.floor(bond / 20));
  const [line, setLine] = useState(talk.ranks[ri]);
  const next = EXP_TABLE[m.level + 1];
  const prev = EXP_TABLE[m.level] ?? 0;
  const evo = evolutionChecks(s, id);
  const pool = [...talk.ranks.slice(0, ri + 1), talk.tech, talk.play];
  return (
    <Sheet title={def.name} icon="monster" onClose={onClose} testId="room-moncard">
      <div className="row" style={{ alignItems: 'flex-start', gap: 18 }}>
        <div className="rm-card-img"><MonImg id={id} form={m.form} /></div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div className="rm-say" data-testid="room-talk">「{line}」</div>
          <div className="rm-stat"><b>レベル {m.level}</b><span>{next ? `つぎまで ${next - m.exp}` : 'さいこうレベル'}</span></div>
          <Bar value={m.exp - prev} max={(next ?? m.exp) - prev || 1} color="#2f7fe0" testId="room-exp" />
          <div className="rm-stat"><b data-testid="room-bond">親密度 {bond}</b><span data-testid="room-rank">{rank.name}</span></div>
          <Bar value={bond} max={100} color="#e46a8c" />
          <div className="rm-evo" data-testid="room-evo">
            {evo.next ? <><b>第{evo.next}形態への進化条件</b>{evo.checks.map((c, i) => <span key={i} className={c.ok ? 'ok' : ''}>{c.ok ? '✓ ' : '・'}{c.label}</span>)}</> : <b>{m.form >= 3 ? 'さいごの姿まで進化したよ！' : 'この先の進化は、まだ見つかっていない。'}</b>}
          </div>
        </div>
      </div>
      <div className="row" style={{ marginTop: 12, flexWrap: 'wrap' }}>
        <Btn icon="cushion" onClick={() => setLine(pool[(pool.indexOf(line) + 1) % pool.length])} testId="room-talk-next">話す</Btn>
        <Btn icon="heart" variant="gold" onClick={() => openFromRoom('train', { mon: id })} testId="room-play">いっしょに遊ぶ</Btn>
        <Btn icon="book" onClick={() => openFromRoom('train', { mon: id, view: 'quiz' })} testId="room-quiz">専門クイズ</Btn>
        <Btn icon="monster" onClick={() => openFromRoom('lab', { tab: 'evo', mon: id })} testId="room-evo-open">進化を見る</Btn>
      </div>
    </Sheet>
  );
}

function SpotPanel({ id, save: s, onClose, onMon }: { id: Spot; save: SaveData; onClose: () => void; onMon: (id: MonsterId) => void }) {
  const own = (Object.keys(s.monsters) as MonsterId[]).filter((x) => canTrain(s, x));
  const seeded = v4r(s).invest.seeded;
  const carpet = carpetOf(s);
  if (id === 'desk') return (
    <Sheet title="机：学ぶ" icon="book" onClose={onClose} testId="room-desk">
      <div className="muted" style={{ marginBottom: 8 }}>仲間をえらんで、専門クイズや専門ゲームにちょうせんしよう。</div>
      <div className="rm-mons">{own.map((x) => <button type="button" key={x} className="rm-pick" data-testid={`room-desk-${x}`} onClick={() => openFromRoom('train', { mon: x, view: 'quiz' })}><MonImg id={x} form={s.monsters[x]?.form} /><span>{MONSTER_MAP[x].name}</span></button>)}</div>
      <div className="row" style={{ marginTop: 12, flexWrap: 'wrap' }}>
        <Btn icon="poster" onClick={() => openFromRoom('learning')} testId="room-learning">学習記録</Btn>
        <Btn icon="chart" onClick={() => (seeded ? openFromRoom('invest') : toast('グリーンランドを救うと、投資の練習ができるようになるよ'))} testId="room-invest">投資</Btn>
        <Btn icon="coin" onClick={() => (seeded ? openFromRoom('practice6') : toast('グリーンランドを救うと、練習口座が使えるようになるよ'))} testId="room-practice">練習口座</Btn>
        <Btn icon="book" onClick={() => openFromRoom('zukan', { tab: 'tech' })} testId="room-techzukan">技術図鑑</Btn>
        <Btn icon="book" onClick={() => openFromRoom('zukan', { tab: 'company' })} testId="room-companyzukan">企業図鑑</Btn>
      </div>
    </Sheet>
  );
  if (id === 'back') {
    const cleared = Object.entries(s.stages).filter(([k, v]) => v === 'cleared' && k !== 'prologue').map(([k]) => k);
    const ach = own.flatMap((x) => achievements(s, x)).slice(0, 12);
    return (
      <Sheet title="棚：記念品" icon="star" onClose={onClose} testId="room-keepsakes">
        <div className="rm-keep"><b>救った地域 {cleared.length}</b>{cleared.length ? cleared.map((k) => <span key={k} className="chip">{STAGE_NAME[k] ?? k}</span>) : <span className="muted">まだないよ。冒険で地域を救うと、ここにかざられるよ。</span>}</div>
        <div className="rm-keep"><b>発見した技術 {s.techs.length}</b>{s.techs.slice(0, 16).map((t) => <span key={t} className="chip">{TECH_MAP[t]?.name ?? t}</span>)}</div>
        <div className="rm-keep"><b>達成バッジ {ach.length}</b>{ach.map((a) => <span key={a} className="chip">{achievementLabel(a)}</span>)}</div>
      </Sheet>
    );
  }
  if (id === 'map') return (
    <Sheet title="地図：冒険へ出発" icon="map" onClose={onClose} testId="room-depart">
      <div style={{ marginBottom: 10 }}>部屋に来る前の場所から、冒険の続きができるよ。進み具合はそのままだよ。</div>
      <div className="row" style={{ flexWrap: 'wrap' }}>
        <Btn icon="map" variant="gold" onClick={leaveRoom} testId="room-leave">冒険にもどる</Btn>
        {s.flags['p.cleared'] && <Btn icon="map" onClick={() => { store.setUi({ roomReturn: false }); openScreen('worldmap'); }} testId="room-worldmap">ワールドマップ</Btn>}
      </div>
    </Sheet>
  );
  if (id === 'bed') return (
    <Sheet title="ベッド：ひと休み" icon="save" onClose={onClose} testId="room-bed">
      <div>ふかふかのベッドで少し休んだ。冒険の記録をセーブしたよ。</div>
      <div className="muted" style={{ marginTop: 6 }}>休むのはいつでも大丈夫。ミラモンとの親密度は、休んでも下がらないよ。</div>
    </Sheet>
  );
  if (id === 'cushion') {
    const toggle = (x: MonsterId) => store.setSave((sv) => {
      if (!sv.bond) sv.bond = { bond: {}, cases: {}, quiz: {}, ledger: [], carpet: [] };
      const cur = carpetOf(sv);
      sv.bond.carpet = cur.includes(x) ? cur.filter((y) => y !== x) : [...cur, x].slice(-3);
      if (!sv.bond.carpet.length) sv.bond.carpet = [x];
    });
    return (
      <Sheet title="クッション：仲間と話す" icon="monster" onClose={onClose} testId="room-cushion">
        <div className="muted" style={{ marginBottom: 8 }}>話したい仲間をタップ。カーペットにいる仲間（3体まで）もえらべるよ。</div>
        <div className="rm-mons">{own.map((x) => (
          <div key={x} className="rm-pickbox">
            <button type="button" className="rm-pick" data-testid={`room-talkto-${x}`} onClick={() => onMon(x)}><MonImg id={x} form={s.monsters[x]?.form} /><span>{MONSTER_MAP[x].name}</span><small>親密度 {bondOf(s, x)}</small></button>
            <button type="button" className={`rm-carpet-t ${carpet.includes(x) ? 'on' : ''}`} data-testid={`room-carpet-${x}`} onClick={() => toggle(x)}>{carpet.includes(x) ? 'カーペットにいる' : 'カーペットへ'}</button>
          </div>
        ))}</div>
        <div className="row" style={{ marginTop: 10 }}><Btn icon="monster" onClick={() => openFromRoom('lab', { tab: 'party' })} testId="room-partner">相棒・パーティを変える</Btn></div>
      </Sheet>
    );
  }
  // carpet: choose who to play with
  return (
    <Sheet title="カーペット：ミラモンと遊ぶ" icon="heart" onClose={onClose} testId="room-carpet">
      <div className="muted" style={{ marginBottom: 8 }}>いっしょに遊ぶ仲間をえらぼう。どのゲームも、まちがえても何も減らないよ。</div>
      <div className="rm-mons">{own.map((x) => <button type="button" key={x} className="rm-pick" data-testid={`room-playwith-${x}`} onClick={() => openFromRoom('train', { mon: x })}><MonImg id={x} form={s.monsters[x]?.form} /><span>{MONSTER_MAP[x].name}</span><small>{rankOf(bondOf(s, x)).name}</small></button>)}</div>
    </Sheet>
  );
}

const STAGE_NAME: Record<string, string> = { stage01: 'グリーンランド', stage02: 'アクアバレー', stage03: 'ボルトマウンテン', stage04: 'トレードポート', stage05: 'テックシティ', stage06: 'ライフアイランド', stage07: 'リカバリータウン', stage08: 'ミラセントラル' };

/** first visit: Dr. Mira explains the room in two lines, the partner invites a first short game (can be shown again) */
function RoomGuide({ save: s, onDone }: { save: SaveData; onDone: () => void }) {
  const partner = (s.partner && canTrain(s, s.partner) ? s.partner : carpetOf(s)[0]) as MonsterId | undefined;
  const [step, setStep] = useState(0);
  return (
    <div className="rm-guide" data-testid="room-guide">
      <Panel className="pop" style={{ width: 720 }}>
        <div className="row" style={{ alignItems: 'flex-start', gap: 14 }}>
          {step === 0 ? <Art slot="face.npc.dr_mira" size={110} /> : partner && <div className="rm-card-img" style={{ width: 110, height: 110 }}><MonImg id={partner} form={s.monsters[partner]?.form} /></div>}
          <div style={{ flex: 1, fontSize: 20, fontWeight: 800, lineHeight: 1.6 }}>
            {step === 0
              ? <><b>ミラ博士</b><br />ここはキミの部屋じゃ。冒険で出会ったミラモンと一緒に遊んだり、技術を調べたりできるぞ。家具をタップすると、図鑑や冒険ノートも開けるぞ。まずは相棒に話しかけてみよう！</>
              : <><b>{partner ? MONSTER_MAP[partner].name : '相棒'}</b><br />ボクの得意なこと、一緒に試してみない？ まちがえても大丈夫。遊ぶと親密度と経験値が上がるよ！</>}
          </div>
        </div>
        <div className="row" style={{ marginTop: 14 }}>
          <div className="spacer" />
          {step === 0 ? <Btn variant="gold" onClick={() => setStep(1)} testId="room-guide-next">つぎへ</Btn> : <>
            <Btn onClick={onDone} testId="room-guide-close">あとで</Btn>
            {partner && <Btn variant="gold" icon="heart" onClick={() => { onDone(); openFromRoom('train', { mon: partner, first: true }); }} testId="room-guide-play">いっしょに遊ぶ</Btn>}
          </>}
        </div>
      </Panel>
    </div>
  );
}
