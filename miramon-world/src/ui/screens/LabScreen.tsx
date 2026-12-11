import { FIELD_MAP, LEVEL_NAME } from '../../core/rules/knowledge';
import { QuizRunner } from '../components/Quiz';
import { MissionRunner } from '../v5/SpMissionScreen';
import { LinkExperiment } from '../v5/Links5Screen';
import { missionFor } from '../../core/v5/missions';
import { LINK_SPEC_MAP } from '../../core/v5/links5';
import { quizGroup, PACK_LINK } from '../../content/pack';
import { achievementLabel, achievements, addAchievement, awardXp } from '../../core/v4';
import { TECHS, findRecipe } from '../../content/techs';
import { useState } from 'react';
import { Btn, CloseBtn, HeroImg, MonImg, Panel, useGame } from '../components/common';
import { evoJobsOf } from '../../core/rules/evojobs';
import { STAGE_SHORT } from '../../core/rules/profile';
import { Icon } from '../components/Icon';
import { ATTR_STYLE, EXP_TABLE, MONSTER_MAP, hasFormArt } from '../../content/monsters';
import { TECH_MAP } from '../../content/techs';
import { ITEMS, ITEM_MAP } from '../../content/items';
import { closeOverlay, gainExp, openScreen, toast } from '../../core/engine';
import { store } from '../../core/store';
import { evolutionChecks, evolve, miraLink } from '../../core/rules/progression';
import { linkInvestCheck } from '../../core/v6/finance6';
import type { MonsterId } from '../../core/types';
import { sfx } from '../../core/audio';
import { LabRoom } from './StoryScreen';
import { Art, bgFor } from '../components/Art';

type Tab = 'party' | 'evo' | 'link' | 'decor';

export function LabScreen() {
  const g = useGame();
  const [tab, setTab] = useState<Tab>((g.ui.overlayParams.tab as Tab) ?? 'party');
  return (
    <div className="screen" data-testid="lab">
      <LabRoom />
      <div className="sheet">
        <div className="sheet-head">
          <span className="panel-title"><Icon name="lab" size={30} />マイ研究所</span>
          <div className="tabs">
            {([['party', 'なかま・同行', 'monster'], ['evo', '育成・進化', 'up'], ['link', 'ミラリンク', 'link'], ['decor', '展示・かざり', 'star']] as const).map(([k, l, ic]) => (
              <button key={k} className={`tab ${tab === k ? 'on' : ''}`} onClick={() => setTab(k)} data-testid={`labtab-${k}`}><Icon name={ic} size={24} />{l}</button>
            ))}
            <button className="tab" onClick={() => openScreen('zukan')}><Icon name="book" size={24} />ずかん</button>
          </div>
        </div>
        <CloseBtn onClick={closeOverlay} />
        <div className="sheet-body">
          {tab === 'party' && <PartyTab />}
          {tab === 'evo' && <EvoTab />}
          {tab === 'link' && <LinkTab />}
          {tab === 'decor' && <DecorTab />}
        </div>
      </div>
    </div>
  );
}

function ownedIds(): MonsterId[] {
  const s = store.get().save;
  return (Object.keys(s.monsters) as MonsterId[]).filter((id) => !s.monsters[id]?.borrowed);
}

function PartyTab() {
  const g = useGame();
  const s = g.save;
  return (
    <>
      <Panel title="いっしょに歩くミラモン" icon="monster" style={{ flex: 1 }}>
        <div className="muted" style={{ marginBottom: 10 }}>探索でいっしょに歩くミラモンを選べるよ。相棒：{s.partner ? MONSTER_MAP[s.partner].name : '-'}</div>
        <div className="grid" style={{ gridTemplateColumns: 'repeat(4, 1fr)' }}>
          {ownedIds().map((id) => {
            const m = s.monsters[id]!;
            const nextExp = EXP_TABLE[m.level + 1] ?? m.exp;
            return (
              <div key={id} className={`card click ${s.companion === id ? 'sel' : ''}`} onClick={() => { store.setSave((sv) => { sv.companion = id; }); sfx('ok'); }} data-testid={`party-${id}`}>
                <MonImg id={id} form={m.form} className="mon" style={{ height: 130 }} />
                <div style={{ fontWeight: 900, fontSize: 18 }}>{MONSTER_MAP[id].evolutions[m.form - 1].name}</div>
                <div className="row" style={{ fontSize: 14, fontWeight: 800 }}>Lv.{m.level}<div className="stat-bar" style={{ flex: 1 }}><div style={{ width: `${Math.min(100, ((m.exp - EXP_TABLE[m.level]) / Math.max(1, nextExp - EXP_TABLE[m.level])) * 100)}%` }} /></div></div>
                {s.companion === id && <span className="chip" style={{ position: 'absolute', top: 6, right: 6, background: '#ffd23f' }}>同行中</span>}
              </div>
            );
          })}
        </div>
      </Panel>
      <Panel title="すがたを変える" icon="home" style={{ width: 300, textAlign: 'center' }}>
        <HeroImg p={s.player} style={{ height: 330 }} />
        <Btn onClick={() => store.setUi({ screen: 'avatar', overlay: null })} disabled={!s.flags['p.letter']}>主人公設定へ</Btn>
      </Panel>
    </>
  );
}

