// "できること" card: what a monster does when recruited, with levels, after evolution, and with partners (from the real rules).
import { useMemo } from 'react';
import { monsterProfile, STAGE_SHORT } from '../../core/rules/profile';
import { MONSTER_MAP } from '../../content/monsters';
import type { MonsterId, SaveData } from '../../core/types';
import { Icon } from './Icon';

export function AbilityProfile({ id, save }: { id: MonsterId; save: SaveData }) {
  const p = useMemo(() => monsterProfile(id), [id]);
  const open = (st: string) => save.stages[st as keyof SaveData['stages']] === 'open' || save.stages[st as keyof SaveData['stages']] === 'cleared';
  const own = save.monsters[id];
  const levels = [...new Set(p.jobs.map((j) => j.level))];
  return (
    <div className="card ability" data-testid="z-ability">
      <div className="ab-sec"><b><Icon name="star" size={18} />仲間にすると</b>
        <ul>{p.jobs.map((j, i) => <li key={i}>{open(j.stage) ? <><span className="ab-st">{STAGE_SHORT[j.stage]}・{j.place}</span>{j.effect}<span className="muted">（{j.issue}とき）</span></> : <span className="muted">？？？のステージで働ける</span>}</li>)}</ul>
      </div>
      <div className="ab-sec"><b><Icon name="up" size={18} />レベルが上がると</b><div>Lvが1上がるごとに {levels.join('・')}（Lv10まで）{own ? <span className="chip mini">いま Lv.{own.level}</span> : null}</div></div>
      <div className="ab-sec" data-testid="z-ability-evo"><b><Icon name="spark" size={18} />進化すると</b>
        {p.evo.length ? p.evo.map((e) => <div key={e.name}>第{e.form}形態で新しい専門能力「<b>{e.name}</b>」（{open(e.stage) ? `${STAGE_SHORT[e.stage]}・${e.place}` : '？？？'}）{own && own.form >= e.form ? <span className="chip mini ok">覚えた！</span> : null}<div className="muted">{e.work}</div></div>)
          : <div className="muted">数値が少し上がる。新しい専門能力は準備中。</div>}
      </div>
      <div className="ab-sec"><b><Icon name="link" size={18} />組み合わせると（ミラリンク）</b>
        <ul>{p.combos.map((c) => <li key={c.name}>{save.seen.includes(c.partner as MonsterId) ? MONSTER_MAP[c.partner as MonsterId].name : '？？？'} と「{save.techs.includes(c.id) ? c.name : '？？？'}」：{c.effect.replace(/（.*）/, '')}</li>)}</ul>
      </div>
    </div>
  );
}
