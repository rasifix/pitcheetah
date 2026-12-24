import { describe, expect, it } from 'vitest';
import { SFV_REGIONAL_ASSOCIATIONS } from '../sfv';
import { SWISS_MAP_BOUNDS, SWISS_REGIONAL_MAP_SHAPES } from '../swissMap';

describe('Swiss SFV Regional Associations SVG Map geometry', () => {
  it('defines closed valid Wikimedia cantonal SVG paths and in-bounds label coordinates for all 13 official SFV associations and 26 cantons', () => {
    const ids = SWISS_REGIONAL_MAP_SHAPES.map((s) => s.id).sort();
    expect(ids).toEqual([...SFV_REGIONAL_ASSOCIATIONS].sort());

    const allCantons = SWISS_REGIONAL_MAP_SHAPES.flatMap((s) => s.cantons);
    expect(allCantons).toHaveLength(26);
    expect(new Set(allCantons).size).toBe(26);

    for (const shape of SWISS_REGIONAL_MAP_SHAPES) {
      expect(shape.cantonPaths.length).toBeGreaterThan(0);
      expect(shape.path.startsWith('M')).toBe(true);
      expect(shape.path.endsWith('Z')).toBe(true);
      expect(shape.path).not.toContain('NaN');
      for (const canton of shape.cantonPaths) {
        expect(canton.path.startsWith('M')).toBe(true);
        expect(canton.path.endsWith('Z')).toBe(true);
        expect(canton.path).not.toContain('NaN');
      }
      expect(shape.labelX).toBeGreaterThanOrEqual(SWISS_MAP_BOUNDS.minX);
      expect(shape.labelX).toBeLessThanOrEqual(SWISS_MAP_BOUNDS.maxX);
      expect(shape.labelY).toBeGreaterThanOrEqual(SWISS_MAP_BOUNDS.minY);
      expect(shape.labelY).toBeLessThanOrEqual(SWISS_MAP_BOUNDS.maxY);
    }
  });
});
