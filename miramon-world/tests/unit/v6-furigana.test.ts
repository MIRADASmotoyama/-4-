// v6: automatic furigana (src/ruby). Dictionary built by scripts/build-furigana.mjs (kuromoji at build time).
import { describe, expect, it } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { autoMarkup, readingOf, segment } from '../../src/ruby/segment';
import { rubyProps } from '../../src/ruby/convert';
import sample from './fixtures/furigana-sample.json';

const KANJI = /[㐀-鿿々〆]/;
const mk = (t: string) => segment(t).map((g) => (typeof g === 'string' ? g : `{${g[0]}|${g[1]}}`)).join('');

function sourceTexts(): string[] {
  const out: string[] = [];
  const walk = (d: string) => {
    for (const e of fs.readdirSync(d, { withFileTypes: true })) {
      const p = path.join(d, e.name);
      if (e.isDirectory()) walk(p);
      else if (/\.(tsx?|json)$/.test(e.name) && !/art-slots\.json$|available-assets\.json$|[\\/]ruby[\\/]/.test(p)) {
        for (let line of fs.readFileSync(p, 'utf8').split('\n')) {
          if (!KANJI.test(line) || /^\s*(\/\/|\*|\/\*)/.test(line)) continue;
          line = line.replace(/\/\/ .*$/, '').replace(/\{([^|}]+)\|([^}]+)\}/g, '$1');
          for (const seg of line.match(/[^\x00-\x2f\x3a-\x40\x5b-\x60\x7b-\x7f]+/g) ?? []) if (KANJI.test(seg)) out.push(seg);
        }
      }
    }
  };
  walk(path.resolve(__dirname, '../../src'));
  return out;
}

describe('v6 furigana', () => {
  it('every kanji in the game text gets a reading (the dictionary is up to date: npm run furigana)', () => {
    const missing = new Set<string>();
    for (const t of sourceTexts()) for (const g of segment(t)) if (typeof g === 'string') for (const c of g) if (KANJI.test(c)) missing.add(c);
    expect([...missing].slice(0, 30)).toEqual([]);
  });
  it('reads like the tokenizer on the sample (≥ 97%)', () => {
    const rows = sample as [string, string][];
    const ok = rows.filter(([t, e]) => mk(t) === e).length;
    expect(ok / rows.length).toBeGreaterThanOrEqual(0.97);
  });
  it('counters after numbers, 1人/2人, explicit markup wins', () => {
    expect(mk('100人に48人分')).toBe('100{人|にん}に48{人|にん}{分|ぶん}');
    expect(mk('1人で')).toBe('{1人|ひとり}で');
    expect(mk('2人')).toBe('{2人|ふたり}');
    expect(mk('12人')).toBe('12{人|にん}');
    expect(autoMarkup('{今日|こんにち}は水')).toBe('{今日|こんにち}は{水|みず}');
    expect(readingOf('プロジェクト本部')).toBe('プロジェクトほんぶ');
  });
  it('the JSX hook converts host-element text only, never <option>/<text>/explicit opt-out', () => {
    const p = rubyProps('div', { children: '水を届ける' }) as { children: { type: string } };
    expect(p.children.type).toBe('span');
    expect(rubyProps('option', { children: '水' })).toEqual({ children: '水' });
    expect(rubyProps('text', { children: '水' })).toEqual({ children: '水' });
    expect(rubyProps('div', { children: '水', 'data-noruby': '' })).toEqual({ children: '水', 'data-noruby': '' });
    expect(rubyProps('div', { children: 'abc' })).toEqual({ children: 'abc' });
    // adjacent text parts are merged into one run; other children keep their index
    const q = rubyProps('div', { children: ['電気', 3, '個', null] }) as { children: unknown[] };
    expect(q.children.length).toBe(4);
    expect(q.children[1]).toBeNull();
    expect(q.children[2]).toBeNull();
  });
});

describe('v6 furigana: accessible names of buttons and links', () => {
  // Chromium adds a space around each absolutely-positioned reading → buttons get aria-label = the plain label.
  const span = (children: unknown) => ({ $$typeof: Symbol.for('react.transitional.element'), type: 'span', key: null, props: rubyProps('span', { children }) });
  it('a button whose label gets furigana is named by its plain text', () => {
    expect(rubyProps('button', { children: '買って装備する' })!['aria-label']).toBe('買って装備する');
    expect(rubyProps('button', { children: ['つぎへ', ' ', '進む'] })!['aria-label']).toBe('つぎへ 進む');
    expect(rubyProps('button', { children: span('練習口座') })!['aria-label']).toBe('練習口座');
    expect(rubyProps('div', { role: 'button', children: '応援する' })!['aria-label']).toBe('応援する');
  });
  it('no aria-label when there is no kanji, on plain elements, or when one is given', () => {
    expect(rubyProps('button', { children: 'つぎへ' })!['aria-label']).toBeUndefined();
    expect(rubyProps('div', { children: '買って装備する' })!['aria-label']).toBeUndefined();
    expect(rubyProps('button', { 'aria-label': 'とじる', children: '閉じる' })!['aria-label']).toBe('とじる');
  });
});
