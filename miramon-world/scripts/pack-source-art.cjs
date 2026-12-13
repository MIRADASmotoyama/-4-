// Packs the existing original character art for ChatGPT (reference sheets + originals zip).
// Run (with `npm run dev` or `npm run preview` NOT required — reads files directly):
//   node scripts/pack-source-art.cjs
// Output: design/source-art/{characters_sheet.png, monsters_sheet.png, places_sheet.png, miramon_source_art.zip, README.md}
const { chromium } = require('playwright');
const { execFileSync } = require('node:child_process');
const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const out = path.join(root, 'design', 'source-art');
fs.mkdirSync(out, { recursive: true });
const A = (p) => 'file://' + path.join(root, 'public', p);
const font = 'file://' + path.join(root, 'node_modules/@fontsource/m-plus-rounded-1c/900.css');
const monsters = JSON.parse(fs.readFileSync(path.join(root, 'src/data/monsters.json'), 'utf8')).monsters;

const people = [
  ['assets/chars/hero_boy.webp', '主人公（男の子）', '全身・赤ジャケット/茶髪はゲーム内で着せ替え'],
  ['assets/chars/hero_girl.webp', '主人公（女の子）', '全身'],
  ['assets/chars/boy_front.webp', '主人公 探索ちび（正面）', '2.5頭身'],
  ['assets/chars/boy_back.webp', '主人公 探索ちび（背面）', ''],
  ['assets/chars/boy_side.webp', '主人公 探索ちび（横）', ''],
  ['assets/chars/girl_front.webp', '主人公(女) ちび（正面）', ''],
  ['assets/chars/dr_mira.webp', 'ミラ博士', 'ミラモン研究所の所長'],
  ['assets/chars/npc_mother.webp', 'お母さん', 'キミの家族'],
  ['assets/chars/npc_clerk.webp', '店員のハナ', 'ミラマート'],
  ['assets/chars/npc_farmer.webp', '農家のゲンさん', 'ミラファーム'],
  ['assets/chars/npc_courier.webp', '配送係のソラ', '配送センター'],
  ['assets/chars/npc_assistant.webp', '助手のカイ', '研究所'],
  ['assets/chars/npc_farmerw.webp', '農家のミドリさん', 'グリーンランド'],
  ['assets/chars/npc_manager.webp', '農業会社のタケダさん', 'グリーンランド'],
  ['assets/chars/npc_driver.webp', '配送担当のアカネさん', 'グリーンランド'],
  ['assets/chars/npc_seller.webp', '市場のマルさん', 'グリーンランド'],
  ['assets/chars/npc_grandma.webp', 'ウメおばあちゃん', 'グリーンランド'],
  ['assets/chars/npc_researcher.webp', '環境研究者のシズク', 'グリーンランド'],
];
const mons = monsters.map((m) => [`assets/monsters/${m.id}.webp`, `No.${String(m.number).padStart(2, '0')} ${m.name}`, `${m.attribute}・第2形態 ${m.evolutions[1]?.name ?? ''}`]);
mons.push(['assets/monsters/tech_2.webp', 'テックギア（テックモン第2形態）', '正式採用済み（2026-11-30）']);
const places = ['house', 'lab', 'shop', 'farm', 'delivery', 'gate'].map((b) => [`assets/buildings/${b}.webp`, b, '3/4見下ろし']);
places.push(['assets/bg/title.jpg', 'タイトル背景', '色調の基準']);

const page = (title, items, cols, h) => `<!doctype html><html><head><meta charset="utf-8"><link rel="stylesheet" href="${font}">
<style>body{margin:0;font-family:'M PLUS Rounded 1c',sans-serif;background:#fff;color:#1d2b53;width:${cols * 300 + 40}px}
h1{margin:16px 20px 4px;font-size:30px} p{margin:0 20px 10px;font-size:15px;font-weight:800}
.g{display:grid;grid-template-columns:repeat(${cols},300px);gap:0;padding:0 20px 20px}
.c{border:2px solid #d8deea;margin:4px;border-radius:14px;padding:8px;text-align:center;background:#fff}
.c img{height:${h}px;max-width:100%;object-fit:contain}.n{font-size:17px;font-weight:900}.s{font-size:12px;font-weight:800;color:#5a6a90}.f{font-size:11px;color:#8a93ad}</style></head>
<body><h1>MIRAMON WORLD — ${title}</h1><p>既存の正式オリジナル画像（顔・配色・衣装を変えずに新しいポーズや進化形を描くときの参考）。画像内の文字はこのシート専用です。</p>
<div class="g">${items.map(([f, n, s]) => `<div class="c"><img src="${A(f)}"><div class="n">${n}</div><div class="s">${s}</div><div class="f">public/${f}</div></div>`).join('')}</div></body></html>`;

(async () => {
  const exe = fs.existsSync('/opt/pw-browsers/chromium') ? '/opt/pw-browsers/chromium' : undefined;
  const b = await chromium.launch(exe ? { executablePath: exe } : {});
  const p = await b.newPage({ viewport: { width: 1600, height: 900 }, deviceScaleFactor: 1 });
  for (const [name, title, items, cols, h] of [
    ['characters_sheet', 'キャラクター一覧', people, 6, 300],
    ['monsters_sheet', 'ミラモン一覧（第1形態＋採用済み進化形）', mons, 5, 240],
    ['places_sheet', '建物・背景', places, 4, 220],
  ]) {
    const html = path.join(out, `.${name}.html`);
    fs.writeFileSync(html, page(title, items, cols, h));
    await p.goto('file://' + html);
    await p.waitForTimeout(600);
    await p.screenshot({ path: path.join(out, `${name}.png`), fullPage: true });
    fs.unlinkSync(html);
  }
  await b.close();
  const zip = path.join(out, 'miramon_source_art.zip');
  if (fs.existsSync(zip)) fs.unlinkSync(zip);
  const files = [...people, ...mons, ...places].map(([f]) => path.join('public', f));
  execFileSync('zip', ['-q', '-j', zip, ...files, path.join(out, 'characters_sheet.png'), path.join(out, 'monsters_sheet.png'), path.join(out, 'places_sheet.png')], { cwd: root });
  console.log('source art packed →', path.relative(root, out));
})();
