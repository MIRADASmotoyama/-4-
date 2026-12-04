// Biomes: Aqua Valley is a dry desert until safe water returns; Volt Mountain is snowy.
import { describe, expect, it } from 'vitest';
import { MAPS } from '../../src/content/maps';

const grassOps = (id: string) => MAPS[id].ground.filter((g) => g.type === 'grass') as { type: 'grass'; biome?: string; when?: unknown }[];

describe('biomes', () => {
  it('Aqua Valley: desert before stage 2 clear, green after (before/after change)', () => {
    const ops = grassOps('aquavalley');
    expect(ops.some((o) => o.biome === 'desert' && o.when)).toBe(true);
    expect(ops.some((o) => !o.biome && o.when)).toBe(true);
  });
  it('Volt Mountain is snowy', () => {
    expect(grassOps('voltmountain').some((o) => o.biome === 'snow')).toBe(true);
  });
  it('Greenland and the town keep the meadow look', () => {
    expect(grassOps('greenland').every((o) => !o.biome)).toBe(true);
    expect(grassOps('town').every((o) => !o.biome)).toBe(true);
  });
});
