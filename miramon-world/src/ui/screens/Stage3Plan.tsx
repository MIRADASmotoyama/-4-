// Stage 3 (Volt Mountain) project screen = strategy board by time of day: which hours are short, budget vs effect, failure story, retry focus.
import { useEffect, useMemo, useRef, useState } from 'react';
import { Btn, CloseBtn, MonImg, Panel, useGame } from '../components/common';
import { Icon } from '../components/Icon';
import { STAGE03, storageOptions, savingOptions, BLOCKS, BLOCK_LABEL, simulate03, growth03, blockChecks, weakPart03, failStory03, breakdown03, type S3Plan, type S3Key } from '../../core/rules/stage03';
import { MONSTER_MAP } from '../../content/monsters';
import { usedActionIds } from '../../content/actions';
import { MonsterWorkButton } from '../components/MonsterWork';
import { RECRUIT_MAP, METHOD_LABEL } from '../../core/rules/recruit';
import { evoJobFor, evoUnlocked } from '../../core/rules/evojobs';
import { closeOverlay, runActions, startDialogue } from '../../core/engine';
import { store } from '../../core/store';
import type { MonsterId } from '../../core/types';
import { sfx } from '../../core/audio';
import { BackToBoard, CompareMini, Diorama, Meter, boardTeam, giveWorkExp, growthOf, ownedNonBorrowed } from './placementParts';

const GEN_ART: Record<string, string[]> = { ener: ['fac.solar', 'card.sol.solar'], aqua: ['fac.hydro', 'card.sol.hydro'], gear: ['fac.wind', 'card.sol.wind'] };
const GROUP_WHAT: Record<S3Key, string> = { gen1: 'つくる', gen2: 'つくる（2つめ）', storage: 'ためる', saving: '上手に使う' };

