import type { Metadata } from "next";

import { ExamModeClient } from "@/components/exam/exam-mode-client";
import { getQuestions, getSubjects } from "@/lib/content";

export const metadata: Metadata = {
  title: "Exam mode",
  description:
    "Timed mock exams in the real NU format: answer 5 of 8 questions, 80 marks, 4 hours.",
};

export default function ExamModePage() {
  const subjects = getSubjects()
    .filter((s) => s.hasContent)
    .map((s) => ({
      code: s.code,
      title: s.title,
      questions: getQuestions(s.code),
    }))
    .filter((s) => s.questions.length >= 8);

  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <h1 className="text-3xl font-bold tracking-tight">Exam mode</h1>
      <p className="text-muted-foreground mt-2 max-w-2xl">
        A mock paper in the exact NU MCSE format — 8 questions, answer any
        five, 80 marks, 4 hours. Official and suggestion questions are used
        first; AI practice questions fill the rest (always labeled).
      </p>
      <ExamModeClient subjects={subjects} />
    </div>
  );
}
