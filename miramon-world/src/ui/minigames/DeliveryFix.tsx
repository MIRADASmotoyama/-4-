// Prologue main challenge (2026-12-04 redesign): find the cause with clue cards, then solve it with ONLY the
// starter partner — each starter has its own way. Residents help with what the partner cannot do. No borrowing.
import { Art, bgFor, hasOfficialArt } from '../components/Art';
import { useState } from 'react';
import { Btn, MonImg, Panel, useGame } from '../components/common';
import { Icon } from '../components/Icon';
import { CLUE_MAP } from '../../content/clues';
import { RepairGame, GrowGame } from './AbilityGames';
import { RotateGridGame } from './RotateGrid';
import { MONSTER_MAP } from '../../content/monsters';
import type { MonsterId } from '../../core/types';
import { sfx } from '../../core/audio';
import { CHARACTERS } from '../../content/npcs';

const DELIVERY_STEPS = ['配送センターへ行く', '調べる', '手がかりを集める', '原因を考える', '相棒の力で作戦', '相棒がはたらく', '野菜を届ける', '店主のお礼', '報酬'];

const CAUSES = [
  { id: 'novege', label: '野菜がとれていない', why: 'ゲンさんは「倉庫に30箱ある」と言っていたね。野菜はできているみたい。', clue: 'p_boxes' },
  { id: 'nopower', label: '電気が来ていない', why: 'ソラさんは「電気は来ている」と言っていたよ。', clue: 'p_lamp' },
  { id: 'broken', label: '配送機械がこわれている', why: '', clue: 'p_lamp' },
];

/** How each starter solves the stopped delivery. Exported for tests and the recruitment design doc. */
export const PROLOGUE_APPROACH: Record<string, { label: string; work: string; carrier: 'logi' | 'courier' | 'farmer_town'; after: string }> = {
  tech: { label: '配送機械を直す', work: 'テックモンが故障した部品を見つけて修理する', carrier: 'courier', after: '機械が直った！ ソラさんのトラックに30箱を積もう。' },
  ener: { label: '予備の電動カートを充電する', work: 'エネルモンが電気の回路をつないで、止まっていた電動カートを動かす', carrier: 'courier', after: '電動カートが動いた！ ソラさんといっしょに30箱を積もう。' },
  logi: { label: '箱を運んで直接届ける', work: 'ロジモンが30箱を運び、届け先までの道を考える', carrier: 'logi', after: '機械が直るまで、ロジモンが運ぶ！ 30箱を積もう。' },
  agri: { label: '畑の朝どれ野菜を直接届ける', work: 'アグリモンがゲンさんの畑で野菜を育てて収穫し、リヤカーで直接お店へ', carrier: 'farmer_town', after: '朝どれ野菜がとれた！ ゲンさんのリヤカーに積もう。' },
};

