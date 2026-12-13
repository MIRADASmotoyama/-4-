// v6 第7ステージ リカバリータウン（防災・避難）。数値：避難が必要な家は 10世帯。10世帯すべてが安全な道で避難し、
// 10世帯すべてが避難所で支援を受けられれば成功。予算 8チップ。「災害はもう起きない」とは言わない。
import type { Stage6 } from './types';

export const STAGE07: Stage6 = {
  id: 'stage07', key: 's7', name: 'リカバリータウン', title: '大雨のあとの町',
  sky: 'linear-gradient(180deg,#9fb3c8 0%,#c9d8e4 55%,#8fa88a 56%,#6e8a68 100%)', ground: '#b9c9a8',
  intro: [
    '大雨のあとのリカバリータウン。川の水がふえ、道の一部がくずれている。',
    '町の人「また大雨が来たら、どうやって逃げればいいのか心配で……」',
    'ミラ博士「災害が起きないようにすることはできん。でも、起きたときに安全に避難できるしくみは、みんなで作れるんじゃ」',
  ],
  spots: [
    { id: 'office', label: '町役場', x: 50, y: 22, who: '防災係のオカさん', line: '川の近くに、避難が必要な家が10世帯あるの。でも、どの道が安全か、まだ全部は確かめられていない。', cards: ['f_homes', 'c_route'] },
    { id: 'road', label: 'くずれた道', x: 22, y: 62, who: '工事の人のダイさん', line: 'この道は土がくずれて通れない。危ない場所がどこにあるか、地図にまとめておけるといいんだが。', cards: ['f_road', 'i_danger'] },
    { id: 'homes', label: '川ぞいの家', x: 76, y: 70, who: '地域の支援係のフミさん', line: '川ぞいのおばあさんは、避難の連絡がスピーカーだけで、雨の音で聞こえなかったんだって。歩くのもゆっくりだから、手伝う人がほしいって。', cards: ['f_alert', 'f_slow', 'c_evac'] },
    { id: 'shelter', label: '避難所（体育館）', x: 80, y: 30, who: '避難所係のサトさん', line: '電気が止まると、明かりもスマホの充電もできない。水や毛布の数も足りるか心配。', cards: ['f_power', 'c_shelter'] },
    { id: 'park', label: '公園', x: 14, y: 26, who: '地図を作る中学生のリク', line: '「うちは高い所だから、避難なんていらない」って言う人もいるよ。本当かな？', cards: ['c_nothing', 'i_stuck'] },
  ],
  board: {
    stageId: 'stage07',
    nodes: [
      { id: 'f_homes', stageId: 'stage07', column: 'fact', body: '川の近くに避難が必要な家が10世帯ある', sourceId: 'office' },
      { id: 'f_road', stageId: 'stage07', column: 'fact', body: '道の一部がくずれて通れない', sourceId: 'road' },
      { id: 'f_alert', stageId: 'stage07', column: 'fact', body: '避難の連絡が雨の音で聞こえなかった', sourceId: 'homes' },
      { id: 'f_slow', stageId: 'stage07', column: 'fact', body: '歩くのに手伝いが必要な人がいる', sourceId: 'homes' },
      { id: 'f_power', stageId: 'stage07', column: 'fact', body: '避難所で停電すると明かりも充電もできない', sourceId: 'shelter' },
      { id: 'c_route', stageId: 'stage07', column: 'cause', body: '安全な道がわかっていない', sourceId: 'office' },
      { id: 'c_evac', stageId: 'stage07', column: 'cause', body: '避難の情報と手伝いが届いていない', sourceId: 'homes' },
      { id: 'c_shelter', stageId: 'stage07', column: 'cause', body: '避難所の電気や物資の備えが足りない', sourceId: 'shelter' },
      { id: 'c_nothing', stageId: 'stage07', column: 'cause', body: '高い所の家は何もしなくてよい（うわさ）', sourceId: 'park' },
      { id: 'i_danger', stageId: 'stage07', column: 'impact', body: '危ない道を通ってしまうおそれがある', sourceId: 'road' },
      { id: 'i_stuck', stageId: 'stage07', column: 'impact', body: '逃げおくれる人が出るおそれがある', sourceId: 'park' },
    ],
    truth: [
      { from: 'f_road', to: 'c_route', evidence: ['f_road'] },
      { from: 'f_homes', to: 'c_route', evidence: ['f_road'] },
      { from: 'f_alert', to: 'c_evac', evidence: ['f_alert'] },
      { from: 'f_slow', to: 'c_evac', evidence: ['f_slow'] },
      { from: 'f_power', to: 'c_shelter', evidence: ['f_power'] },
      { from: 'f_homes', to: 'c_shelter', evidence: ['f_power'] },
      { from: 'c_route', to: 'i_danger', evidence: ['f_road'] },
      { from: 'c_route', to: 'i_stuck', evidence: ['f_road'] },
      { from: 'c_evac', to: 'i_stuck', evidence: ['f_alert'] },
      { from: 'c_shelter', to: 'i_stuck', evidence: ['f_power'] },
    ],
    contra: [
      { from: 'f_homes', to: 'c_nothing', evidence: ['f_road'], note: '道がくずれると、高い所の家も孤立することがある' },
      { from: 'f_power', to: 'c_nothing', evidence: ['f_power'], note: '避難所の備えはみんなに関係する' },
    ],
    mainCauses: ['c_route', 'c_evac', 'c_shelter'],
  },
  slotCause: { route: 'c_route', evacuate: 'c_evac', shelter: 'c_shelter' },
  units: { main: '家は「世帯」で数える。避難が必要なのは 10世帯。', goal: '10世帯 すべてが安全な道で避難し、10世帯 すべてが避難所で支えられる', transfer: '別の日：もう1本の道がくずれ、安全な道が 2世帯分 少ない' },
  metrics: [['evacuated', '安全に避難できた', '世帯'], ['supported', '避難所で支えられた', '世帯']],
  recruits: [
    { monster: 'dro', where: 'くずれた道', line: '空から危ない場所を確かめて、まわり道を見つけるよ！', q: 'ドロモンの「空から確かめる」力は、どの原因に役立つ？', options: ['安全な道がわかっていない', '避難所の電気'], answer: 0, why: '危ない場所がわかれば、安全な道を選べる' },
    { monster: 'tech', where: '町役場', line: 'ハザードマップと今の情報を重ねて、安全な道を地図にするよ！', q: 'テックモンの「地図・データ」の力は、何に役立つ？', options: ['安全な道を地図で確かめる', '雨を止める'], answer: 0, why: '地図に重ねると、どの道を通ればよいか見える' },
    { monster: 'link', where: '川ぞいの家', line: 'スピーカーだけじゃなく、いろいろな方法で避難の情報を届けるよ！', q: 'リンクモンの「伝える」力は、何に役立つ？', options: ['避難の情報を届ける', '道を直す'], answer: 0, why: '情報が届けば、早めに避難を始められる' },
    { monster: 'logi', where: '川ぞいの家', line: '歩くのが大変な人の避難を手伝うよ！', q: 'ロジモンの「移動支援」の力は、何に役立つ？', options: ['手伝いが必要な人の避難', '電気を作る'], answer: 0, why: '手伝いがあれば、ゆっくりの人も間に合う' },
    { monster: 'ener', where: '避難所（体育館）', line: '非常用の電気で、明かりと充電を守るよ！', q: 'エネルモンの「電気」の力は、何に役立つ？', options: ['避難所の明かりと充電', '道を探す'], answer: 0, why: '電気があれば、避難所で安心してすごせる' },
    { monster: 'coin', where: '避難所（体育館）', line: '何をどれだけ備えるか、計画を立てて町の人と準備するよ！', q: 'コインモンの「計画」の力は、何に役立つ？', options: ['避難所の備蓄計画', '雨の量を減らす'], answer: 0, why: '計画があると、必要な物を必要な数だけ備えられる' },
  ],
  supportNode: { route: 'road', evacuate: 'info', shelter: 'shelter' },
  before: '大雨のたびに、どこへどう逃げればいいのか、町の人は不安だった。',
  after: '安全な道、届く情報、備えのある避難所がそろった。災害はまた起きるかもしれないけれど、町の人は前より落ち着いて避難できる。',
  story: {
    monster: 'dro',
    lines: [
      'ボク、ドロモン。空から町を見て、危ない場所を見つけるのが得意なんだ。',
      '日本では、国土地理院が「ハザードマップポータルサイト」で、自分の町のハザードマップの見方や使い方を紹介しているよ。',
      '災害を完全になくすことはできない。だから、ふだんから地図を見て、避難の道を家族と話しておくことが大切なんだって。',
    ],
    sources: [{ org: '国土地理院', title: 'ハザードマップの活用', url: 'https://disaportal.gsi.go.jp/hazardmap/pamphlet/pamphlet.html', checked: '設計資料（2026-12-11）に記載・本作業では未再確認' }],
  },
  domains: ['monitor', 'electric', 'storage', 'points'],
};
