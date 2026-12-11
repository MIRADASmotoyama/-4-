// v6 (2026-12-11): builds the furigana dictionary used by the whole game (src/ruby/).
// Every line of child-facing source text (src/**/*.ts(x), src/data/*.json except image prompts) is tokenized with
// kuromoji (build-time only, dev dependency; nothing is sent over the network at runtime). Each word that contains
// kanji becomes one entry "word (starting at its first kanji)" → "{漢|かん}{字|じ}"-style ruby markup.
// Hand corrections: src/ruby/overrides.json (wins over kuromoji). The readings still need a check by the teaching staff:
// docs/v6/FURIGANA_READINGS.csv lists every entry with how often it appears.
// Output: src/ruby/dict.json (generated — do not edit by hand). Run: node scripts/build-furigana.mjs
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const kuromoji = require('kuromoji');

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const SKIP_FILES = new Set(['src/data/art-slots.json', 'src/ruby/dict.json', 'src/data/available-assets.json', 'src/ruby/segment.ts', 'src/ruby/convert.ts']);
const KANJI = /[㐀-鿿々〆]/;
const kata2hira = (s) => s.replace(/[ァ-ヶ]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 0x60));

function walk(dir, out = []) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p, out);
    else if (/\.(tsx?|json)$/.test(e.name)) out.push(p);
  }
  return out;
}

/** Split surface/reading into ruby segments: kana parts stay plain, kanji runs get their reading. */
export function align(surface, reading) {
  const parts = surface.match(/[㐀-鿿々〆]+|[^㐀-鿿々〆]+/g) ?? [];
  const re = new RegExp('^' + parts.map((p) => (KANJI.test(p) ? '(.+?)' : '(' + kata2hira(p).replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + ')')).join('') + '$');
  const m = kata2hira(reading).match(re);
  if (!m) return null;
  return parts.map((p, i) => (KANJI.test(p) ? `{${p}|${m[i + 1]}}` : p)).join('');
}

const tokenizer = await new Promise((res, rej) => kuromoji.builder({ dicPath: path.join(ROOT, 'node_modules/kuromoji/dict') }).build((e, t) => (e ? rej(e) : res(t))));

