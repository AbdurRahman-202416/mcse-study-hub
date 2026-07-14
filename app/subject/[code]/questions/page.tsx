import type { Metadata } from "next";

import { QuestionBank } from "@/components/questions/question-bank";
import { ToolPageHeader } from "@/components/subject/tool-page-header";
import { getQuestions, getSubject } from "@/lib/content";
import { contentSubjectParams } from "@/lib/static-params";

export const dynamicParams = false;
export const generateStaticParams = contentSubjectParams;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ code: string }>;
}): Promise<Metadata> {
  const { code } = await params;
  return { title: `Question bank · ${getSubject(code).title}` };
}

export default async function QuestionsPage({
  params,
}: {
  params: Promise<{ code: string }>;
}) {
  const { code } = await params;
  const subject = getSubject(code);
  const questions = getQuestions(code);

  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <ToolPageHeader
        subject={subject}
        title="Question bank"
        blurb="Official paper questions, the teacher's suggestion sheet and AI practice questions — always labeled, never mixed up."
      />
      <QuestionBank questions={questions} />
    </div>
  );
}
