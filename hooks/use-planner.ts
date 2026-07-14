"use client";

import { useStoredState } from "@/hooks/use-stored-state";
import {
  DEFAULT_PLANNER,
  plannerSchema,
  STORAGE_KEYS,
  type PlannerState,
} from "@/lib/storage";

export function usePlanner() {
  return useStoredState<PlannerState>(
    STORAGE_KEYS.planner,
    plannerSchema,
    DEFAULT_PLANNER,
  );
}

/** Whole days from `today` (YYYY-MM-DD) to `day`; negative if past. */
export function daysUntil(day: string, today: string): number {
  const [y1, m1, d1] = today.split("-").map(Number);
  const [y2, m2, d2] = day.split("-").map(Number);
  const a = new Date(y1, m1 - 1, d1);
  const b = new Date(y2, m2 - 1, d2);
  return Math.round((b.getTime() - a.getTime()) / 86_400_000);
}
