import type { Metadata } from "next";

import { FlashcardApp } from "@/components/flashcards/flashcard-app";
import { ToolPageHeader } from "@/components/subject/tool-page-header";
import { getBilingualSubjectCodes, getFlashcards, getSubject } from "@/lib/content";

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
  return { title: `ফ্ল্যাশকার্ড · ${getSubject(code, "bn").title}` };
}

export default async function BnFlashcardsPage({
  params,
}: {
  params: Promise<{ code: string }>;
}) {
  const { code } = await params;
  const subject = getSubject(code, "bn");
  const cards = getFlashcards(code, "bn");

  return (
    <div lang="bn" className="mx-auto max-w-2xl px-4 py-10">
      <ToolPageHeader
        subject={subject}
        title="ফ্ল্যাশকার্ড"
        blurb="স্পেসড রিপিটিশন: যেসব কার্ড ভুল হবে সেগুলো আগামীকাল ফিরে আসবে; জানা কার্ড ৩ দিন পর, তারপর ৭ দিন পর ফিরে আসবে।"
        locale="bn"
      />
      <FlashcardApp subjectCode={subject.code} cards={cards} />
    </div>
  );
}
