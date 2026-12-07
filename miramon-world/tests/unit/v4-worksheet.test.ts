// 2026-12-07 授業ワークシート (in-game): the journey record is filled from the practice trip; nothing touches real money.
import { describe, expect, it } from 'vitest';
import { newSave, sanitize } from '../../src/core/save';
import { pickBusiness, recordTrip, sanitizeV4, v4r } from '../../src/core/v4';
import { tripResult, WS_PROMPTS } from '../../src/ui/screens/WorksheetScreen';
import { MODELS } from '../../src/core/rules/invest';

const trip = [
  { era: 'ミラタウンができたころ', before: 3000, after: 3700, a: 1, b: 1, s: 1 },
  { era: '大かんばつの年', before: 3700, after: 3400, a: 1, b: 1, s: 1 },
];

describe('worksheet', () => {
  it('records the latest trip (a replay overwrites it) and keeps the real money untouched', () => {
    const s = newSave();
    const mira = s.mira;
    recordTrip(s, trip);
    expect(v4r(s).worksheet!.trip).toEqual(trip);
    recordTrip(s, trip.slice(0, 1));
    expect(v4r(s).worksheet!.trip.length).toBe(1);
    expect(s.mira).toBe(mira);
    expect(v4r(s).invest.cash).toBe(0);
  });
  it('picks one business (tap again to clear) without losing the trip', () => {
    const s = newSave();
    recordTrip(s, trip);
    pickBusiness(s, 'water');
    expect(v4r(s).worksheet!.pick).toBe('water');
    pickBusiness(s, '');
    expect(v4r(s).worksheet!.pick).toBe('');
    expect(v4r(s).worksheet!.trip.length).toBe(2);
  });
  it('result label: ふえた / へった / かわらない (no trip → null)', () => {
    expect(tripResult([])).toBeNull();
    expect(tripResult(trip)).toEqual({ start: 3000, end: 3400, label: 'ふえた' });
    expect(tripResult([{ ...trip[0], after: 2800 }])!.label).toBe('へった');
    expect(tripResult([{ ...trip[0], after: 3000 }])!.label).toBe('かわらない');
  });
  it('sanitizes a broken or hostile worksheet block and survives a save round-trip', () => {
    const s = newSave();
    const out = sanitizeV4({ worksheet: { trip: [{ era: 1, before: -5, after: 'x', a: 2 }, 'bad'], pick: 42 } }, s);
    expect(out.worksheet).toEqual({ trip: [{ era: '', before: 0, after: 0, a: 2, b: 0, s: 0 }], pick: '', at: 0 });
    expect(sanitizeV4({}, s).worksheet).toBeUndefined();
    recordTrip(s, trip); pickBusiness(s, 'farm');
    const back = sanitize(JSON.parse(JSON.stringify(s)));
    expect(back && v4r(back as never).worksheet?.pick).toBe('farm');
  });
  it('has the 6 paper-worksheet fields and 9 fictional businesses to choose from', () => {
    expect(Object.keys(WS_PROMPTS)).toEqual(['notice', 'what', 'future', 'reason', 'friend']);
    expect(WS_PROMPTS.reason).toContain('★理由');
    expect(MODELS.length).toBe(9);
  });
});

describe('web worksheet (public/worksheet.html)', async () => {
  const { readFileSync } = await import('fs');
  const { PL_ERAS } = await import('../../src/content/prelearn');
  const html = readFileSync('public/worksheet.html', 'utf8');
  it('embeds the same eras, percentages and businesses as the game', () => {
    const m = html.match(/<script type="application\/json" id="ws-data">([\s\S]*?)<\/script>/);
    expect(m).toBeTruthy();
    const d = JSON.parse(m![1].replace(/<\\\//g, '</'));
    expect(d.eras.map((e: { title: string }) => e.title)).toEqual(PL_ERAS.map((e) => e.title));
    d.eras.forEach((e: { choices: { key: string; name: string; pct: number }[] }, i: number) =>
      expect(e.choices.map((c) => [c.key, c.name, c.pct])).toEqual(PL_ERAS[i].choices.map((c) => [c.key, c.name, c.pct])));
    expect(d.models.map((x: { id: string; name: string }) => [x.id, x.name])).toEqual(MODELS.map((x) => [x.id, x.name]));
  });
  it('loads nothing from the network and sends nothing', () => {
    expect(html).not.toMatch(/https?:\/\//);
    expect(html).not.toMatch(/fetch\(|XMLHttpRequest|sendBeacon|WebSocket|<form|<iframe|<link /);
    expect(html).toContain('インターネットには送信されません');
  });
});
