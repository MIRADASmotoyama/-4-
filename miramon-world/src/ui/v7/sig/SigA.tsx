// v7 signature boards: テックモン（センサー事件簿）・アグリモン（三日間の畑）・エネルモン（停電ゼロ司令室）・アクアモン（水路のバルブ工房）.
// Fictional model numbers from the pack. Turn-based boards: each decided turn changes the drawn state.
/* eslint-disable @typescript-eslint/no-explicit-any */
import { Art } from '../../components/Art';
import type { SigCase } from '../../../core/v7/sig7';
import type { PlayProps, SigModule } from './Sig7';
import { prop } from '../theme7';

const sum = (v: number[]) => v.reduce((a, b) => a + b, 0);
function Step({ label, value, min = 0, max, onChange, testId }: { label: string; value: number; min?: number; max: number; onChange: (n: number) => void; testId: string }) {
  return (
    <div className="g7-step">
      <span>{label}</span>
      <button type="button" className="btn small" disabled={value <= min} onClick={() => onChange(value - 1)} data-testid={`${testId}-minus`} aria-label={`${label}をへらす`}>−</button>
      <b data-testid={`${testId}-val`}>{value}</b>
      <button type="button" className="btn small" disabled={value >= max} onClick={() => onChange(value + 1)} data-testid={`${testId}-plus`} aria-label={`${label}をふやす`}>＋</button>
    </div>
  );
}

// ---------------------------------------------------------------- tech
const PROBES: [string, string][] = [['repeatA', '倉庫Aを予備の温度計で測る'], ['equipmentA', '倉庫Aの冷却設備の記録を見る'], ['repeatB', '倉庫Bをもう一度測る'], ['repeatC', '倉庫Cをもう一度測る']];
const REQUESTS = ['センサー点検', '冷却設備点検', 'このまま様子を見る'];
function TechPlay({ c, plan, set }: PlayProps) {
  const shown: Record<string, number> = { A: 35, B: 22, C: 23 };
  const left = 2 - plan.probes.length;
  return (
    <div className="g7-tech" data-testid="g7-tech">
      <div className="g7-graph">
        <div className="g7-legend"><i />いつもの温度 20〜25度</div>
        {(['A', 'B', 'C'] as const).map((w) => {
          const re = plan.probes.includes(`repeat${w}`) ? c.observations[`repeat${w}`] : null;
          return (
            <div key={w} className="g7-ware">
              <Art slot={prop('tech', re !== null ? 'sensor_active' : w === 'A' ? 'sensor_damaged' : 'sensor_normal')} size={54} />
              <div className="g7-bar"><span className="band" /><i className={shown[w] > 25 ? 'hot' : ''} style={{ height: `${(shown[w] / 40) * 100}%` }} /><em>表示 {shown[w]}度</em></div>
              {re !== null && <div className="g7-bar re"><span className="band" /><i className={re > 25 ? 'hot' : ''} style={{ height: `${(re / 40) * 100}%` }} /><em data-testid={`g7-re-${w}`}>測りなおし {re}度</em></div>}
              <b>倉庫{w}</b>
            </div>
          );
        })}
        {plan.probes.includes('equipmentA') && <div className="g7-log" data-testid="g7-log"><Art slot={prop('tech', 'monitor')} size={40} />倉庫Aの冷却設備の記録：<b>{c.observations.equipmentA}</b></div>}
      </div>
      <div className="g7-side">
        <b>調査チケット のこり {left} 枚</b>
        {PROBES.map(([id, label]) => (
          <button key={id} type="button" className={`b7-tool ${plan.probes.includes(id) ? 'on' : ''}`} disabled={plan.probes.includes(id) || left <= 0} data-testid={`g7-probe-${id}`} onClick={() => set({ ...plan, probes: [...plan.probes, id] })}>{label}</button>
        ))}
        <b style={{ marginTop: 8 }}>専門家にたのむこと</b>
        <div className="row" style={{ flexWrap: 'wrap', gap: 6 }}>
          {REQUESTS.map((r) => <button key={r} type="button" className={`b7-chip ${plan.request === r ? 'on' : ''}`} aria-pressed={plan.request === r} data-testid={`g7-req-${REQUESTS.indexOf(r)}`} onClick={() => set({ ...plan, request: r })}>{r}</button>)}
        </div>
        <small className="muted">データだけで機械の安全を決めつけない。点検は専門家にたのもう。</small>
      </div>
    </div>
  );
}
const tech: SigModule = {
  rules: () => ['倉庫Aの温度だけ35度と表示された。こわれたのは温度計？ それとも本当に暑い？', '調査チケットは2枚。調べた結果はグラフに重なるよ。', '調べたことを根拠に、専門家へたのむことを決めよう。'],
  init: () => ({ probes: [], request: null }),
  complete: (_c, p) => p.probes.length > 0 && !!p.request,
  Play: TechPlay,
  hint: (_c, p) => (!(p.probes.includes('repeatA') && p.probes.includes('equipmentA'))
    ? '倉庫Aを別の温度計で測ることと、冷却設備の記録の両方を見ると、温度計のこわれか本当の変化かを区別できるよ。B・Cはいつもどおりの温度だね。'
    : '予備の温度計の値は、表示と同じだった？ ちがった？ 同じなら本当に暑い、ちがうなら温度計があやしいよ。'),
  success: '表示と測りなおしをくらべて、根拠をそろえてから専門家にたのめたね。',
};

