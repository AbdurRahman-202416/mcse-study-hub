import Link from "next/link";
import { ArrowLeft, ArrowRight } from "lucide-react";

import type { Locale } from "@/lib/content";
import type { ChapterSummary } from "@/types/content";

interface PrevNextProps {
  subjectCode: string;
  prev: ChapterSummary | null;
  next: ChapterSummary | null;
  locale?: Locale;
}

export function PrevNext({ subjectCode, prev, next, locale = "en" }: PrevNextProps) {
  const base = locale === "bn" ? "/bn/subject" : "/subject";
  const prevLabel = locale === "bn" ? "পূর্ববর্তী" : "Previous";
  const nextLabel = locale === "bn" ? "পরবর্তী" : "Next";

  return (
    <nav
      aria-label="Chapter navigation"
      className="mt-10 grid grid-cols-1 gap-3 sm:grid-cols-2"
    >
      {prev ? (
        <Link
          href={`${base}/${subjectCode}/${prev.slug}/`}
          className="group hover:border-primary/50 hover:bg-accent/40 rounded-lg border p-4 transition-colors"
        >
          <span className="text-muted-foreground flex items-center gap-1 text-xs">
            <ArrowLeft className="size-3.5" aria-hidden /> {prevLabel}
          </span>
          <span className="group-hover:text-primary mt-1 block font-medium">
            {prev.title}
          </span>
        </Link>
      ) : (
        <span aria-hidden />
      )}
      {next ? (
        <Link
          href={`${base}/${subjectCode}/${next.slug}/`}
          className="group hover:border-primary/50 hover:bg-accent/40 rounded-lg border p-4 text-right transition-colors"
        >
          <span className="text-muted-foreground flex items-center justify-end gap-1 text-xs">
            {nextLabel} <ArrowRight className="size-3.5" aria-hidden />
          </span>
          <span className="group-hover:text-primary mt-1 block font-medium">
            {next.title}
          </span>
        </Link>
      ) : null}
    </nav>
  );
}
