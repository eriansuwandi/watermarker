import { exportDimensions } from './image';
import { renderWatermark } from './watermark';
import type { ExportFormat, WatermarkOptions } from './types';

const EXTENSION: Record<ExportFormat, string> = {
  'image/png': 'png',
  'image/jpeg': 'jpg',
  'image/webp': 'webp',
};

/** JPEG and WebP have no alpha channel path we want to leave to chance. */
const LOSSY_FORMATS: ExportFormat[] = ['image/jpeg', 'image/webp'];

export interface ExportResult {
  blob: Blob;
  filename: string;
  width: number;
  height: number;
  wasDownscaled: boolean;
}

export interface ExportInput {
  /** The full-resolution source, not the downscaled preview copy. */
  source: ImageBitmap;
  opts: WatermarkOptions;
  format: ExportFormat;
  /** 0 to 1. Ignored for PNG, which is always lossless. */
  quality: number;
}

/**
 * Render at the source's native resolution (or the canvas-limit-safe
 * downscale — see exportDimensions) and encode to a downloadable blob.
 * Runs on the main thread: for large images the caller should yield a frame
 * and show a busy state around this call, since a 6000x4000 export with a
 * dense tile grid can take a visible moment.
 */
export async function exportWatermarkedImage(input: ExportInput): Promise<ExportResult> {
  const { source, opts, format, quality } = input;

  const { dims, wasDownscaled } = exportDimensions({ width: source.width, height: source.height });

  const canvas =
    typeof OffscreenCanvas !== 'undefined'
      ? new OffscreenCanvas(dims.width, dims.height)
      : document.createElement('canvas');

  const background = LOSSY_FORMATS.includes(format) ? '#ffffff' : undefined;

  // If the source itself needed downscaling to stay under the canvas pixel
  // ceiling, draw through an intermediate bitmap sized to `dims` first;
  // renderWatermark always sizes its target to the bitmap it's given.
  const drawSource =
    wasDownscaled ? await downscaleBitmap(source, dims.width, dims.height) : source;

  await renderWatermark(drawSource, opts, canvas, { background });

  const blob = await canvasToBlob(canvas, format, quality);

  return {
    blob,
    filename: buildFilename(format),
    width: dims.width,
    height: dims.height,
    wasDownscaled,
  };
}

async function downscaleBitmap(source: ImageBitmap, width: number, height: number): Promise<ImageBitmap> {
  return createImageBitmap(source, { resizeWidth: width, resizeHeight: height, resizeQuality: 'high' });
}

async function canvasToBlob(
  canvas: HTMLCanvasElement | OffscreenCanvas,
  format: ExportFormat,
  quality: number,
): Promise<Blob> {
  const q = LOSSY_FORMATS.includes(format) ? quality : undefined;

  if (canvas instanceof OffscreenCanvas) {
    return canvas.convertToBlob({ type: format, quality: q });
  }

  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => (blob ? resolve(blob) : reject(new Error('Canvas export failed to produce an image.'))),
      format,
      q,
    );
  });
}

function buildFilename(format: ExportFormat): string {
  const stamp = new Date().toISOString().slice(0, 10);
  return `watermarked-${stamp}.${EXTENSION[format]}`;
}

export function triggerDownload(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}
