'use client';

import { ColourControl } from './ColourControl';
import { FontPicker } from './FontPicker';
import { PresetButtons } from './PresetButtons';
import { SliderControl } from './SliderControl';
import { TextControl } from './TextControl';
import { resolveFontPx } from '@/lib/geometry';
import type { WatermarkOptions } from '@/lib/types';

interface ControlsPanelProps {
  settings: WatermarkOptions;
  update: <K extends keyof WatermarkOptions>(key: K, value: WatermarkOptions[K]) => void;
  /** Source image dimensions, used only to show the resolved pixel size for orientation. */
  sourceDims: { width: number; height: number } | null;
}

export function ControlsPanel({ settings, update, sourceDims }: ControlsPanelProps) {
  const resolvedPx = sourceDims
    ? Math.round(resolveFontPx(settings.sizePct, sourceDims.width, sourceDims.height))
    : null;

  return (
    <div className="flex flex-col gap-5">
      <TextControl value={settings.text} onChange={(v) => update('text', v)} />
      <PresetButtons onSelect={(text) => update('text', text)} />

      <FontPicker value={settings.fontFamily} onChange={(v) => update('fontFamily', v)} />

      <SliderControl
        label="Size"
        value={settings.sizePct}
        min={1}
        max={15}
        step={0.25}
        onChange={(v) => update('sizePct', v)}
        formatValue={(v) => (resolvedPx ? `${v}% (~${resolvedPx}px)` : `${v}%`)}
      />

      <ColourControl value={settings.colour} onChange={(v) => update('colour', v)} />

      <SliderControl
        label="Opacity"
        value={settings.opacity}
        min={0.1}
        max={1}
        step={0.05}
        onChange={(v) => update('opacity', v)}
        formatValue={(v) => `${Math.round(v * 100)}%`}
      />

      <SliderControl
        label="Angle"
        value={settings.angleDeg}
        min={-90}
        max={90}
        step={1}
        onChange={(v) => update('angleDeg', v)}
        formatValue={(v) => `${v}°`}
      />

      <SliderControl
        label="Density"
        value={settings.gapX}
        min={0.25}
        max={4}
        step={0.25}
        onChange={(v) => {
          update('gapX', v);
          update('gapY', v);
        }}
        formatValue={(v) => (v <= 1 ? 'Tight' : v >= 2.5 ? 'Sparse' : 'Balanced')}
      />

      <label className="flex items-center gap-2 text-sm text-zinc-700 dark:text-zinc-300">
        <input
          type="checkbox"
          checked={settings.outline}
          onChange={(e) => update('outline', e.target.checked)}
          className="h-4 w-4 accent-[#92ba92]"
        />
        Add outline for legibility on busy backgrounds
      </label>
    </div>
  );
}
