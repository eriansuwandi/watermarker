export const MAX_TEXT_LENGTH = 200;

export interface WatermarkOptions {
  /** Overprint text. Never longer than MAX_TEXT_LENGTH. */
  text: string;
  /** Literal CSS font-family name, e.g. 'Inter'. Must match a @font-face in globals.css. */
  fontFamily: string;
  /**
   * Type size as a percentage of the image's shorter side, NOT pixels.
   * This is what keeps the downscaled preview honest about the full-size export.
   * See resolveFontPx() in lib/geometry.ts.
   */
  sizePct: number;
  /** Hex colour, e.g. '#ff0000'. */
  colour: string;
  /** 0 to 1. */
  opacity: number;
  /** Rotation of the tiled grid, in degrees. Negative reads bottom-left to top-right. */
  angleDeg: number;
  /** Horizontal gap between tiles, as a multiple of the resolved font pixel size. */
  gapX: number;
  /** Vertical gap between rows, as a multiple of the resolved font pixel size. */
  gapY: number;
  /** Draw a contrasting outline behind the glyphs so the text stays legible on busy scans. */
  outline: boolean;
}

export type ExportFormat = 'image/png' | 'image/jpeg' | 'image/webp';

export interface FontDef {
  /** The literal family name canvas will be given. */
  family: string;
  label: string;
  /** Fallback appended after the family in the canvas font shorthand. */
  fallback: string;
}

export interface Dimensions {
  width: number;
  height: number;
}

/** One text placement in image-space, relative to the rotated centre origin. */
export interface Tile {
  x: number;
  y: number;
}

export interface TileGrid {
  tiles: Tile[];
  /** Resolved type size in pixels for this render target. */
  fontPx: number;
  /** Horizontal pitch between tile origins, in pixels. */
  pitchX: number;
  /** Vertical pitch between rows, in pixels. */
  pitchY: number;
}
