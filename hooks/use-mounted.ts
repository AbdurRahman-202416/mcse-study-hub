import { useSyncExternalStore } from "react";

const emptySubscribe = () => () => {};

/** True after hydration; false during SSR render. No effect/setState needed. */
export function useMounted(): boolean {
  return useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false,
  );
}
