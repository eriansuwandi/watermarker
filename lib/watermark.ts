import { computeTileGrid, resolveFontPx } from './geometry';
import { canvasFontString, ensureFontsLoaded } from './fonts';
import type { WatermarkOptions } from './types';

type Canvas2DTarget = HTMLCanvasElement | OffscreenCanvas;

function get2DContext(target: Canvas2DTarget) {
  const ctx = target.getContext('2d');
  if (!ctx) throw new Error('Could not acquire a 2D canvas context.');
  return ctx as CanvasRenderingContext2D;
}

/**
 * Draw `source` onto `target` sized to match it exactly, then overlay the
 * tiled watermark described by `opts`. This is the single code path used by
 * both the live preview (on a possibly-downscaled copy of the source image)
 * and the full-resolution export (on an OffscreenCanvas) — the reason the
 * preview is trustworthy is that this function only ever sees pixel
 * dimensions, never knows which caller it's serving, and sizePct resolves
 * proportionally in both cases (see resolveFontPx in lib/geometry.ts).
 */
export interface RenderTargetOptions {
  /**
   * Opaque fill painted behind the source image, e.g. '#ffffff'. JPEG has no
   * alpha channel: without this, transparent regions of a source PNG turn
   * black on export rather than the expected white. Leave unset for PNG/WebP
   * exports and for the preview, where transparency should be preserved.
   */
  background?: string;
}

export async function renderWatermark(
  source: ImageBitmap,
  opts: WatermarkOptions,
  target: Canvas2DTarget,
  targetOpts: RenderTargetOptions = {},
): Promise<void> {
  const width = source.width;
  const height = source.height;

  target.width = width;
  target.height = height;

  const ctx = get2DContext(target);
  ctx.clearRect(0, 0, width, height);
  if (targetOpts.background) {
    ctx.fillStyle = targetOpts.background;
    ctx.fillRect(0, 0, width, height);
  }
  ctx.drawImage(source, 0, 0, width, height);

  const text = opts.text.trim();
  if (!text) return;

  const fontPx = resolveFontPx(opts.sizePct, width, height);
  await ensureFontsLoaded(opts.fontFamily, fontPx);

  ctx.save();
  ctx.font = canvasFontString(opts.fontFamily, fontPx);
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'left';

  const textWidth = ctx.measureText(text).width;
  const grid = computeTileGrid({
    width,
    height,
    sizePct: opts.sizePct,
    textWidth,
    gapX: opts.gapX,
    gapY: opts.gapY,
  });

  ctx.globalAlpha = opts.opacity;
  ctx.translate(width / 2, height / 2);
  ctx.rotate((opts.angleDeg * Math.PI) / 180);

  if (opts.outline) {
    ctx.lineWidth = Math.max(1, fontPx * 0.06);
    ctx.strokeStyle = contrastingOutline(opts.colour);
  }
  ctx.fillStyle = opts.colour;

  for (const tile of grid.tiles) {
    if (opts.outline) ctx.strokeText(text, tile.x, tile.y);
    ctx.fillText(text, tile.x, tile.y);
  }

  ctx.restore();
}

/** Pick black or white outline based on the fill colour's perceived lightness. */
function contrastingOutline(hex: string): string {
  const clean = hex.replace('#', '');
  const r = parseInt(clean.slice(0, 2), 16) || 0;
  const g = parseInt(clean.slice(2, 4), 16) || 0;
  const b = parseInt(clean.slice(4, 6), 16) || 0;
  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return luminance > 0.6 ? 'rgba(0,0,0,0.6)' : 'rgba(255,255,255,0.6)';
}
