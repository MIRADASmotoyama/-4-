// v6 region steps that are not puzzles: arrival, field investigation, recruits, pre-battle briefing, recovery, the Miramon's story, support.
import { useState } from 'react';
import type { Stage6 } from '../../content/v6';
import { V6_GIMMICK, V6_OBJECTIVES, V6_TEAMS } from '../../core/v6/bosses6';
import { bossForStage } from '../../core/rules/battle';
import { DOMAIN_MAP, PRACTICE_NOTICE, canReset } from '../../core/v6/finance6';
import type { RegionProg } from '../../core/v6/state';
import { simulate, MODEL } from '../../core/v6/sim';
import { sfx } from '../../core/audio';
import { MonImg } from '../components/common';
import { Art, hasOfficialArt } from '../components/Art';
import type { MonsterId, SaveData } from '../../core/types';
import { Mira, Scene6, monLabel } from './kit6';
import { RealJapan6 } from './RealJapan6';

export function Arrive6({ st, onFight }: { st: Stage6; onFight: () => void }) {
  const [i, setI] = useState(0);
  const boss = bossForStage(st.id);
  const g = V6_GIMMICK[st.id];
  const last = i >= st.intro.length;
  return (
    <div className="s6-arrive" data-testid="s6-arrive">
      <Scene6 sky={st.sky} ground={st.ground} art={`v6.bg.${st.id}`}>
        <div className="s6-title"><b>{st.name}</b><span>{st.title}</span></div>
        {last && <div className="s6-boss" data-testid="s6-boss"><span className="s6-emblem">仮</span><b>{boss.name}</b><small>ボスのイラスト準備中</small></div>}
      </Scene6>
      {!last ? (
        <div className="s6-line" data-testid="s6-intro"><p>{st.intro[i]}</p><button type="button" className="btn gold" onClick={() => { sfx('click'); setI(i + 1); }} data-testid="s6-intro-next">つぎへ</button></div>
      ) : (
        <div className="s6-line">
          <Mira>{boss.name}があらわれた！ 「{g?.name}」という力を使うらしい。まだ町のことをよく知らないが、まずは立ち向かってみよう。勝てなくても、わかったことが次の手がかりになる。</Mira>
          <button type="button" className="btn gold" onClick={onFight} data-testid="s6-fight">ボスに立ち向かう（初戦）</button>
        </div>
      )}
    </div>
  );
}

export function Field6({ st, prog, onVisit, onNext }: { st: Stage6; prog: RegionProg; onVisit: (id: string) => void; onNext: () => void }) {
  const [at, setAt] = useState<string | null>(null);
  const sp = st.spots.find((x) => x.id === at);
  const all = prog.spots.length >= st.spots.length;
  const learned = V6_GIMMICK[st.id]?.learned ?? [];
  return (
    <div className="s6-field" data-testid="s6-field">
      <Scene6 sky={st.sky} ground={st.ground} testId="s6-scene" art={`v6.bg.${st.id}`}>
        {st.spots.map((p) => (
          <button type="button" key={p.id} className={`s6-spot ${prog.spots.includes(p.id) ? 'seen' : ''} ${at === p.id ? 'cur' : ''}`} style={{ left: `${p.x}%`, top: `${p.y}%` }} onClick={() => { sfx('click'); setAt(p.id); onVisit(p.id); }} data-testid={`s6-spot-${p.id}`}>
            <i>{prog.spots.includes(p.id) ? '✓' : '？'}</i>{p.label}
          </button>
        ))}
      </Scene6>
      <div className="s6-side">
        {sp ? (
          <div className="s6-talk" data-testid="s6-talk">
            {hasOfficialArt(`v6.npc.${st.id}.${sp.id}`) && <Art slot={`v6.npc.${st.id}.${sp.id}`} size={96} className="s6-npc" />}
            <b>{sp.who}（{sp.label}）</b>
            <p>{sp.line}</p>
            <div className="s6-got">手に入れたカード：{sp.cards.map((c) => <span key={c} className={`s6-card c-${st.board.nodes.find((n) => n.id === c)?.column}`}>{st.board.nodes.find((n) => n.id === c)?.body}</span>)}</div>
          </div>
        ) : (
          <Mira>初戦でわかったこと：{learned.join('／')}。町の5か所で話を聞いて、記録カードを集めよう（{prog.spots.length}/{st.spots.length}）。</Mira>
        )}
        <div className="s6-progress">調べた場所 {prog.spots.length} / {st.spots.length}・カード {prog.found.length}まい</div>
        <button type="button" className="btn gold" disabled={!all} onClick={onNext} data-testid="s6-field-next">{all ? '推理ボードで考える' : 'ぜんぶの場所を調べよう'}</button>
      </div>
    </div>
  );
}

