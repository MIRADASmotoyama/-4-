// v6 第8ステージ ミラセントラル（食料・水・電力のつながり）。数値：くらしの点（10点満点）。
// 食料・水・電力の3つすべてが 8点以上で成功、予算 8チップ。食料や水を増やすと電力を使う（つながりを体験）。
import type { Stage6 } from './types';

export const STAGE08: Stage6 = {
  id: 'stage08', key: 's8', name: 'ミラセントラル', title: 'つながりあう町のくらし',
  sky: 'linear-gradient(180deg,#bfe0ff 0%,#e8f4ff 55%,#c8d8e8 56%,#a8b8cc 100%)', ground: '#d4dde8',
  intro: [
    'ミラワールドの真ん中にある大きな町、ミラセントラル。これまでの地域から、食べ物も水も電気も集まってくる。',
    '町の人「最近、食べ物も水も電気も、少しずつ足りない日があるの」',
    'ミラ博士「どれか1つだけ直しても、ほかが足りなくなるかもしれん。3つのつながりをよく見るのじゃ。これまでの冒険で学んだことを全部使おう」',
  ],
  spots: [
    { id: 'market', label: '中央市場', x: 22, y: 40, who: '市場のナオさん', line: '冷蔵庫が足りなくて、売る前に悪くなる食べ物があるの。くらしの点で言うと、食べ物は10点中6点くらい。', cards: ['f_food', 'c_food'] },
    { id: 'water', label: '浄水場', x: 50, y: 66, who: '浄水場のミズキさん', line: '古い水道管から水がもれている。きれいにする設備も足りない。水も10点中6点くらいだよ。', cards: ['f_water', 'c_water'] },
    { id: 'power', label: '発電所', x: 78, y: 40, who: '発電所のライさん', line: '冷蔵庫や浄水の機械を増やすと、そのぶん電気を使う。電気は今7点。ほかを増やすと減っちゃうんだ。', cards: ['f_power', 'f_link', 'c_power'] },
    { id: 'tower', label: 'セントラルタワー', x: 50, y: 18, who: 'タワーの記録係のセンさん', line: 'これまで助けてきた地域から、いろいろな物が集まってくる。どこか1つ止まると、ほかにも影響が出るんだ。', cards: ['f_region', 'i_life'] },
    { id: 'street', label: '大通り', x: 14, y: 72, who: '通りがかりのジンさん', line: '「電気だけたくさん作れば、全部解決するよ」って聞いたけど、それだけでいいのかな？', cards: ['c_onlypower', 'i_short'] },
  ],
  board: {
    stageId: 'stage08',
    nodes: [
      { id: 'f_food', stageId: 'stage08', column: 'fact', body: '冷蔵庫が足りず、悪くなる食べ物がある（食料6点）', sourceId: 'market' },
      { id: 'f_water', stageId: 'stage08', column: 'fact', body: '古い水道管から水がもれている（水6点）', sourceId: 'water' },
      { id: 'f_power', stageId: 'stage08', column: 'fact', body: '電気は7点で、機械を増やすと減る', sourceId: 'power' },
      { id: 'f_link', stageId: 'stage08', column: 'fact', body: '冷蔵庫も浄水の機械も電気を使う', sourceId: 'power' },
      { id: 'f_region', stageId: 'stage08', column: 'fact', body: 'ほかの地域から物が集まってくる', sourceId: 'tower' },
      { id: 'c_food', stageId: 'stage08', column: 'cause', body: '食べ物を作る・保存するしくみが足りない', sourceId: 'market' },
      { id: 'c_water', stageId: 'stage08', column: 'cause', body: '水をきれいにして届けるしくみが弱い', sourceId: 'water' },
      { id: 'c_power', stageId: 'stage08', column: 'cause', body: '電気を作る・ためる・分けるしくみが足りない', sourceId: 'power' },
      { id: 'c_onlypower', stageId: 'stage08', column: 'cause', body: '電気だけ増やせば全部解決（うわさ）', sourceId: 'street' },
      { id: 'i_short', stageId: 'stage08', column: 'impact', body: '食べ物・水・電気のどれかが足りない日がある', sourceId: 'street' },
      { id: 'i_life', stageId: 'stage08', column: 'impact', body: '町のくらしが安定しない', sourceId: 'tower' },
    ],
    truth: [
      { from: 'f_food', to: 'c_food', evidence: ['f_food'] },
      { from: 'f_region', to: 'c_food', evidence: ['f_food'] },
      { from: 'f_water', to: 'c_water', evidence: ['f_water'] },
      { from: 'f_power', to: 'c_power', evidence: ['f_power'] },
      { from: 'f_link', to: 'c_power', evidence: ['f_link'] },
      { from: 'c_food', to: 'i_short', evidence: ['f_food'] },
      { from: 'c_water', to: 'i_short', evidence: ['f_water'] },
      { from: 'c_power', to: 'i_short', evidence: ['f_link'] },
      { from: 'c_power', to: 'i_life', evidence: ['f_link'] },
      { from: 'c_food', to: 'i_life', evidence: ['f_region'] },
    ],
    contra: [
      { from: 'f_food', to: 'c_onlypower', evidence: ['f_food'], note: '電気があっても、冷蔵庫が足りなければ食べ物は守れない' },
      { from: 'f_water', to: 'c_onlypower', evidence: ['f_water'], note: '水もれは修理しないと止まらない' },
    ],
    mainCauses: ['c_food', 'c_water', 'c_power'],
  },
  slotCause: { food: 'c_food', water: 'c_water', energy: 'c_power' },
  units: { main: 'くらしの点は 10点満点。今は 食料6点・水6点・電力7点。食料や水の機械を増やすと、電力の点が下がる。', goal: '食料・水・電力の 3つすべてを 8点以上 にする', transfer: '別の日：暑くて電気をたくさん使い、電力が 1点 少ない' },
  metrics: [['food', '食料', '点'], ['water', '水', '点'], ['power', '電力', '点']],
  recruits: [
    { monster: 'agri', where: '中央市場', line: '水や肥料を少なくして育てる農場を作るよ。電気もあまり使わない！', q: 'アグリモンの「育てる」力は、どの原因に役立つ？', options: ['食べ物を作るしくみ', '水道管の修理'], answer: 0, why: '省資源の農場は、電気をあまり使わずに食べ物を増やせる' },
    { monster: 'friz', where: '中央市場', line: '冷蔵庫を増やして、食べ物を長持ちさせるよ。でも電気は多めに使うよ！', q: 'フリズモンの「冷やす」力を使うと、何が起きる？', options: ['食料が増えるが、電力を使う', '何も起きない'], answer: 0, why: '冷蔵は効果が大きいが、電気とのつながりを考える必要がある' },
    { monster: 'aqua', where: '浄水場', line: '浄水設備で水をきれいにするよ！', q: 'アクアモンの「水」の力は、何に役立つ？', options: ['水をきれいにする', '電気をためる'], answer: 0, why: '浄水設備で、安全な水を増やせる' },
    { monster: 'gear', where: '浄水場', line: 'もれている水道管を修理するよ！', q: 'ギアモンの「修理」の力は、何に役立つ？', options: ['水もれを止める', '食べ物を育てる'], answer: 0, why: 'もれを直せば、むだになる水が減る' },
    { monster: 'ener', where: '発電所', line: '発電と蓄電を組み合わせて、電気を安定させるよ！', q: 'エネルモンの「電気」の力は、何に役立つ？', options: ['電気を作ってためる', '水をきれいにする'], answer: 0, why: '作る・ためるを組み合わせると、足りない時間を減らせる' },
    { monster: 'link', where: 'セントラルタワー', line: '地域どうしで電気を分け合えるように調整するよ！', q: 'リンクモンの「つなぐ」力は、何に役立つ？', options: ['電気を分け合う調整', '雨を降らせる'], answer: 0, why: '余っている所から足りない所へ分けられる' },
    { monster: 'seed', where: 'セントラルタワー', line: 'これまでの地域で学んだことを、みんなにつなげるよ！', q: 'シードモンは、この町で何を大切にしている？', options: ['3つのつながりを考えること', '1つだけ増やすこと'], answer: 0, why: '食料・水・電力はつながっている' },
  ],
  supportNode: { food: 'food', water: 'water', energy: 'power' },
  before: '食べ物・水・電気のどれかが、いつも少しずつ足りなかった。',
  after: '3つのつながりを考えた計画で、食料も水も電力も 8点以上 になった。どれか1つではなく、全体を見ることが大切だとわかった。',
  story: {
    monster: 'seed',
    lines: [
      'ボク、シードモン。小さな種が育つように、みんなの学びをつなげたいんだ。',
      '日本では、食料・水・エネルギーを安定して届けるための取り組みが、国や地域、たくさんの会社で進められているよ。たとえば農林水産省は、少ない水や肥料で育てるなどの農業の技術をカタログにまとめて紹介しているよ。効果は場所や使い方によってちがうんだって。',
      'でも、課題はまだ残っている。1つを増やすと別の所に影響が出ることもある。だから、つながりを考えて、少しずつよくしていくんだって。',
    ],
    sources: [{ org: '農林水産省', title: '農業技術カタログ（水稲）', url: 'https://www.maff.go.jp/j/kanbo/smart/smart_agri_technology/smartagri_catalog_suitou.html', checked: '設計資料（2026-12-11）に記載・本作業では未再確認' }],
  },
  domains: ['farm', 'water', 'electric', 'seedlab'],
};
