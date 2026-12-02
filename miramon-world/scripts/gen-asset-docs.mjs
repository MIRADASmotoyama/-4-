// Generates ASSET_REQUESTS.md and DESIGN_REQUESTS.md from src/data/art-slots.json (+ available-assets.json).
// Run: npm run assets:docs   (edit slot definitions in scripts/build-art-slots.mjs, then re-run)
import { readFileSync, writeFileSync, existsSync, mkdirSync, readdirSync, unlinkSync } from 'node:fs';

const root = new URL('../', import.meta.url);
const read = (p) => JSON.parse(readFileSync(new URL(p, root), 'utf8'));
const { slots, style } = read('src/data/art-slots.json');
const have = new Set(read('src/data/available-assets.json'));
const today = new Date().toISOString().slice(0, 10);

// screenshots that show the current placeholder for each kind of slot (artifacts/screenshots/after/)
const SHOT = [
  [/^card\.ev\./, '11a_board_sort.png'], [/^card\.map\./, '11b_board_map.png'], [/^card\.sol\./, '11c_board_plan.png'], [/^stake\./, 'board_3_stake.png'],
  [/^mon\./, '16_zukan.png'], [/^sprite\./, '10_greenland.png'], [/^face\./, '06_npc_talk.png'], [/^char\./, '16_zukan.png'],
  [/^bg\.home/, '03_letter.png'], [/^bg\.lab/, '05_starter.png'], [/^bg\.miralink/, '17_miralink.png'], [/^bg\.shop/, '19_shop.png'],
  [/^bg\.worldmap/, '09_worldmap.png'], [/^bg\.greenland/, '11d_board_review.png'], [/^bg\.aquavalley/, '21_stage2_plan.png'],
  [/^bg\.voltmountain/, '22_stage3_plan.png'], [/^bg\.delivery/, '07_repair.png'], [/^fac\./, '13_placement.png'], [/^item\./, '19_shop.png'],
  [/^tech\./, '16_zukan.png'], [/^reward\./, '14_success.png'], [/^mg\./, '07_repair.png'], [/^region\./, '09_worldmap.png'], [/^company\./, '16_zukan.png'],
];
const shotFor = (id) => (SHOT.find(([re]) => re.test(id)) ?? [null, '—'])[1];
const fallbackText = (fb) => fb.startsWith('img:') ? `既存画像 \`${fb.slice(4)}\` を代わりに表示` : fb.startsWith('icon:') ? `UIアイコン（${fb.slice(5)}）を表示` : fb.startsWith('css:') ? 'CSS/SVG で簡易表示' : fb === 'svg:procedural' ? 'SVG で描いた簡易図形' : fb;
const CAT = {
  'board-card': '課題解決ボードのカード絵', 'monster-evolution': 'ミラモン進化形（第2・第3形態）', sprite: '探索用スプライト（歩き・ちびキャラ）', expression: '表情差分',
  character: 'キャラクター追加ポーズ', background: '背景（室内・地域・ビフォーアフター）', facility: '施設イラスト（配置・実行画面）', item: 'アイテム・商品', tech: '技術図鑑・ミラリンク発見',
  ui: '報酬演出', minigame: 'ミニゲーム素材', region: '地域イラスト（ワールドマップ）', company: '企業図鑑',
};
const PRI = { A: 0, B: 1, C: 2 };
const isDone = (s) => have.has(s.file) || s.status === 'done';
const missing = slots.filter((s) => !isDone(s)).sort((a, b) => PRI[a.priority] - PRI[b.priority]);
const done = slots.filter(isDone);
const count = (p) => missing.filter((s) => s.priority === p).length;

