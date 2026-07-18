"use client";

import Link from "next/link";
import { Bookmark, BookmarkX } from "lucide-react";

import { Button } from "@/components/ui/button";
import { useBookmarks } from "@/hooks/use-bookmarks";
import { useMounted } from "@/hooks/use-mounted";

export function BookmarksClient() {
  const { bookmarks, toggleBookmark } = useBookmarks();
  const mounted = useMounted();

  if (!mounted) return null;

  if (bookmarks.length === 0) {
    return (
      <div className="mt-10 flex flex-col items-center gap-3 py-10 text-center">
        <Bookmark className="text-muted-foreground/50 size-8" aria-hidden />
        <p className="font-medium">No bookmarks yet</p>
        <p className="text-muted-foreground max-w-sm text-sm">
          Open any chapter and press the bookmark button (or the{" "}
          <kbd className="bg-muted rounded border px-1 font-mono text-xs">b</kbd>{" "}
          key) to save it here.
        </p>
      </div>
    );
  }

  const sorted = [...bookmarks].sort((a, b) =>
    b.addedAt.localeCompare(a.addedAt),
  );

  return (
    <ul className="mt-6 grid grid-cols-1 gap-2">
      {sorted.map((b) => (
        <li
          key={`${b.subjectCode}/${b.chapterSlug}`}
          className="bg-card flex items-center gap-3 rounded-lg border p-3"
        >
          <Bookmark className="text-primary size-4 shrink-0" aria-hidden />
          <Link
            href={`/subject/${b.subjectCode}/${b.chapterSlug}/`}
            className="hover:text-primary min-w-0 flex-1 truncate font-medium"
          >
            {b.title}
          </Link>
          <span className="text-muted-foreground shrink-0 font-mono text-xs">
            {b.subjectCode}
          </span>
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label={`Remove bookmark: ${b.title}`}
            onClick={() =>
              toggleBookmark(b.subjectCode, b.chapterSlug, b.title)
            }
          >
            <BookmarkX className="size-4" />
          </Button>
        </li>
      ))}
    </ul>
  );
}
