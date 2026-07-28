'use client';

import { useEffect, useRef } from 'react';
import { renderWatermark } from '@/lib/watermark';
import type { WatermarkOptions } from '@/lib/types';

interface PreviewCanvasProps {
  /** The downscaled preview bitmap, not the full-resolution source. */
  bitmap: ImageBitmap;
  options: WatermarkOptions;
}

/**
 * Renders through the exact same renderWatermark() used at export time, on
 * a bitmap already downscaled to PREVIEW_MAX_DIMENSION. Because type size
 * resolves as a percentage of the shorter side (lib/geometry.ts), this
 * downscaled render is a faithful preview of the full-resolution export —
 * not an approximation of it.
 */
export function PreviewCanvas({ bitmap, options }: PreviewCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const rafRef = useRef<number | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    rafRef.current = requestAnimationFrame(() => {
      renderWatermark(bitmap, options, canvas).catch((err) => {
        console.error('Preview render failed', err);
      });
    });

    return () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    };
  }, [bitmap, options]);

  return (
    <div className="checkerboard flex h-full w-full min-h-[320px] items-center justify-center overflow-hidden rounded-xl">
      <canvas ref={canvasRef} className="max-h-full max-w-full object-contain" />
    </div>
  );
}
