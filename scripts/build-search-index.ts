/**
 * Emits public/search-index.json — the corpus for client-side FlexSearch
 * (command palette + /search page, precached for offline use).
 */
import fs from "node:fs";
import path from "node:path";

import {
  getChapters,
  getGlossary,
  getQuestions,
  getSubjects,
} from "../lib/content";
import type { SearchDocument } from "../types/content";

function stripMdx(body: string): string {
  return body
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/\[([^\]]*)\]\([^)]*\)/g, "$1")
    .replace(/[#*_`>|-]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function main(): void {
  const documents: SearchDocument[] = [];

  for (const s of getSubjects()) {
    documents.push({
      id: `subject-${s.code}`,
      type: "subject",
      title: `${s.code} · ${s.title}`,
      subtitle: `Semester ${s.semester} · ${s.credits} credits`,
      url: `/subject/${s.code}/`,
      text: stripMdx(`${s.description} ${s.outline}`),
    });

    if (!s.hasContent) continue;

    for (const c of getChapters(s.code)) {
      documents.push({
        id: `chapter-${s.code}-${c.slug}`,
        type: "chapter",
        title: c.title,
        subtitle: `${s.title} · Chapter ${c.order}`,
        url: `/subject/${s.code}/${c.slug}/`,
        text: stripMdx(
          `${c.description} ${c.headings.map((h) => h.text).join(" ")} ${c.body}`,
        ).slice(0, 8000),
      });
    }

    for (const g of getGlossary(s.code)) {
      documents.push({
        id: `glossary-${s.code}-${g.term.toLowerCase().replace(/\W+/g, "-")}`,
        type: "glossary",
        title: g.term,
        subtitle: `Glossary · ${s.title}`,
        url: g.chapterSlug
          ? `/subject/${s.code}/${g.chapterSlug}/`
          : `/glossary/`,
        text: g.definition,
      });
    }

    getQuestions(s.code).forEach((q) => {
      documents.push({
        id: `question-${s.code}-${q.id}`,
        type: "question",
        title: q.text.length > 90 ? `${q.text.slice(0, 90)}…` : q.text,
        subtitle: `${s.title} · ${q.provenance}${q.marks ? ` · ${q.marks} marks` : ""}`,
        url: `/subject/${s.code}/questions/`,
        text: `${q.text} ${q.topic ?? ""}`,
      });
    });
  }

  const out = path.join(process.cwd(), "public", "search-index.json");
  fs.writeFileSync(out, JSON.stringify({ documents }));
  console.log(`build-search-index: ${documents.length} documents → ${out}`);
}

main();
