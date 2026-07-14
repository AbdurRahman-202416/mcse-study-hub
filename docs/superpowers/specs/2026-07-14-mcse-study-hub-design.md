# MCSE Study Hub — Design Specification

**Date:** 2026-07-14
**Status:** Approved (rev 2 — folded in Principal Architect improvement pass)
**Project:** Interactive eBook / study platform for the National University (Bangladesh) one-year Master of CSE program, session 2021–2022 syllabus.

---

## 1. Goal

A production-quality, fully static, responsive learning platform ("MCSE Study Hub") that turns the official syllabus, teacher lecture notes, reference books, and real exam papers into structured, searchable, interactive study content. Look-and-feel benchmarks: GitBook, Notion, Microsoft Learn, MDN.

Primary users: NU MCSE students studying Semester 1 (and later Semester 2).

## 2. Source materials (verified inventory)

| Source | Used for | Provenance |
|---|---|---|
| Official NU MCSE Syllabus 2021–22 PDF | Course list, course outlines, topic checklists — **source of truth** | Official |
| CCNA Routing & Switching Study Guide (Lammle, 1,178 pp) | 610203 chapter content | Reference book |
| Teacher lecture notes, 82 pp (`DOC-20250813-WA0021`) | 610211 DSS chapter content, teacher emphasis | Teacher notes |
| NU MCSE First Semester Examination 2023, MCSE-610211 (scanned) | Official previous questions (DSS) | **Official exam paper** |
| DSS suggestions 2025 (54-question bank with marks/stars) | Suggestion questions (DSS) | Teacher suggestion sheet |

Duplicate file `DOC-20250813-WA0021. 2.pdf` (identical MD5) is ignored.

**Gaps (accepted):** 610205 Advanced Wireless and 610209 Web App Engineering have no local materials; their content is compiled from the syllabus outline plus standard references (Molisch; Glisic; standard web-engineering sources) and verified public information, and labeled as compiled content. No local previous questions exist for subjects other than DSS; trusted public sources may be searched, and anything unverifiable is presented only as AI-generated practice material, never as official.

## 3. Scope

