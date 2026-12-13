// Source of truth for every illustration slot the UI can show.
// Run: node scripts/build-art-slots.mjs  → writes src/data/art-slots.json
// Each slot: where the final ChatGPT-made image goes, what the UI shows until then (fallback), and the generation prompt.
import { readFileSync, writeFileSync, readdirSync, existsSync } from 'node:fs';
import { addV6Slots } from './art-slots-v6.mjs';
import { addV7Slots } from './art-slots-v7.mjs';

const STYLE = 'Anime cel-shading, clean dark navy (#1d2b53) outlines, bright saturated colors, cheerful kids adventure-game style matching MIRAMON WORLD (references/01_title_preferred, docs/design/2026-11-30). No text, no letters, no logos.';
const D = 'docs/design/2026-11-30';
const slots = [];
const add = (s) => slots.push({ transparent: false, priority: 'B', status: 'missing', ...s });

// ---------------------------------------------------------------- board: evidence card illustrations
const ev = [
  ['rain', '雨が少ない', 'cracked dry farm soil with a wilting sprout under a strong sun, few clouds', 'icon:drop'],
  ['water60', '水源の能力60', 'a small reservoir with a low water level and a gauge pointing at 60%', 'icon:chart'],
  ['channel', '干上がった水路', 'a dry stone irrigation channel with cracked mud bottom leading to fields', 'icon:drop'],
  ['labor', '働く人が少ない', 'a single tired farmer in a straw hat looking at a huge field alone', 'img:assets/chars/npc_farmerw.webp'],
  ['farm60', '生産能力60人分', 'a farm field with only part of the rows planted and a sign board', 'icon:leaf'],
  ['loss', '途中で傷む・運びきれない', 'cardboard boxes of vegetables, some wilted, next to a small truck that is full', 'img:assets/chars/npc_driver.webp'],
  ['retention', '保存率80%', 'a warehouse shelf with 8 fresh vegetable crates and 2 spoiled crates', 'icon:box'],
  ['truck', '配送能力70', 'a single delivery truck with a queue of boxes waiting to be loaded', 'icon:truck'],
  ['shelf', '市場の空の棚', 'an almost empty market vegetable shelf with price tags', 'icon:shelf'],
  ['pricelog', '仕入れ値の記録', 'a price chart with an upward red arrow and coin stacks', 'icon:chart'],
  ['price', '値上げするかも', 'a worried market seller looking at price tags (thinking bubble with a question mark)', 'img:assets/chars/npc_seller.webp'],
  ['household', '買える量が減った', 'a grandmother with a nearly empty shopping basket', 'img:assets/chars/npc_grandma.webp'],
  ['forest', '森を守る条件', 'a lush forest with small animals and a researcher with binoculars', 'img:assets/chars/npc_researcher.webp'],
  ['village', '井戸がかれた（アクアバレー）', 'a dried village well and a muddy brown river', 'img:assets/chars/npc_mother.webp'],
  ['health', 'おなかをこわす人', 'a clinic sign and a child holding a stomach, gentle tone', 'icon:heart'],
  ['river', '川の水は多いけどにごる', 'a wide brown muddy river and an old leaking water pipe', 'icon:drop'],
  ['spring', 'わき水は少しだけ', 'a small clear spring bubbling out of rocks', 'icon:drop'],
  ['forestroute', '森をぬける近道', 'a planned pipe route cutting through a forest with tree stumps', 'icon:tree'],
  ['night', '夜の停電', 'a mountain town at night with dark windows and one street lamp', 'icon:bolt'],
  ['plant', '古い発電所', 'an old small power plant with a gauge at 40 and the sun shining at noon', 'icon:bolt'],
  ['waste', 'つけっぱなし', 'an empty classroom with all lights on', 'icon:bolt'],
];
for (const [id, name, desc, fb] of ev) add({
  id: `card.ev.${id}`, name: `証拠カード：${name}`, category: 'board-card', screens: ['課題解決ボード（フェーズ1）', '冒険ノート'],
  purpose: '調査で集めた情報カードの絵。事実・予想の仕分けと因果マップで使う', file: `assets/cards/ev_${id}.webp`, size: '512x384', aspect: '4:3',
  reference: [`${D}/01_problem_board.png（左列の証拠カード）`], priority: 'A', fallback: fb,
  prompt: `Small card illustration for a kids' problem-solving game: ${desc}. Simple readable composition, soft background. ${STYLE}`,
});

// ---------------------------------------------------------------- board: map cards
const map = [
  ['rain', '雨が少ない', 'a sun over dry cracked land', 'icon:drop'], ['labor', '人手不足', 'one farmer with too much work', 'icon:leaf'],
  ['cold', '冷蔵設備が足りない', 'a warm storage room with a broken refrigerator', 'icon:snow'], ['truck', '配送車が足りない', 'one small truck and many boxes', 'icon:truck'],
  ['water', '水不足', 'a dry water drop icon over a field', 'icon:drop'], ['late', '作業が間に合わない', 'a clock and unharvested crops', 'icon:leaf'],
  ['spoil', '食品が傷む', 'wilted vegetables in a crate', 'icon:box'], ['reach', '届く量が減る', 'a truck arriving with few boxes', 'icon:truck'],
  ['prod', '生産量が減る', 'a small harvest basket', 'icon:leaf'], ['shortage', '食料不足（課題）', 'a big vegetable basket with a red warning ribbon, central problem card', 'icon:shelf'],
  ['price', '値段が上がる可能性', 'price tag with upward arrow', 'icon:coin'], ['household', '家計の負担', 'a family wallet with few coins', 'icon:home'],
  ['restaurant', '飲食店の仕入れ', 'a small restaurant kitchen with a receipt', 'icon:shop'],
  ['dirty', '川のにごり', 'brown muddy water', 'icon:drop'], ['leak', '水道管のもれ', 'a leaking pipe', 'icon:wrench'], ['springlow', 'わき水が少ない', 'a tiny spring', 'icon:drop'],
  ['unsafe', 'そのまま飲めない', 'a cup of cloudy water with a cross mark', 'icon:drop'], ['loss', 'とちゅうで消える水', 'water dripping away from a pipe', 'icon:drop'],
  ['safewater', '安全な水が足りない（課題）', 'an empty village water tank, central problem card', 'icon:drop'], ['sick', '体調をくずす', 'a sick child resting', 'icon:heart'], ['farmwater', '畑の水不足', 'a field with a dry sprinkler', 'icon:leaf'],
  ['oldplant', '古い発電所', 'an old small power plant', 'icon:bolt'], ['nostorage', 'ためられない', 'daytime extra electricity flowing away', 'icon:bolt'], ['waste', 'ムダ', 'lights on in empty rooms', 'icon:bolt'],
  ['peak', '夕方に集中', 'many houses using power at sunset', 'icon:chart'], ['lowsupply', '発電が足りない', 'a weak lightning bolt', 'icon:bolt'], ['demand', '使いすぎ', 'a power meter spinning fast', 'icon:chart'],
  ['blackout', '夜の停電（課題）', 'a dark town at night, central problem card', 'icon:bolt'], ['dark', '夜道が暗い', 'a dark road with a kid holding a flashlight', 'icon:home'], ['shops', 'お店が早く閉まる', 'a shop shutter closing at dusk', 'icon:shop'],
];
for (const [id, name, desc, fb] of map) add({
  id: `card.map.${id}`, name: `因果マップのカード：${name}`, category: 'board-card', screens: ['課題解決ボード（フェーズ2〜4）'],
  purpose: '原因・影響・課題カードのアイコン絵', file: `assets/cards/map_${id}.webp`, size: '256x256', aspect: '1:1', transparent: true,
  reference: [`${D}/01_problem_board.png`], priority: id === 'shortage' || id === 'safewater' || id === 'blackout' ? 'A' : 'B', fallback: fb,
  prompt: `Square icon-style illustration on transparent background: ${desc}. Bold shapes readable at 96px. ${STYLE}`,
});

