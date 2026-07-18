/**
 * Single source of truth for ALL client-side state on this static site.
 * Every value lives in localStorage under a namespaced, schema-versioned key
 * and is zod-guarded on read (corrupt values fall back to the default).
 */
import { z } from "zod";

export const STORAGE_PREFIX = "mcse:v1:";

/* ------------------------------- schemas -------------------------------- */

export const bookmarkSchema = z.object({
  subjectCode: z.string(),
  chapterSlug: z.string(),
  title: z.string(),
  addedAt: z.string(),
});
export type Bookmark = z.infer<typeof bookmarkSchema>;
export const bookmarksSchema = z.array(bookmarkSchema);

export const progressEntrySchema = z.object({
  pct: z.number().min(0).max(100),
  completedAt: z.string().optional(),
  lastReadAt: z.string(),
});
export type ProgressEntry = z.infer<typeof progressEntrySchema>;
/** key: `${subjectCode}/${chapterSlug}` */
export const progressSchema = z.record(z.string(), progressEntrySchema);
export type ProgressMap = z.infer<typeof progressSchema>;

export const readingPrefsSchema = z.object({
  fontSize: z.number().min(0.85).max(1.35),
  lineHeight: z.number().min(1.4).max(2.2),
  // Lower bound widened to 30 so the narrower default still leaves room to
  // tighten, and so any previously stored value stays valid.
  measure: z.number().min(30).max(60),
});
export type ReadingPrefs = z.infer<typeof readingPrefsSchema>;
export const DEFAULT_READING_PREFS: ReadingPrefs = {
  fontSize: 1,
  lineHeight: 1.75,
  // 45rem measured at 88 characters per line — well past the 45–75 range where
  // the eye reliably finds the next line. 38rem lands at ~73.
  measure: 38,
};

export const readerModesSchema = z.object({
  reading: z.boolean(),
  focus: z.boolean(),
});
export type ReaderModes = z.infer<typeof readerModesSchema>;

export const quizAttemptSchema = z.object({
  subjectCode: z.string(),
  finishedAt: z.string(),
  total: z.number().int(),
  correct: z.number().int(),
  types: z.array(z.string()),
  difficulty: z.string(),
});
export type QuizAttempt = z.infer<typeof quizAttemptSchema>;
export const quizHistorySchema = z.array(quizAttemptSchema);

export const cardStateSchema = z.object({
  box: z.union([z.literal(1), z.literal(2), z.literal(3)]),
  due: z.string(),
});
export type CardState = z.infer<typeof cardStateSchema>;
/** key: `${subjectCode}/${cardId}` */
export const cardStatesSchema = z.record(z.string(), cardStateSchema);
export type CardStates = z.infer<typeof cardStatesSchema>;

/** Days with any study activity, as YYYY-MM-DD strings. */
export const activityLogSchema = z.array(z.string());

export const plannerTaskSchema = z.object({
  id: z.string(),
  title: z.string(),
  date: z.string(),
  done: z.boolean(),
});
export type PlannerTask = z.infer<typeof plannerTaskSchema>;
export const plannerSchema = z.object({
  examDates: z.record(z.string(), z.string()),
  tasks: z.array(plannerTaskSchema),
});
export type PlannerState = z.infer<typeof plannerSchema>;
export const DEFAULT_PLANNER: PlannerState = { examDates: {}, tasks: [] };

export const STORAGE_KEYS = {
  bookmarks: "bookmarks",
  progress: "progress",
  readingPrefs: "reading-prefs",
  readerModes: "reader-modes",
  quizHistory: "quiz-history",
  cardStates: "card-states",
  activityLog: "activity-log",
  planner: "planner",
} as const;
export type StorageKey = (typeof STORAGE_KEYS)[keyof typeof STORAGE_KEYS];

/* ------------------------------ read/write ------------------------------ */

const SAME_TAB_EVENT = "mcse-storage";

export function storageGet<T>(key: StorageKey, schema: z.ZodType<T>, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  try {
    const raw = window.localStorage.getItem(STORAGE_PREFIX + key);
    if (raw === null) return fallback;
    return schema.parse(JSON.parse(raw));
  } catch {
    return fallback;
  }
}

export function storageSet<T>(key: StorageKey, value: T): void {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(STORAGE_PREFIX + key, JSON.stringify(value));
  window.dispatchEvent(new CustomEvent(SAME_TAB_EVENT, { detail: key }));
}

/** Subscribe to changes of one key from this tab or others. */
export function storageSubscribe(key: StorageKey, onChange: () => void): () => void {
  const onCustom = (e: Event) => {
    if ((e as CustomEvent).detail === key) onChange();
  };
  const onStorage = (e: StorageEvent) => {
    if (e.key === STORAGE_PREFIX + key) onChange();
  };
  window.addEventListener(SAME_TAB_EVENT, onCustom);
  window.addEventListener("storage", onStorage);
  return () => {
    window.removeEventListener(SAME_TAB_EVENT, onCustom);
    window.removeEventListener("storage", onStorage);
  };
}

/* ------------------------------ streak math ----------------------------- */

export function toDayString(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function addDays(day: string, delta: number): string {
  const [y, m, d] = day.split("-").map(Number);
  const date = new Date(y, m - 1, d + delta);
  return toDayString(date);
}

/** Consecutive active days ending today or yesterday (grace for "not yet today"). */
export function currentStreak(activeDays: string[], today: string): number {
  const days = new Set(activeDays);
  let cursor = days.has(today) ? today : addDays(today, -1);
  let streak = 0;
  while (days.has(cursor)) {
    streak += 1;
    cursor = addDays(cursor, -1);
  }
  return streak;
}

export function bestStreak(activeDays: string[]): number {
  const sorted = [...new Set(activeDays)].sort();
  let best = 0;
  let run = 0;
  let prev: string | null = null;
  for (const day of sorted) {
    run = prev !== null && addDays(prev, 1) === day ? run + 1 : 1;
    best = Math.max(best, run);
    prev = day;
  }
  return best;
}

/** Record activity for today; returns the updated log. */
export function recordActivity(log: string[], today: string): string[] {
  return log.includes(today) ? log : [...log, today].sort();
}
