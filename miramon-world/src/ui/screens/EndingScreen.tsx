// 体験版 Ver.1.0 のエンディング（第3ステージ解決後）。メニューからいつでも見返せる。
import { useEffect, useState } from 'react';
import { Btn, HeroImg, MonImg, useGame } from '../components/common';
import { Icon } from '../components/Icon';
import { Art } from '../components/Art';
import { ISSUES, TECHS } from '../../content/techs';
import { MONSTER_MAP } from '../../content/monsters';
import { boardFor } from '../../content/boards';
import { closeOverlay } from '../../core/engine';
import { store } from '../../core/store';
import { sfx } from '../../core/audio';
import type { MonsterId } from '../../core/types';

const PAGES = ['ミラ博士からのメッセージ', 'キミが解決した課題', '冒険で学んだこと', '冒険修了証', '次の冒険へ'];

export function EndingScreen() {
  const g = useGame();
  const s = g.save;
  const [page, setPage] = useState(0);
  useEffect(() => {
    sfx('fanfare');
    store.setSave((sv) => { sv.flags['trial.ending'] = true; });
  }, []);
  const owned = (Object.keys(s.monsters) as MonsterId[]).filter((m) => !s.monsters[m]?.borrowed);
  const solved = [
    { title: 'ミラタウン：野菜が届かない', learn: '作る・運ぶ・売るがつながって、はじめて食べ物が届く。', done: s.stages.prologue === 'cleared' || !!s.flags['p.cleared'] },
    ...ISSUES.map((i) => ({ title: `${{ stage01: 'グリーンランド', stage02: 'アクアバレー', stage03: 'ボルトマウンテン' }[i.stage] ?? ''}：${i.title}`, learn: i.learn, done: s.stages[i.stage] === 'cleared' })),
  ];
  const learned = ['stage01', 'stage02', 'stage03'].flatMap((st) => (s.stages[st] === 'cleared' ? boardFor(st)?.learning.slice(0, 2) ?? [] : []));
  const date = new Date().toLocaleDateString('ja-JP', { year: 'numeric', month: 'long', day: 'numeric' });
  const next = () => { sfx('click'); if (page < PAGES.length - 1) setPage(page + 1); else closeOverlay(); };
  return (
    <div className="screen ending" data-testid="ending">
      <div className="burst" />
      <div className="end-wrap pop" key={page}>
        <div className="ribbon end-ribbon">{page === 0 ? 'MIRAMON WORLD 体験版 クリア！' : PAGES[page]}</div>
        {page === 0 && (
          <div className="end-msg">
            <img src="assets/chars/dr_mira.webp" alt="" className="end-dr" />
            <div className="end-bubble">
              <p>{s.player.name}くん、本当によくがんばったね！</p>
              <p>食料、水、電気――。どれも、だれか1人や1つの力だけでは解決できない問題だった。</p>
              <p>キミは、話を聞いて、調べて、原因をつなげて、ミラモンたちの力を組み合わせた。そして、街のくらしを本当に変えたんだ。</p>
              <p>現実の世界にも、同じような課題に取り組む人や技術がある。キミのまわりにも、きっと「なぜ？」がかくれているよ。</p>
            </div>
          </div>
        )}
        {page === 1 && (
          <div className="end-grid">
            <div className="end-col">
              <h3><Icon name="globe" size={24} />解決した社会課題</h3>
              {solved.map((x) => <div key={x.title} className={`end-li ${x.done ? 'ok' : ''}`}><span>{x.done ? '✓' : '…'}</span>{x.title}</div>)}
            </div>
            <div className="end-col">
              <h3><Icon name="monster" size={24} />仲間にしたミラモン {owned.length}/12</h3>
              <div className="end-mons">{owned.map((m) => <div key={m} className="end-mon"><MonImg id={m} form={s.monsters[m]?.form} /><span>{MONSTER_MAP[m].evolutions[(s.monsters[m]?.form ?? 1) - 1].name}</span></div>)}</div>
              <h3 style={{ marginTop: 8 }}><Icon name="link" size={24} />発見した技術 {s.techs.length}/{TECHS.length}</h3>
              <div className="end-techs">{s.techs.map((t) => <span key={t} className="chip"><Art slot={`tech.${t}`} size={26} iconScale={0.7} />{TECHS.find((x) => x.id === t)?.name}</span>)}{s.techs.length === 0 && <span className="muted">研究所のミラリンクで発見できるよ</span>}</div>
            </div>
          </div>
        )}
        {page === 2 && (
          <div className="end-col wide">
            {solved.filter((x) => x.done).map((x) => <div key={x.title} className="end-learn"><Icon name="hint" size={26} /><div><b>{x.title}</b><div>{x.learn}</div></div></div>)}
            {learned.length > 0 && <div className="end-learn"><Icon name="book" size={26} /><div><b>課題解決ボードで身につけた考え方</b><div>{[...new Set(learned)].join(' ／ ')}</div></div></div>}
            <div className="end-learn real"><Icon name="home" size={26} /><div><b>キミのくらしとのつながり</b><div>食べ物を残さない、水を大切に使う、使わない電気を消す――。小さな行動も、大きな課題の解決につながっているよ。</div></div></div>
          </div>
        )}
        {page === 3 && (
          <div className="cert" data-testid="certificate">
            <div className="cert-in">
              <div className="cert-title" style={{ letterSpacing: "0.3em" }}>冒険修了証</div>
              <div className="cert-row"><HeroImg p={s.player} className="cert-hero" />
                <div className="cert-body">
                  <div className="cert-name">{s.player.name} さん</div>
                  <p>あなたは MIRAMON WORLD の体験版で、ミラタウン・グリーンランド・アクアバレー・ボルトマウンテンの課題を調べ、原因を考え、仲間のミラモンと力を合わせて解決しました。</p>
                  <p>その発見と行動をたたえ、ここに修了を証します。</p>
                  <div className="cert-meta">仲間 {owned.length}体　技術 {s.techs.length}個　{date}</div>
                  <div className="cert-sign">ミラモン研究所 所長　ミラ博士</div>
                </div>
              </div>
            </div>
          </div>
        )}
        {page === 4 && (
          <div className="end-next">
            <Art slot="region.stage04" size={360} badge fit="cover" iconScale={0.35} style={{ width: 420, height: 236, borderRadius: 18, border: '4px solid #1d2b53', background: 'linear-gradient(180deg,#bfe8ff,#4cc3f0)' }} />
            <div>
              <div className="end-teaser">次の目的地：トレードポート</div>
              <div style={{ fontSize: 18, fontWeight: 800, lineHeight: 1.6 }}>海に流れこむごみ、使い終わった資源……。「回収・分別・循環」の力が必要になりそうだ。<br />新しい冒険は、準備ができしだい公開予定！</div>
              <div className="muted" style={{ marginTop: 8 }}>このあとも、ミラの森や各地域の探索・図鑑集め・育成・ミラリンクを楽しめるよ。</div>
            </div>
          </div>
        )}
        <div className="row" style={{ justifyContent: 'center', marginTop: 12 }}>
          {page > 0 && <Btn onClick={() => setPage(page - 1)}>もどる</Btn>}
          <span className="chip">{page + 1}/{PAGES.length}</span>
          <Btn variant="gold" icon={page === PAGES.length - 1 ? 'play' : 'next'} onClick={next} testId="btn-ending-next">{page === PAGES.length - 1 ? '冒険を続ける' : 'つぎへ'}</Btn>
        </div>
      </div>
    </div>
  );
}
