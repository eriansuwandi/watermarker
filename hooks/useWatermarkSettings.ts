'use client';

import { useCallback, useEffect, useState } from 'react';
import { DEFAULT_FONT_FAMILY } from '@/lib/fonts';
import type { WatermarkOptions } from '@/lib/types';

const STORAGE_KEY = 'watermarker:settings:v1';

export const DEFAULT_SETTINGS: WatermarkOptions = {
  text: 'For verification purposes only',
  fontFamily: DEFAULT_FONT_FAMILY,
  sizePct: 4,
  colour: '#f43f5e',
  opacity: 0.45,
  angleDeg: -30,
  gapX: 1.5,
  gapY: 1.5,
  outline: false,
};

function loadStoredSettings(): WatermarkOptions {
  if (typeof window === 'undefined') return DEFAULT_SETTINGS;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_SETTINGS;
    const parsed = JSON.parse(raw);
    // Merge over defaults so a settings shape added in a later release
    // doesn't leave new fields undefined for returning users.
    return { ...DEFAULT_SETTINGS, ...parsed };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

/**
 * Persists watermark styling choices (text, font, colour, etc.) to
 * localStorage. Deliberately never touches the uploaded image itself — that
 * lives only in memory for the current session, per the app's no-upload,
 * no-retention design.
 */
export function useWatermarkSettings() {
  const [settings, setSettings] = useState<WatermarkOptions>(DEFAULT_SETTINGS);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    setSettings(loadStoredSettings());
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated || typeof window === 'undefined') return;
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
  }, [settings, hydrated]);

  const update = useCallback(<K extends keyof WatermarkOptions>(key: K, value: WatermarkOptions[K]) => {
    setSettings((prev) => ({ ...prev, [key]: value }));
  }, []);

  const reset = useCallback(() => setSettings(DEFAULT_SETTINGS), []);

  return { settings, update, reset };
}