const counts = new Map(); // key -> Map(markup -> n)
const lines = [];
for (const f of walk(path.join(ROOT, 'src'))) {
  const rel = path.relative(ROOT, f).split(path.sep).join('/');
  if (SKIP_FILES.has(rel)) continue;
  for (let line of fs.readFileSync(f, 'utf8').split('\n')) {
    if (!KANJI.test(line)) continue;
    if (/^\s*(\/\/|\*|\/\*)/.test(line)) continue; // code comments are not shown to children
    line = line.replace(/\/\/ .*$/, '').replace(/\{([^|}]+)\|([^}]+)\}/g, '$1');
    for (const seg of line.match(/[^\x00-\x2f\x3a-\x40\x5b-\x60\x7b-\x7f]+/g) ?? []) if (KANJI.test(seg)) lines.push(seg);
  }
}
let unaligned = 0;
const ctx = []; // [key, markup] candidates with one neighbouring token (kept only when they change the reading)
const expected = []; // for the unit test: segment -> per-character kanji readings from kuromoji
const tok = (t) => {
  const sf = t.surface_form;
  const affix = t.pos === '接頭詞' || t.pos_detail_1 === '接尾';
  if (!KANJI.test(sf)) return { sf, mk: sf, kanji: false, affix };
  if (!t.reading || t.reading === '*') { unaligned++; return null; }
  const mk = align(sf, t.reading);
  if (!mk) { unaligned++; return null; }
  return { sf, mk, kanji: true, affix, num: t.pos_detail_1 === '数' };
};
const add = (key, mk, w = 1) => { const m = counts.get(key) ?? new Map(); m.set(mk, (m.get(mk) ?? 0) + w); counts.set(key, m); };
const afterDigit = new Map(); // counters after a number: 3箱 → はこ
const DIGIT_END = /[0-9０-９]$/;
for (const seg of lines) {
  const toks = tokenizer.tokenize(seg).map(tok);
  if (expected.length < 400 && toks.every(Boolean) && seg.length <= 40) expected.push([seg, toks.map((t) => t.mk).join('')]);
  toks.forEach((t, i) => {
    if (!t || !t.kanji) return;
    const first = t.sf.search(KANJI);
    const key = t.sf.slice(first);
    const mk = t.mk.slice(t.mk.indexOf('{'));
    const pv = toks[i - 1];
    const nx = toks[i + 1];
    if (t.affix) {
      // a prefix/suffix reading (水不足 の すい, 飲食店 の てん) only counts together with its neighbour
      if (pv && DIGIT_END.test(pv.sf)) { const m = afterDigit.get(key) ?? new Map(); m.set(mk, (m.get(mk) ?? 0) + 1); afterDigit.set(key, m); }
      else if (pv && pv.kanji && !pv.affix) ctx.push([pv.sf.slice(pv.sf.search(KANJI)) + key, pv.mk.slice(pv.mk.indexOf('{')) + mk, null, null]);
      if (nx && nx.kanji) ctx.push([key + nx.sf, mk + nx.mk, null, null]);
      add(key, mk, 0.01); // still known on its own, with a very low weight
      return;
    }
    add(key, mk);
    if (nx && nx.sf.length <= 4 && !/[\s、。「」！？]/.test(nx.sf)) ctx.push([key + nx.sf, mk + nx.mk, key, nx]);
    if (pv && !pv.kanji && pv.sf.length <= 3 && first === 0 && !/[\s、。「」！？0-9０-９]/.test(pv.sf)) ctx.push([pv.sf + key, pv.sf + mk, key, null]);
  });
}
const overrides = JSON.parse(fs.readFileSync(path.join(ROOT, 'src/ruby/overrides.json'), 'utf8'));
const dict = {};
const rows = [['word', 'ruby', 'count', 'other_readings', 'source']];
for (const [key, m] of [...counts].sort((a, b) => a[0].localeCompare(b[0], 'ja'))) {
  const sorted = [...m].sort((a, b) => b[1] - a[1]);
  dict[key] = sorted[0][0];
  rows.push([key, sorted[0][0], String([...m.values()].reduce((a, b) => a + b, 0)), sorted.slice(1).map((x) => x[0]).join(' / '), 'kuromoji']);
}
// context entries: only where the neighbour changes the reading the runtime would otherwise pick
const plain = (mk) => mk.replace(/\{([^|}]+)\|[^}]+\}/g, '$1');
let nctx = 0;
for (const [k, mk, base] of ctx) {
  if (dict[k]) continue;
  if (base && mk.includes(dict[base])) continue;
  if (!base && plain(mk) === k && (() => { let r = ''; for (let i = 0; i < k.length;) { let h = null; for (let L = k.length - i; L >= 1; L--) if (dict[k.slice(i, i + L)]) { h = k.slice(i, i + L); break; } if (h) { r += dict[h]; i += h.length; } else { r += k[i]; i++; } } return r === mk; })()) continue;
  dict[k] = mk; nctx++;
  rows.push([k, mk, '', '', 'context']);
}
for (const [k, m] of afterDigit) { const best = [...m].sort((a, b) => b[1] - a[1])[0][0]; dict['#' + k] = best; rows.push(['#' + k, best, '', '', 'after-number']); }
for (const [k, v] of Object.entries(overrides)) {
  if (k.startsWith('_')) continue;
  dict[k] = v;
  rows.push([k, v, '', '', 'override']);
}
// runtime check (same greedy longest match as src/ruby/segment.ts)
const MAX = Math.max(...Object.keys(dict).map((k) => k.length));
function seg2(text) {
  let out = '';
  for (let i = 0; i < text.length;) {
    if (i > 0 && /[0-9０-９]/.test(text[i - 1]) && dict['#' + text[i]] && ![2, 3, 4].some((L) => dict[text.slice(i, i + L)])) { out += dict['#' + text[i]]; i++; continue; }
    let hit = null;
    for (let L = Math.min(MAX, text.length - i); L >= 1; L--) { const k = text.slice(i, i + L); if (dict[k] && k[0] !== '#') { hit = k; break; } }
    if (hit) { out += dict[hit]; i += hit.length; } else { out += text[i]; i++; }
  }
  return out;
}
let bad = 0;
for (const [s0, exp] of expected) if (seg2(s0) !== exp) bad++;
console.log(`context entries ${nctx}; sample check: ${expected.length - bad}/${expected.length} segments read exactly like kuromoji`);
fs.writeFileSync(path.join(ROOT, 'tests/unit/fixtures/furigana-sample.json'), JSON.stringify(expected, null, 0));
fs.writeFileSync(path.join(ROOT, 'src/ruby/dict.json'), JSON.stringify(dict));
fs.mkdirSync(path.join(ROOT, 'docs/v6'), { recursive: true });
fs.writeFileSync(path.join(ROOT, 'docs/v6/FURIGANA_READINGS.csv'), '﻿' + rows.map((r) => r.map((c) => (/[",\n]/.test(c) ? `"${c.replace(/"/g, '""')}"` : c)).join(',')).join('\n') + '\n');
console.log(`furigana: ${Object.keys(dict).length} entries from ${lines.length} text segments (${unaligned} tokens without a usable reading)`);
