import { describe, expect, it } from 'vitest';
import { actualChange, predOf, researchBlock, ROUNDS, ROUND_MAP, scoreReason, type Sign } from '../../src/core/v5/research';
import { MODEL_MAP } from '../../src/core/rules/invest';

const readAll = (round: string): Record<string, Sign> => {
  const r = ROUND_MAP[round];
  const p: Record<string, Sign> = {};
  for (const n of r.news) for (const [m, v] of Object.entries(n.impact)) p[`${n.id}:${m}`] = v!;
  return p;
};

describe('v5 investment research (§10)', () => {
  it('every news impact agrees with what really happens after the next region (data consistency)', () => {
    for (const r of ROUNDS.filter((x) => x.next)) {
      for (const n of r.news) for (const [m, sign] of Object.entries(n.impact)) {
        expect(MODEL_MAP[m], m).toBeTruthy();
        const ch = actualChange(r.id, m)!;
        expect(ch.pct === 0 ? '?' : ch.pct > 0 ? '+' : '-', `${n.id} → ${m}`).toBe(sign);
      }
    }
  });

  it('no investing without reading, a key card, a reason and (if investing) a prediction', () => {
    const r = ROUND_MAP.stage01;
    expect(researchBlock(r, {}, '', '', 'farm', '')).toMatch(/3つ/);
    const p = readAll('stage01');
    expect(researchBlock(r, p, '', 'news', 'farm', 'up')).toMatch(/大事/);
    expect(researchBlock(r, p, 'n1_water', '', 'farm', 'up')).toMatch(/理由/);
    expect(researchBlock(r, p, 'n1_water', 'news', 'farm', '')).toMatch(/予想/);
    expect(researchBlock(r, p, 'n1_water', 'news', 'farm', 'up')).toBeNull();
    // not investing needs no prediction
    expect(researchBlock(r, p, 'n1_rain', 'unsure', 'save', '')).toBeNull();
  });

  it('scores the reasoning, not the profit: a business that went DOWN read correctly scores full marks', () => {
    const r = ROUND_MAP.stage01;
    const p = readAll('stage01');
    expect(actualChange('stage01', 'cold')!.pct).toBeLessThan(0);
    expect(scoreReason(r, p, 'n1_cold', 'cost', 'cold').score).toBe(3);
    // rumour + liking: low score even if the business went up
    expect(actualChange('stage01', 'farm')!.pct).toBeGreaterThan(0);
    expect(scoreReason(r, p, 'n1_rumor', 'rumor', 'farm').score).toBe(0);
    expect(scoreReason(r, p, 'n1_rumor', 'rumor', 'farm').notes.join()).toMatch(/うわさ/);
  });

  it('not investing is a valid decision (saving with an evidence-based reason scores)', () => {
    const r = ROUND_MAP.stage02;
    const s = scoreReason(r, readAll('stage02'), 'n2_material', 'unsure', 'save');
    expect(s.score).toBeGreaterThanOrEqual(2);
  });

  it('random research cannot reliably reach full marks (anti-guessing)', () => {
    let seed = 7;
    const rnd = () => ((seed = (seed * 1103515245 + 12345) % 2 ** 31) / 2 ** 31);
    let full = 0;
    const N = 400;
    for (let i = 0; i < N; i++) {
      const r = ROUNDS[i % 2];
      const p: Record<string, Sign> = {};
      for (const n of r.news) for (const m of r.models) p[`${n.id}:${m}`] = (['+', '-', '?'] as Sign[])[Math.floor(rnd() * 3)];
      const key = r.news[Math.floor(rnd() * r.news.length)].id;
      const reason = ['news', 'cost', 'unsure', 'like', 'rumor'][Math.floor(rnd() * 5)];
      const choice = [...r.models, 'save', 'use'][Math.floor(rnd() * (r.models.length + 2))];
      if (scoreReason(r, p, key, reason, choice).score === 3) full++;
    }
    expect(full / N).toBeLessThan(0.15);
  });

  it('predOf maps the change sign', () => {
    expect(predOf(20)).toBe('up');
    expect(predOf(-5)).toBe('down');
    expect(predOf(0)).toBe('same');
    expect(actualChange('stage03', 'farm')).toBeNull();
  });
});
