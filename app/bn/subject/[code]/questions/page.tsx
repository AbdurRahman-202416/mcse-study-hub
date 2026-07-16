import type { Metadata } from "next";

import { QuestionBank } from "@/components/questions/question-bank";
import { ToolPageHeader } from "@/components/subject/tool-page-header";
import { getBilingualSubjectCodes, getQuestions, getSubject } from "@/lib/content";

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
  return { title: `প্রশ্নব্যাংক · ${getSubject(code, "bn").title}` };
}

export default async function BnQuestionsPage({
  params,
}: {
  params: Promise<{ code: string }>;
}) {
  const { code } = await params;
  const subject = getSubject(code, "bn");
  const questions = getQuestions(code, "bn");

  return (
    <div lang="bn" className="mx-auto max-w-3xl px-4 py-10">
      <ToolPageHeader
        subject={subject}
        title="প্রশ্নব্যাংক"
        blurb="অফিসিয়াল প্রশ্নপত্রের প্রশ্ন, শিক্ষকের সাজেশন শিট এবং AI প্র্যাকটিস প্রশ্ন — সবসময় আলাদাভাবে লেবেল করা, কখনো মিশিয়ে ফেলা হয় না।"
        locale="bn"
      />
      <QuestionBank questions={questions} />
    </div>
  );
}
