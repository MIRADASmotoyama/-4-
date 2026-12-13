// v6 (2026-12-11): bosses of stages 4–8 (provisional names from the design pack). Each region has a different gimmick at
// the first encounter (the party cannot answer it yet → retreat with what was learned; no forced HP defeat) and a final
// battle with three objective roles. The boss's guard only breaks when all three are done; then a short finish.
// Boss images are not made yet (05_ASSETS): the screen shows a clearly labelled temporary emblem.
import type { BossDef, Objective } from '../rules/battle';

export const V6_BOSSES: BossDef[] = [
  { id: 'dusttide', stage: 'stage04', name: 'ダストタイド', hp: 220, art: '', moves: [
    { id: 'wave', label: 'ごみの波', telegraph: '全体に攻撃！ 防御が有効。', type: 'all', damage: 18 },
    { id: 'splash', label: 'しぶき', telegraph: '1体に攻撃！', type: 'single', damage: 24 },
    { id: 'pile', label: 'ごみを集める', telegraph: '体力を回復しようとしている！ 妨害が有効。', type: 'heal', amount: 26 },
  ] },
  { id: 'stopgear', stage: 'stage05', name: 'ストップギア', hp: 220, art: '', moves: [
    { id: 'jam', label: 'つまり', telegraph: '1体に攻撃！', type: 'single', damage: 24 },
    { id: 'halt', label: '停止信号', telegraph: '力をためている！ 妨害が有効。', type: 'charge' },
    { id: 'press', label: 'プレス', telegraph: '全体に攻撃！ 防御が有効。', type: 'all', damage: 30, ifChargeInterrupted: 12 },
  ] },
  { id: 'mistcall', stage: 'stage06', name: 'ミストコール', hp: 220, art: '', moves: [
    { id: 'fog', label: '濃い霧', telegraph: '全体に攻撃！ 防御が有効。', type: 'all', damage: 18 },
    { id: 'static', label: '雑音', telegraph: '1体に攻撃！', type: 'single', damage: 22 },
    { id: 'drift', label: '霧をあつめる', telegraph: '体力を回復しようとしている！ 妨害が有効。', type: 'heal', amount: 26 },
  ] },
  { id: 'stormguard', stage: 'stage07', name: 'ストームガード', hp: 230, art: '', moves: [
    { id: 'gust', label: '突風', telegraph: '1体に攻撃！', type: 'single', damage: 24 },
    { id: 'gather', label: '雨雲をためる', telegraph: '力をためている！ 妨害が有効。', type: 'charge' },
    { id: 'storm', label: '大あらし', telegraph: '全体に攻撃！ 防御が有効。', type: 'all', damage: 30, ifChargeInterrupted: 12 },
  ] },
  { id: 'centralcore', stage: 'stage08', name: 'セントラル・コア', hp: 260, art: '', moves: [
    { id: 'drain', label: 'エネルギー吸収', telegraph: '体力を回復しようとしている！ 妨害が有効。', type: 'heal', amount: 28 },
    { id: 'beam', label: 'コアビーム', telegraph: '1体に攻撃！', type: 'single', damage: 24 },
    { id: 'pulse', label: 'パルス', telegraph: '全体に攻撃！ 防御が有効。', type: 'all', damage: 20 },
  ] },
];

