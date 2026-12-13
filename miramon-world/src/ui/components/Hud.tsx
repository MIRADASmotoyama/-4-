import { useRef, useState } from 'react';
import { playerLevel, v4r } from '../../core/v4';
import { useGame, Coin, HeroImg, MonImg } from './common';
import { Icon } from './Icon';
import { getMap } from '../../content/maps';
import { currentQuest } from '../../content/quests';
import { bus } from '../../core/bus';
import { openScreen } from '../../core/engine';
import { MONSTER_MAP } from '../../content/monsters';
import type { MonsterId } from '../../core/types';
import { sfx } from '../../core/audio';

export function Hud() {
  const g = useGame();
  const s = g.save;
  const map = getMap(s.location.map);
  const q = currentQuest(s);
  const [questOpen, setQuestOpen] = useState(true);
  const comp = s.companion as MonsterId | null;
  const party = (Object.keys(s.monsters) as MonsterId[]).filter((id) => id !== comp).slice(0, 3);
  const btn = (icon: string, label: string, screen: Parameters<typeof openScreen>[0], testId: string, badge?: boolean) => (
    <button className="icon-btn" data-testid={testId} onClick={() => { sfx('open'); openScreen(screen); }}>
      <Icon name={icon} size={40} />
      {label}
      {badge && <span className="badge">!</span>}
    </button>
  );
  const unseenBoard = s.flags['s1.boardReady'] && !s.flags['s1.board'];
  return (
    <div className="layer pass" data-testid="hud">
      <div className="hud-top-left">
        <div className="hud-player">
          <div className="hud-avatar"><HeroImg p={s.player} kind="front" /></div>
          <div>
            <div className="hud-name">{s.player.name}</div>
            <div className="hud-sub">ぼうけんレベル {playerLevel(v4r(s).xp)}</div>
          </div>
        </div>
      </div>
      <div className="hud-location"><Icon name="pin" size={26} />{map.name}<span className="muted" style={{ fontSize: 15, color: '#3a4a78' }}>{map.area}</span></div>
      <div className="hud-top-right">
        <Coin value={s.mira} />
        <button className="icon-btn" style={{ width: 64, height: 64 }} data-testid="btn-menu" onClick={() => { sfx('open'); openScreen('menu'); }}><Icon name="menu" size={34} /></button>
      </div>
      {q && (
        <div className="hud-quest" onClick={() => setQuestOpen(!questOpen)} data-testid="quest">
          <h4><Icon name="quest" size={20} />{q.chapter}</h4>
          <div className="q">{q.title}</div>
          {questOpen && (
            <ul>
              {q.steps.map((st, i) => {
                const pin = (s.items.map_pin ?? 0) > 0 && !st.done && q.steps.findIndex((x) => !x.done) === i;
                return <li key={i} className={pin ? 'pin-next' : ''} data-testid={pin ? 'quest-pin' : undefined}><span className="check">{st.done ? '✓' : pin ? <Icon name="pin" size={16} /> : ''}</span><span style={{ textDecoration: st.done ? 'line-through' : 'none', opacity: st.done ? 0.6 : 1 }}>{st.label}{pin && <b className="pin-tag">次はここ！</b>}</span></li>;
              })}
            </ul>
          )}
        </div>
      )}
      <div className="hud-party">
        {comp && (
          <div className="party-slot" style={{ width: 96, height: 96, background: 'linear-gradient(180deg,#fff6c9,#ffd23f)' }} title={MONSTER_MAP[comp].name}>
            <MonImg id={comp} form={s.monsters[comp]?.form} />
            <div className="lv">Lv.{s.monsters[comp]?.level}</div>
          </div>
        )}
        {party.map((id) => (
          <div className="party-slot" key={id} title={MONSTER_MAP[id].name}>
            <MonImg id={id} form={s.monsters[id]?.form} />
            <div className="lv">Lv.{s.monsters[id]?.level}</div>
          </div>
        ))}
      </div>
      <div className="hud-bottom-right">
        {btn('book', 'ずかん', 'zukan', 'btn-zukan')}
        {btn('quest', 'ノート', 'notebook', 'btn-notebook', !!unseenBoard)}
        {btn('bag', 'もちもの', 'bag', 'btn-bag')}
      </div>
      <NavMenu />
      <TouchControls hint={g.ui.interactHint?.label ?? null} />
    </div>
  );
}

