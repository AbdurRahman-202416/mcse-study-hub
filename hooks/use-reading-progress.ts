"use client";

import * as React from "react";

import {
  activityLogSchema,
  progressSchema,
  recordActivity,
  STORAGE_KEYS,
  toDayString,
  type ProgressMap,
} from "@/lib/storage";
import { useStoredState } from "@/hooks/use-stored-state";

const COMPLETE_THRESHOLD = 90;

export function useProgressMap() {
  return useStoredState<ProgressMap>(
    STORAGE_KEYS.progress,
    progressSchema,
    {},
  );
}

export function useActivityLog() {
  return useStoredState<string[]>(
    STORAGE_KEYS.activityLog,
    activityLogSchema,
    [],
  );
}

/**
 * Tracks scroll progress through the article element, persists the max
 * percentage reached, marks complete at >=90%, and logs today's activity.
 */
export function useReadingProgress(
  subjectCode: string,
  chapterSlug: string,
  articleRef: React.RefObject<HTMLElement | null>,
) {
  const [progressMap, setProgressMap] = useProgressMap();
  const [, setActivity] = useActivityLog();
  const key = `${subjectCode}/${chapterSlug}`;
  const entry = progressMap[key];
  const [pct, setPct] = React.useState(0);

  // Log study activity once per mount.
  React.useEffect(() => {
    setActivity((log) => recordActivity(log, toDayString(new Date())));
    // eslint-disable-next-line react-hooks/exhaustive-deps -- once per chapter visit
  }, [key]);

  React.useEffect(() => {
    const el = articleRef.current;
    if (!el) return;

    let ticking = false;
    let maxPct = 0;

    function measure() {
      ticking = false;
      const rect = el!.getBoundingClientRect();
      const viewport = window.innerHeight;
      const total = rect.height - viewport;
      const scrolled = Math.min(Math.max(-rect.top, 0), Math.max(total, 0));
      const current =
        total <= 0 ? 100 : Math.round((scrolled / total) * 100);
      setPct(current);
      maxPct = Math.max(maxPct, current);
    }

    function onScroll() {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(measure);
      }
    }

    measure();
    window.addEventListener("scroll", onScroll, { passive: true });

    const persist = window.setInterval(() => {
      if (maxPct <= 0) return;
      setProgressMap((prev) => {
        const existing = prev[key];
        const newPct = Math.max(existing?.pct ?? 0, maxPct);
        if (existing && existing.pct === newPct) return prev;
        return {
          ...prev,
          [key]: {
            pct: newPct,
            lastReadAt: new Date().toISOString(),
            completedAt:
              existing?.completedAt ??
              (newPct >= COMPLETE_THRESHOLD ? new Date().toISOString() : undefined),
          },
        };
      });
    }, 3000);

    return () => {
      window.removeEventListener("scroll", onScroll);
      window.clearInterval(persist);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- re-run per chapter
  }, [key]);

  return {
    livePct: pct,
    savedPct: entry?.pct ?? 0,
    completed: Boolean(entry?.completedAt),
  };
}
