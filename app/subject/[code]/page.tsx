import type { Metadata } from "next";
import Link from "next/link";
import {
  BookMarked,
  CircleHelp,
  Clock,
  FileQuestion,
  Layers,
  Mic,
  NotebookPen,
  ScrollText,
} from "lucide-react";

import { CourseJsonLd } from "@/components/seo/json-ld";
import { SubjectIcon } from "@/components/subject/subject-icon";
import { SyllabusChecklist } from "@/components/subject/syllabus-checklist";
import { Badge } from "@/components/ui/badge";
import {
  getChapterSummaries,
  getQuestions,
  getSubject,
  getSubjects,
  getSyllabusMap,
} from "@/lib/content";

export const dynamicParams = false;

export function generateStaticParams(): { code: string }[] {
  return getSubjects().map((s) => ({ code: s.code }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ code: string }>;
}): Promise<Metadata> {
  const { code } = await params;
  const s = getSubject(code);
  return { title: `${s.code} · ${s.title}`, description: s.description };
}

const TOOLS = [
  { href: "quiz", label: "Quiz", icon: CircleHelp, blurb: "MCQ, true/false & more" },
  { href: "flashcards", label: "Flashcards", icon: Layers, blurb: "Spaced repetition deck" },
  { href: "questions", label: "Question bank", icon: FileQuestion, blurb: "Official, suggestions, practice" },
  { href: "viva", label: "Viva", icon: Mic, blurb: "Oral & interview prep" },
  { href: "revision", label: "Revision", icon: NotebookPen, blurb: "Condensed notes" },
] as const;

export default async function SubjectPage({
  params,
}: {
  params: Promise<{ code: string }>;
}) {
  const { code } = await params;
  const subject = getSubject(code);
  const chapters = subject.hasContent ? getChapterSummaries(code) : [];
  const syllabusMap = subject.hasContent ? getSyllabusMap(code) : [];
  const questions = subject.hasContent ? getQuestions(code) : [];
  const officialCount = questions.filter((q) => q.provenance === "official").length;
  const totalMinutes = chapters.reduce((n, c) => n + c.readingMinutes, 0);

  return (
    <div className="mx-auto max-w-5xl px-4 py-10">
      <CourseJsonLd subject={subject} />
      <header className="mb-10">
        <div className="flex items-start gap-4">
          <div className="bg-primary/10 text-primary rounded-xl p-3">
            <SubjectIcon name={subject.icon} className="size-7" />
          </div>
          <div>
            <p className="code-plate text-primary text-sm font-semibold tracking-widest">
              {subject.code} · SEMESTER {subject.semester}
            </p>
            <h1 className="mt-1 text-3xl font-bold tracking-tight text-balance sm:text-4xl">
              {subject.title}
            </h1>
          </div>
        </div>
        <p className="text-muted-foreground mt-4 max-w-3xl">
          {subject.description}
        </p>
        <div className="text-muted-foreground mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm">
          <span>{subject.credits} credits</span>
          <span>·</span>
          <span>{subject.marks} marks</span>
          <span>·</span>
          <span>{subject.classHours} class hours</span>
          {subject.hasContent ? (
            <>
              <span>·</span>
              <span className="flex items-center gap-1">
                <Clock className="size-3.5" aria-hidden />
                {chapters.length} chapters, ~{Math.round(totalMinutes / 60)} h
                reading
              </span>
            </>
          ) : null}
        </div>
      </header>

      {!subject.hasContent ? (
        <div className="bg-card rounded-xl border p-6">
          <Badge variant="outline">Coming soon</Badge>
          <h2 className="mt-3 text-lg font-semibold">
            Full content for this paper isn’t ready yet
          </h2>
          <p className="text-muted-foreground mt-2 max-w-2xl text-sm">
            The official course outline below is from the NU syllabus
            (2021–22). Chapters, quizzes and flashcards will appear here once
            this paper’s content is generated.
          </p>
        </div>
      ) : (
        <>
          <section className="mb-10 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
            {TOOLS.map((t) => (
              <Link
                key={t.href}
                href={`/subject/${subject.code}/${t.href}/`}
                className="group bg-card hover:border-primary/50 rounded-xl border p-4 transition-colors"
              >
                <t.icon
                  className="text-primary size-5"
                  aria-hidden
                />
                <p className="group-hover:text-primary mt-2 font-semibold">
                  {t.label}
                  {t.href === "questions" && officialCount > 0 ? (
                    <span className="bg-official/10 text-official ms-2 rounded px-1.5 py-0.5 text-xs">
                      {officialCount} official
                    </span>
                  ) : null}
                </p>
                <p className="text-muted-foreground mt-0.5 text-xs">
                  {t.blurb}
                </p>
              </Link>
            ))}
          </section>

          <section className="mb-10">
            <h2 className="mb-4 flex items-center gap-2 text-xl font-bold">
              <BookMarked className="text-primary size-5" aria-hidden />
              Chapters
            </h2>
            <ol className="grid grid-cols-1 gap-2">
              {chapters.map((c) => (
                <li key={c.slug}>
                  <Link
                    href={`/subject/${subject.code}/${c.slug}/`}
                    className="group bg-card hover:border-primary/50 flex items-baseline gap-4 rounded-lg border p-4 transition-colors"
                  >
                    <span className="code-plate text-primary/70 w-8 shrink-0 text-right text-lg font-bold">
                      {String(c.order).padStart(2, "0")}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="group-hover:text-primary block font-semibold transition-colors">
                        {c.title}
                      </span>
                      <span className="text-muted-foreground mt-0.5 line-clamp-1 block text-sm">
                        {c.description}
                      </span>
                    </span>
                    <span className="text-muted-foreground shrink-0 font-mono text-xs">
                      {c.readingMinutes} min
                    </span>
                  </Link>
                </li>
              ))}
            </ol>
          </section>
        </>
      )}

      <section className="mb-10">
        <h2 className="mb-4 flex items-center gap-2 text-xl font-bold">
          <ScrollText className="text-primary size-5" aria-hidden />
          Official course outline
        </h2>
        <div className="bg-card rounded-xl border p-5">
          <p className="text-muted-foreground text-sm leading-relaxed">
            {subject.outline}
          </p>
          {subject.books.length > 0 ? (
            <>
              <h3 className="mt-4 mb-2 text-sm font-semibold">
                Suggested books
              </h3>
              <ul className="text-muted-foreground list-disc space-y-1 ps-5 text-sm">
                {subject.books.map((b) => (
                  <li key={b}>{b}</li>
                ))}
              </ul>
            </>
          ) : null}
        </div>
      </section>

      {subject.hasContent && syllabusMap.length > 0 ? (
        <section>
          <h2 className="mb-1 text-xl font-bold">Syllabus coverage</h2>
          <p className="text-muted-foreground mb-4 text-sm">
            Every topic from the official outline, mapped to its chapters.
            Ticks appear as you finish reading.
          </p>
          <div className="bg-card rounded-xl border p-5">
            <SyllabusChecklist
              subjectCode={subject.code}
              topics={syllabusMap}
              chapters={chapters}
            />
          </div>
        </section>
      ) : null}
    </div>
  );
}
