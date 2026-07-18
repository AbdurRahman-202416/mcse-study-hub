"use client";

import * as React from "react";

import {
  DEFAULT_READING_PREFS,
  readerModesSchema,
  readingPrefsSchema,
  STORAGE_KEYS,
  type ReaderModes,
  type ReadingPrefs,
} from "@/lib/storage";
import { useStoredState } from "@/hooks/use-stored-state";

export function useReadingPrefs() {
  const [prefs, setPrefs] = useStoredState<ReadingPrefs>(
    STORAGE_KEYS.readingPrefs,
    readingPrefsSchema,
    DEFAULT_READING_PREFS,
  );

  // Apply as CSS variables on the root so .reader-prose picks them up.
  React.useEffect(() => {
    const root = document.documentElement;
    // Unitless multiplier, not a rem size: it scales the fluid base so the
    // responsive curve holds at every setting. Stored values are unchanged —
    // 1 still means 100% — so existing preferences carry over as-is.
    root.style.setProperty("--reader-font-scale", String(prefs.fontSize));
    root.style.setProperty("--reader-line-height", String(prefs.lineHeight));
    root.style.setProperty("--reader-measure", `${prefs.measure}rem`);
  }, [prefs]);

  return { prefs, setPrefs, reset: () => setPrefs(DEFAULT_READING_PREFS) };
}

const DEFAULT_MODES: ReaderModes = { reading: false, focus: false };

export function useReaderModes() {
  const [modes, setModes] = useStoredState<ReaderModes>(
    STORAGE_KEYS.readerModes,
    readerModesSchema,
    DEFAULT_MODES,
  );

  function toggle(mode: keyof ReaderModes) {
    setModes((prev) => ({ ...prev, [mode]: !prev[mode] }));
  }

  const dataMode =
    [modes.reading && "reading", modes.focus && "focus"]
      .filter(Boolean)
      .join(" ") || undefined;

  return { modes, toggle, dataMode };
}
