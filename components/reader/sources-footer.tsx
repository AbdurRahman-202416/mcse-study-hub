import { Bot } from "lucide-react";

import type { SourceRef, SourceType } from "@/types/content";

const TYPE_LABELS: Record<SourceType, string> = {
  "official-syllabus": "Official syllabus",
  "teacher-notes": "Teacher notes",
  "reference-book": "Reference book",
  "official-exam": "Official exam paper",
  "suggestion-sheet": "Suggestion sheet",
  "ai-generated": "AI-generated",
};

export function SourcesFooter({ sources }: { sources: SourceRef[] }) {
  const aiGenerated = sources.some((s) => s.type === "ai-generated");
  return (
    <footer className="mt-12 border-t pt-6 text-sm">
      <h2 className="text-foreground mb-3 font-semibold">Sources</h2>
      <ul className="text-muted-foreground space-y-1.5">
        {sources.map((s) => (
          <li key={`${s.type}-${s.citation}`} className="flex gap-2">
            <span className="bg-muted text-muted-foreground shrink-0 rounded px-1.5 py-0.5 text-xs font-medium">
              {TYPE_LABELS[s.type]}
            </span>
            <span>{s.citation}</span>
          </li>
        ))}
      </ul>
      {aiGenerated ? (
        <p className="text-muted-foreground bg-muted/50 mt-4 flex gap-2 rounded-md border p-3 text-xs">
          <Bot className="mt-0.5 size-3.5 shrink-0" aria-hidden />
          Parts of this chapter are AI-generated educational material based on
          the official syllabus and reputable academic references. It is not an
          official university source — always cross-check with your teacher’s
          materials.
        </p>
      ) : null}
    </footer>
  );
}
