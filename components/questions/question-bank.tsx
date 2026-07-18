"use client";

import * as React from "react";
import { ChevronDown, Search } from "lucide-react";

import { ProvenanceBadge } from "@/components/mdx/provenance-badge";
import { Input } from "@/components/ui/input";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { cn } from "@/lib/utils";
import type { Provenance, Question } from "@/types/content";

type Filter = "all" | Provenance;

export function QuestionBank({ questions }: { questions: Question[] }) {
  const [filter, setFilter] = React.useState<Filter>("all");
  const [query, setQuery] = React.useState("");

  const counts = {
    all: questions.length,
    official: questions.filter((q) => q.provenance === "official").length,
    suggestion: questions.filter((q) => q.provenance === "suggestion").length,
    practice: questions.filter((q) => q.provenance === "practice").length,
  };

  const visible = questions.filter(
    (q) =>
      (filter === "all" || q.provenance === filter) &&
      (query.trim() === "" ||
        q.text.toLowerCase().includes(query.trim().toLowerCase()) ||
        (q.topic ?? "").toLowerCase().includes(query.trim().toLowerCase())),
  );

  return (
    <div>
      <div className="mb-4 grid grid-cols-1 gap-3 sm:flex sm:items-center">
        <Tabs
          value={filter}
          onValueChange={(v) => setFilter(v as Filter)}
          className="min-w-0"
        >
          <TabsList>
            <TabsTrigger value="all">All ({counts.all})</TabsTrigger>
            <TabsTrigger value="official">
              Official ({counts.official})
            </TabsTrigger>
            <TabsTrigger value="suggestion">
              Suggestions ({counts.suggestion})
            </TabsTrigger>
            <TabsTrigger value="practice">
              Practice ({counts.practice})
            </TabsTrigger>
          </TabsList>
        </Tabs>
        <div className="relative sm:ms-auto sm:w-64">
          <Search
            className="text-muted-foreground absolute top-1/2 left-3 size-4 -translate-y-1/2"
            aria-hidden
          />
          <Input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter questions…"
            aria-label="Filter questions"
            className="ps-9"
          />
        </div>
      </div>

      {visible.length === 0 ? (
        <p className="text-muted-foreground py-10 text-center">
          No questions match.
        </p>
      ) : (
        <ol className="grid grid-cols-1 gap-3">
          {visible.map((q, i) => (
            <li key={q.id}>
              <details className="group bg-card rounded-lg border">
                <summary
                  className={cn(
                    "flex cursor-pointer list-none items-start gap-3 p-4 [&::-webkit-details-marker]:hidden",
                    !q.answerOutline && "cursor-default",
                  )}
                >
                  <span className="text-muted-foreground w-6 shrink-0 pt-0.5 text-right font-mono text-xs">
                    {i + 1}.
                  </span>
                  <span className="min-w-0 flex-1">
                    {/* Questions embed long unbreakable tokens (IPv6 addresses,
                        masks) that would otherwise widen the page on phones. */}
                    <span className="block font-medium wrap-break-word whitespace-pre-wrap">
                      {q.text}
                    </span>
                    <span className="mt-2 flex flex-wrap items-center gap-2">
                      <ProvenanceBadge provenance={q.provenance} />
                      {q.marks !== undefined ? (
                        <span className="text-muted-foreground font-mono text-xs">
                          {q.marks} marks
                        </span>
                      ) : null}
                      {q.source ? (
                        <span className="text-muted-foreground text-xs">
                          {q.source}
                        </span>
                      ) : null}
                      {q.topic ? (
                        <span className="bg-muted text-muted-foreground rounded px-1.5 py-0.5 text-xs">
                          {q.topic}
                        </span>
                      ) : null}
                    </span>
                  </span>
                  {q.answerOutline ? (
                    <ChevronDown
                      className="text-muted-foreground mt-1 size-4 shrink-0 transition-transform group-open:rotate-180"
                      aria-hidden
                    />
                  ) : null}
                </summary>
                {q.answerOutline ? (
                  <div className="text-muted-foreground border-t px-4 py-3 ps-13 text-sm wrap-break-word whitespace-pre-wrap">
                    <span className="text-foreground font-medium">
                      Answer outline:{" "}
                    </span>
                    {q.answerOutline}
                  </div>
                ) : null}
              </details>
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}
