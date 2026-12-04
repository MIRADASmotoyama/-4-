// REAL WORLD DISCOVERY — opened only after a stage clear (optional button on the reward screen / zukan).
// Flow: problem solved → monsters used → work done → why needed → similar real jobs →
// real companies & public work → resources → next question. Cases follow the actions actually used.
import { useEffect, useMemo, useState } from 'react';
import { Btn, CloseBtn, MonImg, useGame } from '../components/common';
import { Icon } from '../components/Icon';
import { Art, hasOfficialArt } from '../components/Art';
import { jobSceneSlot } from '../../content/workScenes';
import { WorkScene } from '../components/MonsterWork';
import { StageJourney } from '../components/StageJourney';
import { boardFor } from '../../content/boards';
import { MONSTER_MAP } from '../../content/monsters';
import { ACTIONS } from '../../content/actions';
import { CASES, MISSIONS, NEXT_QUESTION, canOpenDiscovery, caseVisible, casesFor, checkMission, discoverySteps, displayName, featureOpen, type BusinessCase } from '../../content/discovery';
import { closeOverlay, openScreen, runActions } from '../../core/engine';
import { store } from '../../core/store';
import type { MonsterId, SaveData } from '../../core/types';
import { sfx } from '../../core/audio';

const STAGE_NAME: Record<string, string> = { stage01: 'グリーンランド', stage02: 'アクアバレー', stage03: 'ボルトマウンテン' };

/** Actions used in a stage (saved on clear; older saves fall back to the best team). */
export function usedFor(s: SaveData, stage: string): string[] {
  const saved = s.usedActions[stage];
  if (saved?.length) return saved;
  const team = s.stageBest[stage]?.team ?? [];
  const out: string[] = [];
  for (const m of team) {
    const a = ACTIONS.find((x) => x.stageId === stage && x.monsterId === m && x.slot && !x.trap && !out.includes(x.actionId));
    if (a) out.push(a.actionId);
  }
  return out;
}

function CaseCard({ c }: { c: BusinessCase }) {
  const [more, setMore] = useState(false);
  const name = displayName(c);
  if (!name) {
    return (
      <div className="card dc-case unverified" data-testid={`case-${c.companyId}`}>
        <div className="row"><span className="z-kind real">確認中</span><b>この仕事をしている会社もあるよ</b></div>
        <div style={{ fontSize: 15, fontWeight: 700 }}>仕事：{c.businessTitle.replace('（候補）', '')}</div>
        <div className="muted" style={{ fontSize: 13 }}>公式の情報をまだ確認できていないので、会社の名前は出していません。</div>
      </div>
    );
  }
  const kind = c.kind === 'company' ? <span className="z-kind real">実在の会社</span> : <span className="z-kind game" style={{ background: '#dff5e3' }}>{c.kind === 'public' ? '公共の仕事' : '仕事の種類'}</span>;
  return (
    <div className="card dc-case" data-testid={`case-${c.companyId}`}>
      <div className="row" style={{ alignItems: 'flex-start' }}>
        <div className="row" style={{ gap: 0 }}>{c.relatedMonsterIds.slice(0, 3).map((m) => <MonImg key={m} id={m as MonsterId} style={{ width: 46, height: 46, objectFit: 'contain' }} />)}</div>
        <div style={{ flex: 1 }}>
          <div className="row">{kind}<b style={{ fontSize: 19 }}>{name}</b></div>
          <div style={{ fontSize: 15, fontWeight: 900, color: '#2a5bd7' }}>{c.businessTitle}</div>
          <div style={{ fontSize: 15, fontWeight: 700 }}>{c.explanationForChildren}</div>
        </div>
      </div>
      {more ? (
        <div className="dc-more" data-testid={`case-more-${c.companyId}`}>
          {c.socialProblem && <div><b>どんな困りごと？</b>{c.socialProblem}</div>}
          {c.providedValue && <div><b>何をしている？</b>{c.providedValue}</div>}
          {c.customerType && <div><b>だれのため？</b>{c.customerType}</div>}
          {c.revenueModel && <div><b>お金はどこから？</b>{c.revenueModel}</div>}
          <div><b>くわしく：</b>{c.detailedExplanation}</div>
          {c.verificationStatus === 'verified' && <div className="muted" style={{ fontSize: 13 }}>出典：公式サイト {c.officialSourceUrl}（確認日 {c.sourceCheckedAt}）／学ぶための紹介で、広告や投資のすすめではありません。</div>}
          <div><Btn size="small" onClick={() => setMore(false)}>とじる</Btn></div>
        </div>
      ) : <div><Btn size="small" icon="book" onClick={() => setMore(true)} testId={`case-open-${c.companyId}`}>詳しく見る</Btn></div>}
    </div>
  );
}

