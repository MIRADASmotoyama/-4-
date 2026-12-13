// Recruit mini-games for non-starter Miramon. Failing never loses progress; retry anytime.
import { useEffect, useMemo, useState } from 'react';
import { Frame, type MiniProps } from './Frame';
import { Btn, MonImg } from '../components/common';
import { Icon } from '../components/Icon';
import { sfx } from '../../core/audio';
import { ICE_MAP, iceStep, type IceState } from '../../core/rules/minirules';

// ---------------------------------------------------------------- SEEDS (seed)
const SEED_SPOTS = [
  { id: 'hill', label: '日あたりのいい丘', x: 18, y: 28, sun: true, wet: false, seed: 'sun' },
  { id: 'pond', label: '池のほとり', x: 74, y: 70, sun: true, wet: true, seed: 'water' },
  { id: 'bigtree', label: '大きな木の下', x: 46, y: 40, sun: false, wet: false, seed: 'shade' },
  { id: 'rock', label: '岩のかげ', x: 82, y: 30, sun: false, wet: false, seed: null },
  { id: 'path', label: '小道のわき', x: 28, y: 72, sun: true, wet: false, seed: null },
  { id: 'moss', label: 'こけの生えた切り株', x: 58, y: 78, sun: false, wet: true, seed: null },
];
const SEED_CARDS = [
  { id: 'sun', title: 'ひまわりの種', need: '日なたが好き・かわいた土', color: '#ffd23f' },
  { id: 'shade', title: 'きのこ草の種', need: '日かげが好き・かわいた土', color: '#8a6fc9' },
  { id: 'water', title: 'みずくさの種', need: '水辺が好き・明るい場所', color: '#5ab8ff' },
];

