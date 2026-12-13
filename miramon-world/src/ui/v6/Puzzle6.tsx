// v6 解決パズル（v6 final：1つの原因に複数のミラモン）。推理ボードの「原因」ごとに 主担当1枠＋協力2枠。
// 主担当は形の合う枠にだけはまる（住民の協力カードも主担当になれる）。協力は その原因で本当にできる仕事だけ（上限あり）。
// 協力チップは地域で2まい（お金とは別）。進化した協力ミラモンは「じゅくれん」で少し強い。ミラリンクは 解放ずみ・同じ原因・設備あり のときだけ。
// 予想 → 実行 → 結果（だれが何をどれだけ足したか）→ 別の日 → 理由 → 決定。まちがえても何も失わない。
import { useMemo, useState } from 'react';
import { MODEL } from '../../core/v6/sim';
import { checkPlan, fitOption, MON_TAGS, pieces, SHAPES, whyNot, type Piece, type Placed } from '../../core/v6/puzzle';
import { CHIPS, helperEffect, helpSlots, linksOn, multiPlans, PER_CAUSE, ruleOf, runMulti, type Contribution, type Ctx, type Helpers } from '../../core/v6/multi';
import type { PuzzleStage } from '../../content/v6/types';
import type { PuzzleRun } from '../../core/v6/state';
import { sfx } from '../../core/audio';
import { MonImg } from '../components/common';
import type { MonsterId } from '../../core/types';
import { fmtVal, Mira, monLabel } from './kit6';

