// Asset request list for ChatGPT (A–J), generated from the art-slot registry so every request has a real save path
// and in-game slot. Run: node scripts/gen-asset-requests.mjs  (V3 = 2026-12-04 first list, V4 = after the pack intake)
import { readFileSync, writeFileSync } from 'node:fs';
const rd = (p) => JSON.parse(readFileSync(new URL(`../${p}`, import.meta.url), 'utf8'));
const { slots } = rd('src/data/art-slots.json');
const have = new Set(rd('src/data/available-assets.json'));
const scenes = Object.fromEntries(rd('src/data/work-scenes.json').scenes.map((w) => [w.id, w]));
const OUT = new URL('../design/integration-20261204/', import.meta.url);
const V = 'V4';
// notes from the 2026-12-04 pack intake (what was delivered, why it was not adopted, what to keep consistent)
const NOTE = {
  'card.map.sick': 'Expansion の board_icons/health は枠つきフラットアイコンで既存マップカードと画風が違うため不採用。既存カード（枠なし・紺の輪郭・セル塗り）にそろえて',
  'card.map.waste': '同上（board_icons/waste は不採用）', 'card.map.dark': '同上（board_icons/night_dark は不採用）',
  'tech.cure-link': 'Expansion の tech_diagrams（フラットな図解）は既存の技術図鑑のイラストと画風が違うため不採用。既存 8 枚と同じイラスト調で',
  'tech.cure-logi': '同上（tech_diagrams/cure-logi は不採用）',
  'bg.greenland.before': '簡単な図（Expansion comparison_diagrams）を「完成イメージ」の小枠だけで仮使用中。ステージ出発・結果画面の正式背景として引き続き必要',
  'bg.greenland.after': '同上', 'bg.aquavalley.before': '同上', 'bg.aquavalley.after': '同上', 'bg.voltmountain.before': '同上', 'bg.voltmountain.after': '同上',
  'work.logi.stage01': 'HQ Work 02（積み込みシーン）は二足歩行・青い目・黄色いスカーフで正式原画と不一致のため保留中。修正版なら四足・茶色の目・青いスカーフ・青い帽子と背中の荷物を正式原画どおりに',
  'fac.powerplant': 'Volt Facilities 第1弾に未収録（solar・wind・battery は採用済み）', 'fac.hydro': 'Volt Facilities 第1弾に未収録', 'fac.town': 'Volt Facilities 第1弾に未収録（夜の町）',
};

