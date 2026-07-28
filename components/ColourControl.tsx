'use client';

const SWATCHES = ['#f43f5e', '#ffffff', '#111827', '#92ba92', '#f59e0b', '#10b981'];

interface ColourControlProps {
  value: string;
  onChange: (hex: string) => void;
}

function isValidHex(value: string): boolean {
  return /^#[0-9a-fA-F]{6}$/.test(value);
}

export function ColourControl({ value, onChange }: ColourControlProps) {
  return (
    <div>
      <label className="mb-1 block text-sm font-medium text-zinc-700 dark:text-zinc-300">Colour</label>
      <div className="flex items-center gap-2">
        {SWATCHES.map((swatch) => (
          <button
            key={swatch}
            type="button"
            aria-label={`Use colour ${swatch}`}
            aria-pressed={value.toLowerCase() === swatch}
            onClick={() => onChange(swatch)}
            className={`h-7 w-7 rounded-full border-2 shadow-sm transition-transform hover:scale-110 ${
              value.toLowerCase() === swatch ? 'border-[#78938a] ring-2 ring-[#92ba92]/40 dark:ring-[#92ba92]/30' : 'border-white dark:border-zinc-600'
            }`}
            style={{ backgroundColor: swatch }}
          />
        ))}
        <input
          type="color"
          value={isValidHex(value) ? value : '#f43f5e'}
          onChange={(e) => onChange(e.target.value)}
          aria-label="Pick a custom colour"
          className="h-7 w-7 cursor-pointer rounded-full border-2 border-white p-0 shadow-sm dark:border-zinc-600"
        />
        <input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="#f43f5e"
          className="w-24 rounded-lg border border-[#78938a]/35 bg-white/90 px-2 py-1 text-sm text-zinc-900 outline-none focus:border-[#92ba92] focus:ring-1 focus:ring-[#92ba92] dark:border-zinc-700 dark:bg-zinc-900/60 dark:text-zinc-100"
        />
      </div>
    </div>
  );
}
