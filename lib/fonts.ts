import type { FontDef } from './types';

/**
 * Literal family names must match the @font-face declarations in
 * app/globals.css exactly. next/font/local is deliberately not used here: it
 * generates hashed, unstable family names, and canvas needs a literal string
 * to put in ctx.font.
 */
export const FONTS: FontDef[] = [
  { family: 'Inter', label: 'Inter (sans)', fallback: 'sans-serif' },
  { family: 'Lora', label: 'Lora (serif)', fallback: 'serif' },
  { family: 'Oswald', label: 'Oswald (condensed)', fallback: 'sans-serif' },
  { family: 'JetBrains Mono', label: 'JetBrains Mono', fallback: 'monospace' },
  { family: 'Archivo Black', label: 'Archivo Black', fallback: 'sans-serif' },
];

export const DEFAULT_FONT_FAMILY = FONTS[0].family;

/** Build the canvas font shorthand for a family + resolved pixel size. */
export function canvasFontString(family: string, fontPx: number): string {
  const def = FONTS.find((f) => f.family === family);
  const fallback = def?.fallback ?? 'sans-serif';
  return `700 ${fontPx}px "${family}", ${fallback}`;
}

const loadedByFamily = new Set<string>();

/**
 * Canvas's fillText does NOT trigger font loading, and silently falls back
 * to the default face with no error if the font isn't ready. Every render
 * must await this first. Cached per family so repeated renders (preview
 * re-draws on every slider tick) don't re-issue the check.
 */
export async function ensureFontsLoaded(family: string, fontPx: number): Promise<void> {
  if (loadedByFamily.has(family)) return;
  if (typeof document === 'undefined' || !('fonts' in document)) return;

  await document.fonts.load(`700 ${Math.max(16, Math.round(fontPx))}px "${family}"`);
  loadedByFamily.add(family);
}
