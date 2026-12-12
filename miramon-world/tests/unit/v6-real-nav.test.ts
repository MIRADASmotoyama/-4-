// v6 final: 日本の実際カード（第4〜8地域）とミラ博士のナビ
import { describe, expect, it } from 'vitest';
import { REAL_JAPAN, REAL_CHECKED } from '../../src/content/v6/realJapan';
import { nav6 } from '../../src/content/v6/nav6';
import { V6_STAGE_IDS } from '../../src/content/v6';

const IDS = ['stage04', 'stage05', 'stage06', 'stage07', 'stage08'];

describe('real Japan cards', () => {
  it('every region 4–8 has an effort, a company with its limit, two Miramon voices and a question', () => {
    for (const id of IDS) {
      const r = REAL_JAPAN[id];
      expect(r, id).toBeTruthy();
      expect(r.company.name.length).toBeGreaterThan(0);
      expect(r.company.limit.length, id).toBeGreaterThan(5);
      expect(r.company.sources.length, id).toBeGreaterThan(0);
      for (const s of [...r.effort.sources, ...r.company.sources]) expect(s.url).toMatch(/^https:\/\//);
      expect(r.voices.length).toBe(2);
      expect(r.question).toMatch(/？/);
    }
    expect(REAL_CHECKED).toMatch(/未再確認/);
  });
  it('never ties a real company to losses, accidents or scandals, and never offers it as an investment', () => {
    const BAD = /損失|赤字|倒産|事故|不祥事|株価|投資し|買おう|もうか/;
    for (const id of IDS) {
      const r = REAL_JAPAN[id];
      const text = [r.company.text, r.company.limit, ...r.voices.map((v) => v.line)].join(' ');
      expect(text, id).not.toMatch(BAD);
    }
  });
});

describe('Dr. Mira navigation (stages 4–8)', () => {
  it('each step after arrival explains purpose → operation → what to look at in at most 3 bubbles', () => {
    for (const sid of V6_STAGE_IDS) for (const step of ['field', 'board', 'recruit', 'play', 'puzzle', 'battle', 'recovery', 'story', 'invest'] as const) {
      const n = nav6(sid, step)!;
      expect(n.length, `${sid}:${step}`).toBe(3);
      expect(n[0]).toMatch(/^目的/); expect(n[1]).toMatch(/^操作/); expect(n[2]).toMatch(/^見るところ/);
    }
    expect(nav6('stage04', 'arrive')).toBeNull();
  });
});