// ---------------------------------------------------------------- board: solution cards (technology ideas)
const sol = [
  ['water', '水を確保する', 'a repaired reservoir and irrigation channel with flowing water', 'aqua'], ['grow', '作物の育成', 'healthy crops growing with a caring helper', 'agri'],
  ['auto', '農作業の自動化', 'farm robot and drone working in a field', 'tech'], ['breed', '育てやすい品種', 'seed packets and a lab sprout under a magnifier', 'seed'],
  ['cold', '冷蔵・冷凍保存', 'a cold storage room with frosty shelves of vegetables', 'friz'], ['logi', '配送の効率化', 'a delivery route map with trucks and a navigation line', 'logi'],
  ['data', 'データで予測', 'a tablet with weather and demand graphs', 'tech'], ['forest', '森を畑にする（よくない案）', 'a forest being cut down for fields, sad animals', 'agri'],
  ['price', '値上げ（よくない案）', 'price tags rising and a sad shopper', 'coin'],
  ['purify', '水の浄化', 'a water purification plant with clean water flowing', 'aqua'], ['pipe', '水道管の修理', 'workers fixing a water pipe', 'gear'], ['monitor', 'センサーで見張る', 'sensors on pipes sending signals', 'link'],
  ['routeB', '川ぞいの水道', 'a pipe along a riverbank, forest kept intact', 'aqua'], ['routeA', '森をぬける近道（よくない案）', 'a pipe through a cut forest', 'aqua'], ['bottle', 'ペットボトルを買う（よくない案）', 'piles of plastic water bottles', 'coin'],
  ['solar', '太陽光発電', 'solar panels on a mountain town roof', 'ener'], ['wind', '風力発電', 'wind turbines on a ridge', 'gear'], ['hydro', '水力発電', 'a small hydro power station on a river', 'aqua'],
  ['battery', '電気をためる', 'a big battery storage container glowing', 'tech'], ['smart', 'スマートグリッド', 'a town map with smart power lines and data', 'tech'], ['shift', '使う時間をずらす', 'a clock and appliances scheduled at noon', 'link'],
  ['save', '省エネ', 'turning off lights in an empty room', 'coin'], ['bigplant', '大きな発電所（よくない案）', 'a huge expensive power plant with smoke', 'gear'],
];
for (const [id, name, desc, mon] of sol) add({
  id: `card.sol.${id}`, name: `解決カード：${name}`, category: 'board-card', screens: ['課題解決ボード（フェーズ4）', '技術図鑑'],
  purpose: '解決のアイデア（技術）カードの絵', file: `assets/cards/sol_${id}.webp`, size: '512x384', aspect: '4:3',
  reference: [`${D}/01_problem_board.png（右列の解決カード）`], priority: 'A', fallback: `img:assets/monsters/${mon}.webp`,
  prompt: `Card illustration of a solution idea: ${desc}. Optimistic, clear, kids friendly. ${STYLE}`,
});

// ---------------------------------------------------------------- stakeholders
const stake = [
  ['residents', '街の住民', 'a group of town residents (grandmother, parent and child)', 'img:assets/chars/npc_grandma.webp'],
  ['farmers', '農家', 'a farmer couple in straw hats', 'img:assets/chars/npc_farmerw.webp'],
  ['logistics', '物流会社', 'a delivery company worker with a truck', 'img:assets/chars/npc_driver.webp'],
  ['market', 'スーパー・市場', 'a supermarket clerk at a vegetable shelf', 'img:assets/chars/npc_seller.webp'],
  ['restaurant', '飲食店', 'a friendly restaurant cook in an apron', 'img:assets/chars/npc_clerk.webp'],
  ['government', '行政（役所）', 'a town hall building with a staff member', 'icon:home'],
  ['nature', '自然環境', 'forest animals by a river', 'img:assets/chars/npc_researcher.webp'],
  ['future', '将来の社会', 'children looking at a bright future city', 'icon:spark'],
  ['clinic', '診療所', 'a kind village doctor', 'img:assets/chars/npc_assistant.webp'],
  ['school', '学校', 'a school building with students', 'icon:book'],
  ['plant', '発電所', 'a power plant engineer', 'img:assets/chars/npc_manager.webp'],
];
for (const [id, name, desc, fb] of stake) add({
  id: `stake.${id}`, name: `関係者：${name}`, category: 'board-card', screens: ['課題解決ボード（フェーズ3）'],
  purpose: '「だれにどんな影響があるか」を考える関係者カード', file: `assets/cards/stake_${id}.webp`, size: '384x384', aspect: '1:1', transparent: true,
  reference: ['assets/chars/npc_*.webp（既存NPCの画風）'], priority: 'B', fallback: fb,
  prompt: `Bust-up character illustration on transparent background: ${desc}, friendly expression. Same character art style as the existing MIRAMON WORLD NPC portraits. ${STYLE}`,
});

// ---------------------------------------------------------------- monsters: evolutions & sprites & expressions
const MON = [
  ['tech', 'テックモン', ['テックギア', 'テックカイザー']], ['agri', 'アグリモン', ['アグリード', 'グランアグリ']], ['ener', 'エネルモン', ['ボルティア', 'ライジンボルト']],
  ['logi', 'ロジモン', ['ロジダッシュ', 'ロジグリフォン']], ['aqua', 'アクアモン', ['アクアリオ', 'アクアガーディアン']], ['seed', 'シードモン', ['シードリア', 'フローラジェネシス']],
  ['dro', 'ドロモン', ['ドロフライ', 'ドロスカイ']], ['friz', 'フリズモン', ['フリザード', 'グレイシア']], ['gear', 'ギアモン', ['ギアロック', 'ギアタイタン']],
  ['coin', 'コインモン', ['ゴルディア', 'トレジャーレオン']], ['cure', 'キュアモン', ['キュアベル', 'セラフィキュア']], ['link', 'リンクモン', ['リンクウィング', 'スカイリンク']],
];
for (const [id, nm, evo] of MON) {
  for (const [i, form] of [[0, 2], [1, 3]]) {
    const done = id === 'tech' && form === 2;
    add({
      id: `mon.${id}.${form}`, name: `${nm} 第${form}形態「${evo[i]}」`, category: 'monster-evolution', screens: ['図鑑', '育成・進化', 'ミラリンク', '探索の同行'],
      purpose: '進化後の立ち絵（図鑑・進化演出・同行表示）', file: `assets/monsters/${id}_${form}.webp`, size: '1024x1024 → 長辺720', aspect: '1:1', transparent: true,
      pose: '全身・3/4正面・元気な立ちポーズ（第1形態と同じ向き）', reference: [`assets/monsters/${id}.webp（第1形態）`, ...(form === 3 ? [`assets/monsters/${id}_2.webp（第2形態・制作後）`] : []), 'docs/references/08_monster_visual_reference_A.jpg（進化例）'],
      priority: ['tech', 'agri', 'ener', 'logi'].includes(id) && form === 2 ? 'A' : 'B', status: done ? 'done' : 'missing', fallback: `img:assets/monsters/${id}.webp`,
      prompt: `Evolved ${form === 2 ? 'second' : 'final third'} form of the existing monster "${nm}" (keep the same face, colors and key features): ${form === 2 ? 'a bit taller and stronger, more detailed armor/leaves/fur, confident pose' : 'majestic final form, larger, glowing accents, heroic pose, still cute and friendly'}. Full body, facing 3/4 toward the viewer, isolated on a transparent background. ${STYLE}`,
    });
  }
  add({
    id: `sprite.mon.${id}`, name: `${nm} 探索用スプライト（4方向・歩き）`, category: 'sprite', screens: ['探索マップ（同行）'],
    purpose: '同行ミラモンの歩きアニメーション', file: `assets/sprites/mon_${id}_walk.webp`, size: '各コマ 192x192 × 4方向 × 4コマ（シート 768x768）', aspect: '1:1', transparent: true,
    pose: '正面・背面・左・右 × 歩き4コマ', reference: [`assets/monsters/${id}.webp`], priority: 'C', fallback: `img:assets/monsters/${id}.webp`,
    prompt: `Sprite sheet 4x4 grid (rows: front, back, left, right; columns: 4 walking frames) of the chibi version of "${nm}", top-down RPG 3/4 view, consistent proportions in every frame, transparent background, no text. ${STYLE}`,
  });
  add({
    id: `face.mon.${id}`, name: `${nm} 表情差分（喜・困・驚・考）`, category: 'expression', screens: ['会話', '出会い', 'ミニゲーム'],
    purpose: '会話や結果発表で感情を表す', file: `assets/faces/mon_${id}_faces.webp`, size: '4コマ 512x512（シート 2048x512）', aspect: '4:1', transparent: true,
    reference: [`assets/monsters/${id}.webp`], priority: 'C', fallback: `img:assets/monsters/${id}.webp`,
    prompt: `Expression sheet of "${nm}" bust-up, 4 panels in a row: happy, worried, surprised, thinking. Same design as the reference, transparent background. ${STYLE}`,
  });
}

