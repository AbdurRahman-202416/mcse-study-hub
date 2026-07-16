import type { Metadata } from "next";

import { QuizApp } from "@/components/quiz/quiz-app";
import { ToolPageHeader } from "@/components/subject/tool-page-header";
import { getBilingualSubjectCodes, getQuiz, getSubject } from "@/lib/content";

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
  return { title: `কুইজ · ${getSubject(code, "bn").title}` };
}

export default async function BnQuizPage({
  params,
}: {
  params: Promise<{ code: string }>;
}) {
  const { code } = await params;
  const subject = getSubject(code, "bn");
  const items = getQuiz(code, "bn");

  return (
    <div lang="bn" className="mx-auto max-w-3xl px-4 py-10">
      <ToolPageHeader
        subject={subject}
        title="কুইজ"
        blurb="প্রশ্নের ধরন ও কঠিনতা বেছে নিন। প্রতিটি উত্তরের পর ব্যাখ্যা দেখা যাবে।"
        locale="bn"
      />
      <QuizApp
        subjectCode={subject.code}
        subjectTitle={subject.title}
        items={items}
      />
    </div>
  );
}
