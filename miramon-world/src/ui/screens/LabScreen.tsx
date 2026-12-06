import { FIELD_MAP, LEVEL_NAME, evolutionQuiz } from '../../core/rules/knowledge';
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
import type { MonsterId } from '../../core/types';
import { sfx } from '../../core/audio';
import { LabRoom } from './StoryScreen';
import { Art } from '../components/Art';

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
  const [quiz, setQuiz] = useState<{ form: 2 | 3; msg: string | null } | null>(null);
  if (!sel) return <Panel>まだ仲間がいないよ。</Panel>;
  const m = s.monsters[sel]!;
  const def = MONSTER_MAP[sel];
  const c = evolutionChecks(s, sel);
  // evolution challenge: one short question about the field, then the evolution and its new knowledge page
  const field = FIELD_MAP[sel];
  const startEvolve = () => {
    if (!c.ok || !c.next) return;
    if (evolutionQuiz(sel, c.next)) setQuiz({ form: c.next, msg: null });
    else doEvolve();
  };
  const answer = (k: number) => {
    if (!quiz) return;
    const qz = evolutionQuiz(sel, quiz.form)!;
    if (k === qz.answer) { sfx('ok'); setQuiz(null); doEvolve(); }
    else { sfx('ng'); setQuiz({ ...quiz, msg: `ヒント：${field.levels[quiz.form - 2]}` }); }
  };
  const doEvolve = () => {
    let ok = false;
    store.setSave((sv) => { ok = evolve(sv, sel); });
    if (ok) {
      setFlash(true);
      sfx('evolve');
      setTimeout(() => setFlash(false), 1800);
      const f = store.get().save.monsters[sel]!.form;
      toast(`${def.name}は ${def.evolutions[f - 1].name} に進化した！ 新しい仕事「${def.evolutions[f - 1].skill}」ができるようになった`);
      const job = evoJobsOf(sel).find((j) => j.form === f);
      if (field) setLearned(field.levels[f] + (job ? `　→ この知識で新しい仕事「${job.name}」（${STAGE_SHORT[job.stage]}）が作戦ボードで使えるようになった！` : ''));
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
            <div key={id} className={`mini-mon ${sel === id ? 'sel' : ''}`} onClick={() => { setSel(id); setLearned(null); setQuiz(null); }} style={{ width: 210, justifyContent: 'flex-start', gap: 8, padding: 4 }} data-testid={`evo-${id}`}>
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
            <div className="muted" style={{ fontSize: 14, marginTop: 6 }}>経験値は、新しい発見・調査・修理・課題解決・技術開発で手に入るよ。進化すると新しい力が使えるようになる（くり返し作業や課金は必要ありません）。</div>
          </Panel>
          <div className="col" style={{ width: 280 }}>
            <Btn variant="gold" size="big" disabled={!c.ok} onClick={startEvolve} testId="btn-evolve">進化チャレンジ！</Btn>
            <Btn icon="cookie" onClick={train} testId="btn-feed">おやつをあげる</Btn>
          </div>
        </div>
        {c.next && (() => { const job = evoJobsOf(sel).find((j) => j.form === c.next); return job ? <div className="evo-newjob" data-testid="evo-newjob"><Icon name="spark" size={20} />進化すると新しい仕事「<b>{job.name}</b>」：{job.work}（{STAGE_SHORT[job.stage]}の作戦ボードで使える）</div> : null; })()}
        {field && c.next && <div className="muted" style={{ fontSize: 14, marginTop: 6 }} data-testid="evo-know-next">進化すると「{field.field}」の知識「{LEVEL_NAME[c.next]}」が図鑑に増えるよ。進化はしなくてもステージはクリアできます。</div>}
      </Panel>
      {quiz && (() => { const qz = evolutionQuiz(sel, quiz.form)!; return (
        <div className="overlay-dim" data-testid="evo-quiz">
          <Panel className="pop" style={{ width: 720 }}>
            <div className="row"><MonImg id={sel} form={m.form} style={{ height: 90 }} /><div style={{ fontSize: 22, fontWeight: 900 }}>進化チャレンジ：{field.field}の問題</div></div>
            <div className="quiz-q" style={{ margin: '10px 0' }}>{qz.q}</div>
            <div className="quiz-ch">{qz.choices.map((ch, k) => <button key={ch} type="button" className="quiz-btn" onClick={() => answer(k)} data-testid={`evo-choice-${k}`}>{ch}</button>)}</div>
            {quiz.msg && <div className="quiz-msg ng" data-testid="evo-hint"><Icon name="hint" size={24} /><span>{quiz.msg}</span></div>}
            <div className="row" style={{ marginTop: 10 }}><div className="spacer" /><Btn size="small" onClick={() => setQuiz(null)} testId="evo-quiz-close">あとで</Btn></div>
          </Panel>
        </div>
      ); })()}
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
  return (
    <>
      <Panel title="ミラリンク装置" icon="link" style={{ flex: 1 }}>
        <div className="muted">2体のミラモンの力をつないで、新しい技術を発見しよう。ミラモンがいなくなることはないよ。</div>
        <div className={`ml-device ${anim ? 'on' : ''}`} data-testid="ml-device">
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
            <div style={{ fontSize: 17, fontWeight: 800, margin: '4px 0 10px' }}>{TECH_MAP[found].detail}</div>
            <Btn variant="gold" onClick={() => setFound(null)} testId="btn-ml-found-ok">ずかんに登録した！</Btn>
          </div>
        </div>
      )}
      <Panel title={`発見した技術 ${s.techs.length}/10`} icon="spark" style={{ width: 360 }}>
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
                <div className="row"><Icon name={d.icon} size={44} /><div><b>{d.name}</b><div style={{ fontSize: 13, fontWeight: 700 }}>{has ? d.desc : `ミラマートや冒険で手に入る${d.price ? `（${d.price}ミラ）` : ''}`}</div></div></div>
              </div>
            );
          })}
        </div>
      </Panel>
    </>
  );
}

export { ATTR_STYLE };
