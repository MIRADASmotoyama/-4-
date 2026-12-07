// Starter ability mini-games: repair (tech), grow (agri), carry (logi). Circuit (ener) lives in RotateGrid.
import { useEffect, useRef, useState } from 'react';
import { Frame, type MiniProps } from './Frame';
import { Btn, MonImg } from '../components/common';
import { Icon } from '../components/Icon';
import { sfx } from '../../core/audio';

// ---------------------------------------------------------------- REPAIR
type Part = { id: string; kind: 'gear' | 'bolt' | 'cable'; x: number; y: number; broken: boolean; state: number; goal: number };

export function RepairGame({ onSuccess, onExit, helper, variant }: MiniProps) {
  const delivery = variant === 'delivery';
  const [scanned, setScanned] = useState(false);
  const [parts, setParts] = useState<Part[]>(() => [
    { id: 'g1', kind: 'gear', x: 22, y: 34, broken: true, state: 1, goal: 0 },
    { id: 'g2', kind: 'gear', x: 46, y: 30, broken: false, state: 0, goal: 0 },
    { id: 'b1', kind: 'bolt', x: 70, y: 36, broken: true, state: 0, goal: 3 },
    { id: 'b2', kind: 'bolt', x: 30, y: 66, broken: false, state: 3, goal: 3 },
    { id: 'c1', kind: 'cable', x: 56, y: 66, broken: true, state: 0, goal: 1 },
    { id: 'g3', kind: 'gear', x: 78, y: 66, broken: false, state: 0, goal: 0 },
  ]);
  const [started, setStarted] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const fixedAll = parts.every((p) => !p.broken || p.state === p.goal);
  const tap = (id: string) => {
    if (!scanned) { setMsg('まずはミラモンの力で「スキャン」して、こわれた場所を見つけよう！'); sfx('ng'); return; }
    setParts((ps) => ps.map((p) => {
      if (p.id !== id) return p;
      if (!p.broken) { setMsg('ここは こわれていないみたい。赤く光っている所を直そう。'); return p; }
      sfx('tick');
      if (p.kind === 'gear') return { ...p, state: (p.state + 1) % 4 };
      if (p.kind === 'bolt') return { ...p, state: Math.min(p.goal, p.state + 1) };
      return { ...p, state: 1 };
    }));
  };
  const start = () => {
    if (!fixedAll) { setMsg('まだ直っていない部品があるよ。赤い所をもう一度見てみよう。'); sfx('ng'); return; }
    setStarted(true);
  };
  return (
    <Frame title={delivery ? '配送機械を修理しよう' : '止まった装置を修理しよう'} help="① スキャン → ② 赤い部品をタップして直す → ③ 起動！" theme={delivery ? 'factory' : 'lab'} helper={helper}
      hint="歯車は矢印の向きにそろうまで回そう。ボルトは3回しめる。ケーブルはさしこむ！" onExit={onExit} done={started} doneText="直った！動いたぞ！" onDone={onSuccess} testId="mg-repair">
      <div style={{ display: 'flex', gap: 30, alignItems: 'center' }}>
        <div style={{ position: 'relative', width: 700, height: 440, background: 'linear-gradient(180deg,#e8eef8,#c9d2e6)', border: '6px solid #1d2b53', borderRadius: 28, boxShadow: '0 10px 0 rgba(29,43,83,0.4)' }}>
          <div style={{ position: 'absolute', left: 24, top: 18, display: 'flex', gap: 10, alignItems: 'center' }}>
            <div style={{ width: 34, height: 34, borderRadius: '50%', border: '4px solid #1d2b53', background: started ? '#6fe08a' : '#ff5a4a', boxShadow: started ? '0 0 16px #6fe08a' : '0 0 16px #ff5a4a', animation: started ? 'none' : 'pulse 0.8s infinite' }} />
            <b style={{ fontSize: 20 }}>{started ? '正常' : '故障ランプ'}</b>
          </div>
          {delivery && <div style={{ position: 'absolute', left: 20, right: 20, bottom: 24, height: 40, borderRadius: 12, border: '4px solid #1d2b53', background: 'repeating-linear-gradient(90deg,#4a5f8f 0 30px,#3a4a78 30px 60px)', animation: started ? 'shine 1s linear infinite' : 'none', backgroundSize: '200% 100%' }} />}
          {parts.map((p) => {
            const bad = scanned && p.broken && p.state !== p.goal;
            const ok = p.broken && p.state === p.goal;
            return (
              <div key={p.id} data-testid={`part-${p.id}`} onClick={() => tap(p.id)} style={{ position: 'absolute', left: `${p.x}%`, top: `${p.y}%`, width: 120, height: 120, transform: 'translate(-50%,-50%)', cursor: 'pointer', borderRadius: 24, boxShadow: bad ? '0 0 0 6px #ff5a4a, 0 0 24px #ff5a4a' : ok ? '0 0 0 6px #6fe08a' : 'none', background: 'rgba(255,255,255,0.4)' }}>
                <PartArt p={p} spinning={started} />
              </div>
            );
          })}
          {scanned && !started && <div style={{ position: 'absolute', inset: 0, borderRadius: 22, background: 'repeating-linear-gradient(0deg, rgba(127,227,255,0.12) 0 3px, transparent 3px 12px)', pointerEvents: 'none' }} />}
        </div>
        <div className="col" style={{ width: 300 }}>
          <Btn variant="blue" icon="scope" onClick={() => { setScanned(true); sfx('link'); setMsg('スキャン完了！ 赤く光っている3か所がこわれているよ。'); }} disabled={scanned} testId="btn-scan">① スキャン</Btn>
          <div className="panel" style={{ fontSize: 17, minHeight: 120 }}>{msg ?? 'ミラモンの「機械の修理」の力で、こわれた所を調べよう。'}</div>
          <Btn variant="gold" size="big" onClick={start} testId="btn-start-machine">③ 起動！</Btn>
        </div>
      </div>
    </Frame>
  );
}

