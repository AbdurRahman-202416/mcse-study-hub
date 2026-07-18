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

import { SubjectIcon } from "@/components/subject/subject-icon";
import { SyllabusChecklist } from "@/components/subject/syllabus-checklist";
import { Badge } from "@/components/ui/badge";
import {
  getBilingualSubjectCodes,
  getChapterSummaries,
  getQuestions,
  getSubject,
  getSyllabusMap,
} from "@/lib/content";

export const dynamicParams = false;

export function generateStaticParams(): { code: string }[] {
  return getBilingualSubjectCodes().map((code) => ({ code }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ code: string }>;
}): Promise<Metadata> {
  const { code } = await params;
  const s = getSubject(code, "bn");
  return { title: `${s.code} · ${s.title}`, description: s.description };
}

const TOOLS = [
  { href: "quiz", label: "কুইজ", icon: CircleHelp, blurb: "MCQ, সত্য/মিথ্যা ও আরও" },
  { href: "flashcards", label: "ফ্ল্যাশকার্ড", icon: Layers, blurb: "স্পেসড রিপিটিশন ডেক" },
  { href: "questions", label: "প্রশ্নব্যাংক", icon: FileQuestion, blurb: "অফিসিয়াল, সাজেশন, প্র্যাকটিস" },
  { href: "viva", label: "ভাইভা", icon: Mic, blurb: "মৌখিক ও ইন্টারভিউ প্রস্তুতি" },
  { href: "revision", label: "রিভিশন", icon: NotebookPen, blurb: "সংক্ষিপ্ত নোট" },
] as const;

export default async function BnSubjectPage({
  params,
}: {
  params: Promise<{ code: string }>;
}) {
  const { code } = await params;
  const subject = getSubject(code, "bn");
  const chapters = getChapterSummaries(code, "bn");
  const syllabusMap = getSyllabusMap(code, "bn");
  const questions = getQuestions(code, "bn");
  const officialCount = questions.filter((q) => q.provenance === "official").length;
  const totalMinutes = chapters.reduce((n, c) => n + c.readingMinutes, 0);

  return (
    <div lang="bn" className="mx-auto max-w-5xl px-4 py-10">
      <header className="mb-10">
        <div className="flex items-start gap-4">
          <div className="bg-primary/10 text-primary rounded-xl p-3">
            <SubjectIcon name={subject.icon} className="size-7" />
          </div>
          <div>
            <p className="code-plate text-primary text-sm font-semibold tracking-widest">
              {subject.code} · সেমিস্টার {subject.semester}
            </p>
            <h1 className="mt-1 text-3xl font-bold tracking-tight text-balance sm:text-4xl">
              {subject.title}
            </h1>
          </div>
        </div>
        <p className="text-muted-foreground mt-4 max-w-3xl">{subject.description}</p>
        <div className="text-muted-foreground mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm">
          <span>{subject.credits} ক্রেডিট</span>
          <span>·</span>
          <span>{subject.marks} নম্বর</span>
          <span>·</span>
          <span>{subject.classHours} ক্লাস ঘণ্টা</span>
          <span>·</span>
          <span className="flex items-center gap-1">
            <Clock className="size-3.5" aria-hidden />
            {chapters.length} অধ্যায়, প্রায় {Math.round(totalMinutes / 60)} ঘণ্টা পড়া
          </span>
        </div>
      </header>

      <section className="mb-10 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
        {TOOLS.map((t) => (
          <Link
            key={t.href}
            href={`/bn/subject/${subject.code}/${t.href}/`}
            className="group bg-card hover:border-primary/50 rounded-xl border p-4 transition-colors"
          >
            <t.icon className="text-primary size-5" aria-hidden />
            <p className="group-hover:text-primary mt-2 font-semibold">
              {t.label}
              {t.href === "questions" && officialCount > 0 ? (
                <span className="bg-official/10 text-official ms-2 rounded px-1.5 py-0.5 text-xs">
                  {officialCount} অফিসিয়াল
                </span>
              ) : null}
            </p>
            <p className="text-muted-foreground mt-0.5 text-xs">{t.blurb}</p>
          </Link>
        ))}
      </section>

      <section className="mb-10">
        <h2 className="mb-4 flex items-center gap-2 text-xl font-bold">
          <BookMarked className="text-primary size-5" aria-hidden />
          অধ্যায়সমূহ
        </h2>
        <ol className="grid grid-cols-1 gap-2">
          {chapters.map((c) => (
            <li key={c.slug}>
              <Link
                href={`/bn/subject/${subject.code}/${c.slug}/`}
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

      <section className="mb-10">
        <h2 className="mb-4 flex items-center gap-2 text-xl font-bold">
          <ScrollText className="text-primary size-5" aria-hidden />
          অফিসিয়াল কোর্স আউটলাইন
        </h2>
        <div className="bg-card rounded-xl border p-5">
          <p className="text-muted-foreground text-sm leading-relaxed">{subject.outline}</p>
          {subject.books.length > 0 ? (
            <>
              <h3 className="mt-4 mb-2 text-sm font-semibold">প্রস্তাবিত বই</h3>
              <ul className="text-muted-foreground list-disc space-y-1 ps-5 text-sm">
                {subject.books.map((b) => (
                  <li key={b}>{b}</li>
                ))}
              </ul>
            </>
          ) : null}
        </div>
      </section>

      {syllabusMap.length > 0 ? (
        <section>
          <h2 className="mb-1 text-xl font-bold">সিলেবাস কভারেজ</h2>
          <p className="text-muted-foreground mb-4 text-sm">
            অফিসিয়াল আউটলাইনের প্রতিটি বিষয় এখানে সংশ্লিষ্ট অধ্যায়ের সাথে ম্যাপ করা আছে। অধ্যায় পড়া শেষ করলে টিক চিহ্ন দেখা যাবে।
          </p>
          <div className="bg-card rounded-xl border p-5">
            <SyllabusChecklist
              subjectCode={subject.code}
              topics={syllabusMap}
              chapters={chapters}
              locale="bn"
            />
          </div>
        </section>
      ) : null}

      <Badge variant="outline" className="mt-8">
        Bangla content — Semester 1 pilot
      </Badge>
    </div>
  );
}
