import type { Metadata } from "next";

import { SubjectCard } from "@/components/subject/subject-card";
import { getChapterSummaries, getSubjects } from "@/lib/content";

export const dynamicParams = false;

export function generateStaticParams(): { sem: string }[] {
  return [{ sem: "1" }, { sem: "2" }];
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ sem: string }>;
}): Promise<Metadata> {
  const { sem } = await params;
  return {
    title: `Semester ${sem}`,
    description: `All Semester ${sem} papers of the NU MCSE program with syllabus outlines and study material.`,
  };
}

export default async function SemesterPage({
  params,
}: {
  params: Promise<{ sem: string }>;
}) {
  const { sem } = await params;
  const semester = Number(sem) as 1 | 2;
  const subjects = getSubjects().filter((s) => s.semester === semester);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10">
      <p className="code-plate text-primary text-sm font-semibold tracking-widest">
        SEMESTER {semester}
      </p>
      <h1 className="mt-2 text-3xl font-bold tracking-tight">
        Semester {semester} papers
      </h1>
      <p className="text-muted-foreground mt-2 max-w-2xl">
        {semester === 1
          ? "Any four papers are taken. Full study content is available for the four papers offered at our college."
          : "Any four papers are taken in the second semester, plus the project. Outlines are available now; full content is coming."}
      </p>
      <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {subjects.map((s) => (
          <SubjectCard
            key={s.code}
            subject={s}
            chapterSlugs={
              s.hasContent
                ? getChapterSummaries(s.code).map((c) => c.slug)
                : []
            }
          />
        ))}
      </div>
    </div>
  );
}
