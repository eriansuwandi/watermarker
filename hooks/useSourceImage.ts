'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { UnsupportedFileError, decodeImageFile, previewDimensions } from '@/lib/image';

export interface SourceImage {
  /** Full-resolution decode, used only at export time. */
  full: ImageBitmap;
  /** Downscaled copy used for the interactive preview canvas. */
  preview: ImageBitmap;
  width: number;
  height: number;
}

/**
 * Owns the decoded ImageBitmaps for the currently loaded file. Nothing here
 * ever leaves the tab: no upload, no fetch, no storage. Old bitmaps are
 * explicitly closed on replacement/unmount, since ImageBitmap holds
 * decoder-backed memory the GC won't reliably reclaim promptly.
 */
export function useSourceImage() {
  const [image, setImage] = useState<SourceImage | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const currentRef = useRef<SourceImage | null>(null);

  const clear = useCallback(() => {
    currentRef.current?.full.close();
    currentRef.current?.preview.close();
    currentRef.current = null;
    setImage(null);
  }, []);

  const load = useCallback(async (file: File) => {
    setError(null);
    setLoading(true);
    try {
      const full = await decodeImageFile(file);
      const dims = previewDimensions({ width: full.width, height: full.height });
      const preview =
        dims.width === full.width && dims.height === full.height
          ? await createImageBitmap(full)
          : await createImageBitmap(full, { resizeWidth: dims.width, resizeHeight: dims.height, resizeQuality: 'high' });

      currentRef.current?.full.close();
      currentRef.current?.preview.close();

      const next: SourceImage = { full, preview, width: full.width, height: full.height };
      currentRef.current = next;
      setImage(next);
    } catch (err) {
      const message = err instanceof UnsupportedFileError ? err.message : 'Could not read that image file.';
      setError(message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => () => clear(), [clear]);

  return { image, error, loading, load, clear };
}
