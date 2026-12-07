// 住民の依頼（サブクエスト）: pick a request, send the monster whose specialty fits, tap to help, get ミラ + EXP + one-line knowledge.
import { useState } from 'react';
import { Btn, CloseBtn, Coin, MonImg, Panel, useGame } from '../components/common';
import { Icon } from '../components/Icon';
import { CHARACTERS } from '../../content/npcs';
import { MONSTER_MAP } from '../../content/monsters';
import { roleOf } from '../../content/actions';
import { REQUEST_MAP, availableRequests, completeRequest, fits, isDone } from '../../core/rules/requests';
import { closeOverlay, gainExp, openScreen, toast } from '../../core/engine';
import { store } from '../../core/store';
import { sfx } from '../../core/audio';
import type { MonsterId } from '../../core/types';

const TAPS = 3;
export function RequestsScreen() {
  const g = useGame();
  const s = g.save;
  const list = availableRequests(s);
  const [sel, setSel] = useState<string | null>(list.find((r) => !isDone(s, r.id))?.id ?? list[0]?.id ?? null);
  const [mon, setMon] = useState<MonsterId | null>(null);
  const [taps, setTaps] = useState(0);
  const [reward, setReward] = useState<{ id: string; before: number } | null>(null);
  const [miss, setMiss] = useState<string | null>(null);
  const r = sel ? REQUEST_MAP[sel] : null;
  const owned = (Object.keys(s.monsters) as MonsterId[]).filter((id) => !s.monsters[id]?.borrowed);
  const pick = (id: string) => { setSel(id); setMon(null); setTaps(0); setMiss(null); setReward(null); };
  const send = (id: MonsterId) => {
    if (!r) return;
    if (!fits(r, id)) { sfx('ng'); setMiss(`${MONSTER_MAP[id].name}の得意は「${roleOf(id)?.short ?? MONSTER_MAP[id].projectSkill}」。この依頼には「${r.need}」が必要だよ。`); setMon(null); return; }
    sfx('ok'); setMiss(null); setMon(id); setTaps(0);
  };
  const tap = () => {
    if (!r || !mon) return;
    const n = taps + 1;
    sfx('tick');
    setTaps(n);
    if (n < TAPS) return;
    const before = store.get().save.mira;
    let ups: string[] = [];
    let ok = false;
    store.setSave((sv) => { const res = completeRequest(sv, r.id, mon, gainExp); ok = res.ok; ups = res.ups; });
    if (ok) { sfx('fanfare'); setReward({ id: r.id, before }); ups.forEach(toast); }
  };
  return (
    <div className="screen" style={{ background: 'linear-gradient(180deg,#cfe9b8,#f3e2b6)' }} data-testid="requests">
      <div className="sheet">
        <div className="sheet-head"><span className="panel-title"><Icon name="quest" size={30} />住民の依頼</span><div className="spacer" /><b style={{ fontSize: 16 }}>おさいふ</b><Coin value={s.mira} /><div style={{ width: 150 }} /></div>
        <CloseBtn onClick={closeOverlay} />
        <div className="sheet-body">
          <div className="scroll req-list" style={{ width: 360 }}>
            <div className="muted" style={{ fontSize: 13, padding: '0 6px 6px' }}>依頼は1回ずつ。お金をためなくても、ストーリーはクリアできるよ。</div>
            {list.length === 0 && <Panel>プロローグをクリアすると、町の人から依頼が届くよ。</Panel>}
            {list.map((x) => (
              <div key={x.id} className={`card click req-card ${sel === x.id ? 'sel' : ''} ${isDone(s, x.id) ? 'done' : ''}`} onClick={() => pick(x.id)} data-testid={`req-${x.id}`}>
                <img src={CHARACTERS[x.char]?.portrait} alt="" className="req-face" />
                <div className="req-txt"><span className="chip mini">{x.area}</span><b>{x.title}</b><span className="muted">{isDone(s, x.id) ? 'おわった！ ありがとう' : `ほうしゅう ${x.mira}ミラ・経験値${x.exp}`}</span></div>
                {isDone(s, x.id) && <Icon name="check" size={26} />}
              </div>
            ))}
          </div>
          {r && (
            <Panel style={{ flex: 1 }}>
              <div className="row" style={{ gap: 12, alignItems: 'flex-start' }}>
                <img src={CHARACTERS[r.char]?.portrait} alt="" style={{ height: 180, objectFit: 'contain' }} />
                <div className="col" style={{ flex: 1, gap: 6 }}>
                  <div style={{ fontSize: 24, fontWeight: 900 }}>{r.title}</div>
                  <div className="bubble" style={{ fontSize: 17 }}>{r.who}「{r.text}」</div>
                  <div className="req-need" data-testid="req-need"><Icon name="hint" size={20} />必要な力：<b>{r.need}</b></div>
                  <div style={{ fontWeight: 800 }}>ほうしゅう：{r.mira}ミラ ＋ 手伝ったミラモンの経験値 {r.exp}</div>
                </div>
              </div>
              {reward?.id === r.id ? (
                <div className="req-reward pop" data-testid="req-reward">
                  <div className="ribbon" style={{ fontSize: 22 }}>依頼達成！</div>
                  <div style={{ fontWeight: 900, fontSize: 17 }}>おさいふ {reward.before} → {reward.before + r.mira} ミラ（+{r.mira}）・{mon ? MONSTER_MAP[mon].name : ''} 経験値 +{r.exp}</div>
                  <div className="req-know"><Icon name="book" size={20} />{r.know}</div>
                  <div className="muted" style={{ fontSize: 14 }}>ミラの使いみち：おやつ（育成）・作業グローブ（装備）・エネルギーのかけら（技術開発）</div>
                  <div className="row" style={{ justifyContent: 'center' }}><Btn icon="shop" onClick={() => openScreen('shop')} testId="req-to-shop">ミラマートへ</Btn><Btn variant="gold" onClick={() => { const nx = list.find((x) => !isDone(store.get().save, x.id)); if (nx) pick(nx.id); else closeOverlay(); }} testId="req-next">次の依頼</Btn></div>
                </div>
              ) : isDone(s, r.id) ? (
                <div className="req-know" style={{ marginTop: 12 }}><Icon name="check" size={20} />この依頼はおわったよ。{r.know}</div>
              ) : mon ? (
                <div className="req-work" data-testid="req-work">
                  <div className="row" style={{ justifyContent: 'center', gap: 16 }}>
                    <MonImg id={mon} form={s.monsters[mon]?.form} className="req-mon working" />
                    <div className="col" style={{ gap: 6 }}>
                      <b style={{ fontSize: 18 }}>{MONSTER_MAP[mon].name}が「{r.work}」</b>
                      <div className="req-bar"><div style={{ width: `${(taps / TAPS) * 100}%` }} /></div>
                      <Btn variant="gold" size="big" onClick={tap} testId="req-tap">タップでお手伝い！（{taps}/{TAPS}）</Btn>
                    </div>
                  </div>
                </div>
              ) : (
                <div style={{ marginTop: 10 }}>
                  <b>だれに手伝ってもらう？</b>
                  <div className="row" style={{ flexWrap: 'wrap', gap: 8, marginTop: 6 }}>
                    {owned.map((id) => (
                      <button type="button" key={id} className="card click req-pick" onClick={() => send(id)} data-testid={`req-mon-${id}`}>
                        <MonImg id={id} form={s.monsters[id]?.form} style={{ width: 70, height: 70, objectFit: 'contain' }} />
                        <span>{MONSTER_MAP[id].evolutions[(s.monsters[id]?.form ?? 1) - 1].name}</span>
                      </button>
                    ))}
                  </div>
                  {miss && <div className="quiz-msg" data-testid="req-miss"><Icon name="hint" size={22} />{miss}</div>}
                  {!r.fit.some((m) => owned.includes(m as MonsterId)) && <div className="muted" style={{ marginTop: 6 }}>まだ、この仕事が得意な仲間がいないみたい。冒険で新しい仲間に出会おう。</div>}
                </div>
              )}
            </Panel>
          )}
        </div>
      </div>
    </div>
  );
}
