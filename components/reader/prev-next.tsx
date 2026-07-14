import Link from "next/link";
import { ArrowLeft, ArrowRight } from "lucide-react";

import type { ChapterSummary } from "@/types/content";

interface PrevNextProps {
  subjectCode: string;
  prev: ChapterSummary | null;
  next: ChapterSummary | null;
}

export function PrevNext({ subjectCode, prev, next }: PrevNextProps) {
  return (
    <nav
      aria-label="Chapter navigation"
      className="mt-10 grid gap-3 sm:grid-cols-2"
    >
      {prev ? (
        <Link
          href={`/subject/${subjectCode}/${prev.slug}/`}
          className="group hover:border-primary/50 hover:bg-accent/40 rounded-lg border p-4 transition-colors"
        >
          <span className="text-muted-foreground flex items-center gap-1 text-xs">
            <ArrowLeft className="size-3.5" aria-hidden /> Previous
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
          href={`/subject/${subjectCode}/${next.slug}/`}
          className="group hover:border-primary/50 hover:bg-accent/40 rounded-lg border p-4 text-right transition-colors"
        >
          <span className="text-muted-foreground flex items-center justify-end gap-1 text-xs">
            Next <ArrowRight className="size-3.5" aria-hidden />
          </span>
          <span className="group-hover:text-primary mt-1 block font-medium">
            {next.title}
          </span>
        </Link>
      ) : null}
    </nav>
  );
}
