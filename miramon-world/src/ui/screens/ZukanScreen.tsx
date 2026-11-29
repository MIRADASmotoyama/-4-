import { useState } from 'react';
import { Btn, CloseBtn, MonImg, Panel, useGame } from '../components/common';
import { Icon } from '../components/Icon';
import { ATTR_STYLE, MONSTERS, MONSTER_MAP, hasFormArt } from '../../content/monsters';
import { TECHS, COMPANIES, ISSUES } from '../../content/techs';
import { ITEMS } from '../../content/items';
import { closeOverlay } from '../../core/engine';
import type { MonsterId } from '../../core/types';

type Tab = 'mon' | 'tech' | 'issue' | 'company' | 'item';

export function ZukanScreen() {
  const g = useGame();
  const s = g.save;
  const [tab, setTab] = useState<Tab>((g.ui.overlayParams.tab as Tab) ?? 'mon');
  const [sel, setSel] = useState<MonsterId>((s.partner as MonsterId) ?? 'tech');
  const owned = Object.keys(s.monsters).length;
  return (
    <div className="screen" style={{ background: 'linear-gradient(180deg,#5ab8ff,#2a5bd7)' }} data-testid="zukan">
      <div className="sheet">
        <div className="sheet-head">
          <span className="panel-title"><Icon name="book" size={30} />ミラモンずかん</span>
          <div className="tabs">
            {([['mon', 'ミラモン', 'monster'], ['tech', '技術', 'link'], ['issue', '世界の課題', 'globe'], ['company', '企業', 'company'], ['item', 'アイテム', 'bag']] as const).map(([k, l, ic]) => (
              <button key={k} className={`tab ${tab === k ? 'on' : ''}`} onClick={() => setTab(k)} data-testid={`ztab-${k}`}><Icon name={ic} size={24} />{l}</button>
            ))}
          </div>
          <div className="spacer" />
          <div className="chip" style={{ fontSize: 18 }}>みつけた数 {s.seen.length}/12　なかま {owned}/12</div>
        </div>
        <CloseBtn onClick={closeOverlay} />
        <div className="sheet-body">
          {tab === 'mon' && (
            <>
              <div className="scroll" style={{ width: 500 }}>
                <div className="grid" style={{ gridTemplateColumns: 'repeat(4, 1fr)' }}>
                  {MONSTERS.map((m) => {
                    const seen = s.seen.includes(m.id);
                    const own = !!s.monsters[m.id];
                    return (
                      <div key={m.id} className={`card click ${sel === m.id ? 'sel' : ''}`} style={{ padding: 6 }} onClick={() => setSel(m.id)} data-testid={`zmon-${m.id}`}>
                        <MonImg id={m.id} form={s.monsters[m.id]?.form} silhouette={!seen} className="mon" />
                        <div style={{ fontSize: 13, fontWeight: 900, textAlign: 'center' }}>No.{String(m.number).padStart(3, '0')}<br />{seen ? m.name : '？？？'}</div>
                        {own && <span style={{ position: 'absolute', top: 4, right: 4 }}><Icon name="star" size={20} /></span>}
                      </div>
                    );
                  })}
                </div>
              </div>
              <MonsterDetail id={sel} />
            </>
          )}
          {tab === 'tech' && (
            <div className="scroll grid" style={{ flex: 1, gridTemplateColumns: '1fr 1fr', alignContent: 'start' }}>
              {TECHS.map((t) => {
                const got = s.techs.includes(t.id);
                return (
                  <div key={t.id} className="card" style={{ background: got ? '#fff' : '#eef0f5' }} data-testid={`ztech-${t.id}`}>
                    <div className="row">
                      <MonImg id={t.monsters[0]} style={{ width: 60, height: 60, objectFit: 'contain' }} silhouette={!got} />
                      <Icon name="link" size={30} />
                      <MonImg id={t.monsters[1]} style={{ width: 60, height: 60, objectFit: 'contain' }} silhouette={!got} />
                      <div>
                        <div style={{ fontSize: 22, fontWeight: 900 }}>{got ? t.name : '？？？'}</div>
                        <div style={{ fontSize: 15, fontWeight: 700 }}>{got ? t.description : t.hint}</div>
                      </div>
                    </div>
                    {got && <div style={{ fontSize: 15, marginTop: 6, fontWeight: 700 }}>{t.detail}</div>}
                  </div>
                );
              })}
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
              <div className="panel" style={{ fontSize: 16 }}>現実の世界にも、課題を解決する技術をつくる会社があります。ここでは事業や技術を学ぶために紹介しています（広告・投資のすすめではありません）。公式サイトで内容を確認した会社だけを表示しています。</div>
              {COMPANIES.filter((c) => c.verified).map((c) => {
                const open = s.stages[c.unlock.stage] === 'cleared';
                return (
                  <Panel key={c.id} style={{ opacity: open ? 1 : 0.55 }}>
                    <div className="row"><Icon name="company" size={44} /><div><div style={{ fontSize: 24, fontWeight: 900 }}>{open ? c.name : '？？？'}</div><div className="chip">{c.field}</div></div></div>
                    {open ? (
                      <>
                        <div style={{ fontSize: 17, fontWeight: 700, marginTop: 8 }}>{c.summary}</div>
                        <div className="row" style={{ marginTop: 6, flexWrap: 'wrap' }}>
                          {c.techIds.map((t) => <span key={t} className="chip">関係する技術：{TECHS.find((x) => x.id === t)?.name}</span>)}
                        </div>
                        <div className="muted" style={{ fontSize: 14, marginTop: 6 }}>公式サイト：{c.url}（確認日 {c.checkedAt}）</div>
                      </>
                    ) : <div className="muted">グリーンランドの課題を解決すると見られるよ。</div>}
                  </Panel>
                );
              })}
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

function MonsterDetail({ id }: { id: MonsterId }) {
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
  return (
    <Panel style={{ flex: 1, display: 'flex', gap: 18 }}>
      <div style={{ width: 330, textAlign: 'center' }}>
        <div style={{ background: `radial-gradient(circle, #fff, ${st.light})`, borderRadius: 24, border: '4px solid #1d2b53', padding: 10 }}>
          <MonImg id={id} form={own?.form} style={{ width: '100%', height: 280, objectFit: 'contain' }} />
        </div>
        <div className="row" style={{ justifyContent: 'center', marginTop: 8, gap: 6 }}>
          {m.evolutions.map((e) => (
            <div key={e.form} className="card" style={{ padding: 4, width: 100, opacity: own && own.form >= e.form ? 1 : 0.6 }}>
              {hasFormArt(id, e.form) ? <MonImg id={id} form={e.form} style={{ width: '100%', height: 60, objectFit: 'contain' }} silhouette={!own || own.form < e.form} /> : <div className="wip" style={{ fontSize: 11 }}>画像制作中</div>}
              <div style={{ fontSize: 12, fontWeight: 900 }}>{own && own.form >= e.form ? e.name : `第${e.form}形態`}</div>
            </div>
          ))}
        </div>
      </div>
      <div style={{ flex: 1 }} className="col">
        <div className="row"><span className="attr-pill" style={{ background: st.color }}><Icon name={st.icon} size={20} />{m.attribute}</span><span className="muted">No.{String(m.number).padStart(3, '0')}</span>{own && <span className="chip">Lv.{own.level}</span>}</div>
        <div style={{ fontSize: 38, fontWeight: 900 }}>{own ? m.evolutions[own.form - 1].name : m.name}</div>
        <div style={{ fontSize: 17, fontWeight: 700 }}>{m.design}。せいかくは「{m.personality}」。</div>
        <div className="card"><b>冒険スキル：</b>{m.fieldSkill}<br /><b>プロジェクトスキル：</b>{own ? m.evolutions[own.form - 1].skill : m.projectSkill}</div>
        <div className="card"><b>すんでいる所：</b>{m.location}　<b>仲間にする方法：</b>{m.recruitment}</div>
        <div className="card"><b>この子が関わる技術：</b>{techs.map((t) => (s.techs.includes(t.id) ? t.name : '？？？')).join('・')}</div>
        {!own && <div className="muted">まだ仲間ではない。{m.location}で会えるかも。</div>}
        <div className="spacer" />
        <Btn size="small" onClick={() => {}} disabled>{own ? 'なかま' : 'みつけた'}</Btn>
      </div>
    </Panel>
  );
}
