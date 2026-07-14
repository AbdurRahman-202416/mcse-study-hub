"use client";

import {
  bookmarksSchema,
  STORAGE_KEYS,
  type Bookmark,
} from "@/lib/storage";
import { useStoredState } from "@/hooks/use-stored-state";

export function useBookmarks() {
  const [bookmarks, setBookmarks] = useStoredState<Bookmark[]>(
    STORAGE_KEYS.bookmarks,
    bookmarksSchema,
    [],
  );

  function isBookmarked(subjectCode: string, chapterSlug: string): boolean {
    return bookmarks.some(
      (b) => b.subjectCode === subjectCode && b.chapterSlug === chapterSlug,
    );
  }

  function toggleBookmark(subjectCode: string, chapterSlug: string, title: string) {
    setBookmarks((prev) =>
      prev.some(
        (b) => b.subjectCode === subjectCode && b.chapterSlug === chapterSlug,
      )
        ? prev.filter(
            (b) =>
              !(b.subjectCode === subjectCode && b.chapterSlug === chapterSlug),
          )
        : [
            ...prev,
            { subjectCode, chapterSlug, title, addedAt: new Date().toISOString() },
          ],
    );
  }

  return { bookmarks, isBookmarked, toggleBookmark };
}
