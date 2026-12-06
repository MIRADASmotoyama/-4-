import { useEffect, useMemo, useRef, useState } from 'react';
import { Btn, CloseBtn, MonImg, Panel, useGame } from '../components/common';
import { Icon } from '../components/Icon';
import { SLOTS, STAGE01, STAGE01_TECH, compareStage01, optionsFor, simulate, isLocal, localLabel, growthBonus, strategyOf, STRATEGY_LABEL, partChecks, weakSlot, type Growth, type Slot, type Team } from '../../core/rules/stage01';
import { RECRUIT_MAP, METHOD_LABEL } from '../../core/rules/recruit';
import { Art, hasOfficialArt } from '../components/Art';
import { Stage2 } from './Stage2Plan';
import { evoJobFor, evoUnlocked } from '../../core/rules/evojobs';
import { Stage3 } from './Stage3Plan';
import { BackToBoard, Meter, boardTeam, ownedNonBorrowed } from './placementParts';
import { MONSTER_MAP, levelForExp } from '../../content/monsters';
import { usedActionIds } from '../../content/actions';
import { MonsterWorkButton, MonsterWorkPanel } from '../components/MonsterWork';
import { TECH_MAP } from '../../content/techs';
import { closeOverlay, openScreen, runActions, startDialogue } from '../../core/engine';
import { boardFor } from '../../content/boards';
import { store } from '../../core/store';
import type { MonsterId } from '../../core/types';
import { sfx } from '../../core/audio';

export function PlacementScreen() {
  const g = useGame();
  const stage = (g.ui.overlayParams.stage as string) ?? 'stage01';
  if (stage === 'stage02') return <Stage2 />;
  if (stage === 'stage03') return <Stage3 />;
  return <Stage1 />;
}

const SLOT_INFO: Record<Slot, { label: string; icon: string; x: number; desc: string; role: string; art: string }> = {
  water: { label: '水源', icon: 'drop', x: 10, desc: '畑へ送る水の量', role: '水を確保する', art: 'fac.water' },
  farm: { label: '農場', icon: 'leaf', x: 29.5, desc: '作物をつくる量', role: '作物を育てる', art: 'fac.farm' },
  storage: { label: '倉庫', icon: 'snow', x: 49, desc: '傷まずに保存できる割合', role: '食料を保存する', art: 'fac.storage' },
  delivery: { label: '配送センター', icon: 'truck', x: 68.5, desc: '店まで運べる量', role: '食料を運ぶ', art: 'fac.delivery' },
};
const MARKET_X = 89;