export function Recruit6({ st, owned, onRecruit, onNext }: { st: Stage6; owned: string[]; onRecruit: (m: string) => void; onNext: () => void }) {
  const [open, setOpen] = useState<string | null>(null);
  const [wrong, setWrong] = useState<string>('');
  const r = st.recruits.find((x) => x.monster === open);
  const all = st.recruits.every((x) => owned.includes(x.monster));
  return (
    <div className="s6-recruit" data-testid="s6-recruit">
      <Mira>推理で見つけた原因に、力をかしてくれるミラモンがいる。ミラモンの力が何に役立つかを答えると、なかまになってくれるぞ。</Mira>
      <div className="s6-rgrid">
        {st.recruits.map((x) => (
          <button type="button" key={x.monster} className={`s6-rc ${owned.includes(x.monster) ? 'got' : ''} ${open === x.monster ? 'sel' : ''}`} onClick={() => { sfx('click'); setOpen(x.monster); setWrong(''); }} data-testid={`s6-rc-${x.monster}`}>
            <MonImg id={x.monster as MonsterId} /><b>{monLabel(x.monster)}</b><small>{x.where}</small>{owned.includes(x.monster) && <em>なかま</em>}
          </button>
        ))}
      </div>
      {r && (
        <div className="s6-quiz" data-testid="s6-quiz">
          <p>「{r.line}」</p>
          {owned.includes(r.monster) ? <p><b>{monLabel(r.monster)}はもう仲間だ！</b> {r.why}</p> : (
            <>
              <b>{r.q}</b>
              <div className="row" style={{ gap: 8, flexWrap: 'wrap' }}>
                {r.options.map((o, i) => <button type="button" key={o} className="q5-pick" onClick={() => { if (i === r.answer) { sfx('fanfare'); onRecruit(r.monster); setWrong(''); } else { sfx('ng'); setWrong('もう一度考えてみよう。ミラモンの得意なことを思い出して。'); } }} data-testid={`s6-ans-${i}`}>{o}</button>)}
              </div>
              {wrong && <div className="s6-wrong">{wrong}</div>}
            </>
          )}
        </div>
      )}
      <button type="button" className="btn gold" disabled={!all} onClick={onNext} data-testid="s6-recruit-next">{all ? 'つぎへ' : `なかまにしよう（${st.recruits.filter((x) => owned.includes(x.monster)).length}/${st.recruits.length}）`}</button>
    </div>
  );
}

