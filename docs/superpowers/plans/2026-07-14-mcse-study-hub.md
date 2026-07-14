# MCSE Study Hub Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build the MCSE Study Hub — a fully static, offline-capable Next.js 16 study platform with complete generated content for four NU MCSE Semester-1 subjects.

**Architecture:** Static-export Next.js 16 App Router site. MDX chapters + zod-validated JSON banks in `content/`, compiled at build via `next-mdx-remote/rsc`; build scripts enforce syllabus coverage and emit a FlexSearch index + service-worker precache manifest. All user state in namespaced localStorage.

**Tech Stack:** Next.js 16, TypeScript strict, Tailwind CSS v4, shadcn/ui, Lucide, Framer Motion, next-mdx-remote, shiki, Mermaid, next-themes, FlexSearch, zod, vitest, pnpm.

## Global Constraints

- `output: 'export'` — no runtime server, ever. All routes via `generateStaticParams`.
- No Bootstrap, no Material UI.
- TypeScript `strict: true`; zero `tsc --noEmit` errors; zero ESLint errors.
- Question provenance enum is closed: `official | suggestion | practice`.
- Source citation types closed: `official-syllabus | teacher-notes | reference-book | official-exam | suggestion-sheet | ai-generated`.
- Build fails on: unmapped syllabus topic, schema error, broken internal link, duplicate chapter slug/order.
- Copyrighted PDFs never enter `public/` or git.
- localStorage keys namespaced `mcse:v1:<domain>`.
- Themes: `light | dark | sepia | oled | contrast` (class-based); modes `reading`, `focus` orthogonal.
- WCAG AA; `prefers-reduced-motion` respected; keyboard operable throughout.

---

## Phase A — Foundation

### Task 1: Scaffold & toolchain
**Files:** entire app skeleton at repo root (app/, package.json, tsconfig.json, next.config.ts, eslint, prettier, vitest.config.ts, .gitignore).
- [ ] `pnpm create next-app@latest . --ts --tailwind --eslint --app --src-dir=false --import-alias "@/*"` (Next 16, Tailwind v4)
- [ ] Set `output: 'export'`, `images.unoptimized: true` (static export), `trailingSlash: true` in `next.config.ts`
- [ ] Add deps: `next-themes framer-motion lucide-react next-mdx-remote zod gray-matter flexsearch mermaid shiki clsx tailwind-merge remark-gfm rehype-slug`
- [ ] Dev deps: `vitest @types/node prettier prettier-plugin-tailwindcss tsx`
- [ ] `pnpm dlx shadcn@latest init` + add: button card dialog sheet dropdown-menu command tabs badge progress separator tooltip popover scroll-area input label switch slider select accordion
- [ ] Scripts: `dev`, `build` (runs validate + search-index + next build + generate-sw), `test`, `lint`, `typecheck`, `format`
- [ ] Commit

### Task 2: Design tokens & theme system
**Files:** `app/globals.css`, `components/layout/theme-provider.tsx`, `components/layout/theme-switcher.tsx`.
- [ ] Define Tailwind v4 `@theme` tokens + per-theme CSS custom properties for all 5 themes (`.light .dark .sepia .oled .contrast` on `html`), shadcn-compatible variable names, AA-checked palettes
- [ ] `reading`/`focus` as `data-mode` attributes handled by reader (Task 10), tokens here
- [ ] next-themes provider: `themes={['light','dark','sepia','oled','contrast']}`, no flash
- [ ] Theme switcher dropdown (icons per theme), verify all themes render
- [ ] Commit

### Task 3: Content types, schemas & loader
**Files:** `types/content.ts`, `lib/schemas.ts`, `lib/content.ts`, `lib/content.test.ts`, `content/` fixtures.

Core types (produced; all later tasks consume):
```ts
type Provenance = 'official' | 'suggestion' | 'practice';
type SourceType = 'official-syllabus'|'teacher-notes'|'reference-book'|'official-exam'|'suggestion-sheet'|'ai-generated';
interface SubjectMeta { code: string; slug: string; title: string; semester: 1|2; credits: number; marks: number; classHours: number; description: string; books: string[]; hasContent: boolean; icon: string; }
interface ChapterFrontmatter { title: string; slug: string; order: number; description: string; objectives: string[]; prerequisites: string[]; tags: string[]; sources: {type: SourceType; citation: string}[]; }
interface Chapter extends ChapterFrontmatter { subjectCode: string; readingMinutes: number; headings: {depth: 2|3; text: string; id: string}[]; body: string /* raw mdx */; }
interface Question { id: string; text: string; marks?: number; provenance: Provenance; source?: string; year?: number; topic?: string; answerOutline?: string; }
interface QuizItem { id: string; type: 'mcq'|'truefalse'|'fillblank'|'short'|'broad'|'code'|'scenario'; difficulty: 'easy'|'medium'|'hard'; prompt: string; options?: string[]; answerIndex?: number; answerBool?: boolean; answerText: string; explanation: string; chapterSlug?: string; }
interface Flashcard { id: string; front: string; back: string; chapterSlug?: string; }
interface GlossaryEntry { term: string; definition: string; chapterSlug?: string; }
interface SyllabusTopic { topic: string; chapters: string[] /* slugs */; }
```
- [ ] Zod schemas mirroring the above in `lib/schemas.ts` (validate → typed parse)
- [ ] `lib/content.ts` (server-only fs): `getSubjects()`, `getSubject(code)`, `getChapters(code)`, `getChapter(code, slug)`, `getQuestions/Quiz/Flashcards/Glossary/Viva(code)`, `getSyllabusMap(code)`, `getAllGlossary()` — reading-time + heading extraction here
- [ ] Vitest tests against a fixture subject in `content/`; run, pass
- [ ] Commit

