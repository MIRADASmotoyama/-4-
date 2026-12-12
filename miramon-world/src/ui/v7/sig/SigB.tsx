// v7 signature boards: ロジモン（ふたりの配送隊）・キュアモン（島の支援センター）・ドロモン（見えない原因を撮影せよ）.
// Load cards onto vehicles, tap roads to make each route (arrival times update live), or fly a drone one cell at a time.
/* eslint-disable @typescript-eslint/no-explicit-any */
import { useState } from 'react';
import { Art } from '../../components/Art';
import { Icon } from '../../components/Icon';
import type { SigCase, SigResult } from '../../../core/v7/sig7';
import type { PlayProps, SigModule } from './Sig7';
import { prop } from '../theme7';

// ---------------------------------------------------------------- transport (logi / cure)
const LOAD_NAME: Record<string, string> = { coldA: '冷やす食品', normalA: 'ふつうの食品', normalB: '日用品', water: '水', hygiene: '衛生用品', cold: '保冷指定の箱' };
const loadLabel = (l: any) => `${LOAD_NAME[l.id] ?? l.id} ${l.size}箱`;
const vehName = (mon: string, v: any, i: number) => (mon === 'cure' ? (v.cold ? '保冷船' : '通常の船') : `車${'AB'[i]}（${v.cold ? '冷蔵' : '常温'}）`);
const edgeAt = (c: SigCase, a: string, b: string) => (c.edges as [string, string, number][]).find((e) => (e[0] === a && e[1] === b) || (e[0] === b && e[1] === a));
function nodesOf(c: SigCase): string[] {
  const s = new Set<string>([c.start]);
  for (const e of c.edges as [string, string, number][]) { s.add(e[0]); s.add(e[1]); }
  for (const l of c.loads) s.add(l.to);
  return [...s];
}
function arrivals(c: SigCase, path: string[]) {
  const t: Record<string, number> = {};
  let now = 0;
  for (let j = 1; j < path.length; j++) { const e = edgeAt(c, path[j - 1], path[j]); if (!e) break; now += e[2]; if (t[path[j]] === undefined) t[path[j]] = now; }
  return t;
}