// ---------------------------------------------------------------- characters
add({ id: 'sprite.hero.walk', name: '主人公 移動スプライト（男女・4方向×4コマ）', category: 'sprite', screens: ['探索マップ'], purpose: '主人公の歩行アニメーション（現在は静止画3枚を揺らして表現）', file: 'assets/sprites/hero_{boy|girl}_walk.webp', size: '各コマ 256x320 × 4方向 × 4コマ', aspect: '4:5', transparent: true, pose: '正面・背面・左・右 × 歩き4コマ、髪と上着は再着色できるよう赤ジャケット・茶髪で', reference: ['assets/chars/boy_front.webp', 'assets/chars/boy_back.webp', 'assets/chars/boy_side.webp', 'assets/chars/girl_*.webp'], priority: 'B', fallback: 'img:assets/chars/boy_front.webp', prompt: `Sprite sheet 4x4 (front, back, left, right × 4 walking frames) of the existing chibi protagonist (spiky brown hair, goggles, red hooded jacket, white star T-shirt, dark shorts, backpack, red sneakers), top-down RPG 3/4 view, transparent background. Keep red jacket and brown hair exactly (recolored in game). ${STYLE}` });
const npcs = [['dr_mira', 'ミラ博士'], ['mother', 'お母さん'], ['clerk', '店員ハナ'], ['farmer', '農家ゲン'], ['courier', '配送係ソラ'], ['assistant', '助手カイ'], ['farmerw', '農家ミドリ'], ['manager', '農業会社タケダ'], ['driver', '配送担当アカネ'], ['seller', '市場マル'], ['grandma', 'ウメおばあちゃん'], ['researcher', '研究者シズク']];
add({ id: 'sprite.npc.chibi', name: 'NPC 探索用ちびキャラ（12人・正面）', category: 'sprite', screens: ['探索マップ'], purpose: '現在は全身画像を縮小しており主人公（2.5頭身）と頭身が合わない', file: 'assets/sprites/npc_<id>_chibi.webp', size: '各 360px高', aspect: '3:4', transparent: true, pose: '正面立ち・2.5頭身・主人公スプライトと同じ縮尺', reference: npcs.map(([id]) => `assets/chars/${id === 'dr_mira' ? 'dr_mira' : 'npc_' + id}.webp`), priority: 'A', fallback: 'img:assets/chars/npc_clerk.webp', prompt: `Lineup sheet of 6 super-deformed chibi (2.5 heads tall) map sprites, front view, evenly spaced, transparent or white background, each matching these existing characters' outfits: ${npcs.map(([, n]) => n).join(', ')} (split into two sheets of 6). ${STYLE}` });
for (const [id, n] of npcs) add({ id: `face.npc.${id}`, name: `${n} 表情差分`, category: 'expression', screens: ['会話'], purpose: '会話中の表情変化（喜・困・驚）', file: `assets/faces/${id}_faces.webp`, size: '3コマ 512x640', aspect: '12:5', transparent: true, reference: [`assets/chars/${id === 'dr_mira' ? 'dr_mira' : 'npc_' + id}.webp`], priority: 'C', fallback: `img:assets/chars/${id === 'dr_mira' ? 'dr_mira' : 'npc_' + id}.webp`, prompt: `Expression sheet (bust-up, 3 panels: happy, worried, surprised) of the existing character "${n}", same outfit and art style, transparent background. ${STYLE}` });
add({ id: 'face.hero', name: '主人公 表情差分（男女・喜/困/驚/考）', category: 'expression', screens: ['会話', 'HUD'], purpose: '主人公の感情表現', file: 'assets/faces/hero_{boy|girl}_faces.webp', size: '4コマ 512x640', aspect: '16:5', transparent: true, reference: ['assets/chars/hero_boy.webp', 'assets/chars/hero_girl.webp'], priority: 'C', fallback: 'img:assets/chars/hero_boy.webp', prompt: `Expression sheet of the protagonist bust-up: happy, worried, surprised, thinking. Red jacket, brown hair (recolored in game). Transparent background. ${STYLE}` });
add({ id: 'char.tech.guide', name: 'テックモン 案内ポーズ（本を読む・タブレット・指さし）', category: 'character', screens: ['もちもの', 'ミラリンク', 'ヒント'], purpose: '画面のナビゲーター', file: 'assets/chars/tech_guide_{book|tablet|point}.webp', size: '768x768', aspect: '1:1', transparent: true, reference: ['assets/monsters/tech.webp', `${D}/05_common_ui.png`], priority: 'B', fallback: 'img:assets/monsters/tech.webp', prompt: `Three separate images of the existing robot monster Techmon: reading a book, holding a tablet with a lab coat, pointing with one hand. Transparent background. ${STYLE}` });