function PartArt({ p, spinning }: { p: Part; spinning: boolean }) {
  if (p.kind === 'gear') {
    return (
      <svg viewBox="0 0 100 100" width="100%" height="100%" style={{ transform: `rotate(${p.state * 90}deg)`, transition: 'transform 0.25s', animation: spinning ? 'spin 1.2s linear infinite' : 'none' }}>
        <g stroke="#1d2b53" strokeWidth="5" strokeLinejoin="round">
          {Array.from({ length: 8 }).map((_, i) => <rect key={i} x="43" y="6" width="14" height="18" rx="3" fill="#ffd23f" transform={`rotate(${i * 45} 50 50)`} />)}
          <circle cx="50" cy="50" r="30" fill="#ffd23f" />
          <circle cx="50" cy="50" r="10" fill="#fff" />
          <path d="M50 24 L58 36 H42 Z" fill="#e94b3c" />
        </g>
        {!spinning && <path d="M50 0 L58 10 H42 Z" fill="#1d2b53" transform={`rotate(${-p.state * 90} 50 50)`} opacity="0.5" />}
      </svg>
    );
  }
  if (p.kind === 'bolt') {
    return (
      <svg viewBox="0 0 100 100" width="100%" height="100%">
        <g stroke="#1d2b53" strokeWidth="5" strokeLinejoin="round">
          <rect x="30" y={20 + (p.goal - p.state) * 8} width="40" height="40" rx="6" fill="#c9d2e6" />
          <rect x="44" y="56" width="12" height="34" fill="#8a93ab" />
        </g>
        <text x="50" y="98" textAnchor="middle" fontSize="16" fontWeight="900" fill="#1d2b53">{p.state}/{p.goal}</text>
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 100 100" width="100%" height="100%">
      <g stroke="#1d2b53" strokeWidth="5" strokeLinejoin="round">
        <rect x="56" y="34" width="30" height="32" rx="6" fill="#4a5f8f" />
        <path d={p.state ? 'M10 50 H58' : 'M10 50 Q30 50 34 80'} fill="none" stroke="#e94b3c" strokeWidth="9" />
        <rect x={p.state ? 46 : 26} y={p.state ? 42 : 74} width="16" height="16" rx="3" fill="#ffd23f" />
      </g>
    </svg>
  );
}

// ---------------------------------------------------------------- GROW
export function GrowGame({ onSuccess, onExit, helper }: MiniProps) {
  const [water, setWater] = useState(30);
  const [cloud, setCloud] = useState(false);
  const [growth, setGrowth] = useState(0);
  const [tip, setTip] = useState('水やりをして、土のしめり気を「ちょうどいい」にしよう。');
  const raf = useRef<number | null>(null);
  const done = growth >= 100;
  useEffect(() => {
    let last = performance.now();
    let cloudT = 0;
    const loop = (t: number) => {
      const dt = Math.min(0.05, (t - last) / 1000);
      last = t;
      cloudT += dt;
      if (cloudT > 4.5) { cloudT = 0; setCloud(true); }
      setWater((w) => Math.max(0, w - dt * 4.5));
      setGrowth((gr) => {
        if (gr >= 100) return gr;
        return gr;
      });
      raf.current = requestAnimationFrame(loop);
    };
    raf.current = requestAnimationFrame(loop);
    return () => { if (raf.current) cancelAnimationFrame(raf.current); };
  }, []);
  const good = water >= 40 && water <= 80;
  useEffect(() => {
    if (done) return;
    const id = window.setInterval(() => {
      if (good && !cloud) setGrowth((g) => Math.min(100, g + 4));
    }, 150);
    return () => window.clearInterval(id);
  }, [good, cloud, done]);
  useEffect(() => {
    if (water > 80) setTip('水が多すぎ！ 根っこが苦しそう。少し待とう。');
    else if (water < 40) setTip('土がかわいてきた。水やりをしよう！');
    else if (cloud) setTip('雲が太陽をかくしている！ 雲をタップしてどかそう。');
    else setTip('いい感じ！ アグリモンの力でぐんぐん育っているよ。');
  }, [water, cloud]);
  const stage = growth < 30 ? 0 : growth < 65 ? 1 : growth < 100 ? 2 : 3;
  return (
    <Frame title="芽を育てよう" help="水やり ＋ 太陽 ＋ ミラモンの力で、芽を花まで育てよう！" theme="farm" helper={helper} hint="しめり気メーターを緑のはんいに保つのがコツ。雲が来たらタップ！" onExit={onExit} done={done} doneText="大きく育った！" onDone={onSuccess} testId="mg-grow">
      <div style={{ display: 'flex', alignItems: 'center', gap: 40 }}>
        <div style={{ position: 'relative', width: 560, height: 470 }}>
          <div onClick={() => { if (cloud) { setCloud(false); sfx('ok'); } }} data-testid="sun" style={{ position: 'absolute', right: 40, top: 0, width: 130, height: 130, borderRadius: '50%', background: 'radial-gradient(circle,#fff6b0,#ffd23f 60%,#f5a800)', border: '5px solid #1d2b53', boxShadow: cloud ? 'none' : '0 0 40px #ffe680' }} />
          {cloud && <div onClick={() => { setCloud(false); sfx('ok'); }} data-testid="cloud" style={{ position: 'absolute', right: 10, top: 30, width: 200, height: 90, cursor: 'pointer', zIndex: 5 }}>
            <svg viewBox="0 0 200 90" width="200" height="90"><path d="M30 80 Q0 80 10 55 Q15 30 45 38 Q55 5 95 15 Q125 0 140 30 Q180 25 185 55 Q195 82 165 80 Z" fill="#fff" stroke="#1d2b53" strokeWidth="6" strokeLinejoin="round" /></svg>
          </div>}
          <svg viewBox="0 0 300 300" width="420" height="420" style={{ position: 'absolute', left: 40, bottom: 0, pointerEvents: 'none' }}>
            <g stroke="#1d2b53" strokeWidth="6" strokeLinejoin="round">
              <path d={`M150 ${200 - stage * 40} V230`} fill="none" stroke="#2f8a45" strokeWidth="10" />
              {stage >= 0 && <path d={`M150 ${215 - stage * 20} Q120 ${195 - stage * 20} 108 ${205 - stage * 20} Q125 ${222 - stage * 20} 150 ${215 - stage * 20}`} fill="#6fcf5a" />}
              {stage >= 1 && <path d={`M150 ${190 - stage * 25} Q185 ${165 - stage * 25} 198 ${178 - stage * 25} Q178 ${200 - stage * 25} 150 ${190 - stage * 25}`} fill="#6fcf5a" />}
              {stage >= 2 && <path d="M150 120 Q115 98 100 112 Q118 132 150 124" fill="#8fdc6a" />}
              {stage >= 3 && <g>{[0, 72, 144, 216, 288].map((a) => <ellipse key={a} cx="150" cy="58" rx="16" ry="26" fill="#ff8fb1" transform={`rotate(${a} 150 80)`} />)}<circle cx="150" cy="80" r="16" fill="#ffd23f" /></g>}
              <path d="M70 230 H230 L215 290 H85 Z" fill="#e0733a" />
              <rect x="62" y="218" width="176" height="22" rx="8" fill="#c0673a" />
              <ellipse cx="150" cy="226" rx="78" ry="8" fill={water > 40 ? '#6b4226' : '#a47a48'} stroke="none" />
            </g>
          </svg>
        </div>
        <div className="col" style={{ width: 360 }}>
          <div className="panel">
            <div className="meter">しめり気<div className="bar"><div style={{ width: `${Math.min(100, water)}%`, background: good ? 'linear-gradient(90deg,#6fe08a,#2fb04f)' : water > 80 ? '#5ab8ff' : '#e0a052' }} /><div className="goal" style={{ left: '40%' }} /><div className="goal" style={{ left: '80%' }} /></div></div>
            <div className="meter" style={{ marginTop: 12 }}>成長<div className="bar"><div style={{ width: `${growth}%`, background: 'linear-gradient(90deg,#ffe680,#ffb300)' }} /></div></div>
            <div style={{ marginTop: 12, fontSize: 17, fontWeight: 800, minHeight: 52 }}>{tip}</div>
          </div>
          <Btn variant="blue" icon="drop" onClick={() => { setWater((w) => Math.min(110, w + 18)); sfx('click'); }} testId="btn-water">水やり</Btn>
        </div>
      </div>
    </Frame>
  );
}

// ---------------------------------------------------------------- CARRY
const PARCELS = [
  { id: 'veg', label: '野菜', icon: 'leaf', to: 'shop', hint: 'お店で売る・傷みやすい', urgent: true },
  { id: 'book', label: '本', icon: 'book', to: 'school', hint: '学校で使う' },
  { id: 'tool', label: '工具', icon: 'wrench', to: 'lab', hint: '研究所で使う' },
];
const PLACES = [
  { id: 'shop', label: 'ミラマート', icon: 'shop', color: '#ffd23f' },
  { id: 'school', label: 'ミラタウン学校', icon: 'home', color: '#ff8fb1' },
  { id: 'lab', label: 'ミラモン研究所', icon: 'lab', color: '#7fe3ff' },
];

export function CarryGame({ onSuccess, onExit, helper }: MiniProps) {
  const [held, setHeld] = useState<string | null>(null);
  const [done, setDone] = useState<string[]>([]);
  const [msg, setMsg] = useState('荷物をタップして持ち、届け先をタップしよう。');
  const [shake, setShake] = useState<string | null>(null);
  const [fly, setFly] = useState<string | null>(null);
  const urgentLeft = PARCELS.find((x) => 'urgent' in x && x.urgent && !done.includes(x.id));
  const deliver = (place: string) => {
    if (!held) { setMsg('先に荷物を1つ選んでね。'); return; }
    const p = PARCELS.find((x) => x.id === held)!;
    if (urgentLeft && urgentLeft.id !== p.id) {
      // thinking step: which parcel first? perishable food goes first (no penalty, just the reason)
      sfx('ng'); setShake(place); setTimeout(() => setShake(null), 400);
      setMsg(`ちょっと待って！ ${urgentLeft.label}は傷みやすいから、先に運ぼう。`);
      return;
    }
    if (p.to === place) {
      sfx('get');
      setFly(place); setTimeout(() => setFly(null), 600);
      setDone((d) => [...d, p.id]);
      setHeld(null);
      setMsg(`${p.label}を届けた！${'urgent' in p && p.urgent ? ' 傷む前に間に合ったね。' : ''}`);
    } else {
      sfx('ng');
      setShake(place);
      setTimeout(() => setShake(null), 400);
      setMsg(`${p.label}は「${p.hint}」ものだよ。どこに届けるとよさそう？`);
    }
  };
  return (
    <Frame title="荷物を届けよう" help="ミラモンの「運ぶ力」で、荷物を正しい場所へ！ どれから運ぶ？" theme="town" helper={helper} hint="傷みやすい物から先に。届け先は「何に使うか」から考えよう。" onExit={onExit} done={done.length === 3} doneText="ぜんぶ届けた！" onDone={onSuccess} testId="mg-carry">
      <div className="col" style={{ alignItems: 'center', gap: 28 }}>
        <div className="row" style={{ gap: 24 }}>
          {PARCELS.map((p) => (
            <div key={p.id} data-testid={`parcel-${p.id}`} onClick={() => { if (!done.includes(p.id)) { setHeld(p.id); sfx('click'); } }}
              className={`card click ${held === p.id ? 'sel' : ''}`} style={{ width: 200, textAlign: 'center', opacity: done.includes(p.id) ? 0.35 : 1 }}>
              <svg viewBox="0 0 48 48" width="110" height="110"><path d="M6 16 L24 8 L42 16 V34 L24 42 L6 34 Z" fill="#e0a052" stroke="#1d2b53" strokeWidth="3" strokeLinejoin="round" /><path d="M6 16 L24 24 L42 16 M24 24 V42" fill="none" stroke="#1d2b53" strokeWidth="3" /></svg>
              <div style={{ position: 'absolute', top: 50, left: '50%', transform: 'translateX(-50%)' }}><Icon name={p.icon} size={38} /></div>
              <div style={{ fontWeight: 900, fontSize: 22 }}>{p.label}</div>
              <div className="chip">{p.hint}</div>
              {'urgent' in p && p.urgent && !done.includes(p.id) && <div className="chip" style={{ background: '#ffb3a8', marginTop: 4 }} data-testid="parcel-urgent">いそぎ</div>}
            </div>
          ))}
        </div>
        <div style={{ fontSize: 22, fontWeight: 900, background: '#fff8e7', border: '4px solid #1d2b53', borderRadius: 16, padding: '6px 20px' }}>{msg}</div>
        <div className="row" style={{ gap: 30 }}>
          {PLACES.map((pl) => (
            <div key={pl.id} data-testid={`place-${pl.id}`} onClick={() => deliver(pl.id)} className="card click" style={{ width: 230, textAlign: 'center', background: pl.color, animation: shake === pl.id ? 'shake 0.35s' : 'none' }}>
              <Icon name={pl.icon} size={80} />
              {fly === pl.id && <div className="carry-drop" aria-hidden><Icon name="box" size={44} /></div>}
              <div style={{ fontWeight: 900, fontSize: 21 }}>{pl.label}</div>
              <div style={{ fontSize: 15, fontWeight: 800 }}>届いた：{PARCELS.filter((p) => p.to === pl.id && done.includes(p.id)).length}/1</div>
            </div>
          ))}
        </div>
        {helper && held && <MonImg id={helper} style={{ height: 90, position: 'absolute', right: 40, bottom: 30, animation: 'floaty 0.8s infinite' }} />}
      </div>
    </Frame>
  );
}