### Task 4: Source extraction (prep for content)
**Files:** `sources/` (gitignored), `scripts/extract-sources.sh`.
- [ ] Extract full DSS lecture notes text; extract CCNA book text split per book chapter (pdftotext page ranges from its TOC); copy DSS 2023 paper transcription + 2025 suggestions into structured text
- [ ] Add `sources/` to `.gitignore`; commit script only

### Task 5: Validation & search-index scripts
**Files:** `scripts/validate-content.ts`, `scripts/build-search-index.ts`, tests for validator helpers.
- [ ] Validator: schema-check every JSON + frontmatter; syllabus map completeness (every topic ≥1 existing chapter); duplicate slug/order detection; internal link check (`](/...)` targets exist); exit 1 with a readable error table
- [ ] Search index: emit `public/search-index.json` `{documents: [{id, type: 'chapter'|'glossary'|'question'|'subject', title, subtitle, url, text}]}`
- [ ] Wire into `prebuild`; tests for helpers; commit

## Phase B — Platform

### Task 6: MDX component library
**Files:** `components/mdx/*` (`callout.tsx`, `key-points.tsx`, `common-mistakes.tsx`, `definition.tsx`, `figure.tsx`, `mermaid.tsx`, `code-block.tsx`, `comparison-table.tsx`, `question-card.tsx`, `steps.tsx`, `bn.tsx`, `revision-box.tsx`, `exam-paper.tsx`), `components/mdx/mdx-components.tsx` (registry), `lib/mdx.ts` (compile w/ remark-gfm, rehype-slug, shiki).
- [ ] Build each; Mermaid via `next/dynamic` client component, theme-aware, zoom dialog; CodeBlock copy button + filename; QuestionCard provenance badges (official=emerald, suggestion=amber, practice=slate)
- [ ] Commit

### Task 7: App shell & navigation
**Files:** `app/layout.tsx`, `components/layout/{header,footer,mobile-nav,command-palette}.tsx`, `app/manifest.ts`.
- [ ] Header: logo, semester nav, search trigger (⌘K), theme switcher; responsive sheet nav; footer w/ provenance disclaimer; skip-link
- [ ] Command palette (shadcn Command + FlexSearch over `/search-index.json`), grouped results, keyboard nav
- [ ] Commit

### Task 8: Dashboard, semester & subject pages
**Files:** `app/page.tsx`, `app/semester/[sem]/page.tsx`, `app/subject/[code]/page.tsx`, `components/subject/*` (subject-card, progress-ring, syllabus-checklist, continue-reading).
- [ ] Dashboard: hero, semester cards, continue-reading (localStorage), streak + countdown widgets (stubs consume Task 12 hooks), overall progress
- [ ] Subject overview: outline, syllabus-map checklist (per-topic → chapter links + read state), books, tab links to quiz/flashcards/questions/viva/revision
- [ ] Sem-2 subjects render outline-only "coming soon" state (`hasContent: false`)
- [ ] Commit

### Task 9: Chapter reader
**Files:** `app/subject/[code]/[chapter]/page.tsx`, `components/reader/*` (chapter-sidebar, toc-rail, reader-toolbar, reading-prefs, progress-tracker, prev-next, bookmark-button), `hooks/{use-local-storage,use-reading-progress,use-bookmarks,use-reading-prefs,use-keyboard-shortcuts}.ts`, `lib/storage.ts` (+ tests for storage serialization & streak math).
- [ ] `lib/storage.ts`: typed get/set with zod-guarded parse, `mcse:v1:*` keys — single source for ALL client state (bookmarks, progress, prefs, quiz history, flashcards, streak, planner)
- [ ] Reader: 3-column layout, sticky TOC w/ scrollspy, scroll progress → chapter complete ≥90%, prev/next, bookmark, reading prefs popover (font size / line height / width via CSS vars), focus & reading modes, keyboard shortcuts + `?` help dialog
- [ ] Sources footer rendered from frontmatter
- [ ] Commit

### Task 10: Search page
**Files:** `app/search/page.tsx`, `components/search/search-client.tsx`, `lib/search.ts` (shared FlexSearch setup w/ palette).
- [ ] Debounced instant results, type filters, highlighted matches; works offline (index precached in Task 13)
- [ ] Commit