// ---------------------------------------------------------------- agri
const FIELDS = ['畑A', '畑B', '畑C'];
function AgriPlay({ c, plan, set }: PlayProps) {
  const t = plan.days.length;
  const growth = [0, 0, 0];
  plan.days.forEach((d: number[], di: number) => d.forEach((x, i) => { if (x + c.rain[di] >= c.need[i]) growth[i]++; }));
  const used = sum(plan.cur);
  return (
    <div className="g7-agri" data-testid="g7-agri">
      <div className="g7-days">
        {[0, 1, 2].map((d) => <div key={d} className={`g7-day ${d === t ? 'cur' : d < t ? 'done' : ''}`}><b>{d + 1}日目</b><span>{c.rain[d] ? '☔ 雨（全部の畑に水+1）' : '☀ 晴れ'}</span><small>使える水 {c.water[d]}</small></div>)}
      </div>
      <div className="g7-fields">
        {FIELDS.map((f, i) => (
          <div key={f} className="g7-field" data-testid={`g7-field-${i}`}>
            <b>{f}</b><small>1日に必要な水 {c.need[i]}</small>
            <div className="g7-plants">{[0, 1, 2].map((k) => <Art key={k} slot={prop('agri', k < growth[i] ? (growth[i] >= 3 && k === 2 ? 'harvest_basket' : 'seedling') : 'soil_plot')} size={k < growth[i] ? 46 + k * 8 : 40} />)}</div>
            <span data-testid={`g7-growth-${i}`}>育った回数 {growth[i]}</span>
            {t < 3 && <Step label="水" value={plan.cur[i]} max={plan.cur[i] + Math.max(0, c.water[t] - used)} onChange={(n) => { const cur = [...plan.cur]; cur[i] = n; set({ ...plan, cur }); }} testId={`g7-water-${i}`} />}
          </div>
        ))}
      </div>
      <div className="row" style={{ gap: 8 }}>
        <span className="g7-bucket" data-testid="g7-bucket"><Art slot={prop('agri', 'watering_can')} size={36} />{t < 3 ? `のこりの水 ${c.water[t] - used}（次の日に持ちこせない）` : '3日間おわり！'}</span>
        <div className="spacer" />
        {t > 0 && <button type="button" className="btn small" onClick={() => set({ days: plan.days.slice(0, -1), cur: plan.days[t - 1] })} data-testid="g7-back">1日もどす</button>}
        {t < 3 && <button type="button" className="btn blue" onClick={() => set({ days: [...plan.days, plan.cur], cur: [0, 0, 0] })} data-testid="g7-day-go">{t + 1}日目の水やりをする</button>}
      </div>
    </div>
  );
}
const agri: SigModule = {
  rules: (c) => [`3日間で、育った回数の合計 8回以上、どの畑も2回以上をめざそう。`, `畑ごとに、1日に必要な水がちがうよ（A ${c.need[0]}・B ${c.need[1]}・C ${c.need[2]}）。多すぎても実はふえないよ。`, '雨の日は全部の畑に水が1ふえる。1日ずつ決めて進めよう。'],
  init: () => ({ days: [], cur: [0, 0, 0] }),
  complete: (_c, p) => p.days.length === 3,
  toInput: (_c, p) => ({ days: p.days }),
  Play: AgriPlay,
  hint: (c, p) => {
    const g = [0, 0, 0];
    p.days.forEach((d: number[], di: number) => d.forEach((x, i) => { if (x + c.rain[di] >= c.need[i]) g[i]++; }));
    const low = g.findIndex((x) => x < 2);
    return low >= 0 ? `${FIELDS[low]}が${g[low]}回しか育っていないよ。必要な量にとどかない日がないか見てみよう。雨の日は少ない水でも足りるよ。` : '合計があと少し。水が多すぎる畑から、足りない畑に回してみよう。';
  },
  success: '天気と必要な水を見て、むだなく配れたね。作物がすくすく育った！',
};