/** What has to be stopped, and which abilities do it (shown before and during the battle). */
export const V6_OBJECTIVES: Record<string, Objective> = {
  stage04: { kind: 'flow', title: '海へのごみの流れを止めろ', text: 'ダストタイドは、海に流れこむごみから力を得ている。3つの役割をはたすと守りがとける。', winText: '港にごみが流れこまなくなった！ ダストタイドは静かな波にもどった', nodes: [
    { id: 'inflow', label: '流入を止める', need: '回収の仕組み・分析', roles: ['coin', 'tech'], work: 0, goal: 2 },
    { id: 'route', label: '海の回収路を開く', need: '運ぶ・調べる', roles: ['logi', 'dro'], work: 0, goal: 2 },
    { id: 'sort', label: '分別工場を動かす', need: '機械・記録', roles: ['gear', 'tech'], work: 0, goal: 1 },
  ] },
  stage05: { kind: 'flow', title: '止まった工場ラインを動かせ', text: 'ストップギアは停止警告でラインを止める。点検で原因をさがし、修理や工程の切り替えをして、検品を終わらせよう。', winText: '検品まで終わった箱が出荷された！ ストップギアは静かに止まった', nodes: [
    { id: 'check', label: '原因を点検する', need: '画像点検・センサー', roles: ['dro', 'tech'], work: 0, goal: 1 },
    { id: 'fix', label: '修理・工程の切り替え', need: '修理・自動化・連絡', roles: ['gear', 'link'], work: 0, goal: 2 },
    { id: 'inspect', label: '検品を終える', need: '点検・荷物の流れ', roles: ['dro', 'logi', 'tech'], work: 0, goal: 2 },
  ] },
  stage06: { kind: 'flow', title: '島の医療をつなぎ直せ', text: 'ミストコールの霧で通信と船が止まった。通信を守り、医療者が決めた移動を支え、物資と電気を届けよう。', winText: '霧が晴れて、島と病院がつながった！ ミストコールは海の向こうへ消えた', nodes: [
    { id: 'comm', label: '通信を守る', need: '通信・予約の仕組み', roles: ['link', 'tech'], work: 0, goal: 2 },
    { id: 'move', label: '移動支援', need: '運ぶ・医療機関との調整', roles: ['logi', 'cure'], work: 0, goal: 1 },
    { id: 'supply', label: '物資と電気', need: '冷やして保存・電気', roles: ['friz', 'ener'], work: 0, goal: 2 },
  ] },
  stage07: { kind: 'flow', title: '町の人を安全に守りきれ', text: 'ストームガードの嵐で道と情報が止まる。安全な道を確かめ、避難の情報を届け、避難所を整えよう。', winText: '10世帯がみんな安全な場所にいる！ 嵐が去り、ストームガードは空へ帰った', nodes: [
    { id: 'road', label: '安全な道', need: '上空からの確認・地図', roles: ['dro', 'tech'], work: 0, goal: 2 },
    { id: 'info', label: '避難情報', need: '通信・移動支援', roles: ['link', 'logi'], work: 0, goal: 1 },
    { id: 'shelter', label: '避難所の備え', need: '非常用電力・備蓄計画', roles: ['ener', 'coin', 'cure'], work: 0, goal: 2 },
  ] },
  stage08: { kind: 'flow', title: '街の3つのしくみをつなげ', text: 'セントラル・コアは食料・水・電気のしくみを順番に止めていく。3つともつなぎ直すと、コアの守りがとける。', winText: '食料・水・電気が街じゅうに届いた！ コアはおだやかな光にもどった', nodes: [
    { id: 'food', label: '食料', need: '育てる・冷やす', roles: ['agri', 'friz', 'seed'], work: 0, goal: 2 },
    { id: 'water', label: '水', need: '浄水・修理', roles: ['aqua', 'gear', 'cure'], work: 0, goal: 2 },
    { id: 'power', label: '電気', need: '発電・電力の共有', roles: ['ener', 'link'], work: 0, goal: 2 },
  ] },
};

/** The first encounter: a regional gimmick the party cannot answer yet (never a forced HP defeat). */
export const V6_GIMMICK: Record<string, { name: string; text: string; learned: string[] }> = {
  stage04: { name: 'ごみの波', text: '回収しても回収しても、次の波でごみがもどってくる！', learned: ['ごみは「どこから来るか」を止めないと終わらない', '海の回収と、分別して資源にもどす仕組みが必要'] },
  stage05: { name: '停止信号', text: 'ストップギアの停止信号で、ライン全体が止まってしまった！ 原因がわからない。', learned: ['止まった原因を点検しないと、同じ所でまた止まる', '検品を飛ばすと、こわれた箱が届いてしまう'] },
  stage06: { name: '濃い霧', text: '霧で通信が切れ、船も出せない。だれに何を届ければいいかもわからない！', learned: ['診察の方法は医師が決める（わたしたちは診断しない）', '通信・移動・物資の3つがそろわないと島の医療は続かない'] },
  stage07: { name: '大あらし', text: '道が次々に通れなくなる！ どこが安全か、だれが避難できていないかがわからない。', learned: ['危険な場所を地図で重ねて、安全な道を先に確かめる', '情報を届ける・避難所を整えることも同じくらい大切'] },
  stage08: { name: 'コアの連鎖停止', text: '食料・水・電気のしくみが、1つ止まると次も止まっていく！', learned: ['3つのしくみはつながっている（電気は全部で使う）', '1つだけ直しても、ほかが止まると街は動かない'] },
};

/** Specialty moves that hit the weak point (when known). */
export const V6_WEAK: Record<string, string[]> = { stage04: ['coin', 'logi', 'gear'], stage05: ['gear', 'dro', 'link'], stage06: ['link', 'friz', 'logi'], stage07: ['dro', 'link', 'ener'], stage08: ['agri', 'aqua', 'ener'] };

/** Team examples shown before the battle (pack 02_STAGES). Residents are support, not party members. */
export const V6_TEAMS: Record<string, string[][]> = {
  stage04: [['coin', 'logi', 'tech'], ['coin', 'dro', 'gear']],
  stage05: [['gear', 'dro', 'logi'], ['gear', 'dro', 'link']],
  stage06: [['link', 'logi', 'friz'], ['link', 'cure', 'ener']],
  stage07: [['dro', 'link', 'ener'], ['dro', 'link', 'coin']],
  stage08: [['agri', 'gear', 'ener'], ['friz', 'aqua', 'link']],
};
