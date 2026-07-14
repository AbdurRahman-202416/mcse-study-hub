"use client";

import { Document } from "flexsearch";

import type { SearchDocument } from "@/types/content";

export type SearchResultGroups = Record<
  SearchDocument["type"],
  SearchDocument[]
>;

const GROUP_ORDER: SearchDocument["type"][] = [
  "chapter",
  "subject",
  "glossary",
  "question",
];

let indexPromise: Promise<{
  index: Document;
  byId: Map<string, SearchDocument>;
}> | null = null;

async function loadIndex() {
  const res = await fetch("/search-index.json");
  if (!res.ok) throw new Error(`search index fetch failed: ${res.status}`);
  const { documents } = (await res.json()) as { documents: SearchDocument[] };

  const index = new Document({
    tokenize: "forward",
    cache: true,
    document: {
      id: "id",
      index: ["title", "text", "subtitle"],
    },
  });
  const byId = new Map<string, SearchDocument>();
  for (const doc of documents) {
    byId.set(doc.id, doc);
    index.add(doc as unknown as Parameters<Document["add"]>[0]);
  }
  return { index, byId };
}

/** Lazily builds the FlexSearch index from the precachable JSON corpus. */
export function getSearchIndex() {
  indexPromise ??= loadIndex();
  return indexPromise;
}

export async function searchAll(
  query: string,
  limit = 8,
): Promise<SearchResultGroups> {
  const groups: SearchResultGroups = {
    chapter: [],
    subject: [],
    glossary: [],
    question: [],
  };
  const q = query.trim();
  if (q.length < 2) return groups;

  const { index, byId } = await getSearchIndex();
  const hits = index.search(q, { limit: limit * 6, suggest: true });

  const seen = new Set<string>();
  for (const field of hits) {
    for (const id of field.result) {
      const doc = byId.get(String(id));
      if (!doc || seen.has(doc.id)) continue;
      seen.add(doc.id);
      if (groups[doc.type].length < limit) groups[doc.type].push(doc);
    }
  }
  return groups;
}

export function orderedGroups(
  groups: SearchResultGroups,
): { type: SearchDocument["type"]; label: string; docs: SearchDocument[] }[] {
  const labels: Record<SearchDocument["type"], string> = {
    chapter: "Chapters",
    subject: "Subjects",
    glossary: "Glossary",
    question: "Questions",
  };
  return GROUP_ORDER.map((type) => ({
    type,
    label: labels[type],
    docs: groups[type],
  })).filter((g) => g.docs.length > 0);
}
