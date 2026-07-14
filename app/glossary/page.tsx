import type { Metadata } from "next";

import { GlossaryClient } from "@/components/glossary/glossary-client";
import { getAllGlossary, getSubjects } from "@/lib/content";

export const metadata: Metadata = {
  title: "Glossary",
  description:
    "Every key term across all MCSE subjects, defined in one place.",
};

export default function GlossaryPage() {
  const entries = getAllGlossary();
  const subjects = Object.fromEntries(
    getSubjects().map((s) => [s.code, s.title]),
  );

  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <h1 className="text-3xl font-bold tracking-tight">Glossary</h1>
      <p className="text-muted-foreground mt-2">
        {entries.length} terms across all subjects. Click a term to read it in
        context.
      </p>
      <GlossaryClient entries={entries} subjectTitles={subjects} />
    </div>
  );
}