export function SeedGame({ onSuccess, onExit, helper }: MiniProps) {
  const [found, setFound] = useState<string[]>([]);
  const [checked, setChecked] = useState<string[]>([]);
  const [msg, setMsg] = useState('種カードの「育つ条件」をヒントに、森の中をさがそう。');
  const search = (s: (typeof SEED_SPOTS)[number]) => {
    if (checked.includes(s.id)) return;
    setChecked((c) => [...c, s.id]);
    if (s.seed) {
      sfx('get');
      setFound((f) => [...f, s.seed!]);
      setMsg(`${s.label}で「${SEED_CARDS.find((c) => c.id === s.seed)!.title}」を見つけた！`);
    } else {
      sfx('ng');
      setMsg(`${s.label}は ${s.sun ? '日なた' : '日かげ'}で${s.wet ? 'しめっている' : 'かわいている'}。ここには なかったみたい。`);
    }
  };
  return (
    <Frame title="3つの種をさがそう" help="育つ条件がちがう3つの種。どこに落ちているかな？" theme="forest" helper={helper} hint="日なた／日かげ、かわいている／しめっている、の2つの見方で場所をくらべよう。" onExit={onExit} done={found.length === 3} doneText="3つの種がそろった！" onDone={onSuccess} testId="mg-seeds">
      <div className="row" style={{ gap: 26, alignItems: 'stretch' }}>
        <div style={{ position: 'relative', width: 760, height: 470, borderRadius: 28, border: '6px solid #1d2b53', overflow: 'hidden', background: 'radial-gradient(circle at 20% 25%, #fff6b0 0, #c8f08a 18%, #6fbf4a 50%, #3f8f3a 100%)', boxShadow: '0 10px 0 rgba(29,43,83,0.4)' }}>
          <div style={{ position: 'absolute', left: '60%', top: '58%', width: '34%', height: '30%', borderRadius: '50%', background: 'radial-gradient(ellipse,#8fe3ff,#3fb7ea)', border: '5px solid #1d2b53' }} />
          <div style={{ position: 'absolute', left: '34%', top: '6%', width: '26%', height: '46%', borderRadius: '50%', background: 'rgba(20,70,30,0.45)' }} />
          {SEED_SPOTS.map((s) => (
            <div key={s.id} data-testid={`spot-${s.id}`} onClick={() => search(s)} style={{ position: 'absolute', left: `${s.x}%`, top: `${s.y}%`, transform: 'translate(-50%,-50%)', cursor: 'pointer', textAlign: 'center' }}>
              <div style={{ width: 86, height: 86, borderRadius: '50%', border: '5px solid #1d2b53', background: checked.includes(s.id) ? (s.seed ? '#fff3b0' : '#d7dbe6') : 'rgba(255,255,255,0.85)', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 5px 0 rgba(29,43,83,0.4)', animation: checked.includes(s.id) ? 'none' : 'pulse 1.6s infinite' }}>
                <Icon name={checked.includes(s.id) ? (s.seed ? 'star' : 'close') : 'scope'} size={46} />
              </div>
              <div className="chip" style={{ marginTop: 4 }}>{s.label}</div>
            </div>
          ))}
        </div>
        <div className="col" style={{ width: 330 }}>
          {SEED_CARDS.map((c) => (
            <div key={c.id} className="card" style={{ background: found.includes(c.id) ? c.color : '#fff' }}>
              <div style={{ fontWeight: 900, fontSize: 20 }}>{found.includes(c.id) ? '✓ ' : ''}{c.title}</div>
              <div style={{ fontWeight: 800, fontSize: 16 }}>育つ条件：{c.need}</div>
            </div>
          ))}
          <div className="panel" style={{ fontSize: 17 }}>{msg}</div>
        </div>
      </div>
    </Frame>
  );
}

// ---------------------------------------------------------------- PARTS (dro)
const PARTS = [
  { id: 'prop', name: 'プロペラ', icon: 'spark', spot: 'shelf', slot: 'top' },
  { id: 'battery', name: 'バッテリー', icon: 'bolt', spot: 'box', slot: 'body' },
  { id: 'camera', name: 'カメラ', icon: 'scope', spot: 'desk', slot: 'bottom' },
];
const SPOTS = [
  { id: 'shelf', label: 'たな', x: 16, y: 30 },
  { id: 'box', label: '段ボール', x: 40, y: 72 },
  { id: 'desk', label: 'つくえ', x: 68, y: 40 },
  { id: 'locker', label: 'ロッカー', x: 88, y: 66 },
];

export function PartsGame({ onSuccess, onExit, helper }: MiniProps) {
  const [inv, setInv] = useState<string[]>([]);
  const [placed, setPlaced] = useState<Record<string, string>>({});
  const [held, setHeld] = useState<string | null>(null);
  const [msg, setMsg] = useState('研究室のどこかに部品が3つあるよ。さがしてみよう！');
  const phase = inv.length < 3 ? 'find' : 'build';
  const searchSpot = (id: string) => {
    const p = PARTS.find((x) => x.spot === id);
    if (p && !inv.includes(p.id)) { sfx('get'); setInv((v) => [...v, p.id]); setMsg(`${p.name}を見つけた！`); }
    else { sfx('ng'); setMsg('ここには何もないみたい。'); }
  };
  const place = (slot: string) => {
    if (!held) return;
    const p = PARTS.find((x) => x.id === held)!;
    if (p.slot === slot) { sfx('ok'); setPlaced((pl) => ({ ...pl, [slot]: p.id })); setHeld(null); setMsg(`${p.name}を取りつけた！`); }
    else { sfx('ng'); setMsg(`${p.name}は そこではないみたい。設計図のマークを見てみよう。`); }
  };
  const complete = Object.keys(placed).length === 3;
  return (
    <Frame title="ドローンを組み立てよう" help={phase === 'find' ? '① 部品をさがす（3つ）' : '② 部品を選んで、設計図の正しい場所へ'} theme="lab" helper={helper} hint="設計図：上＝プロペラ（回る）、真ん中＝バッテリー（電気）、下＝カメラ（見る）" onExit={onExit} done={complete} doneText="ドロモンが飛んだ！" onDone={onSuccess} testId="mg-parts">
      <div className="row" style={{ gap: 26 }}>
        {phase === 'find' ? (
          <div style={{ position: 'relative', width: 760, height: 460, borderRadius: 28, border: '6px solid #1d2b53', background: 'linear-gradient(180deg,#eef6ff 0 62%,#c9d2e6 62%)', boxShadow: '0 10px 0 rgba(29,43,83,0.4)' }}>
            {SPOTS.map((s) => (
              <div key={s.id} data-testid={`pspot-${s.id}`} onClick={() => searchSpot(s.id)} style={{ position: 'absolute', left: `${s.x}%`, top: `${s.y}%`, transform: 'translate(-50%,-50%)', cursor: 'pointer', textAlign: 'center' }}>
                <div style={{ width: 130, height: 100, borderRadius: 16, border: '5px solid #1d2b53', background: s.id === 'box' ? '#e0a052' : s.id === 'locker' ? '#8a93ab' : '#d9a066', boxShadow: '0 5px 0 rgba(29,43,83,0.4)' }} />
                <div className="chip" style={{ marginTop: 4 }}>{s.label}</div>
              </div>
            ))}
          </div>
        ) : (
          <div style={{ position: 'relative', width: 760, height: 460, borderRadius: 28, border: '6px solid #1d2b53', background: 'repeating-linear-gradient(0deg,#2a5bd7 0 2px,#3466e0 2px 32px), repeating-linear-gradient(90deg,#2a5bd7 0 2px,#3466e0 2px 32px)', backgroundBlendMode: 'multiply', boxShadow: '0 10px 0 rgba(29,43,83,0.4)' }}>
            <svg viewBox="0 0 760 460" width="760" height="460" style={{ position: 'absolute', inset: 0 }}>
              <g fill="none" stroke="#fff" strokeWidth="4" strokeDasharray="12 8" opacity="0.9">
                <ellipse cx="380" cy="230" rx="120" ry="80" />
                <path d="M260 160 H140 M500 160 H620" />
              </g>
            </svg>
            {([['top', 380, 90, 'spark'], ['body', 380, 230, 'bolt'], ['bottom', 380, 370, 'scope']] as const).map(([slot, x, y, ic]) => (
              <div key={slot} data-testid={`slot-${slot}`} onClick={() => place(slot)} style={{ position: 'absolute', left: x, top: y, transform: 'translate(-50%,-50%)', width: 120, height: 100, borderRadius: 20, border: '5px dashed #fff', background: placed[slot] ? '#ffd23f' : 'rgba(255,255,255,0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}>
                <Icon name={ic} size={60} style={{ opacity: placed[slot] ? 1 : 0.5 }} />
              </div>
            ))}
          </div>
        )}
        <div className="col" style={{ width: 330 }}>
          <div className="panel">
            <div style={{ fontWeight: 900, marginBottom: 8 }}>見つけた部品 {inv.length}/3</div>
            <div className="row" style={{ flexWrap: 'wrap' }}>
              {PARTS.map((p) => (
                <div key={p.id} data-testid={`inv-${p.id}`} onClick={() => { if (phase === 'build' && inv.includes(p.id) && !Object.values(placed).includes(p.id)) { setHeld(p.id); sfx('click'); } }}
                  className={`card click ${held === p.id ? 'sel' : ''}`} style={{ width: 90, textAlign: 'center', padding: 6, opacity: inv.includes(p.id) && !Object.values(placed).includes(p.id) ? 1 : 0.3 }}>
                  <Icon name={p.icon} size={44} />
                  <div style={{ fontSize: 14, fontWeight: 900 }}>{p.name}</div>
                </div>
              ))}
            </div>
          </div>
          <div className="panel" style={{ fontSize: 17 }}>{msg}</div>
        </div>
      </div>
    </Frame>
  );
}

// ---------------------------------------------------------------- ICE (friz)
export function IceGame({ onSuccess, onExit, helper }: MiniProps) {
  const [st, setSt] = useState<IceState>(() => ({ x: ICE_MAP.start[0], y: ICE_MAP.start[1], melt: 0, steps: 0, done: false, failed: false }));
  const [tick, setTick] = useState(0);
  useEffect(() => { const id = window.setInterval(() => setTick((t) => t + 1), 1200); return () => window.clearInterval(id); }, []);
  const ventsOn = tick % 2 === 0;
  const move = (dx: number, dy: number) => {
    if (st.done || st.failed) return;
    const n = iceStep(st, dx, dy, ventsOn);
    if (n === st) return;
    sfx(n.melt > st.melt ? 'ng' : 'tick');
    setSt(n);
  };
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const m: Record<string, [number, number]> = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0], KeyW: [0, -1], KeyS: [0, 1], KeyA: [-1, 0], KeyD: [1, 0] };
      const d = m[e.code];
      if (d) { e.preventDefault(); move(d[0], d[1]); }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });
  const reset = () => setSt({ x: ICE_MAP.start[0], y: ICE_MAP.start[1], melt: 0, steps: 0, done: false, failed: false });
  const cell = 92;
  return (
    <Frame title="氷の結晶を運ぼう" help="暖かい場所（赤）をさけて、氷の祭壇まで運ぼう。矢印でも動かせるよ。" theme="ice" helper={helper} hint="点めつする温風は、消えているタイミングならだいじょうぶ。遠回りも作戦のうち！" onExit={onExit} done={st.done} doneText="とどいた！" onDone={onSuccess} testId="mg-ice">
      <div className="row" style={{ gap: 30 }}>
        <div style={{ display: 'grid', gridTemplateColumns: `repeat(${ICE_MAP.w}, ${cell}px)`, gap: 4, padding: 12, background: '#7fb8e8', border: '6px solid #1d2b53', borderRadius: 26, boxShadow: '0 10px 0 rgba(29,43,83,0.4)' }}>
          {ICE_MAP.cells.flatMap((row, y) => row.split('').map((c, x) => {
            const here = st.x === x && st.y === y;
            const adj = Math.abs(st.x - x) + Math.abs(st.y - y) === 1;
            const warm = c === 'H' || (c === 'V' && ventsOn);
            return (
              <div key={`${x}-${y}`} data-testid={`ice-${x}-${y}`} onClick={() => adj && move(x - st.x, y - st.y)}
                style={{ width: cell, height: cell, borderRadius: 14, border: '4px solid #1d2b53', cursor: adj ? 'pointer' : 'default', position: 'relative',
                  background: c === '#' ? '#5a6a8f' : c === 'G' ? 'radial-gradient(circle,#ffffff,#9fe6ff)' : warm ? 'radial-gradient(circle,#ffd0a0,#ff7a4a)' : c === 'V' ? '#ffd9c2' : '#eaf6ff',
                  boxShadow: adj ? '0 0 0 4px #ffd23f' : 'none' }}>
                {c === 'G' && <Icon name="star" size={50} style={{ position: 'absolute', inset: 16 }} />}
                {(c === 'H' || c === 'V') && <Icon name="spark" size={34} style={{ position: 'absolute', right: 6, top: 6, opacity: warm ? 1 : 0.3 }} />}
                {here && <svg viewBox="0 0 48 48" width="70" height="70" style={{ position: 'absolute', left: 7, top: 7, opacity: 1 - st.melt / 140 }}><path d="M24 4 L34 18 L24 44 L14 18 Z" fill="#cdeeff" stroke="#1d2b53" strokeWidth="3" /><path d="M14 18 H34" stroke="#1d2b53" strokeWidth="2" /></svg>}
              </div>
            );
          }))}
        </div>
        <div className="col" style={{ width: 300 }}>
          <div className="panel">
            <div className="meter">とけ具合<div className="bar"><div style={{ width: `${st.melt}%`, background: st.melt > 60 ? '#ff7a4a' : '#5ab8ff' }} /></div></div>
            <div style={{ fontSize: 16, fontWeight: 800, marginTop: 8 }}>歩数：{st.steps}</div>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 80px)', gap: 8, justifyContent: 'center' }}>
            <span /><Btn size="small" onClick={() => move(0, -1)} testId="ice-up">▲</Btn><span />
            <Btn size="small" onClick={() => move(-1, 0)} testId="ice-left">◀</Btn><span /><Btn size="small" onClick={() => move(1, 0)} testId="ice-right">▶</Btn>
            <span /><Btn size="small" onClick={() => move(0, 1)} testId="ice-down">▼</Btn><span />
          </div>
          {st.failed && <div className="panel pop" style={{ textAlign: 'center' }}><div style={{ fontWeight: 900, fontSize: 20 }}>結晶がとけちゃった…</div><div style={{ fontSize: 16 }}>フリズモンがまた凍らせてくれるよ。</div><Btn variant="gold" onClick={reset} testId="ice-retry">もう一度</Btn></div>}
        </div>
      </div>
    </Frame>
  );
}