export function Puzzle6({ st, owned, placed, helpers = {}, forms = {}, links = [], runs, found, onPlaced, onHelpers, onRun, onApprove, approved, approveLabel = 'この作戦に決める（作戦の鍵）' }: {
  st: PuzzleStage; owned: string[]; placed: Placed; helpers?: Helpers; forms?: Record<string, number>; links?: string[]; runs: PuzzleRun[]; found: string[];
  onPlaced: (p: Placed) => void; onHelpers: (h: Helpers) => void; onRun: (r: PuzzleRun) => void; onApprove: (reason: string) => void; approved: boolean; approveLabel?: string;
}) {
  const k = st.key;
  const model = MODEL[k];
  const ctx: Ctx = { owned, forms, links };
  const [sel, setSel] = useState<Piece | null>(null);
  const [msg, setMsg] = useState('');
  const [pred, setPred] = useState<'yes' | 'no' | null>(null);
  const [reason, setReason] = useState('');
  const unit = st.metrics[0][2];
  const all = pieces(k, owned);
  const check = checkPlan(k, placed, owned);
  const nHelp = Object.values(helpers).flat().length;
  const last = runs[runs.length - 1];
  const key = (p: Record<string, string>, h?: Helpers) => JSON.stringify([p, cleanH(h ?? {})]);
  const same = (r: PuzzleRun) => key(r.placed, r.helpers) === key(clean(placed), helpers);
  const lastNormal = [...runs].reverse().find((r) => !r.variant);
  const lastOk = !!lastNormal && lastNormal.success && same(lastNormal);
  const variantRun = runs.filter((r) => r.variant && same(r)).pop();
  const plans = useMemo(() => multiPlans(k, ctx).filter((p) => p.success).length, [k, owned.join(), JSON.stringify(forms), links.join()]); // eslint-disable-line react-hooks/exhaustive-deps
  const plainPlans = useMemo(() => multiPlans(k, { owned }, { links: false }).filter((p) => p.success && !Object.values(p.helpers).flat().length).length, [k, owned.join()]); // eslint-disable-line react-hooks/exhaustive-deps
  const causeBody = (slot: string) => st.board.nodes.find((n) => n.id === st.slotCause[slot])?.body ?? '';
  const facts = st.board.nodes.filter((n) => n.column === 'fact' && found.includes(n.id));
  const mainMon = (slot: string) => model.slots.find((s) => s.id === slot)?.options.find((o) => o.id === placed[slot])?.monster;
  /** where a Miramon stands now (main or helper), to move it instead of placing it twice */
  const without = (m: string): [Placed, Helpers] => {
    const p: Placed = { ...placed };
    for (const s of model.slots) if (mainMon(s.id) === m) p[s.id] = undefined;
    const h: Helpers = Object.fromEntries(Object.entries(helpers).map(([s, l]) => [s, l.filter((x) => x !== m)]));
    return [p, h];
  };
  const putMain = (slotId: string) => {
    if (!sel) { if (placed[slotId]) { sfx('click'); onPlaced({ ...placed, [slotId]: undefined }); setMsg('ピースを外した'); } return; }
    const o = fitOption(k, slotId, sel);
    if (!o) { sfx('ng'); setMsg(whyNot(k, slotId, sel)); return; }
    sfx('ok');
    const [p, h] = sel.resident ? [{ ...placed }, helpers] : without(sel.monster);
    p[slotId] = o.id;
    if (!sel.resident) onHelpers(h);
    onPlaced(p);
    setSel(null);
    setPred(null);
    setMsg(`${sel.resident ? sel.label : monLabel(sel.monster)}が主担当で「${o.label}」をする（${o.cost}チップ）`);
  };
  const putHelp = (slotId: string, i: number) => {
    const cur = helpers[slotId] ?? [];
    if (!sel) { if (cur[i]) { sfx('click'); onHelpers({ ...helpers, [slotId]: cur.filter((_, j) => j !== i) }); setMsg('協力を外した'); setPred(null); } return; }
    if (sel.resident) { sfx('ng'); setMsg('住民の協力カードは主担当の枠に置こう。協力の枠はミラモン用だよ'); return; }
    const e = helperEffect(k, slotId, sel.monster);
    if (e === null) { sfx('ng'); setMsg(`${monLabel(sel.monster)}は、この原因では協力できない。${(MON_TAGS[sel.monster] ?? []).join('・')}の力が合う原因：${helpSlots(k, sel.monster).map((s) => model.slots.find((x) => x.id === s)?.label).join('・') || 'この地域にはない'}`); return; }
    const [p, h] = without(sel.monster);
    const list = [...(h[slotId] ?? [])];
    const others = Object.entries(h).filter(([s]) => s !== slotId).flatMap(([, l]) => l).length;
    if (list.length >= PER_CAUSE && !list[i]) { sfx('ng'); setMsg(`1つの原因の協力は${PER_CAUSE}体まで`); return; }
    if (others + Math.max(list.length, i + 1) > CHIPS && !list[i]) { sfx('ng'); setMsg(`協力チップは この地域で${CHIPS}まいまで。ほかの原因の協力を外すと使える`); return; }
    list[i] = sel.monster;
    sfx('ok');
    onPlaced(p);
    onHelpers({ ...h, [slotId]: list.filter(Boolean) });
    setSel(null);
    setPred(null);
    setMsg(`${monLabel(sel.monster)}が「${model.slots.find((s) => s.id === slotId)?.label}」に協力（${fmtVal(e, unit)}・上限 ${fmtCap(ruleOf(k, slotId)!.cap, unit)}）`);
  };
  const run = (variant: boolean) => {
    if (!variant && !pred) { setMsg('実行する前に、目標にとどくと思うか予想しよう'); return; }
    const r = runMulti(k, placed, helpers, ctx, variant);
    if (!r) { sfx('ng'); setMsg('同じミラモンが2か所にいるか、協力のルールに合っていない。ピースを見直そう'); return; }
    sfx(r.success ? 'fanfare' : 'ng');
    onRun({ at: Date.now(), placed: clean(placed), helpers: cleanH(helpers), added: r.added, success: r.success, variant, predicted: variant ? undefined : pred ?? undefined, metrics: { ...(r.metrics as Record<string, unknown>), _contribs: r.contribs } });
  };
  const usedMon = new Set([...model.slots.map((s) => mainMon(s.id)), ...Object.values(helpers).flat()].filter(Boolean));
  return (
    <div className="p6" data-testid="puzzle6">
      <Mira>{approved ? '作戦は決まった！ ボス戦では、この作戦で整えたしくみが力をかしてくれるぞ。' : msg || `① 原因ごとの主担当の枠に、形（${SHAPES.join(' ')}）が合うピースをはめよう。② 協力の枠には、その原因を手伝えるミラモンを（チップ${CHIPS}まいまで）。③ 予想してから実行じゃ。`}</Mira>
      <div className="p6-units" data-testid="p6-units"><b>数え方</b>{st.units.main}<br /><b>目標</b>{st.units.goal}</div>
      <div className="p6-slots">
        {model.slots.map((s, i) => {
          const o = s.options.find((x) => x.id === placed[s.id]);
          const fits = sel ? !!fitOption(k, s.id, sel) : null;
          const hfits = sel && !sel.resident ? helperEffect(k, s.id, sel.monster) !== null : null;
          const hs = helpers[s.id] ?? [];
          const lk = linksOn(k, s.id, placed, helpers, ctx);
          return (
            <div key={s.id} className={`p6-cause ${o ? 'filled' : ''}`} data-testid={`p6-cause-${s.id}`}>
              <button type="button" className={`p6-slot ${o ? 'filled' : ''} ${fits === true ? 'fit' : fits === false ? 'nofit' : ''}`} onClick={() => putMain(s.id)} data-testid={`p6-slot-${s.id}`}>
                <span className="p6-shape">{SHAPES[i]}</span>
                <small>原因：{causeBody(s.id)}</small>
                <b>{s.label}<span className="p6-role">主担当</span></b>
                {o ? (
                  <span className="p6-in" data-testid={`p6-in-${s.id}`}>
                    {o.monster === 'resident' ? <span className="p6-res">住民</span> : <MonImg id={o.monster as MonsterId} />}
                    <span>{o.label}<em>{o.cost}チップ・{fmtVal(o.value, unit)}</em></span>
                  </span>
                ) : <span className="p6-empty">ここに はめる</span>}
              </button>
              <div className="p6-helps">
                {Array.from({ length: PER_CAUSE }, (_, j) => {
                  const m = hs[j];
                  const e = m ? helperEffect(k, s.id, m) : null;
                  return (
                    <button type="button" key={j} className={`p6-help ${m ? 'filled' : ''} ${hfits === true ? 'fit' : hfits === false ? 'nofit' : ''}`} onClick={() => putHelp(s.id, j)} data-testid={`p6-help-${s.id}-${j}`} aria-label={m ? `${s.label}の協力：${monLabel(m)}（タップで外す）` : `${s.label}の協力の枠`}>
                      {m ? <><MonImg id={m as MonsterId} /><span>{monLabel(m)}{(forms[m] ?? 1) >= 2 && <i className="p6-evo">じゅくれん</i>}<em>{e !== null ? fmtVal(e, unit) : ''}</em></span></> : <span className="p6-empty">協力</span>}
                    </button>
                  );
                })}
              </div>
              {lk.length > 0 && <div className="p6-links">{lk.map((l) => <span key={l.id} className={`p6-link ${l.state}`} data-testid={`p6-link-${s.id}-${l.id}`} data-state={l.state}>{l.state === 'active' ? '★' : '☆'}{l.name}：{l.why}</span>)}</div>}
              <small className="p6-cap">上限 {fmtCap(ruleOf(k, s.id)?.cap ?? 0, unit)}（協力しても これ以上はふえない）</small>
            </div>
          );
        })}
      </div>
      <div className="row" style={{ gap: 12, flexWrap: 'wrap', alignItems: 'center' }}>
        <div className={`p6-budget ${check.overBudget ? 'over' : ''}`} data-testid="p6-budget">
          予算 {check.cost} / {check.budget} チップ {Array.from({ length: Math.max(check.budget, check.cost) }, (_, i) => <i key={i} className={i < check.cost ? (i < check.budget ? 'u' : 'x') : ''} />)}
          {check.overBudget && <span>予算をこえている（実行はできるが、成功にはならない）</span>}
        </div>
        <div className="p6-chips" data-testid="p6-chips">協力チップ {nHelp} / {CHIPS}（お金とは別）{Array.from({ length: CHIPS }, (_, i) => <i key={i} className={i < nHelp ? 'u' : ''} />)}</div>
      </div>
      <div className="p6-tray" data-testid="p6-tray">
        {all.map((p) => {
          const shapes = model.slots.map((s, i) => (fitOption(k, s.id, p) ? SHAPES[i] : '')).join('');
          const helps = p.resident ? [] : helpSlots(k, p.monster);
          return (
            <button type="button" key={p.id} className={`p6-piece ${sel?.id === p.id ? 'sel' : ''} ${!p.resident && usedMon.has(p.monster) ? 'used' : ''} ${shapes || helps.length ? '' : 'none'}`} onClick={() => { sfx('click'); setSel(sel?.id === p.id ? null : p); setMsg(''); }} data-testid={`p6-piece-${p.id}`}>
              {p.resident ? <span className="p6-res">住民</span> : <MonImg id={p.monster as MonsterId} />}
              <span>{p.resident ? p.label : monLabel(p.monster)}{!p.resident && (forms[p.monster] ?? 1) >= 2 && <i className="p6-evo">進化</i>}<small>{p.resident ? '町の人の協力' : (MON_TAGS[p.monster] ?? []).join('・')}{helps.length > 0 && ` ／協力：${helps.map((x) => model.slots.find((s) => s.id === x)?.label).join('・')}`}</small></span>
              <em className="p6-fits">{shapes || (helps.length ? '＋' : '—')}</em>
            </button>
          );
        })}
      </div>
      {check.complete && !approved && (
        <div className="p6-run">
          <div className="p6-pred" data-testid="p6-pred">予想：この作戦は目標にとどく？
            <button type="button" className={`q5-pick ${pred === 'yes' ? 'sel' : ''}`} onClick={() => setPred('yes')} data-testid="p6-pred-yes">とどく</button>
            <button type="button" className={`q5-pick ${pred === 'no' ? 'sel' : ''}`} onClick={() => setPred('no')} data-testid="p6-pred-no">とどかない</button>
          </div>
          <button type="button" className="btn gold" disabled={!pred} onClick={() => run(false)} data-testid="p6-run">作戦を実行する</button>
        </div>
      )}
      {last && <Result st={st} run={last} />}
      {lastOk && !approved && (
        <div className="p6-after" data-testid="p6-after">
          <div data-testid="p6-plans">成功！ 今の仲間で成功する作戦は <b>{plans}通り</b>（協力なし・リンクなしでも <b>{plainPlans}通り</b>）。{plans > 1 ? '協力の組み合わせを変えると、別の数字になるよ。' : ''}</div>
          <div><b>別の日</b>：{st.units.transfer}{' '}<button type="button" className="q5-pick" onClick={() => run(true)} data-testid="p6-variant">この作戦で別の日をためす</button>{variantRun && <span data-testid="p6-variant-res">{variantRun.success ? '→ 別の日もとどいた！' : '→ 別の日はとどかなかった。それでも今日の作戦は使える（よりよい作戦を考えるヒントになる）'}</span>}</div>
          <div className="p6-reason" data-testid="p6-reason"><b>この作戦にした理由（いちばん大事な事実）</b>
            {facts.map((f) => <button type="button" key={f.id} className={`q5-pick ${reason === f.id ? 'sel' : ''}`} onClick={() => setReason(f.id)} data-testid={`p6-reason-${f.id}`}>{f.body}</button>)}
          </div>
          <button type="button" className="btn gold" disabled={!reason} onClick={() => { sfx('fanfare'); onApprove(reason); }} data-testid="p6-approve">{approveLabel}</button>
        </div>
      )}
    </div>
  );
}

