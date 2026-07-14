"use client";

import Link from "next/link";
import { ArrowRight, BookOpen } from "lucide-react";

import { useProgressMap } from "@/hooks/use-reading-progress";
import { useMounted } from "@/hooks/use-mounted";

interface ContinueReadingProps {
  /** `${code}/${slug}` → title, provided by the server at build time. */
  chapterTitles: Record<string, string>;
}

export function ContinueReading({ chapterTitles }: ContinueReadingProps) {
  const [progress] = useProgressMap();
  const mounted = useMounted();
  if (!mounted) return null;

  const candidates = Object.entries(progress)
    .filter(([key, entry]) => chapterTitles[key] && !entry.completedAt)
    .sort(([, a], [, b]) => b.lastReadAt.localeCompare(a.lastReadAt));

  const latest = candidates[0];
  if (!latest) return null;

  const [key, entry] = latest;
  const [code, slug] = key.split("/");

  return (
    <Link
      href={`/subject/${code}/${slug}/`}
      className="group border-primary/30 bg-primary/5 hover:bg-primary/10 flex items-center gap-4 rounded-xl border p-4 transition-colors"
    >
      <div className="bg-primary text-primary-foreground rounded-lg p-2.5">
        <BookOpen className="size-5" aria-hidden />
      </div>
      <div className="min-w-0 flex-1">
        <p className="text-muted-foreground text-xs font-medium tracking-wide uppercase">
          Continue reading · {entry.pct}% done
        </p>
        <p className="truncate font-semibold">{chapterTitles[key]}</p>
      </div>
      <ArrowRight
        className="text-primary size-5 shrink-0 transition-transform group-hover:translate-x-0.5"
        aria-hidden
      />
    </Link>
  );
}
