import { useEffect, useMemo, useRef, useState } from 'react';
import { Btn, CloseBtn, MonImg, Panel, useGame } from '../components/common';
import { Icon } from '../components/Icon';
import { SLOTS, STAGE01, STAGE01_TECH, compareStage01, optionsFor, simulate, isLocal, localLabel, growthBonus, strategyOf, STRATEGY_LABEL, partChecks, weakSlot, type Growth, type Slot, type Team } from '../../core/rules/stage01';
import { RECRUIT_MAP, METHOD_LABEL } from '../../core/rules/recruit';
import { Art, hasOfficialArt } from '../components/Art';
import { STAGE02, simulate02, type S2Plan, type S2Slot } from '../../core/rules/stage02';
import { STAGE03, simulate03, BLOCKS, BLOCK_LABEL, type S3Plan } from '../../core/rules/stage03';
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

/** Team handed over from the problem-solving board (slot → monster id), if any. */
function boardTeam(): Record<string, string> | null {
  const t = store.get().ui.overlayParams.team;
  return t && typeof t === 'object' ? (t as Record<string, string>) : null;
}
function BackToBoard({ stage }: { stage: string }) {
  if (!boardFor(stage)) return null;
  return <Btn size="small" icon="chart" onClick={() => openScreen('board', { stage })} testId="btn-to-board">ボードにもどる</Btn>;
}

/** Facility strip for stages 2/3 (design 07 concept): shows the flow through each facility and who works there. */
interface Station { key: string; label: string; art: string | string[]; mon?: string; value?: string; ok?: boolean }
function Diorama({ stations, running, sky }: { stations: Station[]; running: boolean; sky: string }) {
  return (
    <div className={`diorama ${running ? 'running' : ''}`} style={{ background: sky }} data-testid="diorama">
      <svg className="dio-flow" viewBox="0 0 1000 100" preserveAspectRatio="none"><path d="M40 70 H960" className="dio-road" />{running && <path d="M40 70 H960" className="flow-water" />}</svg>
      {stations.map((st, i) => (
        <div key={st.key} className="dio-st" style={{ left: `${(i + 0.5) * (100 / stations.length)}%` }}>
          <Art slot={st.art} size={84} iconScale={0.55} className="dio-art" />
          {st.mon && <MonImg id={st.mon as MonsterId} className={`dio-mon ${running ? 'working' : ''}`} />}
          <div className="dio-nm">{st.label}</div>
          {st.value && <div className={`dio-val ${st.ok === false ? 'bad' : st.ok ? 'good' : ''}`}>{st.value}</div>}
        </div>
      ))}
    </div>
  );
}

/** Aqua Valley water-flow diorama: source → purifier → tank → pipes → village.
 *  Facility pictures are separate images (art slots); every label and number is drawn here, not baked into the art. */