### In scope (this project)
- Full platform (all features below).
- Complete chapter content for the four chosen Semester-1 papers:
  - 610203 Network Routing and Switching (~14 chapters, mapped to CCNA/Lammle)
  - 610205 Advanced Wireless Communication (~8 chapters)
  - 610209 Web Application Engineering (~10 chapters)
  - 610211 Decision Support System (~10 chapters, structured around the teacher's lecture sequence)
- Semester-2 subject pages with official course outlines and suggested books, marked "content coming soon".
- Quizzes, flashcards, viva/interview questions, glossary, revision notes per subject.

### Out of scope (future)
- Semester-2 full chapter content.
- Accounts, server sync, analytics backends.

## 4. Tech stack (fixed by requirements)

Next.js 16 (App Router, `output: 'export'` — fully static), TypeScript (strict), Tailwind CSS v4, shadcn/ui, Lucide icons, Framer Motion, MDX via `next-mdx-remote/rsc`, Mermaid (client-side, theme-aware), next-themes, pnpm, ESLint, Prettier. No Bootstrap, no Material UI.

## 5. Architecture

### 5.1 Content pipeline
- Content lives in `content/` **outside** `app/`, one directory per subject.
- Chapters are MDX with frontmatter validated by zod at build time (`title`, `slug`, `order`, `subject`, `description`, `objectives`, `prerequisites`, `tags`). Reading time computed at build.
- Structured data lives beside chapters as typed JSON, also zod-validated:
  - `meta.json` — subject metadata (code, title, credits, marks, class hours, books)
  - `syllabus-map.json` — every official syllabus topic → chapter slug(s)
  - `questions.json` — question bank with **provenance** field: `official` | `suggestion` | `practice`
  - `quiz.json` — MCQ/TF/fill-blank/short/broad/scenario items with difficulty `easy|medium|hard`
  - `flashcards.json`, `glossary.json`, `viva.json`
- A build-time script (`scripts/validate-content.ts`, run in `prebuild` and CI) fails the build if:
  - any syllabus topic in `syllabus-map.json` is unmapped or maps to a missing chapter;
  - any JSON fails its schema;
  - any internal link or prev/next reference is broken;
  - duplicate chapter slugs/orders exist.
- All pages statically generated via `generateStaticParams`. No runtime server.

### 5.2 Search
- Build script emits `public/search-index.json`: subjects, chapters, headings, glossary terms, questions, flashcards.
- Client: FlexSearch in a `cmdk` command palette (⌘K / Ctrl-K) + a full `/search` page using the same index. Results grouped by type (Chapter / Glossary / Question / Subject).

### 5.3 Diagrams
Priority per requirements: (1) Mermaid — flowcharts, sequence, packet flow, decision trees; (2) hand-built SVG components — OSI stack, DSS pyramid, network topologies, frame formats; (3) HTML/CSS; (4) interactive React components (e.g., subnetting visualizer). Every diagram gets a caption + prose explanation and a fullscreen zoom dialog. No screenshots from PDFs.

### 5.4 Client-side state (static site → localStorage)
A small typed storage layer (`lib/storage.ts`) + hooks: bookmarks, per-chapter reading progress (scroll-based, marked complete at threshold), quiz attempt history, flashcard review state (simple spaced-repetition boxes), theme/reading-mode preferences, reading preferences (font size, line height, content width — applied as CSS variables), reading streak (per-day activity log → current/best streak), study planner entries, and exam countdown target dates. All storage access is SSR-safe, schema-versioned, and namespaced (`mcse:v1:*`).

### 5.6 PWA & offline
- Web app manifest (installable; icons, theme colors for light/dark).
- Hand-rolled service worker generated at build time by `scripts/generate-sw.ts`, which globs the static `out/` export and emits a precache manifest — no runtime server, no external PWA framework dependency. Strategy: precache app shell + content pages + `search-index.json`; cache-first for hashed assets, stale-while-revalidate for pages.
- Result: full offline reading and offline search (FlexSearch runs client-side over the precached index).

### 5.5 MDX component library
`Callout` (info/warning/tip/exam-tip), `KeyPoints`, `CommonMistakes`, `Definition` (feeds glossary), `Figure` (zoomable), `Mermaid`, `CodeBlock` (copy button, filename, line highlight, shiki), `ComparisonTable`, `QuestionCard` (provenance badge), `Steps`, `Bn` (optional Bengali clarification, styled inline), `RevisionBox`, `ExamPaper` (renders the official 2023 paper faithfully).

## 6. Routes

```
/                         Dashboard: semesters, continue-reading, progress overview
/semester/[sem]           Semester 1 / 2 subject list
/subject/[code]           Subject overview: outline, syllabus checklist, books, progress
/subject/[code]/[chapter] Chapter reader (TOC, prev/next, progress, bookmarks)
/subject/[code]/quiz      Quiz home → difficulty/type selection → runner → results
/subject/[code]/flashcards  Flashcard deck with flip/review flow
/subject/[code]/questions Question bank (filter: official/suggestion/practice, marks)
/subject/[code]/viva      Viva & interview questions
/subject/[code]/revision  Condensed revision notes per chapter
/search                   Full search page (palette also global)
/glossary                 Merged glossary, A–Z + per-subject filter
/bookmarks                Saved bookmarks
/exam-mode                Timed mock exam builder (pick subject → mimics NU format: answer 5 of 8, 80 marks, 4 hours)
/planner                  Study planner (topics → dates), exam countdown, reading streak
/about                    About, sources, disclaimer on question provenance
```

Reader layout: left sidebar (subject chapter nav), content column (max ~72ch), right TOC rail (desktop); sheet/drawer nav on mobile. Focus mode hides both rails; reading mode applies serif/sepia-friendly styles.

## 7. UI/UX

- shadcn/ui primitives, custom design tokens on Tailwind v4 `@theme`.
- **Themes:** Light, Dark, Sepia, OLED Black, High Contrast — implemented as class-based themes via next-themes (`themes: [...]`), all tokens defined per theme; plus orthogonal `reading` (serif, relaxed measure) and `focus` (rails hidden) modes.
- **Reading preferences:** font size, line height, and content width controls in a reader settings popover; persisted, applied via CSS variables on the reader container.
- **Keyboard shortcuts:** ⌘K/Ctrl-K palette, `[`/`]` prev/next chapter, `b` bookmark, `t` TOC, `f` focus mode, `?` shortcut help dialog. All shortcuts suppressed inside inputs; discoverable via the help dialog.
- Framer Motion: page transitions, flashcard flips, quiz feedback — subtle, `prefers-reduced-motion` respected.
- Fully responsive: 320 px → ultra-wide; reader typography tuned per breakpoint.
- Accessibility: semantic landmarks, skip-link, keyboard-navigable palette/quiz/flashcards, ARIA on all interactive widgets, visible focus rings, WCAG AA contrast in all four modes, alt text/captions on every diagram.
- SEO: static metadata per route, OpenGraph, sitemap, JSON-LD (`Course`, `LearningResource`).

## 8. Folder structure

```
mcse-study-hub/
  app/                    routes (App Router)
  components/
    ui/                   shadcn primitives
    mdx/                  MDX component library
    diagrams/             custom SVG/React diagrams
    reader/ quiz/ flashcards/ search/ layout/
  content/
    semester-1/610203-network-routing-switching/{meta,syllabus-map,questions,quiz,flashcards,glossary,viva}.json + chapters/*.mdx
    semester-1/610205-advanced-wireless/...
    semester-1/610209-web-application-engineering/...
    semester-1/610211-decision-support-system/...
    semester-2/*/meta.json          (outline-only pages)
  hooks/  lib/  types/  utils/  styles/  public/
  scripts/validate-content.ts, build-search-index.ts
  docs/superpowers/specs/
```

## 9. Content standards

Every chapter contains, in order: Learning Objectives, Prerequisites, Introduction, Simple Explanation, Detailed Explanation, Real-life Examples / Case Studies, Tables, (Code) Examples, Diagrams with explanations, Key Points, Important Notes, Common Mistakes, Summary, Revision Notes, Glossary terms, Further Reading, Exam Tips. Difficult topics explained in simple English with optional Bengali clarification via `<Bn>`. Web App Engineering chapters include runnable HTML/CSS/JS/TS/React/Node examples in modern style.

**Provenance rules (hard):** official previous questions only from the scanned 2023 paper (and any future verified papers); teacher suggestion questions labeled as such; everything else labeled AI-generated practice. Never invent official questions.

**Source citation (hard):** every chapter's frontmatter carries a `sources` array; each entry has a `type` — `official-syllabus` | `teacher-notes` | `reference-book` | `official-exam` | `suggestion-sheet` | `ai-generated` — and a human-readable citation. The reader renders a "Sources" footer per chapter. Subjects with no local materials (610205, 610209) are labeled: *"AI-generated educational material based on the official syllabus and reputable academic references — not an official university source."* Reference-book citations name book/edition/chapter; the copyrighted PDFs themselves are **not** bundled into the site.

**Merging rule:** when a topic appears in multiple sources (e.g., DSS planning in both the lecture notes and the suggestion sheet), write one merged, best-of explanation with all sources cited — never two overlapping passages.

## 10. Quality gates (definition of done)

1. `validate-content` passes: zero unmapped syllabus topics, zero schema errors, zero broken links, zero duplicate chapters.
2. `tsc --noEmit`, ESLint, Prettier check all clean.
3. `next build` static export succeeds; all routes prerendered.
4. Manual responsive pass at 320 / 375 / 768 / 1024 / 1440 / 1920+ widths.
5. Keyboard-only walkthrough of reader, palette, quiz, flashcards.
6. Lighthouse ≥ 95 (performance and accessibility) on reader and dashboard; Core Web Vitals green. Levers: static generation everywhere, route-level code splitting, `next/dynamic` for Mermaid/quiz/flashcards, lazy images, font subsetting, tree-shakeable exports only.
7. PWA installable; offline reading + offline search verified with network disabled.

## 11. Build phases

1. **Scaffold & design system** — Next.js 16 app, Tailwind v4 tokens, shadcn, themes/modes, layout shells.
2. **Content engine** — loaders, zod schemas, MDX components, validation + search-index scripts.
3. **Platform features** — reader, search, quiz, flashcards, questions, glossary, bookmarks, progress, exam mode.
4. **Content: 610211 DSS** (quality benchmark) → **610203 Network** → **610205 Wireless** → **610209 Web App**.
5. **Semester-2 outline pages, About, SEO, final QA pass** against the quality gates.