function EvoTab() {
  const g = useGame();
  const s = g.save;
  const ids = ownedIds();
  const want = g.ui.overlayParams.mon as MonsterId | undefined;
  const [sel, setSel] = useState<MonsterId | null>(want && ids.includes(want) ? want : ids[0] ?? null);
  const [flash, setFlash] = useState(false);
  const [learned, setLearned] = useState<string | null>(null);
  const [quiz, setQuiz] = useState(false);
  const [mission, setMission] = useState(false);
  if (!sel) return <Panel>まだ仲間がいないよ。</Panel>;
  const m = s.monsters[sel]!;
  const def = MONSTER_MAP[sel];
  const c = evolutionChecks(s, sel);
  // evolution challenge: one short question about the field, then the evolution and its new knowledge page
  const field = FIELD_MAP[sel];
  // 2026-12-07: evolution = level + unique specialty achievements + a 3-question quiz (explanation and retry)
  const startEvolve = () => {
    if (!c.ok || !c.next) return;
    // v5: the first evolution challenge is the monster's applied specialty mission; later ones keep the short quiz
    const em = missionFor(sel, 'evo');
    if (em && !s.v5?.missions?.[em.id]?.done) setMission(true);
    else if (c.quizGroup && quizGroup(c.quizGroup).length) setQuiz(true);
    else doEvolve();
  };
  const got = achievements(s, sel);
  const doEvolve = () => {
    let ok = false;
    store.setSave((sv) => { ok = evolve(sv, sel); });
    if (ok) {
      setFlash(true);
      sfx('evolve');
      setTimeout(() => setFlash(false), 1800);
      const f = store.get().save.monsters[sel]!.form;
      toast(`${def.name}は ${def.evolutions[f - 1].name} に進化した！ 新しい専門能力「${def.evolutions[f - 1].skill}」ができるようになった`);
      const job = evoJobsOf(sel).find((j) => j.form === f);
      if (field) setLearned(field.levels[f] + (job ? `　→ この知識で新しい専門能力「${job.name}」（${STAGE_SHORT[job.stage]}）が作戦ボードで使えるようになった！` : ''));
    }
  };
  const train = () => {
    const snack = (s.items.snack ?? 0) > 0 ? 'snack' : (s.items.ration ?? 0) > 0 ? 'ration' : (s.items.berry ?? 0) > 0 ? 'berry' : null;
    if (!snack) { toast('あげられる食べ物がないよ。ミラマートや森で手に入るよ'); return; }
    const amt = snack === 'snack' ? 30 : snack === 'ration' ? 15 : 10;
    let ups: string[] = [];
    store.setSave((sv) => { sv.items[snack] -= 1; if (sv.items[snack] <= 0) delete sv.items[snack]; ups = gainExp(sv, amt, sel); });
    sfx('get');
    toast(`${ITEM_MAP[snack].name}をあげた！ 経験値 +${amt}`);
    ups.forEach(toast);
  };
  return (
    <>
      <div className="scroll" style={{ width: 240 }}>
        <div className="col">
          {ids.map((id) => (
            <div key={id} className={`mini-mon ${sel === id ? 'sel' : ''}`} onClick={() => { setSel(id); setLearned(null); setQuiz(false); }} style={{ width: 210, justifyContent: 'flex-start', gap: 8, padding: 4 }} data-testid={`evo-${id}`}>
              <MonImg id={id} form={s.monsters[id]?.form} style={{ width: 80, height: 80 }} /><b>{MONSTER_MAP[id].evolutions[(s.monsters[id]?.form ?? 1) - 1].name}</b>
            </div>
          ))}
        </div>
      </div>
      <Panel style={{ flex: 1, background: 'radial-gradient(circle at 50% 40%, #ffffff, #dff2ff 50%, #9fd3ff)' }}>
        <div className="row" style={{ justifyContent: 'center', gap: 30 }}>
          {def.evolutions.map((e, i) => (
            <div key={e.form} className="row" style={{ gap: 30 }}>
              {i > 0 && <div className="evo-arrow">»</div>}
              <div className="card" style={{ width: 230, textAlign: 'center', opacity: m.form >= e.form ? 1 : 0.85, boxShadow: m.form === e.form ? '0 0 0 5px #ffd23f, 0 4px 0 #c27c00' : undefined }}>
                {hasFormArt(sel, e.form)
                  ? <MonImg id={sel} form={e.form} silhouette={m.form < e.form} style={{ height: 170, width: '100%', objectFit: 'contain', animation: flash && m.form === e.form ? 'pulse 0.4s 4' : 'none' }} />
                  : <div style={{ height: 170, display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column', gap: 6 }}>
                      <MonImg id={sel} silhouette style={{ height: 120, transform: `scale(${1 + (e.form - 1) * 0.15})` }} />
                      <span className="wip">イラスト準備中</span>
                    </div>}
                <div style={{ fontWeight: 900, fontSize: 20 }}>{m.form >= e.form ? e.name : `第${e.form}形態`}</div>
                <div style={{ fontSize: 14, fontWeight: 800 }}>{m.form >= e.form || e.form === m.form + 1 ? `力：${e.skill}` : '？？？'}</div>
              </div>
            </div>
          ))}
        </div>
        {learned && <div className="quiz-msg ok" style={{ marginTop: 10 }} data-testid="evo-learned"><Icon name="book" size={26} /><span><b>新しい知識：</b>{learned}</span></div>}
        <div className="row" style={{ marginTop: 20, alignItems: 'flex-start' }}>
          <Panel style={{ flex: 1 }}>
            <div style={{ fontWeight: 900, fontSize: 20, marginBottom: 6 }}>{c.next ? `第${c.next}形態への進化条件` : 'さいごの姿まで進化したよ！'}</div>
            {c.checks.map((ch, i) => <div key={i} className="row" style={{ fontSize: 17, fontWeight: 800, margin: '4px 0' }}><span className="check">{ch.ok ? '✓' : ''}</span>{ch.label}</div>)}
            {c.next && <div className="row" style={{ fontSize: 17, fontWeight: 800, margin: '4px 0' }}><span className="check" />{'専門クイズ 3問（まちがえても説明を読んで再挑戦できる）'}</div>}
            {!c.next && m.form < 3 && <div className="muted" style={{ fontSize: 15, fontWeight: 800 }} data-testid="evo-future">この先の姿は、まだ見つかっていない（将来の進化わく）。</div>}
            <div style={{ fontSize: 14, fontWeight: 800, marginTop: 6 }} data-testid="evo-achv">専門の活やく：{got.length ? got.map(achievementLabel).join('／') : 'まだない'}</div>
            <div className="muted" style={{ fontSize: 14, marginTop: 4 }}>活やくは、仲間入り・能力ゲーム・作戦・ボス戦・ミラリンクなど本編の出来事で1回ずつ増えるよ（同じことのくり返しでは増えない。仕事や課金は必要ありません）。</div>
          </Panel>
          <div className="col" style={{ width: 280 }}>
            <Btn variant="gold" size="big" disabled={!c.ok} onClick={startEvolve} testId="btn-evolve">進化チャレンジ！</Btn>
            <Btn icon="cookie" onClick={train} testId="btn-feed">おやつをあげる</Btn>
          </div>
        </div>
        {c.next && (() => { const job = evoJobsOf(sel).find((j) => j.form === c.next); return job ? <div className="evo-newjob" data-testid="evo-newjob"><Icon name="spark" size={20} />進化すると新しい専門能力「<b>{job.name}</b>」：{job.work}（{STAGE_SHORT[job.stage]}の作戦ボードで使える）</div> : null; })()}
        {field && c.next && <div className="muted" style={{ fontSize: 14, marginTop: 6 }} data-testid="evo-know-next">進化すると「{field.field}」の知識「{LEVEL_NAME[c.next]}」が図鑑に増えるよ。進化はしなくてもステージはクリアできます。</div>}
      </Panel>
      {mission && missionFor(sel, 'evo') && (
        <div className="overlay-dim" data-testid="evo-mission"><MissionRunner mission={missionFor(sel, 'evo')!} onCancel={() => setMission(false)} onDone={() => { setMission(false); store.setSave((sv) => { addAchievement(sv, sel, 'mission:evo'); }); doEvolve(); }} /></div>
      )}
      {quiz && c.quizGroup && (
        <div data-testid="evo-quiz"><QuizRunner items={quizGroup(c.quizGroup)} stage="evolution" title={`進化チャレンジ：${field?.field ?? def.name}`} art={<MonImg id={sel} form={m.form} style={{ height: 100, display: 'block', margin: '0 auto' }} />} onCancel={() => setQuiz(false)} onDone={() => { setQuiz(false); doEvolve(); }} /></div>
      )}
    </>
  );
}

function LinkTab() {
  const g = useGame();
  const s = g.save;
  const ids = ownedIds();
  const [a, setA] = useState<MonsterId | null>(null);
  const [b, setB] = useState<MonsterId | null>(null);
  const [res, setRes] = useState<string | null>(null);
  const [anim, setAnim] = useState(false);
  const [found, setFound] = useState<string | null>(null);
  const [learn, setLearn] = useState<{ id: string; step: 'explain' | 'quiz' } | null>(null);
  const pick = (id: MonsterId) => {
    setRes(null);
    if (a === id) { setA(null); return; }
    if (b === id) { setB(null); return; }
    if (!a) setA(id); else if (!b) setB(id); else { setA(b); setB(id); }
    sfx('click');
  };
  const run = () => {
    if (!a || !b) return;
    setAnim(true);
    sfx('link');
    setTimeout(() => {
      setAnim(false);
      // 2026-12-07: a new combination is explained and checked with one question before it is registered
      const rec = findRecipe(a, b);
      if (rec && !store.get().save.techs.includes(rec.id) && PACK_LINK[rec.id] && !s.monsters[a]?.borrowed && !s.monsters[b]?.borrowed) {
        // v6: a new link also needs investing experience in both businesses (practice account counts, a profit does not matter)
        const inv = linkInvestCheck(store.get().save, a, b);
        if (!inv.ok) { setRes(`この2体の力は合わさりそう！ でもその前に、練習口座で「${inv.missing.join('」「')}」を応援してみよう（もうけは関係ないよ）。`); return; }
        setLearn({ id: rec.id, step: 'explain' }); return;
      }
      const box: { r: ReturnType<typeof miraLink> } = { r: { kind: 'invalid', reason: '' } };
      store.setSave((sv) => {
        box.r = miraLink(sv, a, b);
        if (box.r.kind === 'new') { gainExp(sv, 25, a); gainExp(sv, 25, b); }
      });
      const r = box.r;
      if (r.kind === 'new') { sfx('fanfare'); setRes(`新技術「${TECH_MAP[r.techId].name}」を発見した！ ${TECH_MAP[r.techId].description}。`); setFound(r.techId); }
      else if (r.kind === 'known') setRes(`「${TECH_MAP[r.techId].name}」はもう発見ずみ。ステージの計画で使えるよ。`);
      else if (r.kind === 'none') { sfx('ng'); setRes(`この組み合わせでは何も起きなかった……。ヒント：${r.hint}`); }
      else setRes(r.reason);
    }, 1400);
  };
  const register = (id: string) => {
    let ups: string[] = [];
    let r: ReturnType<typeof miraLink> = { kind: 'invalid', reason: '' };
    store.setSave((sv) => {
      const [x, y] = TECH_MAP[id].monsters;
      r = miraLink(sv, x, y);
      if (r.kind === 'new') { gainExp(sv, 25, x); gainExp(sv, 25, y); addAchievement(sv, x, `link:${id}`); addAchievement(sv, y, `link:${id}`); ups = awardXp(sv, 'firstTechDiscovery', `tech:${id}`); }
    });
    if (r.kind === 'invalid') { setLearn(null); setRes(r.reason); return; }
    ups.forEach(toast);
    sfx('fanfare');
    setLearn(null);
    setRes(`新技術「${TECH_MAP[id].name}」を発見した！ ${TECH_MAP[id].description}。`);
    setFound(id);
  };
  const L = learn ? PACK_LINK[learn.id] : null;
  return (
    <>
      {learn && L && learn.step === 'explain' && (
        <div className="overlay-dim" data-testid="ml-explain">
          <Panel className="pop" style={{ width: 760 }}>
            <div className="ribbon">技術のしくみ：{L.technology}</div>
            <div className="row" style={{ justifyContent: 'center', margin: '8px 0', gap: 12 }}>{L.monsters.map((x) => <MonImg key={x} id={x} form={s.monsters[x]?.form} style={{ height: 110 }} />)}<img src={`assets/v4/link/scene/${learn.id}.webp`} alt="" style={{ height: 150, borderRadius: 14, border: '3px solid var(--ink)' }} data-testid="ml-scene" onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }} /></div>
            <div style={{ fontSize: 20, fontWeight: 800, lineHeight: 1.6 }}>{L.explanation}</div>
            <div style={{ fontSize: 17, fontWeight: 700, marginTop: 6 }}>気をつけること：{L.tradeoff}</div>
            <div className="row" style={{ justifyContent: 'flex-end', marginTop: 10 }}><Btn variant="gold" onClick={() => setLearn({ id: learn.id, step: 'quiz' })} testId="ml-explain-next">実験でたしかめる</Btn></div>
          </Panel>
        </div>
      )}
      {learn && L && learn.step === 'quiz' && (
        LINK_SPEC_MAP[learn.id]
          ? <div className="overlay-dim" data-testid="ml-exp"><div className="mission5" style={{ position: 'relative', inset: 'auto', width: 960, maxHeight: '96%', overflow: 'auto', borderRadius: 18, border: '4px solid var(--ink)', padding: 12 }}><LinkExperiment id={learn.id} onCancel={() => setLearn(null)} onDone={() => register(learn.id)} /></div></div>
          : <QuizRunner items={[{ id: L.quiz.id, prompt: L.quiz.prompt, options: L.quiz.options, answerIndex: L.quiz.answerIndex, explanation: L.quiz.feedback }]} stage={L.stage} title="技術の理解チェック" onCancel={() => setLearn(null)} onDone={() => register(learn.id)} />
      )}
      <Panel title="ミラリンク装置" icon="link" style={{ flex: 1 }}>
        <div className="muted">2体のミラモンの力をつないで、新しい技術を発見しよう。ミラモンがいなくなることはないよ。</div>
        <div className={`ml-device ${anim ? 'on' : ''}`} data-testid="ml-device" style={{ background: bgFor('bg.miralink', '', 0.15) || undefined }}>
          <div className={`ml-pod ${a ? 'filled' : ''}`} onClick={() => setA(null)} data-testid="link-a">
            <div className="glass">{a ? <MonImg id={a} form={s.monsters[a]?.form} /> : <Icon name="monster" size={56} />}</div>
            <div className="base">{a ? MONSTER_MAP[a].name : 'カプセルA'}</div>
          </div>
          <div className="ml-beam l" />
          <div className="ml-core"><Icon name="link" size={64} /></div>
          <div className="ml-beam r" />
          <div className={`ml-pod ${b ? 'filled' : ''}`} onClick={() => setB(null)} data-testid="link-b">
            <div className="glass">{b ? <MonImg id={b} form={s.monsters[b]?.form} /> : <Icon name="monster" size={56} />}</div>
            <div className="base">{b ? MONSTER_MAP[b].name : 'カプセルB'}</div>
          </div>
        </div>
        <div style={{ textAlign: 'center' }}><Btn variant="gold" size="big" disabled={!a || !b || anim} onClick={run} testId="btn-link">ミラリンク！</Btn></div>
        {res && <div className="panel pop" style={{ marginTop: 14, fontSize: 19, fontWeight: 800 }}>{res}</div>}
        <div className="row" style={{ flexWrap: 'wrap', marginTop: 14 }}>
          {ids.map((id) => <div key={id} className={`mini-mon ${a === id || b === id ? 'sel' : ''}`} onClick={() => pick(id)} data-testid={`linkmon-${id}`}><MonImg id={id} form={s.monsters[id]?.form} /></div>)}
        </div>
      </Panel>
      {found && (
        <div className="overlay-dim" onClick={() => setFound(null)} data-testid="ml-found">
          <div className="burst" />
          <div className="panel pop ml-found" onClick={(e) => e.stopPropagation()}>
            <div className="ribbon">新しい技術を発見！</div>
            <Art slot={`tech.${found}`} size={240} badge style={{ margin: '14px auto 6px', border: '4px solid #1d2b53', borderRadius: 18, background: 'radial-gradient(circle,#fff,#bff0ff)' }} />
            <div style={{ fontSize: 30, fontWeight: 900 }}>{TECH_MAP[found].name}</div>
            <div style={{ fontSize: 17, fontWeight: 800, margin: '4px 0 6px' }}>{TECH_MAP[found].detail}</div>
            {PACK_LINK[found] && <div style={{ fontSize: 16, fontWeight: 800, margin: '0 0 10px' }} data-testid="ml-found-move">ボス戦の連携技「{PACK_LINK[found].battleMove}」が使えるようになった！<br /><span className="muted">{boardEffectText(found)}</span></div>}
            <Btn variant="gold" onClick={() => setFound(null)} testId="btn-ml-found-ok">ずかんに登録した！</Btn>
          </div>
        </div>
      )}
      <Panel title={`発見した技術 ${s.techs.length}/${TECHS.length}`} icon="spark" style={{ width: 360 }}>
        <div className="scroll col" style={{ maxHeight: 480 }}>
          {s.techs.length === 0 && <div className="muted">まだ発見していないよ。いろいろな組み合わせを試そう！</div>}
          {s.techs.map((t) => (
            <div key={t} className="card"><b style={{ fontSize: 18 }}>{TECH_MAP[t].name}</b><div style={{ fontSize: 14, fontWeight: 700 }}>{TECH_MAP[t].description}</div></div>
          ))}
        </div>
      </Panel>
    </>
  );
}

