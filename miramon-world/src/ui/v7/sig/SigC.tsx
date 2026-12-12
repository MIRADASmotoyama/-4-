// v7 signature boards: シードモン（気候に負けない種）・フリズモン（冷蔵リレー）・ギアモン（流れる工場）・コインモン（小さなお店の経営）・
// リンクモン（途切れない通信網）. All numbers are fictional model values from the pack.
/* eslint-disable @typescript-eslint/no-explicit-any */
import { useState } from 'react';
import { Art } from '../../components/Art';
import type { SigCase } from '../../../core/v7/sig7';
import type { PlayProps, SigModule } from './Sig7';
import { prop } from '../theme7';

const sum = (v: number[]) => v.reduce((a, b) => a + b, 0);

// ---------------------------------------------------------------- seed
const VAR = ['品種A', '品種B', '品種C'];
const WEATHER = ['ふつうの年', '日照りの年', '寒い年'];
const counts = (cells: (number | null)[]) => [0, 1, 2].map((v) => cells.filter((x) => x === v).length);
function SeedPlay({ c, plan, set, result }: PlayProps) {
  const [bag, setBag] = useState(0);
  const n = counts(plan.cells);
  const yields = c.targets.map((_: number, j: number) => sum(n.map((k, i) => k * c.yields[i][j])));
  const done = plan.cells.every((x: number | null) => x !== null);
  return (
    <div className="g7-seed" data-testid="g7-seed">
      <div className="g7-table">
        <b>とれる量の表（1マスあたり）</b>
        <table><thead><tr><th />{WEATHER.map((w) => <th key={w}>{w}</th>)}</tr></thead>
          <tbody>{VAR.map((v, i) => <tr key={v}><th>{v}</th>{c.yields[i].map((y: number, j: number) => <td key={j}>{y}</td>)}</tr>)}</tbody></table>
        <small className="muted">どの品種にも、苦手な天気があるよ。</small>
      </div>
      <div className="g7-bags">
        {VAR.map((v, i) => <button key={v} type="button" className={`b7-chip ${bag === i ? 'on' : ''}`} aria-pressed={bag === i} data-testid={`g7-bag-${i}`} onClick={() => setBag(i)}><Art slot={prop('seed', 'seed_packets')} size={28} />{v}</button>)}
      </div>
      <div className="g7-plots">
        {plan.cells.map((x: number | null, i: number) => (
          <button key={i} type="button" className={`g7-plot ${x !== null ? 'v' + x : ''}`} data-testid={`g7-plot-${i}`} onClick={() => { const cells = [...plan.cells]; cells[i] = cells[i] === bag ? null : bag; set({ cells }); }}>
            <Art slot={prop('seed', x === null ? 'soil_plot' : 'seed_tray')} size={56} /><span>{x === null ? 'まだ' : VAR[x]}</span>
          </button>
        ))}
      </div>
      <div className="g7-yields" data-testid="g7-yields">
        {WEATHER.map((w, j) => (
          <div key={w} className={`g7-yield ${done && yields[j] >= c.targets[j] ? 'good' : done ? 'bad' : ''}`}>
            <b>{w}</b>
            <div className="b7-meter"><i style={{ width: `${Math.min(100, (yields[j] / (c.targets[j] * 1.5)) * 100)}%` }} /><em style={{ left: `${(1 / 1.5) * 100}%` }} /><span>{done || result ? yields[j] : '?'} / 目標 {c.targets[j]}</span></div>
          </div>
        ))}
      </div>
    </div>
  );
}
const seed: SigModule = {
  rules: (c) => [`${c.plots}マスの畑に、1マス1品種ずつ植えよう。`, `ふつう・日照り・寒い、どの年でも ${c.targets[0]} 以上とれる畑をめざそう。`, '平均だけでなく、いちばん悪い年の量をくらべよう。'],
  init: (c) => ({ cells: Array.from({ length: c.plots }, () => null) }),
  complete: (_c, p) => p.cells.every((x: number | null) => x !== null),
  toInput: (_c, p) => ({ plots: counts(p.cells) }),
  Play: SeedPlay,
  hint: (c, p) => {
    const n = counts(p.cells);
    const y = c.targets.map((_: number, j: number) => sum(n.map((k, i) => k * c.yields[i][j])));
    const j = y.findIndex((v: number, k: number) => v < c.targets[k]);
    return j >= 0 ? `${WEATHER[j]}に${y[j]}しかとれないよ。${WEATHER[j]}に強い品種を表でさがして、まぜてみよう。` : '植え方を見直そう。';
  },
  success: 'いろんな品種をまぜて、どんな天気の年でも食べ物がとれる畑になったね！',
};

