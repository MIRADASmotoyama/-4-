// V5 asset request list (2026-12-04 next-gen RPG redesign). Carries the V4 list (114) forward, re-prioritizes it for the
// new prologue → stage 1 flow, and adds K = new slots of the redesign. V4 files stay as they were (reproducible).
// Run: node scripts/gen-asset-requests-v5.mjs
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
const root = new URL('../', import.meta.url);
const rd = (p) => readFileSync(new URL(p, root), 'utf8');
const { slots, style } = JSON.parse(rd('src/data/art-slots.json'));
const have = new Set(JSON.parse(rd('src/data/available-assets.json')));
const V4 = 'design/integration-20261204/';
const OUT = new URL('design/next-gen/', root);
mkdirSync(OUT, { recursive: true });

function parseCsv(text) {
  const rows = []; let row = []; let cur = ''; let q = false;
  text = text.replace(/^﻿/, '');
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (q) { if (c === '"') { if (text[i + 1] === '"') { cur += '"'; i++; } else q = false; } else cur += c; }
    else if (c === '"') q = true;
    else if (c === ',') { row.push(cur); cur = ''; }
    else if (c === '\n') { row.push(cur); rows.push(row); row = []; cur = ''; }
    else cur += c;
  }
  if (cur || row.length) { row.push(cur); rows.push(row); }
  return rows;
}
const esc = (v) => (/[",\n]/.test(String(v)) ? `"${String(v).replace(/"/g, '""')}"` : String(v));

// ---- V4 rows (114), re-prioritized
const HEAD = ['区分', '素材ID', 'ファイル名', '保存先', '使用画面', '解像度', '背景透過', '正式原画（参照・上書き禁止）', '描いてほしい動作・場面', '優先度V4', '優先度V5', 'V5での変更理由', '既存素材との差分', '状態'];
const v4 = [];
for (const g of ['A', 'BC', 'DEFGHIJ']) v4.push(...parseCsv(rd(`${V4}ASSET_REQUESTS_V4_${g}.csv`)).slice(1).filter((r) => r.length > 5));
// V5 policy: the scenes every new player sees first (prologue → stage 1 minimal plans) come first
const UP = {
  'work.aqua.stage01': '第1ステージの最小構成（相棒＋1体）で最も多く使われる水の仕事',
  'work.ener.stage01': '改修でエネモンの第1ステージの仕事を「電動ポンプで水をくみ上げる」に変更。場面を差しかえて依頼（冷蔵の補助ではなく、ポンプ）',
  'work.friz.stage01': 'ロジモン相棒の最小構成で必須。課題解決バトルの加入後すぐに見る',
  'work.logi.stage01': '物流重視の作戦で表示。旧HQ Work 02 は正式原画との不一致のため引き続き保留（作り直しを依頼）',
  'bg.aquavalley.before': '改修でアクアバレーを「砂漠の谷」に変更（地図の地面は実装済み）。背景も砂漠で依頼',
  'bg.aquavalley.after': '【12/06変更】解決後も砂漠のまま。水路・貯水池・水路ぞいの小さな畑・村の井戸が整う（地域全体を緑にしない）',
  'bg.voltmountain.before': '改修でボルトマウンテンを「雪山」に変更（地図の地面は実装済み）',
  'bg.voltmountain.after': '【12/06変更】電力不足（暗い窓・消えた街灯・止まった設備）→ 復旧（明かり・稼働する発電設備）で表す',
};
const DOWN = (id) => (/^work\.\w+\.mission/.test(id) ? '応用ミッションはクリア後の要素のため後回し' : null);
const SCENE_FIX = {
  'work.ener.stage01': '電動ポンプに電気を送り、井戸から畑へ水をくみ上げている（水があふれ出るパイプ・畑へ流れる水）',
  'bg.aquavalley.before': '砂漠の谷：砂色の地面・ひび割れ・細くにごった川・もれる水道管・水がめを持つ村人',
  'bg.aquavalley.after': '同じ砂漠の谷（緑にしない）：動いている浄水場・石の水路を流れるすんだ水・満水の貯水池・水路ぞいだけの小さな畑・井戸で水をくむ村人',
  'bg.voltmountain.before': '雪山の町の夜・電力不足：屋根と針葉樹に雪・暗い窓・消えた街灯・止まった古い発電所',
  'bg.voltmountain.after': '同じ雪山の町の夜・復旧後：窓と街灯に明かり・動く発電所・回る風車・雪の斜面の太陽光パネルと蓄電小屋',
};
const rows = [];
for (const r of v4) {
  const [k, id, file, path, screens, size, tr, ref, scene, p4, diff, state] = r;
  const slot = slots.find((s) => s.id === id);
  if (slot && have.has(slot.file)) continue; // delivered since V4
  let p5 = p4; let why = '';
  if (UP[id]) { p5 = 'P1'; why = UP[id]; }
  else if (DOWN(id) && p4 !== 'P3') { p5 = 'P3'; why = DOWN(id); }
  rows.push([k, id, file, path, screens, size, tr, ref, SCENE_FIX[id] ?? scene, p4, p5, why || '変更なし', diff, state]);
}
// ---- K: new slots added by the redesign (registered in scripts/build-art-slots.mjs, wired or ready to wire)
const NEW = slots.filter((s) => /^(scene\.prologue\.|icon\.local\.|bg\.recruit\.|ui\.knowledge\.|ui\.evo\.)/.test(s.id) && !have.has(s.file));
const WIRED = (id) => (id.startsWith('icon.local.') || id.startsWith('scene.prologue.') ? 'スロット登録済み・画面に接続済み（置けば自動で切り替わる）' : 'スロット登録済み・画面への接続は素材が届いてから');
for (const s of NEW) rows.push(['K', s.id, s.file.split('/').pop(), `public/${s.file}`, (s.screens ?? []).join('・'), s.size, s.transparent ? 'yes' : 'no', (s.reference ?? []).join(' / '), s.name, '—', { A: 'P1', B: 'P2', C: 'P3' }[s.priority] ?? 'P2', '次世代RPG改修で新しく必要になった', s.fallback.startsWith('img:') ? `今は ${s.fallback.slice(4)} で代用（上書きしない）` : '今はアイコンで代用', WIRED(s.id)]);

const GROUPS = [['A', ['A']], ['BC', ['B', 'C']], ['DEFGHIJ', ['D', 'E', 'F', 'G', 'H', 'I', 'J']], ['K', ['K']]];
for (const [g, ks] of GROUPS) writeFileSync(new URL(`ASSET_REQUESTS_V5_${g}.csv`, OUT), '﻿' + [HEAD, ...rows.filter((r) => ks.includes(r[0]))].map((r) => r.map(esc).join(',')).join('\n') + '\n');
const kIds = new Set(NEW.map((s) => s.id));
// P1 only (40): numbered, so ChatGPT can work top to bottom
{ const p1 = rows.filter((r) => r[10] === 'P1'); writeFileSync(new URL('ASSET_REQUESTS_V5_P1_ONLY.csv', OUT), '\ufeff' + [['No', ...HEAD], ...p1.map((r, i) => [String(i + 1), ...r])].map((r) => r.map(esc).join(',')).join('\n') + '\n'); }
writeFileSync(new URL('ASSET_PROMPTS_V5_K.json', OUT), JSON.stringify({ STYLE: style, prompts: slots.filter((s) => kIds.has(s.id)).map((s) => ({ id: s.id, file: `public/${s.file}`, size: s.size, transparent: !!s.transparent, prompt: s.prompt.replace(/ Anime cel-shading.*$/, ' [STYLE]') })) }, null, 1) + '\n');

const LABEL = { A: 'ミラモン12体の仕事・活躍シーン', B: '作業用スプライト', C: '施設・設備', D: '課題解決前後の比較', E: 'ミラリンク・技術', F: '室内背景', G: 'ステージ背景', H: '進化形態', I: 'ゲーム演出', J: '課題解決ボード', K: '次世代RPG改修の新規' };
const n = (f) => rows.filter(f).length;
let md = `# ASSET_REQUESTS_V5 — 次に ChatGPT が制作する画像\n\n生成：\`node scripts/gen-asset-requests-v5.mjs\`（V4 の一覧 + アートスロット登録から自動生成）。\n全項目：\`ASSET_REQUESTS_V5_{A,BC,DEFGHIJ,K}.csv\`。K の英語の生成指示は \`ASSET_PROMPTS_V5_K.json\`、A〜J の生成指示は V4 の \`ASSET_PROMPTS_V4_*.json\` をそのまま使う（[STYLE] は同じファイルの STYLE に置きかえる）。\n\n`;
md += '## 守ること\n- 正式原画（public/assets/monsters/*.webp など）は**上書きしない**。新しい画像は「保存先」の新しいファイル名で置く。\n- 画像に文字・ロゴを入れない。実在企業のロゴ・写真はつくらない。\n- 正式原画どおりの姿（顔・配色・体の比率・足の数・小物）で描く。\n- **ロジモンの旧 HQ Work 02 は、正式原画との不一致のため引き続き採用保留**（work.logi.stage01 は作り直しを依頼）。\n- 置いたら `npm run assets:scan` で自動的に正式画像へ切り替わる（状態が「スロット登録済み」のもの）。\n\n';
md += `## 件数（V4 の ${v4.length} 件から）\n| 区分 | 件数 | P1 | P2 | P3 |\n|---|---|---|---|---|\n`;
for (const k of Object.keys(LABEL)) md += `| ${k} ${LABEL[k]} | ${n((r) => r[0] === k)} | ${n((r) => r[0] === k && r[10] === 'P1')} | ${n((r) => r[0] === k && r[10] === 'P2')} | ${n((r) => r[0] === k && r[10] === 'P3')} |\n`;
md += `| 合計 | ${rows.length} | ${n((r) => r[10] === 'P1')} | ${n((r) => r[10] === 'P2')} | ${n((r) => r[10] === 'P3')} |\n\n`;
md += '## V5 で変えたこと\n| 素材ID | V4 | V5 | 理由 |\n|---|---|---|---|\n';
for (const r of rows.filter((x) => x[11] !== '変更なし' && x[0] !== 'K')) md += `| ${r[1]} | ${r[9]} | ${r[10]} | ${r[11]} |\n`;
md += '\n## P1（先に必要）\n| 素材ID | 保存先 | 解像度 | 透過 | 場面 |\n|---|---|---|---|---|\n';
for (const r of rows.filter((x) => x[10] === 'P1')) md += `| ${r[1]} | ${r[3]} | ${r[5]} | ${r[6]} | ${r[8]} |\n`;
md += '\n## K 次世代RPG改修の新規（全件）\n| 素材ID | 保存先 | 解像度 | 使う画面 | 内容 | 状態 |\n|---|---|---|---|---|---|\n';
for (const r of rows.filter((x) => x[0] === 'K')) md += `| ${r[1]} | ${r[3]} | ${r[5]} | ${r[4]} | ${r[8]} | ${r[13]} |\n`;
writeFileSync(new URL('ASSET_REQUESTS_V5.md', OUT), md);
console.log('V5 requests', rows.length, Object.fromEntries(Object.keys(LABEL).map((k) => [k, n((r) => r[0] === k)])), 'P1', n((r) => r[10] === 'P1'));
