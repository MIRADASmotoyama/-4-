// v6 第6ステージ ライフアイランド（医療へのアクセス）。数値：1日の予約 10件、そのうち医師が「対面が必要」とした 4件。
// 4件すべて＋合計 8件以上が届けば成功、予算 7チップ。子どもは診断しない（カードは医療者が分類ずみ）。
import type { Stage6 } from './types';

export const STAGE06: Stage6 = {
  id: 'stage06', key: 's6', name: 'ライフアイランド', title: '島の診療所がいっぱい',
  sky: 'linear-gradient(180deg,#ffe0ef 0%,#bfe8ff 50%,#4cc3f0 51%,#2a8fd0 100%)', ground: '#bfe3a0',
  intro: [
    '海にうかぶライフアイランド。島の診療所はいつも混んでいて、本土の病院へ行く船は1日1便だけ。',
    '看護師さん「先生に診てもらえない人が出てしまう日があるんです」',
    'ミラ博士「診察の方法を決めるのはお医者さんじゃ。わたしたちは、決められた方法で必要な人に届くように、しくみを考えよう」',
  ],
  spots: [
    { id: 'clinic', label: '島の診療所', x: 30, y: 46, who: '看護師のマキさん', line: '1日に10件の予約があるけど、先生は1人。お医者さんが「オンラインでも大丈夫」と決めた人もいるけど、通信が切れやすいの。', cards: ['f_appt', 'f_net', 'c_comm'] },
    { id: 'port', label: '船着き場', x: 70, y: 70, who: '船長のカジさん', line: '本土の病院へ行く船は1日1便。お医者さんが「対面が必要」とした人を、決まった時間に送り届けたいんだ。', cards: ['f_ferry', 'c_move'] },
    { id: 'pharmacy', label: '薬と物資の倉庫', x: 76, y: 28, who: '薬剤師のヨシさん', line: '冷やして保存する薬もある。停電したら困るし、物資が足りない日もある。', cards: ['f_cold', 'c_supply'] },
    { id: 'homes', label: '島の家々', x: 14, y: 72, who: '島の通信係のトクさん', line: '家々を回っていると、足が悪くて港まで行くのが大変だっていうお年寄りが多いんだ。オンラインの診察も、使い方がわからないって。', cards: ['f_elder', 'i_untreated'] },
    { id: 'school', label: '島の学校', x: 50, y: 20, who: '保健室のアヤ先生', line: '「体調が悪くても、自分で決めて家で休めばいい」って言う人もいるけど……専門の人に相談することが大切だよ。', cards: ['c_selfcare', 'i_worse'] },
  ],
  board: {
    stageId: 'stage06',
    nodes: [
      { id: 'f_appt', stageId: 'stage06', column: 'fact', body: '1日10件の予約に、先生は1人', sourceId: 'clinic' },
      { id: 'f_net', stageId: 'stage06', column: 'fact', body: 'オンライン診療の通信が切れやすい', sourceId: 'clinic' },
      { id: 'f_ferry', stageId: 'stage06', column: 'fact', body: '本土へ行く船は1日1便', sourceId: 'port' },
      { id: 'f_elder', stageId: 'stage06', column: 'fact', body: '港まで行くのが大変な人がいる', sourceId: 'homes' },
      { id: 'f_cold', stageId: 'stage06', column: 'fact', body: '冷やして保存する薬がある／停電すると困る', sourceId: 'pharmacy' },
      { id: 'c_comm', stageId: 'stage06', column: 'cause', body: '医師がオンライン可とした診察でも、通信や予約のしくみが弱い', sourceId: 'clinic' },
      { id: 'c_move', stageId: 'stage06', column: 'cause', body: '対面が必要な人の移動手段が足りない', sourceId: 'port' },
      { id: 'c_supply', stageId: 'stage06', column: 'cause', body: '薬や物資を保存・運営するしくみが弱い', sourceId: 'pharmacy' },
      { id: 'c_selfcare', stageId: 'stage06', column: 'cause', body: '自分で判断して休めばよい（うわさ）', sourceId: 'school' },
      { id: 'i_untreated', stageId: 'stage06', column: 'impact', body: '診てもらいたい日に診てもらえない人が出る', sourceId: 'homes' },
      { id: 'i_worse', stageId: 'stage06', column: 'impact', body: '相談がおくれて、体調が悪くなることがある', sourceId: 'school' },
    ],
    truth: [
      { from: 'f_net', to: 'c_comm', evidence: ['f_net'] },
      { from: 'f_appt', to: 'c_comm', evidence: ['f_net'] },
      { from: 'f_ferry', to: 'c_move', evidence: ['f_ferry'] },
      { from: 'f_elder', to: 'c_move', evidence: ['f_elder'] },
      { from: 'f_cold', to: 'c_supply', evidence: ['f_cold'] },
      { from: 'c_comm', to: 'i_untreated', evidence: ['f_appt'] },
      { from: 'c_move', to: 'i_untreated', evidence: ['f_ferry'] },
      { from: 'c_move', to: 'i_worse', evidence: ['f_elder'] },
      { from: 'c_supply', to: 'i_worse', evidence: ['f_cold'] },
      { from: 'c_supply', to: 'i_untreated', evidence: ['f_cold'] },
    ],
    contra: [
      { from: 'f_elder', to: 'c_selfcare', evidence: ['i_worse'], note: '専門の人に相談することが大切' },
      { from: 'f_appt', to: 'c_selfcare', evidence: ['i_worse'], note: '診察の方法はお医者さんが決める' },
    ],
    mainCauses: ['c_comm', 'c_move', 'c_supply'],
  },
  slotCause: { remote: 'c_comm', onsite: 'c_move', support: 'c_supply' },
  units: { main: '予約は「件」で数える。1日に 10件。そのうち 4件 はお医者さんが「対面が必要」とした予約。', goal: '対面の 4件すべて＋合わせて 8件以上 に届ける', transfer: '別の日：通信が弱く、オンラインの枠が 1件 少ない' },
  metrics: [['remote', 'オンラインで届いた', '件'], ['onsite', '対面で届いた（必要4件）', '件'], ['supported', '合わせて届いた', '件']],
  recruits: [
    { monster: 'link', where: '島の診療所', line: '通信をつなげば、離れていても先生と話せるよ。どの方法にするかは先生が決めるんだ！', q: 'リンクモンの「通信」の力は、どの原因に役立つ？', options: ['医師がオンライン可とした診察の通信', 'どの病気か決めること'], answer: 0, why: '診察の方法は医師が決め、通信はそれを支える' },
    { monster: 'friz', where: '薬と物資の倉庫', line: '決められた温度で薬を保存するよ！', q: 'フリズモンの「冷やす・保存」の力は、何に役立つ？', options: ['薬や物資を決められた温度で保存する', '診察の順番を決める'], answer: 0, why: '保存の温度を守ると、薬を安全に届けられる' },
    { monster: 'ener', where: '薬と物資の倉庫', line: '停電しないように、施設に電気を届けるよ！', q: 'エネルモンの「電気」の力は、何に役立つ？', options: ['診療所や倉庫の電気', '船を速くする'], answer: 0, why: '電気が止まらなければ、診療所も薬の保存も続けられる' },
    { monster: 'tech', where: '島の診療所', line: '予約のシステムを整えれば、待ち時間がへるかも！', q: 'テックモンの「データ」の力は、何に役立つ？', options: ['予約のしくみを整える', '病気を決める'], answer: 0, why: '予約が整理されると、決められた方法で届けやすい' },
    { monster: 'cure', where: '船着き場', line: 'ボクは医療の専門家を支えるのが仕事。決めるのはお医者さんだよ！', q: 'キュアモンの「医療の支援」の力は、何に役立つ？', options: ['医療機関との調整を手伝う', '自分で診断する'], answer: 0, why: '専門家の判断を支える役割' },
    { monster: 'logi', where: '船着き場', line: '先生が対面と決めた人を、安全に運ぶよ！', q: 'ロジモンの「移動支援」の力は、何に役立つ？', options: ['対面が必要な人の移動', '通信をつなぐ'], answer: 0, why: '移動手段があれば、対面の診察に間に合う' },
  ],
  supportNode: { remote: 'comm', onsite: 'move', support: 'supply' },
  before: '予約があっても診てもらえない人がいて、船着き場には長い列ができていた。',
  after: '先生が決めた方法ごとに、オンライン・送迎・物資がそろった。必要な人が、必要な方法で診てもらえるようになった。',
  story: {
    monster: 'cure',
    lines: [
      'ボク、キュアモン。医療の専門家を支えて、必要な支援を届けたいんだ。',
      '日本でも、離れた所に住む人のためにオンライン診療が使われているよ。でも、オンラインでよいかどうかは、お医者さんが判断するんだって（厚生労働省）。',
      '通信、移動、薬の保存。どれもお医者さんや看護師さんの仕事を支えるしくみなんだ。島の医療にはまだ課題もあるよ。',
    ],
    sources: [{ org: '厚生労働省', title: 'オンライン診療について', url: 'https://www.mhlw.go.jp/stf/index_0024_00004.html', checked: '設計資料（2026-12-11）に記載・本作業では未再確認' }],
  },
  domains: ['purify', 'storage', 'cold', 'electric'],
};