const clean = (p: Placed) => Object.fromEntries(Object.entries(p).filter(([, v]) => !!v)) as Record<string, string>;
const cleanH = (h: Helpers) => Object.fromEntries(Object.entries(h).filter(([, v]) => v.length)) as Helpers;
const fmtCap = (c: number | number[], unit: string) => (Array.isArray(c) ? (c.length === 4 ? `朝${c[0]}・昼${c[1]}・夕方${c[2]}・夜${c[3]}` : `${c[0]}${unit}`) : `${c}${unit}`);
const KIND: Record<Contribution['kind'], string> = { helper: '協力', evo: 'じゅくれん（進化）', link: 'ミラリンク' };

function Result({ st, run }: { st: PuzzleStage; run: PuzzleRun }) {
  const contribs = (run.metrics._contribs ?? []) as Contribution[];
  const unit = st.metrics[0][2];
  return (
    <div className={`p6-result ${run.success ? 'ok' : 'ng'}`} data-testid="p6-result" data-success={run.success ? '1' : '0'}>
      <b>{run.variant ? '別の日の結果' : '結果'}：{run.success ? '目標にとどいた！' : 'まだとどかない'}</b>
      {!run.variant && run.predicted && <span className="p6-predres">（予想：{run.predicted === 'yes' ? 'とどく' : 'とどかない'} → {(run.predicted === 'yes') === run.success ? '予想どおり' : '予想とちがった！ なぜだろう？'}）</span>}
      <div className="p6-metrics">
        {st.metrics.map(([key, label, u]) => <span key={key} data-testid={`p6-m-${key}`}>{label}<b>{fmtMetric(run.metrics[key])}</b>{u}</span>)}
      </div>
      {contribs.length > 0 && (
        <div className="p6-contrib" data-testid="p6-contrib">
          {contribs.map((c, i) => <span key={i} className={c.capped ? 'capped' : ''}>{KIND[c.kind]}：{c.kind === 'link' ? c.who : monLabel(c.who)} {fmtVal(c.got, unit)}{c.capped ? '（上限まで）' : ''}</span>)}
        </div>
      )}
      {!run.success && <div className="p6-why">目標：{st.units.goal}。いちばん足りない数字の原因を見直そう。協力を足す？ 主担当を変える？ 予算をこえていないかも確かめよう。</div>}
    </div>
  );
}
const fmtMetric = (v: unknown) => (Array.isArray(v) ? `${v.length}つの時間帯` : String(v ?? '-'));
