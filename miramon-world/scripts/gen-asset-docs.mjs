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
  effect: '演出（技術発見・進化・クリア）', ending: 'エンディング', 'work-scene': 'ミラモンの仕事・活躍シーン（12体×3）', boss: 'ボス（v6 第4〜8）',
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
for (const f of ['2026-11-30_batch_mapping.csv', '2026-11-30_p03_mapping.csv', '2026-12-02_stage02_facilities_mapping.csv']) {
  const u = new URL(`docs/asset-import/${f}`, root);
  if (!existsSync(u)) continue;
  const rows = readFileSync(u, 'utf8').trim().split(/\r?\n/).slice(1).map((l) => l.split(','));
  for (const [id, target, slot] of rows) imp.push({ pack: f.includes('p03') ? 'AssetPack_03' : f.includes('stage02') ? 'Stage02_Facilities_20261202' : 'AssetPack_Batch', id, target, slot });
}
const slotPri = Object.fromEntries(slots.map((x) => [x.id, x.priority]));
const DIR = 'docs/asset-requests';
mkdirSync(new URL(`${DIR}/`, root), { recursive: true });
for (const f of readdirSync(new URL(`${DIR}/`, root))) unlinkSync(new URL(`${DIR}/${f}`, root));
const catFile = (c) => `${DIR}/${c}.md`;
md += `\n### 2026-11-30 ChatGPT 素材パックの取り込み結果\n\n`;
md += `- 候補 305 枚（Batch 239・03 66）から **${imp.filter((x) => x.pack !== 'Stage02_Facilities_20261202').length} 枠を新規に充足**（Batch ${imp.filter((x) => x.pack === 'AssetPack_Batch').length}・03 ${imp.filter((x) => x.pack === 'AssetPack_03').length}）。未使用の候補 ${305 - imp.filter((x) => x.pack !== 'Stage02_Facilities_20261202').length} 枚。2026-12-02：アクアバレー施設 ${imp.filter((x) => x.pack === 'Stage02_Facilities_20261202').length} 点（わき水・水道管・貯水タンク・村）を採用し、第2ステージの「水の流れ」ジオラマに配置。優先度Aの残り ${missing.filter((x) => x.priority === 'A').length} 枠。\n`;
md += `- 進化形：第2形態 7（テックギア＋2026-12-02 正式原画準拠の6体：アグリード・ボルティア・ロジダッシュ・アクアリオ・シードリア・フリザード、比較図 \`docs/asset-import/2026-12-02_evolution01_comparison.jpg\`）、第3形態 4（テック・アグリ・ロジ・アクア）。未制作：第2形態 dro・gear・coin・cure・link、第3形態 ener・seed・dro・friz・gear・coin・cure・link。\n`;
md += `- 割当の一覧：\`${DIR}/import_2026-11-30.md\`（元データ \`docs/asset-import/*.csv\`）\n\n`;
let im = `# 2026-11-30 素材パックの割当表（${imp.length}件）\n\n| 枠ID | 優先 | 素材ID（パック） | 保存先 |\n|---|---|---|---|\n`;
for (const x of imp) im += `| \`${x.slot}\` | ${slotPri[x.slot] ?? ''} | \`${x.id}\`（${x.pack}） | \`${x.target}\` |\n`;
writeFileSync(new URL(`${DIR}/import_2026-11-30.md`, root), im);

