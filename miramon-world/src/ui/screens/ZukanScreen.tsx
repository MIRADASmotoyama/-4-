import { techScope } from '../../core/rules/miralinkBoard';
import { CURRICULUM, LEVEL_NAME, knowledgeLevel } from '../../core/rules/knowledge';
import { roleCardSlot, scenesFor } from '../../content/workScenes';
const MISSION_OF: Record<string, string> = { mission: 'm_medicine_village' };
import { WorkScene } from '../components/MonsterWork';
import { useState } from 'react';
import { Btn, CloseBtn, MonImg, Panel, useGame } from '../components/common';
import { AbilityProfile } from '../components/AbilityProfile';
import { Icon } from '../components/Icon';
import { ATTR_STYLE, MONSTERS, MONSTER_MAP, hasFormArt } from '../../content/monsters';
import { TECHS, ISSUES, GAME_COMPANIES } from '../../content/techs';
import { actionsForMonster, capabilityLabel, roleOf, ACTIONS } from '../../content/actions';
import { caseListForZukan } from './DiscoveryScreen';
import { COMPANY_CARDS, companyUnlocked, PACK_LINK } from '../../content/pack';
import { CASES } from '../../content/discovery';
const CASE_IDS = new Set(CASES.map((c) => c.companyId));
import { Art, hasOfficialArt } from '../components/Art';
import { store } from '../../core/store';
import { openScreen } from '../../core/engine';
import { ITEMS } from '../../content/items';
import { closeOverlay } from '../../core/engine';
import type { MonsterId } from '../../core/types';

type Tab = 'mon' | 'know' | 'tech' | 'issue' | 'company' | 'item';
const ATTRS = [...new Set(MONSTERS.map((m) => m.attribute))];