// ---------------------------------------------------------------- backgrounds & facilities
const bgs = [
  ['bg.home', '主人公の自宅（室内・朝）', ['自宅の朝', '手紙'], 'assets/bg/home.jpg', 'cozy kid bedroom in the morning, big window with a green valley town, wooden shelves, bed, desk with a sealed letter, warm sunlight', 'A'],
  ['bg.lab', 'ミラモン研究所（室内）', ['研究所での相棒選び', 'マイ研究所'], 'assets/bg/lab.jpg', 'bright monster research lab interior under a glass dome, holographic monitors, capsule tubes, plants, blue-white palette', 'A'],
  ['bg.miralink', 'ミラリンク装置の部屋', ['ミラリンク'], 'assets/bg/miralink.jpg', 'a futuristic lab room with two glowing capsule pods facing each other and a central link core, empty of characters', 'A'],
  ['bg.shop', 'ミラマート店内', ['ミラマート'], 'assets/bg/shop_inside.jpg', 'inside a cheerful general store with shelves of tools, snacks and decorations, warm lights', 'B'],
  ['bg.worldmap', 'ワールドマップ（イラスト地図）', ['ワールドマップ'], 'assets/bg/worldmap.jpg', 'illustrated fantasy adventure map of one big island: a starting town, green farmland, a water valley with waterfall, a volcanic power mountain, a harbor, a tech city, a life island, a recovery town, a central future city, a golden city; no labels', 'A'],
  ['bg.greenland.before', 'グリーンランド（解決前）', ['ステージ出発', '結果画面'], 'assets/bg/greenland_before.jpg', 'farmland region with dry cracked fields, a dried channel, an almost empty market', 'A'],
  ['bg.greenland.after', 'グリーンランド（解決後）', ['結果画面', '住民のお礼'], 'assets/bg/greenland_after.jpg', 'the same farmland revived: green fields, flowing channels with a water wheel, trucks, a busy market', 'A'],
  ['bg.aquavalley.before', 'アクアバレー（解決前）', ['ステージ出発'], 'assets/bg/aquavalley_before.jpg', 'a dry DESERT river valley: sandy cracked ground, a muddy shrinking river, leaking pipes, a small village with water jugs', 'A'],
  ['bg.aquavalley.after', 'アクアバレー（解決後）', ['結果画面'], 'assets/bg/aquavalley_after.jpg', 'the SAME DESERT valley after the fix (still sandy desert, NOT turned green): a working purification plant, clean water running in stone channels, a filled reservoir, small irrigated field plots along the channel only, a village well with villagers filling clear water', 'A'],
  ['bg.voltmountain.before', 'ボルトマウンテン（解決前）', ['ステージ出発'], 'assets/bg/voltmountain_before.jpg', 'a SNOWY mountain town at night during a power shortage: snow on roofs and pine trees, dark windows, unlit street lamps, a stopped old power plant and idle equipment', 'A'],
  ['bg.voltmountain.after', 'ボルトマウンテン（解決後）', ['結果画面'], 'assets/bg/voltmountain_after.jpg', 'the SAME snowy town at night after the fix: warm lit windows and street lamps, a running power station, turning wind turbines, solar panels and a battery house on the snowy slope', 'A'],
  ['bg.delivery.inside', '配送センター内部（故障中）', ['配送センター調査'], 'assets/bg/delivery_inside.jpg', 'inside a logistics center with a stopped conveyor belt, red error lamp, piles of boxes', 'A'],
];
for (const [id, name, screens, file, desc, pr] of bgs) add({ id, name, category: 'background', screens, purpose: '画面背景（UIはこの上に重ねる）', file, size: '1920x1080', aspect: '16:9', reference: [`${D}/`, 'assets/bg/title.jpg（色調）'], priority: pr, fallback: id === 'bg.worldmap' ? 'css:worldmap' : 'img:assets/bg/title.jpg', prompt: `Background illustration, no characters, no text: ${desc}. Leave calm areas for UI panels. ${STYLE}` });
const fac = [
  ['water', '水源（ため池・ポンプ）', 'a small reservoir with a pump house and a channel outlet', 'css:water'],
  ['farm', '農場', 'farm fields with rows of vegetables and a small barn', 'img:assets/buildings/farm.webp'],
  ['storage', '倉庫（冷蔵倉庫）', 'a food warehouse with a cold storage door and cooling units', 'img:assets/buildings/delivery.webp'],
  ['delivery', '配送センター', 'a delivery hub with trucks', 'img:assets/buildings/delivery.webp'],
  ['market', '市場', 'an open-air market with vegetable stalls and awnings', 'img:assets/buildings/shop.webp'],
  ['purifier', '浄水場', 'a small water purification plant with tanks', 'css:water'],
  ['pipe', '水道管', 'a water pipe network with valves', 'icon:wrench'],
  ['powerplant', '発電所', 'a small mountain power plant', 'icon:bolt'],
  // stage 2 (Aqua Valley) — shown in the diorama strip of the water plan
  ['spring', 'わき水（取水口）', 'a small clean spring flowing out of mossy rocks with a stone intake', 'img:assets/cards/ev_spring.webp'],
  ['tank', '貯水タンク', 'a round village water tank on a stone base', 'icon:drop'],
  ['village', 'アクアバレーの村（配水先）', 'a small riverside village with a water tap square', 'img:assets/cards/stake_residents.webp'],
  // stage 3 (Volt Mountain) — shown in the diorama strip of the power plan
  ['solar', '太陽光発電', 'a field of solar panels on a mountain slope', 'img:assets/cards/sol_solar.webp'],
  ['hydro', '水力発電所', 'a small hydro power station beside a waterfall', 'img:assets/cards/sol_hydro.webp'],
  ['wind', '風力発電', 'three wind turbines on a grassy ridge', 'img:assets/cards/sol_wind.webp'],
  ['battery', '蓄電施設', 'a battery storage building with glowing panels', 'img:assets/cards/sol_battery.webp'],
  ['town', 'ボルトマウンテンの町（夜）', 'a small mountain town at night with warm lit windows', 'img:assets/cards/map_blackout.webp'],
];
for (const [id, name, desc, fb] of fac) add({ id: `fac.${id}`, name: `施設：${name}`, category: 'facility', screens: ['課題解決プロジェクト（配置・実行・結果）'], purpose: '配置画面のジオラマに置く施設の絵（ミラモンを配置すると稼働演出）', file: `assets/facilities/${id}.webp`, size: '768x768', aspect: '1:1', transparent: true, pose: '3/4見下ろし・建物の入口が手前', reference: ['assets/buildings/*.webp（同じ視点・画風）', `${D}/04_greenland_food_project.png`], priority: 'A', fallback: fb, prompt: `Single facility game asset, top-down 3/4 view like the existing MIRAMON WORLD buildings: ${desc}. Isolated on transparent background. ${STYLE}` });

