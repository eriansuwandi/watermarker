'use client';

import { FONTS } from '@/lib/fonts';

interface FontPickerProps {
  value: string;
  onChange: (family: string) => void;
}

export function FontPicker({ value, onChange }: FontPickerProps) {
  return (
    <div>
      <label className="mb-1 block text-sm font-medium text-zinc-700 dark:text-zinc-300">Font</label>
      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
        {FONTS.map((font) => (
          <button
            key={font.family}
            type="button"
            onClick={() => onChange(font.family)}
            aria-pressed={value === font.family}
            className={`rounded-lg border px-3 py-2 text-left text-sm transition-colors ${
              value === font.family
                ? 'border-[#92ba92] bg-[#92ba92]/15 text-[#3f5540] dark:border-[#92ba92] dark:bg-[#92ba92]/15 dark:text-[#b7d3b7]'
                : 'border-zinc-200 bg-white/70 hover:border-[#92ba92]/60 hover:bg-[#92ba92]/10 dark:border-zinc-700 dark:bg-transparent dark:hover:border-zinc-600'
            }`}
            style={{ fontFamily: `"${font.family}", ${font.fallback}` }}
          >
            {font.label}
          </button>
        ))}
      </div>
    </div>
  );
}