export function Brief6({ st, onGo }: { st: Stage6; onGo: () => void }) {
  const boss = bossForStage(st.id);
  const o = V6_OBJECTIVES[st.id];
  const teams = V6_TEAMS[st.id] ?? [];
  return (
    <div className="s6-brief" data-testid="s6-brief">
      <div className="s6-bhead"><span className="s6-emblem">仮</span><div><b>{boss.name}</b><div>{o.title}</div></div></div>
      <p className="s6-btext">{o.text}</p>
      <div className="s6-rule"><b>勝ち方</b>：体力を減らすだけでは勝てない。下の3つの役割をすべてはたすと守りがとけて、「しあげ」でしずめられる。</div>
      <div className="s6-roles">
        {o.nodes!.map((n) => (
          <div key={n.id} className="s6-role" data-testid={`s6-role-${n.id}`}><b>{n.label}</b><small>{n.need}（{n.goal}回）</small><div>{n.roles.map((m) => <span key={m} className="s6-mchip"><MonImg id={m as MonsterId} />{monLabel(m)}</span>)}</div></div>
        ))}
      </div>
      <div className="s6-teams"><b>編成の例</b>（ほかの組み合わせでもいい。仲間がいない役割は、作戦で整えたしくみ「設備の支援」がカバーする）
        {teams.map((t, i) => <div key={i} className="row" style={{ gap: 6 }}>{t.map((m) => <span key={m} className="s6-mchip"><MonImg id={m as MonsterId} />{monLabel(m)}</span>)}</div>)}
      </div>
      <button type="button" className="btn gold" onClick={onGo} data-testid="s6-brief-go">なかまを選んで挑む</button>
    </div>
  );
}

export function Recovery6({ st, prog, onNext }: { st: Stage6; prog: RegionProg; onNext: () => void }) {
  const k = st.key;
  const opts = MODEL[k].slots.map((s) => s.options.find((o) => o.id === prog.approved?.placed[s.id])).filter((o): o is NonNullable<typeof o> => !!o);
  const r = opts.length === MODEL[k].slots.length ? simulate(k, opts) : null;
  return (
    <div className="s6-recovery" data-testid="s6-recovery">
      <div className="s6-ba">
        <div className="b">{hasOfficialArt(`v6.recovery.${st.id}.before`) && <Art slot={`v6.recovery.${st.id}.before`} fit="cover" className="s6-ba-art" />}<b>前</b><p>{st.before}</p></div>
        <div className="a">{hasOfficialArt(`v6.recovery.${st.id}.after`) && <Art slot={`v6.recovery.${st.id}.after`} fit="cover" className="s6-ba-art" />}<b>後</b><p>{st.after}</p></div>
      </div>
      {r && <div className="p6-metrics" data-testid="s6-rec-metrics">{st.metrics.map(([key, label, unit]) => <span key={key}>{label}<b>{String(r.metrics[key])}</b>{unit}</span>)}</div>}
      <div className="s6-who">はたらいたなかま：{opts.map((o) => <span key={o.id} className="s6-mchip">{o.monster === 'resident' ? '町の人' : <><MonImg id={o.monster as MonsterId} />{monLabel(o.monster)}</>}：{o.label}</span>)}</div>
      <Mira>町の人が、作戦どおりにしくみを動かしてくれた。ミラモンだけでなく、町の人の協力があったから復興できたのじゃ。</Mira>
      <button type="button" className="btn gold" onClick={onNext} data-testid="s6-rec-next">ミラモンの話を聞く</button>
    </div>
  );
}

const LIKED = [{ id: 'tech', label: '技術のアイデア' }, { id: 'people', label: '人と人の協力' }, { id: 'system', label: 'しくみの工夫' }];
const WHY = ['困っている人が助かる', '長く続けられる', 'ほかの町でも使えそう', '自分も手伝えそう'];