function TransportPlay({ c, plan, set, mon }: PlayProps) {
  const [sel, setSel] = useState<string | null>(null);
  const [veh, setVeh] = useState(0);
  const nodes = nodesOf(c);
  const W = 560, H = 230;
  const pos = Object.fromEntries(nodes.map((n, i) => [n, i === 0 ? { x: 70, y: H / 2 } : { x: 220 + ((i - 1) % 2) * 0 + (i - 1) * 150, y: i % 2 ? 60 : H - 60 }]));
  const assigned = (id: string) => plan.vehicles.findIndex((v: any) => v.cargo.includes(id));
  const loadOn = (vi: number) => {
    if (!sel) return setVeh(vi);
    const vs = plan.vehicles.map((v: any) => ({ ...v, cargo: v.cargo.filter((x: string) => x !== sel) }));
    vs[vi].cargo = [...vs[vi].cargo, sel];
    set({ vehicles: vs }); setSel(null); setVeh(vi);
  };
  const path: string[] = plan.vehicles[veh].path;
  const last = path[path.length - 1];
  const tapNode = (n: string) => {
    const vs = plan.vehicles.map((v: any) => ({ ...v }));
    if (n === last && path.length > 1) vs[veh].path = path.slice(0, -1);
    else if (edgeAt(c, last, n)) vs[veh].path = [...path, n];
    else return;
    set({ vehicles: vs });
  };
  const used = (vi: number) => plan.vehicles[vi].cargo.reduce((s: number, id: string) => s + (c.loads.find((l: any) => l.id === id)?.size ?? 0), 0);
  return (
    <div className="g7-trans" data-testid="g7-transport">
      <div className="g7-loads">
        <b>{mon === 'cure' ? '医療担当者からの依頼' : '届ける荷物'}</b>
        {c.loads.map((l: any) => {
          const vi = assigned(l.id);
          const eta = vi >= 0 ? arrivals(c, plan.vehicles[vi].path)[l.to] : undefined;
          return (
            <button key={l.id} type="button" className={`b7-card ${sel === l.id ? 'sel' : ''} ${vi >= 0 ? 'placed' : ''}`} data-testid={`g7-load-${l.id}`} onClick={() => setSel(sel === l.id ? null : l.id)}>
              <Art slot={prop(mon === 'cure' ? 'cure' : 'logi', l.cold ? (mon === 'cure' ? 'medical_box' : 'frozen_crate') : mon === 'cure' ? 'supply_bag' : 'wooden_crate')} size={34} />
              {loadLabel(l)} → {l.to}<small>{l.cold ? '冷やして運ぶ・' : ''}時刻{l.deadline}まで{vi >= 0 ? `・${vehName(mon, c.vehicles[vi], vi)}${eta !== undefined ? `で時刻${eta}に着く` : '（道がまだ）'}` : ''}</small>
            </button>
          );
        })}
        <small className="muted">荷物をタップ → 乗り物をタップで積む。</small>
      </div>
      <div className="g7-vehs">
        {c.vehicles.map((v: any, vi: number) => (
          <button key={vi} type="button" className={`g7-veh ${veh === vi ? 'cur' : ''} ${used(vi) > v.capacity ? 'over' : ''}`} data-testid={`g7-veh-${vi}`} onClick={() => loadOn(vi)}>
            {mon === 'logi' && !v.cold ? <Icon name="truck" size={46} /> : <Art slot={mon === 'cure' ? prop('cure', v.cold ? 'medical_box' : 'supply_bag') : prop('logi', 'refrigerated_truck')} size={46} />}
            <b>{vehName(mon, v, vi)}</b><small>積める量 {used(vi)} / {v.capacity}</small>
            <span>{plan.vehicles[vi].cargo.map((id: string) => LOAD_NAME[id] ?? id).join('・') || '（からっぽ）'}</span>
            <span className="route">道：{plan.vehicles[vi].path.join('→')}</span>
          </button>
        ))}
      </div>
      <div className="g7-map">
        <small className="muted">{vehName(mon, c.vehicles[veh], veh)}の道を作ろう：となりの場所をタップ（最後の場所をタップで一つもどる）</small>
        <svg viewBox={`0 0 ${W} ${H}`} className="b7-svg" aria-hidden>
          {(c.edges as [string, string, number][]).map((e, i) => {
            const p = pos[e[0]], q = pos[e[1]];
            const on = path.some((x, j) => j > 0 && ((path[j - 1] === e[0] && x === e[1]) || (path[j - 1] === e[1] && x === e[0])));
            return <g key={i}><line x1={p.x} y1={p.y} x2={q.x} y2={q.y} className={on ? 'on' : ''} /><text x={(p.x + q.x) / 2} y={(p.y + q.y) / 2 - 6} className="cost">{e[2]}</text></g>;
          })}
        </svg>
        {nodes.map((n, i) => <button key={n} type="button" className={`b7-node ${path.includes(n) ? 'in' : ''} ${n === last ? 'cur' : ''} ${edgeAt(c, last, n) ? 'next' : ''}`} style={{ left: `${(pos[n].x / W) * 100}%`, top: `${(pos[n].y / H) * 100}%` }} data-testid={`g7-node-${i}`} onClick={() => tapNode(n)}>{n}</button>)}
      </div>
    </div>
  );
}
const REASON: Record<string, string> = { cold: '冷やす荷物が、冷やせない乗り物に積まれているよ。', capacity: '積める量をこえている乗り物があるよ。', road: 'つながっていない道を通ろうとしているよ。', start: '出発は港（倉庫）からだよ。', dup: '同じ荷物を2回積んでいるよ。', plan: '乗り物の作戦がそろっていないよ。' };
const transportHint = (c: SigCase, _p: any, r: SigResult) => {
  if (r.reason && r.reason !== 'late') return REASON[r.reason as string] ?? '作戦を見直そう。';
  const d = (r.delivered ?? {}) as Record<string, number>;
  const late = c.loads.find((l: any) => d[l.id] === undefined || d[l.id] > l.deadline);
  return late ? `${loadLabel(late)}が${d[late.id] === undefined ? '届いていない' : `時刻${d[late.id]}に着いて、期限の${late.deadline}をすぎた`}よ。積む乗り物か、通る道を変えてみよう。` : '期限をもう一度見よう。';
};
const transport = (title: string): SigModule => ({
  rules: (c) => [`${title}：全部の荷物を、期限の時刻までに届けよう。`, '乗り物には積める量があるよ。冷やす荷物は冷やせる乗り物だけ。', `道の数字は、かかる時間。${c.edges.length < 3 ? '今日は通れない道があるよ！' : '別のルートでもいいよ。'}`],
  init: (c) => ({ vehicles: c.vehicles.map(() => ({ cargo: [], path: [c.start] })) }),
  complete: (c, p) => c.loads.every((l: any) => p.vehicles.some((v: any) => v.cargo.includes(l.id))) && p.vehicles.every((v: any) => !v.cargo.length || v.path.length > 1),
  Play: TransportPlay,
  hint: transportHint,
  success: '',
});
const logi: SigModule = { ...transport('ふたりの配送隊'), success: '温度・積める量・道・期限、全部を考えて届けられたね！ トラックが走っていく！' };
const cure: SigModule = { ...transport('島の支援センター'), success: '診療所の依頼どおりに、期限までに届けられたね。島のみんなが安心したよ。' };