let md = `# ASSET_REQUESTS — 画像素材の依頼一覧（ChatGPT 用）

> このファイルは \`npm run assets:docs\` で **自動生成** されます（元データ：\`scripts/build-art-slots.mjs\` → \`src/data/art-slots.json\`）。直接編集しないでください。
> 最終更新：${today}　／　登録スロット **${slots.length}件**：取得済み **${done.length}件**・未作成 **${missing.length}件**（優先度A ${count('A')}・B ${count('B')}・C ${count('C')}）

## 使い方
1. ChatGPT に「参考画像」（\`design/source-art/\`。キャラクター一覧シート・ミラモン一覧シート・各キャラ単体画像）と、下の **ChatGPT への指示** をそのまま渡して生成します。
2. できた画像を **保存先** のパス・ファイル名で \`public/assets/\` 以下に置きます（透過が必要なものは背景を透明にした PNG を WebP に変換）。
3. \`npm run assets:scan\`（\`npm run dev\` / \`npm run build\` でも自動実行）で検出され、画面の「イラスト準備中」の枠が自動で正式画像に切り替わります。コード変更は不要です。
4. 画像内の文字・数字は入れないでください（ゲームの正式データを UI 側で表示します）。

共通スタイル指示（すべての指示の末尾に付いています）：
> ${style}

---

## 1. 取得済みの素材（いま使っている画像）

| フォルダ | 枚数 |
|---|---|
`;
const byDir = {};
for (const f of [...have].filter((f) => /\.(webp|png|jpe?g)$/.test(f))) { const d = f.split('/').slice(0, -1).join('/'); (byDir[d] ??= []).push(f.split('/').pop()); }
for (const [d, fs] of Object.entries(byDir).sort()) md += `| \`public/${d}/\` | ${fs.length}枚 |\n`;
// ---- ChatGPT asset-pack import record (docs/asset-import/*.csv)
const imp = [];
for (const f of ['2026-11-30_batch_mapping.csv', '2026-11-30_p03_mapping.csv']) {
  const u = new URL(`docs/asset-import/${f}`, root);
  if (!existsSync(u)) continue;
  const rows = readFileSync(u, 'utf8').trim().split(/\r?\n/).slice(1).map((l) => l.split(','));
  for (const [id, target, slot] of rows) imp.push({ pack: f.includes('p03') ? 'AssetPack_03' : 'AssetPack_Batch', id, target, slot });
}
const slotPri = Object.fromEntries(slots.map((x) => [x.id, x.priority]));
const DIR = 'docs/asset-requests';
mkdirSync(new URL(`${DIR}/`, root), { recursive: true });
for (const f of readdirSync(new URL(`${DIR}/`, root))) unlinkSync(new URL(`${DIR}/${f}`, root));
const catFile = (c) => `${DIR}/${c}.md`;
md += `\n### 2026-11-30 ChatGPT 素材パックの取り込み結果\n\n`;
md += `- 候補 305 枚（Batch 239・03 66）から **${imp.length} 枠を新規に充足**（Batch ${imp.filter((x) => x.pack === 'AssetPack_Batch').length}・03 ${imp.filter((x) => x.pack === 'AssetPack_03').length}）。未使用の候補 ${305 - imp.length} 枚。優先度Aの残り ${missing.filter((x) => x.priority === 'A').length} 枠。\n`;
md += `- 進化形：第2形態 7（テックギア＋2026-12-02 正式原画準拠の6体：アグリード・ボルティア・ロジダッシュ・アクアリオ・シードリア・フリザード、比較図 \`docs/asset-import/2026-12-02_evolution01_comparison.jpg\`）、第3形態 4（テック・アグリ・ロジ・アクア）。未制作：第2形態 dro・gear・coin・cure・link、第3形態 ener・seed・dro・friz・gear・coin・cure・link。\n`;
md += `- 割当の一覧：\`${DIR}/import_2026-11-30.md\`（元データ \`docs/asset-import/*.csv\`）\n\n`;
let im = `# 2026-11-30 素材パックの割当表（${imp.length}件）\n\n| 枠ID | 優先 | 素材ID（パック） | 保存先 |\n|---|---|---|---|\n`;
for (const x of imp) im += `| \`${x.slot}\` | ${slotPri[x.slot] ?? ''} | \`${x.id}\`（${x.pack}） | \`${x.target}\` |\n`;
writeFileSync(new URL(`${DIR}/import_2026-11-30.md`, root), im);

md += `---\n\n## 2. 不足している素材（${missing.length}件）\n\n`;
md += `詳しい指示（使う画面・用途・参考画像・ChatGPT への指示文）はカテゴリ別のファイルにあります。表計算ソフトで編集したい場合は \`${DIR}/missing.csv\`（1行＝1枠）を使ってください。\n\n`;
md += `| カテゴリ | 件数（A/B/C） | 詳細ファイル |\n|---|---|---|\n`;
for (const cat of Object.keys(CAT)) {
  const list = missing.filter((x) => x.category === cat);
  if (!list.length) continue;
  md += `| ${CAT[cat]} | ${list.length}（${['A', 'B', 'C'].map((p) => list.filter((x) => x.priority === p).length).join('/')}） | \`${catFile(cat)}\` |\n`;
}
md += `\n### 優先度A（まず作ってほしいもの）\n\n| ID | 名前 | 保存先 | サイズ・透過 |\n|---|---|---|---|\n`;
for (const x of missing.filter((y) => y.priority === 'A')) md += `| \`${x.id}\` | ${x.name} | \`public/${x.file}\` | ${x.size}${x.transparent ? '・透過' : ''} |\n`;

