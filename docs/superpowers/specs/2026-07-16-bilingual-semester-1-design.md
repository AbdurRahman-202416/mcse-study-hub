# Bilingual (English/Bangla) Support — Semester 1 — Design Specification

**Date:** 2026-07-16
**Status:** Approved
**Scope:** Full statically-generated English/Bangla bilingual support for the four Semester-1 subjects with local materials (610203, 610205, 610209, 610211). Semester 2 and 610201/610207 remain English-only; the architecture must let bn support be added to them later with zero code changes.

## 1. Goal

Every chapter, quiz, flashcard, glossary entry, viva question, and exam question in the four bilingual subjects gets a natural, non-literal Bangla counterpart — written as an experienced Bangladeshi university professor would teach it, not machine-translated — while the app shell (navigation, buttons, tool UI) stays English. No client-side/runtime translation of any kind; every language variant is a distinct statically-generated page.

## 2. Content directory structure

Content moves under a locale root, and the folder-naming convention drops the descriptive slug in favor of the bare subject code (the `slug` field already lives in each subject's `meta.json` for descriptive use; routing has always been code-based, so nothing functional depends on the folder name carrying it):

```
content/
  en/
    semester-1/610201/ 610203/ 610205/ 610207/ 610209/ 610211/
    semester-2/610223/ 610225/ 610227/ 610229/ 610231/ 610233/
  bn/
    semester-1/610203/ 610205/ 610209/ 610211/
```

Each subject directory keeps its existing internal shape (`meta.json`, `syllabus-map.json`, `chapters/*.mdx`, `questions.json`, `quiz.json`, `flashcards.json`, `glossary.json`, `viva.json`). `content/AUTHORING.md`'s schemas are language-agnostic and apply unchanged to `bn` content.

`lib/content.ts` becomes locale-parameterized: `getSubjects(locale)`, `getSubject(locale, code)`, `getChapters(locale, code)`, `getChapter(locale, code, slug)`, and so on, all reading from `content/<locale>/...`. `getBilingualSubjectCodes()` derives the bn-available subject list by reading what actually exists under `content/bn/semester-*/`, rather than a hardcoded list — this is what lets Semester 2 gain bn support later purely by adding files.

## 3. Routing

Next.js 16 static export does not support the legacy `i18n` config, and middleware does not run in a static export. English routes are unchanged (`/subject/610203/ospf/`, unprefixed = default locale). A mirrored, thin route tree under `app/bn/subject/[code]/...` serves the Bangla pages, with `generateStaticParams` restricted to the four bilingual subjects (`dynamicParams = false`, so any other code 404s). Both trees call the same shared page-body components and `lib/content.ts` functions with a `locale` argument — no duplicated rendering logic, only the unavoidable one-`page.tsx`-per-route Next.js requirement.

**Bangla-route pages** (bilingual subjects only): subject overview, chapter reader, quiz, flashcards, question bank, viva, revision, exam mode.

**English-only, single-route pages** (unaffected by this work): dashboard (`/`), `/glossary`, `/search`, `/bookmarks`, `/planner`, `/about`. These stay as pure aggregators/shell; Bangla `<Definition>` terms still render inline within bn chapters even though the standalone `/glossary` page doesn't get a bn counterpart.

## 4. Language switcher

One `LanguageSwitcher` component, rendered in the header (top nav, near the theme switcher) and in the chapter reader's toolbar. Given the current pathname, it computes the equivalent path in the other locale (add/strip the `/bn` prefix, preserve the rest) and renders a plain `<Link>` for client-side navigation — no reload. When the current route has no Bangla counterpart (Semester 2 pages, 610201/610207, or any English-only shell page), the বাংলা option renders disabled rather than linking somewhere broken.

## 5. Shared client-side state

Bookmarks, reading progress, quiz history, and flashcard spaced-repetition schedules stay keyed by `${subjectCode}/${chapterSlug}` / `${subjectCode}/${itemId}` with **no locale component** — a student's progress on OSPF carries over whether they read it in English or Bangla. No changes needed to `lib/storage.ts`'s key shape; this falls out naturally from keying on subject+slug rather than URL.

## 6. Validation

`scripts/validate-content.ts` gains a bilingual parity check: for every bilingual subject, the set of chapter slugs in `content/en/semester-1/<code>/chapters/` must exactly match `content/bn/semester-1/<code>/chapters/` — the build fails if a chapter exists in one language and not the other. The existing syllabus-coverage, duplicate-slug, and broken-link checks run against both locale trees independently. JSON bank schemas (`lib/schemas.ts`) are already language-agnostic and need no changes.

## 7. Search

Out of scope for this pass. `/search` and the ⌘K palette continue to index English content only — FlexSearch's default tokenizer isn't tuned for Bangla script, and search is a UI/discovery feature rather than teaching content. A Bangla search index is a stated future enhancement, not a blocker here.

## 8. Translation content rules

These govern every Bangla chapter, quiz item, flashcard, glossary entry, viva question, and exam question written for this project.

- **Rewrite, never translate literally.** Voice: an experienced Bangladeshi university professor teaching the topic — conversational educational Bangla, not a machine-translated document.
- **Preserve meaning exactly.** Same concepts, same technical accuracy, same depth as the English source. Never drop information; never over-simplify to the point of losing a concept. English and Bangla stay conceptually synchronized even though the prose is independently written.
- **Technical terms stay in English**, used naturally inside Bangla sentences: HTTP, HTTPS, TCP/IP, OSI, Router, Switch, Bridge, Hub, API, REST, JSON, XML, HTML, CSS, JavaScript, TypeScript, React, Next.js, Node.js, Express, SQL, MySQL, MongoDB, Docker, Git, GitHub, Linux, Windows, Binary Tree, Stack, Queue, Algorithm, Database, Compiler, Interpreter, Framework, Library — and by extension every protocol/technology name already used untranslated throughout the English chapters (OSPF, EIGRP, VLAN, NAT, DSS, ERP, etc.).
- **Code stays English, unexplained-in-Bangla-around-it.** Every fenced code block (HTML/CSS/JS/TS/React/Node/Shell/SQL/Python) is byte-for-byte identical to its English chapter's code — only the surrounding prose explanation is Bangla.
- **Diagrams stay identical**, only the caption/explanation prose changes to Bangla; Mermaid node labels keep their existing technical English labels (consistent with the technical-term rule).
- **Exam-prep content is required per bn chapter**, matching what the English chapters already do structurally: Exam Tips, Revision Notes, key definitions, common mistakes — plus, where natural, memory tricks/mnemonics. Bangla `quiz.json`/`flashcards.json`/`glossary.json`/`viva.json`/`questions.json` mirror the English banks' coverage and question-count scale, written natively in Bangla (not translated), with the same provenance rules as English (`official` only for the real transcribed 2023 paper, `suggestion` for the teacher sheet, `practice` for everything else — provenance is a fact about the *source*, not the language, so a Bangla rendering of an official 2023 question is still `official`).

## 9. Out of scope for this pass

Full UI-string translation (nav/buttons/tool chrome), a Bangla search index, a bn `/glossary` aggregator page, a bn `/planner`. Semester 2 and 610201/610207 bn content (architecture supports adding it later with no code changes, but no bn content is written for them now).
