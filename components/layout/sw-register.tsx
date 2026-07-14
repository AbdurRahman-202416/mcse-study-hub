"use client";

import * as React from "react";

/** Registers the generated service worker (production builds only). */
export function SwRegister() {
  React.useEffect(() => {
    if (
      process.env.NODE_ENV !== "production" ||
      !("serviceWorker" in navigator)
    ) {
      return;
    }
    void navigator.serviceWorker.register("/sw.js");
  }, []);
  return null;
}