// ---------------------------------------------------------------- items, techs, rewards, minigame parts
const items = [['ration', 'おにぎり'], ['snack', 'ミラのおやつ'], ['berry', 'ミラベリー'], ['herb', '薬草'], ['pebble', 'きらきら小石'], ['spark_shard', 'エネルギーのかけら'], ['mira_crystal', 'ミラクリスタル'], ['scope', 'ミラスコープ'], ['map_pin', 'ナビピン'], ['decor_plant', '観葉植物'], ['decor_poster', '世界地図ポスター'], ['decor_rug', 'ミラリンクじゅうたん'], ['decor_cushion', 'ふかふかクッション'], ['notebook', '冒険ノート']];
for (const [id, n] of items) add({ id: `item.${id}`, name: `アイテム：${n}`, category: 'item', screens: ['ミラマート', 'もちもの', '報酬画面', '図鑑（アイテム）'], purpose: '商品・アイテムの絵', file: `assets/items/${id}.webp`, size: '256x256', aspect: '1:1', transparent: true, reference: [`${D}/05_common_ui.png（ミラマート・もちもの）`], priority: 'B', fallback: `icon:item:${id}`, prompt: `Game item icon on transparent background: ${n}. Chunky, cute, readable at 64px, slight highlight. ${STYLE}` });
const techs = [['agri-aqua', '灌漑'], ['agri-tech', 'スマート農業'], ['aqua-ener', '水力発電'], ['ener-tech', 'スマートグリッド'], ['ener-friz', '冷蔵・冷凍設備'], ['friz-logi', 'コールドチェーン'], ['cure-link', '遠隔医療'], ['cure-logi', '医療物資輸送'], ['link-tech', 'IoTネットワーク'], ['gear-tech', '工場の自動化'], ['agri-seed', '品種改良・種苗（12/07追加）'], ['dro-gear', 'ドローン点検（12/07追加）'], ['coin-tech', 'キャッシュレス・会計の仕組み（12/07追加）']];
for (const [id, n] of techs) add({ id: `tech.${id}`, name: `技術図鑑：${n}`, category: 'tech', screens: ['技術図鑑', 'ミラリンク発見演出', '課題解決ボード'], purpose: '技術カードと発見演出の絵', file: `assets/techs/${id}.webp`, size: '512x384', aspect: '4:3', reference: [`${D}/03_zukan_lab_system.png（技術タブ）`], priority: 'A', fallback: `img:assets/monsters/${id.split('-')[0]}.webp`, prompt: `Illustration of the real-world technology "${n}" shown in a friendly game world (no text), e.g. machines and people using it. ${STYLE}` });
add({ id: 'reward.badge', name: 'クエストクリア報酬（リボン・メダル・宝箱）', category: 'ui', screens: ['報酬画面'], purpose: 'クリア演出の装飾', file: 'assets/ui/reward_set.webp', size: '1024x512', aspect: '2:1', transparent: true, reference: [`${D}/02_delivery_center_sequence.png（⑥報酬）`], priority: 'B', fallback: 'icon:star', prompt: `Set of reward decorations on transparent background: a golden ribbon banner, a medal, an open treasure chest with light, EXP gem, coin pile. ${STYLE}` });
const parts = [['machine', '配送機械（正面・故障中/稼働中の2枚）', 'a delivery conveyor machine front view with gear sockets, a red error lamp; second image running with green lamp'], ['gear_l', '歯車（大）', 'a large golden gear'], ['gear_m', '歯車（中）', 'a medium golden gear'], ['gear_s', '歯車（小）', 'a small silver gear'], ['bolt', 'ボルト', 'a hex bolt'], ['cable', 'ケーブル', 'a red power cable with plug'], ['pipe_parts', '水路パーツ', 'water channel pieces: straight, corner, T'], ['circuit', '回路パネル', 'circuit wire panels and a battery and a bulb'], ['ice', '氷の結晶', 'a glowing ice crystal'], ['drone_parts', 'ドローン部品', 'propeller, battery, camera parts']];
for (const [id, n, desc] of parts) add({ id: `mg.${id}`, name: `ミニゲーム素材：${n}`, category: 'minigame', screens: ['修理・水路・回路・氷・組立ミニゲーム'], purpose: 'ミニゲームの機械・部品（現在はSVGで代用）', file: `assets/minigame/${id}.webp`, size: '512x512', aspect: '1:1', transparent: true, reference: [`${D}/02_delivery_center_sequence.png（④修理）`], priority: id === 'machine' ? 'A' : 'B', fallback: 'svg:procedural', prompt: `Game asset on transparent background: ${desc}. Clean, readable, cel shaded. ${STYLE}` });
const regions = [['prologue', 'ミラタウン'], ['stage01', 'グリーンランド'], ['stage02', 'アクアバレー'], ['stage03', 'ボルトマウンテン'], ['stage04', 'トレードポート'], ['stage05', 'テックシティ・クラフトシティ'], ['stage06', 'ライフアイランド'], ['stage07', 'リカバリータウン'], ['stage08', 'ミラセントラル'], ['bonus', 'ゴールドシティ']];
for (const [id, n] of regions) add({ id: `region.${id}`, name: `地域イラスト：${n}`, category: 'region', screens: ['ワールドマップ（地域パネル）', 'ステージ出発'], purpose: '地域を選んだときの紹介イラスト', file: `assets/regions/${id}.webp`, size: '768x432', aspect: '16:9', reference: [`${D}/05_common_ui.png（ワールドマップ右パネル）`], priority: ['prologue', 'stage01', 'stage02', 'stage03'].includes(id) ? 'A' : 'C', fallback: 'img:assets/bg/title.jpg', prompt: `Scenic illustration of the game region "${n}" showing its landmark and theme, no text. ${STYLE}` });
const comp = [['kubota', 'クボタ（実在）', 'smart agriculture: autonomous tractor and farm data on a tablet'], ['sakata', 'サカタのタネ（実在）', 'seed breeding: seed packets, a greenhouse and colorful vegetables'], ['nichirei_logi', 'ニチレイロジグループ（実在）', 'cold chain logistics: a refrigerated warehouse and refrigerated trucks'], ['mira_energy', 'ミラエナジー（架空）', 'a fictional clean energy company with solar panels and wind turbines'], ['mira_logitech', 'ミラロジテック（架空）', 'a fictional logistics robot company']];
for (const [id, n, desc] of comp) add({ id: `company.${id}`, name: `企業図鑑：${n}`, category: 'company', screens: ['企業図鑑'], purpose: '企業が取り組む技術・事業を絵で紹介（実在企業はロゴ・人物・商品を描かない一般的な技術イメージにする）', file: `assets/companies/${id}.webp`, size: '768x432', aspect: '16:9', reference: [`${D}/03_zukan_lab_system.png（企業タブ）`], priority: 'B', fallback: 'icon:company', prompt: `Generic illustration of ${desc}. Do not draw any real company logo, brand name, real person or real product design. ${STYLE}` });