function Stage1() {
  const g = useGame();
  const s = g.save;
  const owned = ownedNonBorrowed();
  const [team, setTeam] = useState<Team>(() => {
    const pre = boardTeam();
    if (pre) {
      const t: Team = {};
      for (const sl of SLOTS) { const id = pre[sl]; if (id && optionsFor(sl).some((o) => o.id === id) && (isLocal(id) || owned.includes(id as MonsterId))) t[sl] = id; }
      return t;
    }
    const best = s.stageBest.stage01;
    return best ? (Object.fromEntries(best.team.map((id) => [SLOTS.find((sl) => optionsFor(sl).some((o) => o.id === id))!, id])) as Team) : {};
  });
  const [techs, setTechs] = useState<string[]>([]);
  const [picking, setPicking] = useState<Slot | null>(null);
  const [phase, setPhase] = useState<'plan' | 'run' | 'result'>('plan');
  const [step, setStep] = useState(0);
  const [tries, setTries] = useState(0);
  const growth: Growth = useMemo(() => Object.fromEntries(owned.map((id) => [id, { level: s.monsters[id]?.level ?? 1, form: s.monsters[id]?.form ?? 1 }])), [s.monsters]); // eslint-disable-line react-hooks/exhaustive-deps
  const res = useMemo(() => simulate(team, techs, growth), [team, techs, growth]);
  const strategy = strategyOf(team, techs, res);
  const cmp = useMemo(() => compareStage01(res), [res]);
  const checks = partChecks(res);
  const [focus, setFocus] = useState<Slot | null>(null);
  const usedIds = Object.values(team);
  const availTech = STAGE01_TECH.filter((t) => s.techs.includes(t.id));
  useEffect(() => {
    if (phase !== 'run') return;
    setStep(0);
    const id = window.setInterval(() => setStep((x) => {
      if (x >= 5) { window.clearInterval(id); setTimeout(() => setPhase('result'), 500); return x; }
      sfx('tick');
      return x + 1;
    }), 900);
    return () => window.clearInterval(id);
  }, [phase]);
  useEffect(() => { if (phase === 'result') sfx(res.success ? 'fanfare' : 'ng'); }, [phase]); // eslint-disable-line react-hooks/exhaustive-deps
  const run = () => {
    if (res.overBudget) { sfx('ng'); return; }
    setTries((t) => t + 1);
    setPhase('run');
    sfx('link');
  };
  const [resTab, setResTab] = useState<'cmp' | 'work'>('cmp');
  const finished = useRef(false);
  const finish = () => {
    if (finished.current) return;
    finished.current = true;
    const team2 = (Object.values(team) as string[]).filter((id) => !isLocal(id));
    store.setSave((sv) => {
      sv.stageBest.stage01 = { success: true, team: team2, score: { 届いた量: res.delivered, 環境: res.environment, 費用: res.cost }, at: Date.now() };
      for (const id of team2) {
        const m = sv.monsters[id as MonsterId];
        if (m) { m.exp += 40; m.level = levelForExp(m.exp); }
      }
      sv.usedActions.stage01 = usedActionIds({ stage: 'stage01', team, techs });
    });
    closeOverlay();
    runActions([{ type: 'exp', amount: 10 }, { type: 'fx', kind: 'restore' }]);
    startDialogue('s1_clear');
  };
  const running = phase !== 'plan';
  const st = running ? step : -1; // animation step: 1 water, 2 crops, 3 storage, 4 trucks, 5 market
  const flows = [
    { x: SLOT_INFO.water.x, label: `水 ${res.waterCapacity}` },
    { x: SLOT_INFO.farm.x, label: `生産 ${res.production}人分` },
    { x: SLOT_INFO.storage.x, label: `保存 ${res.preserved}人分` },
    { x: SLOT_INFO.delivery.x, label: `配送 ${res.delivered}人分` },
    { x: MARKET_X, label: `市場 ${res.delivered}/100` },
  ];
  const bg = res.success && phase === 'result' ? 'bg.greenland.after' : 'bg.greenland.before';
  return (
    <div className="screen proj-screen" data-testid="placement">
      <div className="sheet">
        <div className="sheet-head">
          <span className="panel-title"><Icon name="leaf" size={30} />グリーンランド食料プロジェクト</span>
          <div className="chip" style={{ fontSize: 15 }}>目標：100人に90人分以上・予算{STAGE01.budget}ミラ以内・環境80以上</div>
        </div>
        <CloseBtn onClick={closeOverlay} />
        <div className={`sim-map proj-map ${running ? 'running' : ''}`} data-step={st}>
          {hasOfficialArt(bg) ? <Art slot={bg} fit="cover" className="proj-bg" style={{ position: 'absolute', inset: 0 }} /> : <div className="proj-bg-css" />}
          <div className="proj-sub">{phase === 'plan' ? <>作戦ボード：<span className="need-ng">赤い場所</span>が、まだ足りない所。タップして力を選ぼう</> : 'ミラモンの力で「水・生産・保存・配送」をつなぎ、市場に食料を届けよう！'}</div>
          <svg viewBox="0 0 1000 380" preserveAspectRatio="none" className="proj-road">
            <path d="M60 268 H960" stroke="#ead7a8" strokeWidth="40" strokeLinecap="round" />
            <path d="M60 268 H960" stroke="#cdb98d" strokeWidth="4" strokeDasharray="20 16" />
            {st >= 1 && <path d={`M100 268 H${SLOT_INFO.farm.x * 10}`} className="flow-water" />}
            {st >= 2 && <path d={`M${SLOT_INFO.farm.x * 10} 268 H${SLOT_INFO.delivery.x * 10}`} className="flow-food" />}
            {st >= 4 && <path d={`M${SLOT_INFO.delivery.x * 10} 268 H${MARKET_X * 10}`} className="flow-food" />}
          </svg>
          {SLOTS.map((sl) => {
            const id = team[sl];
            const info = SLOT_INFO[sl];
            const opt = optionsFor(sl).find((o) => o.id === id);
            return (
              <div key={sl} className={`station ${focus === sl && phase === 'plan' ? 'focus' : ''}`} style={{ left: `${info.x}%` }}>
                {phase === 'plan' && (() => { const c = checks.find((x) => x.slot === sl)!; return <div className={`need-badge ${c.ok ? 'ok' : 'ng'}`} data-testid={`need-badge-${sl}`}><Icon name={c.ok ? 'check' : 'hint'} size={18} />{c.label}{c.ok ? '' : '・足りない'}</div>; })()}
                <Art slot={info.art} size={132} className="fac" iconScale={0.55} />
                <div className={`well ${id ? 'filled' : ''}`} onClick={() => phase === 'plan' && setPicking(sl)} data-testid={`slot-${sl}`}>
                  {id ? (isLocal(id) ? <span className="local-help" data-testid={`local-${sl}`}><Art slot={`icon.local.${sl}`} size={60} iconScale={0.9} /></span> : <MonImg id={id as MonsterId} form={s.monsters[id as MonsterId]?.form} className={running ? 'working' : ''} />) : <span className="plus">＋</span>}
                </div>
                <div className="nm"><Icon name={info.icon} size={20} />{info.label}</div>
                <div className="role">{opt ? `${isLocal(id) ? '住民の協力' : MONSTER_MAP[id as MonsterId].name}：${opt.cost}ミラ` : `（${info.role}）`}</div>
                {sl === 'farm' && st >= 2 && <div className="fx-crops">{[0, 1, 2, 3, 4].map((i) => <Icon key={i} name="leaf" size={26} style={{ animationDelay: `${i * 0.12}s` }} />)}</div>}
                {sl === 'storage' && st >= 3 && <div className={`fx-cold ${res.retention > 0.8 ? 'on' : ''}`}>{[0, 1, 2].map((i) => <Icon key={i} name={res.retention > 0.8 ? 'snow' : 'box'} size={24} style={{ animationDelay: `${i * 0.2}s` }} />)}</div>}
              </div>
            );
          })}
          {st >= 4 && <div className="fx-truck" style={{ left: `${SLOT_INFO.delivery.x}%`, ['--dx' as string]: `${(MARKET_X - SLOT_INFO.delivery.x) * 12.1}px` }}><Icon name="truck" size={46} /></div>}
          <div className="station market" style={{ left: `${MARKET_X}%` }}>
            <Art slot="fac.market" size={132} className="fac" iconScale={0.55} />
            <div className={`shelf ${st >= 5 ? (res.success ? 'full' : 'some') : ''}`}><Icon name="shop" size={52} /></div>
            <div className="nm"><Icon name="shop" size={20} />市場</div>
            <div className="role">（食料を届ける先）</div>
          </div>
          {running && flows.map((f, i) => st >= i + 1 && <div key={i} className="flow-num pop" style={{ left: `${f.x}%`, top: '11%' }}>{f.label}</div>)}
        </div>
        <div className="row" style={{ marginTop: 12, alignItems: 'stretch' }}>
          <Panel style={{ flex: 1, padding: 14 }}>
            <Meter label="事業予算" value={res.cost} max={160} goal={STAGE01.budget} color={res.overBudget ? '#ff7a4a' : 'linear-gradient(90deg,#ffe680,#ffb300)'} suffix={` / ${STAGE01.budget}ミラ`} />
            <div className="muted" style={{ fontSize: 15 }}>主な効果：食料の「水 → 生産 → 保存 → 配送 → 市場」のしくみを整える。事業予算はキミのおさいふとは別のお金。何回でも試せるよ（おさいふのミラは減らない）。</div>
            {availTech.length > 0 && phase === 'plan' && (
              <div className="row" style={{ flexWrap: 'wrap', marginTop: 6 }}>
                <b>技術カード：</b>
                {availTech.map((t) => (
                  <button key={t.id} className={`tab ${techs.includes(t.id) ? 'on' : ''}`} onClick={() => setTechs((ts) => (ts.includes(t.id) ? ts.filter((x) => x !== t.id) : [...ts, t.id]))} data-testid={`techcard-${t.id}`}>
                    <Icon name="link" size={22} />{TECH_MAP[t.id].name}（{t.cost}ミラ）
                  </button>
                ))}
              </div>
            )}
          </Panel>
          <div className="col" style={{ width: 330 }}>
            {phase === 'plan' && <Btn variant="gold" size="big" onClick={run} disabled={res.overBudget} testId="btn-run">計画を実行！</Btn>}
            {phase === 'plan' && <BackToBoard stage="stage01" />}
            {phase === 'plan' && res.overBudget && <div className="panel" style={{ padding: 10, fontSize: 16, fontWeight: 800 }}>予算オーバー（{res.cost}/{STAGE01.budget}ミラ）。このままでは実行できないよ。</div>}
            {phase === 'run' && <div className="panel" style={{ padding: 12, fontSize: 17, fontWeight: 900, textAlign: 'center' }}>プロジェクト実行中…<br /><span className="muted" style={{ fontSize: 14 }}>水 → 生産 → 保存 → 配送 → 市場</span></div>}
          </div>
        </div>
      </div>
      {phase === 'result' && (
        <div className="overlay-dim" data-testid="proj-result">
          <div className="panel pop proj-result">
            <div className={`ribbon ${res.success ? '' : 'sad'}`} style={{ fontSize: 30 }}>{res.success ? 'プロジェクト成功！' : 'あと少し！ 改善しよう'}</div>
            {res.success && <div className="chip" style={{ fontSize: 16, margin: '6px auto 0' }} data-testid="strategy"><Icon name="star" size={20} />キミの作戦：{STRATEGY_LABEL[strategy]}（ほかの作戦でも解決できるよ）</div>}
            <div className="pr-body">
              <div className="pr-left">
                <div className="pr-talk">
                  {s.partner && <MonImg id={s.partner} form={s.monsters[s.partner]?.form} style={{ width: 110, height: 110, objectFit: 'contain', flex: 'none' }} />}
                  <div className="bubble">{cmp.why}</div>
                </div>
                <Meter label="プロジェクト費用" value={res.cost} max={160} goal={STAGE01.budget} color={res.overBudget ? '#ff7a4a' : 'linear-gradient(90deg,#ffe680,#ffb300)'} suffix="ミラ" />
                <Meter label="届けた食料" value={res.delivered} max={100} goal={90} color={res.delivered >= 90 ? 'linear-gradient(90deg,#6fe08a,#2fb04f)' : '#ff9a6a'} suffix="人分" />
                <Meter label="環境指標" value={res.environment} max={100} goal={80} color={res.environment >= 80 ? 'linear-gradient(90deg,#6fe08a,#2fb04f)' : '#ff9a6a'} />
                <div className="pr-life"><Icon name="home" size={26} /><span><b>くらしの変化：</b>{cmp.life}</span></div>
              </div>
              <div className="pr-right">
                <div className="row" style={{ gap: 6, marginBottom: 4 }}>
                  <button type="button" className={`tab ${resTab === 'cmp' ? 'on' : ''}`} onClick={() => setResTab('cmp')} data-testid="rtab-cmp">結果のくらべっこ</button>
                  <button type="button" className={`tab ${resTab === 'work' ? 'on' : ''}`} onClick={() => setResTab('work')} data-testid="rtab-work">ミラモンのはたらき</button>
                </div>
                {resTab === 'work' ? <MonsterWorkPanel plan={{ stage: 'stage01', team, techs }} /> : <>
                <table className="pr-table" data-testid="compare">
                  <thead><tr><th></th><th>解決前</th><th></th><th>解決後</th><th>目標</th></tr></thead>
                  <tbody>{cmp.rows.map((r) => <tr key={r.label}><th>{r.label}</th><td>{r.before}{r.unit}</td><td className="ar">→</td><td className={r.good ? 'good' : 'bad'}>{r.after}{r.unit}</td><td className="goal">{r.goal}</td></tr>)}</tbody>
                </table>
                <div className="pr-list ok"><b><Icon name="check" size={20} />改善したこと</b>{cmp.improved.length ? <ul>{cmp.improved.map((x) => <li key={x}>{x}</li>)}</ul> : <div className="muted">まだ変化なし</div>}</div>
                <div className="pr-list ng"><b><Icon name="hint" size={20} />残っている課題</b>
                  {cmp.remaining.length ? <ul data-testid="hints">{cmp.remaining.slice(0, res.success ? 3 : tries > 1 ? 3 : 1).map((x) => <li key={x}>{x}</li>)}</ul> : <div className="muted" data-testid="hints">大きな課題は残っていない！</div>}
                </div>
                </>}
              </div>
            </div>
            <div className="row" style={{ justifyContent: 'flex-end', marginTop: 10 }}>
              {res.success ? (
                <>
                  <Btn onClick={() => setPhase('plan')} testId="btn-replan">計画を見直す</Btn>
                  <Btn variant="gold" icon="next" onClick={finish} testId="btn-finish">グリーンランドへ</Btn>
                </>
              ) : (
                <>
                  <BackToBoard stage="stage01" />
                  <Btn variant="gold" onClick={() => { setFocus(weakSlot(res)); setPhase('plan'); }} testId="btn-retry">作戦ボードで見直す</Btn>
                </>
              )}
            </div>
          </div>
        </div>
      )}
      {picking && (
        <div className="overlay-dim" onClick={() => setPicking(null)}>
          <Panel className="pop" style={{ width: 760 }}>
            <div style={{ fontSize: 24, fontWeight: 900, marginBottom: 10 }} onClick={(e) => e.stopPropagation()}>{SLOT_INFO[picking].label}に置くミラモン</div>
            <div className="grid" style={{ gridTemplateColumns: 'repeat(3, 1fr)' }} onClick={(e) => e.stopPropagation()}>
              {optionsFor(picking, true).filter((o) => !o.evo || owned.includes(o.id as MonsterId)).map((o) => {
                const local = isLocal(o.id);
                const job = o.evo ? evoJobFor('stage01', picking, o.id) : undefined;
                const locked = !!job && !evoUnlocked(job, growth);
                const have = (local || owned.includes(o.id as MonsterId)) && !locked;
                const usedElsewhere = usedIds.includes(o.id) && team[picking] !== o.id;
                const kind = o.capacity !== undefined ? 'capacity' : o.boost !== undefined ? 'boost' : 'retention';
                const bonus = growthBonus(kind, o.id, growth);
                const eff = o.capacity !== undefined ? (picking === 'water' ? `水 ${o.capacity + bonus}` : `配送 ${o.capacity + bonus}`) : o.boost !== undefined ? `生産 +${o.boost + bonus}` : o.retention !== undefined ? `保存率 ${Math.round(Math.min(1, o.retention + bonus) * 100)}%` : '';
                const rec = RECRUIT_MAP[o.id as MonsterId];
                return (
                  <div key={o.id + (o.evo ? '-evo' : '')} className={`card ${have && !usedElsewhere ? 'click' : ''} ${team[picking] === o.id ? 'sel' : ''} ${local ? 'local-card' : ''} ${job ? 'evo-card' : ''}`} style={{ opacity: have ? 1 : 0.55 }} data-testid={`pick-${o.id}`}
                    onClick={() => { if (!have || usedElsewhere) return; setTeam((t) => ({ ...t, [picking]: o.id })); setPicking(null); setFocus(null); sfx('ok'); }}>
                    {local ? <div className="local-help big"><Art slot={`icon.local.${picking}`} size={90} iconScale={0.8} /></div> : <MonImg id={o.id as MonsterId} silhouette={!have} className="mon" style={{ height: 110 }} />}
                    <div style={{ fontWeight: 900 }}>{local ? localLabel(o.id) : have || locked ? MONSTER_MAP[o.id as MonsterId].name : '？？？'}</div>
                    <div style={{ fontSize: 14, fontWeight: 800 }}>{have ? `${eff}・${o.cost}ミラ・環境${o.ecoDelta >= 0 ? '+' : ''}${o.ecoDelta}` : locked ? `${eff}（第${job!.form}形態から）` : `まだ仲間じゃない`}</div>
                    {have && !local && bonus > 0 && <div className="lv-bonus" data-testid={`bonus-${o.id}`}>Lv・進化のボーナス込み</div>}
                    {local && <div className="muted" style={{ fontSize: 13 }}>ミラモンなしで住民が協力（効果は小さめ）</div>}
                    {job && <div className="evo-job" data-testid={`evojob-${o.id}`}><Icon name="up" size={16} />{locked ? `進化すると覚える仕事：${job.name}` : `進化で覚えた仕事：${job.name}`}</div>}
                    {!have && !locked && rec && <div className="muted" style={{ fontSize: 13 }} data-testid={`howto-${o.id}`}>出会える場所：{rec.place}（{METHOD_LABEL[rec.method]}）</div>}
                    {usedElsewhere && <div className="muted" style={{ fontSize: 13 }}>ほかの場所に配置中</div>}
                  </div>
                );
              })}
            </div>
            <div className="row" style={{ marginTop: 12 }} onClick={(e) => e.stopPropagation()}>
              <Btn onClick={() => { setTeam((t) => { const n = { ...t }; delete n[picking]; return n; }); setPicking(null); }} testId="btn-unassign">外す</Btn>
              <div className="spacer" />
              <Btn onClick={() => setPicking(null)}>とじる</Btn>
            </div>
          </Panel>
        </div>
      )}
    </div>
  );
}
