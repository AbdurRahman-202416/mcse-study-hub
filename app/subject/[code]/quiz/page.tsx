import type { Metadata } from "next";

import { QuizApp } from "@/components/quiz/quiz-app";
import { ToolPageHeader } from "@/components/subject/tool-page-header";
import { getQuiz, getSubject } from "@/lib/content";
import { contentSubjectParams } from "@/lib/static-params";

export const dynamicParams = false;
export const generateStaticParams = contentSubjectParams;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ code: string }>;
}): Promise<Metadata> {
  const { code } = await params;
  return { title: `Quiz · ${getSubject(code).title}` };
}

export default async function QuizPage({
  params,
}: {
  params: Promise<{ code: string }>;
}) {
  const { code } = await params;
  const subject = getSubject(code);
  const items = getQuiz(code);

  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <ToolPageHeader
        subject={subject}
        title="Quiz"
        blurb="Pick your question types and difficulty. Explanations appear after every answer."
      />
      <QuizApp
        subjectCode={subject.code}
        subjectTitle={subject.title}
        items={items}
      />
    </div>
  );
}