// ---------------------------------------------------------------- effects, ending, diorama backgrounds (2026-12-02 洗い出し)
const fx = [
  ['fx.discovery', '技術発見の演出（光・リング）', ['ミラリンク発見演出'], 'assets/fx/discovery.webp', '1024x1024', 'a burst of light rings and sparkles radiating from the center, cyan and gold, no characters'],
  ['fx.evolve', '進化の演出（光の柱）', ['育成・進化'], 'assets/fx/evolve.webp', '1024x1024', 'a glowing column of light with rising sparkles and leaf/crystal particles, no characters'],
  ['fx.clear', 'クエストクリアの演出（紙吹雪・リボン）', ['報酬画面', 'プロジェクト成功'], 'assets/fx/clear.webp', '1920x1080', 'colorful confetti, ribbons and stars falling from the top, transparent background'],
];
for (const [id, name, screens, file, size, desc] of fx) add({ id, name, category: 'effect', screens, purpose: '演出に重ねる透過画像（現在はCSSアニメーションで代用）', file, size, aspect: size === '1920x1080' ? '16:9' : '1:1', transparent: true, reference: ['artifacts/screenshots/after/（現在の演出）'], priority: 'B', fallback: 'css:effect', prompt: `Game effect overlay on transparent background: ${desc}. ${STYLE}` });
add({ id: 'ending.illust', name: 'エンディングの一枚絵（主人公と仲間たち）', category: 'ending', screens: ['エンディング（ミラ博士のメッセージ）'], purpose: '体験版クリア時のメインビジュアル', file: 'assets/ending/ending_main.jpg', size: '1920x1080', aspect: '16:9', pose: '主人公（男女どちらでも使えるよう後ろ姿か、男女2人）とミラモン6体が夕日の丘から街を見下ろす', reference: ['design/source-art/characters_sheet.png', 'design/source-art/monsters_sheet.png', 'assets/bg/title.jpg'], priority: 'A', fallback: 'img:assets/chars/dr_mira.webp', prompt: `Heartwarming ending illustration: the protagonist with partner monsters (Techmon, Agrimon, Enermon, Logimon, Aquamon, Frizmon) on a hill at sunset overlooking a revived green town, no text. ${STYLE}` });
add({ id: 'ending.certificate', name: '冒険修了証の台紙（飾り枠）', category: 'ending', screens: ['エンディング（冒険修了証）'], purpose: '修了証の背景枠（文字はゲーム側で描画）', file: 'assets/ending/certificate_frame.webp', size: '1600x1000', aspect: '8:5', transparent: true, reference: ['artifacts/screenshots/after/40_ending_4.png'], priority: 'B', fallback: 'css:certificate', prompt: `Ornate certificate frame with gold laurel border, small Miramon silhouettes in the corners, empty cream center for text, no text. ${STYLE}` });
for (const [st, name, desc] of [['stage02', 'アクアバレー', 'a river valley: spring and waterfall on the left, a river through the middle, a village on the right, flat ground strip along the bottom for facilities'], ['stage03', 'ボルトマウンテン', 'a mountain town at dusk: ridge on the left, power line along the middle, town on the right, flat ground strip along the bottom for facilities']]) {
  add({ id: `diorama.${st}`, name: `ジオラマ背景：${name}`, category: 'background', screens: [`${name}の計画画面（施設の帯）`], purpose: '施設を並べる横長の背景（施設・ミラモンは別画像で上に重ねる）', file: `assets/bg/diorama_${st}.jpg`, size: '2400x420', aspect: '40:7', reference: ['artifacts/screenshots/after/21_s2_result.png', 'artifacts/screenshots/after/31_s3_result.png'], priority: 'A', fallback: 'css:sky', prompt: `Wide panoramic background strip, side view, ${desc}. No characters, no text. ${STYLE}` });
}
// ---------------------------------------------------------------- monster work scenes (12×3, src/data/work-scenes.json)
const CTX = { stage01: 'グリーンランド', stage02: 'アクアバレー', stage03: 'ボルトマウンテン', mission: '応用ミッション', zukan: '図鑑', zukan2: '図鑑' };
const WS = JSON.parse(readFileSync(new URL('../src/data/work-scenes.json', import.meta.url), 'utf8')).scenes;
for (const w of WS) add({
  id: w.id, name: `仕事シーン：${w.monsterId}（${CTX[w.context] ?? w.context}）`, category: 'work-scene',
  screens: w.context.startsWith('stage') ? ['結果「ミラモンのはたらき」', '現実世界への扉 p2', '図鑑「社会の攻略本」'] : ['応用ミッションの結果'],
  purpose: `ミラモンが仕事をしている場面：${w.scene}`, file: `assets/work/${w.monsterId}_${w.context}.webp`, size: '1600x900', aspect: '16:9',
  reference: [`public/assets/monsters/${w.monsterId}.webp（正式原画・上書き禁止）`], priority: w.priority === 'P1' ? 'A' : w.priority === 'P2' ? 'B' : 'C',
  fallback: `img:assets/monsters/${w.monsterId}.webp`,
  prompt: `Work scene for a kids' educational game: ${w.prompt}. Keep the monster's official design, colors and proportions exactly as the reference art. Soft simple background, readable at small size. ${STYLE}`,
});
// ---------------------------------------------------------------- Work Roles pack (2026-12-04): role cards + real-job scenes
// Low source resolution (≈405x301 upscaled to 640x480) → restricted use: show at 320px wide or less.
const ROLE_SCENE = { agri: ['agri_farm', 'farm', '農業・食料生産の現場'], logi: ['logi_logistics', 'logistics', '物流の現場'], friz: ['friz_cold_storage', 'cold_storage', '冷却・保存の現場'], aqua: ['aqua_water_treatment', 'water_treatment', '浄水場'], tech: ['tech_smart_farm', 'smart_farm', 'IT・自動化の現場'], ener: ['ener_power', 'power', '発電・送電の現場'], seed: ['seed_seed_lab', 'seed_lab', '種苗の研究室'], dro: ['dro_inspection', 'inspection', '点検・調査の現場'], gear: ['gear_workshop', 'workshop', '製造・修理の工房'], coin: ['coin_finance', 'finance', '資金計画の机'], cure: ['cure_clinic', 'clinic', '医療・健康の現場'], link: ['link_network', 'network', '通信の現場'] };
for (const [id, [card, scene, ja]] of Object.entries(ROLE_SCENE)) {
  add({ id: `rolecard.${id}`, name: `役割カード：${id}（${ja}）`, category: 'role-card', screens: ['図鑑「社会の攻略本」', '現実世界への扉 p2（仕事シーンがない間）'],
    purpose: `正式立ち絵＋職場の背景の紹介カード（作業ポーズではない）。320px 以下で表示`, file: `assets/roles/${id}_card.webp`, size: '640x480', aspect: '4:3',
    reference: [`public/assets/monsters/${id}.webp（正式原画・上書き禁止）`], priority: 'C', fallback: `img:assets/monsters/${id}.webp`, source: `Work Roles: role_cards/${card}.webp`,
    prompt: `(delivered by Work Roles pack) role card: the official monster standing in its workplace (${ja}). ${STYLE}` });
  add({ id: `jobscene.${scene}`, name: `現実の仕事の場面：${ja}`, category: 'job-scene', screens: ['現実世界への扉 p4「現実の仕事」'],
    purpose: '現実の職場の背景（ミラモン・人物なし、実在企業ではない）。320px 以下で表示', file: `assets/jobs/${scene}.webp`, size: '640x480', aspect: '4:3',
    reference: ['—'], priority: 'C', fallback: 'icon:company', source: `Work Roles: scenes/${scene}.webp`,
    prompt: `(delivered by Work Roles pack) workplace background: ${ja}, no characters, no logos, no text. ${STYLE}` });
}
// ---------------------------------------------------------------- Expansion pack (2026-12-04): before/after diagrams for the board's 完成イメージ
for (const [topic, st] of [['food', 'greenland'], ['water', 'aquavalley'], ['power', 'voltmountain']]) for (const ba of ['before', 'after']) add({
  id: `compare.${topic}.${ba}`, name: `完成イメージ（図）：${topic} ${ba === 'before' ? '改善前' : '改善後'}`, category: 'compare-diagram', screens: ['課題解決ボード「完成イメージ」（小さい枠）'],
  purpose: `ボード下の小さな「完成イメージ」用の簡単な図。正式背景 bg.${st}.${ba}（1920x1080）が届いたらそちらを優先`, file: `assets/compare/${topic}_${ba}.webp`, size: '768x432', aspect: '16:9',
  reference: ['—'], priority: 'C', fallback: 'icon:star', source: `Expansion: comparison_diagrams/${topic}_${ba}.webp`,
  prompt: `(delivered by Expansion pack) simple flat diagram: ${topic} supply ${ba} improvement. ${STYLE}` });