function TouchControls({ hint }: { hint: string | null }) {
  const ref = useRef<HTMLDivElement>(null);
  const [knob, setKnob] = useState({ x: 0, y: 0 });
  const active = useRef<number | null>(null);
  const move = (e: React.PointerEvent) => {
    if (active.current !== e.pointerId || !ref.current) return;
    const r = ref.current.getBoundingClientRect();
    const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
    let dx = (e.clientX - cx) / (r.width / 2), dy = (e.clientY - cy) / (r.height / 2);
    const len = Math.hypot(dx, dy);
    if (len > 1) { dx /= len; dy /= len; }
    setKnob({ x: dx, y: dy });
    bus.emit('stick', { x: Math.abs(dx) > 0.15 ? dx : 0, y: Math.abs(dy) > 0.15 ? dy : 0 });
  };
  const end = () => { active.current = null; setKnob({ x: 0, y: 0 }); bus.emit('stick', { x: 0, y: 0 }); };
  return (
    <>
      <div
        ref={ref}
        className="stick"
        data-testid="stick"
        onPointerDown={(e) => { active.current = e.pointerId; (e.target as HTMLElement).setPointerCapture(e.pointerId); move(e); }}
        onPointerMove={move}
        onPointerUp={end}
        onPointerCancel={end}
      >
        <div className="knob" style={{ transform: `translate(${knob.x * 47}px, ${knob.y * 47}px)` }} />
      </div>
      <button className="a-btn" data-testid="btn-a" onClick={() => bus.emit('actionButton', {})} style={{ opacity: hint ? 1 : 0.65 }}>
        A<small>{hint ? 'しらべる' : 'アクション'}</small>
      </button>
    </>
  );
}

export function Toasts() {
  const g = useGame();
  const [items, setItems] = useState<{ text: string; key: number }[]>([]);
  const last = useRef<number>(0);
  const t = g.ui.toast;
  if (t && t.key !== last.current) {
    last.current = t.key;
    setTimeout(() => setItems((xs) => [...xs.slice(-3), t]), 0);
    setTimeout(() => setItems((xs) => xs.filter((x) => x.key !== t.key)), 3200);
  }
  return (
    // over a panel screen the toast moves to the bottom centre so it never covers a heading or a question
    <div className={`toast-wrap${g.ui.overlay ? ' over-panel' : ''}`} data-testid="toasts">
      {items.map((x) => <div key={x.key} className="toast">{x.text}</div>)}
    </div>
  );
}

/** v4.1 行き先ナビ: list of the places on this map; the hero walks there (real movement around obstacles) and talks/checks. */
function NavMenu() {
  const g = useGame();
  const [open, setOpen] = useState(false);
  const list = g.ui.navList ?? [];
  if (!list.length) return null;
  const kindLabel: Record<string, string> = { npc: '人', monster: 'ミラモン', spot: 'しらべる', door: '入口', exit: '出口' };
  return (
    <div className="hud-nav">
      <button type="button" className="icon-btn hud-nav-btn" data-testid="btn-nav" aria-expanded={open} onClick={() => { sfx('open'); setOpen(!open); }}>
        <Icon name="map" size={30} /><small>{g.ui.navWalking ? '移動中…' : '行き先'}</small>
      </button>
      {open && (
        <div className="hud-nav-list" data-testid="nav-list">
          <div className="muted" style={{ fontWeight: 800, fontSize: 14 }}>この場所で行けるところ（えらぶと歩いて行くよ。矢印キーやスティックで止まる）</div>
          {list.map((x) => (
            <button key={x.id} type="button" className="hud-nav-item" data-testid={`nav-item-${x.id}`} onClick={() => { sfx('click'); setOpen(false); bus.emit('navTo', { id: x.id }); }}>
              <span className="chip mini">{kindLabel[x.kind] ?? ''}</span>{x.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