export function Stage3() {
  const g = useGame();
  const s = g.save;
  const owned = ownedNonBorrowed();
  const growth = useMemo(() => growthOf(), [s.monsters]); // eslint-disable-line react-hooks/exhaustive-deps
  const [plan, setPlan] = useState<S3Plan>(() => {
    const pre = boardTeam();
    const p: S3Plan = {};
    if (pre) {
      const ok = (k: keyof S3Plan, list: { id: string }[]) => { const id = pre[k]; if (id && list.some((o) => o.id === id) && owned.includes(id as MonsterId)) p[k] = id; };
      ok('gen1', STAGE03.gen); ok('gen2', STAGE03.gen); ok('storage', STAGE03.storage); ok('saving', STAGE03.saving);
    }
    return p;
  });
  const [result, setResult] = useState<ReturnType<typeof simulate03> | null>(null);
  const [focus, setFocus] = useState<S3Key | null>(null);
  const [tries, setTries] = useState(0);
  // retry → show the weak part; run → show the flow / lights at the top
  useEffect(() => { if (focus) document.querySelector('.plan-card.focus, .route-row.focus')?.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); }, [focus]);
  const toTop = () => document.querySelector('.plan-scroll')?.scrollTo({ top: 0, behavior: 'smooth' });
  const r = simulate03(plan, growth);
  const shown = result ?? r;
  const checks = blockChecks(shown);
  const rows = breakdown03(plan, r, growth);
  const change = (fn: (p: S3Plan) => S3Plan) => { setPlan(fn); setResult(null); setFocus(null); };
  const groups: [S3Key, string, { id: string; label: string; cost: number; evo?: boolean }[]][] = [
    ['gen1', '発電所①', STAGE03.gen], ['gen2', '発電所②', STAGE03.gen], ['storage', '蓄電', storageOptions()], ['saving', '省エネ・配分', savingOptions()],
  ];
  const finished = useRef(false);
  const finish = () => {
    if (finished.current) return;
    finished.current = true;
    const team = [...new Set(Object.values(plan).filter(Boolean) as string[])];
    store.setSave((sv) => { sv.stageBest.stage03 = { success: true, team, score: { 電気: Math.round(r.ratio * 100), 環境: r.environment, 費用: r.cost }, at: Date.now() }; sv.usedActions.stage03 = usedActionIds({ stage: 'stage03', plan }); sv.flags['stage03.cleared'] = true; sv.stages.stage03 = 'cleared'; });
    giveWorkExp(team);
    closeOverlay();
    runActions([{ type: 'fx', kind: 'restore' }, { type: 'save' }]);
    startDialogue('s3_clear');
  };
  const effOf = (k: S3Key, id: string) => {
    if (k === 'gen1' || k === 'gen2') { const o = STAGE03.gen.find((x) => x.id === id)!; const b = growth03('gen', id, growth); return BLOCKS.map((bl) => `${BLOCK_LABEL[bl]}${o.out[bl] ? o.out[bl] + b : 0}`).join('・'); }
    if (k === 'storage') { const o = storageOptions().find((x) => x.id === id)!; return `ためる最大 ${o.cap + growth03('storage', id, growth)}`; }
    const o = savingOptions().find((x) => x.id === id)!; return o.label.replace(/^.*（|）$/g, '');
  };
  return (
    <div className="screen" style={{ background: 'linear-gradient(180deg,#2a3f8f,#9fb7e8)' }} data-testid="placement3">
      <div className="sheet">
        <div className="sheet-head"><span className="panel-title"><Icon name="bolt" size={30} />作戦ボード：ボルトマウンテンの電気</span><div className="chip">目標：昼・夕方・夜すべてで足りる・予算{STAGE03.budget}・環境80以上</div></div>
        <CloseBtn onClick={closeOverlay} />
        <div className="sheet-body">
          <Panel className="scroll plan-scroll" style={{ flex: 1, padding: 12 }}>
            <Diorama running={!!result} sky="linear-gradient(180deg,#1d2b6b 0,#4d6fb8 45%,#eef5fd 45%)" stations={[
              { key: 'gen1', label: `発電① ${STAGE03.gen.find((o) => o.id === plan.gen1)?.label ?? ''}`, art: GEN_ART[plan.gen1 ?? ''] ?? 'card.map.oldplant', mon: plan.gen1 },
              { key: 'gen2', label: `発電② ${STAGE03.gen.find((o) => o.id === plan.gen2)?.label ?? ''}`, art: GEN_ART[plan.gen2 ?? ''] ?? 'card.map.oldplant', mon: plan.gen2 },
              { key: 'storage', label: '蓄電', art: ['fac.battery', 'card.sol.battery'], mon: plan.storage },
              { key: 'saving', label: '省エネ・配分', art: plan.saving === 'link' ? 'card.sol.shift' : plan.saving === 'tech' ? 'card.sol.smart' : 'card.sol.save', mon: plan.saving },
              { key: 'town', label: '町（夜）', art: result?.success ? ['fac.town', 'card.sol.save'] : 'card.map.blackout', value: result ? (result.success ? '夜も明るい！' : '停電する時間がある') : '目標：夜まで足りる', ok: result ? result.success : undefined },
            ]} />
            <div className="time-row" data-testid="time-row">
              {BLOCKS.map((b, i) => {
                const sup = result ? shown.final[b] : shown.supply[b];
                const c = checks[i];
                return (
                  <div key={b} className={`time-card ${b}`} data-testid={`time-${b}`}>
                    <div className={`houses ${c.ok ? 'lit' : 'dark'}`}>{[0, 1, 2].map((k) => <span key={k} className="house"><i /><i /></span>)}</div>
                    <div className="bars">
                      <div className="bar need" style={{ height: shown.demand[b] * 0.5 }} title="必要" />
                      <div className={`bar sup ${sup >= shown.demand[b] ? 'ok' : ''}`} style={{ height: Math.min(80, sup * 0.5) }} title="供給" />
                    </div>
                    <div className="tc-txt"><b>{BLOCK_LABEL[b]}</b> 必要{shown.demand[b]}／{result ? '供給' : '発電'}{sup}</div>
                    <span className={`need-badge inline ${c.ok ? 'ok' : 'ng'}`} data-testid={`need3-${b}`}><Icon name={c.ok ? 'check' : 'hint'} size={16} />{c.ok ? '足りる' : `${c.short} 足りない`}</span>
                  </div>
                );
              })}
            </div>
            <div className="grid" style={{ gridTemplateColumns: '1fr 1fr', gap: 8 }}>
              {groups.map(([k, label, opts]) => (
                <div key={k} className={`card plan-card ${focus === k ? 'focus' : ''}`} data-testid={`s3card-${k}`}>
                  <div className="row" style={{ gap: 6 }}><b style={{ fontSize: 17 }}>{label}</b><span className="chip mini">{GROUP_WHAT[k]}</span></div>
                  <div className="opt-list">
                    {opts.filter((o) => !o.evo || owned.includes(o.id as MonsterId)).map((o) => {
                      const job = o.evo ? evoJobFor('stage03', k, o.id) : undefined;
                      const locked = !!job && !evoUnlocked(job, growth);
                      const have = owned.includes(o.id as MonsterId) && !locked;
                      const usedElsewhere = (Object.entries(plan) as [S3Key, string | undefined][]).some(([kk, v]) => kk !== k && v === o.id);
                      const kind = k === 'storage' ? 'storage' : k === 'saving' ? 'saving' : 'gen';
                      const bonus = growth03(kind, o.id, growth);
                      const rec = RECRUIT_MAP[o.id as MonsterId];
                      return (
                        <div key={o.id + k} className={`opt ${plan[k] === o.id ? 'sel' : ''} ${have ? '' : 'off'} ${usedElsewhere ? 'dim' : ''} ${job ? 'evo-opt' : ''}`} data-testid={`s3-${k}-${o.id}`}
                          onClick={() => have && change((p) => ({ ...p, [k]: p[k] === o.id ? undefined : o.id }))}>
                          <MonImg id={o.id as MonsterId} form={s.monsters[o.id as MonsterId]?.form} silhouette={!have} />
                          <div className="opt-txt">
                            <b>{o.label.replace(/（.*）/, '')}{have || locked ? `・${MONSTER_MAP[o.id as MonsterId].name}` : ''}</b>
                            {have && job && <span className="evo-job">進化で使える専門能力</span>}
                            {have ? <span>{effOf(k, o.id)}・{o.cost}ミラ</span> : locked ? <span className="evo-job" data-testid={`evojob3-${o.id}`}>進化すると使える専門能力（第{job!.form}形態）</span> : <span className="muted">{rec ? `${rec.place}（${METHOD_LABEL[rec.method]}）` : 'まだ仲間じゃない'}</span>}
                            {have && bonus > 0 && <span className="lv-bonus" data-testid={`bonus3-${o.id}`}>Lv・進化で強化</span>}
                            {usedElsewhere && <span className="muted">ほかで働いている</span>}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          </Panel>
          <div className="col" style={{ width: 360 }}>
            <div className="panel budget-box" data-testid="budget-breakdown">
              <b><Icon name="coin" size={20} />事業予算と効果</b>
              <table><tbody>{rows.map((x) => <tr key={x.key}><th>{x.label}{x.who ? `（${MONSTER_MAP[x.who as MonsterId]?.name ?? x.who}）` : ''}</th><td>{x.cost}</td><td className="eff">{x.effect}</td></tr>)}</tbody></table>
              <Meter label="合計" value={r.cost} max={160} goal={STAGE03.budget} color={r.overBudget ? '#ff7a4a' : 'linear-gradient(90deg,#ffe680,#ffb300)'} suffix={` / ${STAGE03.budget}`} />
            </div>
            <Btn variant="gold" size="big" disabled={r.overBudget || r.duplicate} onClick={() => { setResult(r); setTries((t) => t + 1); toTop(); sfx(r.success ? 'fanfare' : 'ng'); }} testId="btn-run3">1日を実行！</Btn>
            {r.duplicate && <div className="muted" style={{ fontWeight: 800 }}>同じミラモンは1か所だけで働けるよ。</div>}
            <BackToBoard stage="stage03" />
            {result && (() => { const b0 = simulate03({}); const cmp = <CompareMini rows={[['電気が足りた割合', `${Math.round(b0.ratio * 100)}%`, `${Math.round(result.ratio * 100)}%`, result.success], ['環境指標', b0.environment, result.environment, result.environment >= 80], ['費用', '0ミラ', `${result.cost}ミラ`, !result.overBudget]]} />; return result.success
              ? <Panel className="pop" style={{ textAlign: 'center' }}><div className="ribbon" style={{ fontSize: 22 }}>夜も明かりがついた！</div>{cmp}<div style={{ fontSize: 14, fontWeight: 800, marginTop: 6 }} data-testid="fail-story3">{failStory03(plan, result)}</div><div style={{ margin: 10, flexWrap: "wrap", justifyContent: "center", gap: 8 }} className="row"><MonsterWorkButton plan={{ stage: 'stage03', plan }} /><Btn variant="gold" onClick={finish} testId="btn-finish3">ボルトマウンテンへ</Btn></div></Panel>
              : <Panel className="pop"><div className="fail-story" data-testid="fail-story3"><Icon name="hint" size={22} />{failStory03(plan, result)}</div>{tries > 1 && <ul style={{ paddingLeft: 20, margin: '6px 0' }}>{result.hints.map((h, i) => <li key={i}>{h}</li>)}</ul>}{cmp}<Btn variant="gold" onClick={() => { setFocus(weakPart03(plan, result)); setResult(null); }} testId="btn-retry3">作戦ボードで見直す</Btn></Panel>; })()}
            <div className="muted">家の窓＝その時間に電気が足りているか。昼に余った電気は蓄電で夕方・夜に回せるよ。※架空の学習モデル</div>
          </div>
        </div>
      </div>
    </div>
  );
}
