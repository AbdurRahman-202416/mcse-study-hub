"use client";

import * as React from "react";

export interface ShortcutMap {
  [key: string]: (() => void) | undefined;
}

function isTypingTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  return (
    target.isContentEditable ||
    ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName)
  );
}

/**
 * Single-key shortcuts (no modifier), suppressed while typing or when a
 * dialog is open. Key names are KeyboardEvent.key values.
 */
export function useKeyboardShortcuts(shortcuts: ShortcutMap) {
  const ref = React.useRef<ShortcutMap>({});
  React.useEffect(() => {
    ref.current = shortcuts;
  });

  React.useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (isTypingTarget(e.target)) return;
      if (document.querySelector("[role=dialog][data-state=open]")) return;
      const handler = ref.current[e.key];
      if (handler) {
        e.preventDefault();
        handler();
      }
    }
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, []);
}
