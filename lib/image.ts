import type { Dimensions } from './types';

export const MAX_UPLOAD_BYTES = 25 * 1024 * 1024; // 25MB

/**
 * Conservative ceiling on total pixel area. Real limits vary wildly by
 * browser (Safari on iOS is far stricter than desktop Chrome) and canvas
 * operations that exceed them fail silently — toBlob/toDataURL return a
 * blank or null result with no exception. Staying well under the lowest
 * common limit means the failure mode never has to be handled at all.
 */
export const MAX_CANVAS_PIXELS = 40_000_000; // ~40MP

/** Longest side used for the interactive preview canvas. */
export const PREVIEW_MAX_DIMENSION = 1400;

export class UnsupportedFileError extends Error {}

export function assertSupportedFile(file: File): void {
  if (!file.type.startsWith('image/')) {
    throw new UnsupportedFileError('That file is not an image.');
  }
  if (file.size > MAX_UPLOAD_BYTES) {
    throw new UnsupportedFileError(
      `That image is larger than ${Math.round(MAX_UPLOAD_BYTES / 1024 / 1024)}MB.`,
    );
  }
}

export async function decodeImageFile(file: File): Promise<ImageBitmap> {
  assertSupportedFile(file);
  return createImageBitmap(file);
}

/** Scale factor to bring `dims` under a target longest-side and/or pixel cap. */
function fitScale(dims: Dimensions, maxDimension: number, maxPixels: number): number {
  const longestSide = Math.max(dims.width, dims.height);
  const byDimension = longestSide > maxDimension ? maxDimension / longestSide : 1;

  const area = dims.width * dims.height;
  const byArea = area > maxPixels ? Math.sqrt(maxPixels / area) : 1;

  return Math.min(byDimension, byArea, 1);
}

export function previewDimensions(source: Dimensions): Dimensions {
  const scale = fitScale(source, PREVIEW_MAX_DIMENSION, MAX_CANVAS_PIXELS);
  return {
    width: Math.max(1, Math.round(source.width * scale)),
    height: Math.max(1, Math.round(source.height * scale)),
  };
}

/**
 * Dimensions actually used for export. Equal to the source unless the
 * source exceeds the canvas pixel ceiling, in which case it is downscaled
 * to fit and the caller should tell the user plainly what they're getting.
 */
export function exportDimensions(source: Dimensions): { dims: Dimensions; wasDownscaled: boolean } {
  const scale = fitScale(source, Number.POSITIVE_INFINITY, MAX_CANVAS_PIXELS);
  const dims = {
    width: Math.max(1, Math.round(source.width * scale)),
    height: Math.max(1, Math.round(source.height * scale)),
  };
  return { dims, wasDownscaled: scale < 1 };
}
