import type { MetadataRoute } from "next";

import { getChapterSummaries, getSubjects } from "@/lib/content";

export const dynamic = "force-static";

const BASE = "https://mcse-study-hub.example.com";

export default function sitemap(): MetadataRoute.Sitemap {
  const subjects = getSubjects();

  const staticRoutes = [
    "",
    "/semester/1",
    "/semester/2",
    "/search",
    "/glossary",
    "/bookmarks",
    "/exam-mode",
    "/planner",
    "/about",
  ].map((p) => ({ url: `${BASE}${p}/`.replace(/\/\/$/, "/") }));

  const subjectRoutes = subjects.flatMap((s) => {
    const base = [{ url: `${BASE}/subject/${s.code}/` }];
    if (!s.hasContent) return base;
    return [
      ...base,
      ...["quiz", "flashcards", "questions", "viva", "revision"].map((t) => ({
        url: `${BASE}/subject/${s.code}/${t}/`,
      })),
      ...getChapterSummaries(s.code).map((c) => ({
        url: `${BASE}/subject/${s.code}/${c.slug}/`,
      })),
    ];
  });

  return [...staticRoutes, ...subjectRoutes];
}