export function ZukanScreen() {
  const g = useGame();
  const s = g.save;
  const [tab, setTab] = useState<Tab>((g.ui.overlayParams.tab as Tab) ?? 'mon');
  const [sel, setSel] = useState<MonsterId>((s.partner as MonsterId) ?? 'tech');
  const [filter, setFilter] = useState<string>('all');
  const [techSel, setTechSel] = useState<string | null>(null);
  const owned = Object.keys(s.monsters).length;
  const list = MONSTERS.filter((m) => filter === 'all' || (filter === 'fav' ? s.favorites.includes(m.id) : m.attribute === filter));
  return (
    <div className="screen" style={{ background: 'linear-gradient(180deg,#5ab8ff,#2a5bd7)' }} data-testid="zukan">
      <div className="sheet">
        <div className="sheet-head">
          <span className="panel-title"><Icon name="book" size={30} />ミラモンずかん</span>
          <div className="tabs">
            {([['mon', 'ミラモン', 'monster'], ['know', '攻略本', 'book'], ['tech', '技術', 'link'], ['issue', '世界の課題', 'globe'], ['company', '企業', 'company'], ['item', 'アイテム', 'bag']] as const).map(([k, l, ic]) => (
              <button key={k} className={`tab ${tab === k ? 'on' : ''}`} onClick={() => setTab(k)} data-testid={`ztab-${k}`}><Icon name={ic} size={24} />{l}</button>
            ))}
          </div>
        </div>
        <CloseBtn onClick={closeOverlay} />
        <div className="sheet-body">
          {tab === 'mon' && (
            <>
              <div className="z-filter" data-testid="z-filter">
                <div className="chip z-count" style={{ fontSize: 13, justifyContent: 'center' }} title="みつけた数・なかま">みつけた {s.seen.length}/12・なかま {owned}</div>
                <button type="button" className={`zf ${filter === 'all' ? 'on' : ''}`} onClick={() => setFilter('all')} data-testid="zf-all"><Icon name="book" size={22} />すべて</button>
                {ATTRS.map((a) => (
                  <button type="button" key={a} className={`zf ${filter === a ? 'on' : ''}`} onClick={() => setFilter(a)} data-testid={`zf-${a}`}>
                    <span className="dot" style={{ background: ATTR_STYLE[a].color }}><Icon name={ATTR_STYLE[a].icon} size={16} /></span>{a}
                  </button>
                ))}
                <button type="button" className={`zf fav ${filter === 'fav' ? 'on' : ''}`} onClick={() => setFilter('fav')} data-testid="zf-fav"><Icon name="star" size={22} />お気に入り</button>
              </div>
              <div className="scroll" style={{ width: 430 }}>
                <div className="grid" style={{ gridTemplateColumns: 'repeat(3, 1fr)', gap: 8 }}>
                  {list.map((m) => {
                    const seen = s.seen.includes(m.id);
                    const own = s.monsters[m.id];
                    return (
                      <div key={m.id} className={`card click zcard ${sel === m.id ? 'sel' : ''}`} onClick={() => setSel(m.id)} data-testid={`zmon-${m.id}`}>
                        <MonImg id={m.id} form={own?.form} silhouette={!seen} className="mon" />
                        <div className="zn">No.{String(m.number).padStart(3, '0')}<br />{seen ? m.name : '？？？'}</div>
                        {own && <span className="zbadge">Lv.{own.level}</span>}
                        {s.favorites.includes(m.id) && <span className="zfav"><Icon name="star" size={20} /></span>}
                      </div>
                    );
                  })}
                  {list.length === 0 && <div className="muted" style={{ gridColumn: '1 / -1', padding: 20 }}>{filter === 'fav' ? 'お気に入りはまだないよ。右の☆ボタンで登録できる。' : 'この属性のミラモンはまだいないよ。'}</div>}
                </div>
              </div>
              <MonsterDetail id={sel} onJump={(t, x) => { setTab(t); if (t === 'tech') setTechSel(x); }} />
            </>
          )}
          {tab === 'tech' && (
            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 10, minHeight: 0 }}>
              <div className="panel z-intro"><MonImg id="tech" style={{ width: 70, height: 70, objectFit: 'contain' }} /><div><b style={{ fontSize: 20 }}>ミラリンク技術</b><div>ミラモンの力から生まれる、くらしをよくする技術。研究所の「ミラリンク」で2体の力を組み合わせると発見できるよ。</div></div><span className="chip" style={{ marginLeft: 'auto' }}>みつけた数 {s.techs.length}/{TECHS.length}</span></div>
              <div className="scroll grid" style={{ flex: 1, gridTemplateColumns: 'repeat(5, 1fr)', alignContent: 'start', gap: 10 }}>
                {TECHS.map((t) => {
                  const got = s.techs.includes(t.id);
                  return (
                    <div key={t.id} className={`card click ztech ${got ? '' : 'locked'} ${techSel === t.id ? 'sel' : ''}`} onClick={() => setTechSel(t.id)} data-testid={`ztech-${t.id}`}>
                      <span className={`zstate ${got ? 'got' : ''}`}>{got ? '✓ 発見済み' : '未発見'}</span>
                      {got ? <Art slot={`tech.${t.id}`} size={96} style={{ margin: '0 auto' }} iconScale={0.6} /> : <div className="ztech-lock"><Icon name="lock" size={44} /></div>}
                      <div className="zt">{got ? t.name : '？？？'}</div>
                      <div className="zd">{got ? t.description : t.hint}</div>
                    </div>
                  );
                })}
              </div>
              {techSel && (() => { const t = TECHS.find((x) => x.id === techSel)!; const got = s.techs.includes(t.id); return (
                <div className="panel row" style={{ padding: 12, alignItems: 'flex-start' }} data-testid="ztech-detail">
                  {got && <img src={`assets/v4/link/scene/${t.id}.webp`} alt="" style={{ width: 200, borderRadius: 12, border: '3px solid var(--ink)' }} onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }} />}
                  <div style={{ flex: 1 }}>
                  <div className="row"><MonImg id={t.monsters[0]} silhouette={!got} style={{ width: 56, height: 56, objectFit: 'contain' }} /><Icon name="link" size={28} /><MonImg id={t.monsters[1]} silhouette={!got} style={{ width: 56, height: 56, objectFit: 'contain' }} />
                    <div><b style={{ fontSize: 20 }}>{got ? t.name : '？？？'}</b><div style={{ fontSize: 15, fontWeight: 700 }}>{got ? t.detail : `ヒント：${t.hint}`}</div>
                      {got && PACK_LINK[t.id] && <div className="row" style={{ gap: 6, flexWrap: 'wrap', marginTop: 4 }} data-testid="ztech-x"><span className="chip">ボス戦の技：{(PACK_LINK[t.id] as { battleMove?: string }).battleMove ?? '-'}</span>{t.monsters.map((m) => <button key={m} type="button" className="chip click" onClick={() => { setSel(m); setTab('mon'); }}>ミラモン：{MONSTER_MAP[m]?.name}</button>)}</div>}
                      {got && <div style={{ fontSize: 14, fontWeight: 800, marginTop: 4 }} data-testid="ztech-scope">{techScope(t.id)}</div>}</div></div>
                  </div>
                </div>
              ); })()}
            </div>
          )}
          {tab === 'know' && (
            <div className="scroll" style={{ flex: 1 }} data-testid="zukan-know">
              <div className="muted" style={{ marginBottom: 6 }}><b>社会の攻略本</b>：仲間になる（出会い）→ 課題解決で活躍（しくみ）→ 進化（産業・社会とのつながり）で、ページが増えていくよ。</div>
              <div className="grid" style={{ gridTemplateColumns: 'repeat(3, 1fr)', alignContent: 'start' }}>
                {CURRICULUM.map((f) => {
                  const lv = knowledgeLevel(s, f.monster);
                  return (
                    <div key={f.monster} className={`card know-card ${lv ? '' : 'locked'}`} data-testid={`know-${f.monster}`}>
                      <div className="row"><Icon name={lv ? f.icon : 'lock'} size={30} /><b style={{ fontSize: 19 }}>{lv ? f.field : '？？？'}</b><span className="chip" style={{ marginLeft: 'auto' }}>{lv}/4</span></div>
                      {lv ? f.levels.slice(0, lv).map((t, i) => <div key={i} className="know-line"><b>{LEVEL_NAME[i]}</b>{t}</div>) : <div className="muted">この分野のミラモンと出会うと読めるよ。</div>}
                      {lv > 0 && lv < 4 && <div className="muted" style={{ fontSize: 13 }}>次のページ：{lv === 1 ? '課題解決で活躍させよう' : lv === 2 ? '第2形態に進化させよう' : '第3形態に進化させよう'}</div>}
                    </div>
                  );
                })}
              </div>
            </div>
          )}
          {tab === 'issue' && (
            <div className="scroll col" style={{ flex: 1 }}>
              {ISSUES.map((i) => {
                const st = s.stages[i.stage];
                const open = st === 'open' || st === 'cleared';
                const best = s.stageBest[i.stage];
                return (
                  <Panel key={i.id} style={{ opacity: open ? 1 : 0.55 }}>
                    <div className="row"><Icon name="globe" size={40} /><b style={{ fontSize: 24 }}>{open ? i.title : '？？？'}</b>{st === 'cleared' && <span className="chip" style={{ background: '#c8f0b8' }}>解決ずみ</span>}</div>
                    {open && <div style={{ fontSize: 17, fontWeight: 700, marginTop: 6 }}>{i.summary}</div>}
                    {st === 'cleared' && <div style={{ fontSize: 17, fontWeight: 800, marginTop: 6, color: '#2a5bd7' }}>学んだこと：{i.learn}</div>}
                    {best && <div className="muted" style={{ marginTop: 6 }}>キミの計画：{best.team.map((t) => MONSTER_MAP[t as MonsterId]?.name ?? t).join('・')}　{Object.entries(best.score).map(([k, v]) => `${k} ${v}`).join(' / ')}</div>}
                  </Panel>
                );
              })}
              <div className="muted">※ステージの数値は学習用の架空モデルです。現実の問題はもっと複雑です。</div>
            </div>
          )}
          {tab === 'company' && (
            <div className="scroll col" style={{ flex: 1 }}>
              <div className="z-sec"><span className="z-kind game">ゲームの世界の会社（架空）</span><span className="muted">ミラモンワールドの中だけの会社です。</span></div>
              <div className="grid" style={{ gridTemplateColumns: '1fr 1fr' }}>
                {GAME_COMPANIES.map((c) => {
                  const open = s.stages[c.unlock.stage] === 'cleared';
                  return (
                    <div key={c.id} className={`card zco ${open ? '' : 'locked'}`} data-testid={`zco-${c.id}`}>
                      <Art slot={`company.${c.id}`} size={120} style={{ width: "100%", height: 120, borderRadius: 12, background: "#eaf4ff" }} fit="cover" badge iconScale={0.5} />
                      <div className="row" style={{ marginTop: 6 }}><span className="z-kind game">架空</span><b style={{ fontSize: 20 }}>{open ? c.name : '？？？'}</b></div>
                      {open ? <><div className="chip">{c.field}</div><div style={{ fontSize: 15, fontWeight: 700, marginTop: 4 }}>{c.summary}</div><div className="row" style={{ flexWrap: 'wrap', marginTop: 4 }}>{c.techIds.map((t) => <span key={t} className="chip">関連する技術：{s.techs.includes(t) ? TECHS.find((x) => x.id === t)?.name : '？？？'}</span>)}</div></> : <div className="muted">ストーリーを進めると見られるよ。</div>}
                    </div>
                  );
                })}
              </div>
              <div className="z-sec"><span className="z-kind real">地域を救って出会った会社</span><span className="muted">地域を救ったあとに名前が出るよ。事業の紹介だけで、協賛・おすすめ・投資の対象ではありません。</span></div>
              <div className="grid" style={{ gridTemplateColumns: '1fr 1fr' }} data-testid="zco-pack">
                {COMPANY_CARDS.filter((c) => !CASE_IDS.has(c.id)).map((c) => {
                  const open = companyUnlocked(s as never, c);
                  return (
                    <div key={c.id} className={`card zco real ${open ? '' : 'locked'}`} data-testid={`zpc-${c.id}`}>
                      <div className="row"><span className="z-kind real">実在</span><b style={{ fontSize: 19 }}>{open ? c.displayName : '？？？'}</b>{open && <span className="chip mini">{c.field}</span>}</div>
                      <div className="row" style={{ gap: 4 }}>{c.monsterTags.map((m) => <button key={m} type="button" className="zx-mon" onClick={() => { if (s.seen.includes(m as MonsterId)) { setSel(m as MonsterId); setTab('mon'); } }} data-testid={`zpc-mon-${c.id}-${m}`}><MonImg id={m as MonsterId} silhouette={!s.seen.includes(m as MonsterId)} style={{ width: 40, height: 40, objectFit: 'contain' }} /></button>)}</div>
                      {open ? <><div style={{ fontSize: 14, fontWeight: 700 }}>{c.business}</div><div className="muted" style={{ fontSize: 14 }}>出典：{c.sourceUrl}（確認日 {c.sourceChecked}）</div><div className="muted" style={{ fontSize: 14, fontWeight: 800 }} data-testid={`zpc-notice-${c.id}`}>{c.notice} 投資の練習に出てくる事業はすべて架空で、この会社とは関係ありません。</div></>
                        : <div className="muted" style={{ fontSize: 14 }}>{s.stages[c.stage] !== 'cleared' ? '地域を救うと見られるよ。' : c.extraUnlock?.includes('form') ? 'ヒント：ミラモンの進化' : 'ヒント：技術の発見'}</div>}
                    </div>
                  );
                })}
              </div>
              <div className="z-sec"><span className="z-kind real">現実の会社・仕事</span><span className="muted">ステージをクリアして「現実世界への扉」で見つけると名前が出るよ。会社は公式サイトで確認した内容だけ（広告・投資のすすめではありません）。</span></div>
              <div className="row" style={{ gap: 6, flexWrap: 'wrap' }}>{(['stage01', 'stage02', 'stage03'] as const).filter((st) => s.stages[st] === 'cleared').map((st) => <Btn key={st} size="small" icon="globe" onClick={() => openScreen('discovery', { stage: st })} testId={`zdoor-${st}`}>現実世界への扉（{st === 'stage01' ? 'グリーンランド' : st === 'stage02' ? 'アクアバレー' : 'ボルトマウンテン'}）</Btn>)}</div>
              <div className="grid" style={{ gridTemplateColumns: '1fr 1fr' }}>
                {caseListForZukan(s).map(({ c, found }) => (
                  <div key={c.businessCaseId} className={`card zco real ${found ? '' : 'locked'}`} data-testid={`zco-${c.companyId}`}>
                    <div className="row" style={{ marginTop: 2 }}>
                      {c.kind === 'company' ? <span className="z-kind real">実在</span> : <span className="z-kind game" style={{ background: '#dff5e3' }}>{c.kind === 'public' ? '公共の仕事' : '仕事の種類'}</span>}
                      <b style={{ fontSize: 19 }}>{found ? c.companyName : '？？？'}</b>
                    </div>
                    <div className="row" style={{ gap: 0 }}>{c.relatedMonsterIds.slice(0, 4).map((m) => <MonImg key={m} id={m as MonsterId} silhouette={!s.seen.includes(m as MonsterId)} style={{ width: 40, height: 40, objectFit: 'contain' }} />)}</div>
                    {found ? (
                      <>
                        <div className="chip">{c.businessTitle}</div>
                        <div style={{ fontSize: 14, fontWeight: 700, marginTop: 4 }}>{c.explanationForChildren}</div>
                        {c.verificationStatus === 'verified' && <div className="muted" style={{ fontSize: 12, marginTop: 4 }}>公式サイト：{c.officialSourceUrl}（確認日 {c.sourceCheckedAt}）</div>}
                      </>
                    ) : <div className="muted" style={{ fontSize: 14 }}>{c.verificationStatus === 'unverified' ? '公式情報を確認中' : `${c.relatedCapabilityIds.slice(0, 2).map(capabilityLabel).join('・')}の仕事。`}{c.verificationStatus !== 'unverified' && '現実世界への扉で見つけよう。'}</div>}
                  </div>
                ))}
              </div>
            </div>
          )}
          {tab === 'item' && (
            <div className="scroll grid" style={{ flex: 1, gridTemplateColumns: 'repeat(4, 1fr)', alignContent: 'start' }}>
              {ITEMS.map((it) => {
                const n = s.items[it.id] ?? 0;
                return (
                  <div key={it.id} className="card" style={{ opacity: n ? 1 : 0.45, textAlign: 'center' }}>
                    <Icon name={it.icon} size={64} />
                    <div style={{ fontWeight: 900 }}>{n ? it.name : '？？？'}</div>
                    {n > 0 && <div style={{ fontSize: 14, fontWeight: 700 }}>{it.desc}</div>}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function MonsterDetail({ id, onJump }: { id: MonsterId; onJump: (tab: Tab, id: string) => void }) {
  const g = useGame();
  const s = g.save;
  const m = MONSTER_MAP[id];
  const seen = s.seen.includes(id);
  const own = s.monsters[id];
  const st = ATTR_STYLE[m.attribute];
  if (!seen) {
    return (
      <Panel style={{ flex: 1 }}>
        <div className="center col" style={{ height: '100%' }}>
          <MonImg id={id} silhouette style={{ height: 280 }} />
          <div style={{ fontSize: 28, fontWeight: 900 }}>No.{String(m.number).padStart(3, '0')}　？？？</div>
          <div className="muted">まだ出会っていないミラモン。手がかり：{m.location}にいるらしい……</div>
        </div>
      </Panel>
    );
  }
  const techs = TECHS.filter((t) => t.monsters.includes(id));
  const fav = s.favorites.includes(id);
  const [guide, setGuide] = useState(false);
  return (
    <Panel style={{ flex: 1, display: 'flex', gap: 18 }}>
      <div style={{ width: 330, textAlign: 'center' }}>
        <div style={{ background: `radial-gradient(circle, #fff, ${st.light})`, borderRadius: 24, border: '4px solid #1d2b53', padding: 10 }}>
          <MonImg id={id} form={own?.form} style={{ width: '100%', height: 280, objectFit: 'contain' }} />
        </div>
        <div className="zevo" data-testid="zevo">
          {m.evolutions.map((e, i) => (
            <div key={e.form} className="row" style={{ gap: 2 }}>
              {i > 0 && <span className="zarrow">»</span>}
              <div className={`card zevo-c ${own && own.form >= e.form ? 'got' : ''}`}>
                {e.form === 1 || hasFormArt(id, e.form) ? <MonImg id={id} form={e.form} style={{ width: '100%', height: 58, objectFit: 'contain' }} silhouette={!own || own.form < e.form} /> : <Art slot={`mon.${id}.${e.form}`} size={58} badge={false} style={{ margin: '0 auto', opacity: 0.35, filter: 'grayscale(1)' }} />}
                <div style={{ fontSize: 11.5, fontWeight: 900, lineHeight: 1.2 }}>{own && own.form >= e.form ? e.name : `第${e.form}形態`}</div>
                {e.form > 1 && !hasFormArt(id, e.form) && <div className="wip" style={{ fontSize: 10 }}>イラスト準備中</div>}
              </div>
            </div>
          ))}
        </div>
        {own && <Btn size="small" icon="up" onClick={() => openScreen('lab', { tab: 'evo', mon: id })} testId="btn-zevo">くわしい進化を見る</Btn>}
      </div>
      <div style={{ flex: 1 }} className="col">
        <div className="row"><span className="attr-pill" style={{ background: st.color }}><Icon name={st.icon} size={20} />{m.attribute}</span><span className="muted">No.{String(m.number).padStart(3, '0')}</span>{own && <span className="chip">Lv.{own.level}</span>}</div>
        <div style={{ fontSize: 38, fontWeight: 900 }}>{own ? m.evolutions[own.form - 1].name : m.name}</div>
        <div style={{ fontSize: 17, fontWeight: 700 }}>{m.design}。せいかくは「{m.personality}」。</div>
        <div className="row"><span className="chip" style={{ background: '#e9f6ff', fontSize: 15 }} data-testid="zrole"><b>専門の役割：</b>{roleOf(id)?.role}</span><Btn size="small" icon="book" variant={guide ? 'gold' : undefined} onClick={() => setGuide((v) => !v)} testId="btn-guide">{guide ? 'プロフィール' : '社会の攻略本'}</Btn></div>
        {guide ? <SocietyGuide id={id} /> : <>
        <div className="card" style={{ padding: '6px 10px' }}><b>冒険スキル：</b>{m.fieldSkill}　<b>すんでいる所：</b>{m.location}</div>
        <div className="card zx" style={{ padding: '6px 10px' }} data-testid="zx-links"><b>つながり：</b>
          {techs.map((t) => <button key={t.id} type="button" className="chip click" onClick={() => onJump('tech', t.id)} data-testid={`zx-tech-${t.id}`}>ミラリンク：{s.techs.includes(t.id) ? t.name : '？？？'}</button>)}
          {COMPANY_CARDS.filter((c) => c.monsterTags.includes(id) && companyUnlocked(s as never, c)).map((c) => <button key={c.id} type="button" className="chip click" onClick={() => onJump('company', c.id)} data-testid={`zx-co-${c.id}`}>会社：{c.displayName}</button>)}
        </div>
        <AbilityProfile id={id} save={s} />
        </>}
        {!own && <div className="muted">まだ仲間ではない。{m.location}で会えるかも。</div>}
        <div className="spacer" />
        <div className="row">
          <span className="chip" style={{ background: own ? '#c8f0b8' : '#fff' }}>{own ? 'なかま' : 'みつけた'}</span>
          <Btn size="small" icon="star" variant={fav ? 'gold' : undefined} onClick={() => store.setSave((sv) => { sv.favorites = fav ? sv.favorites.filter((x) => x !== id) : [...sv.favorites, id].slice(-12); })} testId="btn-fav">{fav ? 'お気に入り登録中' : 'お気に入りにする'}</Btn>
        </div>
      </div>
    </Panel>
  );
}

const STAGE_NAME: Record<string, string> = { stage01: 'グリーンランド（食料）', stage02: 'アクアバレー（水）', stage03: 'ボルトマウンテン（電気）' };
/** "社会の攻略本": where this monster's ability helps, its weak points, partners and past work. No company names. */
function SocietyGuide({ id }: { id: MonsterId }) {
  const s = useGame().save;
  const acts = actionsForMonster(id);
  const stages = [...new Set(acts.map((a) => a.stageId))];
  const usedHere = Object.entries(s.usedActions).filter(([, ids]) => ids.some((x) => acts.some((a) => a.actionId === x))).map(([st]) => st);
  return (
    <div className="card z-guide" data-testid="z-guide" style={{ fontSize: 14, fontWeight: 700, overflowY: 'auto', maxHeight: 300 }}>
      <div><b>得意なこと：</b>{(roleOf(id)?.capabilities ?? []).map(capabilityLabel).join('・')}</div>
      <div className="row" style={{ gap: 6, flexWrap: 'wrap' }} data-testid="z-scenes">
        {hasOfficialArt(roleCardSlot(id)) && <Art slot={roleCardSlot(id)} fit="cover" style={{ width: 160, height: 120, borderRadius: 10, border: '2px solid #1d2b53' }} />}
        {scenesFor(id).filter((w) => (w.context.startsWith('stage') ? s.stages[w.context] === 'open' || s.stages[w.context] === 'cleared' : !!s.missions[MISSION_OF[w.context] ?? '']?.cleared)).map((w) => <WorkScene key={w.id} monsterId={id} context={w.context} w={160} h={90}><span /></WorkScene>)}
      </div>
      {stages.map((st) => {
        const open = s.stages[st] === 'open' || s.stages[st] === 'cleared';
        const list = acts.filter((a) => a.stageId === st);
        return (
          <div key={st} style={{ marginTop: 4 }}>
            <b>{open ? STAGE_NAME[st] : '？？？のステージ'}</b>{usedHere.includes(st) && <span className="chip" style={{ background: '#c8f0b8' }}>ここで活やくした</span>}
            {open ? <ul className="dc-ul" style={{ fontSize: 14 }}>{list.map((a) => <li key={a.actionId}>{a.work}{a.roleType === 'support' ? '（サポート）' : ''}<span className="muted">　弱点：{a.tradeoffs}</span></li>)}</ul> : <div className="muted">まだ行ったことのない場所。</div>}
          </div>
        );
      })}
      <div style={{ marginTop: 4 }}><b>いっしょに働くことが多い仲間：</b>{[...new Set(ACTIONS.filter((x) => acts.some((a) => a.stageId === x.stageId && a.solutionId === x.solutionId) && x.monsterId !== id && !x.trap).map((x) => x.monsterId))].map((x) => (s.seen.includes(x) ? MONSTER_MAP[x].name : '？？？')).join('・') || 'なし'}</div>
      <div className="muted" style={{ marginTop: 4 }}>同じ力でも、場所によって役に立つ課題がちがうよ。</div>
    </div>
  );
}