// ---------------------------------------------------------------- ener
const PERIOD = ['朝', '昼', '夜'];
function enerState(c: SigCase, plan: any) {
  let battery = 0;
  const rows = [0, 1, 2].map((t) => {
    const d = c.demand[t] + (t === 1 ? plan.shift : t === 2 ? -plan.shift : 0);
    const g = c.generation[t];
    const a = plan.actions[t];
    const before = battery;
    if (a) battery += a.charge - a.discharge;
    return { d, g, a, before, after: battery, shortage: a ? Math.max(0, d - g - a.discharge) : null };
  });
  return rows;
}
function EnerPlay({ c, plan, set }: PlayProps) {
  const t = plan.actions.length;
  const rows = enerState(c, plan);
  const cur = rows[t];
  const bat = t ? rows[t - 1].after : 0;
  const maxCharge = cur ? Math.max(0, Math.min(cur.g - cur.d, c.capacity - bat)) : 0;
  const maxDis = cur ? Math.max(0, Math.min(bat, cur.d - cur.g)) : 0;
  return (
    <div className="g7-ener" data-testid="g7-ener">
      <div className="g7-periods">
        {rows.map((r, i) => (
          <div key={i} className={`g7-period ${i === t ? 'cur' : i < t ? 'done' : ''}`} data-testid={`g7-period-${i}`}>
            <b>{PERIOD[i]}</b>
            <div className="g7-bars"><div className="gen" style={{ height: `${r.g * 10}%` }}><em>発電 {r.g}</em></div><div className="dem" style={{ height: `${r.d * 10}%` }}><em>使う {r.d}</em></div></div>
            <small>{r.g >= r.d ? `あまり ${r.g - r.d}` : `足りない ${r.d - r.g}`}</small>
            {r.a && <span data-testid={`g7-period-res-${i}`} className={r.shortage ? 'bad' : 'good'}>{r.a.charge ? `充電 ${r.a.charge}` : r.a.discharge ? `放電 ${r.a.discharge}` : 'そのまま'}{r.shortage ? `・停電 ${r.shortage}` : '・停電なし'}</span>}
          </div>
        ))}
        <div className="g7-battery" data-testid="g7-battery"><Art slot={prop('ener', 'battery')} size={48} /><div className="cells">{Array.from({ length: c.capacity }, (_, i) => <i key={i} className={i < bat ? 'on' : ''} />)}</div><span>蓄電池 {bat} / {c.capacity}</span></div>
      </div>
      {t < 3 && (
        <div className="g7-ctrl">
          {t <= 1 && <label className="g7-shift"><input type="checkbox" checked={plan.shift === 1} disabled={t > 1} onChange={(e) => set({ ...plan, shift: e.target.checked ? 1 : 0 })} data-testid="g7-shift" /> 夜の洗たく機（使う電気1）を昼に動かす（昼が始まる前まで決められる）</label>}
          <b>{PERIOD[t]}の作戦</b>
          <Step label="充電" value={plan.cur.charge} max={plan.cur.discharge ? 0 : maxCharge} onChange={(n) => set({ ...plan, cur: { charge: n, discharge: 0 } })} testId="g7-charge" />
          <Step label="放電" value={plan.cur.discharge} max={plan.cur.charge ? 0 : maxDis} onChange={(n) => set({ ...plan, cur: { charge: 0, discharge: n } })} testId="g7-discharge" />
          <button type="button" className="btn blue" onClick={() => set({ ...plan, actions: [...plan.actions, plan.cur], cur: { charge: 0, discharge: 0 } })} data-testid="g7-period-go">{PERIOD[t]}を進める</button>
          {t > 0 && <button type="button" className="btn small" onClick={() => set({ ...plan, actions: plan.actions.slice(0, -1), cur: plan.actions[t - 1] })} data-testid="g7-back">一つもどす</button>}
        </div>
      )}
    </div>
  );
}
const ener: SigModule = {
  rules: (c) => ['朝・昼・夜の3回。発電と使う電気をくらべて、停電ゼロをめざそう。', `あまった電気は蓄電池（最大${c.capacity}）にためられる。足りない時に放電して使おう。`, '未来の電気は使えないよ。病院の電気がいちばん大事。'],
  init: () => ({ shift: 0, actions: [], cur: { charge: 0, discharge: 0 } }),
  complete: (_c, p) => p.actions.length === 3,
  toInput: (_c, p) => ({ shift: p.shift, actions: p.actions }),
  Play: EnerPlay,
  hint: (c, p) => {
    const rows = enerState(c, p);
    const bad = rows.findIndex((r) => r.shortage);
    return bad >= 0 ? `${PERIOD[bad]}に電気が足りなかったよ。その前の時間のあまりを蓄電池にためて、${PERIOD[bad]}に放電しよう。使う時間をずらすのも手だよ。` : '作戦をもう一度見直そう。';
  },
  success: '昼のあまりを夜に回して、町の明かりを守れたね！',
};

