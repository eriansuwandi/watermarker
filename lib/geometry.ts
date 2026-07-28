import type { TileGrid } from './types';

/** Hard ceiling on tile count, so a tiny font on a huge image cannot hang the tab. */
export const MAX_TILES = 20_000;

/** Smallest pitch we will honour, in pixels. Prevents a zero-step infinite loop. */
const MIN_PITCH = 1;

/**
 * Resolve the relative type size against a specific render target.
 *
 * Sizing is anchored to the SHORTER side rather than the width or the diagonal
 * so that a 5:1 panorama and a 1:4 receipt both get text scaled to the
 * dimension that actually constrains legibility.
 *
 * Because this is the only place a pixel size is produced, the same options
 * object renders proportionally identically onto a 1000px preview canvas and a
 * 5000px export canvas. Nothing else in the pipeline may hardcode pixels.
 */
export function resolveFontPx(sizePct: number, width: number, height: number): number {
  const basis = Math.min(width, height);
  return Math.max(1, (sizePct / 100) * basis);
}

export interface TileGridInput {
  width: number;
  height: number;
  sizePct: number;
  /** Width of the rendered string at fontPx, from ctx.measureText(). */
  textWidth: number;
  gapX: number;
  gapY: number;
}

/**
 * Build the tiled grid of text placements.
 *
 * Coordinates are returned in ROTATED space with the origin at the image
 * centre: the caller translates to (width/2, height/2), rotates, then draws
 * each tile at its raw (x, y). Tiles are laid across a square of side
 * `diagonal` rather than across the width and height, because a rotated
 * width x height grid leaves the corners bare. Covering the diagonal square
 * guarantees full bleed at any angle and any aspect ratio from one code path.
 *
 * Alternate rows are offset by half a pitch so the result reads as a mesh
 * rather than as vertical columns, which is both harder to crop around and
 * less visually distracting.
 */
export function computeTileGrid(input: TileGridInput): TileGrid {
  const { width, height, sizePct, textWidth, gapX, gapY } = input;

  const fontPx = resolveFontPx(sizePct, width, height);

  const pitchX = Math.max(MIN_PITCH, textWidth + gapX * fontPx);
  const pitchY = Math.max(MIN_PITCH, fontPx * (1 + gapY));

  // Half-extent of the square that contains the image at any rotation.
  const half = Math.hypot(width, height) / 2;

  // One extra pitch of overscan on each edge: tiles are drawn centred, so a
  // tile whose origin sits just outside the bound still paints inside it.
  const limitX = half + pitchX;
  const limitY = half + pitchY;

  const tiles = [];
  let row = 0;

  for (let y = -limitY; y <= limitY; y += pitchY) {
    const offset = row % 2 === 0 ? 0 : pitchX / 2;
    for (let x = -limitX + offset; x <= limitX; x += pitchX) {
      tiles.push({ x, y });
      if (tiles.length >= MAX_TILES) {
        return { tiles, fontPx, pitchX, pitchY };
      }
    }
    row += 1;
  }

  return { tiles, fontPx, pitchX, pitchY };
}