// ---------------------------------------------------------------- monster work poses (transparent sprite, 1 per monster)
const POSE = { tech: 'typing on a floating holographic tablet', agri: 'holding a hoe and a basket of vegetables', ener: 'raising both paws with crackling electric sparks', logi: 'carrying a stack of delivery boxes', aqua: 'spraying a gentle arc of water', seed: 'holding up a young sprout in a pot', dro: 'hovering and scanning with a light beam', friz: 'blowing a cold frosty breath', gear: 'tightening a bolt with a big wrench', coin: 'holding a budget clipboard and a coin', cure: 'holding a test tube and a first-aid kit', link: 'sending signal waves from its antenna' };
for (const [id, pose] of Object.entries(POSE)) add({
  id: `sprite.work.${id}`, name: `作業ポーズ：${id}（透過・1枚）`, category: 'sprite', screens: ['結果「ミラモンのはたらき」（施設の上に重ねる）', '計画画面のジオラマ'],
  purpose: '施設の絵の上に重ねる、仕事中のポーズ（背景なし）', file: `assets/sprites/work_${id}.webp`, size: '512x512', aspect: '1:1', transparent: true,
  reference: [`public/assets/monsters/${id}.webp（正式原画・上書き禁止）`], priority: 'B', fallback: `img:assets/monsters/${id}.webp`,
  prompt: `Full-body work pose of the monster from the reference art, ${pose}, transparent background, same official design and colors, no background, no text. ${STYLE}`,
});
// ---------------------------------------------------------------- next-gen RPG redesign (2026-12-04)
const APPROACH = [
  ['tech', '配送機械を直すテックモン', 'the tech monster repairing a stopped delivery conveyor machine with a small screwdriver, red lamp turning green'],
  ['ener', '電動カートを充電するエネモン', 'the electric monster charging a small spare electric delivery cart with sparks from its paws, a courier waiting'],
  ['logi', '箱を運んで直接届けるロジモン', 'the logistics monster carrying stacked vegetable boxes out of a delivery center toward a shop'],
  ['agri', '朝どれ野菜を届けるアグリモン', 'the farming monster and a farmer carrying a basket of fresh morning vegetables to a shop'],
];
for (const [id, name, desc] of APPROACH) add({
  id: `scene.prologue.${id}`, name: `プロローグ：${name}`, category: 'work-scene', screens: ['配送センターの解決（相棒ごとの解き方カード）'],
  purpose: '相棒によって解き方が違うことを見せる', file: `assets/scenes/prologue_${id}.webp`, size: '800x600', aspect: '4:3', priority: 'A',
  reference: [`public/assets/monsters/${id}.webp（正式原画・上書き禁止）`], fallback: `img:assets/monsters/${id}.webp`,
  prompt: `${desc}. Keep the monster exactly as the official reference art. ${STYLE}`,
});
const LOCAL = [
  ['water', '村の古いポンプを住民と直す', 'villagers fixing an old hand water pump together'],
  ['farm', '農家さんの手作業を増やす', 'several farmers working by hand in a field with hoes'],
  ['storage', '日かげの倉庫に入れかえる', 'villagers moving crates into a shady wooden storehouse'],
  ['delivery', '農家の軽トラックを借りる', 'a small farm pickup truck loaded with vegetable crates'],
];
for (const [id, name, desc] of LOCAL) add({
  id: `icon.local.${id}`, name: `村の人の協力：${name}`, category: 'board-card', screens: ['作戦ボード（第1ステージ）'],
  purpose: 'ミラモンがいなくても選べる「住民の協力」の絵（ミラモンより効果が小さい）', file: `assets/cards/local_${id}.webp`, size: '512x512', aspect: '1:1', priority: 'A',
  reference: ['docs/design/2026-11-30/'], fallback: 'icon:home', prompt: `${desc}, warm community feeling, no monsters. ${STYLE}`,
});
add({ id: 'bg.recruit.ice_storage', name: '課題解決バトル：氷の洞窟の食料庫', category: 'background', screens: ['フリズモン加入（課題解決バトル）'], purpose: '攻撃しないバトルの背景（食料庫の危機）', file: 'assets/bg/recruit_ice_storage.jpg', size: '1920x1080', aspect: '16:9', priority: 'A', reference: ['assets/bg/title.jpg（色調）'], fallback: 'icon:snow', prompt: `inside an ice cave used as a food storehouse: shelves of vegetables, a stopped cooling machine, warm air haze, no characters. ${STYLE}` });
add({ id: 'bg.recruit.seed_quiz', name: 'クイズ：秘密の森の苗畑', category: 'background', screens: ['シードモン加入（クイズ）'], purpose: 'クイズの背景', file: 'assets/bg/recruit_seed_quiz.jpg', size: '1920x1080', aspect: '16:9', priority: 'B', reference: ['assets/bg/title.jpg（色調）'], fallback: 'icon:leaf', prompt: `a hidden forest clearing with little seedling beds and labeled seed pots (no letters), soft sunlight, no characters. ${STYLE}` });
add({ id: 'ui.knowledge.book', name: '図鑑「社会の攻略本」の本の枠', category: 'ui', screens: ['図鑑：社会の攻略本'], purpose: '12分野の知識ページの背景（開いた本）', file: 'assets/ui/knowledge_book.webp', size: '1600x1000', aspect: '16:10', priority: 'B', reference: ['docs/design/2026-11-30/'], fallback: 'icon:book', prompt: `an open illustrated guidebook frame with two blank cream pages and colorful tabs on the edge, no text. ${STYLE}` });
add({ id: 'ui.request.board', name: '住民の依頼の掲示板（木の板・空白の紙）', category: 'ui', screens: ['住民の依頼'], purpose: '12/06追加。依頼一覧の背景。今は色面のみ', file: 'assets/ui/request_board.webp', size: '1600x1000', aspect: '16:10', priority: 'B', reference: ['assets/maps/town.webp'], fallback: 'icon:quest', prompt: `a wooden town notice board with several blank paper notes pinned on it, small roof on top, flowers at the foot, no text on the papers. ${STYLE}` });
add({ id: 'item.work_gloves', name: '作業グローブ（装備アイテム）', category: 'ui', screens: ['ミラマート', '図鑑'], purpose: '12/06追加。装備アイテムのアイコン（今は星アイコン）', file: 'assets/items/work_gloves.webp', size: '512x512', aspect: '1:1', transparent: true, priority: 'B', reference: ['assets/items/'], fallback: 'icon:star', prompt: `a pair of sturdy yellow-and-blue work gloves sized for a small monster, game item icon, transparent background, no text. ${STYLE}` });
add({ id: 'ui.evo.challenge', name: '進化チャレンジの枠（光る問題パネル）', category: 'ui', screens: ['研究所：進化チャレンジ'], purpose: '1問チャレンジの演出', file: 'assets/ui/evo_challenge.webp', size: '1200x800', aspect: '3:2', priority: 'B', reference: ['assets/fx/evolve.webp'], fallback: 'icon:up', prompt: `a glowing question panel frame with light rays and sparkles, empty center, no text. ${STYLE}` });

// ---------------------------------------------------------------- 2026-12-07 pack (ChatGPT-made, converted by scripts/import_pack_assets.py)
// Registered so the asset docs list them as adopted. Screens use these paths directly (battle / board / invest / after-clear).
const V4 = {
  bosses: ['boss', 'ボス（初戦・再戦）', ['ボス戦']], battle_bg: ['background', 'ボス戦の背景', ['ボス戦']], fx: ['effect', 'ボス戦・進化・加入の演出', ['ボス戦', '研究所', '加入']],
  board: ['board-card', '5つの問いのボードの絵', ['課題解決ボード（5段階）']], invest: ['invest', '架空の事業モデル', ['投資のれんしゅう', '地域の変化ニュース']],
  company: ['company', '実在企業カードの一般的な技術イメージ（ロゴ・人物・商品なし）', ['ふりかえり：現実の会社', '図鑑：企業']],
  items: ['item', '装備・アイテム', ['装備・アイテム']], restore: ['region', '地域の解決前・解決後', ['ふりかえり', '地域の復旧']], 'link/scene': ['tech', 'ミラリンク技術の場面', ['図鑑：技術', '研究所：ミラリンク']], 'link/fx': ['effect', 'ミラリンク専用エフェクト', ['ボス戦のミラリンク']], icons: ['ui', '新UIアイコン', ['ボス戦', '投資', '学習記録']],
};
const V4DIR = new URL('../public/assets/v4/', import.meta.url);
for (const [dir, [category, label, screens]] of Object.entries(V4)) {
  if (!existsSync(new URL(dir + '/', V4DIR))) continue;
  for (const f of readdirSync(new URL(dir + '/', V4DIR)).filter((x) => x.endsWith('.webp')).sort()) {
    const id = f.replace(/\.webp$/, '');
    add({ id: `v4.${dir.replace('/', '.')}.${id}`, name: `${label}：${id}`, category, screens, purpose: '12/07パックの採用素材（正式原画の上書きなし・新しいパスに追加）', file: `assets/v4/${dir}/${f}`, size: '-', aspect: '-', priority: 'B', status: 'adopted', source: 'design/incoming/20261207_pack', reference: [], fallback: 'icon:star', prompt: '(ChatGPT made; adopted as is)' });
  }
}

