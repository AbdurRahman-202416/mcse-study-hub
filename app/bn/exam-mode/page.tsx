import type { Metadata } from "next";

import { ExamModeClient } from "@/components/exam/exam-mode-client";
import { getBilingualSubjectCodes, getQuestions, getSubject } from "@/lib/content";

export const metadata: Metadata = {
  title: "পরীক্ষা মোড",
  description:
    "NU-এর প্রকৃত ফরম্যাটে টাইমড মক পরীক্ষা: ৮টির মধ্যে ৫টি প্রশ্নের উত্তর, ৮০ নম্বর, ৪ ঘণ্টা।",
};

export default function BnExamModePage() {
  const subjects = getBilingualSubjectCodes()
    .map((code) => ({
      code,
      title: getSubject(code, "bn").title,
      questions: getQuestions(code, "bn"),
    }))
    .filter((s) => s.questions.length >= 8);

  return (
    <div lang="bn" className="mx-auto max-w-3xl px-4 py-10">
      <h1 className="text-3xl font-bold tracking-tight">পরীক্ষা মোড</h1>
      <p className="text-muted-foreground mt-2 max-w-2xl">
        NU MCSE-র হুবহু ফরম্যাটে একটি মক প্রশ্নপত্র — ৮টি প্রশ্ন, যেকোনো পাঁচটির
        উত্তর, ৮০ নম্বর, ৪ ঘণ্টা। প্রথমে অফিসিয়াল ও সাজেশন প্রশ্ন ব্যবহার করা হয়;
        বাকিটা AI প্র্যাকটিস প্রশ্ন দিয়ে পূরণ করা হয় (সবসময় লেবেলসহ)।
      </p>
      <ExamModeClient subjects={subjects} />
    </div>
  );
}