// ---------------------------------------------------------------- friz
const LEG = ['工場', '倉庫', 'トラック', 'お店'];
function frizStates(c: SigCase, plan: any) {
  let safe = true;
  return [0, 1, 2, 3].map((i) => { if (i < plan.at) safe = safe && plan.cool[i] && (i !== c.failed || plan.backup); return i < plan.at ? safe : null; });
}
function FrizPlay({ c, plan, set }: PlayProps) {
  const cost = (plan.backup ? 1 : 0) + plan.cool.filter(Boolean).length;
  const states = frizStates(c, plan);
  return (
    <div className="g7-friz" data-testid="g7-friz">
      <div className="g7-coins" data-testid="g7-cost">冷却コイン {cost} / {c.budget}</div>
      <div className="g7-relay">
        {LEG.map((l, i) => (
          <div key={l} className={`g7-leg ${i === plan.at ? 'cur' : ''} ${states[i] === false ? 'bad' : states[i] ? 'good' : ''}`} data-testid={`g7-leg-${i}`}>
            <Art slot={prop('friz', i === 2 ? 'refrigerated_truck' : i === 3 ? 'finish_gate' : i === 1 ? 'storage_shelf' : 'cooler')} size={56} />
            <b>{l}</b>
            {i === c.failed && <span className="g7-warn">⚠ 電源故障</span>}
            <label><input type="checkbox" disabled={i < plan.at} checked={plan.cool[i]} onChange={(e) => { const cool = [...plan.cool]; cool[i] = e.target.checked; set({ ...plan, cool }); }} data-testid={`g7-cool-${i}`} /> 冷却ON（コイン1）</label>
            {i === c.failed && <label><input type="checkbox" disabled={i < plan.at} checked={plan.backup} onChange={(e) => set({ ...plan, backup: e.target.checked })} data-testid="g7-backup" /> 予備電源（コイン1）</label>}
            {states[i] !== null && <span className="g7-box" data-testid={`g7-box-${i}`}><Art slot={prop('friz', 'ice_pack_crate')} size={30} />{states[i] ? '条件どおり' : '安全確認待ち'}</span>}
          </div>
        ))}
      </div>
      <div className="row" style={{ gap: 8 }}>
        {plan.at > 0 && <button type="button" className="btn small" onClick={() => set({ ...plan, at: plan.at - 1 })} data-testid="g7-back">一つもどす</button>}
        <div className="spacer" />
        {plan.at < 4 && <button type="button" className="btn blue" disabled={cost > c.budget} onClick={() => set({ ...plan, at: plan.at + 1 })} data-testid="g7-leg-go">箱を{LEG[plan.at]}から進める</button>}
      </div>
      <small className="muted">一度でも冷たさがとぎれた箱は「安全確認待ち」になり、あとで冷やしても元にはもどらないよ。</small>
    </div>
  );
}
const friz: SigModule = {
  rules: (c) => ['工場→倉庫→トラック→お店。どの区間でも冷やしたまま箱をわたそう。', `冷却コインは ${c.budget} 枚。区間ごとに冷却ONで1枚使う。`, c.failed >= 0 ? `今日は${LEG[c.failed]}の電源が故障中。予備電源も必要だよ。` : '今日はどの設備も正常だよ。'],
  init: () => ({ cool: [false, false, false, false], backup: false, at: 0 }),
  complete: (_c, p) => p.at === 4,
  toInput: (_c, p) => ({ cool: p.cool, backup: p.backup }),
  Play: FrizPlay,
  hint: (c, p) => {
    const i = [0, 1, 2, 3].find((k) => !p.cool[k] || (k === c.failed && !p.backup));
    if (i === undefined) return 'コインの数を見直そう。';
    return i === c.failed && p.cool[i] ? `${LEG[i]}は電源が故障しているから、冷却ONだけでなく予備電源も必要だよ。` : `${LEG[i]}で冷却がOFFだったよ。どの区間も冷やしつづけよう。`;
  },
  success: '最後まで冷やしたまま、新鮮な食べ物をお店に届けられたね！',
};

