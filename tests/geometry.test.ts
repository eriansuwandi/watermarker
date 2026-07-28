import { describe, expect, it } from 'vitest';
import { MAX_TILES, computeTileGrid, resolveFontPx } from '@/lib/geometry';

const base = { sizePct: 5, textWidth: 300, gapX: 1, gapY: 1 };

describe('resolveFontPx', () => {
  it('anchors to the shorter side', () => {
    expect(resolveFontPx(10, 1000, 500)).toBe(50);
    expect(resolveFontPx(10, 500, 1000)).toBe(50);
  });

  it('scales proportionally between a preview and a full-size export', () => {
    // The whole point of relative sizing: 4x the pixels, 4x the type.
    const preview = resolveFontPx(5, 1000, 750);
    const full = resolveFontPx(5, 4000, 3000);
    expect(full / preview).toBe(4);
  });

  it('never returns a sub-pixel size', () => {
    expect(resolveFontPx(0.001, 10, 10)).toBe(1);
    expect(resolveFontPx(0, 1000, 1000)).toBe(1);
  });
});

describe('computeTileGrid coverage', () => {
  // A rotated grid must still cover the corners. In rotated space that means
  // the tile extents have to reach the half-diagonal on both axes.
  const ratios: Array<[string, number, number]> = [
    ['16:9', 1920, 1080],
    ['4:3', 1600, 1200],
    ['1:1', 1000, 1000],
    ['9:16', 1080, 1920],
    ['5:1 panorama', 5000, 1000],
    ['1:4 receipt', 600, 2400],
  ];

  for (const [label, width, height] of ratios) {
    it(`spans the half-diagonal at ${label}`, () => {
      const half = Math.hypot(width, height) / 2;
      const { tiles } = computeTileGrid({ ...base, width, height });

      const xs = tiles.map((t) => t.x);
      const ys = tiles.map((t) => t.y);

      expect(Math.min(...xs)).toBeLessThanOrEqual(-half);
      expect(Math.max(...xs)).toBeGreaterThanOrEqual(half);
      expect(Math.min(...ys)).toBeLessThanOrEqual(-half);
      expect(Math.max(...ys)).toBeGreaterThanOrEqual(half);
    });
  }
});

describe('computeTileGrid structure', () => {
  it('offsets alternate rows by half a pitch', () => {
    const { tiles, pitchX, pitchY } = computeTileGrid({ ...base, width: 1000, height: 1000 });

    const rowYs = [...new Set(tiles.map((t) => t.y))].sort((a, b) => a - b);
    const firstRow = tiles.filter((t) => t.y === rowYs[0]);
    const secondRow = tiles.filter((t) => t.y === rowYs[1]);

    expect(secondRow[0].x - firstRow[0].x).toBeCloseTo(pitchX / 2);
    expect(rowYs[1] - rowYs[0]).toBeCloseTo(pitchY);
  });

  it('derives pitch from the resolved font size, not raw option values', () => {
    const small = computeTileGrid({ ...base, width: 1000, height: 1000 });
    const large = computeTileGrid({ ...base, width: 4000, height: 4000 });

    // textWidth is held constant here, so only the gap component scales.
    expect(large.fontPx).toBe(small.fontPx * 4);
    expect(large.pitchY).toBe(small.pitchY * 4);
  });
});

describe('computeTileGrid degenerate inputs', () => {
  it('terminates on a 1x1 image', () => {
    const { tiles } = computeTileGrid({ ...base, width: 1, height: 1 });
    expect(tiles.length).toBeGreaterThan(0);
    expect(tiles.length).toBeLessThan(MAX_TILES);
  });

  it('terminates with zero gaps and zero text width', () => {
    const { tiles, pitchX, pitchY } = computeTileGrid({
      width: 800,
      height: 600,
      sizePct: 5,
      textWidth: 0,
      gapX: 0,
      gapY: 0,
    });
    expect(pitchX).toBeGreaterThan(0);
    expect(pitchY).toBeGreaterThan(0);
    expect(tiles.length).toBeGreaterThan(0);
  });

  it('caps runaway tile counts', () => {
    const { tiles } = computeTileGrid({
      width: 8000,
      height: 8000,
      sizePct: 0.01,
      textWidth: 0,
      gapX: 0,
      gapY: 0,
    });
    expect(tiles.length).toBe(MAX_TILES);
  });
});