// ---------------------------------------------------------------- 2026-12-07 事前学習「ミラモン投資タイムトラベル」・企業紹介（タイムトラベラー）
// MIRADAS「タイムトラベラー投資家！」の絵を差し込む枠。元の絵は Claude の作業環境から取得できなかった（公開サイトはネットワーク制限、
// Drive にはPDF・写真のみ）。ファイルを置けば自動で切り替わる。それまでは既存の正式素材を表示する。
const TT = [
  ['navigator', 'タイムトラベル案内役（タイムトラベラー投資家の案内役、またはタイムマシンに乗ったコインモン）', 'img:assets/monsters/coin.webp', '512x512', 'Coinmon (official reference) riding a small round time machine with clock gears and a glowing screen, waving, transparent background'],
  ['era1', '時代1：ミラタウンができたころ（家や店がどんどん建つ）', 'img:assets/regions/prologue.webp', '1280x720', 'an old-fashioned small fantasy town being built: scaffolds, new houses and shops, new power poles, people and small monsters working happily, sepia-tinted warm light'],
  ['era2', '時代2：大かんばつの年（川の水が半分・ひび割れた畑）', 'img:assets/v4/restore/aquavalley_before.webp', '1280x720', 'a drought year in a fantasy farm valley: cracked fields, a half-empty river, farmers looking at the sky, a water channel being guarded'],
  ['era3', '時代3：ロボットブーム（ロボットが売り切れ・行列）', 'img:assets/v4/link/scene/gear-tech.webp', '1280x720', 'a robot boom in a fantasy town: a crowded shop with a long queue for small helper robots, sold-out signs as icons only, a big factory with smoke, festive mood'],
  ['era4', '時代4：つながる時代（通信で町と町がつながる）', 'img:assets/v4/link/scene/link-tech.webp', '1280x720', 'towns connected by glowing communication lines and antennas, a clinic and a school using video screens, calm modern fantasy town'],
  ['company', '企業紹介：タイムトラベラーが「昔と今」をくらべる場面（企業ロゴ・人物写真なし）', 'icon:company', '1280x720', 'a time traveler character and children looking through a big round time window: on the left an old factory/farm, on the right a modern one with sensors and robots, no logos, no real people'],
];
for (const [id, name, fb, size, desc] of TT) add({
  id: `tt.${id}`, name: `事前学習・企業紹介：${name}`, category: 'invest', screens: ['事前学習（タイムトラベル）', '投資のれんしゅう', 'ふりかえり：現実の会社'],
  purpose: 'MIRADAS「タイムトラベラー投資家！」の絵（ユーザー所有）を優先して差し込む。無ければ ChatGPT で新規作成', file: `assets/tt/${id}.webp`, size, aspect: size === '512x512' ? '1:1' : '16:9', transparent: size === '512x512',
  reference: ['Google Drive「タイムトラベラー投資ゲーム」「タイムトラベラー投資_KEC様」（ユーザー所有の元素材）'], priority: 'A', fallback: fb, prompt: `${desc}. No text, no logos. ${STYLE}`,
});


// ---------------------------------------------------------------- 2026-12-08 v5 探究型RPG（新規の差し込み枠。v5 では新しい画像を作っていない）
// 今は既存の正式素材（ミラモン・人物）と CSS の図で表示している。ファイルを置くと自動で切り替わる（ミッションは実装済み、
// ほかの枠は登録のみ＝絵が届いた時点で画面に配置する）。
const MSN = JSON.parse(readFileSync(new URL('../design/v5-20261208/missions-slots.json', import.meta.url), 'utf8'));
for (const m of MSN) add({
  id: `v5.mission.${m.id}`, name: `専門ミッションの場面：${m.title}`, category: 'work-scene', screens: [m.kind === 'recruit' ? '仲間ミッション（加入）' : '進化ミッション'],
  purpose: 'ミッションの状況を1枚で伝える場面絵（今はミラモンの正式原画を表示）', file: `assets/v5/mission/${m.id}.webp`, size: '768x512', aspect: '3:2',
  reference: ['design/v5-20261208/MISSIONS_12.md', `public/assets/monsters/${m.mon}.webp（正式原画。形を変えない）`], priority: 'B', fallback: `img:assets/monsters/${m.mon}.webp`,
  prompt: `Scene for a kids' inquiry mission: the Miramon "${m.mon}" (use the official reference exactly, do not redesign) working on: ${m.story}. Calm, readable, one focal point. No text, no numbers. ${STYLE}`,
});
const V5Q = [
  ['s1.site.farm', '第1 聞きこみ：畑（水が来ない・人手不足）', 'img:assets/chars/npc_farmer.webp', 'a dry vegetable field with a farmer and an empty water channel'],
  ['s1.site.store', '第1 聞きこみ：倉庫（冷蔵室が小さい）', 'img:assets/chars/npc_manager.webp', 'a warehouse with a small cold room and many crates outside it'],
  ['s1.site.truck', '第1 聞きこみ：配送センター（トラック1台）', 'img:assets/chars/npc_driver.webp', 'a delivery center with one truck and a queue of boxes'],
  ['s1.site.market', '第1 聞きこみ：市場（形の悪い野菜）', 'img:assets/chars/npc_seller.webp', 'a market stall sorting good-looking and odd-shaped vegetables'],
  ['s1.site.home', '第1 聞きこみ：住民の家（買える量が少ない）', 'img:assets/chars/npc_grandma.webp', 'a family kitchen with a nearly empty basket'],
  ['s2.lab', '第2 水の実験（川・わき水・雨水、浄水の順番）', 'icon:drop', 'three glass jars of river water, spring water and rain water next to a simple filter setup (settle, sand, sterilize)'],
  ['s2.network', '第2 水の道（水源→浄水→タンク→管→家庭・畑・工場）', 'icon:drop', 'a valley water network seen from above: spring, purifier, tank, pipes to homes, fields and a small factory'],
  ['s3.forecast', '第3 天気予報とあしたの電気', 'icon:bolt', 'a mountain town weather forecast board (cloudy, windy in the evening) with a hospital, school, homes and a factory'],
  ['s3.grid', '第3 発電と蓄電（太陽・風・水・電池）', 'icon:bolt', 'solar panels, a wind turbine, a small hydro plant and a battery building connected to a town'],
  ['boss.s1.vines', 'ボス戦の目的：畑・倉庫・市場をふさぐツル', 'icon:leaf', 'thorny vines blocking a field, a warehouse door and a market stall; glowing points where they can be untied'],
  ['boss.s2.river', 'ボス戦の目的：にごった川がすみわたる', 'icon:drop', 'a river half muddy brown and half clear blue'],
  ['boss.s3.hospital', 'ボス戦の目的：嵐の中で病院の電気を守る', 'icon:bolt', 'a small hospital with lit windows on a stormy mountain night, power lines glowing'],
  ['research.news', '投資の調べ学習：ニュースを読むコインモン', 'img:assets/monsters/coin.webp', 'Coinmon (official reference) reading newspaper cards with plus and minus marks, a magnifying glass'],
];
for (const [id, name, fb, desc] of V5Q) add({
  id: `v5.${id}`, name, category: 'region', screens: ['探究ミッション（本部）', 'ボス戦', '投資の調べ学習'].filter((x) => (id.startsWith('boss') ? x === 'ボス戦' : id.startsWith('research') ? x === '投資の調べ学習' : x === '探究ミッション（本部）')),
  purpose: 'v5 探究ミッションの場面絵（今は既存の正式素材・アイコン・CSS の図で表示）', file: `assets/v5/${id.replace(/\./g, '_')}.webp`, size: '1024x576', aspect: '16:9',
  reference: ['design/v5-20261208/SPECS_V5.md'], priority: 'C', fallback: fb, prompt: `${desc}. No text, no numbers, no logos. ${STYLE}`,
});

// v6: stages 4–8, Gold City, ending (scripts/art-slots-v6.mjs)
addV6Slots(add, STYLE);
// v7: hero room, bond games, walking-map facilities (scripts/art-slots-v7.mjs)
addV7Slots(add, STYLE);

// required for the main flow (screens every player sees) vs. quality-up extras
const REQUIRED = new Set(['board-card', 'facility', 'background', 'monster-evolution', 'tech', 'item', 'ending', 'region', 'boss']);
for (const x of slots) x.need = REQUIRED.has(x.category) && x.priority !== 'C' ? 'required' : 'quality';

writeFileSync(new URL('../src/data/art-slots.json', import.meta.url), JSON.stringify({ schemaVersion: 1, style: STYLE, slots }, null, 1) + '\n');
// slim runtime copy for the UI (id → file + fallback) so prompts are not bundled into the game
writeFileSync(new URL('../src/data/art-slots.runtime.json', import.meta.url), JSON.stringify(Object.fromEntries(slots.map((s) => [s.id, [s.file, s.fallback]]))) + '\n');
console.log(`art slots: ${slots.length}`);
