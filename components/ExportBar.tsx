'use client';

import { useState } from 'react';
import type { ExportFormat } from '@/lib/types';

interface ExportBarProps {
  format: ExportFormat;
  quality: number;
  onFormatChange: (format: ExportFormat) => void;
  onQualityChange: (quality: number) => void;
  onExport: () => Promise<void>;
  disabled: boolean;
}

const FORMAT_LABELS: Record<ExportFormat, string> = {
  'image/png': 'PNG (lossless)',
  'image/jpeg': 'JPEG',
  'image/webp': 'WebP',
};

const LOSSY_FORMATS: ExportFormat[] = ['image/jpeg', 'image/webp'];

export function ExportBar({ format, quality, onFormatChange, onQualityChange, onExport, disabled }: ExportBarProps) {
  const [isExporting, setIsExporting] = useState(false);
  const showQuality = LOSSY_FORMATS.includes(format);

  const handleExport = async () => {
    setIsExporting(true);
    try {
      await onExport();
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div className="flex flex-col gap-3 border-t border-[#78938a]/25 pt-4 dark:border-zinc-800">
      <div className="flex items-center gap-3">
        <label className="text-sm font-medium text-zinc-700 dark:text-zinc-300">Format</label>
        <select
          value={format}
          onChange={(e) => onFormatChange(e.target.value as ExportFormat)}
          className="rounded-lg border border-[#78938a]/35 bg-white/90 px-2 py-1.5 text-sm text-zinc-900 outline-none focus:border-[#92ba92] dark:border-zinc-700 dark:bg-zinc-900/60 dark:text-zinc-100"
        >
          {(Object.keys(FORMAT_LABELS) as ExportFormat[]).map((f) => (
            <option key={f} value={f}>
              {FORMAT_LABELS[f]}
            </option>
          ))}
        </select>
      </div>

      {showQuality && (
        <div>
          <div className="mb-1 flex items-center justify-between">
            <label className="text-sm font-medium text-zinc-700 dark:text-zinc-300">Quality</label>
            <span className="text-xs tabular-nums text-zinc-400">{Math.round(quality * 100)}%</span>
          </div>
          <input
            type="range"
            min={0.4}
            max={1}
            step={0.05}
            value={quality}
            onChange={(e) => onQualityChange(Number(e.target.value))}
            className="w-full accent-[#92ba92]"
          />
        </div>
      )}

      <button
        type="button"
        onClick={handleExport}
        disabled={disabled || isExporting}
        className="w-full rounded-xl bg-linear-to-r from-[#78938a] to-[#92ba92] px-4 py-2.5 text-sm font-semibold text-white shadow-md shadow-[#78938a]/30 transition-all hover:shadow-lg hover:shadow-[#78938a]/40 disabled:cursor-not-allowed disabled:opacity-50 disabled:shadow-none dark:shadow-none"
      >
        {isExporting ? 'Rendering…' : 'Download watermarked image'}
      </button>
    </div>
  );
}