let n = 0;
const csvq = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;
let csv = '﻿id,priority,category,name,screens,purpose,target_path,size,aspect,transparent,pose,reference,current_placeholder,prompt\n';
for (const cat of Object.keys(CAT)) {
  const list = missing.filter((x) => x.category === cat);
  if (!list.length) continue;
  let cm = `# ${CAT[cat]}（不足 ${list.length}件）\n\n> 自動生成（\`npm run assets:docs\`）。一覧は \`ASSET_REQUESTS.md\`。共通スタイル指示は各指示文の末尾に含まれています。\n\n`;
  for (const x of list) {
    n++;
    const dir = x.file.split('/').slice(0, -1).join('/');
    cm += `## ${x.priority}-${String(n).padStart(3, '0')}　${x.name}\n\n`;
    cm += `- ID：\`${x.id}\`　優先度：${x.priority}\n- 使う画面：${x.screens.join('、')}\n- 用途：${x.purpose}\n- 保存先：\`public/${dir}/\` ファイル名 \`${x.file.split('/').pop()}\`\n`;
    cm += `- 解像度：${x.size}　縦横比：${x.aspect}　透過：${x.transparent ? '必要' : '不要'}${x.pose ? `\n- ポーズ・表情：${x.pose}` : ''}\n`;
    cm += `- 参考画像：${(x.reference ?? []).map((r) => `\`${r}\``).join('、') || '—'}\n- 現在の仮表示：${fallbackText(x.fallback)}（画面例：\`artifacts/screenshots/after/${shotFor(x.id)}\`）\n\n`;
    cm += `\`\`\`text\n${x.prompt}\n\`\`\`\n\n`;
    csv += [x.id, x.priority, CAT[cat], x.name, x.screens.join(' / '), x.purpose, `public/${x.file}`, x.size, x.aspect, x.transparent ? 'yes' : 'no', x.pose ?? '', (x.reference ?? []).join(' / '), fallbackText(x.fallback), x.prompt].map(csvq).join(',') + '\n';
  }
  writeFileSync(new URL(catFile(cat), root), cm);
}
writeFileSync(new URL(`${DIR}/missing.csv`, root), csv);
md += `\n---\n\n## 3. 音声\nBGM/SE は WebAudio で合成（著作権フリー）。正式BGMを入れる場合は \`public/assets/audio/\` に置き \`src/core/audio.ts\` で差し替え。\n`;
writeFileSync(new URL('ASSET_REQUESTS.md', root), md);

