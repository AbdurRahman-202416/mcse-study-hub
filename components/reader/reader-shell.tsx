"use client";

import * as React from "react";
import { useRouter } from "next/navigation";

import { ChapterSidebar } from "@/components/reader/chapter-sidebar";
import { ReaderToolbar } from "@/components/reader/reader-toolbar";
import { TocRail } from "@/components/reader/toc-rail";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { useBookmarks } from "@/hooks/use-bookmarks";
import { useKeyboardShortcuts } from "@/hooks/use-keyboard-shortcuts";
import { useReadingProgress } from "@/hooks/use-reading-progress";
import { useReaderModes, useReadingPrefs } from "@/hooks/use-reading-prefs";
import type { Locale } from "@/lib/content";
import type { Chapter, ChapterSummary, SubjectMeta } from "@/types/content";

interface ReaderShellProps {
  subject: SubjectMeta;
  chapters: ChapterSummary[];
  chapter: Pick<Chapter, "slug" | "title" | "headings">;
  children: React.ReactNode;
  locale?: Locale;
}

export function ReaderShell({
  subject,
  chapters,
  chapter,
  children,
  locale = "en",
}: ReaderShellProps) {
  const router = useRouter();
  const base = locale === "bn" ? "/bn/subject" : "/subject";
  const articleRef = React.useRef<HTMLElement | null>(null);
  const prefs = useReadingPrefs();
  const modes = useReaderModes();
  const { isBookmarked, toggleBookmark } = useBookmarks();
  const { livePct } = useReadingProgress(subject.code, chapter.slug, articleRef);
  const [tocOpen, setTocOpen] = React.useState(false);
  const [helpOpen, setHelpOpen] = React.useState(false);

  const index = chapters.findIndex((c) => c.slug === chapter.slug);
  const prev = index > 0 ? chapters[index - 1] : null;
  const next = index < chapters.length - 1 ? chapters[index + 1] : null;

  useKeyboardShortcuts({
    "[": prev ? () => router.push(`${base}/${subject.code}/${prev.slug}/`) : undefined,
    "]": next ? () => router.push(`${base}/${subject.code}/${next.slug}/`) : undefined,
    b: () => toggleBookmark(subject.code, chapter.slug, chapter.title),
    t: () => setTocOpen((v) => !v),
    f: () => modes.toggle("focus"),
    r: () => modes.toggle("reading"),
    "?": () => setHelpOpen((v) => !v),
  });

  const focus = modes.modes.focus;

  return (
    <div
      data-mode={modes.dataMode}
      className="mx-auto grid grid-cols-1 max-w-7xl gap-8 px-4 lg:grid-cols-[15rem_minmax(0,1fr)] xl:grid-cols-[15rem_minmax(0,1fr)_13rem]"
    >
      {!focus ? (
        <aside className="sticky top-14 hidden max-h-[calc(100dvh-3.5rem)] overflow-y-auto py-6 pe-2 lg:block">
          <ChapterSidebar
            subject={subject}
            chapters={chapters}
            currentSlug={chapter.slug}
            locale={locale}
          />
        </aside>
      ) : (
        <div className="hidden lg:block" aria-hidden />
      )}

      <div className="min-w-0 py-2">
        <ReaderToolbar
          progressPct={livePct}
          bookmarked={isBookmarked(subject.code, chapter.slug)}
          onToggleBookmark={() =>
            toggleBookmark(subject.code, chapter.slug, chapter.title)
          }
          prefs={prefs}
          modes={modes}
          onOpenToc={() => setTocOpen(true)}
          helpOpen={helpOpen}
          onHelpOpenChange={setHelpOpen}
        />
        <article ref={articleRef} className="reader-prose mx-auto">
          {children}
        </article>
      </div>

      {!focus ? (
        <aside className="sticky top-14 hidden max-h-[calc(100dvh-3.5rem)] overflow-y-auto py-6 xl:block">
          <TocRail headings={chapter.headings} />
        </aside>
      ) : null}

      <Sheet open={tocOpen} onOpenChange={setTocOpen}>
        <SheetContent side="right" className="w-80 overflow-y-auto">
          <SheetHeader>
            <SheetTitle>Contents</SheetTitle>
            <SheetDescription className="sr-only">
              Chapter list and on-page headings
            </SheetDescription>
          </SheetHeader>
          <div className="grid grid-cols-1 gap-6 px-4 pb-8">
            <TocRail
              headings={chapter.headings}
              onNavigate={() => setTocOpen(false)}
            />
            <ChapterSidebar
              subject={subject}
              chapters={chapters}
              currentSlug={chapter.slug}
              onNavigate={() => setTocOpen(false)}
              locale={locale}
            />
          </div>
        </SheetContent>
      </Sheet>
    </div>
  );
}
