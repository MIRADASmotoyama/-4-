// v6 final: 発展ミッション（第4〜8地域・クリア後・任意）。解決パズルの上に表示し、ためした結果から自動で達成になる。
import { useGame } from '../components/common';
import { saveNow, toast } from '../../core/engine';
import { store } from '../../core/store';
import { sfx } from '../../core/audio';
import { ADV6, ADV6_REWARD, advClaimed, advStatus, claimAdv6 } from '../../core/v6/advanced6';
import type { RegionProg } from '../../core/v6/state';

export function Advanced6({ stage, prog }: { stage: string; prog: RegionProg }) {
  const g = useGame();
  const st = advStatus(prog);
  return (
    <div className="adv6" data-testid="adv6">
      <b>発展ミッション（任意）</b><small>クリアしたあとも、パズルで別の解き方をためせる。作戦の鍵は変わらない。</small>
      <ul>
        {ADV6.map((m) => {
          const done = st[m.id];
          const got = advClaimed(g.save, stage, m.id);
          return (
            <li key={m.id} className={done ? 'done' : ''} data-testid={`adv6-${m.id}`} data-done={done ? 1 : 0}>
              <span className="adv6-mark">{done ? '✓' : '・'}</span>
              <span><b>{m.label}</b><small>{m.hint}</small></span>
              {done && !got && <button type="button" className="btn gold" onClick={() => { sfx('fanfare'); store.setSave((s) => { claimAdv6(s, stage, m.id); }); saveNow(); toast(`発展ミッション達成！ ${ADV6_REWARD}ミラ`); }} data-testid={`adv6-claim-${m.id}`}>{ADV6_REWARD}ミラを受けとる</button>}
              {got && <em className="adv6-got">受けとった</em>}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