function DecorTab() {
  const g = useGame();
  const s = g.save;
  const decor = ITEMS.filter((i) => i.category === 'decor' || i.id === 'pebble');
  const placed = s.labDecor;
  const toggle = (id: string) => {
    store.setSave((sv) => {
      if (sv.labDecor.includes(id)) sv.labDecor = sv.labDecor.filter((x) => x !== id);
      else if (sv.labDecor.length < 3) sv.labDecor.push(id);
      else toast('飾れるのは3つまで。どれかを外してね');
    });
    sfx('click');
  };
  return (
    <>
      <Panel style={{ flex: 1, position: 'relative', background: 'linear-gradient(180deg,#eef6ff 0 60%,#c9d2e6 60%)', overflow: 'hidden' }}>
        <div style={{ fontWeight: 900, fontSize: 22 }}>キミの研究スペース</div>
        <div className="row" style={{ justifyContent: 'space-around', position: 'absolute', left: 0, right: 0, bottom: 120 }}>
          {[0, 1, 2].map((i) => {
            const id = placed[i];
            return <div key={i} className={`lab-slot ${id ? 'filled' : ''}`} style={{ width: 190, height: 190 }}>{id ? <Icon name={ITEM_MAP[id].icon} size={140} /> : <span className="muted">あき</span>}</div>;
          })}
        </div>
        <div className="row" style={{ position: 'absolute', left: 20, bottom: 10, gap: 0 }}>
          {ownedIds().slice(0, 6).map((id) => <MonImg key={id} id={id} form={s.monsters[id]?.form} style={{ height: 110, animation: 'floaty 3s ease-in-out infinite', animationDelay: `${id.length * 0.3}s` }} />)}
        </div>
      </Panel>
      <Panel title="かざる物をえらぶ" icon="star" style={{ width: 380 }}>
        <div className="col">
          {decor.map((d) => {
            const has = (s.items[d.id] ?? 0) > 0;
            return (
              <div key={d.id} className={`card ${has ? 'click' : ''} ${placed.includes(d.id) ? 'sel' : ''}`} style={{ opacity: has ? 1 : 0.45 }} onClick={() => has && toggle(d.id)} data-testid={`decor-${d.id}`}>
                <div className="row"><Icon name={d.icon} size={44} /><div><b>{d.name}</b><div style={{ fontSize: 14, fontWeight: 700 }}>{has ? d.desc : `ミラマートや冒険で手に入る${d.price ? `（${d.price}ミラ）` : ''}`}</div></div></div>
              </div>
            );
          })}
        </div>
      </Panel>
    </>
  );
}

/** What the tech does on the current boards (legacy values only; proposed values are not connected yet). */
export function boardEffectText(id: string): string {
  const L = PACK_LINK[id];
  if (!L) return '';
  const legacy = L.boardRules.filter((r) => r.status === 'legacy');
  if (legacy.length) return `課題解決ボード：${legacy.map((r) => ({ stage01: 'グリーンランド', stage02: 'アクアバレー', stage03: 'ボルトマウンテン' } as Record<string, string>)[r.stage] ?? r.stage).join('・')}の作戦で技術カードとして使える`;
  if (L.stage === 'future') return '今回のステージでは図鑑とボス戦の連携技だけ（未来のステージで使う技術）';
  return '今のボードでは効果なし（ボス戦の連携技と図鑑で活やく）';
}

export { ATTR_STYLE };