// ---------------------------------------------------------------- dro
const SPOT: Record<string, string> = { '2,0': '橋', '2,2': '川', '0,2': '塔' };
function droState(c: SigCase, actions: any[]) {
  let pos = [0, 0]; let battery = c.battery; const photos: string[] = []; let charged = false;
  for (const a of actions) {
    if (a.type === 'move') { pos = a.to; battery--; }
    else if (a.type === 'scan') { photos.push(pos.join(',')); battery--; }
    else if (a.type === 'charge') { battery = Math.min(c.battery, battery + c.charge); charged = true; }
  }
  return { pos, battery, photos, charged, key: pos.join(',') };
}
function DroPlay({ c, plan, set }: PlayProps) {
  const st = droState(c, plan.actions);
  const home = Math.abs(st.pos[0]) + Math.abs(st.pos[1]);
  const push = (a: any) => set({ actions: [...plan.actions, a] });
  const canScan = c.required.includes(st.key) && !st.photos.includes(st.key) && st.battery > 0;
  const canCharge = c.pad === st.key && !st.charged;
  return (
    <div className="g7-dro" data-testid="g7-dro">
      <div className="g7-grid4">
        {[0, 1, 2, 3].flatMap((y) => [0, 1, 2, 3].map((x) => {
          const k = `${x},${y}`;
          const adj = Math.abs(x - st.pos[0]) + Math.abs(y - st.pos[1]) === 1 && !c.blocked.includes(k) && st.battery > 0;
          return (
            <button key={k} type="button" disabled={!adj} className={`g7-cell ${c.blocked.includes(k) ? 'blocked' : ''} ${adj ? 'next' : ''} ${k === st.key ? 'here' : ''} ${c.required.includes(k) ? 'need' : ''}`} data-testid={`g7-cell-${x}-${y}`} onClick={() => push({ type: 'move', to: [x, y] })}>
              {k === '0,0' && <small>基地</small>}
              {SPOT[k] && <small>{SPOT[k]}{c.required.includes(k) ? '（撮る）' : ''}{st.photos.includes(k) ? ' 📷' : ''}</small>}
              {c.pad === k && <Art slot={prop('dro', 'landing_pad')} size={34} />}
              {c.blocked.includes(k) && <small>飛行禁止</small>}
              {k === st.key && <Art slot={prop('dro', 'drone')} size={46} className="g7-drone" />}
            </button>
          );
        }))}
      </div>
      <div className="g7-side">
        <div className="g7-batt" data-testid="g7-dro-battery"><Art slot={prop('dro', 'battery')} size={36} />電池 {st.battery} / {c.battery}</div>
        <small className={home > st.battery ? 'bad' : 'muted'} data-testid="g7-dro-home">基地まで最短 {home}マス（電池{home}）{home > st.battery ? '・このままでは帰れない！' : ''}</small>
        <button type="button" className="btn" disabled={!canScan} onClick={() => push({ type: 'scan' })} data-testid="g7-scan"><Art slot={prop('dro', 'camera')} size={28} />ここを撮影（電池1）</button>
        {c.pad && <button type="button" className="btn" disabled={!canCharge} onClick={() => push({ type: 'charge' })} data-testid="g7-charge-pad">充電パッドで充電（+{c.charge}・1回だけ）</button>}
        <button type="button" className="btn small" disabled={!plan.actions.length} onClick={() => set({ actions: plan.actions.slice(0, -1) })} data-testid="g7-back">一つもどす</button>
        <div className="g7-photos" data-testid="g7-photos">写真：{st.photos.length ? st.photos.map((k) => SPOT[k] ?? k).join('・') : 'まだない'}</div>
      </div>
    </div>
  );
}
const dro: SigModule = {
  rules: (c) => [`${c.required.map((k: string) => SPOT[k]).join('と')}を撮影して、基地に帰ろう。`, '1マス動くと電池1、撮影も電池1。上下左右に1マスずつ。飛行禁止のマスには入れない。', c.pad ? `とちゅうの充電パッドで1回だけ +${c.charge} できる（電池は最大${c.battery}）。` : 'ゆるされた場所だけを飛ぶよ。'],
  init: () => ({ actions: [] }),
  complete: (c, p) => { const s = droState(c, p.actions); return p.actions.length > 0 && (s.key === '0,0' || s.battery <= 0); },
  Play: DroPlay,
  hint: (c, p) => {
    const s = droState(c, p.actions);
    const miss = c.required.filter((k: string) => !s.photos.includes(k));
    if (miss.length) return `${miss.map((k: string) => SPOT[k]).join('・')}の写真がまだだよ。着いたら「撮影」を押そう。`;
    if (s.key !== '0,0') return '基地に帰れなかったよ。電池が半分になる前に、帰り道の電池を考えよう。充電パッドも使えるかな？';
    return '作戦を見直そう。';
  },
  success: '必要な写真を撮って、電池をのこして基地に帰れたね！ 写真は推理ボードの証拠になるよ。',
};

export const SIG_B: Record<string, SigModule> = { logi, cure, dro };
