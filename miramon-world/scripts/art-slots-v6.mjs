// v6 (2026-12-11) art slots: stages 4–8, Gold City, ending, practice account. Imported by build-art-slots.mjs.
// Until a file arrives the screens keep their clearly-labelled placeholders (colour / emblem / text) — no made-up art.
const REGIONS = [
  ['stage04', 'トレードポート', 'a seaside trade port town with a beach, river mouth, fishing pier, recycling center and festival plaza'],
  ['stage05', 'テックシティ・クラフトシティ', 'a craft and technology town with a workshop, assembly line, inspection table and shipping yard'],
  ['stage06', 'ライフアイランド', 'a small island with a clinic, ferry pier, medicine warehouse, houses and a school, sea all around'],
  ['stage07', 'リカバリータウン', 'a riverside town after heavy rain: town hall, damaged road, houses by the river, a school gym used as a shelter, a park on high ground'],
  ['stage08', 'ミラセントラル', 'a central city where food, water and electricity connect: market, water purification plant, power plant, central tower, main street'],
];
const BOSSES = [
  ['dusttide', 'ダストタイド', 'stage04', 'a wave-shaped monster made of floating litter, more mischievous than scary'],
  ['stopgear', 'ストップギア', 'stage05', 'a monster of stuck gears and a red stop signal, clunky and grumpy'],
  ['mistcall', 'ミストコール', 'stage06', 'a fog monster that cuts radio waves, with blurry antennas'],
  ['stormguard', 'ストームガード', 'stage07', 'a storm-cloud guardian with rain and wind, not frightening for children'],
  ['centralcore', 'セントラル・コア', 'stage08', 'a big glowing core linked to food, water and power cables, final boss'],
];
const NPCS = {
  stage04: [['beach', '浜の清掃ボランティアのナミさん'], ['river', '川の見守り係のセキさん'], ['harbor', '漁師のハマさん'], ['center', '回収センターのリサさん'], ['plaza', '祭りの実行委員のコウさん']],
  stage05: [['orders', '受付のミカさん'], ['assembly', '職人のテツさん'], ['inspect', '検品係のユイさん'], ['packing', '出荷係のゴウさん'], ['shop', 'おもちゃ屋に機械を届ける整備係のハルさん']],
  stage06: [['clinic', '看護師のマキさん'], ['port', '船長のカジさん'], ['pharmacy', '薬剤師のヨシさん'], ['homes', '島の通信係のトクさん'], ['school', '保健室のアヤ先生']],
  stage07: [['office', '防災係のオカさん'], ['road', '工事の人のダイさん'], ['homes', '地域の支援係のフミさん'], ['shelter', '避難所係のサトさん'], ['park', '地図を作る中学生のリク']],
  stage08: [['market', '市場のナオさん'], ['water', '浄水場のミズキさん'], ['power', '発電所のライさん'], ['tower', 'タワーの記録係のセンさん'], ['street', '通りがかりのジンさん']],
};
const REF = ['design/v6-20261211/V6_DESIGN.md', 'docs/v6/MISSING_ASSETS.csv'];

export function addV6Slots(add, STYLE) {
  for (const [id, n, desc] of REGIONS) {
    add({ id: `v6.bg.${id}`, name: `v6 背景：${n}`, category: 'background', screens: [`${n}（到着・調査・回復）`], purpose: '地域の探索画面の背景（今は空と地面の色＋「背景イラスト準備中」）', file: `assets/v6/bg/${id}.webp`, size: '1280x720', aspect: '16:9', reference: REF, priority: 'A', fallback: 'none', prompt: `Wide background of ${desc}, daytime, room for UI at the bottom. No people in front. ${STYLE}` });
    add({ id: `v6.battlebg.${id}`, name: `v6 ボス戦の背景：${n}`, category: 'background', screens: ['ボス戦'], purpose: 'ボス戦の背景（今はグラデーション）', file: `assets/v6/battlebg/${id}.webp`, size: '1280x720', aspect: '16:9', reference: REF, priority: 'B', fallback: 'none', prompt: `Battle backdrop for ${desc}, dramatic sky but child-friendly, empty center stage. ${STYLE}` });
    for (const k of ['before', 'after']) add({ id: `v6.recovery.${id}.${k}`, name: `v6 回復${k === 'before' ? '前' : '後'}：${n}`, category: 'region', screens: ['回復（前と後）'], purpose: '地域の回復前・回復後（同じ構図の2枚）', file: `assets/v6/restore/${id}_${k}.webp`, size: '1280x720', aspect: '16:9', reference: REF, priority: 'B', fallback: 'none', prompt: `${desc}, ${k === 'before' ? 'troubled state before the problem is solved, a little gloomy' : 'same composition after the problem is solved, bright and lively'}. ${STYLE}` });
    for (const [spot, who] of NPCS[id]) add({ id: `v6.npc.${id}.${spot}`, name: `v6 住民：${who}`, category: 'character', screens: [`${n}（調査）`], purpose: '調査で話を聞く住民の顔（今は名前の文字だけ）', file: `assets/v6/npc/${id}_${spot}.webp`, size: '512x512', aspect: '1:1', reference: REF, priority: 'B', transparent: true, fallback: 'none', prompt: `Friendly bust portrait of ${who} (Japanese town resident; clothes show the job), transparent background. ${STYLE}` });
  }
  for (const [id, n, st, desc] of BOSSES) add({ id: `v6.boss.${id}`, name: `v6 ボス：${n}`, category: 'boss', screens: ['ボス戦', `${st} 到着`], purpose: 'ボスの立ち絵（今は名前入りの円形エンブレム「ボスのイラスト準備中」）', file: `assets/v6/bosses/${id}.webp`, size: '1024x1024', aspect: '1:1', reference: REF, priority: 'A', transparent: true, fallback: 'none', prompt: `${desc}. Full body, transparent background, readable silhouette. ${STYLE}` });
  add({ id: 'v6.gold.bg', name: 'v6 ゴールドシティの背景', category: 'background', screens: ['ゴールドシティ'], purpose: 'お金の分け方を学ぶ街の背景', file: 'assets/v6/bg/gold.webp', size: '1280x720', aspect: '16:9', reference: REF, priority: 'B', fallback: 'none', prompt: `A bright golden town with a bank, a market and a savings tower, calm and friendly. ${STYLE}` });
  add({ id: 'v6.ending.bg', name: 'v6 エンディングの背景', category: 'ending', screens: ['エンディング（第8のあと）'], purpose: '8地域がつながった世界', file: 'assets/v6/bg/ending.webp', size: '1280x720', aspect: '16:9', reference: REF, priority: 'B', fallback: 'none', prompt: `A panoramic world map view where eight regions are connected by roads, rivers and power lines, celebrating. ${STYLE}` });
}
