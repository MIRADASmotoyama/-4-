// "ミラモンのはたらき": what each placed monster did, with numbers from the same rule functions
// (with the monster vs. the same plan without it — "もしミラモンがいなかったら").
import { useState } from 'react';
import { contributions, roleOf, type StagePlan } from '../../content/actions';
import { MONSTER_MAP } from '../../content/monsters';
import type { MonsterId } from '../../core/types';
import { Btn, MonImg } from './common';
import { Art, hasOfficialArt } from './Art';
import { roleCardSlot, sceneSlot } from '../../content/workScenes';
import type { ReactNode } from 'react';
import { Icon } from './Icon';

export function MonsterWorkPanel({ plan }: { plan: StagePlan }) {
  const rows = contributions(plan);
  const [ifNot, setIfNot] = useState<string | null>(null);
  return (
    <div className="mw-panel" data-testid="work-panel">
      <div className="mw-ttl"><Icon name="monster" size={22} />ミラモンのはたらき<span className="muted">（数字はゲームの計算どおり）</span></div>
      <div className="mw-list">
        {rows.map((r) => {
          const m = MONSTER_MAP[r.monsterId as MonsterId];
          const showIf = ifNot === r.key;
          return (
            <div key={r.key} className={`mw-row ${showIf ? 'ifnot' : ''}`} data-testid={`work-${r.key}`}>
              <WorkScene monsterId={r.monsterId} context={plan.stage} w={114} h={64} className={showIf ? 'gone' : ''}>
                <div className="mw-mon">
                  {r.action && <Art slot={r.action.facilityId} size={54} iconScale={0.5} className="mw-fac" />}
                  {hasOfficialArt(`sprite.work.${r.monsterId}`) ? <Art slot={`sprite.work.${r.monsterId}`} size={72} className={`mw-img ${showIf ? 'gone' : 'working'}`} /> : <MonImg id={r.monsterId as MonsterId} className={`mw-img ${showIf ? 'gone' : 'working'}`} />}
                </div>
              </WorkScene>
              <div className="mw-txt">
                <div><b>{m?.name}</b><span className="chip mw-role">{roleOf(r.monsterId)?.role}</span>{r.action?.roleType === 'support' && <span className="chip">サポート</span>}</div>
                <div className="mw-work">{r.action?.work ?? '計画の中で力を出した'}</div>
                <div className="mw-num">
                  {showIf ? (
                    <span className="bad">いなかったら：{r.metric.label} {r.metric.without}{r.metric.unit}／{r.outcome.label} {r.outcome.without}{r.outcome.unit}{r.successWithout ? '（それでも目標達成）' : '（目標にとどかない）'}</span>
                  ) : (
                    <span>{r.metric.label} <s>{r.metric.without}{r.metric.unit}</s> → <b className="good">{r.metric.with}{r.metric.unit}</b>　{r.outcome.label} {r.outcome.without} → <b>{r.outcome.with}</b>{r.outcome.unit}</span>
                  )}
                </div>
              </div>
              <button type="button" className={`pb-tool ${showIf ? 'gold' : ''}`} onClick={() => setIfNot(showIf ? null : r.key)} data-testid={`ifnot-${r.key}`}>{showIf ? 'もどす' : 'いなかったら？'}</button>
            </div>
          );
        })}
        {rows.length === 0 && <div className="muted">まだミラモンを配置していないよ。</div>}
      </div>
    </div>
  );
}

/** The monster's work-scene illustration when ChatGPT's image is in place; otherwise (optionally) its role card;
 *  otherwise the given fallback (current composition). */
export function WorkScene({ monsterId, context, w, h, className, role = false, children }: { monsterId: string; context: string; w: number; h: number; className?: string; role?: boolean; children: ReactNode }) {
  const slot = sceneSlot(monsterId, context);
  const box = { width: w, height: h, borderRadius: 10, border: '2px solid #1d2b53' };
  if (hasOfficialArt(slot)) return <Art slot={slot} fit="cover" className={['ws-art', className].filter(Boolean).join(' ')} style={box} />;
  if (role && hasOfficialArt(roleCardSlot(monsterId))) return <span data-scene={slot} data-scene-state="rolecard"><Art slot={roleCardSlot(monsterId)} fit="cover" className={['ws-art', className].filter(Boolean).join(' ')} style={box} /></span>;
  return <span className="ws-wrap" data-scene={slot} data-scene-state="fallback">{children}</span>;
}

/** Small button + modal for result panels that have no room (stages 2/3). */
export function MonsterWorkButton({ plan }: { plan: StagePlan }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Btn size="small" icon="monster" onClick={() => setOpen(true)} testId="btn-work">ミラモンのはたらきを見る</Btn>
      {open && (
        <div className="overlay-dim" onClick={() => setOpen(false)} data-testid="work-modal">
          <div className="panel pop" style={{ width: 860, maxHeight: '90%', overflowY: 'auto', padding: 14 }} onClick={(e) => e.stopPropagation()}>
            <MonsterWorkPanel plan={plan} />
            <div style={{ textAlign: 'right', marginTop: 8 }}><Btn variant="gold" onClick={() => setOpen(false)} testId="btn-work-close">とじる</Btn></div>
          </div>
        </div>
      )}
    </>
  );
}