// ---------------------------------------------------------------- HERBS (cure)
const HERBS = [
  { id: 1, leaf: 'round', color: '#3fa34d', smell: true },
  { id: 2, leaf: 'spiky', color: '#2f8a45', smell: false },
  { id: 3, leaf: 'round', color: '#8fdc6a', smell: true },
  { id: 4, leaf: 'long', color: '#3fa34d', smell: false },
  { id: 5, leaf: 'round', color: '#6fcf5a', smell: true },
  { id: 6, leaf: 'spiky', color: '#8fdc6a', smell: false },
  { id: 7, leaf: 'long', color: '#6fcf5a', smell: true },
  { id: 8, leaf: 'round', color: '#2f8a45', smell: false },
];
export function HerbGame({ onSuccess, onExit, helper }: MiniProps) {
  const [picked, setPicked] = useState<number[]>([]);
  const [msg, setMsg] = useState('「丸い葉」で「いいにおい」の薬草を3つつもう。');
  const good = (h: (typeof HERBS)[number]) => h.leaf === 'round' && h.smell;
  const pick = (h: (typeof HERBS)[number]) => {
    if (picked.includes(h.id)) return;
    if (good(h)) { sfx('get'); setPicked((p) => [...p, h.id]); setMsg('いいにおい！ これは薬草だ。'); }
    else { sfx('ng'); setMsg(h.leaf !== 'round' ? '葉の形がちがうみたい。' : 'においがしない…にている草だね。'); }
  };
  return (
    <Frame title="薬草をつもう" help="キュアモンのために、本物の薬草を見分けよう。" theme="meadow" helper={helper} hint="形（丸い葉）とにおい（もやもやマーク）の2つを両方チェック！" onExit={onExit} done={picked.length === 3} doneText="薬草が集まった！" onDone={onSuccess} testId="mg-herbs">
      <div className="row" style={{ gap: 26 }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 160px)', gap: 16 }}>
          {HERBS.map((h) => (
            <div key={h.id} data-testid={`herb-${h.id}`} onClick={() => pick(h)} className="card click" style={{ height: 160, background: picked.includes(h.id) ? '#fff3b0' : '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <svg viewBox="0 0 100 100" width="120" height="120">
                <path d="M50 95 V45" stroke="#1d2b53" strokeWidth="6" />
                {[-1, 1].map((s) => h.leaf === 'round'
                  ? <ellipse key={s} cx={50 + s * 20} cy="50" rx="18" ry="14" fill={h.color} stroke="#1d2b53" strokeWidth="4" />
                  : h.leaf === 'spiky'
                    ? <path key={s} d={`M50 55 L${50 + s * 40} 40 L${50 + s * 26} 52 L${50 + s * 38} 62 Z`} fill={h.color} stroke="#1d2b53" strokeWidth="4" strokeLinejoin="round" />
                    : <ellipse key={s} cx={50 + s * 18} cy="45" rx="8" ry="26" fill={h.color} stroke="#1d2b53" strokeWidth="4" transform={`rotate(${s * 25} ${50 + s * 18} 45)`} />)}
                {h.smell && <path d="M30 22 Q36 12 30 4 M50 20 Q56 10 50 2 M70 22 Q76 12 70 4" stroke="#d861a8" strokeWidth="4" fill="none" />}
              </svg>
            </div>
          ))}
        </div>
        <div className="col" style={{ width: 300 }}>
          <div className="panel"><div style={{ fontWeight: 900 }}>つんだ薬草 {picked.length}/3</div></div>
          <div className="panel" style={{ fontSize: 17 }}>{msg}</div>
        </div>
      </div>
    </Frame>
  );
}

// ---------------------------------------------------------------- GEARS (gear)
const GEAR_OPTIONS = [{ id: 'S', r: 34, teeth: 8 }, { id: 'M', r: 50, teeth: 12 }, { id: 'L', r: 66, teeth: 16 }];
export function GearGame({ onSuccess, onExit, helper }: MiniProps) {
  const [slots, setSlots] = useState<(string | null)[]>([null, null]);
  const [held, setHeld] = useState<string | null>(null);
  const answer = ['M', 'S'];
  const ok = slots[0] === answer[0] && slots[1] === answer[1];
  const [msg, setMsg] = useState('モーターから出口まで、すき間なく歯車をかみ合わせよう。');
  const put = (i: number) => {
    if (!held) return;
    const next = [...slots];
    next[i] = held;
    setSlots(next);
    setHeld(null);
    sfx('tick');
    if (next[0] && next[1]) {
      if (next[0] === answer[0] && next[1] === answer[1]) setMsg('ぴったりかみ合った！');
      else setMsg(next[0] !== answer[0] ? '1つ目のすき間に大きさが合っていないよ（ちゅうくらいの間）。' : '2つ目のすき間はせまいみたい。');
    }
  };
  const pos = [{ x: 330, y: 230 }, { x: 452, y: 230 }];
  return (
    <Frame title="歯車をつなごう" help="すき間の大きさに合う歯車を選んで、2か所にはめよう。" theme="factory" helper={helper} hint="すき間が広い所には大きめ、せまい所には小さめ。1つ目はちゅうくらい！" onExit={onExit} done={ok} doneText="工場が動き出した！" onDone={onSuccess} testId="mg-gears">
      <div className="row" style={{ gap: 26 }}>
        <svg viewBox="0 0 700 460" width="700" height="460" style={{ background: '#e8eef8', border: '6px solid #1d2b53', borderRadius: 26 }}>
          <GearSvg x={170} y={230} r={66} spin={ok} dir={1} fill="#8a93ab" />
          <text x="170" y="330" textAnchor="middle" fontWeight="900" fontSize="20" fill="#1d2b53">モーター</text>
          {pos.map((p, i) => slots[i]
            ? <g key={i} onClick={() => put(i)}><GearSvg x={p.x} y={p.y} r={GEAR_OPTIONS.find((g) => g.id === slots[i])!.r} spin={ok} dir={i % 2 ? 1 : -1} fill="#ffd23f" /></g>
            : <circle key={i} data-testid={`gslot-${i}`} cx={p.x} cy={p.y} r="44" fill="rgba(255,255,255,0.6)" stroke="#1d2b53" strokeWidth="5" strokeDasharray="10 8" onClick={() => put(i)} style={{ cursor: 'pointer' }} />)}
          {pos.map((p, i) => slots[i] ? <rect key={'h' + i} data-testid={`gslot-${i}`} x={p.x - 40} y={p.y - 40} width="80" height="80" fill="transparent" onClick={() => put(i)} /> : null)}
          <GearSvg x={548} y={230} r={34} spin={ok} dir={-1} fill="#8a93ab" />
          <text x="548" y="300" textAnchor="middle" fontWeight="900" fontSize="20" fill="#1d2b53">出口</text>
        </svg>
        <div className="col" style={{ width: 300 }}>
          <div className="panel">
            <div style={{ fontWeight: 900, marginBottom: 8 }}>歯車をえらぶ</div>
            <div className="row">
              {GEAR_OPTIONS.map((g) => (
                <div key={g.id} data-testid={`gear-${g.id}`} onClick={() => { setHeld(g.id); sfx('click'); }} className={`card click ${held === g.id ? 'sel' : ''}`} style={{ width: 84, padding: 4, textAlign: 'center' }}>
                  <svg viewBox="0 0 140 140" width="70" height="70"><GearSvg x={70} y={70} r={g.r} spin={false} dir={1} fill="#ffd23f" /></svg>
                  <div style={{ fontWeight: 900 }}>{g.id === 'S' ? '小' : g.id === 'M' ? '中' : '大'}</div>
                </div>
              ))}
            </div>
          </div>
          <div className="panel" style={{ fontSize: 17 }}>{msg}</div>
          <Btn onClick={() => { setSlots([null, null]); setMsg('やり直し！'); }}>はずす</Btn>
        </div>
      </div>
    </Frame>
  );
}
function GearSvg({ x, y, r, spin, dir, fill }: { x: number; y: number; r: number; spin: boolean; dir: number; fill: string }) {
  const teeth = Math.round(r / 4.2);
  return (
    <g transform={`translate(${x} ${y})`}>
      <g style={{ animation: spin ? `spin ${r / 30}s linear infinite ${dir < 0 ? 'reverse' : ''}` : 'none', transformOrigin: '0 0' }}>
        {Array.from({ length: teeth }).map((_, i) => <rect key={i} x={-6} y={-r - 10} width="12" height="16" rx="3" fill={fill} stroke="#1d2b53" strokeWidth="4" transform={`rotate(${(i * 360) / teeth})`} />)}
        <circle r={r} fill={fill} stroke="#1d2b53" strokeWidth="5" />
        <circle r={r * 0.3} fill="#fff" stroke="#1d2b53" strokeWidth="4" />
      </g>
    </g>
  );
}

// ---------------------------------------------------------------- ANTENNA (link)
export function AntennaGame({ onSuccess, onExit, helper }: MiniProps) {
  const target = useMemo(() => ({ dir: 62, freq: 37 }), []);
  const [dir, setDir] = useState(10);
  const [freq, setFreq] = useState(80);
  const [hold, setHold] = useState(0);
  const strength = Math.max(0, 100 - Math.abs(dir - target.dir) * 1.6 - Math.abs(freq - target.freq) * 1.6);
  useEffect(() => {
    const id = window.setInterval(() => setHold((h) => (strength >= 88 ? h + 1 : 0)), 200);
    return () => window.clearInterval(id);
  }, [strength]);
  const done = hold >= 5;
  return (
    <Frame title="アンテナを調整しよう" help="向きと周波数を動かして、電波を一番強くしよう！" theme="town" helper={helper} hint="片方ずつ動かすのがコツ。メーターが一番高くなる所をさがそう。" onExit={onExit} done={done} doneText="通信がつながった！" onDone={onSuccess} testId="mg-antenna">
      <div className="row" style={{ gap: 30 }}>
        <svg viewBox="0 0 400 400" width="420" height="420">
          <circle cx="200" cy="200" r="180" fill="#dff2ff" stroke="#1d2b53" strokeWidth="6" />
          {[60, 110, 160].map((r) => <circle key={r} cx="200" cy="200" r={r} fill="none" stroke="#9fd3ff" strokeWidth="3" />)}
          <g transform={`rotate(${dir * 3.6} 200 200)`}>
            <path d="M200 200 L200 40" stroke="#1d2b53" strokeWidth="10" strokeLinecap="round" />
            <circle cx="200" cy="40" r="16" fill="#ffd23f" stroke="#1d2b53" strokeWidth="5" />
          </g>
          <circle cx="200" cy="200" r="22" fill="#3b6fd6" stroke="#1d2b53" strokeWidth="5" />
          {strength > 50 && [0, 1, 2].map((i) => <circle key={i} cx="200" cy="200" r={40 + i * 50} fill="none" stroke="#3fb7ea" strokeWidth={4} opacity={strength / 120} style={{ animation: `pulse ${1 + i * 0.3}s infinite` }} />)}
        </svg>
        <div className="col" style={{ width: 400 }}>
          <div className="panel">
            <div className="meter">電波<div className="bar"><div style={{ width: `${strength}%`, background: strength >= 88 ? 'linear-gradient(90deg,#6fe08a,#2fb04f)' : 'linear-gradient(90deg,#ffe680,#ffb300)' }} /><div className="goal" style={{ left: '88%' }} /></div></div>
            <div className="label">アンテナの向き</div>
            <input type="range" min={0} max={100} value={dir} onChange={(e) => setDir(Number(e.target.value))} style={{ width: '100%', height: 40 }} data-testid="ant-dir" />
            <div className="label">周波数</div>
            <input type="range" min={0} max={100} value={freq} onChange={(e) => setFreq(Number(e.target.value))} style={{ width: '100%', height: 40 }} data-testid="ant-freq" />
            <div style={{ fontWeight: 800, marginTop: 8 }}>{strength >= 88 ? 'そのまま…キープ！' : strength > 60 ? 'いい感じ、もう少し！' : '電波が弱い…'}</div>
          </div>
        </div>
      </div>
    </Frame>
  );
}

// ---------------------------------------------------------------- BUDGET (coin)
const TOOLS = [
  { id: 'a', name: 'じょうろ', price: 30, func: '水やり' },
  { id: 'b', name: '高級じょうろ', price: 60, func: '水やり' },
  { id: 'c', name: 'スコップ', price: 25, func: '土をほる' },
  { id: 'd', name: '電動スコップ', price: 70, func: '土をほる' },
  { id: 'e', name: '種セット', price: 35, func: '種をまく' },
];
export function BudgetGame({ onSuccess, onExit, helper }: MiniProps) {
  const BUDGET = 100;
  const NEED = ['水やり', '土をほる', '種をまく'];
  const [cart, setCart] = useState<string[]>([]);
  const [result, setResult] = useState<string | null>(null);
  const total = cart.reduce((a, id) => a + TOOLS.find((t) => t.id === id)!.price, 0);
  const funcs = new Set(cart.map((id) => TOOLS.find((t) => t.id === id)!.func));
  const toggle = (id: string) => { setResult(null); setCart((c) => (c.includes(id) ? c.filter((x) => x !== id) : [...c, id])); sfx('tick'); };
  const check = () => {
    const missing = NEED.filter((n) => !funcs.has(n));
    if (missing.length) { setResult(`「${missing.join('・')}」ができる道具がまだないよ。`); sfx('ng'); return; }
    if (total > BUDGET) { setResult(`予算を ${total - BUDGET} ミラ オーバー！ 同じ働きで安い道具はないかな？`); sfx('ng'); return; }
    setResult('ok');
  };
  return (
    <Frame title="予算内で道具をそろえよう" help={`畑仕事に必要な3つの働きを、予算 ${BUDGET} ミラ以内でそろえよう（練習用のお金だよ）。`} theme="town" helper={helper} hint="高い道具がいつも必要とはかぎらない。働きが同じなら安いほうで足りるかも。" onExit={onExit} done={result === 'ok'} doneText="予算内でそろった！" onDone={onSuccess} testId="mg-budget">
      <div className="row" style={{ gap: 26 }}>
        <div className="grid" style={{ gridTemplateColumns: 'repeat(3, 210px)' }}>
          {TOOLS.map((t) => (
            <div key={t.id} data-testid={`tool-${t.id}`} className={`card click ${cart.includes(t.id) ? 'sel' : ''}`} onClick={() => toggle(t.id)}>
              <div style={{ fontWeight: 900, fontSize: 21 }}>{t.name}</div>
              <div className="chip">はたらき：{t.func}</div>
              <div style={{ fontWeight: 900, fontSize: 22, marginTop: 6 }}><span className="coin" style={{ display: 'inline-flex', width: 26, height: 26, fontSize: 12 }}>M</span> {t.price}</div>
            </div>
          ))}
        </div>
        <div className="col" style={{ width: 320 }}>
          <div className="panel">
            <div className="meter">合計 {total}<div className="bar"><div style={{ width: `${Math.min(100, (total / BUDGET) * 100)}%`, background: total > BUDGET ? '#ff7a4a' : 'linear-gradient(90deg,#ffe680,#ffb300)' }} /></div></div>
            {NEED.map((n) => <div key={n} className="row" style={{ marginTop: 6 }}><span className="check">{funcs.has(n) ? '✓' : ''}</span>{n}</div>)}
          </div>
          <Btn variant="gold" onClick={check} testId="btn-budget-check">これで買う！</Btn>
          {result && result !== 'ok' && <div className="panel pop" style={{ fontSize: 17 }}>{result}</div>}
          {helper && <MonImg id={helper} style={{ height: 100, alignSelf: 'center' }} />}
        </div>
      </div>
    </Frame>
  );
}