// ---------------------------------------------------------------- gear
const STAGE = ['組立', '検品', '梱包'];
function gearRun(c: SigCase, ups: number[], turns: number) {
  const cap = c.capacity.map((x: number, i: number) => x + (ups.includes(i) ? c.upgradeEffect[i] : 0));
  const queue = [0, 0, 0]; let shipped = 0; const rounds: { done: number[]; queue: number[]; shipped: number }[] = [];
  for (let t = 0; t < turns; t++) {
    queue[0] += c.input; const done: number[] = [];
    for (let j = 0; j < 3; j++) { const n = Math.min(queue[j], cap[j]); queue[j] -= n; done.push(n); if (j < 2) queue[j + 1] += n; else shipped += n; }
    rounds.push({ done, queue: [...queue], shipped });
  }
  return { cap, rounds, shipped };
}
function GearPlay({ c, plan, set }: PlayProps) {
  const cost = sum(plan.upgrades.map((i: number) => c.upgradeCost[i]));
  const run = gearRun(c, plan.upgrades, plan.turn);
  const last = run.rounds[run.rounds.length - 1];
  return (
    <div className="g7-gear" data-testid="g7-gear">
      <div className="g7-line">
        <div className="g7-in">原料 毎ターン {c.input}</div>
        {STAGE.map((s, i) => (
          <div key={s} className={`g7-machine ${last && last.queue[i] > 0 ? 'jam' : ''}`} data-testid={`g7-machine-${i}`}>
            <Art slot={prop('gear', i === 0 ? 'robot_arm' : i === 1 ? 'control_console' : 'work_station')} size={56} />
            <b>{s}</b><small>1ターンに {run.cap[i]} 個</small>
            {last && <span className="q">待ち {last.queue[i]}</span>}
            <button type="button" className={`b7-tool ${plan.upgrades.includes(i) ? 'on' : ''}`} disabled={plan.turn > 0} aria-pressed={plan.upgrades.includes(i)} data-testid={`g7-up-${i}`} onClick={() => set({ ...plan, upgrades: plan.upgrades.includes(i) ? plan.upgrades.filter((x: number) => x !== i) : [...plan.upgrades, i] })}>改良 +{c.upgradeEffect[i]}（費用{c.upgradeCost[i]}）</button>
          </div>
        ))}
        <div className="g7-out" data-testid="g7-shipped"><Art slot={prop('gear', 'conveyor')} size={44} />出荷 {run.shipped} / 目標 {c.target}</div>
      </div>
      <div className="row" style={{ gap: 8 }}>
        <span className={cost > c.budget ? 'bad' : ''} data-testid="g7-gear-cost">予算 {cost} / {c.budget}</span>
        <div className="spacer" />
        {plan.turn > 0 && <button type="button" className="btn small" onClick={() => set({ ...plan, turn: 0 })} data-testid="g7-back">ラインを止めて改良し直す</button>}
        {plan.turn < 3 && <button type="button" className="btn blue" disabled={cost > c.budget} onClick={() => set({ ...plan, turn: plan.turn + 1 })} data-testid="g7-turn-go">{plan.turn + 1}ターン目を動かす</button>}
      </div>
      <div className="g7-rounds">{run.rounds.map((r, t) => <span key={t}>{t + 1}ターン：{r.done.map((d, i) => `${STAGE[i]}${d}`).join('・')}</span>)}</div>
    </div>
  );
}
const gear: SigModule = {
  rules: (c) => [`組立→検品→梱包のラインを3ターン動かして、${c.target}個以上出荷しよう。検品は省略できないよ。`, `改良の予算は ${c.budget}。動かす前に改良を決めよう。`, '待ちがたまる工程が「つまっている所」だよ。'],
  init: () => ({ upgrades: [], turn: 0 }),
  complete: (_c, p) => p.turn === 3,
  toInput: (_c, p) => ({ upgrades: p.upgrades }),
  Play: GearPlay,
  hint: (c, p) => {
    const r = gearRun(c, p.upgrades, 3);
    const jam = r.cap.indexOf(Math.min(...r.cap));
    return `出荷は${r.shipped}個。いちばん少ない工程は「${STAGE[jam]}」（1ターンに${r.cap[jam]}個）だよ。ほかを速くしても、そこでつまるよ。`;
  },
  success: 'つまっている工程を見つけて改良できたね。品物がすいすい流れて出荷された！',
};

