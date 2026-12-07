// Biomes: Aqua Valley stays a desert (water system improves); Volt Mountain is snowy, dark until power is restored.
import { describe, expect, it } from 'vitest';
import { MAPS } from '../../src/content/maps';

const grassOps = (id: string) => MAPS[id].ground.filter((g) => g.type === 'grass') as { type: 'grass'; biome?: string; when?: unknown }[];

describe('biomes', () => {
  it('Aqua Valley stays a desert after the fix; only the water system and small plots change (12/06)', () => {
    const ops = grassOps('aquavalley');
    expect(ops.every((o) => o.biome === 'desert' && !o.when)).toBe(true);
    const g = MAPS.aquavalley.ground as { type: string; kind?: string; w?: number; h?: number; when?: { flag?: string; not?: boolean } }[];
    const after = (k: string) => g.filter((o) => o.type === 'rect' && o.kind === k && o.when?.flag === 'stage02.cleared' && !o.when.not);
    const greenArea = after('field').reduce((a, o) => a + (o.w ?? 0) * (o.h ?? 0), 0);
    expect(greenArea).toBeGreaterThan(0);
    expect(greenArea).toBeLessThan(MAPS.aquavalley.width * MAPS.aquavalley.height * 0.03); // a few plots, not the whole valley
    expect(after('water').length).toBeGreaterThanOrEqual(2); // river + reservoir
    const props = MAPS.aquavalley.objects.map((o) => o.prop);
    expect(props).toContain('well');
    expect(props).toContain('wellFull');
  });
  it('Volt Mountain shows the power shortage with lights and equipment, then the restored state', () => {
    const m = MAPS.voltmountain;
    expect(m.tint?.when).toEqual({ flag: 'stage03.cleared', not: true });
    const by = (prop: string) => m.objects.filter((o) => o.prop === prop);
    expect(by('lampOff').every((o) => (o.when as { not?: boolean })?.not)).toBe(true);
    expect(by('lampOn').length).toBe(by('lampOff').length);
    expect(by('windmillStopped').length).toBe(by('windmill').length);
    expect(by('plantStopped')).toHaveLength(1);
    expect(by('batteryHouse')).toHaveLength(1);
  });
  it('Volt Mountain is snowy', () => {
    expect(grassOps('voltmountain').some((o) => o.biome === 'snow')).toBe(true);
  });
  it('Greenland and the town keep the meadow look', () => {
    expect(grassOps('greenland').every((o) => !o.biome)).toBe(true);
    expect(grassOps('town').every((o) => !o.biome)).toBe(true);
  });
});