md += `---\n\n## 2. 不足している素材（${missing.length}件：必須 ${missing.filter((x) => x.need === 'required').length}・追加 ${missing.filter((x) => x.need === 'quality').length}）\n\n`;
md += `- 次に作るものの一覧（グループ別・必須/追加・枚数・サイズ・保存先・参考）：\`${DIR}/production_plan.md\`\n- 全枠の登録一覧（反映済み＋不足）：\`${DIR}/registry.csv\`・\`${DIR}/registry.json\`（ファイル名・保存先・解像度・縦横比・透過・指示文）\n- ChatGPT が作った候補 311枚（パック305＋進化6）の使用状況：\`${DIR}/candidates_status.csv\`\n\n`;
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
  const head = `# ${CAT[cat]}（不足 ${list.length}件）\n\n> 自動生成（\`npm run assets:docs\`）。一覧は \`ASSET_REQUESTS.md\`。共通スタイル指示は各指示文の末尾に含まれています。\n\n`;
  const parts = [''];
  let cm = '';
  for (const x of list) {
    n++;
    if (Buffer.byteLength(cm) > 25000) { parts.push(cm); cm = ''; }
    const dir = x.file.split('/').slice(0, -1).join('/');
    cm += `## ${x.priority}-${String(n).padStart(3, '0')}　${x.name}\n\n`;
    cm += `- ID：\`${x.id}\`　優先度：${x.priority}\n- 使う画面：${x.screens.join('、')}\n- 用途：${x.purpose}\n- 保存先：\`public/${dir}/\` ファイル名 \`${x.file.split('/').pop()}\`\n`;
    cm += `- 解像度：${x.size}　縦横比：${x.aspect}　透過：${x.transparent ? '必要' : '不要'}${x.pose ? `\n- ポーズ・表情：${x.pose}` : ''}\n`;
    cm += `- 参考画像：${(x.reference ?? []).map((r) => `\`${r}\``).join('、') || '—'}\n- 現在の仮表示：${fallbackText(x.fallback)}（画面例：\`artifacts/screenshots/after/${shotFor(x.id)}\`）\n\n`;
    cm += `\`\`\`text\n${x.prompt}\n\`\`\`\n\n`;
    csv += [x.id, x.priority, CAT[cat], x.name, x.screens.join(' / '), x.purpose, `public/${x.file}`, x.size, x.aspect, x.transparent ? 'yes' : 'no', x.pose ?? '', (x.reference ?? []).join(' / '), fallbackText(x.fallback), x.prompt].map(csvq).join(',') + '\n';
  }
  parts.push(cm);
  const chunks = parts.filter(Boolean);
  // keep each file around 30KB or less (CLAUDE.md): split long categories into _part files with a small index
  if (chunks.length === 1) writeFileSync(new URL(catFile(cat), root), head + chunks[0]);
  else {
    chunks.forEach((c, i) => writeFileSync(new URL(`${DIR}/${cat}_part${i + 1}.md`, root), `${head.replace('）\n', `）その${i + 1}\n`)}${c}`));
    writeFileSync(new URL(catFile(cat), root), `${head}${chunks.map((_, i) => `- \`${DIR}/${cat}_part${i + 1}.md\`\n`).join('')}`);
  }
}
writeFileSync(new URL(`${DIR}/missing.csv`, root), csv);
// ---- full registry (filled + missing) as CSV and JSON
const filledBy = Object.fromEntries(imp.map((x) => [x.slot, `${x.pack}:${x.id}`]));
const evo2 = ['agri', 'ener', 'logi', 'aqua', 'seed', 'friz'];
for (const m of evo2) filledBy[`mon.${m}.2`] = `OfficialStyle_Evolution_01:${m}_2`;
filledBy['mon.tech.2'] = 'Canva（2026-11-29、正式採用）';
const NEED = { required: '必須（本編の画面）', quality: '追加（完成度向上）' };
const reg = slots.map((x) => ({ id: x.id, status: isDone(x) ? 'filled' : 'missing', need: x.need, priority: x.priority, category: CAT[x.category] ?? x.category, name: x.name, file_name: x.file.split('/').pop(), save_path: `public/${x.file}`, size: x.size, aspect: x.aspect, transparent: !!x.transparent, pose: x.pose ?? '', screens: x.screens, purpose: x.purpose, reference: x.reference ?? [], filled_by: filledBy[x.id] ?? (isDone(x) ? '既存' : ''), prompt: x.prompt }));
writeFileSync(new URL(`${DIR}/registry.json`, root), JSON.stringify({ updated: today, style, slots: reg }, null, 1));
let rc = '﻿id,status,need,priority,category,name,file_name,save_path,size,aspect,transparent,filled_by\n';
for (const r of reg) rc += [r.id, r.status, NEED[r.need], r.priority, r.category, r.name, r.file_name, r.save_path, r.size, r.aspect, r.transparent ? 'yes' : 'no', r.filled_by].map(csvq).join(',') + '\n';
writeFileSync(new URL(`${DIR}/registry.csv`, root), rc);
// ---- status of every ChatGPT candidate (305 + evolution)
const candU = new URL('docs/asset-import/candidates_all.csv', root);
let candUsed = 0, candTotal = 0;
if (existsSync(candU)) {
  const usedBy = Object.fromEntries(imp.map((x) => [`${x.pack}:${x.id}`, x.slot]));
  for (const m of evo2) usedBy[`OfficialStyle_Evolution_01:${m}_2`] = `mon.${m}.2`;
  let cc = '﻿pack,id,label_ja,category,size,status,used_for_slot\n';
  for (const line of readFileSync(candU, 'utf8').trim().split(/\r?\n/).slice(1)) {
    const [pack, id, label, cat, size] = line.split(',');
    const slot = usedBy[`${pack}:${id}`] ?? '';
    candTotal++; if (slot) candUsed++;
    cc += [pack, id, label, cat, size, slot ? 'used' : 'unused', slot].map(csvq).join(',') + '\n';
  }
  writeFileSync(new URL(`${DIR}/candidates_status.csv`, root), cc);
}
// ---- production plan by group (what ChatGPT should make next)
const GROUPS = [
  ['ミラモンの残りの進化形態', (x) => x.category === 'monster-evolution', '第1形態と同じ向き・全身・透過。第2は第1と第3の中間、第3は大きく堂々と（顔・配色・特徴を維持）', 'part2_monsters の原画と monsters_sheet.png'],
  ['第2・3ステージのジオラマ背景', (x) => x.id.startsWith('diorama.'), '横長パノラマ・下部に施設を並べる平地', 'part3 の 21_s2_result / 31_s3_result'],
  ['各ステージの施設・設備', (x) => x.category === 'facility', '3/4見下ろし・既存の建物と同じ画風・透過', 'part2b の buildings と facilities'],
  ['課題解決ボードの不足イラスト', (x) => x.category === 'board-card', 'カード用アイコン・読みやすい単純な構図', 'docs/design/2026-11-30/01_problem_board.png と取り込み済みカード'],
  ['室内背景（自宅・研究所・ミラリンク装置・ショップ）', (x) => ['bg.home', 'bg.lab', 'bg.miralink', 'bg.shop'].includes(x.id), '1920×1080・UIを置く余白・キャラなし', 'part3 の 03_letter / 05_starter / 17_miralink / 19_shop'],
  ['ワールドマップ・地域イラスト', (x) => x.id === 'bg.worldmap' || x.category === 'region', '文字なしのイラスト地図・地域ごとの一枚絵', 'part3 の 04_worldmap'],
  ['解決前後の世界（背景）', (x) => /^bg\.(greenland|aquavalley|voltmountain)\./.test(x.id) || x.id === 'bg.delivery.inside', '1920×1080・解決前と後で同じ構図', 'part3 の 13_s1_restored など'],
  ['主人公・NPC・ミラモンの歩行スプライト', (x) => x.category === 'sprite', '4方向×4コマのシート・2.5頭身・同じ縮尺', 'part2b の boy_front/back/side と characters_sheet.png'],
  ['表情差分（NPC・主人公・ミラモン）', (x) => x.category === 'expression', 'バストアップ・喜/困/驚(/考)', 'part2b の characters'],
  ['ミニゲーム素材', (x) => x.category === 'minigame', '部品単体・透過', 'part3 の 02_delivery_steps・07_repair'],
  ['アイテム・報酬', (x) => x.category === 'item' || x.category === 'ui', '256px アイコン・透過', 'part2b の items'],
  ['技術・企業', (x) => x.category === 'tech' || x.category === 'company', '技術の様子が分かる一枚絵（実在企業はロゴ・人物・商品なし）', 'part3 の zukan 技術・企業タブ'],
  ['技術発見・進化・クリアの演出', (x) => x.category === 'effect', '透過オーバーレイ', 'part3 の 17_miralink・18_evolution・03_reward'],
  ['エンディング画像', (x) => x.category === 'ending', '一枚絵・修了証の台紙', 'part3 の 40_ending_1〜5'],
  ['キャラクター追加ポーズ', (x) => x.category === 'character', '透過・既存キャラと同じ画風', 'part2b'],
];
let pl = `# 制作計画（ChatGPT で次に作る素材）— ${today}\n\n> 自動生成（\`npm run assets:docs\`）。詳細な指示は各カテゴリのファイル、全件は \`registry.csv\` / \`registry.json\`。\n> **必須**＝本編で必ず通る画面に出る素材、**追加**＝完成度を高める素材（なくても進行できる）。\n\n`;
pl += `| グループ | 不足（必須/追加） | 保存先フォルダ | サイズ | 画風・条件 | 参考 |\n|---|---|---|---|---|---|\n`;
for (const [g, f, styleNote, ref] of GROUPS) {
  const list = missing.filter(f);
  if (!list.length) { pl += `| ${g} | 0（すべて反映済み） | | | | |\n`; continue; }
  const dirs = [...new Set(list.map((x) => `public/${x.file.split('/').slice(0, -1).join('/')}/`))].join(' ');
  const sizes = [...new Set(list.map((x) => x.size))].slice(0, 3).join(' / ');
  pl += `| ${g} | ${list.length}（${list.filter((x) => x.need === 'required').length}/${list.filter((x) => x.need === 'quality').length}） | ${dirs} | ${sizes} | ${styleNote} | ${ref} |\n`;
}
pl += `\n## グループ別の不足一覧\n`;
for (const [g, f] of GROUPS) {
  const list = missing.filter(f);
  if (!list.length) continue;
  pl += `\n### ${g}（${list.length}）\n\n| 区分 | 優先 | ID | 名前 | 保存先 | サイズ・透過 |\n|---|---|---|---|---|---|\n`;
  for (const x of list) pl += `| ${x.need === 'required' ? '必須' : '追加'} | ${x.priority} | \`${x.id}\` | ${x.name} | \`public/${x.file}\` | ${x.size}${x.transparent ? '・透過' : ''} |\n`;
}
writeFileSync(new URL(`${DIR}/production_plan.md`, root), pl);