// ---------------------------------------------------------------- coin
function CoinPlay({ c, plan, set, result }: PlayProps) {
  return (
    <div className="g7-coin" data-testid="g7-coin">
      <div className="g7-shop">
        <Art slot={prop('coin', 'shop_badge')} size={64} />
        <div><b>今日のお店</b><small>商品 {c.stock}個（仕入れ 1個2ミラ × {c.stock} = 12ミラ）・お店の費用 2ミラ → 費用合計 {c.cost}ミラ</small></div>
      </div>
      <table className="g7-demand"><thead><tr><th>売る値段</th>{[3, 4, 5].map((p) => <th key={p}>{p}ミラ</th>)}</tr></thead>
        <tbody><tr><th>買いたい人（調べた数）</th>{c.demand.map((d: number, i: number) => <td key={i}>{d}人</td>)}</tr></tbody></table>
      <div className="row" style={{ gap: 8, justifyContent: 'center' }}>
        {[3, 4, 5].map((p) => <button key={p} type="button" className={`g7-tag ${plan.price === p ? 'on' : ''}`} aria-pressed={plan.price === p} data-testid={`g7-price-${p}`} onClick={() => set({ price: p })}><Art slot={prop('coin', 'coins')} size={30} />{p}ミラで売る</button>)}
      </div>
      {result && plan.price && (
        <div className="g7-receipt" data-testid="g7-receipt">
          <div className="g7-customers">{Array.from({ length: Number(result.sold) }, (_, i) => <span key={i} className="cust" style={{ animationDelay: `${i * 0.15}s` }}>🙂</span>)}</div>
          <div>売れた数 {String(result.sold)}個・売上 {String(result.revenue)}ミラ − 費用 {c.cost}ミラ = <b>利益 {String(result.profit)}ミラ</b>・売れのこり {String(result.remaining)}個</div>
          <small className="muted">利益だけでなく、何人に届いたかも大事。ここでの利益は親密度には関係しないよ。</small>
        </div>
      )}
    </div>
  );
}
const coin: SigModule = {
  rules: (c) => [`売上 − 費用 = 利益。めあては「利益 ${c.profitTarget}ミラ以上」と「${c.soldTarget}人以上に届ける」。`, '値段を上げると、買いたい人はへるよ。表を見て予想しよう。', 'このお店は練習用の架空のお店だよ。'],
  init: () => ({ price: null }),
  complete: (_c, p) => !!p.price,
  Play: CoinPlay,
  hint: (c, p, r) => (Number(r.profit) < c.profitTarget ? `利益が${String(r.profit)}ミラで、めあての${c.profitTarget}にとどかないよ。売れる数 × 値段 で売上を計算して、ほかの値段とくらべよう。` : `届いたのは${String(r.sold)}人で、めあての${c.soldTarget}人に足りないよ。値段を下げると買える人がふえるよ。`) + (p.price ? '' : ''),
  success: '利益と、届けられる人数の両方を考えて値段を決められたね！',
};