function WaterFlow({ plan, result }: { plan: S2Plan; result: ReturnType<typeof simulate02> | null }) {
  const ran = !!result;
  const clean = !!plan.purifier;
  const leaky = result ? result.leak > 0.12 : false;
  const xs = [11.5, 31, 50, 69, 88.5]; // station centres (%)
  const seg = (i: number, cls: string) => <path key={i} d={`M${xs[i] * 10 + 50} 124 L${xs[i + 1] * 10 - 50} 124`} className={`wf-seg ${cls} ${ran ? 'run' : ''}`} />;
  const st = (i: number, key: string, art: string | string[], label: string, value: string | undefined, ok?: boolean, mon?: string, extra?: React.ReactNode) => (
    <div key={key} className="wf-st" style={{ left: `${xs[i]}%` }} data-testid={`wf-${key}`}>
      <Art slot={art} size={124} iconScale={0.55} className="wf-art" />
      {mon && <MonImg id={mon as MonsterId} className={`wf-mon ${ran ? 'working' : ''}`} />}
      {extra}
      <div className="wf-nm">{label}</div>
      {value && <div className={`wf-val ${ok === false ? 'bad' : ok ? 'good' : ''}`}>{value}</div>}
    </div>
  );
  return (
    <div className={`waterflow ${ran ? 'ran' : ''}`} data-testid="diorama">
      <div className="wf-title">水の流れ：どこから来て、どうやって安全になり、どこへ届く？</div>
      <svg className="wf-pipes" viewBox="0 0 1000 220" preserveAspectRatio="none">
        <defs>
          <marker id="wf-arrow" viewBox="0 0 10 10" refX="6" refY="5" markerWidth="4" markerHeight="4" orient="auto"><path d="M0 0 L10 5 L0 10 Z" fill="#1d2b53" /></marker>
        </defs>
        {seg(0, 'muddy')}
        {seg(1, clean ? 'clean' : 'muddy')}
        {seg(2, clean ? 'clean' : 'muddy')}
        {seg(3, clean ? (leaky ? 'clean thin' : 'clean') : 'muddy')}
        {[0, 1, 2, 3].map((i) => <path key={`a${i}`} d={`M${(xs[i] + xs[i + 1]) * 5 - 8} 124 L${(xs[i] + xs[i + 1]) * 5 + 8} 124`} className="wf-arrow" markerEnd="url(#wf-arrow)" />)}
      </svg>
      {st(0, 'source', ['fac.spring', 'card.ev.spring'], '水源（わき水・川）', `わき水${STAGE02.springClean}・にごった川${STAGE02.riverDirty}`, undefined, undefined,
        <Art slot="card.ev.river" size={50} iconScale={0.6} className="wf-river" style={{ position: 'absolute', left: 14, top: 70 }} />)}
      {st(1, 'purifier', ['fac.purifier', 'card.sol.purify'], '浄水場', result ? `きれいにした水 ${result.purified}` : plan.purifier ? 'にごった川の水をきれいに' : 'まだだれもいない', plan.purifier ? undefined : false, plan.purifier)}
      {st(2, 'tank', 'fac.tank', '貯水タンク', result ? `ためた水 ${result.total}` : `わき水＋きれいにした水`)}
      {st(3, 'pipe', ['fac.pipe', 'card.sol.pipe'], `水道管（ルート${plan.route}）`, result ? `とちゅうでもれる ${Math.round(result.leak * 100)}%` : plan.route === 'A' ? '森をぬける近道' : '川ぞいの遠回り', result ? !leaky : undefined, plan.pipe,
        <>
          {plan.monitor && <MonImg id={plan.monitor as MonsterId} className="wf-mon2" />}
          {leaky && <div className="wf-drips">{[0, 1, 2].map((k) => <Icon key={k} name="drop" size={18} style={{ animationDelay: `${k * 0.25}s` }} />)}</div>}
        </>)}
      {st(4, 'village', ['fac.village', 'stake.residents'], '村（とどけ先）', result ? `とどいた安全な水 ${result.delivered}/100` : '目標 90以上', result ? result.delivered >= STAGE02.targets.delivered : undefined)}
    </div>
  );
}

/** Small 解決前 → 解決後 table used by the stage 2 / 3 results. */
function CompareMini({ rows }: { rows: [string, string | number, string | number, boolean][] }) {
  return (
    <table className="pr-table" style={{ fontSize: 14, marginTop: 8 }} data-testid="compare">
      <thead><tr><th></th><th>解決前</th><th></th><th>解決後</th></tr></thead>
      <tbody>{rows.map(([l, b, a, good]) => <tr key={l}><th>{l}</th><td>{b}</td><td className="ar">→</td><td className={good ? 'good' : 'bad'}>{a}</td></tr>)}</tbody>
    </table>
  );
}

function ownedNonBorrowed(): MonsterId[] {
  const s = store.get().save;
  return (Object.keys(s.monsters) as MonsterId[]).filter((id) => !s.monsters[id]?.borrowed);
}

