'use client';

import { MAX_TEXT_LENGTH } from '@/lib/types';

interface TextControlProps {
  value: string;
  onChange: (value: string) => void;
}

export function TextControl({ value, onChange }: TextControlProps) {
  const remaining = MAX_TEXT_LENGTH - value.length;
  const isNearLimit = remaining <= 20;

  return (
    <div>
      <div className="mb-1 flex items-center justify-between">
        <label htmlFor="watermark-text" className="text-sm font-medium text-zinc-700 dark:text-zinc-300">
          Watermark text
        </label>
        <span className={`text-xs tabular-nums ${isNearLimit ? 'text-amber-600 dark:text-amber-400' : 'text-zinc-400'}`}>
          {value.length}/{MAX_TEXT_LENGTH}
        </span>
      </div>
      <textarea
        id="watermark-text"
        value={value}
        maxLength={MAX_TEXT_LENGTH}
        onChange={(e) => onChange(e.target.value.slice(0, MAX_TEXT_LENGTH))}
        rows={3}
        placeholder="For verification purposes only"
        className="w-full resize-none rounded-lg border border-[#78938a]/35 bg-white/90 p-2.5 text-sm text-zinc-900 outline-none focus:border-[#92ba92] focus:ring-1 focus:ring-[#92ba92] dark:border-zinc-700 dark:bg-zinc-900/60 dark:text-zinc-100"
      />
    </div>
  );
}
