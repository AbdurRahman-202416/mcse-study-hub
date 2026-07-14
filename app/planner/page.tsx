import type { Metadata } from "next";

import { PlannerClient } from "@/components/planner/planner-client";
import { getSubjects } from "@/lib/content";

export const metadata: Metadata = {
  title: "Study planner",
  description:
    "Exam countdowns, a study task list and your reading streak calendar.",
};

export default function PlannerPage() {
  const subjects = getSubjects()
    .filter((s) => s.semester === 1)
    .map((s) => ({ code: s.code, title: s.title }));

  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <h1 className="text-3xl font-bold tracking-tight">Study planner</h1>
      <p className="text-muted-foreground mt-2">
        Set exam dates, plan topics by day, and keep the streak alive.
      </p>
      <PlannerClient subjects={subjects} />
    </div>
  );
}
