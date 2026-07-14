"use client";

import * as React from "react";
import type { z } from "zod";

import {
  storageGet,
  storageSet,
  storageSubscribe,
  type StorageKey,
} from "@/lib/storage";

/**
 * React binding for one storage key: reactive across components and tabs.
 * Server snapshot is always the fallback, so SSR/hydration stay consistent.
 */
export function useStoredState<T>(
  key: StorageKey,
  schema: z.ZodType<T>,
  fallback: T,
): [T, (next: T | ((prev: T) => T)) => void] {
  const subscribe = React.useCallback(
    (cb: () => void) => storageSubscribe(key, cb),
    [key],
  );

  // Cache the parsed value; invalidate on change events only.
  const cache = React.useRef<{ raw: string | null; value: T } | null>(null);
  const getSnapshot = React.useCallback((): T => {
    const raw = window.localStorage.getItem(`mcse:v1:${key}`);
    if (cache.current && cache.current.raw === raw) return cache.current.value;
    const value = storageGet(key, schema, fallback);
    cache.current = { raw, value };
    return value;
    // eslint-disable-next-line react-hooks/exhaustive-deps -- schema/fallback are stable per call site
  }, [key]);

  const value = React.useSyncExternalStore(
    subscribe,
    getSnapshot,
    () => fallback,
  );

  const set = React.useCallback(
    (next: T | ((prev: T) => T)) => {
      const prev = storageGet(key, schema, fallback);
      const resolved =
        typeof next === "function" ? (next as (p: T) => T)(prev) : next;
      storageSet(key, resolved);
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps -- schema/fallback are stable per call site
    [key],
  );

  return [value, set];
}