function Meter({ label, value, max, goal, color, suffix = '' }: { label: string; value: number; max: number; goal?: number; color: string; suffix?: string }) {
  return (
    <div className="meter" style={{ margin: '6px 0' }}>
      <span style={{ width: 120 }}>{label}</span>
      <div className="bar"><div style={{ width: `${Math.min(100, (value / max) * 100)}%`, background: color }} />{goal !== undefined && <div className="goal" style={{ left: `${(goal / max) * 100}%` }} />}</div>
      <span style={{ width: 90, textAlign: 'right' }}>{value}{suffix}</span>
    </div>
  );
}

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
              {optionsFor(picking).map((o) => {
                const local = isLocal(o.id);
                const have = local || owned.includes(o.id as MonsterId);
                const usedElsewhere = usedIds.includes(o.id) && team[picking] !== o.id;
                const kind = o.capacity !== undefined ? 'capacity' : o.boost !== undefined ? 'boost' : 'retention';
                const bonus = growthBonus(kind, o.id, growth);
                const eff = o.capacity !== undefined ? (picking === 'water' ? `水 ${o.capacity + bonus}` : `配送 ${o.capacity + bonus}`) : o.boost !== undefined ? `生産 +${o.boost + bonus}` : o.retention !== undefined ? `保存率 ${Math.round(Math.min(1, o.retention + bonus) * 100)}%` : '';
                const rec = RECRUIT_MAP[o.id as MonsterId];
                return (
                  <div key={o.id} className={`card ${have && !usedElsewhere ? 'click' : ''} ${team[picking] === o.id ? 'sel' : ''} ${local ? 'local-card' : ''}`} style={{ opacity: have ? 1 : 0.55 }} data-testid={`pick-${o.id}`}
                    onClick={() => { if (!have || usedElsewhere) return; setTeam((t) => ({ ...t, [picking]: o.id })); setPicking(null); setFocus(null); sfx('ok'); }}>
                    {local ? <div className="local-help big"><Art slot={`icon.local.${picking}`} size={90} iconScale={0.8} /></div> : <MonImg id={o.id as MonsterId} silhouette={!have} className="mon" style={{ height: 110 }} />}
                    <div style={{ fontWeight: 900 }}>{local ? localLabel(o.id) : have ? MONSTER_MAP[o.id as MonsterId].name : '？？？'}</div>
                    <div style={{ fontSize: 14, fontWeight: 800 }}>{have ? `${eff}・${o.cost}ミラ・環境${o.ecoDelta >= 0 ? '+' : ''}${o.ecoDelta}` : `まだ仲間じゃない`}</div>
                    {have && !local && bonus > 0 && <div className="lv-bonus" data-testid={`bonus-${o.id}`}>Lv・進化のボーナス込み</div>}
                    {local && <div className="muted" style={{ fontSize: 13 }}>ミラモンなしで住民が協力（効果は小さめ）</div>}
                    {!have && rec && <div className="muted" style={{ fontSize: 13 }} data-testid={`howto-${o.id}`}>出会える場所：{rec.place}（{METHOD_LABEL[rec.method]}）</div>}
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

// ---------------------------------------------------------------- Stage 2
function Stage2() {
  const g = useGame();
  const s = g.save;
  const owned = ownedNonBorrowed();
  const [plan, setPlan] = useState<S2Plan>(() => {
    const pre = boardTeam();
    const p: S2Plan = { route: pre?.route === 'A' ? 'A' : 'B' };
    if (pre) for (const sl of ['purifier', 'pipe', 'monitor'] as S2Slot[]) { const id = pre[sl]; if (id && STAGE02.slots[sl].some((o) => o.id === id) && owned.includes(id as MonsterId)) p[sl] = id; }
    return p;
  });
  const [result, setResult] = useState<ReturnType<typeof simulate02> | null>(null);
  const r = simulate02(plan);
  const slots: [S2Slot, string, string][] = [['purifier', '浄水場', 'drop'], ['pipe', '水道管の整備', 'wrench'], ['monitor', '見回り・センサー', 'signal']];
  const finished = useRef(false);
  const finish = () => {
    if (finished.current) return;
    finished.current = true;
    store.setSave((sv) => { sv.stageBest.stage02 = { success: true, team: [plan.purifier, plan.pipe, plan.monitor].filter(Boolean) as string[], score: { 届いた水: r.delivered, 環境: r.environment, 費用: r.cost }, at: Date.now() }; sv.usedActions.stage02 = usedActionIds({ stage: 'stage02', plan }); sv.flags['stage02.cleared'] = true; sv.stages.stage02 = 'cleared'; sv.stages.stage03 = sv.stages.stage03 === 'cleared' ? 'cleared' : 'open'; });
    closeOverlay();
    runActions([{ type: 'fx', kind: 'restore' }, { type: 'save' }]);
    startDialogue('s2_clear');
  };
  return (
    <div className="screen" style={{ background: 'linear-gradient(180deg,#bfe8ff,#4cc3f0)' }} data-testid="placement2">
      <div className="sheet">
        <div className="sheet-head"><span className="panel-title"><Icon name="drop" size={30} />水の計画：アクアバレー</span><div className="chip">目標：安全な水 90以上・予算{STAGE02.budget}・環境80以上</div></div>
        <CloseBtn onClick={closeOverlay} />
        <div className="sheet-body">
          <Panel className="scroll" style={{ flex: 1, padding: 16 }}>
            <WaterFlow plan={plan} result={result} />
            <div className="row" style={{ gap: 18, alignItems: 'stretch' }}>
              {slots.map(([sl, label, ic]) => (
                <div key={sl} className="card" style={{ flex: 1 }}>
                  <div className="row"><Icon name={ic} size={34} /><b style={{ fontSize: 20 }}>{label}</b></div>
                  <div className="row" style={{ flexWrap: 'wrap', marginTop: 8 }}>
                    {STAGE02.slots[sl].map((o) => {
                      const have = owned.includes(o.id as MonsterId);
                      const used = Object.entries(plan).some(([k, v]) => k !== sl && v === o.id);
                      return (
                        <div key={o.id} className={`mini-mon ${plan[sl] === o.id ? 'sel' : ''}`} style={{ opacity: have && !used ? 1 : 0.35 }} data-testid={`s2-${sl}-${o.id}`}
                          onClick={() => have && !used && setPlan((p) => ({ ...p, [sl]: p[sl] === o.id ? undefined : o.id }))}>
                          <MonImg id={o.id as MonsterId} silhouette={!have} /><span className="lv">{o.cost}ミラ</span>
                        </div>
                      );
                    })}
                  </div>
                  <div style={{ fontSize: 13, fontWeight: 800, marginTop: 6 }}>{sl === 'purifier' ? '川のにごった水をきれいにする量' : sl === 'pipe' ? '水もれを減らす' : 'もれやにごりを早く見つける'}</div>
                </div>
              ))}
            </div>
            <div className="row" style={{ marginTop: 14 }}>
              <b style={{ fontSize: 20 }}>水道のルート：</b>
              {(['A', 'B'] as const).map((k) => (
                <button key={k} className={`tab ${plan.route === k ? 'on' : ''}`} onClick={() => setPlan((p) => ({ ...p, route: k }))} data-testid={`s2-route-${k}`}>{k}：{STAGE02.routes[k].label}（{STAGE02.routes[k].cost}ミラ・環境{STAGE02.routes[k].ecoDelta}）</button>
              ))}
            </div>
            <div className="panel" style={{ marginTop: 14, padding: 12 }}>
              <Meter label="費用" value={r.cost} max={160} goal={STAGE02.budget} color={r.overBudget ? '#ff7a4a' : 'linear-gradient(90deg,#ffe680,#ffb300)'} suffix="ミラ" />
              {result && <>
                <Meter label="わき水" value={STAGE02.springClean} max={160} color="#7fe3ff" />
                <Meter label="浄化した川の水" value={result.purified} max={160} color="#3fb7ea" />
                <Meter label="村に届いた水" value={result.delivered} max={100} goal={90} color={result.delivered >= 90 ? 'linear-gradient(90deg,#6fe08a,#2fb04f)' : '#ff9a6a'} />
                <Meter label="環境指標" value={result.environment} max={100} goal={80} color={result.environment >= 80 ? 'linear-gradient(90deg,#6fe08a,#2fb04f)' : '#ff9a6a'} />
              </>}
            </div>
          </Panel>
          <div className="col" style={{ width: 360 }}>
            <Btn variant="gold" size="big" disabled={r.overBudget} onClick={() => { setResult(r); sfx(r.success ? 'fanfare' : 'ng'); }} testId="btn-run2">実行！</Btn>
            <BackToBoard stage="stage02" />
            {result && (() => { const b0 = simulate02({ route: 'B' }); const cmp = <CompareMini rows={[['村に届いた水', b0.delivered, result.delivered, result.delivered >= STAGE02.targets.delivered], ['環境指標', 90, result.environment, result.environment >= STAGE02.targets.environment], ['費用', '0ミラ', `${result.cost}ミラ`, !result.overBudget]]} />; return result.success
              ? <Panel className="pop" style={{ textAlign: 'center' }}><div className="ribbon">安全な水が届いた！</div>{cmp}<div style={{ fontSize: 14, fontWeight: 800, marginTop: 6 }}>きれいにする（浄化）・もれを減らす（水道管）・見張る（センサー）を組み合わせたから届いたよ。</div><div style={{ margin: 10 }} className="row"><MonsterWorkButton plan={{ stage: 'stage02', plan }} /><Btn variant="gold" onClick={finish} testId="btn-finish2">アクアバレーへ</Btn></div></Panel>
              : <Panel className="pop"><b>改善のヒント</b><ul style={{ paddingLeft: 20 }}>{result.hints.map((h, i) => <li key={i}>{h}</li>)}</ul>{cmp}</Panel>; })()}
            <div className="muted">※架空の学習モデルです。</div>
          </div>
        </div>
      </div>
      <span style={{ display: 'none' }}>{s.mira}</span>
    </div>
  );
}

// ---------------------------------------------------------------- Stage 3
const GEN_ART: Record<string, string[]> = { ener: ['fac.solar', 'card.sol.solar'], aqua: ['fac.hydro', 'card.sol.hydro'], gear: ['fac.wind', 'card.sol.wind'] };

function Stage3() {
  const owned = ownedNonBorrowed();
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
  const r = simulate03(plan);
  type K = keyof S3Plan;
  const groups: [K, string, { id: string; label: string; cost: number }[]][] = [
    ['gen1', '発電所①', STAGE03.gen], ['gen2', '発電所②', STAGE03.gen], ['storage', '蓄電', STAGE03.storage], ['saving', '省エネ', STAGE03.saving],
  ];
  const finished = useRef(false);
  const finish = () => {
    if (finished.current) return;
    finished.current = true;
    store.setSave((sv) => { sv.stageBest.stage03 = { success: true, team: Object.values(plan).filter(Boolean) as string[], score: { 電気: Math.round(r.ratio * 100), 環境: r.environment, 費用: r.cost }, at: Date.now() }; sv.usedActions.stage03 = usedActionIds({ stage: 'stage03', plan }); sv.flags['stage03.cleared'] = true; sv.stages.stage03 = 'cleared'; });
    closeOverlay();
    runActions([{ type: 'fx', kind: 'restore' }, { type: 'save' }]);
    startDialogue('s3_clear');
  };
  return (
    <div className="screen" style={{ background: 'linear-gradient(180deg,#2a3f8f,#ffb347)' }} data-testid="placement3">
      <div className="sheet">
        <div className="sheet-head"><span className="panel-title"><Icon name="bolt" size={30} />電気の計画：ボルトマウンテン</span><div className="chip">目標：昼・夕方・夜すべてで電気が足りる・予算{STAGE03.budget}・環境80以上</div></div>
        <CloseBtn onClick={closeOverlay} />
        <div className="sheet-body">
          <Panel className="scroll" style={{ flex: 1, padding: 14 }}>
            <Diorama running={!!result} sky="linear-gradient(180deg,#2a3f8f 0,#ffb347 45%,#9bc96a 45%)" stations={[
              { key: 'gen1', label: `発電① ${STAGE03.gen.find((o) => o.id === plan.gen1)?.label ?? ''}`, art: GEN_ART[plan.gen1 ?? ''] ?? 'card.map.oldplant', mon: plan.gen1 },
              { key: 'gen2', label: `発電② ${STAGE03.gen.find((o) => o.id === plan.gen2)?.label ?? ''}`, art: GEN_ART[plan.gen2 ?? ''] ?? 'card.map.oldplant', mon: plan.gen2 },
              { key: 'storage', label: '蓄電', art: ['fac.battery', 'card.sol.battery'], mon: plan.storage },
              { key: 'saving', label: '省エネ・配分', art: plan.saving === 'link' ? 'card.sol.shift' : plan.saving === 'tech' ? 'card.sol.smart' : 'card.sol.save', mon: plan.saving },
              { key: 'town', label: '町（夜）', art: result?.success ? ['fac.town', 'card.sol.save'] : 'card.map.blackout', value: result ? (result.success ? '夜も明るい！' : '停電する時間がある') : '目標：夜まで足りる', ok: result ? result.success : undefined },
            ]} />
            <div className="grid" style={{ gridTemplateColumns: '1fr 1fr', gap: 10 }}>
              {groups.map(([k, label, opts]) => (
                <div key={k} className="card">
                  <b style={{ fontSize: 19 }}>{label}</b>
                  <div className="row" style={{ flexWrap: 'wrap', marginTop: 6 }}>
                    {opts.map((o) => {
                      const have = owned.includes(o.id as MonsterId);
                      return (
                        <div key={o.id + k} className={`card ${have ? 'click' : ''} ${plan[k] === o.id ? 'sel' : ''}`} style={{ padding: 4, width: 150, opacity: have ? 1 : 0.4 }} data-testid={`s3-${k}-${o.id}`}
                          onClick={() => have && setPlan((p) => ({ ...p, [k]: p[k] === o.id ? undefined : o.id }))}>
                          <div className="row" style={{ gap: 4 }}><MonImg id={o.id as MonsterId} silhouette={!have} style={{ width: 46, height: 46, objectFit: 'contain' }} /><div style={{ fontSize: 13, fontWeight: 900 }}>{o.label}<br />{o.cost}ミラ</div></div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
            <div className="row" style={{ marginTop: 8, alignItems: 'flex-end', height: 140, gap: 30, justifyContent: 'center' }}>
              {BLOCKS.map((b) => {
                const shown = result ?? r;
                const sup = result ? shown.final[b] : shown.supply[b];
                return (
                  <div key={b} style={{ textAlign: 'center' }}>
                    <div className="row" style={{ alignItems: 'flex-end', gap: 6, height: 104 }}>
                      <div title="必要" style={{ width: 46, height: shown.demand[b] * 0.7, background: '#ff9a6a', border: '3px solid #1d2b53', borderRadius: 8 }} />
                      <div title="供給" style={{ width: 46, height: Math.min(104, sup * 0.7), background: sup >= shown.demand[b] ? '#6fe08a' : '#ffe680', border: '3px solid #1d2b53', borderRadius: 8 }} />
                    </div>
                    <div style={{ fontWeight: 900 }}>{BLOCK_LABEL[b]}：必要{shown.demand[b]}／供給{sup}</div>
                  </div>
                );
              })}
            </div>
            <Meter label="費用" value={r.cost} max={160} goal={STAGE03.budget} color={r.overBudget ? '#ff7a4a' : 'linear-gradient(90deg,#ffe680,#ffb300)'} suffix="ミラ" />
          </Panel>
          <div className="col" style={{ width: 360 }}>
            <Btn variant="gold" size="big" disabled={r.overBudget || r.duplicate} onClick={() => { setResult(r); sfx(r.success ? 'fanfare' : 'ng'); }} testId="btn-run3">1日を実行！</Btn>
            <BackToBoard stage="stage03" />
            {result && (() => { const b0 = simulate03({}); const cmp = <CompareMini rows={[['電気が足りた割合', `${Math.round(b0.ratio * 100)}%`, `${Math.round(result.ratio * 100)}%`, result.success], ['環境指標', b0.environment, result.environment, result.environment >= 80], ['費用', '0ミラ', `${result.cost}ミラ`, !result.overBudget]]} />; return result.success
              ? <Panel className="pop" style={{ textAlign: 'center' }}><div className="ribbon">夜も明かりがついた！</div>{cmp}<div style={{ fontSize: 14, fontWeight: 800, marginTop: 6 }}>つくる・ためる・上手に使うを組み合わせたから、夕方と夜も足りたよ。</div><div style={{ margin: 10 }} className="row"><MonsterWorkButton plan={{ stage: 'stage03', plan }} /><Btn variant="gold" onClick={finish} testId="btn-finish3">ボルトマウンテンへ</Btn></div></Panel>
              : <Panel className="pop"><b>改善のヒント</b><ul style={{ paddingLeft: 20 }}>{result.hints.map((h, i) => <li key={i}>{h}</li>)}</ul>{cmp}</Panel>; })()}
            <div className="muted">緑＝供給、オレンジ＝必要な量。昼に余った電気は蓄電で夕方・夜に回せるよ。※架空の学習モデル</div>
          </div>
        </div>
      </div>
    </div>
  );
}