md += `\n---\n\n## 3. 音声\nBGM/SE は WebAudio で合成（著作権フリー）。正式BGMを入れる場合は \`public/assets/audio/\` に置き \`src/core/audio.ts\` で差し替え。\n`;
writeFileSync(new URL('ASSET_REQUESTS.md', root), md);

// ---------------------------------------------------------------- DESIGN_REQUESTS.md (screen designs ChatGPT should make next)
const designDir = new URL('docs/design/2026-11-30/', root);
const ref = (f) => existsSync(new URL(f, designDir)) ? `\`docs/design/2026-11-30/${f}\`` : '（未提供）';
const screens = [
  ['第2・3ステージの探索マップ', '第1ステージと同じ建物素材（本部テント・お店・ゲート）を流用しており見た目が似ている', '（未提供）', '地域らしさが出る建物・小物（アクアバレー：水車小屋・井戸・橋／ボルトマウンテン：鉱山小屋・送電鉄塔・山小屋）。各768×768 透過、3/4見下ろし。part3a の 13・14 を参照。', 'A'],
  ['室内背景（自宅・研究所・ミラリンク室・ミラマート）', 'CSS描画で代用中', ref('08_settings_and_interiors.jpg'), 'bg/home.jpg・bg/lab.jpg・bg/miralink.jpg・bg/shop.jpg（各1920×1080、中央〜右に UI パネルを置ける余白）。置けば自動で切り替わる。', 'A'],
  ['進化形（残り）', '第2形態はテックギアのみ、第3形態4体採用', '—', 'エネルモン第2・第3（他作品に似ないデザイン）、シードモン第3、各ミラモンの第2形態（第1形態と第3形態の中間）。1024×1024 透過、第1形態と同じ向き。', 'A'],
  ['課題解決ボード（6フェーズ）', '実装済み（デザイン01準拠）', ref('01_problem_board.png'), 'フェーズ1（情報の仕分け）・フェーズ3（関係者）・フェーズ5（仲間集め）・フェーズ6（6観点のふり返り）の画面デザイン案。現在は01の部品を流用して実装。', 'A'],
  ['配送センター修理（9ステップ）', '一部実装（調査→修理→お礼）', ref('02_delivery_center_sequence.png'), '「行く・調べる・手がかり・原因・ミラモン選択・部品で修理・配送・お礼・報酬」の各ステップの画面と、機械・部品の単体素材（mg.*）。', 'A'],
  ['図鑑・研究所・ミラリンク', '実装済み（フィルター・お気に入り・企業の架空/実在・装置と発見演出）', ref('03_zukan_lab_system.png'), '属性フィルター・お気に入り・進化段階・技術カード・企業カード（実在／架空の表示）を含む図鑑、研究所の装置画面、ミラリンク発見演出。', 'A'],
  ['グリーンランド食料プロジェクト（配置・実行・結果）', '実装済み（施設5種は素材パック採用）', ref('04_greenland_food_project.png'), '背景（解決前 bg/greenland_before.jpg・解決後 bg/greenland_after.jpg：1920×1080、中央下に施設を並べる余白）。アニメ用の水・作物・トラック単体素材（各256×256 透過）。', 'A'],
  ['共通UI（メニュー・もちもの・ノート・ショップ・設定・ワールドマップ・ステージ紹介・報酬）', '実装済み（ワールドマップの地図・地域イラストは素材待ち）', ref('05_common_ui.png'), '各画面の完成見本。ワールドマップはイラスト地図＋地域パネル（地域イラスト・課題・特徴・出会えるミラモン）。', 'A'],
  ['アクアバレー（第2ステージ）のプロジェクト画面', '2026-12-02：施設4点（わき水・水道管・貯水タンク・村）採用、水の流れジオラマを実装', '（未提供）', '残り：ジオラマ背景 bg/diorama_stage02.jpg（2400×420、下部に施設を並べる平地、施設は焼き込まない）、解決前後の背景 bg/aquavalley_before.jpg・after.jpg（1920×1080、同じ構図）。', 'A'],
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