export function DiscoveryScreen() {
  const g = useGame();
  const s = g.save;
  const stage = (g.ui.overlayParams.stage as string) ?? 'stage01';
  const used = useMemo(() => usedFor(s, stage), [s, stage]);
  const steps = useMemo(() => discoverySteps(used), [used]);
  const cases = useMemo(() => casesFor(stage, used), [stage, used]);
  const def = boardFor(stage);
  const [page, setPage] = useState(0);
  const pages = ['課題', 'ミラモンの仕事', 'なぜ必要？', '現実の仕事', '会社・公共の仕事', '必要なもの', '次の問い'];
  useEffect(() => {
    if (page !== 4) return;
    if (!store.get().save.flags[`disc.${stage}`]) store.setSave((sv) => { sv.flags[`disc.${stage}`] = true; });
    const ids = cases.filter(caseVisible).map((c) => c.businessCaseId);
    if (ids.some((id) => !store.get().save.discovered.includes(id))) store.setSave((sv) => { sv.discovered = [...new Set([...sv.discovered, ...ids])]; });
  }, [page, cases]);
  const close = () => {
    closeOverlay();
    if (stage === 'stage03' && !store.get().save.flags['trial.ending']) openScreen('ending');
  };
  if (!canOpenDiscovery(s, stage)) {
    return (
      <div className="screen disc-screen" data-testid="discovery">
        <div className="sheet"><CloseBtn onClick={closeOverlay} /><div className="panel" style={{ margin: 'auto', padding: 20, fontWeight: 800 }}>ステージをクリアすると、現実世界への扉がひらくよ。</div></div>
      </div>
    );
  }
  const jobs = [...new Set(steps.flatMap((x) => x.jobs))];
  const resources = [...new Set(steps.flatMap((x) => x.resources))];
  const mission = MISSIONS.find((m) => m.unlockAfter === stage);
  return (
    <div className="screen disc-screen" data-testid="discovery">
      <div className="sheet">
        <div className="sheet-head">
          <span className="panel-title"><Icon name="globe" size={30} />現実世界への扉：{STAGE_NAME[stage]}</span>
          <div className="row dc-dots">{pages.map((p, i) => <button key={p} type="button" className={`tab ${i === page ? 'on' : ''}`} onClick={() => setPage(i)} data-testid={`disc-page-${i}`}>{i + 1}. {p}</button>)}</div>
        </div>
        <CloseBtn onClick={close} />
        <StageJourney stage={stage} />
        <div className="scroll dc-body">
          {page === 0 && (
            <div className="dc-sec">
              <div className="dc-big">キミたちは「{def?.title ?? STAGE_NAME[stage]}」を解決した！</div>
              <div style={{ fontSize: 17, fontWeight: 800 }}>ゲームの中の課題は、現実の世界にもある課題をもとにしているよ。現実では、どんな人や会社がこの課題に取り組んでいるのかな？</div>
              <div className="muted">※ゲームの数字は学習用の架空のモデルです。</div>
            </div>
          )}
          {page === 1 && (
            <div className="dc-sec">
              <div className="dc-big">はたらいたミラモンと、その仕事</div>
              <div className="dc-grid">
                {steps.map((x, i) => (
                  <div key={i} className="card dc-mon" data-testid={`disc-mon-${x.monsterId}`}>
                    <WorkScene monsterId={x.monsterId} context={stage} w={160} h={90} role><MonImg id={x.monsterId as MonsterId} style={{ width: 80, height: 80, objectFit: 'contain' }} /></WorkScene>
                    <div><b>{MONSTER_MAP[x.monsterId as MonsterId]?.name}</b>{x.support && <span className="chip">サポート</span>}<div className="chip">{x.role}</div><div style={{ fontWeight: 800 }}>{x.work}</div></div>
                  </div>
                ))}
                {steps.length === 0 && <div className="muted">記録がないよ。もう一度プロジェクトを成功させると記録されるよ。</div>}
              </div>
            </div>
          )}
          {page === 2 && (
            <div className="dc-sec">
              <div className="dc-big">なぜ、その仕事が必要だった？</div>
              <ul className="dc-ul">{(def?.learning ?? []).map((l) => <li key={l}>{l}</li>)}</ul>
              <div style={{ fontWeight: 800 }}>1つの仕事だけでは解決しなかったね。いくつかの専門の仕事を組み合わせたから、課題を解決できたんだ。</div>
            </div>
          )}
          {page === 3 && (
            <div className="dc-sec">
              <div className="dc-big">現実にある、にている仕事</div>
              <div className="row" style={{ flexWrap: 'wrap', gap: 8 }} data-testid="disc-jobs">{jobs.map((j) => <span key={j} className="chip" style={{ fontSize: 17 }}>{j}</span>)}</div>
              <div className="row" style={{ flexWrap: 'wrap', gap: 10, marginTop: 6 }} data-testid="disc-jobscenes">
                {[...new Set(steps.map((x) => jobSceneSlot(x.monsterId)).filter((x): x is string => !!x && hasOfficialArt(x)))].map((sl) => (
                  <Art key={sl} slot={sl} fit="cover" style={{ width: 200, height: 150, borderRadius: 12, border: '3px solid #1d2b53' }} />
                ))}
              </div>
              <div className="muted" style={{ fontSize: 13 }}>※イメージのイラストです（実在の会社・場所ではありません）。</div>
              <div className="muted">ミラモンの「能力」は、現実の人たちの「仕事」とつながっているよ。</div>
            </div>
          )}
          {page === 4 && (
            <div className="dc-sec">
              <div className="dc-big">この仕事をしている、現実の会社や公共の仕事</div>
              <div className="muted" style={{ fontSize: 14 }}>キミが使ったミラモンの能力に合わせて選んでいるよ。会社の紹介は公式サイトで確かめた内容だけ。広告や投資のすすめではありません。</div>
              <div className="dc-grid">{cases.map((c) => <CaseCard key={c.businessCaseId} c={c} />)}</div>
            </div>
          )}
          {page === 5 && (
            <div className="dc-sec">
              <div className="dc-big">解決に必要だったもの</div>
              <div className="row" style={{ flexWrap: 'wrap', gap: 8 }}>{resources.map((r) => <span key={r} className="chip" style={{ fontSize: 17 }}>{r}</span>)}</div>
              <div style={{ fontWeight: 800 }}>現実では、お金・人・時間・エネルギーなどが必要になる。だから、何を選ぶかをよく考えることが大切なんだ。</div>
            </div>
          )}
          {page === 6 && (
            <div className="dc-sec">
              <div className="dc-big">次の問い</div>
              <div className="dc-q" data-testid="disc-question">{NEXT_QUESTION[stage]}</div>
              <div className="row" style={{ gap: 10, flexWrap: 'wrap' }}>
                {mission && featureOpen(s, 'applied_mission') && <Btn variant="gold" icon="star" onClick={() => openScreen('mission', { id: mission.id, back: stage })} testId="btn-mission">応用ミッションに挑戦</Btn>}
                {stage === 'stage03' && featureOpen(s, 'own_solution') && <Btn variant="gold" icon="hint" onClick={() => openScreen('inquiry', { stage: 'stage03' })} testId="btn-inquiry">じぶんの解決策を考える</Btn>}
              </div>
            </div>
          )}
        </div>
        <div className="row" style={{ justifyContent: 'flex-end', marginTop: 8 }}>
          {page > 0 && <Btn onClick={() => setPage(page - 1)} testId="disc-prev">もどる</Btn>}
          {page < pages.length - 1 ? <Btn variant="gold" icon="next" onClick={() => { sfx('click'); setPage(page + 1); }} testId="disc-next">つぎへ</Btn> : <Btn variant="gold" onClick={close} testId="disc-close">とじる</Btn>}
        </div>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------- applied mission
export function MissionScreen() {
  const g = useGame();
  const s = g.save;
  const id = (g.ui.overlayParams.id as string) ?? MISSIONS[0].id;
  const m = MISSIONS.find((x) => x.id === id) ?? MISSIONS[0];
  const owned = Object.values(s.monsters).filter((x) => x && !x.borrowed).map((x) => x!.id);
  const [team, setTeam] = useState<string[]>([]);
  const [res, setRes] = useState<ReturnType<typeof checkMission> | null>(null);
  const toggle = (mid: string) => { setRes(null); setTeam((t) => (t.includes(mid) ? t.filter((x) => x !== mid) : t.length >= m.maxTeam ? t : [...t, mid])); };
  const send = () => {
    const r = checkMission(m, team);
    setRes(r);
    sfx(r.success ? 'fanfare' : 'ng');
    if (r.success) {
      const first = !store.get().save.missions[m.id]?.cleared;
      store.setSave((sv) => { sv.missions[m.id] = { cleared: true, team: [...team], at: Date.now() }; });
      if (first) runActions([{ type: 'mira', amount: m.reward.mira }, { type: 'save' }]);
    }
  };
  if (s.stages[m.unlockAfter] !== 'cleared') return <div className="screen" data-testid="mission"><div className="sheet"><CloseBtn onClick={closeOverlay} /><div className="panel">ステージをクリアすると挑戦できるよ。</div></div></div>;
  return (
    <div className="screen disc-screen" data-testid="mission">
      <div className="sheet">
        <div className="sheet-head"><span className="panel-title"><Icon name="star" size={30} />応用ミッション：{m.title}</span></div>
        <CloseBtn onClick={closeOverlay} />
        <div className="scroll dc-body">
          <div className="row" style={{ alignItems: 'flex-start' }}>
            <Art slot="fac.village" size={120} iconScale={0.5} style={{ borderRadius: 14, border: '3px solid #1d2b53', background: '#eef6ff' }} />
            <div><div style={{ fontSize: 18, fontWeight: 800 }}>{m.story}</div><div className="dc-q" style={{ fontSize: 18 }}>{m.question}</div></div>
          </div>
          <div className="pick-grid" style={{ marginTop: 8 }}>
            {owned.map((mid) => (
              <button key={mid} type="button" className={`pick ${team.includes(mid) ? 'on' : ''}`} onClick={() => toggle(mid)} data-testid={`mm-${mid}`}>
                <MonImg id={mid} />
                <div className="n">{MONSTER_MAP[mid].name}</div>
              </button>
            ))}
          </div>
          {res && (
            <div className={`panel pop ${res.success ? '' : 'sad'}`} style={{ marginTop: 8, padding: 10 }} data-testid="mission-result">
              <div className="ribbon" style={{ fontSize: 22 }}>{res.success ? 'くすりが村に届いた！' : 'まだ足りない仕事があるよ'}</div>
              <ul className="dc-ul">
                {res.met.map((r) => <li key={r.id} className={r.ok ? 'ok' : 'ng'}>{r.ok ? '◯' : '×'} {r.label}{r.ok ? `（${r.by.map((b) => MONSTER_MAP[b as MonsterId].name).join('・')}）` : `：${r.hint}`}</li>)}
                {res.bonus.filter((b) => b.ok).map((b) => <li key={b.id} className="ok">＋ {b.label}（{b.by.map((x) => MONSTER_MAP[x as MonsterId].name).join('・')}）</li>)}
              </ul>
              {res.success && <div className="row" style={{ gap: 6 }}>{team.map((mid) => <WorkScene key={mid} monsterId={mid} context="mission" w={160} h={90}><span /></WorkScene>)}</div>}
              {res.success && <div style={{ fontWeight: 800 }}>{m.learning}</div>}
              <div className="muted" style={{ fontSize: 13 }}>答えは1つではないよ。ほかのチームでも試してみよう。</div>
            </div>
          )}
        </div>
        <div className="row" style={{ justifyContent: 'flex-end', marginTop: 8 }}>
          <span className="muted">{team.length}/{m.maxTeam}ひき</span>
          <Btn variant="gold" onClick={send} disabled={team.length === 0} testId="btn-mission-send">チームを送り出す</Btn>
        </div>
      </div>
    </div>
  );
}

/** Real companies stay out of the adventure: for the zukan, list found cases by name and the rest by role only. */
export function caseListForZukan(s: SaveData) {
  return CASES.map((c) => ({ c, found: s.discovered.includes(c.businessCaseId) && caseVisible(c) }));
}
