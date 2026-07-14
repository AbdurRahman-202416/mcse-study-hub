import type { Metadata } from "next";

import { FlashcardApp } from "@/components/flashcards/flashcard-app";
import { ToolPageHeader } from "@/components/subject/tool-page-header";
import { getFlashcards, getSubject } from "@/lib/content";
import { contentSubjectParams } from "@/lib/static-params";

export const dynamicParams = false;
export const generateStaticParams = contentSubjectParams;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ code: string }>;
}): Promise<Metadata> {
  const { code } = await params;
  return { title: `Flashcards · ${getSubject(code).title}` };
}

export default async function FlashcardsPage({
  params,
}: {
  params: Promise<{ code: string }>;
}) {
  const { code } = await params;
  const subject = getSubject(code);
  const cards = getFlashcards(code);

  return (
    <div className="mx-auto max-w-2xl px-4 py-10">
      <ToolPageHeader
        subject={subject}
        title="Flashcards"
        blurb="Spaced repetition: cards you miss come back tomorrow; cards you know return after 3, then 7 days."
      />
      <FlashcardApp subjectCode={subject.code} cards={cards} />
    </div>
  );
}