export function DeliveryFix({ onSuccess, onExit }: { onSuccess: () => void; onExit: () => void }) {
  const g = useGame();
  const s = g.save;
  const partner = (s.partner ?? 'tech') as MonsterId;
  const approach = PROLOGUE_APPROACH[partner] ?? PROLOGUE_APPROACH.tech;
  const [step, setStep] = useState<'cause' | 'team' | 'repair' | 'load' | 'route' | 'done'>('cause');
  const [msg, setMsg] = useState<string>('3つの手がかりから、配送が止まった原因を考えよう。');
  const [loaded, setLoaded] = useState(0);
  const [route, setRoute] = useState<'a' | 'b' | null>(null);

  const pickCause = (id: string) => {
    const c = CAUSES.find((x) => x.id === id)!;
    if (id === 'broken') { sfx('ok'); setMsg(`そのとおり！ 野菜も電気もあるのに、機械の故障ランプが光っていた。${MONSTER_MAP[partner].name}の力で、どう解決できるかな？`); setTimeout(() => setStep('team'), 900); }
    else { sfx('ng'); setMsg(c.why); }
  };
  const pickApproach = (id: string) => {
    if (id !== partner) {
      sfx('ng');
      setMsg(`「${PROLOGUE_APPROACH[id].label}」は${MONSTER_MAP[id as MonsterId].name}の得意な仕事。今の相棒、${MONSTER_MAP[partner].name}の得意は「${MONSTER_MAP[partner].fieldSkill}」だよ。`);
      return;
    }
    sfx('ok');
    setMsg(approach.work);
    setTimeout(() => setStep(partner === 'logi' ? 'load' : 'repair'), 700);
    if (partner === 'logi') setMsg(approach.after);
  };
  const doneWork = () => { setStep('load'); setMsg(approach.after); };
  const carrierImg = approach.carrier === 'logi' ? null : CHARACTERS[approach.carrier].portrait;
  const carrierName = approach.carrier === 'logi' ? 'ロジモン' : CHARACTERS[approach.carrier].name;

  if (step === 'repair') {
    if (partner === 'agri') return <GrowGame helper="agri" onExit={onExit} onSuccess={doneWork} />;
    if (partner === 'ener') return <RotateGridGame helper="ener" kind="circuit" onExit={onExit} onSuccess={doneWork} />;
    return <RepairGame variant="delivery" helper={partner} onExit={onExit} onSuccess={doneWork} />;
  }

  return (
    <div className="mg" style={{ background: bgFor('bg.delivery.inside', 'linear-gradient(180deg,#bfe8ff 0%,#e8f7ff 45%,#d6dbe8 45.5%,#b8bfd1 100%)', 0.35) }} data-testid="mg-delivery">
      <div className="mg-head">
        <span className="panel-title"><Icon name="truck" size={28} />配送センターの問題を解決しよう</span>
        <div className="spacer" />
        <Btn size="small" icon="close" onClick={onExit} testId="mg-exit">やめる</Btn>
      </div>
      <div className="row" style={{ gap: 10, padding: '10px 24px' }}>
        {/* the 9 steps of the delivery tutorial (design 02): 1-3 happen in town, 4-7 here, 8-9 after delivery */}
        {DELIVERY_STEPS.map((l, i) => {
          const idx = 3 + ['cause', 'team', 'repair', 'load', 'route', 'done'].indexOf(step) - (step === 'route' || step === 'done' ? 1 : 0);
          const cur = step === 'done' ? 7 : idx;
          return <span key={l} className="chip" data-testid={`dstep-${i + 1}`} style={{ background: i < cur ? '#c8f0b8' : i === cur ? '#ffd23f' : '#fff', fontSize: 14, padding: '2px 8px' }}>{i < cur ? '✓' : i + 1} {l}</span>;
        })}
      </div>
      <div className="mg-body" style={{ alignItems: 'flex-start', paddingTop: 10 }}>
        {step === 'cause' && (
          <div className="row" style={{ gap: 30, alignItems: 'flex-start' }}>
            <Panel title="手がかりカード" icon="quest" style={{ width: 520 }}>
              {['p_shelf', 'p_boxes', 'p_lamp'].map((id) => {
                const c = CLUE_MAP[id];
                return (
                  <div key={id} className="card" style={{ marginBottom: 10 }}>
                    <div className="row"><Icon name={c.icon} size={34} /><b style={{ fontSize: 20 }}>{c.title}</b><span className="chip tag-fact">事実</span></div>
                    <div style={{ fontSize: 17, fontWeight: 700, marginTop: 4 }}>{c.text}</div>
                    <div className="muted" style={{ fontSize: 14 }}>話した人：{c.source}</div>
                  </div>
                );
              })}
            </Panel>
            <div className="col" style={{ width: 520 }}>
              <Panel title="原因はどれ？" icon="hint">
                <div className="col">
                  {CAUSES.map((c) => <Btn key={c.id} onClick={() => pickCause(c.id)} testId={`cause-${c.id}`}>{c.label}</Btn>)}
                </div>
              </Panel>
              <Speech text={msg} />
            </div>
          </div>
        )}
        {step === 'team' && (
          <div className="col" style={{ alignItems: 'center', gap: 18 }}>
            <div className="row" style={{ gap: 14, alignItems: 'center' }}>
              <MonImg id={partner} form={s.monsters[partner]?.form} style={{ height: 150 }} />
              <div className="panel" style={{ fontSize: 22, fontWeight: 900, padding: '12px 18px' }}>{MONSTER_MAP[partner].name}の力で、どう解決する？<div className="muted" style={{ fontSize: 15 }}>得意：{MONSTER_MAP[partner].fieldSkill}</div></div>
            </div>
            <div className="grid" style={{ gridTemplateColumns: 'repeat(4, 1fr)', width: 1150 }}>
              {Object.entries(PROLOGUE_APPROACH).map(([id, ap]) => (
                <div key={id} className={`card click ${id === partner ? 'sel' : ''}`} onClick={() => pickApproach(id)} data-testid={`approach-${id}`} style={{ textAlign: 'center', opacity: id === partner ? 1 : 0.75 }}>
                  {hasOfficialArt(`scene.prologue.${id}`) && id === partner ? <Art slot={`scene.prologue.${id}`} size={120} style={{ margin: '0 auto', borderRadius: 12 }} /> : <MonImg id={id as MonsterId} silhouette={id !== partner} style={{ height: 90 }} />}
                  <div style={{ fontWeight: 900, fontSize: 18 }}>{ap.label}</div>
                  <div className="muted" style={{ fontSize: 14 }}>{id === partner ? '相棒にできること！' : `${MONSTER_MAP[id as MonsterId].fieldSkill}が得意な子の仕事`}</div>
                </div>
              ))}
            </div>
            <Speech text={msg} />
          </div>
        )}
        {step === 'load' && (
          <div className="row" style={{ gap: 40, alignItems: 'center' }}>
            <div style={{ position: 'relative', width: 760, height: 430, border: '6px solid #1d2b53', borderRadius: 28, background: 'linear-gradient(180deg,#e8eef8 0 60%,#c9d2e6 60%)' }}>
              <div style={{ position: 'absolute', left: 30, bottom: 40, display: 'grid', gridTemplateColumns: 'repeat(6, 44px)', gap: 4 }}>
                {Array.from({ length: 30 - loaded }).map((_, i) => <div key={i} style={{ width: 44, height: 36, background: '#e0a052', border: '3px solid #1d2b53', borderRadius: 4 }} />)}
              </div>
              <div style={{ position: 'absolute', right: 30, bottom: 40, width: 300, height: 190 }}>
                <svg viewBox="0 0 150 96" width="300" height="190"><path d="M6 14 h92 v58 h-92 z" fill="#eef3fb" stroke="#1d2b53" strokeWidth="4" /><path d="M98 28 h28 l16 22 v22 h-44 z" fill="#fff" stroke="#1d2b53" strokeWidth="4" /><circle cx="30" cy="76" r="13" fill="#2b3550" stroke="#1d2b53" strokeWidth="4" /><circle cx="118" cy="76" r="13" fill="#2b3550" stroke="#1d2b53" strokeWidth="4" /></svg>
                <div style={{ position: 'absolute', left: 16, top: 26, width: 176, height: 108, display: 'flex', flexWrap: 'wrap', alignContent: 'flex-end', gap: 2 }}>
                  {Array.from({ length: loaded }).map((_, i) => <div key={i} style={{ width: 15, height: 15, background: '#e0a052', border: '2px solid #1d2b53' }} />)}
                </div>
              </div>
              {carrierImg ? <img src={carrierImg} alt="" style={{ position: 'absolute', left: '36%', bottom: 24, height: 190 }} /> : <MonImg id="logi" style={{ position: 'absolute', left: '40%', bottom: 30, height: 150, animation: 'floaty 0.8s infinite' }} />}
              {carrierImg && <MonImg id={partner} style={{ position: 'absolute', left: '52%', bottom: 30, height: 110, animation: 'floaty 1.2s infinite' }} />}
            </div>
            <div className="col" style={{ width: 340 }}>
              <div className="panel"><div style={{ fontWeight: 900, fontSize: 22 }}>積んだ箱</div><div className="big-num">{loaded} / 30</div></div>
              <Btn variant="gold" size="big" onClick={() => { setLoaded((l) => Math.min(30, l + 10)); sfx('get'); if (loaded + 10 >= 30) { setTimeout(() => { setStep('route'); setMsg('どちらの道で届けよう？ 地図を見て考えよう。'); }, 600); } }} testId="btn-load">{carrierName}、運んで！（10箱）</Btn>
              <Speech text={msg} />
            </div>
          </div>
        )}
        {step === 'route' && (
          <div className="row" style={{ gap: 30, alignItems: 'flex-start' }}>
            <svg viewBox="0 0 700 420" width="700" height="420" style={{ background: '#8fcf5c', border: '6px solid #1d2b53', borderRadius: 26 }}>
              <path d="M80 340 Q200 340 260 220 Q320 100 600 90" stroke="#ead7a8" strokeWidth="36" fill="none" strokeLinecap="round" />
              <path d="M80 340 Q350 380 600 300 Q650 200 600 90" stroke="#ead7a8" strokeWidth="36" fill="none" strokeLinecap="round" />
              <g transform="translate(270 200)"><rect x="-40" y="-26" width="80" height="52" rx="8" fill="#fff" stroke="#1d2b53" strokeWidth="4" /><path d="M-40 -26 L40 26 M40 -26 L-40 26" stroke="#ff8a2a" strokeWidth="6" /></g>
              <text x="270" y="250" textAnchor="middle" fontWeight="900" fontSize="20" fill="#1d2b53">工事中（通行止め）</text>
              <circle cx="80" cy="340" r="26" fill="#2f7fe0" stroke="#1d2b53" strokeWidth="5" />
              <text x="80" y="390" textAnchor="middle" fontWeight="900" fontSize="20" fill="#1d2b53">配送センター</text>
              <circle cx="600" cy="90" r="26" fill="#ffd23f" stroke="#1d2b53" strokeWidth="5" />
              <text x="600" y="50" textAnchor="middle" fontWeight="900" fontSize="20" fill="#1d2b53">ミラマート</text>
              <text x="190" y="150" fontWeight="900" fontSize="22" fill="#1d2b53">A：近道</text>
              <text x="420" y="400" fontWeight="900" fontSize="22" fill="#1d2b53">B：大通り</text>
              {route && <circle r="14" fill="#fff" stroke="#1d2b53" strokeWidth="4"><animateMotion dur="2s" fill="freeze" path={route === 'a' ? 'M80 340 Q200 340 260 220' : 'M80 340 Q350 380 600 300 Q650 200 600 90'} /></circle>}
            </svg>
            <div className="col" style={{ width: 420 }}>
              <Btn onClick={() => { setRoute('a'); sfx('ng'); setMsg('A は工事中で通れない！ 近道でも、通れない道では届かないね。ほかの道は？'); }} testId="route-a">A：近道で行く</Btn>
              <Btn variant="gold" onClick={() => { setRoute('b'); sfx('ok'); setMsg('大通りなら安全に届けられる！'); setTimeout(() => setStep('done'), 2100); }} testId="route-b">B：大通りで行く</Btn>
              <Speech text={msg} />
            </div>
          </div>
        )}
        {step === 'done' && (
          <div className="col" style={{ alignItems: 'center' }}>
            <div className="result-banner" style={{ position: 'relative', left: 'auto', top: 'auto', transform: 'none' }}><span className="ribbon">野菜がお店に届いた！</span></div>
            <div className="row" style={{ gap: 20, marginTop: 20 }}>
              {['tomato', 'cabbage', 'carrot'].map((v, i) => (
                <div key={v} className="card pop" style={{ width: 180, animationDelay: `${i * 0.2}s`, textAlign: 'center' }}>
                  <svg viewBox="0 0 70 56" width="140" height="110"><rect x="4" y="22" width="62" height="30" rx="4" fill="#c98d55" stroke="#1d2b53" strokeWidth="3.5" />{[0, 1, 2, 3].map((k) => <circle key={k} cx={14 + k * 14} cy="18" r="8" fill={v === 'tomato' ? '#ef4b3a' : v === 'cabbage' ? '#7ccf5a' : '#ff8a2a'} stroke="#1d2b53" strokeWidth="3" />)}</svg>
                  <b>{v === 'tomato' ? 'トマト' : v === 'cabbage' ? 'キャベツ' : 'にんじん'}</b>
                </div>
              ))}
            </div>
            <Btn variant="gold" size="big" onClick={onSuccess} testId="btn-delivery-done" className="pop">ミラマートへ！</Btn>
          </div>
        )}
      </div>
    </div>
  );
}

function Speech({ text }: { text: string }) {
  return (
    <div className="panel" style={{ display: 'flex', gap: 12, alignItems: 'center', padding: 14 }}>
      <img src="assets/chars/dr_mira.webp" alt="" style={{ height: 90 }} />
      <div style={{ fontSize: 18, fontWeight: 800 }}>{text}</div>
    </div>
  );
}