### Task 11: Quiz, flashcards, questions, viva, revision, glossary, bookmarks
**Files:** `app/subject/[code]/{quiz,flashcards,questions,viva,revision}/page.tsx`, `app/{glossary,bookmarks}/page.tsx`, `components/quiz/*`, `components/flashcards/*`.
- [ ] Quiz runner (client): config (type/difficulty/count) → run → per-question feedback w/ explanation → results + history; MCQ/TF/fill-blank interactive, short/broad/scenario as self-assessed reveal
- [ ] Flashcards: flip animation (reduced-motion safe), Leitner boxes 1–3 in storage, due-first ordering
- [ ] Questions page: filter by provenance/marks/topic; official paper rendered via ExamPaper faithfully
- [ ] Glossary: merged A–Z + subject filter, deep-links from Definition components
- [ ] Commit

### Task 12: Exam mode & planner
**Files:** `app/exam-mode/page.tsx`, `app/planner/page.tsx`, `components/planner/*`, `hooks/{use-streak,use-planner}.ts`.
- [ ] Exam mode: pick subject → builds 8-question paper (official+suggestion prioritized, practice fill), 4h countdown timer, answer-5-of-8 UX, end-screen self-marking sheet
- [ ] Planner: exam date per subject → countdown; study tasks (topic, date, done); streak calendar (per-day activity recorded by reader/quiz)
- [ ] Commit

### Task 13: PWA & offline
**Files:** `app/manifest.ts`, `public/icons/*`, `scripts/generate-sw.ts`, `components/layout/sw-register.tsx`.
- [ ] Manifest (installable, theme colors); icons generated (SVG → PNG sizes)
- [ ] `generate-sw.ts`: globs `out/`, emits `out/sw.js` w/ versioned precache (app shell, all pages, search index, CSS/JS), cache-first hashed assets, SWR pages, offline fallback
- [ ] Register SW in production only; verify offline reading + search with server stopped
- [ ] Commit

### Task 14: SEO & About
**Files:** `app/sitemap.ts`, `app/robots.ts`, `app/about/page.tsx`, metadata across routes, JSON-LD (`Course`/`LearningResource`) in subject/chapter pages.
- [ ] Commit

## Phase C — Content (per-subject procedure)

> Procedure for each subject (repeat as Tasks 15–18): build `syllabus-map.json` first from the official outline (every clause = a topic entry); write chapters per the 17-section template in the spec §9; then `questions/quiz/flashcards/glossary/viva` JSON; every chapter cites sources; run `validate-content` until green; commit per subject.

### Task 15: 610211 DSS content (quality benchmark)
Sources: teacher notes (sources/dss-notes.txt), 2023 official paper, 2025 suggestions. ~10 chapters following the lecture sequence (IS fundamentals → IS types → DSS structure/components → decision types & process → planning models → ERP/TPS → SCM/value chain → EIS/expert systems/KMS → ANN-based DSS & optimization models (incl. the calculator LP problem worked in code) → groupware). Official 2023 questions → `questions.json` provenance `official`; 54 suggestion questions → `suggestion`.

### Task 16: 610203 Network Routing & Switching content
Source: CCNA Lammle text (sources/ccna/*.txt). ~14 chapters mapped to syllabus clauses (Ethernet & encapsulation → TCP/IP → subnetting → VLSM/summarization/troubleshooting → IOS → managing internetwork → IP routing → OSPF & multi-area → L2 switching → VLANs/inter-VLAN → security & ACL → NAT → IPv6 → EIGRP, WANs, IP services & troubleshooting). Heavy Mermaid/SVG: OSI, encapsulation flow, STP, packet walks, subnetting visualizer component.

### Task 17: 610205 Advanced Wireless content
Syllabus + standard refs (Molisch, Glisic, Pahlavan — the outline follows Pahlavan/Krishnamurthy structure). ~8 chapters (air interface & propagation → multipath/Doppler/channel modeling → medium access → network topologies & cellular fundamentals → capacity/SIR/mobility/power → GSM/CDMA/WWAN evolution → WLAN 802.11/WPAN/MANET → WiMAX/MIH/VLC/60GHz/Bluetooth/home networking). All sources typed `ai-generated` + `official-syllabus`; banner per spec.

### Task 18: 610209 Web Application Engineering content
Syllabus + reputable refs. ~10 chapters (web & HTTP essentials → HTML/CSS/standards → XML family & processing → server-side programming & DB access → design patterns & layered architecture (MVC, DAO, Service Locator, Command) → JSP/Servlet/PHP + JDBC → modern stack examples (TS/React/Node) → security (SSL, SQLi, XSS, form tampering) → privacy/P3P/access control/laws → e-commerce payments & infrastructure case study). Runnable modern code examples throughout.

### Task 19: Semester-2 outline pages + syllabus data
`content/semester-2/*/meta.json` for all six papers + project, outlines from syllabus PDF, `hasContent: false`.

## Phase D — QA

### Task 20: Final quality pass
- [ ] `pnpm validate` green (coverage/links/dupes); `pnpm typecheck`, `pnpm lint`, `pnpm test`, `pnpm build` all clean
- [ ] Serve `out/`, click-through all routes; responsive pass 320/375/768/1024/1440/1920; keyboard-only pass; offline pass
- [ ] Fix everything found; final commit