// ---------------------------------------------------------------- link
const NODE: Record<string, { x: number; y: number; n: string }> = { H: { x: 70, y: 130, n: '本部' }, A: { x: 260, y: 50, n: '中継塔A' }, B: { x: 260, y: 210, n: '中継塔B' }, S: { x: 470, y: 50, n: '学校' }, C: { x: 470, y: 210, n: '診療所' } };
function reachOf(c: SigCase, lines: number[], cut = -1) {
  const seen = new Set(['H']); const q = ['H'];
  while (q.length) { const x = q.shift()!; for (const i of lines) { if (i === cut) continue; const [a, b] = c.edges[i]; const nx = a === x ? b : b === x ? a : null; if (nx && !seen.has(nx)) { seen.add(nx); q.push(nx); } } }
  return seen;
}
function LinkPlay({ c, plan, set }: PlayProps) {
  const [cut, setCut] = useState(-1);
  const reach = reachOf(c, plan.lines, cut);
  return (
    <div className="g7-link" data-testid="g7-link">
      <div className="g7-netbox">
      <svg viewBox="0 0 540 260" className="b7-svg g7-net" aria-hidden>
        {c.edges.map(([a, b]: [string, string], i: number) => {
          const on = plan.lines.includes(i);
          return <line key={i} x1={NODE[a].x} y1={NODE[a].y} x2={NODE[b].x} y2={NODE[b].y} className={`${on ? 'on' : 'cand'} ${i === cut ? 'cut' : ''} ${on && i !== cut && reach.has(a) && reach.has(b) ? 'sig' : ''}`} />;
        })}
      </svg>
      {Object.entries(NODE).map(([k, v]) => <div key={k} className={`g7-nnode ${reach.has(k) ? 'live' : ''}`} style={{ left: `${(v.x / 540) * 100}%`, top: `${(v.y / 260) * 100}%` }} data-testid={`g7-node-${k}`}><Art slot={prop('link', k === 'H' ? 'network_hub' : k === 'A' || k === 'B' ? 'communication_tower' : 'network_tablet')} size={40} />{v.n}{reach.has(k) ? ' 📶' : ''}</div>)}
      </div>
      <div className="g7-side">
        <b data-testid="g7-link-cost">線 {plan.lines.length} / 予算 {c.budget}</b>
        {c.edges.map(([a, b]: [string, string], i: number) => (
          <button key={i} type="button" className={`b7-tool ${plan.lines.includes(i) ? 'on' : ''}`} aria-pressed={plan.lines.includes(i)} disabled={!plan.lines.includes(i) && plan.lines.length >= c.budget} data-testid={`g7-line-${i}`} onClick={() => { setCut(-1); set({ lines: plan.lines.includes(i) ? plan.lines.filter((x: number) => x !== i) : [...plan.lines, i] }); }}>{NODE[a].n}−{NODE[b].n}</button>
        ))}
        <b style={{ marginTop: 6 }}>こしょうテスト：1本切ってみる</b>
        <div className="row" style={{ flexWrap: 'wrap', gap: 4 }}>
          {plan.lines.map((i: number) => <button key={i} type="button" className={`b7-chip ${cut === i ? 'on' : ''}`} data-testid={`g7-cut-${i}`} onClick={() => setCut(cut === i ? -1 : i)}>{NODE[c.edges[i][0]].n}−{NODE[c.edges[i][1]].n}</button>)}
        </div>
      </div>
    </div>
  );
}
const link: SigModule = {
  rules: (c) => ['本部から学校と診療所に通信をつなごう。線は1本ずつ置けるよ。', `線が1本切れても、${c.protect.map((x: string) => NODE[x].n).join('と')}とはつながったままにしよう（予算 ${c.budget}本）。`, '「こしょうテスト」で、どの線が切れても大丈夫かためせるよ。'],
  init: () => ({ lines: [] }),
  complete: (_c, p) => p.lines.length > 0,
  Play: LinkPlay,
  hint: (c, p, r) => {
    const reach = (r.reach ?? {}) as Record<string, boolean>;
    if (!reach.S || !reach.C) return `${!reach.S ? '学校' : '診療所'}にまだ通信が届いていないよ。`;
    const bad = ((r.failures ?? []) as { removed: number; ok: boolean }[]).find((f) => !f.ok);
    return bad ? `${NODE[c.edges[bad.removed][0]].n}−${NODE[c.edges[bad.removed][1]].n}の線が切れると、通信が止まってしまうよ。別の中継塔を通る予備の道を作ろう。` : '線の置き方を見直そう。';
  },
  success: 'どの線が切れても通信が止まらない、じょうぶな通信網になったね！',
};

export const SIG_C: Record<string, SigModule> = { seed, friz, gear, coin, link };
