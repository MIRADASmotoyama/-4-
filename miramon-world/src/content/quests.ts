import type { SaveData } from '../core/types';
import { STAGE01_BOARD_REQ, STAGE01_EVIDENCE, STAGE01_TESTIMONY } from './clues';

export interface QuestView { chapter: string; title: string; steps: { label: string; done: boolean }[] }

export function currentQuest(s: SaveData): QuestView | null {
  const f = s.flags;
  const map = s.location.map;
  if (!f['p.starter']) {
    return { chapter: 'プロローグ', title: 'ミラ博士に会いに行こう', steps: [{ label: '研究所（広場の北）へ行く', done: false }] };
  }
  if (!f['p.cleared']) {
    const c = (id: string) => s.clues.includes(id);
    const all = c('p_shelf') && c('p_boxes') && c('p_lamp');
    return {
      chapter: 'プロローグ', title: '街の異変を調査しよう！', steps: [
        { label: 'ミラマートの店員に話を聞く', done: c('p_shelf') },
        { label: 'ミラファームの農家に話を聞く', done: c('p_boxes') },
        { label: '配送センターの係に話を聞く', done: c('p_lamp') },
        { label: '配送センターを調べて直す', done: false && all },
      ],
    };
  }
  if (map === 'greenland' || (s.stages.stage01 !== 'cleared' && !(map === 'aquavalley' || map === 'voltmountain'))) {
    if (s.stages.stage01 === 'cleared') return null;
    if (map !== 'greenland') return { chapter: '第1ステージ', title: 'ワールドゲートからグリーンランドへ', steps: [{ label: 'ワールドゲート（街の南）を使う', done: false }] };
    const t = STAGE01_TESTIMONY.filter((x) => s.clues.includes(x)).length;
    const e = STAGE01_EVIDENCE.filter((x) => s.clues.includes(x)).length;
    const team = ['aqua', 'seed', 'dro', 'friz'].filter((x) => s.monsters[x as keyof typeof s.monsters]).length;
    return {
      chapter: '第1ステージ', title: '食料危機に立ち向かえ', steps: [
        { label: `住民の話を聞く ${t}/${STAGE01_TESTIMONY.length}（${STAGE01_BOARD_REQ.testimony}人以上）`, done: t >= STAGE01_BOARD_REQ.testimony },
        { label: `現地を調査する ${e}/${STAGE01_EVIDENCE.length}（${STAGE01_BOARD_REQ.evidence}か所以上）`, done: e >= STAGE01_BOARD_REQ.evidence },
        { label: '本部で課題解決ボードを完成', done: !!f['s1.board'] },
        { label: `新しい仲間をさがす ${team}/4`, done: team >= 2 },
        { label: '配置計画で90人分以上を届ける', done: !!f['stage01.cleared'] },
      ],
    };
  }
  if (map === 'aquavalley' && s.stages.stage02 !== 'cleared') {
    const c = (id: string) => s.clues.includes(id);
    return {
      chapter: '第2ステージ', title: '安全な水を村へ', steps: [
        { label: '村長の話を聞く', done: c('w_village') },
        { label: '漁師の話を聞く', done: c('w_river') },
        { label: 'わき水を調べる', done: c('w_spring') },
        { label: '本部で水の計画を立てる', done: !!f['stage02.cleared'] },
      ],
    };
  }
  if (map === 'voltmountain' && s.stages.stage03 !== 'cleared') {
    const c = (id: string) => s.clues.includes(id);
    return {
      chapter: '第3ステージ', title: '夜も明かりがつく町へ', steps: [
        { label: '町長の話を聞く', done: c('v_night') },
        { label: '発電所の技師の話を聞く', done: c('v_plant') },
        { label: '町の子の話を聞く', done: c('v_waste') },
        { label: '本部で電気の計画を立てる', done: !!f['stage03.cleared'] },
      ],
    };
  }
  return { chapter: 'フリー', title: '世界を冒険しよう', steps: [{ label: 'ミラモン図鑑を完成させる', done: false }, { label: '研究所でミラリンクを試す', done: s.techs.length > 0 }] };
}
