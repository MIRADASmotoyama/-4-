// v5.1 第1地域の導入：グラントルのツルの妨害（戦闘画面ではない短いイベント）。
// The child picks one blocked place, the partner unties it, Grantor retreats. Then Dr. Mira separates the boss's
// obstruction from the town's own problem (the market got only 48 even on days without vines) → investigation.
import { useState } from 'react';
import { Btn, MonImg, useGame } from '../components/common';
import { Art } from '../components/Art';
import { sfx } from '../../core/audio';
import { closeOverlay, saveNow } from '../../core/engine';
import { store } from '../../core/store';
import { firstTrialDone } from '../../core/region';
import { MONSTER_MAP } from '../../content/monsters';
import type { MonsterId } from '../../core/types';

const SPOTS = [
  { id: 'field', label: '畑の入口', x: 22, y: 58 },
  { id: 'store', label: '倉庫の戸', x: 50, y: 58 },
  { id: 'market', label: '市場の屋台', x: 78, y: 58 },
] as const;

export function VinesEvent() {
  const g = useGame();
  const partner = (g.save.partner ?? 'agri') as MonsterId;
  const pname = MONSTER_MAP[partner]?.name ?? '相棒';
  const [cut, setCut] = useState<string | null>(null);
  const [step, setStep] = useState(0);
  const pick = (id: string) => {
    if (cut) return;
    sfx('link');
    setCut(id);
    store.setSave((s) => { s.flags['v51.s1.vine'] = id; });
    window.setTimeout(() => setStep(1), 700);
  };
  const done = () => {
    sfx('click');
    firstTrialDone('stage01', [partner]);
    saveNow();
    closeOverlay();
  };
  return (
    <div className="v51-event" data-testid="vines51">
      <div className="v51-event-art">
        <Art slot="v5.boss.s1.vines" fit="cover" style={{ width: '100%', height: '100%' }} />
        {SPOTS.map((p) => (
          <button type="button" key={p.id} className={`v51-vine ${cut === p.id ? 'cut' : ''}`} style={{ left: `${p.x}%`, top: `${p.y}%` }} onClick={() => pick(p.id)} disabled={!!cut} data-testid={`vine-${p.id}`} aria-label={`${p.label}のツルをほどく`}>
            <span className="v51-vine-knot" />
            <b>{p.label}</b>
          </button>
        ))}
        {cut && <MonImg id={partner} className="v51-event-partner" />}
      </div>
      <div className="v51-event-text">
        {step === 0 && (
          <>
            <div className="v51-say"><b>グラントル</b>「畑・倉庫・市場に、ツルをはりめぐらせた。流れは止まる！」</div>
            <div className="v51-ask">{pname}といっしょに、どこか1か所のツルをほどいてみよう。どこから？（どこでもいい）</div>
          </>
        )}
        {step === 1 && (
          <>
            <div className="v51-say" data-testid="vines-cut"><b>{pname}</b>が「{SPOTS.find((s) => s.id === cut)?.label}」のツルをほどいた！ グラントルは「まだ2か所ある……」と、森の奥へしりぞいた。</div>
            <div className="v51-note" data-testid="vines-note">
              <b>ドクター・ミラ（通信）</b>　ツルはボスの妨害だ。でも、市場の記録を見ると、ツルが出る前から入荷は 48人分だった。
              食べ物が足りないのは、ツルのせいだけではなさそうだ。<b>町の仕組み</b>を、現地で調べよう。
            </div>
            <Btn variant="gold" icon="scope" onClick={done} testId="vines-go">現地調査をはじめる</Btn>
          </>
        )}
      </div>
    </div>
  );
}
