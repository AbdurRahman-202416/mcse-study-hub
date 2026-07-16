"use client";

import Link from "next/link";
import { CircleCheck } from "lucide-react";

import { useProgressMap } from "@/hooks/use-reading-progress";
import type { Locale } from "@/lib/content";
import { cn } from "@/lib/utils";
import type { ChapterSummary, SubjectMeta } from "@/types/content";

interface ChapterSidebarProps {
  subject: SubjectMeta;
  chapters: ChapterSummary[];
  currentSlug: string;
  onNavigate?: () => void;
  locale?: Locale;
}

export function ChapterSidebar({
  subject,
  chapters,
  currentSlug,
  onNavigate,
  locale = "en",
}: ChapterSidebarProps) {
  const [progress] = useProgressMap();
  const base = locale === "bn" ? "/bn/subject" : "/subject";

  return (
    <nav aria-label="Chapters" className="text-sm">
      <Link
        href={`${base}/${subject.code}/`}
        className="code-plate text-primary hover:underline"
        onClick={onNavigate}
      >
        {subject.code}
      </Link>
      <p className="mt-0.5 mb-3 font-semibold">{subject.title}</p>
      <ul className="space-y-0.5">
        {chapters.map((c) => {
          const done = Boolean(progress[`${subject.code}/${c.slug}`]?.completedAt);
          const active = c.slug === currentSlug;
          return (
            <li key={c.slug}>
              <Link
                href={`${base}/${subject.code}/${c.slug}/`}
                aria-current={active ? "page" : undefined}
                onClick={onNavigate}
                className={cn(
                  "hover:bg-accent flex items-start gap-2 rounded-md px-2 py-1.5",
                  active
                    ? "bg-accent text-accent-foreground font-medium"
                    : "text-muted-foreground",
                )}
              >
                <span className="text-muted-foreground/70 w-5 shrink-0 pt-px text-right font-mono text-xs">
                  {c.order}
                </span>
                <span className="min-w-0 flex-1">{c.title}</span>
                {done ? (
                  <CircleCheck
                    className="text-official mt-0.5 size-3.5 shrink-0"
                    aria-label="Completed"
                  />
                ) : null}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