const CAT = [
  ['A', 'ミラモン12体の仕事・活躍シーン', (s) => s.category === 'work-scene'],
  ['B', '作業用スプライト', (s) => s.id.startsWith('sprite.')],
  ['C', '施設・設備', (s) => s.category === 'facility'],
  ['D', '課題解決前後の比較', (s) => /^bg\.(greenland|aquavalley|voltmountain)\.(before|after)$/.test(s.id)],
  ['E', 'ミラリンク・技術', (s) => s.category === 'tech' || s.id === 'bg.miralink'],
  ['F', '室内背景', (s) => ['bg.home', 'bg.lab', 'bg.shop', 'bg.delivery.inside'].includes(s.id)],
  ['G', 'ステージ背景', (s) => s.id.startsWith('diorama.') || s.category === 'region' || s.id === 'bg.worldmap'],
  ['H', '進化形態', (s) => s.category === 'monster-evolution'],
  ['I', 'ゲーム演出', (s) => s.category === 'effect' || s.category === 'ending' || s.id === 'reward.badge'],
  ['J', '課題解決ボード', (s) => s.category === 'board-card'],
];
// request-only rows (no in-game slot yet): kept from ASSET_REQUESTS_NEXT, marked as such
const EXTRA = [
  ['C', 'C-monitor', 'monitor.webp', 'assets/facilities/monitor.webp', '第2ステージ（見回り）', '768x768', 'yes', '—', '水道管のセンサーと見回り用の小屋', 'P3'],
  ['C', 'C-clinic', 'clinic.webp', 'assets/facilities/clinic.webp', '応用ミッション・第2ステージ', '768x768', 'yes', '—', '村の小さな診療所', 'P3'],
  ...['water_flow:水が流れる', 'cold_sparkle:冷気のきらめき', 'crop_grow:作物がのびる', 'truck_move:トラックが走る土ぼこり', 'power_spark:電気の火花', 'repair_spark:修理の火花', 'signal_wave:通信の波', 'scan_beam:見回りの光', 'heal_glow:いやしの光'].map((x) => {
    const [id, ja] = x.split(':');
    return ['I', `I-fx-${id}`, `fx_${id}.webp`, `assets/effects/fx_${id}.webp`, '結果「ミラモンのはたらき」', '512x256', 'yes', '—', `作業エフェクト：${ja}（重ねて使う）`, 'P2'];
  }),
];
const diffOf = (s) => {
  if (scenes[s.id]) return scenes[s.id].diff;
  const f = s.fallback ?? '';
  if (f.startsWith('img:')) return `今は ${f.slice(4)} で代用（そのファイルは上書きしない）`;
  if (f.startsWith('css:') || f.startsWith('svg:')) return '今は CSS・図形で代用';
  if (f.startsWith('icon:')) return '今はアイコンで代用';
  return '新規';
};
const pri = (s) => (s.category === 'work-scene' ? scenes[s.id].priority : { A: 'P1', B: 'P2', C: 'P3' }[s.priority] ?? 'P3');
const sceneOf = (s) => (scenes[s.id]?.scene ?? s.purpose ?? s.name) + (s.pose ? `／${s.pose}` : '');
const rows = [];
for (const [k, label, f] of CAT) for (const s of slots.filter(f)) {
  if (have.has(s.file)) continue;
  rows.push([k, s.id, s.file.split('/').pop(), `public/${s.file}`, (s.screens ?? []).join('・'), s.size, s.transparent ? 'yes' : 'no', (s.reference ?? []).join(' / '), sceneOf(s), pri(s), diffOf(s) + (NOTE[s.id] ? `／${NOTE[s.id]}` : ''), 'スロット登録済み（置けば自動で切り替わる）']);
}
for (const e of EXTRA) rows.push([e[0], e[1], e[2], `public/${e[3]}`, e[4], e[5], e[6], e[7], e[8], e[9], '新規', '依頼のみ（ゲーム内の差し込み先は未設定）']);
const HEAD = ['区分', '素材ID', 'ファイル名', '保存先', '使用画面', '解像度', '背景透過', '正式原画（参照・上書き禁止）', '描いてほしい動作・場面', '優先度', '既存素材との差分', '状態'];
const esc = (v) => (/[",\n]/.test(String(v)) ? `"${String(v).replace(/"/g, '""')}"` : String(v));
// split per group so each file stays around 30KB or less
const GROUPS = [['A', ['A']], ['BC', ['B', 'C']], ['DEFGHIJ', ['D', 'E', 'F', 'G', 'H', 'I', 'J']]];
for (const [g, ks] of GROUPS) writeFileSync(new URL(`ASSET_REQUESTS_${V}_${g}.csv`, OUT), '\ufeff' + [HEAD, ...rows.filter((r) => ks.includes(r[0]))].map((r) => r.map(esc).join(',')).join('\n') + '\n');
// prompts (English) for ChatGPT, separate so the CSV stays readable
for (const [g, ks] of GROUPS) {
  const ids = new Set(rows.filter((r) => ks.includes(r[0])).map((r) => r[1]));
  const prompts = slots.filter((s) => ids.has(s.id)).map((s) => ({ id: s.id, file: `public/${s.file}`, size: s.size, transparent: !!s.transparent, prompt: s.prompt.replace(/ Anime cel-shading.*$/, ' [STYLE]') }));
  writeFileSync(new URL(`ASSET_PROMPTS_${V}_${g}.json`, OUT), JSON.stringify({ STYLE: slots.length && rd('src/data/art-slots.json').style, prompts }, null, 1) + '\n');
}
let md = `# ASSET_REQUESTS_${V} — 次に ChatGPT が制作する画像（A〜J）\n\n生成：\`node scripts/gen-asset-requests.mjs\`（アートスロット登録から自動生成）。全項目は \`ASSET_REQUESTS_${V}_{A,BC,DEFGHIJ}.csv\`、英語の生成指示は \`ASSET_PROMPTS_${V}_*.json\`（[STYLE] は同じファイルの STYLE に置きかえる）。\n前回（V3・124件）からの変化は \`REQUESTS_V3_TO_${V}.csv\`。2026-12-04 に受け取った素材パックの判定は \`ASSET_INTAKE_REPORT_20261204.md\`。\n\n`;
md += '- 正式原画（public/assets/monsters/*.webp など）は**上書きしない**。新しい画像は「保存先」の新しいファイル名で置く。\n- 画像に文字・ロゴを入れない。実在企業のロゴ・写真はつくらない。\n- 置いたら `npm run assets:scan` で自動的に正式画像へ切り替わる（「状態」がスロット登録済みのもの）。\n\n';
md += '| 区分 | 件数 | P1 | P2 | P3 |\n|---|---|---|---|---|\n';
for (const [k, label] of CAT) { const r = rows.filter((x) => x[0] === k); md += `| ${k} ${label} | ${r.length} | ${r.filter((x) => x[9] === 'P1').length} | ${r.filter((x) => x[9] === 'P2').length} | ${r.filter((x) => x[9] === 'P3').length} |\n`; }
md += `| 合計 | ${rows.length} | ${rows.filter((x) => x[9] === 'P1').length} | ${rows.filter((x) => x[9] === 'P2').length} | ${rows.filter((x) => x[9] === 'P3').length} |\n\n`;
md += '## A の考え方（仕事シーン 16:9）\n- 「stageXX」＝ゲームで実際に行う行動（actions.json と1対1、22場面）。結果「ミラモンのはたらき」・現実世界への扉 p2・図鑑に出る。「mission」＝応用ミッションの結果（4場面）。\n- 図鑑用の代表シーン（10件）は、Work Roles パックの役割カード 12枚を図鑑・扉で使えたため**依頼を取り下げた**（同じものを作り直さない）。\n- 見本：HQ Work 01 のアグリモン収穫シーン（public/assets/work/agri_stage01.webp）。この品質・16:9・正式原画どおりの姿で。\n- 作業中の動きが分かること（立っているだけの紹介カードではない）。正式原画の顔・配色・体の比率・足の数・小物を変えない。\n\n';
md += '## P1（先に必要）\n| 素材ID | 保存先 | 解像度 | 透過 | 場面 |\n|---|---|---|---|---|\n';
for (const r of rows.filter((x) => x[9] === 'P1')) md += `| ${r[1]} | ${r[3]} | ${r[5]} | ${r[6]} | ${r[8]} |\n`;
// V3 → V4: which of the earlier requests were fulfilled or withdrawn
import { existsSync } from 'node:fs';
const prev = [];
for (const g of ['A', 'BC', 'DEFGHI']) {
  const f = new URL(`ASSET_REQUESTS_V3_${g}.csv`, OUT);
  if (existsSync(f)) for (const line of readFileSync(f, 'utf8').replace(/^\ufeff/, '').split('\n').slice(1)) if (line.trim()) prev.push(line.split(',').slice(0, 2));
}
const nowIds = new Set(rows.map((r) => r[1]));
const slotIds = new Set(slots.map((s) => s.id));
const diff = prev.map(([k, id]) => [k, id, nowIds.has(id) ? '継続' : slotIds.has(id) && have.has(slots.find((s) => s.id === id).file) ? '充足（採用済み）' : '取り下げ（役割カードで代替）']);
writeFileSync(new URL(`REQUESTS_V3_TO_${V}.csv`, OUT), '\ufeff' + [['区分', '素材ID', '状態'], ...diff].map((r) => r.map(esc).join(',')).join('\n') + '\n');
const cnt = (s) => diff.filter((d) => d[2] === s).length;
md += `\n## V3（124件）からの変化\n| 状態 | 件数 |\n|---|---|\n| 充足（採用済み） | ${cnt('充足（採用済み）')} |\n| 取り下げ（役割カードで代替） | ${cnt('取り下げ（役割カードで代替）')} |\n| 継続 | ${cnt('継続')} |\n| 新しく追加（J 課題解決ボード） | ${rows.filter((r) => r[0] === 'J').length} |\n`;
console.log('V3→V4', { filled: cnt('充足（採用済み）'), withdrawn: cnt('取り下げ（役割カードで代替）'), continuing: cnt('継続') });
writeFileSync(new URL(`ASSET_REQUESTS_${V}.md`, OUT), md);
console.log(`requests: ${rows.length}`, Object.fromEntries(CAT.map(([k]) => [k, rows.filter((x) => x[0] === k).length])));

// adopted (already in public/assets) — for "採用済み素材と不足素材の一覧"
const CATOF = (s) => (CAT.find(([, , f]) => f(s)) ?? ['その他'])[0];
const adopted = slots.filter((s) => have.has(s.file)).map((s) => [CATOF(s), s.id, `public/${s.file}`, s.category, (s.screens ?? []).join('・')]);
writeFileSync(new URL(`ADOPTED_ASSETS_${V}.csv`, OUT), '﻿' + [['区分', '素材ID', '保存先', 'カテゴリ', '使用画面'], ...adopted].map((r) => r.map(esc).join(',')).join('\n') + '\n');
const others = slots.filter((s) => !have.has(s.file) && CATOF(s) === 'その他');
const sum = {};
for (const s of others) sum[s.category] = (sum[s.category] ?? 0) + 1;
writeFileSync(new URL(`ASSET_COVERAGE_${V}.json`, OUT), JSON.stringify({ generatedFrom: 'src/data/art-slots.json + available-assets.json', slots: slots.length, adopted: adopted.length, missingInAtoI: rows.filter((r) => !r[1].startsWith('C-') && !r[1].startsWith('I-fx')).length, requestOnly: EXTRA.length, missingOtherCategories: sum, note: 'その他（表情差分・ミニゲーム部品・企業カードなど）は既存の ASSET_REQUESTS.md のまま。company.* は実在企業のロゴ・写真をつくらない方針のため依頼しない。' }, null, 1) + '\n');
console.log('adopted', adopted.length, 'other missing', sum);
