// v4.1 G: asset ledger with four classes (必須 / 参考 / 将来 / 未制作), built from src/data/art-slots.json and the files
// actually present in public/. Nothing is copied or overwritten; this only reads.
//   必須   = a slot the game needs, file is in place and shown
//   未制作 = a slot the game needs, file is missing (the screen shows the fallback)
//   将来   = optional / later slots (quality-only, time-travel 'tt.*' — out of scope this time — and company images), missing
//   参考   = reference material that must never be shown in the game, or candidates on hold
// Usage: node scripts/v41-asset-ledger.mjs [outDir]
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const OUT = process.argv[2] || 'design/v41-20261207';
const slots = JSON.parse(fs.readFileSync('src/data/art-slots.json', 'utf8'));
const list = Array.isArray(slots) ? slots : slots.slots ?? Object.values(slots);
const has = (f) => fs.existsSync(path.join('public', f));
const sha = (f) => crypto.createHash('sha256').update(fs.readFileSync(path.join('public', f))).digest('hex');

const ADOPTED_V41 = {
  'assets/bg/delivery_inside.jpg': 'MIRAMON_v4_review candidate (MIRAMON_ONE_SHOT background/delivery_inside) — 配送センター修理の背景',
  'assets/bg/recruit_ice_storage.jpg': 'MIRAMON_v4_review candidate (ONE_SHOT background/ice_storage) — 氷の倉庫の加入イベント',
  'assets/bg/miralink.jpg': 'MIRAMON_v4_review candidate (ONE_SHOT background/miralink) — 研究所のミラリンク装置',
  'assets/bg/shop_inside.jpg': 'MIRAMON_v4_review candidate (ONE_SHOT background/shop) — ショップ（bg.shop の参照先を変更、旧ファイルは残す）',
  'assets/bg/home.jpg': 'MIRAMON_v4_review candidate (import_candidates home) — 自宅',
};

const rows = [['分類', 'id', 'カテゴリ', '名前', 'ファイル', '状態', '必要度', '優先度', '使う画面', '代わりの表示', '備考', 'sha256']];
const count = { 必須: 0, 未制作: 0, 将来: 0, 参考: 0 };
for (const s of list) {
  const present = has(s.file);
  const later = s.id.startsWith('tt.') || s.need !== 'required';
  const cls = present ? '必須' : later ? '将来' : '未制作';
  count[cls]++;
  const note = [ADOPTED_V41[s.file] ? `v4.1 採用：${ADOPTED_V41[s.file]}` : '', s.id.startsWith('tt.') ? 'タイムトラベル用の追加画像は今回の制作・差し替え対象外（既存の表示を維持）' : ''].filter(Boolean).join(' / ');
  rows.push([cls, s.id, s.category, s.name, `public/${s.file}`, present ? '配置済み' : '未配置（代わりを表示）', s.need === 'required' ? '必須' : '品質向上', s.priority, s.screens, present ? '' : s.fallback ?? '', note, present && ADOPTED_V41[s.file] ? sha(s.file) : '']);
}
const REF = [
  ['reference_only/character_building_concepts.jpg', '人物・建物の候補シート（参考のみ）。ゲームには使わない。リポジトリにも入れていない。'],
  ['ロジモン 旧 HQ Work 02', '正式原画との不一致があるため採用保留（引き続き）。'],
  ['docs/design/2026-11-30/*', 'ChatGPT の画面デザイン見本（実装の基準。ゲーム内には貼らない）。'],
  ['docs/references/01_title_preferred.jpg', '色・線の基準（参考）。'],
];
for (const [f, n] of REF) { rows.push(['参考', '', 'reference', '', f, 'ゲームでは使わない', '', '', '', '', n, '']); count.参考++; }

const esc = (v) => (/[",\n]/.test(String(v ?? '')) ? `"${String(v).replace(/"/g, '""')}"` : String(v ?? ''));
const csv = (r) => '﻿' + r.map((x) => x.map(esc).join(',')).join('\n') + '\n';
fs.mkdirSync(OUT, { recursive: true });
// keep each file near 30KB: ledger split by class
const head = rows[0];
for (const cls of ['必須', '未制作', '将来', '参考']) {
  const part = rows.filter((r) => r[0] === cls);
  const chunks = [];
  let cur = [];
  let size = 0;
  for (const r of part) { const n = Buffer.byteLength(r.map(esc).join(',')); if (size + n > 28000 && cur.length) { chunks.push(cur); cur = []; size = 0; } cur.push(r); size += n; }
  if (cur.length) chunks.push(cur);
  const name = { 必須: 'required_in_place', 未制作: 'not_made', 将来: 'future', 参考: 'reference' }[cls];
  chunks.forEach((c, i) => fs.writeFileSync(path.join(OUT, 'ledger', `ASSET_LEDGER_${name}${chunks.length > 1 ? `_part${i + 1}` : ''}.csv`), csv([head, ...c])));
}
fs.writeFileSync(path.join(OUT, 'ledger', 'MISSING_ASSETS_V41.csv'), csv([['分類', 'id', 'カテゴリ', '名前', '置き場所', '優先度', '使う画面', '今の代わりの表示'], ...rows.slice(1).filter((r) => r[0] === '未制作' || r[0] === '将来').map((r) => [r[0], r[1], r[2], r[3], r[4], r[7], r[8], r[9]])]));
fs.writeFileSync(path.join(OUT, 'ledger', 'SUMMARY.json'), JSON.stringify({ slots: list.length, ...count, adoptedV41: Object.keys(ADOPTED_V41).map((f) => ({ file: `public/${f}`, present: has(f), sha256: has(f) ? sha(f) : null })) }, null, 1));
console.log(count);
