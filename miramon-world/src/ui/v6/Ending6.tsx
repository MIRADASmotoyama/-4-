// v6 ミラセントラルのあと：全地域のふり返り → 100年後の未来をえらぶ → ゴールドシティ（発展編・任意）への案内。
import { bgFor, hasOfficialArt } from '../components/Art';
import { useGame, CloseBtn, MonImg } from '../components/common';
import { closeOverlay, openScreen, saveNow } from '../../core/engine';
import { store } from '../../core/store';
import { sfx } from '../../core/audio';
import { STAGES6, V6_STAGE_IDS } from '../../content/v6';
import { chooseFuture, futureOf, goldOpen } from '../../core/v6/flow';
import { region6r } from '../../core/v6/state';
import { DOMAIN_MAP } from '../../core/v6/finance6';
import type { MonsterId } from '../../core/types';
import { Mira } from './kit6';

const OLD = [
  { id: 'stage01', name: 'グリーンランド', what: '食料を作る・保存する・届ける' },
  { id: 'stage02', name: 'アクアバレー', what: '水を集める・きれいにする・届ける' },
  { id: 'stage03', name: 'ボルトマウンテン', what: '電気を作る・ためる・分け合う' },
];
const FUTURES = [
  { id: 'nature', label: '自然と技術がなかよしの町', text: '畑や海を守りながら、技術でくらしを支える' },
  { id: 'care', label: 'だれも取り残さない町', text: '島や山のくらしにも、医療や情報が届く' },
  { id: 'safe', label: '災害にそなえる町', text: 'いざという時に、みんなで助け合える' },
  { id: 'work', label: 'ものづくりが楽しい町', text: '人と機械が力を合わせて、よい物を作る' },
];

export function Ending6() {
  const g = useGame();
  const f = futureOf(g.save);
  return (
    <div className="q6 e6" data-testid="ending6" style={hasOfficialArt('v6.ending.bg') ? { background: bgFor('v6.ending.bg', '', 0.35) } : undefined}>
      <CloseBtn onClick={() => { saveNow(); closeOverlay(); }} />
      <h2 className="e6-title">ミラワールドの冒険 ふり返り</h2>
      <div className="e6-grid">
        {OLD.map((o) => <div key={o.id} className={`e6-r ${g.save.stages[o.id] === 'cleared' ? 'ok' : ''}`}><b>{o.name}</b><small>{o.what}</small></div>)}
        {V6_STAGE_IDS.map((id) => {
          const st = STAGES6[id];
          const story = region6r(g.save, id).story;
          return (
            <div key={id} className={`e6-r ${g.save.stages[id] === 'cleared' ? 'ok' : ''}`} data-testid={`e6-${id}`}>
              <b>{st.name}</b><small>{st.after}</small>
              {story && <em><MonImg id={DOMAIN_MAP[story.support]?.monster as MonsterId} />応援：{DOMAIN_MAP[story.support]?.name}</em>}
            </div>
          );
        })}
      </div>
      <Mira>どの地域でも、1つの原因だけではなかった。事実を集めて、原因と影響を考え、ミラモンと町の人の力を組み合わせた。現実の日本にも、まだ解決していない課題がある。きみなら、100年後のどんな町を作りたい？</Mira>
      <div className="e6-fut">
        {FUTURES.map((x) => <button type="button" key={x.id} className={`s6-dom ${f === x.id ? 'sel' : ''}`} onClick={() => { sfx('ok'); store.setSave((s) => chooseFuture(s, x.id)); saveNow(); }} data-testid={`e6-future-${x.id}`}><b>{x.label}</b><small>{x.text}</small></button>)}
      </div>
      {f && (
        <div className="e6-end" data-testid="e6-end">
          <b>「{FUTURES.find((x) => x.id === f)?.label}」をめざす冒険は、これからも続く！</b>
          <div className="row" style={{ gap: 10, justifyContent: 'center' }}>
            {goldOpen(g.save) && <button type="button" className="btn gold" onClick={() => openScreen('gold6')} data-testid="e6-gold">発展編 ゴールドシティへ</button>}
            <button type="button" className="btn" onClick={() => closeOverlay()} data-testid="e6-close">ワールドマップへ</button>
          </div>
        </div>
      )}
    </div>
  );
}
