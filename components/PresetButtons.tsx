'use client';

import { MAX_TEXT_LENGTH } from '@/lib/types';

interface PresetButtonsProps {
  onSelect: (text: string) => void;
}

function todayStamp(): string {
  const now = new Date();
  const dd = String(now.getDate()).padStart(2, '0');
  const mm = String(now.getMonth() + 1).padStart(2, '0');
  return `${dd}/${mm}/${now.getFullYear()}`;
}

export function PresetButtons({ onSelect }: PresetButtonsProps) {
  const stamp = todayStamp();
  const presets = [
    `For verification purposes only — ${stamp}`,
    `Copy — not valid as ID — ${stamp}`,
    `Provided to Luminary — ${stamp}`,
  ].map((preset) => preset.slice(0, MAX_TEXT_LENGTH));

  return (
    <div className="flex flex-wrap gap-2">
      {presets.map((preset) => (
        <button
          key={preset}
          type="button"
          onClick={() => onSelect(preset)}
          className="rounded-full border border-[#78938a]/35 bg-[#f1ddbf]/40 px-3 py-1 text-xs text-[#5c7a70] transition-colors hover:border-[#92ba92] hover:bg-[#92ba92]/15 dark:border-[#78938a]/40 dark:bg-[#92ba92]/10 dark:text-[#b7d3b7] dark:hover:border-[#92ba92] dark:hover:bg-[#92ba92]/20"
        >
          {preset}
        </button>
      ))}
    </div>
  );
}
