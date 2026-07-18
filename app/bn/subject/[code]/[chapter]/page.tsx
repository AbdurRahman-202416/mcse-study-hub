import type { Metadata } from "next";
import { Clock } from "lucide-react";

import { MdxContent } from "@/components/mdx/mdx-content";
import { LearningResourceJsonLd } from "@/components/seo/json-ld";
import { PrevNext } from "@/components/reader/prev-next";
import { ReaderShell } from "@/components/reader/reader-shell";
import { SourcesFooter } from "@/components/reader/sources-footer";
import {
  getBilingualSubjectCodes,
  getChapter,
  getChapterSummaries,
  getSubject,
} from "@/lib/content";

export const dynamicParams = false;

interface Params {
  code: string;
  chapter: string;
}

export function generateStaticParams(): Params[] {
  return getBilingualSubjectCodes().flatMap((code) =>
    getChapterSummaries(code, "bn").map((c) => ({ code, chapter: c.slug })),
  );
}

export async function generateMetadata({
  params,
}: {
  params: Promise<Params>;
}): Promise<Metadata> {
  const { code, chapter } = await params;
  const c = getChapter(code, chapter, "bn");
  const s = getSubject(code, "bn");
  return {
    title: `${c.title} · ${s.title}`,
    description: c.description,
  };
}

export default async function BnChapterPage({
  params,
}: {
  params: Promise<Params>;
}) {
  const { code, chapter: chapterSlug } = await params;
  const subject = getSubject(code, "bn");
  const chapters = getChapterSummaries(code, "bn");
  const chapter = getChapter(code, chapterSlug, "bn");
  const index = chapters.findIndex((c) => c.slug === chapterSlug);

  return (
    <div lang="bn">
      <ReaderShell
        subject={subject}
        chapters={chapters}
        chapter={{
          slug: chapter.slug,
          title: chapter.title,
          headings: chapter.headings,
        }}
        locale="bn"
      >
        <LearningResourceJsonLd
          title={chapter.title}
          description={chapter.description}
          minutes={chapter.readingMinutes}
        />
        <header className="mb-8">
          <p className="code-plate text-primary text-sm font-semibold tracking-widest">
            {subject.code} · অধ্যায় {chapter.order}
          </p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight text-balance sm:text-4xl">
            {chapter.title}
          </h1>
          <p className="text-muted-foreground mt-3 max-w-[52ch] text-lg leading-loose text-pretty">
            {chapter.description}
          </p>
          <p className="text-muted-foreground mt-3 flex items-center gap-1.5 text-sm">
            <Clock className="size-3.5" aria-hidden />
            {chapter.readingMinutes} মিনিটের পড়া
          </p>
        </header>

        <MdxContent source={chapter.body} />

        <SourcesFooter sources={chapter.sources} />
        <PrevNext
          subjectCode={subject.code}
          prev={index > 0 ? chapters[index - 1] : null}
          next={index < chapters.length - 1 ? chapters[index + 1] : null}
          locale="bn"
        />
      </ReaderShell>
    </div>
  );
}