// ---------------------------------------------------------------- aqua
function AquaPlay({ c, plan, set }: PlayProps) {
  const used = sum(plan.water);
  const left = c.source - used;
  const home = Math.max(0, plan.water[0] - (plan.repair ? 0 : c.leak));
  const reached = [home, plan.water[1], plan.water[2]];
  const names = ['家（飲み水）', '畑', '工場'];
  return (
    <div className="g7-aqua" data-testid="g7-aqua">
      <svg viewBox="0 0 640 240" className="g7-pipes" aria-hidden>
        <path d="M90 120 H230" className={used ? 'flow' : ''} />
        <path d="M230 120 C300 120 300 50 380 50 H560" className={plan.water[0] ? 'flow' : ''} />
        <path d="M230 120 H560" className={plan.water[1] ? 'flow' : ''} />
        <path d="M230 120 C300 120 300 190 380 190 H560" className={plan.water[2] ? 'flow' : ''} />
        {!plan.repair && <g className="leak"><circle cx="330" cy="70" r="8" /><circle cx="336" cy="88" r="5" /></g>}
      </svg>
      <div className="g7-src"><Art slot={prop('aqua', 'reservoir')} size={70} /><b data-testid="g7-left">水源 のこり {left} / {c.source}</b></div>
      <div className="g7-plant"><Art slot={prop('aqua', 'filter_unit')} size={56} /><small>浄水設備：家へは {c.treatment} まで</small></div>
      <div className="g7-outs">
        {names.map((n, i) => (
          <div key={n} className={`g7-out ${reached[i] >= c.targets[i] ? 'good' : ''}`} data-testid={`g7-out-${i}`}>
            <b>{n}</b><small>必要 {c.targets[i]}・届いた <span data-testid={`g7-reached-${i}`}>{reached[i]}</span></small>
            <Step label="バルブ" value={plan.water[i]} max={plan.water[i] + Math.min(left, i === 0 ? Math.max(0, c.treatment - plan.water[0]) : left)} onChange={(x) => { const w = [...plan.water]; w[i] = x; set({ ...plan, water: w }); }} testId={`g7-valve-${i}`} />
          </div>
        ))}
      </div>
      <button type="button" className={`b7-tool g7-repair ${plan.repair ? 'on' : ''}`} aria-pressed={plan.repair} onClick={() => set({ ...plan, repair: !plan.repair })} data-testid="g7-repair">
        <Art slot={prop('aqua', 'pipe_elbow')} size={40} />{plan.repair ? '修理ずみ（費用' + c.repairCost + '）' : `家への管のもれ ${c.leak} を修理する（費用${c.repairCost}・予算${c.budget}）`}
      </button>
    </div>
  );
}
const aqua: SigModule = {
  rules: (c) => [`水源の水は${c.source}。家・畑・工場に、バルブで1ずつ配ろう。`, `飲み水は浄水設備を通るので、家へは${c.treatment}まで。畑と工場は用途に合った水を使う設定だよ。`, '家への管がもれていると、届く水がへってしまう。'],
  init: () => ({ repair: false, water: [0, 0, 0] }),
  complete: (_c, p) => sum(p.water) > 0,
  Play: AquaPlay,
  hint: (c, p) => {
    if (!p.repair && p.water[0] - c.leak < c.targets[0]) return `家に${p.water[0]}流しても、もれで${c.leak}へって${Math.max(0, p.water[0] - c.leak)}しか届かないよ。管を修理すると、少ない水でも足りるよ。`;
    const names = ['家', '畑', '工場'];
    const reached = [Math.max(0, p.water[0] - (p.repair ? 0 : c.leak)), p.water[1], p.water[2]];
    const i = reached.findIndex((x, k) => x < c.targets[k]);
    return i >= 0 ? `${names[i]}にはあと${c.targets[i] - reached[i]}必要だよ。のこっている水はないかな？` : '配り方をもう一度見直そう。';
  },
  success: '管を直して、家・畑・工場のどこにも必要な水が届いたね。水が気持ちよく流れている！',
};

export const SIG_A: Record<string, SigModule> = { tech, agri, ener, aqua };
