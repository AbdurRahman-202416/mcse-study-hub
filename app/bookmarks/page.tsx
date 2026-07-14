import type { Metadata } from "next";

import { BookmarksClient } from "@/components/bookmarks/bookmarks-client";

export const metadata: Metadata = {
  title: "Bookmarks",
  description: "Chapters you saved to come back to.",
};

export default function BookmarksPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <h1 className="text-3xl font-bold tracking-tight">Bookmarks</h1>
      <p className="text-muted-foreground mt-2">
        Saved on this device — press <kbd className="bg-muted rounded border px-1.5 font-mono text-xs">b</kbd> in
        any chapter to bookmark it.
      </p>
      <BookmarksClient />
    </div>
  );
}