export function Story6({ st, saved, onSave }: { st: Stage6; saved?: RegionProg['story']; onSave: (s: { liked: string; why: string; support: string }) => void }) {
  const [i, setI] = useState(0);
  const [liked, setLiked] = useState(saved?.liked ?? '');
  const [why, setWhy] = useState(saved?.why ?? '');
  const [support, setSupport] = useState(saved?.support ?? '');
  const m = st.story.monster;
  const done = i >= st.story.lines.length;
  return (
    <div className="s6-story" data-testid="s6-story">
      <div className="s6-storyhead"><MonImg id={m as MonsterId} /><div><b>{monLabel(m)}のはなし</b><small>日本の技術や取り組み（実際の出典つき）</small></div></div>
      {!done ? (
        <div className="s6-line"><p data-testid="s6-story-line">{st.story.lines[i]}</p><button type="button" className="btn gold" onClick={() => { sfx('click'); setI(i + 1); }} data-testid="s6-story-next">つぎへ</button></div>
      ) : (
        <>
          <RealJapan6 id={st.id} />
          <div className="s6-src" data-testid="s6-src">出典：{st.story.sources.map((s) => <span key={s.url}>{s.org}「{s.title}」<code data-noruby>{s.url}</code>（{s.checked}）</span>)}</div>
          <div className="s6-q"><b>どこが良いと思った？</b>{LIKED.map((x) => <button type="button" key={x.id} className={`q5-pick ${liked === x.id ? 'sel' : ''}`} onClick={() => setLiked(x.id)} data-testid={`s6-liked-${x.id}`}>{x.label}</button>)}</div>
          <div className="s6-q"><b>どうしてそう思った？</b>{WHY.map((x) => <button type="button" key={x} className={`q5-pick ${why === x ? 'sel' : ''}`} onClick={() => setWhy(x)} data-testid={`s6-why-${WHY.indexOf(x)}`}>{x}</button>)}</div>
          <div className="s6-q"><b>ミラワールドで応援したい事業は？</b>（ミラモンたちの架空の事業）
            <div className="s6-doms">{st.domains.map((d) => { const D = DOMAIN_MAP[d]; return <button type="button" key={d} className={`s6-dom ${support === d ? 'sel' : ''}`} onClick={() => setSupport(d)} data-testid={`s6-dom-${d}`}><MonImg id={D.monster as MonsterId} /><b>{D.name}</b><small>夢：{D.dream}</small></button>; })}</div>
          </div>
          <button type="button" className="btn gold" disabled={!liked || !why || !support} onClick={() => onSave({ liked, why, support })} data-testid="s6-story-save">この考えを記録する</button>
        </>
      )}
    </div>
  );
}

export function Support6({ st, save, story, onBuy, onReset, onFinish, done, onAdvanced }: { st: Stage6; save: SaveData; story?: RegionProg['story']; onBuy: (d: string) => string | null; onReset: () => void; onFinish: () => void; done?: boolean; onAdvanced?: () => void }) {
  const [msg, setMsg] = useState('');
  const d = story ? DOMAIN_MAP[story.support] : null;
  const p = save.v6?.practice;
  const cash = p?.cash ?? 0;
  return (
    <div className="s6-support" data-testid="s6-support">
      <Mira who="coin">{d ? `${d.name}を応援したいんだね。「${d.good}」ところがいいよね。練習口座で応援してみる？ 見送ってもいいんだよ。` : 'まずミラモンの話を聞いて、応援したい事業をえらぼう。'}</Mira>
      <div className="s6-note">{PRACTICE_NOTICE}</div>
      <div className="s6-cash" data-testid="s6-cash">練習口座の現金：{cash.toLocaleString()}ミラ</div>
      {d && <button type="button" className="btn gold" disabled={cash < 1000} onClick={() => { const e = onBuy(d.id); setMsg(e ?? `${d.name}に1,000ミラ投資した！ 投資の経験が記録された（進化やミラリンクの条件になる。利益は条件にならない）。`); }} data-testid="s6-buy">1,000ミラで応援する</button>}
      {cash < 1000 && canReset(save) && <button type="button" className="btn" onClick={onReset} data-testid="s6-reset">練習口座を3,000ミラにもどす</button>}
      {msg && <div className="s6-msg" data-testid="s6-buy-msg">{msg}</div>}
      {done && onAdvanced && <button type="button" className="btn" onClick={onAdvanced} data-testid="s6-advanced">発展ミッション（任意）：別の解き方をためす</button>}
      <button type="button" className="btn gold" onClick={onFinish} data-testid="s6-finish">{st.id === 'stage08' ? '冒険のさいごへ' : `${st.name}をクリアする`}</button>
    </div>
  );
}
