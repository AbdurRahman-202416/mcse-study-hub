import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Target } from "lucide-react";

import { ToolPageHeader } from "@/components/subject/tool-page-header";
import {
  getChapterSummaries,
  getGlossary,
  getSubject,
} from "@/lib/content";
import { contentSubjectParams } from "@/lib/static-params";

export const dynamicParams = false;
export const generateStaticParams = contentSubjectParams;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ code: string }>;
}): Promise<Metadata> {
  const { code } = await params;
  return { title: `Revision · ${getSubject(code).title}` };
}

export default async function RevisionPage({
  params,
}: {
  params: Promise<{ code: string }>;
}) {
  const { code } = await params;
  const subject = getSubject(code);
  const chapters = getChapterSummaries(code);
  const glossary = getGlossary(code);

  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <ToolPageHeader
        subject={subject}
        title="Revision sheet"
        blurb="One condensed pass over every chapter: what you must be able to do, and the terms you must be able to define."
      />
      <ol className="grid grid-cols-1 gap-6">
        {chapters.map((c) => {
          const terms = glossary.filter((g) => g.chapterSlug === c.slug);
          return (
            <li key={c.slug} className="bg-card rounded-xl border p-5">
              <div className="flex items-baseline justify-between gap-3">
                <h2 className="font-semibold">
                  <span className="code-plate text-primary/70 me-2">
                    {String(c.order).padStart(2, "0")}
                  </span>
                  {c.title}
                </h2>
                <Link
                  href={`/subject/${subject.code}/${c.slug}/`}
                  className="text-primary flex shrink-0 items-center gap-1 text-xs font-medium hover:underline"
                >
                  Re-read <ArrowRight className="size-3" aria-hidden />
                </Link>
              </div>
              <div className="mt-3">
                <p className="text-muted-foreground mb-1.5 flex items-center gap-1.5 text-xs font-semibold tracking-wide uppercase">
                  <Target className="size-3.5" aria-hidden /> You should be able
                  to
                </p>
                <ul className="text-muted-foreground list-disc space-y-1 ps-5 text-sm">
                  {c.objectives.map((o) => (
                    <li key={o}>{o}</li>
                  ))}
                </ul>
              </div>
              {terms.length > 0 ? (
                <div className="mt-3">
                  <p className="text-muted-foreground mb-1.5 text-xs font-semibold tracking-wide uppercase">
                    Must-know terms
                  </p>
                  <p className="text-sm leading-relaxed">
                    {terms.map((t, i) => (
                      <span key={t.term}>
                        {i > 0 ? " · " : ""}
                        <span className="font-medium">{t.term}</span>
                      </span>
                    ))}
                  </p>
                </div>
              ) : null}
            </li>
          );
        })}
      </ol>
    </div>
  );
}
