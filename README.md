# MCSE Study Hub

An interactive, offline-capable study platform for the **National University (Bangladesh) Master of Computer Science and Engineering** program (syllabus effective session 2021–2022).

It turns the official syllabus, teacher lecture notes, reference books, and real exam papers into structured MDX chapters with quizzes, flashcards, a merged glossary, a mock-exam mode, and a study planner — all fully static and installable as a PWA.

This is an independent student project, not an official National University publication. See [`/about`](app/about/page.tsx) for the full sourcing and provenance policy.

## Status

All four Semester 1 papers taught locally are fully written (45 chapters, full syllabus coverage, quizzes/flashcards/glossary/viva for each):

| Code | Subject | Content |
|---|---|---|
| 610203 | Network Routing and Switching | ✅ 17 chapters — mapped to the CCNA Routing & Switching Study Guide |
| 610205 | Advanced Wireless Communication | ✅ 8 chapters — compiled from standard references (no local materials) |
| 610209 | Web Application Engineering | ✅ 10 chapters — with runnable HTML/CSS/JS/TS/React/Node examples |
| 610211 | Decision Support System | ✅ 10 chapters — built from teacher notes + the real 2023 NU exam paper |

Semester 2 subjects (610223–610233) and the two remaining Semester 1 papers (610201, 610207) currently show their official syllabus outline only, marked "coming soon."

## Tech stack

Next.js 16 (App Router, fully static export) · TypeScript (strict) · Tailwind CSS v4 · shadcn/ui · MDX (`next-mdx-remote`) · Mermaid · FlexSearch · next-themes · Framer Motion · Zod · Vitest · pnpm

No server at runtime — every route is prerendered to static HTML and the whole site works offline via a generated service worker.

## Getting started

```bash
pnpm install
pnpm dev        # http://localhost:3000
```

```bash
pnpm build      # validates content, builds search index, static-exports to out/, generates the service worker
pnpm start      # serve out/ locally, e.g. `npx serve out`
```

## Scripts

| Script | What it does |
|---|---|
| `pnpm dev` | Next.js dev server |
| `pnpm build` | Full production pipeline: `validate` → `search-index` → `next build` → `generate-sw` |
| `pnpm validate` | Fails the build if any syllabus topic is unmapped, any chapter is duplicated, or any internal link is broken |
| `pnpm search-index` | Emits `public/search-index.json`, the corpus behind the ⌘K palette and `/search` |
| `pnpm typecheck` | `tsc --noEmit` |
| `pnpm lint` | ESLint |
| `pnpm test` | Vitest (content loader, storage/streak logic) |
| `pnpm format` | Prettier |

## Content model

Content lives outside `app/`, one directory per subject, and is loaded server-side at build time (`lib/content.ts`):

```
content/
  semester-1/610211-decision-support-system/
    meta.json           subject metadata, official course outline, books
    syllabus-map.json   every official syllabus clause → covering chapter slug(s)
    chapters/*.mdx       one file per chapter, zod-validated frontmatter
    questions.json      exam questions — provenance: official | suggestion | practice
    quiz.json  flashcards.json  glossary.json  viva.json
```

`scripts/validate-content.ts` runs before every build and enforces: every syllabus clause maps to an existing chapter, no duplicate chapter slugs/orders, no broken internal links, and every JSON file matches its Zod schema.

**Question provenance is a hard rule, not a convention.** `official` is reserved for questions transcribed from a verified NU paper; `suggestion` for teacher-provided suggestion sheets; everything else is `practice` (AI-generated) and visibly badged as such. Official questions are never invented. See `content/AUTHORING.md` for the full authoring contract used when writing chapters.

Chapters with no local source material (610205, 610209 in part) are AI-generated from the official syllabus and reputable academic references — every such chapter's `sources` frontmatter includes `ai-generated`, which renders an explicit disclaimer in the reader.

## Client-side state

There is no backend and no accounts. Bookmarks, reading progress, quiz history, flashcard spaced-repetition schedule, theme/reading preferences, streaks, and planner entries all live in the browser's `localStorage`, namespaced under `mcse:v1:*` (see `lib/storage.ts`).

## Design docs

- [`docs/superpowers/specs/`](docs/superpowers/specs/) — the approved design specification
- [`docs/superpowers/plans/`](docs/superpowers/plans/) — the implementation plan
- [`content/AUTHORING.md`](content/AUTHORING.md) — conventions for writing a chapter
