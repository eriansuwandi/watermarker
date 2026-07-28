'use client';

import { useState } from 'react';
import { ControlsPanel } from '@/components/ControlsPanel';
import { Dropzone } from '@/components/Dropzone';
import { ExportBar } from '@/components/ExportBar';
import { PreviewCanvas } from '@/components/PreviewCanvas';
import { exportWatermarkedImage, triggerDownload } from '@/lib/export';
import { exportDimensions } from '@/lib/image';
import { useSourceImage } from '@/hooks/useSourceImage';
import { useWatermarkSettings } from '@/hooks/useWatermarkSettings';
import type { ExportFormat } from '@/lib/types';

export default function Home() {
  const { image, error, loading, load, clear } = useSourceImage();
  const { settings, update } = useWatermarkSettings();
  const [format, setFormat] = useState<ExportFormat>('image/png');
  const [quality, setQuality] = useState(0.9);
  const [exportError, setExportError] = useState<string | null>(null);

  const projected = image ? exportDimensions({ width: image.width, height: image.height }) : null;

  const handleExport = async () => {
    if (!image) return;
    setExportError(null);
    try {
      const result = await exportWatermarkedImage({ source: image.full, opts: settings, format, quality });
      triggerDownload(result.blob, result.filename);
    } catch {
      setExportError('Could not export that image. Try a different format or a smaller file.');
    }
  };

  return (
    <main className="mx-auto flex min-h-screen max-w-6xl flex-col gap-6 px-4 py-8 sm:px-6 lg:px-8">
      <header>
        <h1 className="bg-linear-to-r from-[#78938a] to-[#92ba92] bg-clip-text text-3xl font-extrabold text-transparent">
          Watermarker
        </h1>
        <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
          Overprint a document photo with custom text before you share it, so a copy can&apos;t be reused for
          anything else.
        </p>
      </header>

      <div className="flex items-start gap-2 rounded-2xl border border-[#92ba92]/40 bg-[#92ba92]/15 p-3 text-sm text-[#3f5540] shadow-sm shadow-[#92ba92]/10 dark:border-[#92ba92]/25 dark:bg-[#92ba92]/10 dark:text-[#b7d3b7] dark:shadow-none">
        <svg aria-hidden viewBox="0 0 24 24" className="mt-0.5 h-4 w-4 shrink-0" fill="none" stroke="currentColor" strokeWidth="2">
          <path strokeLinecap="round" strokeLinejoin="round" d="M12 15v2m-6 4h12a2 2 0 0 0 2-2v-6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2Zm10-10V7a4 4 0 1 0-8 0v2" />
        </svg>
        <span>
          Your image is processed entirely on this device. It is never uploaded, stored, or sent anywhere, even to
          us.
        </span>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1fr_360px]">
        <div className="flex flex-col gap-3">
          {image ? (
            <>
              <PreviewCanvas bitmap={image.preview} options={settings} />
              <div className="flex items-center justify-between text-xs text-zinc-500 dark:text-zinc-400">
                <button type="button" onClick={clear} className="font-medium text-[#5c7a70] underline decoration-[#92ba92] underline-offset-2 hover:text-[#3f5540] dark:text-[#9fc0a8] dark:hover:text-[#b7d3b7]">
                  Choose a different image
                </button>
                {projected && (
                  <span>
                    Source {image.width}×{image.height}px
                    {projected.wasDownscaled && ` — exporting at ${projected.dims.width}×${projected.dims.height}px (reduced to stay within browser limits)`}
                  </span>
                )}
              </div>
            </>
          ) : (
            <Dropzone onFile={load} />
          )}
          {loading && <p className="text-sm text-zinc-500">Reading image…</p>}
          {error && <p className="text-sm text-red-600 dark:text-red-400">{error}</p>}
        </div>

        <aside className="card-surface flex flex-col gap-5 rounded-2xl border p-4 shadow-lg shadow-[#78938a]/15 dark:shadow-none">
          <ControlsPanel settings={settings} update={update} sourceDims={image ? { width: image.width, height: image.height } : null} />
          <ExportBar
            format={format}
            quality={quality}
            onFormatChange={setFormat}
            onQualityChange={setQuality}
            onExport={handleExport}
            disabled={!image}
          />
          {exportError && <p className="text-sm text-red-600 dark:text-red-400">{exportError}</p>}
        </aside>
      </div>
    </main>
  );
}
