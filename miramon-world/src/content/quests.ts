import { monstersOf } from '../core/v5/legacy';
import { S1_GOAL } from '../core/v5/s1';
import type { SaveData } from '../core/types';
import { atLeast } from '../core/v4';
import { TECHS } from './techs';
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
    // monsters the player's own board plan needs (falls back to the classic four)
    // v5: monsters used in the player's own quest plan; else the old board plan; else the two the food flow needs most
    const v5plan = s.v5?.quests?.stage01?.plan ?? [];
    const plan = v5plan.length ? monstersOf('stage01', v5plan) : s.boards.stage01?.solutions.flatMap((p) => p.monsters) ?? [];
    const need = [...new Set(plan.length ? plan : ['aqua', 'friz'])];
    const team = need.filter((x) => s.monsters[x as keyof typeof s.monsters] && !s.monsters[x as keyof typeof s.monsters]?.borrowed).length;
    return {
      chapter: '第1ステージ', title: '食料危機に立ち向かえ', steps: [
        { label: `住民の話を聞く ${t}/${STAGE01_TESTIMONY.length}（${STAGE01_BOARD_REQ.testimony}人以上）`, done: t >= STAGE01_BOARD_REQ.testimony },
        { label: `現地を調査する ${e}/${STAGE01_EVIDENCE.length}（${STAGE01_BOARD_REQ.evidence}か所以上）`, done: e >= STAGE01_BOARD_REQ.evidence },
        { label: '本部の探究ミッションで原因をつきとめる', done: !!f['s1.board'] },
        { label: `プランのミラモンを仲間にする ${team}/${need.length}`, done: plan.length ? team >= need.length : team >= 2 },
        { label: `作戦を検証して「作戦の鍵」を手に入れる（${S1_GOAL}人分以上）`, done: atLeast(s, 'stage01', 'planApproved') },
        { label: 'ボス「グラントル」に再挑戦して地域を復旧', done: !!f['stage01.cleared'] },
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
        { label: '本部の探究ミッションで水の実験をする', done: !!f['s2.board'] },
        { label: '作戦を検証して「作戦の鍵」を手に入れる', done: atLeast(s, 'stage02', 'planApproved') },
        { label: 'ボス「サンドレイン」に再挑戦して地域を復旧', done: !!f['stage02.cleared'] },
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
        { label: '本部の探究ミッションで電気を予測する', done: !!f['s3.board'] },
        { label: '作戦を検証して「作戦の鍵」を手に入れる', done: atLeast(s, 'stage03', 'planApproved') },
        { label: 'ボス「ボルトレイス」に再挑戦して地域を復旧', done: !!f['stage03.cleared'] },
      ],
    };
  }
  if (s.stages.stage03 === 'cleared') {
    const own = Object.values(s.monsters).filter((m) => m && !m.borrowed).length;
    return { chapter: '体験版クリア！', title: '自由に冒険を楽しもう', steps: [
      { label: `ミラモンを全員仲間にする ${own}/12`, done: own >= 12 },
      { label: `ミラリンクで技術を見つける ${s.techs.length}/${TECHS.length}`, done: s.techs.length >= TECHS.length },
      { label: 'ミラモンを第3形態まで育てる', done: Object.values(s.monsters).some((m) => m?.form === 3) },
      { label: 'メニューの「冒険修了証」を見る', done: !!f['trial.ending'] },
    ] };
  }
  if (s.stages.stage02 === 'open') return { chapter: '第2ステージ', title: 'ワールドゲートからアクアバレーへ', steps: [{ label: 'ワールドマップでアクアバレーを選ぶ', done: false }] };
  if (s.stages.stage03 === 'open') return { chapter: '第3ステージ', title: 'ワールドゲートからボルトマウンテンへ', steps: [{ label: 'ワールドマップでボルトマウンテンを選ぶ', done: false }] };
  return { chapter: 'フリー', title: '世界を冒険しよう', steps: [{ label: 'ミラモン図鑑を完成させる', done: false }, { label: '研究所でミラリンクを試す', done: s.techs.length > 0 }] };
}
