// v5.1 第1地域：現地調査。地図の5地点を自由な順に訪ね、場面の中で「人」と「記録」をタップして調べる。
// 証言（人の話）と記録（数字）は別のカードとして調査ノートにたまる。全部集めても罰はない。
import { useState } from 'react';
import { Btn } from '../components/common';
import { Art } from '../components/Art';
import { Icon } from '../components/Icon';
import { sfx } from '../../core/audio';
import { S1_DATA, S1_TESTIMONY } from '../../core/v5/s1';
import { S1_SPOTS, SITE_INFO, SITE_ORDER, WHY_FIRST, type SiteId, type Spot } from '../../core/v5/s1field';
import { Hint5 } from './common5';

export function S1Field({ talked, found, visitOrder, firstWhy, start, onVisit, onWhy, onTalk, onFind, onNext }: {
  start?: SiteId; talked: string[]; found: string[]; visitOrder: string[]; firstWhy?: string;
  onVisit: (s: SiteId) => void; onWhy: (w: string) => void; onTalk: (t: string) => void; onFind: (d: string) => void; onNext: () => void;
}) {
  const [site, setSite] = useState<SiteId | null>(start ?? null);
  const [said, setSaid] = useState<Spot | null>(null);
  const needWhy = !firstWhy && visitOrder.length > 0;
  const go = (s: SiteId) => { sfx('step'); setSite(s); setSaid(null); onVisit(s); };
  const tap = (sp: Spot) => {
    setSaid(sp);
    if (sp.testimony && !talked.includes(sp.testimony)) { sfx('ok'); onTalk(sp.testimony); }
    else if (sp.data && !found.includes(sp.data)) { sfx('clue'); onFind(sp.data); }
    else sfx('click');
  };
  const doneAt = (s: SiteId) => S1_SPOTS.filter((x) => x.site === s && (x.testimony || x.data)).every((x) => (x.testimony ? talked.includes(x.testimony) : found.includes(x.data!)));
  const recs = S1_DATA.filter((d) => found.includes(d.id));
  const voices = S1_TESTIMONY.filter((t) => talked.includes(t.id));
  return (
    <div className="v51-field">
      <div className="v51-field-main">
        {!site ? (
          <div className="v51-map" data-testid="s1-map51">
            <div className="v51-map-road" />
            <div className="v51-map-hint">どこから調べる？ 順番は自由。行きたい場所をタップしよう。</div>
            {SITE_ORDER.map((s) => (
              <button type="button" key={s} className={`v51-pin ${visitOrder.includes(s) ? 'went' : ''} ${doneAt(s) ? 'done' : ''}`} style={{ left: `${SITE_INFO[s].map[0]}%`, top: `${SITE_INFO[s].map[1]}%` }} onClick={() => go(s)} data-testid={`s1-go-${s}`}>
                <Icon name={SITE_INFO[s].icon} size={34} /><b>{SITE_INFO[s].label}</b>{doneAt(s) && <span className="v51-pin-ok">調べた</span>}
              </button>
            ))}
          </div>
        ) : needWhy ? (
          <div className="v51-why" data-testid="s1-why">
            <div className="q5-prompt">最初に「{SITE_INFO[site].label}」をえらんだね。どうしてそこから？（どれでもOK。冒険ノートに残るよ）</div>
            <div className="row" style={{ flexWrap: 'wrap', gap: 8 }}>{WHY_FIRST.map((w) => <button type="button" key={w.id} className="q5-pick" onClick={() => { sfx('click'); onWhy(w.id); }} data-testid={`s1-why-${w.id}`}>{w.label}</button>)}</div>
          </div>
        ) : (
          <div className="v51-scene" data-testid={`s1-scene-${site}`}>
            <Art slot={SITE_INFO[site].art} fit="cover" style={{ width: '100%', height: '100%', position: 'absolute', inset: 0 }} />
            {S1_SPOTS.filter((x) => x.site === site).map((sp) => {
              const got = sp.testimony ? talked.includes(sp.testimony) : sp.data ? found.includes(sp.data) : false;
              return (
                <button type="button" key={sp.id} className={`v51-spot ${sp.testimony ? 'person' : sp.data ? 'record' : 'look'} ${got ? 'got' : ''}`} style={{ left: `${sp.x}%`, top: `${sp.y}%` }} onClick={() => tap(sp)} data-testid={`s1-spot-${sp.id}`}>
                  <Icon name={sp.testimony ? 'quest' : sp.data ? 'scope' : 'spark'} size={24} /><span>{sp.label}</span>
                </button>
              );
            })}
            {said && (
              <div className="v51-bubble" data-testid="s1-bubble">
                {said.testimony && <><span className="q5-tag">証言</span><b>{S1_TESTIMONY.find((t) => t.id === said.testimony)!.who}</b>「{S1_TESTIMONY.find((t) => t.id === said.testimony)!.text}」</>}
                {said.data && <><span className="q5-tag">記録</span><b>{S1_DATA.find((d) => d.id === said.data)!.title}</b>：{S1_DATA.find((d) => d.id === said.data)!.text}</>}
                {said.look && <><span className="q5-tag">観察</span>{said.look}</>}
              </div>
            )}
            <Btn size="small" icon="map" className="v51-back" onClick={() => { sfx('click'); setSite(null); }} testId="s1-back-map">地図にもどる</Btn>
          </div>
        )}
      </div>
      <div className="v51-note-side" data-testid="s1-notebook">
        <h3>調査ノート</h3>
        <div className="v51-note-sec"><b>記録（数字）{recs.length}/{S1_DATA.length}</b>{recs.map((d) => <div key={d.id} className="v51-card rec" data-testid={`s1-rec-${d.id}`}>{d.title}<small>{d.value}</small></div>)}</div>
        <div className="v51-note-sec"><b>証言（人の話）{voices.length}/{S1_TESTIMONY.length}</b>{voices.map((t) => <div key={t.id} className="v51-card voice">{t.who}{t.claim && <small>確かめたい話：{t.claim}</small>}</div>)}</div>
        <Hint5 id="s1.field" />
        <Btn variant="gold" disabled={recs.length < 3} onClick={onNext} testId="q5-next">推理ボードへ</Btn>
        {recs.length < 3 && <small className="q5-muted">記録を3つ以上 見つけたら、推理をはじめられる（あとで調査にもどれる）</small>}
      </div>
    </div>
  );
}
