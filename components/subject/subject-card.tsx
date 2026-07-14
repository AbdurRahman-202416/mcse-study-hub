"use client";

import Link from "next/link";

import { ProgressRing } from "@/components/subject/progress-ring";
import { Badge } from "@/components/ui/badge";
import { useProgressMap } from "@/hooks/use-reading-progress";
import { subjectIcon } from "@/lib/subject-icons";
import type { SubjectMeta } from "@/types/content";

interface SubjectCardProps {
  subject: SubjectMeta;
  chapterSlugs: string[];
}

export function SubjectCard({ subject, chapterSlugs }: SubjectCardProps) {
  const [progress] = useProgressMap();
  const Icon = subjectIcon(subject.icon);

  const completed = chapterSlugs.filter(
    (slug) => progress[`${subject.code}/${slug}`]?.completedAt,
  ).length;
  const pct =
    chapterSlugs.length > 0 ? (completed / chapterSlugs.length) * 100 : 0;

  return (
    <Link
      href={`/subject/${subject.code}/`}
      className="group bg-card hover:border-primary/50 relative flex flex-col rounded-xl border p-5 transition-colors"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="bg-primary/10 text-primary rounded-lg p-2.5">
          <Icon className="size-5" aria-hidden />
        </div>
        {subject.hasContent ? (
          <ProgressRing
            value={pct}
            label={`${completed} of ${chapterSlugs.length} chapters completed`}
          />
        ) : (
          <Badge variant="outline">Coming soon</Badge>
        )}
      </div>
      <p className="code-plate text-primary mt-4 text-xs font-semibold tracking-widest">
        {subject.code}
      </p>
      <h3 className="group-hover:text-primary mt-1 font-semibold text-balance transition-colors">
        {subject.title}
      </h3>
      <p className="text-muted-foreground mt-2 line-clamp-2 text-sm">
        {subject.description}
      </p>
      <p className="text-muted-foreground mt-auto pt-3 text-xs">
        {subject.credits} credits · {subject.classHours} hrs
        {subject.hasContent ? ` · ${chapterSlugs.length} chapters` : ""}
      </p>
    </Link>
  );
}