// ---------------------------------------------------------------- DESIGN_REQUESTS.md (screen designs ChatGPT should make next)
const designDir = new URL('docs/design/2026-11-30/', root);
const ref = (f) => existsSync(new URL(f, designDir)) ? `\`docs/design/2026-11-30/${f}\`` : '（未提供）';
const screens = [
  ['室内背景（自宅・研究所・ミラリンク室・ミラマート）', 'CSS描画で代用中', ref('08_settings_and_interiors.jpg'), 'bg/home.jpg・bg/lab.jpg・bg/miralink.jpg・bg/shop.jpg（各1920×1080、中央〜右に UI パネルを置ける余白）。置けば自動で切り替わる。', 'A'],
  ['進化形（残り）', '第2形態はテックギアのみ、第3形態4体採用', '—', 'エネルモン第2・第3（他作品に似ないデザイン）、シードモン第3、各ミラモンの第2形態（第1形態と第3形態の中間）。1024×1024 透過、第1形態と同じ向き。', 'A'],
  ['課題解決ボード（6フェーズ）', '実装済み（デザイン01準拠）', ref('01_problem_board.png'), 'フェーズ1（情報の仕分け）・フェーズ3（関係者）・フェーズ5（仲間集め）・フェーズ6（6観点のふり返り）の画面デザイン案。現在は01の部品を流用して実装。', 'A'],
  ['配送センター修理（9ステップ）', '一部実装（調査→修理→お礼）', ref('02_delivery_center_sequence.png'), '「行く・調べる・手がかり・原因・ミラモン選択・部品で修理・配送・お礼・報酬」の各ステップの画面と、機械・部品の単体素材（mg.*）。', 'A'],
  ['図鑑・研究所・ミラリンク', '実装済み（フィルター・お気に入り・企業の架空/実在・装置と発見演出）', ref('03_zukan_lab_system.png'), '属性フィルター・お気に入り・進化段階・技術カード・企業カード（実在／架空の表示）を含む図鑑、研究所の装置画面、ミラリンク発見演出。', 'A'],
  ['グリーンランド食料プロジェクト（配置・実行・結果）', '実装済み（施設5種は素材パック採用）', ref('04_greenland_food_project.png'), '背景（解決前 bg/greenland_before.jpg・解決後 bg/greenland_after.jpg：1920×1080、中央下に施設を並べる余白）。アニメ用の水・作物・トラック単体素材（各256×256 透過）。', 'A'],
  ['共通UI（メニュー・もちもの・ノート・ショップ・設定・ワールドマップ・ステージ紹介・報酬）', '実装済み（ワールドマップの地図・地域イラストは素材待ち）', ref('05_common_ui.png'), '各画面の完成見本。ワールドマップはイラスト地図＋地域パネル（地域イラスト・課題・特徴・出会えるミラモン）。', 'A'],
  ['アクアバレー（第2ステージ）のプロジェクト画面', '施設の帯ジオラマ＋比較表を実装', '（未提供）', '背景 bg/aquavalley_before.jpg・after.jpg（1920×1080）、施設単体（わき水・浄水場・貯水・配水管・村：各768×768 透過、3/4見下ろし）。', 'A'],
  ['ボルトマウンテン（第3ステージ）のプロジェクト画面', '施設の帯ジオラマ＋時間帯グラフ＋比較表を実装', '（未提供）', '背景 bg/voltmountain_before.jpg・after.jpg（1920×1080、夜景）、施設単体（太陽光・水力・風力・蓄電・町：各768×768 透過）。', 'A'],
  ['報酬画面・エンディング', '実装済み（修了証つき）', ref('02_delivery_center_sequence.png'), 'クエストクリア時の経験値・ミラ・アイテム・新しい技術の表示（リボン・メダル・宝箱）。', 'B'],
];
let dm = `# DESIGN_REQUESTS — ChatGPT に依頼する画面デザイン・不足イラスト

> 役割分担（CLAUDE.md）：画面デザイン・イラストは ChatGPT、実装は Claude Code。Canva による生成は停止中。
> 最終更新：${today}（\`npm run assets:docs\` で再生成）。個別のイラスト素材の詳細指示は **ASSET_REQUESTS.md**（${missing.length}件）を参照。

## 1. 画面デザインの依頼

| 優先度 | 画面 | 現状 | 参考デザイン | 依頼内容 |
|---|---|---|---|---|
`;
for (const [name, now, r, ask, p] of screens) dm += `| ${p} | ${name} | ${now} | ${r} | ${ask} |\n`;
dm += `\n## 2. 画面に「イラスト準備中」と表示している主な場所\n\n| 画面 | 差し込み枠（アートスロット） | 件数 |\n|---|---|---|\n`;
const groups = {};
for (const s of missing) for (const sc of s.screens) (groups[sc] ??= []).push(s.id);
for (const [sc, ids] of Object.entries(groups).sort((a, b) => b[1].length - a[1].length).slice(0, 25)) dm += `| ${sc} | ${ids.slice(0, 6).map((i) => `\`${i}\``).join(' ')}${ids.length > 6 ? ' ほか' : ''} | ${ids.length} |\n`;
dm += `\n## 3. 優先度Aのイラスト（まず作ってほしいもの）\n\n`;
for (const s of missing.filter((x) => x.priority === 'A')) dm += `- **${s.name}** → \`public/${s.file}\`（${s.size}${s.transparent ? '・透過' : ''}）\n`;
dm += `\n## 4. 守ってほしいこと\n- 既存キャラクター（主人公・ミラ博士・NPC・ミラモン12体）の顔・配色・特徴を変えない。参考：\`design/source-art/\`\n- 画像の中に文字・数字・ロゴを入れない（UI はゲーム側で描画）。\n- 実在企業はロゴ・人物・商品を描かず、一般的な技術のイメージにする。\n- 戦闘・課金・ガチャを連想させる表現にしない。\n`;
writeFileSync(new URL('DESIGN_REQUESTS.md', root), dm);
console.log(`assets:docs → ASSET_REQUESTS.md (${missing.length} missing / ${done.length} done), DESIGN_REQUESTS.md`);
