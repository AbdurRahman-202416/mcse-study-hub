import Link from "next/link";
import { ArrowRight, GraduationCap } from "lucide-react";

import { ExamCountdownWidget } from "@/components/dashboard/exam-countdown-widget";
import { StreakWidget } from "@/components/dashboard/streak-widget";
import { ContinueReading } from "@/components/subject/continue-reading";
import { SubjectCard } from "@/components/subject/subject-card";
import { getChapterSummaries, getSubjects } from "@/lib/content";

export default function DashboardPage() {
  const subjects = getSubjects();
  const semester1 = subjects.filter((s) => s.semester === 1);
  const semester2 = subjects.filter((s) => s.semester === 2);

  const chapterSlugs = Object.fromEntries(
    subjects.map((s) => [
      s.code,
      s.hasContent ? getChapterSummaries(s.code).map((c) => c.slug) : [],
    ]),
  );
  const chapterTitles = Object.fromEntries(
    subjects
      .filter((s) => s.hasContent)
      .flatMap((s) =>
        getChapterSummaries(s.code).map((c) => [
          `${s.code}/${c.slug}`,
          `${c.title} — ${s.title}`,
        ]),
      ),
  );
  const subjectTitles = Object.fromEntries(
    subjects.map((s) => [s.code, s.title]),
  );

  return (
    <div className="mx-auto max-w-7xl px-4 py-10">
      <section className="mb-10">
        <p className="code-plate text-primary flex items-center gap-2 text-sm font-semibold tracking-widest">
          <GraduationCap className="size-4" aria-hidden />
          NATIONAL UNIVERSITY · MCSE
        </p>
        <h1 className="font-display mt-3 max-w-2xl text-4xl font-bold tracking-tight text-balance sm:text-5xl">
          Master of CSE, made readable.
        </h1>
        <p className="text-muted-foreground mt-4 max-w-xl text-lg">
          The full syllabus as an interactive eBook — teacher notes, reference
          books and real exam papers merged into chapters you can search, quiz
          and revise.
        </p>
      </section>

      <section className="mb-10 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <div className="sm:col-span-2 lg:col-span-1">
          <ContinueReading chapterTitles={chapterTitles} />
        </div>
        <StreakWidget />
        <ExamCountdownWidget subjectTitles={subjectTitles} />
      </section>

      <section className="mb-12">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-xl font-bold">Semester 1</h2>
          <Link
            href="/semester/1/"
            className="text-primary flex items-center gap-1 text-sm font-medium hover:underline"
          >
            View all <ArrowRight className="size-3.5" aria-hidden />
          </Link>
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {semester1
            .filter((s) => s.hasContent)
            .map((s) => (
              <SubjectCard
                key={s.code}
                subject={s}
                chapterSlugs={chapterSlugs[s.code]}
              />
            ))}
        </div>
      </section>

      <section>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-xl font-bold">Semester 2</h2>
          <Link
            href="/semester/2/"
            className="text-primary flex items-center gap-1 text-sm font-medium hover:underline"
          >
            View all <ArrowRight className="size-3.5" aria-hidden />
          </Link>
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {semester2.slice(0, 4).map((s) => (
            <SubjectCard
              key={s.code}
              subject={s}
              chapterSlugs={chapterSlugs[s.code]}
            />
          ))}
        </div>
      </section>
    </div>
  );
}
