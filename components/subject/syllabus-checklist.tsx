"use client";

import Link from "next/link";
import { CircleCheck, Circle } from "lucide-react";

import { useProgressMap } from "@/hooks/use-reading-progress";
import type { Locale } from "@/lib/content";
import type { ChapterSummary, SyllabusTopic } from "@/types/content";

interface SyllabusChecklistProps {
  subjectCode: string;
  topics: SyllabusTopic[];
  chapters: ChapterSummary[];
  locale?: Locale;
}

/** Every official syllabus topic with its covering chapters and read state. */
export function SyllabusChecklist({
  subjectCode,
  topics,
  chapters,
  locale = "en",
}: SyllabusChecklistProps) {
  const [progress] = useProgressMap();
  const bySlug = new Map(chapters.map((c) => [c.slug, c]));
  const base = locale === "bn" ? "/bn/subject" : "/subject";

  return (
    <ol className="space-y-3">
      {topics.map((topic) => {
        const covering = topic.chapters
          .map((slug) => bySlug.get(slug))
          .filter((c): c is ChapterSummary => Boolean(c));
        const done =
          covering.length > 0 &&
          covering.every((c) =>
            Boolean(progress[`${subjectCode}/${c.slug}`]?.completedAt),
          );
        return (
          <li key={topic.topic} className="flex gap-3">
            {done ? (
              <CircleCheck
                className="text-official mt-0.5 size-4.5 shrink-0"
                aria-label="Read"
              />
            ) : (
              <Circle
                className="text-muted-foreground/40 mt-0.5 size-4.5 shrink-0"
                aria-label="Not read yet"
              />
            )}
            <div className="min-w-0">
              <p className="text-sm font-medium">{topic.topic}</p>
              <p className="text-muted-foreground mt-0.5 text-xs">
                {covering.map((c, i) => (
                  <span key={c.slug}>
                    {i > 0 ? " · " : ""}
                    <Link
                      href={`${base}/${subjectCode}/${c.slug}/`}
                      className="hover:text-primary underline-offset-2 hover:underline"
                    >
                      Ch {c.order}: {c.title}
                    </Link>
                  </span>
                ))}
              </p>
            </div>
          </li>
        );
      })}
    </ol>
  );
}
