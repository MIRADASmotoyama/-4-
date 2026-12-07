// Original procedural sound (WebAudio). No external audio files → no licensing issues.
import { store } from './store';

let ctx: AudioContext | null = null;
let master: GainNode | null = null;
let bgmGain: GainNode | null = null;
let bgmTimer: number | null = null;
let currentBgm: string | null = null;

function ac() {
  if (typeof window === 'undefined') return null;
  if (!ctx) {
    const C = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!C) return null;
    ctx = new C();
    master = ctx.createGain();
    master.connect(ctx.destination);
    bgmGain = ctx.createGain();
    bgmGain.connect(master);
  }
  return ctx;
}

/** Must be called from a user gesture (iPad Safari). */
export function unlockAudio() {
  const c = ac();
  if (c && c.state === 'suspended') void c.resume();
  applyVolume();
}

export function applyVolume() {
  const st = store.get().settings;
  if (master) master.gain.value = st.mute ? 0 : 1;
  if (bgmGain) bgmGain.gain.value = st.bgm * 0.22;
}

function tone(freq: number, dur: number, type: OscillatorType, vol: number, when = 0, dest?: AudioNode, slide?: number) {
  const c = ac();
  if (!c || !master) return;
  const t = c.currentTime + when;
  const o = c.createOscillator();
  const g = c.createGain();
  o.type = type;
  o.frequency.setValueAtTime(freq, t);
  if (slide) o.frequency.exponentialRampToValueAtTime(slide, t + dur);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(vol, t + 0.015);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g);
  g.connect(dest ?? master);
  o.start(t);
  o.stop(t + dur + 0.05);
}

export type Sfx = 'tick' | 'click' | 'ok' | 'ng' | 'get' | 'clue' | 'levelup' | 'fanfare' | 'step' | 'link' | 'evolve' | 'open';

export function sfx(name: Sfx) {
  const st = store.get().settings;
  if (st.mute || st.se <= 0) return;
  const v = st.se * 0.25;
  switch (name) {
    case 'tick': tone(880, 0.05, 'triangle', v * 0.4); break;
    case 'click': tone(660, 0.07, 'triangle', v * 0.7); break;
    case 'open': tone(520, 0.08, 'triangle', v * 0.6); tone(780, 0.1, 'triangle', v * 0.6, 0.06); break;
    case 'ok': tone(660, 0.1, 'square', v * 0.35); tone(990, 0.16, 'square', v * 0.35, 0.08); break;
    case 'ng': tone(300, 0.18, 'sawtooth', v * 0.3, 0, undefined, 200); break;
    case 'get': [784, 988, 1318].forEach((f, i) => tone(f, 0.12, 'triangle', v * 0.6, i * 0.07)); break;
    case 'clue': [988, 1318, 1568].forEach((f, i) => tone(f, 0.12, 'sine', v * 0.7, i * 0.06)); break;
    case 'levelup': [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.16, 'square', v * 0.3, i * 0.09)); break;
    case 'fanfare': [523, 523, 659, 784, 659, 784, 1046].forEach((f, i) => tone(f, i === 6 ? 0.6 : 0.16, 'square', v * 0.3, i * 0.13)); break;
    case 'step': tone(140, 0.04, 'triangle', v * 0.15); break;
    case 'link': tone(400, 0.6, 'sine', v * 0.5, 0, undefined, 1200); tone(800, 0.6, 'sine', v * 0.3, 0.1, undefined, 1600); break;
    case 'evolve': for (let i = 0; i < 8; i++) tone(400 + i * 120, 0.12, 'triangle', v * 0.4, i * 0.08); break;
  }
}

// --- tiny generative BGM (pentatonic loops) ---
const SCALES: Record<string, number[]> = {
  town: [523, 587, 659, 784, 880, 1046],
  forest: [440, 494, 587, 659, 740, 880],
  field: [587, 659, 740, 880, 988, 1175],
  cave: [330, 392, 440, 494, 587, 659],
  title: [523, 659, 784, 880, 1046, 1175],
};

export function playBgm(name: keyof typeof SCALES | null) {
  if (name === currentBgm) return;
  stopBgm();
  currentBgm = name;
  if (!name) return;
  const c = ac();
  if (!c || !bgmGain) return;
  applyVolume();
  const scale = SCALES[name];
  let step = 0;
  const bass = [0, 0, 3, 3, 4, 4, 2, 2];
  const pattern = [0, 2, 4, 2, 5, 4, 2, 1, 0, 2, 3, 4, 3, 2, 1, 2];
  const beat = name === 'cave' ? 0.42 : 0.3;
  const tick = () => {
    if (!ctx || !bgmGain || currentBgm !== name) return;
    const st = store.get().settings;
    if (!st.mute && st.bgm > 0) {
      const n = pattern[step % pattern.length];
      if (step % 2 === 0 || Math.random() > 0.35) tone(scale[n], beat * 0.9, 'triangle', 0.35, 0, bgmGain);
      if (step % 4 === 0) tone(scale[bass[(step / 4) % bass.length]] / 4, beat * 3.6, 'sine', 0.5, 0, bgmGain);
    }
    step++;
  };
  bgmTimer = window.setInterval(tick, beat * 1000);
}

export function stopBgm() {
  if (bgmTimer) window.clearInterval(bgmTimer);
  bgmTimer = null;
  currentBgm = null;
}
