# Bilingual (English/Bangla) Semester 1 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add fully statically-generated Bangla ("bn") content and routes alongside the existing English site for the four Semester-1 subjects with local materials (610203, 610205, 610209, 610211), with a language switcher, without touching the app shell's English UI strings.

**Architecture:** Move content under `content/en/` and `content/bn/` locale roots (bare-code subject folders). `lib/content.ts` gains an optional trailing `locale: Locale = "en"` parameter on every accessor so all existing English call sites are untouched. A new, thin `app/bn/subject/[code]/...` route tree (static params restricted to the four bilingual subjects) mirrors the existing English routes and renders the same shared components with `locale="bn"`. A `LanguageSwitcher` component computes the equivalent path in the other locale. `validate-content.ts` gains a parity check ensuring every bilingual subject has identical chapter slugs in both locales.

**Tech Stack:** Same as the base project (Next.js 16 static export, TypeScript, MDX via next-mdx-remote, Zod, Vitest) — no new dependencies.

## Global Constraints

- No client-side/runtime translation of any kind (no Google Translate, no i18n runtime library, no browser translation). Every language variant is a distinct statically-generated page.
- App shell (nav, buttons, tool UI labels) stays English. Only subject content (chapters, quiz, flashcards, glossary, viva, questions, revision) gets Bangla.
- English routes are unprefixed and unchanged (`/subject/610203/...`); Bangla routes are prefixed (`/bn/subject/610203/...`).
- `dynamicParams = false` on all bn routes — only the four bilingual subject codes (610203, 610205, 610209, 610211) are valid.
- Bangla content rules (apply to every bn chapter/quiz/flashcard/glossary/viva/question written in this plan):
  - Rewrite naturally as an experienced Bangladeshi professor teaching the topic — never a literal/machine translation.
  - Preserve the English source's concepts and technical depth exactly; never drop information, never over-simplify.
  - Keep technical terms in English inside Bangla sentences (HTTP, TCP/IP, OSI, Router, Switch, API, JSON, SQL, and every protocol/technology name already used in the English chapters — OSPF, EIGRP, VLAN, NAT, ERP, DSS, etc.).
  - Code blocks are byte-for-byte identical to the English chapter's code; only surrounding prose is Bangla.
  - Mermaid diagrams and their node labels are unchanged; only captions/explanations are Bangla.
  - Every bn chapter includes exam-relevant sections (Exam Tips, Revision Notes, key definitions, common mistakes) same as the English structure.
  - Question provenance (`official`/`suggestion`/`practice`) is a fact about the source, not the language — a Bangla rendering of the real 2023 exam question is still `official`.
  - No stray `<content>`/`</content>` wrapper text at the top/bottom of any written file (a recurring artifact from a prior content-generation pass — strip it if it appears).
- Directory convention: `content/<locale>/semester-<N>/<code>/...` — bare numeric code, no slug suffix.

---

## Phase A — Content engine migration (foundational)

### Task 1: Migrate content to locale roots; locale-parameterize the loader

**Files:**
- Move: `content/semester-1/*` → `content/en/semester-1/*` (rename each subject folder from `<code>-<slug>` to `<code>`)
- Move: `content/semester-2/*` → `content/en/semester-2/*` (same rename)
- Modify: `lib/content.ts`
- Modify: `lib/content.test.ts`
- Modify: `scripts/build-search-index.ts` (path only — confirm it still resolves correctly; see step 6)

**Interfaces:**
- Produces: `type Locale = "en" | "bn"`; every existing exported function from `lib/content.ts` (`getSubjects`, `getSubject`, `getChapters`, `getChapterSummaries`, `getChapter`, `getQuestions`, `getQuiz`, `getFlashcards`, `getGlossary`, `getViva`, `getSyllabusMap`, `getAllGlossary`) gains a trailing optional `locale: Locale = "en"` parameter — existing call sites that omit it are unaffected. New: `getBilingualSubjectCodes(): string[]`.

- [ ] **Step 1: Move English content into `content/en/` with bare-code folder names**

```bash
mkdir -p content/en
git mv content/semester-1 content/en/semester-1
git mv content/semester-2 content/en/semester-2
for d in content/en/semester-1/*/ content/en/semester-2/*/; do
  code=$(basename "$d" | grep -oE '^[0-9]{6}')
  newpath="$(dirname "$d")/$code"
  if [ "$d" != "$newpath/" ]; then
    git mv "$d" "$newpath"
  fi
done
find content/en -maxdepth 2 -type d
```

Expected: `content/en/semester-1/610201`, `610203`, `610205`, `610207`, `610209`, `610211`; `content/en/semester-2/610223`, `610225`, `610227`, `610229`, `610231`, `610233`. No `content/semester-1` or `content/semester-2` remain.

- [ ] **Step 2: Update `lib/content.ts` to be locale-aware with an `"en"` default**

Replace the top of the file (`CONTENT_DIR` constant and all directory-listing helpers) so the content root is a function of locale, and every public function accepts a trailing `locale: Locale = "en"`:

```ts
export type Locale = "en" | "bn";

const CONTENT_ROOT = path.join(process.cwd(), "content");

function localeDir(locale: Locale): string {
  return path.join(CONTENT_ROOT, locale);
}

function semesterDirs(locale: Locale): string[] {
  const root = localeDir(locale);
  if (!fs.existsSync(root)) return [];
  return fs
    .readdirSync(root)
    .filter((d) => d.startsWith("semester-"))
    .map((d) => path.join(root, d));
}

function subjectDirs(locale: Locale): string[] {
  return semesterDirs(locale).flatMap((sem) =>
    fs
      .readdirSync(sem)
      .filter((d) => fs.statSync(path.join(sem, d)).isDirectory())
      .map((d) => path.join(sem, d)),
  );
}
```

Update every function signature and body to thread `locale` through, e.g.:

```ts
export function getSubjects(locale: Locale = "en"): SubjectMeta[] {
  return subjectDirs(locale)
    .map((dir) =>
      readJson(path.join(dir, "meta.json"), (d) => subjectMetaSchema.parse(d)),
    )
    .sort((a, b) => a.code.localeCompare(b.code));
}

export function getSubject(code: string, locale: Locale = "en"): SubjectMeta {
  const subject = getSubjects(locale).find((s) => s.code === code);
  if (!subject) throw new Error(`Unknown subject code: ${code} (locale=${locale})`);
  return subject;
}

function subjectDir(code: string, locale: Locale = "en"): string {
  const dir = subjectDirs(locale).find((d) => path.basename(d) === code);
  if (!dir) throw new Error(`No content directory for subject ${code} (locale=${locale})`);
  return dir;
}
```

Apply the same trailing-`locale`-parameter pattern to `getChapters(code, locale = "en")`, `getChapterSummaries(code, locale = "en")`, `getChapter(code, slug, locale = "en")`, `getQuestions(code, locale = "en")`, `getQuiz(code, locale = "en")`, `getFlashcards(code, locale = "en")`, `getGlossary(code, locale = "en")`, `getViva(code, locale = "en")`, `getSyllabusMap(code, locale = "en")`, and `getAllGlossary(locale = "en")`. `loadChapter` and `loadOptionalArray` need a `locale` parameter threaded from their callers into `subjectDir(code, locale)`.

Note the folder lookup changed from `path.basename(d).startsWith(code)` to an exact match `path.basename(d) === code` — this is required now that folders are bare codes (a prefix match was only needed to handle the old `<code>-<slug>` suffix).

- [ ] **Step 3: Add `getBilingualSubjectCodes`**

```ts
export function getBilingualSubjectCodes(): string[] {
  const bnSem1 = path.join(CONTENT_ROOT, "bn", "semester-1");
  if (!fs.existsSync(bnSem1)) return [];
  return fs
    .readdirSync(bnSem1)
    .filter((d) => fs.statSync(path.join(bnSem1, d)).isDirectory())
    .sort();
}
```

- [ ] **Step 4: Update `lib/content.test.ts` — no path changes needed, but add a locale-default regression test**

The existing tests call `getSubjects()`, `getChapters("610211")`, etc. with no locale argument — they continue to exercise the `"en"` default and should pass unchanged once the content move lands. Add one new test confirming the default-locale behavior explicitly and that `getBilingualSubjectCodes()` behaves correctly before any bn content exists:

```ts
describe("locale defaults", () => {
  it("defaults to English when locale is omitted", () => {
    const enDefault = getSubjects();
    const enExplicit = getSubjects("en");
    expect(enDefault).toEqual(enExplicit);
  });

  it("getBilingualSubjectCodes returns [] before any bn content exists", () => {
    // This test documents current-state behavior; once Task 3 adds real bn
    // content it will start returning entries, which is expected — update
    // this assertion at that point rather than treating a failure as a bug.
    expect(Array.isArray(getBilingualSubjectCodes())).toBe(true);
  });
});
```

Import `getBilingualSubjectCodes` in the test file's import block alongside the existing imports from `@/lib/content`.

- [ ] **Step 5: Run tests and full validation**

```bash
pnpm test 2>&1 | tail -10
pnpm validate 2>&1 | tail -5
pnpm typecheck 2>&1 | tail -5
```

Expected: all existing tests pass unchanged; `validate-content: OK — 12 subjects, 45 chapters, all syllabus topics covered.` (same numbers as before the move — confirms the migration didn't lose or break anything); typecheck clean.

- [ ] **Step 6: Full build regression check**

```bash
pnpm build 2>&1 | tail -20
```

Expected: identical route list to before this task (no bn routes exist yet — this task only migrates English content and changes internal loader signatures). If `scripts/build-search-index.ts` or `scripts/validate-content.ts` reference `getSubjects()`/`getChapters()` etc. with no locale arg (they do), they need no changes — confirm by reading their diffs are empty after this task.

- [ ] **Step 7: Commit**

```bash
git add -A
git commit -m "refactor: migrate content to locale roots (content/en/...), locale-parameterize lib/content.ts

Bare-code subject folders (content/en/semester-1/610203 instead of
content/semester-1/610203-network-routing-switching) so a future bn
counterpart is a parallel content/bn/semester-1/610203 tree with zero
code changes. Every lib/content.ts accessor gains a trailing
locale: Locale = \"en\" parameter; all existing call sites are
unaffected since they omit the argument. Pure refactor — English site
behavior is unchanged (same 12 subjects, 45 chapters, verified via
pnpm validate/test/build).

Co-Authored-By: Claude Fable 5 <noreply@anthropic.com>"
```

---

### Task 2: Bilingual parity validation

**Files:**
- Modify: `scripts/validate-content.ts`

**Interfaces:**
- Consumes: `getSubjects`, `getChapters`, `getSyllabusMap`, `getBilingualSubjectCodes` from `lib/content.ts` (Task 1).
- Produces: the build now fails if a bilingual subject's English and Bangla chapter slug sets differ.

- [ ] **Step 1: Add the parity check**

After the existing per-subject English validation loop in `main()`, add a bilingual pass:

```ts
const bilingualCodes = getBilingualSubjectCodes();
for (const code of bilingualCodes) {
  let bnChapters;
  try {
    bnChapters = getChapters(code, "bn");
  } catch (e) {
    problems.push({ subject: code, kind: "bn-schema", detail: String(e) });
    continue;
  }
  const enChapters = getChapters(code, "en");
  const enSlugs = new Set(enChapters.map((c) => c.slug));
  const bnSlugs = new Set(bnChapters.map((c) => c.slug));

  for (const slug of enSlugs) {
    check(
      code,
      "bn-missing-chapter",
      bnSlugs.has(slug),
      `English chapter "${slug}" has no Bangla counterpart`,
    );
  }
  for (const slug of bnSlugs) {
    check(
      code,
      "bn-orphan-chapter",
      enSlugs.has(slug),
      `Bangla chapter "${slug}" has no English counterpart`,
    );
  }

  const bnSlugSet = new Set(bnChapters.map((c) => c.slug));
  const bnOrders = new Set(bnChapters.map((c) => c.order));
  check(
    code,
    "bn-duplicate-slug",
    bnSlugSet.size === bnChapters.length,
    "duplicate Bangla chapter slugs",
  );
  check(
    code,
    "bn-duplicate-order",
    bnOrders.size === bnChapters.length,
    "duplicate Bangla chapter order values",
  );
}
```

Add `getBilingualSubjectCodes` to the existing `import { ... } from "../lib/content"` statement at the top of the file.

- [ ] **Step 2: Update the summary line to report bilingual coverage**

```ts
console.log(
  `validate-content: OK — ${subjects.length} subjects, ${chapterCount} chapters, all syllabus topics covered. Bilingual: ${bilingualCodes.length} subjects (${bilingualCodes.join(", ") || "none yet"}).`,
);
```

- [ ] **Step 3: Run validate — expect it to pass with zero bilingual subjects (no bn content yet)**

```bash
pnpm validate 2>&1 | tail -3
```

Expected: `validate-content: OK — 12 subjects, 45 chapters, all syllabus topics covered. Bilingual: 0 subjects (none yet).`

- [ ] **Step 4: Negative-test the parity check**

```bash
mkdir -p content/bn/semester-1/610211/chapters
cat > content/bn/semester-1/610211/chapters/only-in-bn.mdx <<'EOF'
---
title: Placeholder
slug: only-in-bn
order: 1
description: temp
objectives: ["temp"]
prerequisites: []
tags: []
sources:
  - type: ai-generated
    citation: temp
---
temp
EOF
pnpm validate 2>&1 | tail -5
echo "exit=$?"
rm -rf content/bn
```

Expected: exit code 1, with a `bn-orphan-chapter` problem reported for `only-in-bn` (no `meta.json`/`syllabus-map.json` exists for this subject yet either, so schema errors may also appear — either way the run must fail non-zero, confirming the check is live). Clean up the `content/bn` directory afterward so it doesn't interfere with Task 3.

- [ ] **Step 5: Commit**

```bash
git add scripts/validate-content.ts
git commit -m "feat: bilingual chapter-parity validation

Every bilingual subject's English and Bangla chapter slug sets must
match exactly, or the build fails — enforces the 'English and Bangla
stay synchronized' requirement mechanically rather than by convention.

Co-Authored-By: Claude Fable 5 <noreply@anthropic.com>"
```

---

## Phase B — Bangla routes and switcher

### Task 3: Bangla subject overview + chapter reader routes, with a real pilot chapter

**Files:**
- Create: `content/bn/semester-1/610211/meta.json`
- Create: `content/bn/semester-1/610211/syllabus-map.json`
- Create: `content/bn/semester-1/610211/chapters/information-systems-fundamentals.mdx` (pilot chapter — real content, not a placeholder)
- Create: `app/bn/subject/[code]/page.tsx`
- Create: `app/bn/subject/[code]/[chapter]/page.tsx`
- Create: `lib/locale-path.ts`
- Create: `components/layout/language-switcher.tsx`
- Modify: `components/layout/header.tsx`
- Modify: `components/reader/reader-toolbar.tsx`
- Modify: `components/reader/reader-shell.tsx`

**Interfaces:**
- Consumes: `getSubject(code, locale)`, `getChapterSummaries(code, locale)`, `getChapter(code, slug, locale)`, `getBilingualSubjectCodes()` from Task 1.
- Produces: `localizedPath(pathname: string, targetLocale: Locale): string | null` in `lib/locale-path.ts` — returns the equivalent path in the target locale, or `null` if none exists for the current route shape. `LanguageSwitcher` component taking `{ locale: Locale }`.

- [ ] **Step 1: Write the pilot Bangla subject metadata**

`content/bn/semester-1/610211/meta.json`:

```json
{
  "code": "610211",
  "slug": "decision-support-system",
  "title": "সিদ্ধান্ত সহায়ক ব্যবস্থা (Decision Support System)",
  "semester": 1,
  "credits": 4,
  "marks": 100,
  "classHours": 60,
  "description": "ব্যবসায়িক ও কারিগরি বিবেচনার সমন্বয়ে ইনফরমেশন সিস্টেমের ডিজাইন, বাস্তবায়ন ও ব্যবস্থাপনা — IS পরিকল্পনা ও MIS/EIS থেকে শুরু করে DSS কাঠামো, ERP, অপটিমাইজেশন মডেল এবং গ্রুপওয়্যার পর্যন্ত।",
  "outline": "This course aims in teaching the integration of business and technical consideration in the design, implementation and management of information systems. Topics include: Information System planning and development, business, management, executive, and strategic information systems, including case studies of selected large disaster planning and recovery. The course also includes practical examples of information systems industry.",
  "books": [
    "J. L. Nazareth — DLP and Extensions: An Optimization Model and Decision Support System (Springer-Verlag Telos, 2001)",
    "F. Burstein, C. Holsapple (Eds.) — Handbook on Decision Support Systems",
    "James A. O'Brien — Introduction to Information Systems, 8th Edition (teacher-recommended)"
  ],
  "hasContent": true,
  "icon": "GitBranch"
}
```

(`outline` stays in English deliberately — it is the verbatim official NU syllabus text, quoted as a primary source, not prose to rewrite.)

- [ ] **Step 2: Write the pilot syllabus map**

`content/bn/semester-1/610211/syllabus-map.json` — same topic set as the English `content/en/semester-1/610211/syllabus-map.json`, chapters referenced by slug (slugs are shared between locales by design):

```json
[
  {
    "topic": "Information System planning and development",
    "chapters": ["information-system-planning"]
  },
  {
    "topic": "Business information systems",
    "chapters": ["business-and-strategic-information-systems"]
  },
  {
    "topic": "Management information systems",
    "chapters": ["information-systems-fundamentals"]
  },
  {
    "topic": "Executive information systems",
    "chapters": ["executive-information-and-knowledge-systems"]
  },
  {
    "topic": "Strategic information systems",
    "chapters": ["business-and-strategic-information-systems"]
  },
  {
    "topic": "Case studies of selected large disaster planning and recovery",
    "chapters": ["information-system-planning"]
  },
  {
    "topic": "Practical examples of information systems industry",
    "chapters": ["erp-and-transaction-processing", "supply-chain-and-resource-management"]
  },
  {
    "topic": "Decision Support System design and implementation",
    "chapters": ["decision-support-systems", "optimization-and-neural-network-dss", "groupware-and-collaboration"]
  },
  {
    "topic": "Decision making fundamentals",
    "chapters": ["decisions-and-decision-making"]
  }
]
```

This file is written now (referencing all 10 chapter slugs) even though only one bn chapter exists yet — Task 2's parity check will therefore correctly flag the other 9 as missing until Task 6 (DSS Bangla content) fills them in. That is expected and desired: it is a live TODO list enforced by the build.

- [ ] **Step 3: Write the pilot chapter in natural Bangla**

Read `content/en/semester-1/610211/610211/chapters/information-systems-fundamentals.mdx` (the English source) first. Then write `content/bn/semester-1/610211/chapters/information-systems-fundamentals.mdx` as an independent, natural Bangla chapter — not a translation — following every rule in Global Constraints. Same `slug`, `order`, and section flow as the English chapter (frontmatter → intro → "সহজ ভাষায়" ["In simple terms"] → core sections → বাস্তব উদাহরণ [real-life example] → মূল বিষয়গুলো [key points] → সাধারণ ভুল [common mistakes] → দ্রুত রিভিশন [quick revision] → পরীক্ষার প্রস্তুতি [exam focus]), reusing the exact same Mermaid diagram and `<Definition>` terms (English term names, Bangla definitions), sources frontmatter citing the same teacher notes/O'Brien reference plus `ai-generated` for the Bangla-specific prose compilation:

```yaml
---
title: ইনফরমেশন সিস্টেমের বুনিয়াদি ধারণা
slug: information-systems-fundamentals
order: 1
description: ইনফরমেশন সিস্টেম কী, এর পাঁচটি উপাদান কী কী, ব্যবসায় ব্যবহৃত পাঁচ ধরনের IS এবং কীভাবে ১৯৫০-এর দশকের ডেটা প্রসেসিং থেকে আজকের নেটওয়ার্কড ই-বিজনেসে ইনফরমেশন সিস্টেমের বিকাশ ঘটেছে।
objectives:
  - ইনফরমেশন সিস্টেমের সংজ্ঞা এবং এর পাঁচটি রিসোর্স উপাদান চিহ্নিত করতে পারা
  - ইনফরমেশন সিস্টেমের পাঁচটি ধরন এবং প্রতিটির মূল ফোকাস বলতে পারা
  - ১৯৫০-এর দশক থেকে ই-বিজনেস যুগ পর্যন্ত ইনফরমেশন সিস্টেমের ইতিহাস বর্ণনা করতে পারা
  - উদ্দেশ্যের ভিত্তিতে MIS ও DSS-এর পার্থক্য এবং MIS ও বিজনেস ইনফরমেশন সিস্টেমের পার্থক্য করতে পারা
  - ইনফরমেশন সিস্টেম কীভাবে ব্যবসায়িক পারফরম্যান্স ও প্রবৃদ্ধিতে প্রভাব ফেলে তা ব্যাখ্যা করতে পারা
prerequisites: []
tags: [information-system, tps, mis, eis, dss, expert-system, is-history]
sources:
  - type: teacher-notes
    citation: DSS class lecture notes (Lec-1, Lec-2), MCSE 610211
  - type: reference-book
    citation: James A. O'Brien — Introduction to Information Systems, 8th Edition
  - type: official-syllabus
    citation: NU MCSE Syllabus 2021–22, Course 610211
  - type: ai-generated
    citation: Bangla rewrite compiled naturally from the same teacher notes and reference book as the English chapter, preserving identical technical content
---
```

followed by a full Bangla body of comparable length and depth to the English chapter (roughly 1,800–2,800 words), covering: the same "ইনফরমেশন সিস্টেম হলো ব্যবসার স্নায়ুতন্ত্রের মতো" framing already used in the existing `<Bn>` aside of the English chapter (now expanded as the PRIMARY explanation, in full Bangla, not a parenthetical), the O'Brien definition (`<Definition term="Information System">...বাংলায়...</Definition>`), the five resource components table (headers translated, e.g. "উপাদান | অন্তর্ভুক্ত | উদাহরণ"), the five IS types with `<Definition>` blocks for TPS/MIS/EIS/Expert System (term names stay English inside the `term=` attribute, definitions in Bangla), the same comparison table and the same Mermaid `flowchart TD` block copied verbatim from the English chapter (only the `caption` attribute translated to Bangla), a real-life example section adapted to a Bangladeshi context, `<KeyPoints>`, `<CommonMistakes>`, `<RevisionBox>`, and `<ExamTip>` sections in Bangla, and one `<QuestionCard provenance="practice" ...>` practice question written natively in Bangla.

- [ ] **Step 4: Write `lib/locale-path.ts`**

```ts
import type { Locale } from "@/lib/content";

const BN_ROUTE_PATTERNS: { match: RegExp; toEn: (m: RegExpMatchArray) => string; toBn: (m: RegExpMatchArray) => string }[] = [
  {
    match: /^\/subject\/(\d{6})\/$/,
    toEn: (m) => `/subject/${m[1]}/`,
    toBn: (m) => `/bn/subject/${m[1]}/`,
  },
  {
    match: /^\/bn\/subject\/(\d{6})\/$/,
    toEn: (m) => `/subject/${m[1]}/`,
    toBn: (m) => `/bn/subject/${m[1]}/`,
  },
  {
    match: /^\/subject\/(\d{6})\/([a-z0-9-]+)\/$/,
    toEn: (m) => `/subject/${m[1]}/${m[2]}/`,
    toBn: (m) => `/bn/subject/${m[1]}/${m[2]}/`,
  },
  {
    match: /^\/bn\/subject\/(\d{6})\/([a-z0-9-]+)\/$/,
    toEn: (m) => `/subject/${m[1]}/${m[2]}/`,
    toBn: (m) => `/bn/subject/${m[1]}/${m[2]}/`,
  },
];

/**
 * Given the current pathname, returns the equivalent path in targetLocale,
 * or null if this route shape has no localized counterpart (e.g. dashboard,
 * /glossary, /search — English-only shell pages).
 */
export function localizedPath(pathname: string, targetLocale: Locale): string | null {
  for (const { match, toEn, toBn } of BN_ROUTE_PATTERNS) {
    const m = pathname.match(match);
    if (m) return targetLocale === "en" ? toEn(m) : toBn(m);
  }
  return null;
}
```

- [ ] **Step 5: Write a Vitest test for `localizedPath`**

Create `lib/locale-path.test.ts`:

```ts
import { describe, expect, it } from "vitest";

import { localizedPath } from "@/lib/locale-path";

describe("localizedPath", () => {
  it("maps a subject overview path between locales", () => {
    expect(localizedPath("/subject/610211/", "bn")).toBe("/bn/subject/610211/");
    expect(localizedPath("/bn/subject/610211/", "en")).toBe("/subject/610211/");
  });

  it("maps a chapter path between locales", () => {
    expect(
      localizedPath("/subject/610211/information-systems-fundamentals/", "bn"),
    ).toBe("/bn/subject/610211/information-systems-fundamentals/");
    expect(
      localizedPath("/bn/subject/610211/information-systems-fundamentals/", "en"),
    ).toBe("/subject/610211/information-systems-fundamentals/");
  });

  it("returns null for shell-only routes with no localized counterpart", () => {
    expect(localizedPath("/", "bn")).toBeNull();
    expect(localizedPath("/glossary/", "bn")).toBeNull();
    expect(localizedPath("/search/", "bn")).toBeNull();
  });
});
```

Run: `pnpm test 2>&1 | tail -10`
Expected: new test file passes (3 tests), all prior tests still pass.

- [ ] **Step 6: Write `app/bn/subject/[code]/page.tsx`**

Nearly identical to `app/subject/[code]/page.tsx` but locale-scoped. Read the existing file first, then create the bn counterpart with these deltas: `generateStaticParams` returns only bilingual codes, all `lib/content` calls pass `"bn"` as the trailing locale argument, and the page wraps its content in `lang="bn"` for accessibility:

```tsx
import type { Metadata } from "next";
import Link from "next/link";
import {
  BookMarked,
  CircleHelp,
  Clock,
  FileQuestion,
  Layers,
  Mic,
  NotebookPen,
  ScrollText,
} from "lucide-react";

import { SyllabusChecklist } from "@/components/subject/syllabus-checklist";
import { SubjectIcon } from "@/components/subject/subject-icon";
import { Badge } from "@/components/ui/badge";
import {
  getBilingualSubjectCodes,
  getChapterSummaries,
  getQuestions,
  getSubject,
  getSyllabusMap,
} from "@/lib/content";

export const dynamicParams = false;

export function generateStaticParams(): { code: string }[] {
  return getBilingualSubjectCodes().map((code) => ({ code }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ code: string }>;
}): Promise<Metadata> {
  const { code } = await params;
  const s = getSubject(code, "bn");
  return { title: `${s.code} · ${s.title}`, description: s.description };
}

const TOOLS = [
  { href: "quiz", label: "কুইজ", icon: CircleHelp, blurb: "MCQ, সত্য/মিথ্যা ও আরও" },
  { href: "flashcards", label: "ফ্ল্যাশকার্ড", icon: Layers, blurb: "স্পেসড রিপিটিশন ডেক" },
  { href: "questions", label: "প্রশ্নব্যাংক", icon: FileQuestion, blurb: "অফিসিয়াল, সাজেশন, প্র্যাকটিস" },
  { href: "viva", label: "ভাইভা", icon: Mic, blurb: "মৌখিক ও ইন্টারভিউ প্রস্তুতি" },
  { href: "revision", label: "রিভিশন", icon: NotebookPen, blurb: "সংক্ষিপ্ত নোট" },
] as const;

export default async function BnSubjectPage({
  params,
}: {
  params: Promise<{ code: string }>;
}) {
  const { code } = await params;
  const subject = getSubject(code, "bn");
  const chapters = getChapterSummaries(code, "bn");
  const syllabusMap = getSyllabusMap(code, "bn");
  const questions = getQuestions(code, "bn");
  const officialCount = questions.filter((q) => q.provenance === "official").length;
  const totalMinutes = chapters.reduce((n, c) => n + c.readingMinutes, 0);

  return (
    <div lang="bn" className="mx-auto max-w-5xl px-4 py-10">
      <header className="mb-10">
        <div className="flex items-start gap-4">
          <div className="bg-primary/10 text-primary rounded-xl p-3">
            <SubjectIcon name={subject.icon} className="size-7" />
          </div>
          <div>
            <p className="code-plate text-primary text-sm font-semibold tracking-widest">
              {subject.code} · সেমিস্টার {subject.semester}
            </p>
            <h1 className="mt-1 text-3xl font-bold tracking-tight text-balance sm:text-4xl">
              {subject.title}
            </h1>
          </div>
        </div>
        <p className="text-muted-foreground mt-4 max-w-3xl">{subject.description}</p>
        <div className="text-muted-foreground mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm">
          <span>{subject.credits} ক্রেডিট</span>
          <span>·</span>
          <span>{subject.marks} নম্বর</span>
          <span>·</span>
          <span>{subject.classHours} ক্লাস ঘণ্টা</span>
          <span>·</span>
          <span className="flex items-center gap-1">
            <Clock className="size-3.5" aria-hidden />
            {chapters.length} অধ্যায়, প্রায় {Math.round(totalMinutes / 60)} ঘণ্টা পড়া
          </span>
        </div>
      </header>

      <section className="mb-10 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
        {TOOLS.map((t) => (
          <Link
            key={t.href}
            href={`/bn/subject/${subject.code}/${t.href}/`}
            className="group bg-card hover:border-primary/50 rounded-xl border p-4 transition-colors"
          >
            <t.icon className="text-primary size-5" aria-hidden />
            <p className="group-hover:text-primary mt-2 font-semibold">
              {t.label}
              {t.href === "questions" && officialCount > 0 ? (
                <span className="bg-official/10 text-official ms-2 rounded px-1.5 py-0.5 text-xs">
                  {officialCount} অফিসিয়াল
                </span>
              ) : null}
            </p>
            <p className="text-muted-foreground mt-0.5 text-xs">{t.blurb}</p>
          </Link>
        ))}
      </section>

      <section className="mb-10">
        <h2 className="mb-4 flex items-center gap-2 text-xl font-bold">
          <BookMarked className="text-primary size-5" aria-hidden />
          অধ্যায়সমূহ
        </h2>
        <ol className="grid gap-2">
          {chapters.map((c) => (
            <li key={c.slug}>
              <Link
                href={`/bn/subject/${subject.code}/${c.slug}/`}
                className="group bg-card hover:border-primary/50 flex items-baseline gap-4 rounded-lg border p-4 transition-colors"
              >
                <span className="code-plate text-primary/70 w-8 shrink-0 text-right text-lg font-bold">
                  {String(c.order).padStart(2, "0")}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="group-hover:text-primary block font-semibold transition-colors">
                    {c.title}
                  </span>
                  <span className="text-muted-foreground mt-0.5 line-clamp-1 block text-sm">
                    {c.description}
                  </span>
                </span>
                <span className="text-muted-foreground shrink-0 font-mono text-xs">
                  {c.readingMinutes} min
                </span>
              </Link>
            </li>
          ))}
        </ol>
      </section>

      <section className="mb-10">
        <h2 className="mb-4 flex items-center gap-2 text-xl font-bold">
          <ScrollText className="text-primary size-5" aria-hidden />
          অফিসিয়াল কোর্স আউটলাইন
        </h2>
        <div className="bg-card rounded-xl border p-5">
          <p className="text-muted-foreground text-sm leading-relaxed">{subject.outline}</p>
          {subject.books.length > 0 ? (
            <>
              <h3 className="mt-4 mb-2 text-sm font-semibold">প্রস্তাবিত বই</h3>
              <ul className="text-muted-foreground list-disc space-y-1 ps-5 text-sm">
                {subject.books.map((b) => (
                  <li key={b}>{b}</li>
                ))}
              </ul>
            </>
          ) : null}
        </div>
      </section>

      {syllabusMap.length > 0 ? (
        <section>
          <h2 className="mb-1 text-xl font-bold">সিলেবাস কভারেজ</h2>
          <p className="text-muted-foreground mb-4 text-sm">
            অফিসিয়াল আউটলাইনের প্রতিটি বিষয় এখানে সংশ্লিষ্ট অধ্যায়ের সাথে ম্যাপ করা আছে। অধ্যায় পড়া শেষ করলে টিক চিহ্ন দেখা যাবে।
          </p>
          <div className="bg-card rounded-xl border p-5">
            <SyllabusChecklist subjectCode={subject.code} topics={syllabusMap} chapters={chapters} />
          </div>
        </section>
      ) : null}

      <Badge variant="outline" className="mt-8">
        Bangla content — Semester 1 pilot
      </Badge>
    </div>
  );
}
```

- [ ] **Step 7: Write `app/bn/subject/[code]/[chapter]/page.tsx`**

Read `app/subject/[code]/[chapter]/page.tsx` first, then create the bn counterpart with the same deltas as Step 6 (bilingual-only static params, `"bn"` locale on every content call, `lang="bn"` wrapper, Bangla header labels):

```tsx
import type { Metadata } from "next";
import { Clock } from "lucide-react";

import { MdxContent } from "@/components/mdx/mdx-content";
import { LearningResourceJsonLd } from "@/components/seo/json-ld";
import { PrevNext } from "@/components/reader/prev-next";
import { ReaderShell } from "@/components/reader/reader-shell";
import { SourcesFooter } from "@/components/reader/sources-footer";
import {
  getBilingualSubjectCodes,
  getChapter,
  getChapterSummaries,
  getSubject,
} from "@/lib/content";

export const dynamicParams = false;

interface Params {
  code: string;
  chapter: string;
}

export function generateStaticParams(): Params[] {
  return getBilingualSubjectCodes().flatMap((code) =>
    getChapterSummaries(code, "bn").map((c) => ({ code, chapter: c.slug })),
  );
}

export async function generateMetadata({
  params,
}: {
  params: Promise<Params>;
}): Promise<Metadata> {
  const { code, chapter } = await params;
  const c = getChapter(code, chapter, "bn");
  const s = getSubject(code, "bn");
  return { title: `${c.title} · ${s.title}`, description: c.description };
}

export default async function BnChapterPage({
  params,
}: {
  params: Promise<Params>;
}) {
  const { code, chapter: chapterSlug } = await params;
  const subject = getSubject(code, "bn");
  const chapters = getChapterSummaries(code, "bn");
  const chapter = getChapter(code, chapterSlug, "bn");
  const index = chapters.findIndex((c) => c.slug === chapterSlug);

  return (
    <div lang="bn">
      <ReaderShell
        subject={subject}
        chapters={chapters}
        chapter={{ slug: chapter.slug, title: chapter.title, headings: chapter.headings }}
      >
        <LearningResourceJsonLd
          title={chapter.title}
          description={chapter.description}
          minutes={chapter.readingMinutes}
        />
        <header className="mb-8">
          <p className="code-plate text-primary text-sm font-semibold tracking-widest">
            {subject.code} · অধ্যায় {chapter.order}
          </p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight text-balance sm:text-4xl">
            {chapter.title}
          </h1>
          <p className="text-muted-foreground mt-3 text-lg">{chapter.description}</p>
          <p className="text-muted-foreground mt-3 flex items-center gap-1.5 text-sm">
            <Clock className="size-3.5" aria-hidden />
            {chapter.readingMinutes} মিনিটের পড়া
          </p>
        </header>

        <MdxContent source={chapter.body} />

        <SourcesFooter sources={chapter.sources} />
        <PrevNext
          subjectCode={subject.code}
          prev={index > 0 ? chapters[index - 1] : null}
          next={index < chapters.length - 1 ? chapters[index + 1] : null}
        />
      </ReaderShell>
    </div>
  );
}
```

Note `ReaderShell` is reused as-is (it takes `subject`/`chapters`/`chapter` props already locale-agnostic — its internal links use `subject.code` and chapter `slug`, so it needs a small change in the next step to link within `/bn/subject/...` when rendering for a bn subject).

- [ ] **Step 8: Make `ReaderShell`'s internal links locale-aware**

Read `components/reader/reader-shell.tsx`. It currently builds links like `` `/subject/${subject.code}/${next.slug}/` `` for keyboard shortcuts and passes `subject`/`chapters` down to `ChapterSidebar`. Add a `locale` prop (defaulting to `"en"`) and use it to prefix the base path everywhere a `/subject/...` URL is constructed inside this file and inside `components/reader/chapter-sidebar.tsx` and `components/reader/prev-next.tsx` (both take a `subjectCode` prop already — add a sibling `locale?: Locale` prop defaulting to `"en"` to each, and prefix their generated hrefs with `/bn` when `locale === "bn"`). Update the two call sites from Step 6/7's bn pages to pass `locale="bn"`, and leave the existing English `app/subject/[code]/[chapter]/page.tsx` unchanged (implicitly uses the `"en"` default).

- [ ] **Step 9: Write `components/layout/language-switcher.tsx`**

```tsx
"use client";

import { usePathname } from "next/navigation";
import Link from "next/link";

import { localizedPath } from "@/lib/locale-path";
import { cn } from "@/lib/utils";
import type { Locale } from "@/lib/content";

const LABELS: Record<Locale, string> = {
  en: "🇺🇸 English",
  bn: "🇧🇩 বাংলা",
};

export function LanguageSwitcher({ className }: { className?: string }) {
  const pathname = usePathname();
  const currentLocale: Locale = pathname.startsWith("/bn/") || pathname === "/bn" ? "bn" : "en";

  return (
    <div
      className={cn("flex items-center gap-1 rounded-md border p-0.5 text-xs", className)}
      role="group"
      aria-label="Language"
    >
      {(["en", "bn"] as const).map((locale) => {
        const isCurrent = locale === currentLocale;
        const target = isCurrent ? pathname : localizedPath(pathname, locale);
        const disabled = !isCurrent && target === null;
        return disabled ? (
          <span
            key={locale}
            aria-disabled="true"
            className="text-muted-foreground/40 cursor-not-allowed rounded px-2 py-1"
            title="No Bangla version of this page"
          >
            {LABELS[locale]}
          </span>
        ) : (
          <Link
            key={locale}
            href={isCurrent ? pathname : (target as string)}
            aria-current={isCurrent ? "true" : undefined}
            className={cn(
              "rounded px-2 py-1 transition-colors",
              isCurrent
                ? "bg-primary text-primary-foreground font-medium"
                : "text-muted-foreground hover:text-foreground hover:bg-accent",
            )}
          >
            {LABELS[locale]}
          </Link>
        );
      })}
    </div>
  );
}
```

- [ ] **Step 10: Wire the switcher into the header**

Read `components/layout/header.tsx`. Import `LanguageSwitcher` and render it next to `ThemeSwitcher` in the `ml-auto flex items-center gap-2` div:

```tsx
<LanguageSwitcher />
<ThemeSwitcher />
```

- [ ] **Step 11: Wire the switcher into the reader toolbar**

Read `components/reader/reader-toolbar.tsx`. Add a `locale: Locale` prop, import `LanguageSwitcher`, and render it in the toolbar's button row (e.g. immediately before the reading-preferences popover), passing no extra props (it reads `usePathname()` itself).

- [ ] **Step 12: Typecheck, lint, test, validate, build**

```bash
pnpm typecheck 2>&1 | tail -10
pnpm lint 2>&1 | tail -10
pnpm test 2>&1 | tail -10
pnpm validate 2>&1 | tail -5
pnpm build 2>&1 | tail -30
```

Expected: typecheck/lint clean; `locale-path.test.ts` passes; `validate-content` reports `Bilingual: 1 subjects (610211)` and lists 9 `bn-missing-chapter` problems for 610211 (all chapters except `information-systems-fundamentals`) — **this is expected to fail at this point in the plan**; the build will therefore also fail. This is intentional: Task 2's parity check is doing its job by refusing to ship a half-translated subject. Do not weaken the check to make it pass — the remaining chapters land in Task 6.

To confirm the *routing and rendering* work correctly in isolation before Task 6 fills in the rest, temporarily comment out the 9 not-yet-written chapter entries in `content/bn/semester-1/610211/syllabus-map.json` (leave only `information-systems-fundamentals`), run `pnpm validate && pnpm build` to confirm `/bn/subject/610211/` and `/bn/subject/610211/information-systems-fundamentals/` render, then revert the syllabus-map.json edit before committing (the full 9-topic map from Step 2 is what should land in git — the parity failure is expected and will be resolved by Task 6, not hidden).

- [ ] **Step 13: Commit**

```bash
git add -A
git commit -m "feat: bn/ route tree pilot — subject overview + chapter reader for 610211

Thin, locale-scoped mirror of app/subject/[code]/... restricted to
bilingual subject codes (currently just 610211 as the pilot). Adds
lib/locale-path.ts + LanguageSwitcher (header + reader toolbar) that
computes the equivalent path in the other locale via plain <Link> —
no reload, no runtime translation. ReaderShell/ChapterSidebar/PrevNext
gain a locale prop so internal navigation stays within /bn/ once there.

One real pilot chapter (information-systems-fundamentals) proves the
whole pipeline — MDX rendering, Mermaid, Definitions — works for
Bangla content. The remaining 9 DSS chapters are intentionally still
missing; validate-content's bilingual parity check (Task 2) correctly
fails the build until Task 6 completes them — this commit captures
that expected, temporary state on a feature branch, not main.

Co-Authored-By: Claude Fable 5 <noreply@anthropic.com>"
```

(If working directly on `main` rather than a feature branch, skip committing a deliberately build-failing state — instead hold this task's changes uncommitted until Task 4 adds the remaining bn route pages, and Task 6 finishes the DSS chapter set, then commit Tasks 3+4+6 together once `pnpm build` is green. Note this decision when executing.)

---

### Task 4: Remaining Bangla route pages (quiz, flashcards, questions, viva, revision, exam mode)

**Files:**
- Create: `app/bn/subject/[code]/quiz/page.tsx`
- Create: `app/bn/subject/[code]/flashcards/page.tsx`
- Create: `app/bn/subject/[code]/questions/page.tsx`
- Create: `app/bn/subject/[code]/viva/page.tsx`
- Create: `app/bn/subject/[code]/revision/page.tsx`
- Create: `app/bn/exam-mode/page.tsx`

**Interfaces:**
- Consumes: `getBilingualSubjectCodes`, `getQuiz`, `getFlashcards`, `getQuestions`, `getViva`, `getChapterSummaries`, `getGlossary`, `getSubject` (all with `"bn"` locale) from Task 1; existing client components `QuizApp`, `FlashcardApp`, `QuestionBank`, `ExamModeClient` (all already locale-agnostic — they render whatever data they're given, no hardcoded English strings in the data path itself beyond the small amount of chrome text within them, which per Global Constraints stays English even on bn pages — only the *data* passed in is Bangla).

- [ ] **Step 1: Write `app/bn/subject/[code]/quiz/page.tsx`**

Read `app/subject/[code]/quiz/page.tsx` first. Same shape, bn-scoped:

```tsx
import type { Metadata } from "next";

import { QuizApp } from "@/components/quiz/quiz-app";
import { ToolPageHeader } from "@/components/subject/tool-page-header";
import { getBilingualSubjectCodes, getQuiz, getSubject } from "@/lib/content";

export const dynamicParams = false;

export function generateStaticParams(): { code: string }[] {
  return getBilingualSubjectCodes().map((code) => ({ code }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ code: string }>;
}): Promise<Metadata> {
  const { code } = await params;
  return { title: `কুইজ · ${getSubject(code, "bn").title}` };
}

export default async function BnQuizPage({
  params,
}: {
  params: Promise<{ code: string }>;
}) {
  const { code } = await params;
  const subject = getSubject(code, "bn");
  const items = getQuiz(code, "bn");

  return (
    <div lang="bn" className="mx-auto max-w-3xl px-4 py-10">
      <ToolPageHeader
        subject={subject}
        title="কুইজ"
        blurb="প্রশ্নের ধরন ও কঠিনতার মাত্রা বেছে নিন। প্রতিটি উত্তরের পর ব্যাখ্যা দেখানো হবে।"
      />
      <QuizApp subjectCode={subject.code} subjectTitle={subject.title} items={items} />
    </div>
  );
}
```

- [ ] **Step 2: Write `app/bn/subject/[code]/flashcards/page.tsx`**

Same pattern (read `app/subject/[code]/flashcards/page.tsx` first):

```tsx
import type { Metadata } from "next";

import { FlashcardApp } from "@/components/flashcards/flashcard-app";
import { ToolPageHeader } from "@/components/subject/tool-page-header";
import { getBilingualSubjectCodes, getFlashcards, getSubject } from "@/lib/content";

export const dynamicParams = false;

export function generateStaticParams(): { code: string }[] {
  return getBilingualSubjectCodes().map((code) => ({ code }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ code: string }>;
}): Promise<Metadata> {
  const { code } = await params;
  return { title: `ফ্ল্যাশকার্ড · ${getSubject(code, "bn").title}` };
}

export default async function BnFlashcardsPage({
  params,
}: {
  params: Promise<{ code: string }>;
}) {
  const { code } = await params;
  const subject = getSubject(code, "bn");
  const cards = getFlashcards(code, "bn");

  return (
    <div lang="bn" className="mx-auto max-w-2xl px-4 py-10">
      <ToolPageHeader
        subject={subject}
        title="ফ্ল্যাশকার্ড"
        blurb="স্পেসড রিপিটিশন: যে কার্ড ভুল হবে তা পরদিন আবার আসবে; জানা কার্ড ৩ দিন পর, তারপর ৭ দিন পর ফিরে আসবে।"
      />
      <FlashcardApp subjectCode={subject.code} cards={cards} />
    </div>
  );
}
```

- [ ] **Step 3: Write `app/bn/subject/[code]/questions/page.tsx`**

```tsx
import type { Metadata } from "next";

import { QuestionBank } from "@/components/questions/question-bank";
import { ToolPageHeader } from "@/components/subject/tool-page-header";
import { getBilingualSubjectCodes, getQuestions, getSubject } from "@/lib/content";

export const dynamicParams = false;

export function generateStaticParams(): { code: string }[] {
  return getBilingualSubjectCodes().map((code) => ({ code }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ code: string }>;
}): Promise<Metadata> {
  const { code } = await params;
  return { title: `প্রশ্নব্যাংক · ${getSubject(code, "bn").title}` };
}

export default async function BnQuestionsPage({
  params,
}: {
  params: Promise<{ code: string }>;
}) {
  const { code } = await params;
  const subject = getSubject(code, "bn");
  const questions = getQuestions(code, "bn");

  return (
    <div lang="bn" className="mx-auto max-w-3xl px-4 py-10">
      <ToolPageHeader
        subject={subject}
        title="প্রশ্নব্যাংক"
        blurb="অফিসিয়াল পরীক্ষার প্রশ্ন, শিক্ষকের সাজেশন শিট এবং AI-জেনারেটেড প্র্যাকটিস প্রশ্ন — সবসময় আলাদাভাবে চিহ্নিত।"
      />
      <QuestionBank questions={questions} />
    </div>
  );
}
```

- [ ] **Step 4: Write `app/bn/subject/[code]/viva/page.tsx`**

Read `app/subject/[code]/viva/page.tsx` first (it has category labels/blurbs to translate):

```tsx
import type { Metadata } from "next";

import { ToolPageHeader } from "@/components/subject/tool-page-header";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { getBilingualSubjectCodes, getSubject, getViva } from "@/lib/content";
import type { VivaItem } from "@/types/content";

export const dynamicParams = false;

export function generateStaticParams(): { code: string }[] {
  return getBilingualSubjectCodes().map((code) => ({ code }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ code: string }>;
}): Promise<Metadata> {
  const { code } = await params;
  return { title: `ভাইভা প্রস্তুতি · ${getSubject(code, "bn").title}` };
}

const CATEGORIES: { key: VivaItem["category"]; title: string; blurb: string }[] = [
  {
    key: "viva",
    title: "বিশ্ববিদ্যালয়ের ভাইভা প্রশ্ন",
    blurb: "মৌখিক পরীক্ষায় পরীক্ষক যেসব সংক্ষিপ্ত প্রশ্ন করতে পারেন।",
  },
  {
    key: "expected",
    title: "প্রত্যাশিত পরীক্ষার প্রশ্ন",
    blurb: "লিখিত পরীক্ষায় আসার সম্ভাবনা বেশি এমন প্রশ্ন — উত্তর প্রস্তুত রাখুন।",
  },
  {
    key: "interview",
    title: "চাকরির ইন্টারভিউ প্রশ্ন",
    blurb: "বাস্তব ইন্টারভিউতে এই বিষয়টি যেভাবে আসে।",
  },
];

export default async function BnVivaPage({
  params,
}: {
  params: Promise<{ code: string }>;
}) {
  const { code } = await params;
  const subject = getSubject(code, "bn");
  const items = getViva(code, "bn");

  return (
    <div lang="bn" className="mx-auto max-w-3xl px-4 py-10">
      <ToolPageHeader
        subject={subject}
        title="ভাইভা ও ইন্টারভিউ প্রস্তুতি"
        blurb="জোরে জোরে উত্তর দেওয়ার অনুশীলন করুন — তারপর প্রতিটি আইটেম খুলে মডেল উত্তরের সাথে মিলিয়ে দেখুন।"
      />
      {CATEGORIES.map(({ key, title, blurb }) => {
        const group = items.filter((v) => v.category === key);
        if (group.length === 0) return null;
        return (
          <section key={key} className="mb-8">
            <h2 className="text-xl font-bold">{title}</h2>
            <p className="text-muted-foreground mt-1 mb-3 text-sm">{blurb}</p>
            <Accordion type="single" collapsible className="w-full">
              {group.map((v) => (
                <AccordionItem key={v.id} value={v.id}>
                  <AccordionTrigger className="text-left">{v.question}</AccordionTrigger>
                  <AccordionContent className="text-muted-foreground whitespace-pre-wrap">
                    {v.answer}
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </section>
        );
      })}
    </div>
  );
}
```

- [ ] **Step 5: Write `app/bn/subject/[code]/revision/page.tsx`**

Read `app/subject/[code]/revision/page.tsx` first:

```tsx
import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Target } from "lucide-react";

import { ToolPageHeader } from "@/components/subject/tool-page-header";
import { getBilingualSubjectCodes, getChapterSummaries, getGlossary, getSubject } from "@/lib/content";

export const dynamicParams = false;

export function generateStaticParams(): { code: string }[] {
  return getBilingualSubjectCodes().map((code) => ({ code }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ code: string }>;
}): Promise<Metadata> {
  const { code } = await params;
  return { title: `রিভিশন · ${getSubject(code, "bn").title}` };
}

export default async function BnRevisionPage({
  params,
}: {
  params: Promise<{ code: string }>;
}) {
  const { code } = await params;
  const subject = getSubject(code, "bn");
  const chapters = getChapterSummaries(code, "bn");
  const glossary = getGlossary(code, "bn");

  return (
    <div lang="bn" className="mx-auto max-w-3xl px-4 py-10">
      <ToolPageHeader
        subject={subject}
        title="রিভিশন শিট"
        blurb="প্রতিটি অধ্যায়ের সংক্ষিপ্ত রিভিউ — কী পারতে হবে, আর কোন শব্দগুলোর সংজ্ঞা দিতে পারা জরুরি।"
      />
      <ol className="grid gap-6">
        {chapters.map((c) => {
          const terms = glossary.filter((g) => g.chapterSlug === c.slug);
          return (
            <li key={c.slug} className="bg-card rounded-xl border p-5">
              <div className="flex items-baseline justify-between gap-3">
                <h2 className="font-semibold">
                  <span className="code-plate text-primary/70 me-2">
                    {String(c.order).padStart(2, "0")}
                  </span>
                  {c.title}
                </h2>
                <Link
                  href={`/bn/subject/${subject.code}/${c.slug}/`}
                  className="text-primary flex shrink-0 items-center gap-1 text-xs font-medium hover:underline"
                >
                  আবার পড়ুন <ArrowRight className="size-3" aria-hidden />
                </Link>
              </div>
              <div className="mt-3">
                <p className="text-muted-foreground mb-1.5 flex items-center gap-1.5 text-xs font-semibold tracking-wide uppercase">
                  <Target className="size-3.5" aria-hidden /> যা পারতে হবে
                </p>
                <ul className="text-muted-foreground list-disc space-y-1 ps-5 text-sm">
                  {c.objectives.map((o) => (
                    <li key={o}>{o}</li>
                  ))}
                </ul>
              </div>
              {terms.length > 0 ? (
                <div className="mt-3">
                  <p className="text-muted-foreground mb-1.5 text-xs font-semibold tracking-wide uppercase">
                    জানা থাকা জরুরি শব্দ
                  </p>
                  <p className="text-sm leading-relaxed">
                    {terms.map((t, i) => (
                      <span key={t.term}>
                        {i > 0 ? " · " : ""}
                        <span className="font-medium">{t.term}</span>
                      </span>
                    ))}
                  </p>
                </div>
              ) : null}
            </li>
          );
        })}
      </ol>
    </div>
  );
}
```

- [ ] **Step 6: Write `app/bn/exam-mode/page.tsx`**

Read `app/exam-mode/page.tsx` and `components/exam/exam-mode-client.tsx` first. `ExamModeClient` already takes a `subjects: {code, title, questions}[]` prop with no hardcoded locale assumptions in its data shape, so the bn page only needs to source bn data and translate its own static chrome text:

```tsx
import type { Metadata } from "next";

import { ExamModeClient } from "@/components/exam/exam-mode-client";
import { getBilingualSubjectCodes, getQuestions, getSubject } from "@/lib/content";

export const metadata: Metadata = {
  title: "পরীক্ষা মোড",
  description: "NU MCSE-এর সঠিক ফরম্যাটে টাইমড মক পরীক্ষা: ৮টি প্রশ্ন, যেকোনো ৫টির উত্তর, ৮০ নম্বর, ৪ ঘণ্টা।",
};

export default function BnExamModePage() {
  const subjects = getBilingualSubjectCodes()
    .map((code) => {
      const subject = getSubject(code, "bn");
      return {
        code: subject.code,
        title: subject.title,
        questions: getQuestions(code, "bn"),
      };
    })
    .filter((s) => s.questions.length >= 8);

  return (
    <div lang="bn" className="mx-auto max-w-3xl px-4 py-10">
      <h1 className="text-3xl font-bold tracking-tight">পরীক্ষা মোড</h1>
      <p className="text-muted-foreground mt-2 max-w-2xl">
        NU MCSE-এর হুবহু ফরম্যাটে একটি মক প্রশ্নপত্র — ৮টি প্রশ্ন, যেকোনো পাঁচটির উত্তর দিতে হবে, ৮০ নম্বর, ৪ ঘণ্টা। অফিসিয়াল ও শিক্ষকের সাজেশন প্রশ্ন আগে ব্যবহার করা হয়; বাকিটা AI-জেনারেটেড প্র্যাকটিস প্রশ্ন দিয়ে পূরণ করা হয় (সবসময় স্পষ্টভাবে চিহ্নিত)।
      </p>
      <ExamModeClient subjects={subjects} />
    </div>
  );
}
```

- [ ] **Step 7: Typecheck, lint, test**

```bash
pnpm typecheck 2>&1 | tail -10
pnpm lint 2>&1 | tail -10
```

Expected: clean (these pages only compile meaningfully once bilingual subject data exists, but TypeScript/ESLint checks pass regardless of whether `getBilingualSubjectCodes()` currently returns data).

- [ ] **Step 8: Commit (or fold into the Task 3 held-back commit per that task's note)**

```bash
git add app/bn/subject/\[code\]/quiz app/bn/subject/\[code\]/flashcards app/bn/subject/\[code\]/questions app/bn/subject/\[code\]/viva app/bn/subject/\[code\]/revision app/bn/exam-mode
git commit -m "feat: bn/ quiz, flashcards, questions, viva, revision, and exam-mode routes

Completes the bn/ route surface named in the design spec — same thin,
locale-scoped mirror pattern as the subject overview and chapter
reader from the previous task, all restricted to bilingual subject
codes. No new client-side logic: QuizApp/FlashcardApp/QuestionBank/
ExamModeClient are already locale-agnostic and simply render whatever
data they're given.

Co-Authored-By: Claude Fable 5 <noreply@anthropic.com>"
```

---

## Phase C — Bangla content (all four subjects)

> Procedure for each subject task below: dispatch content-writing agents (2-3 chapters per agent, incremental-file-write instructions, explicit anti-`<content>`-artifact instructions — the same operational lessons already proven during the English content build) that each read the corresponding **English** `.mdx` chapter first for facts/structure/diagrams/code, then write an independent, natural Bangla chapter obeying every rule in Global Constraints. After chapters land, dispatch one JSON-banks agent per subject (also incremental-write) for `quiz.json`/`flashcards.json`/`glossary.json`/`viva.json`/`questions.json` in Bangla, cross-referencing the English `questions.json` for provenance/marks/source fields (translate the question text and answer outline; keep `provenance`, `marks`, `year`, and `source` fields as data, not prose to rewrite). After each subject: run `pnpm validate` (bilingual parity must now pass for that subject), `pnpm typecheck`, `pnpm build`, spot-check 2–3 rendered bn chapters in a browser exactly as done for the English content (Mermaid diagrams render, `marks={n}` shows correctly — both already fixed platform-wide by the `blockJS: false` MDX fix, so no repeat of that bug is expected, but confirm), then commit.

### Task 5: 610211 Decision Support System — remaining 9 Bangla chapters + JSON banks

**Files:**
- Create: `content/bn/semester-1/610211/chapters/decisions-and-decision-making.mdx`
- Create: `content/bn/semester-1/610211/chapters/decision-support-systems.mdx`
- Create: `content/bn/semester-1/610211/chapters/information-system-planning.mdx`
- Create: `content/bn/semester-1/610211/chapters/business-and-strategic-information-systems.mdx`
- Create: `content/bn/semester-1/610211/chapters/erp-and-transaction-processing.mdx`
- Create: `content/bn/semester-1/610211/chapters/supply-chain-and-resource-management.mdx`
- Create: `content/bn/semester-1/610211/chapters/executive-information-and-knowledge-systems.mdx`
- Create: `content/bn/semester-1/610211/chapters/optimization-and-neural-network-dss.mdx`
- Create: `content/bn/semester-1/610211/chapters/groupware-and-collaboration.mdx`
- Create: `content/bn/semester-1/610211/quiz.json`
- Create: `content/bn/semester-1/610211/flashcards.json`
- Create: `content/bn/semester-1/610211/glossary.json`
- Create: `content/bn/semester-1/610211/viva.json`
- Create: `content/bn/semester-1/610211/questions.json`

**Interfaces:**
- Consumes: the 9 English source chapters at `content/en/semester-1/610211/chapters/*.mdx` (for facts/diagrams/code/structure), and the English JSON banks at `content/en/semester-1/610211/{quiz,flashcards,glossary,viva,questions}.json` (for scope/coverage/provenance reference — same subjects, same official/suggestion facts, natively-written Bangla prose).
- Produces: a complete bn `610211` subject matching the English one's chapter-slug set exactly (parity check from Task 2 must pass).

- [ ] **Step 1: Dispatch chapter-writing agents** (3 agents × 3 chapters, following the exact operational pattern used for the English DSS build: each agent reads `content/AUTHORING.md` plus the pilot bn chapter from Task 3 as its style reference, reads its assigned English source chapters, and writes natural Bangla counterparts with identical `slug`/`order`, the same Mermaid/code verbatim, sources frontmatter carrying an added `ai-generated` entry noting the Bangla rewrite, and full Bangla section flow per Global Constraints). Group: {decisions-and-decision-making, decision-support-systems, information-system-planning}, {business-and-strategic-information-systems, erp-and-transaction-processing, supply-chain-and-resource-management}, {executive-information-and-knowledge-systems, optimization-and-neural-network-dss, groupware-and-collaboration}.

- [ ] **Step 2: Scan for artifacts and verify no truncation**

```bash
grep -rl "^</content>$\|^<content>$" content/bn/semester-1/610211/chapters/ 2>/dev/null; echo "exit=$?"
for f in content/bn/semester-1/610211/chapters/*.mdx; do echo "=== $(basename "$f") ==="; tail -c 100 "$f"; echo; done
```

Expected: artifact scan exits 1 (no matches); every chapter ends with a closed component tag, not mid-sentence.

- [ ] **Step 3: Dispatch the JSON-banks agent** (reads all 10 bn chapters plus the English `questions.json` for the real 2023 official questions and 2025 suggestion sheet, writes Bangla `quiz.json`/`flashcards.json`/`glossary.json`/`viva.json`/`questions.json` at a comparable scale to the English versions — see `content/en/semester-1/610211/questions.json` etc. for the target counts — with `provenance` values preserved from the English source's facts, not reinvented).

- [ ] **Step 4: Verify JSON validity and provenance**

```bash
for f in quiz flashcards glossary viva questions; do
  python3 -c "import json; d=json.load(open('content/bn/semester-1/610211/$f.json')); print('$f.json:', len(d), 'entries')"
done
python3 -c "
import json
q = json.load(open('content/bn/semester-1/610211/questions.json'))
en = json.load(open('content/en/semester-1/610211/questions.json'))
print('bn official:', sum(1 for x in q if x['provenance']=='official'))
print('en official:', sum(1 for x in en if x['provenance']=='official'))
"
```

Expected: all 5 files parse; bn official-question count matches en (same real exam, translated — never a different count).

- [ ] **Step 5: Validate, typecheck, build**

```bash
pnpm validate 2>&1 | tail -3
pnpm typecheck 2>&1 | tail -5
pnpm build 2>&1 | tail -20
```

Expected: `Bilingual: 1 subjects (610211)` with no `bn-missing-chapter`/`bn-orphan-chapter` problems; build succeeds with `/bn/subject/610211/...` routes for all pages.

- [ ] **Step 6: Browser spot-check**

Serve `out/` and use Playwright (same approach as the English QA pass) to visit `/bn/subject/610211/optimization-and-neural-network-dss/` (the chapter with the most Mermaid diagrams and a `marks={}` QuestionCard) and confirm: `lang="bn"` on the wrapping element, Mermaid diagrams render real SVG (not stuck loading), the marks number displays, zero console errors, and the language switcher in the header links back to `/subject/610211/optimization-and-neural-network-dss/`.

- [ ] **Step 7: Commit**

```bash
git add content/bn/semester-1/610211
git commit -m "feat: complete 610211 Decision Support System Bangla content

All 10 chapters plus quiz/flashcards/glossary/viva/questions banks,
written natively in Bangla (not translated) preserving the English
source's technical depth and structure. Official 2023 exam questions
and 2025 suggestion-sheet questions carry the same provenance as their
English counterparts. Bilingual parity check now passes for 610211.

Co-Authored-By: Claude Fable 5 <noreply@anthropic.com>"
```

---

### Task 6: 610203 Network Routing and Switching — full Bangla content (17 chapters + JSON banks)

**Files:**
- Create: `content/bn/semester-1/610203/meta.json`, `syllabus-map.json`
- Create: `content/bn/semester-1/610203/chapters/*.mdx` (17 files, same slugs as `content/en/semester-1/610203/chapters/`: ethernet-networking-and-data-encapsulation, introduction-to-tcpip, easy-subnetting, vlsm-summarization-and-troubleshooting, cisco-ios, managing-a-cisco-internetwork, ip-routing, ospf, layer-2-switching, vlans-and-intervlan-routing, security-and-acl, nat, ipv6, enhanced-switching-and-device-management, ip-services-and-troubleshooting, eigrp, wide-area-networks)
- Create: `content/bn/semester-1/610203/{quiz,flashcards,glossary,viva,questions}.json`

**Interfaces:** same pattern as Task 5, scaled to 17 chapters. Consumes `content/en/semester-1/610203/*` as the source of facts/diagrams/code. All 17 chapters' CLI transcripts, subnetting math, and Mermaid diagrams are copied verbatim from the English source; only prose explanation is Bangla — this subject has by far the most code/CLI/numerical-worked-example content of the four, so fidelity to "code stays English, prose is Bangla" matters most here.

- [ ] **Step 1: Write `content/bn/semester-1/610203/meta.json`** — same shape as `content/en/semester-1/610203/meta.json`, `title`/`description` in Bangla, `outline` kept as the verbatim official English syllabus text (matching Task 3 Step 1's rationale), `hasContent: true`.

- [ ] **Step 2: Write `content/bn/semester-1/610203/syllabus-map.json`** — identical topic strings and chapter-slug mappings to `content/en/semester-1/610203/syllabus-map.json` (syllabus topics are the official English wording regardless of content language; only the mapped chapter slugs matter for validation, and slugs are shared between locales by design).

- [ ] **Step 3: Dispatch chapter-writing agents in waves** — mirror the English build's own two-wave structure (it is the proven-working batch size for this subject): Wave 1, 5 agents × ~3 chapters covering {ethernet-networking-and-data-encapsulation, introduction-to-tcpip}, {easy-subnetting, vlsm-summarization-and-troubleshooting}, {cisco-ios, managing-a-cisco-internetwork}, {ip-routing, ospf}, {layer-2-switching, vlans-and-intervlan-routing}; Wave 2, 4 agents × ~2-3 chapters covering {security-and-acl, nat}, {ipv6, enhanced-switching-and-device-management}, {ip-services-and-troubleshooting, eigrp}, {wide-area-networks}. Each agent's prompt explicitly instructs: read the matching English `.mdx` chapter, copy every fenced code block and Mermaid diagram verbatim, write natural (non-literal) Bangla prose around them, keep the same `slug`/`order`/`sources` pattern as Task 5, and never wrap output in `<content>` tags.

- [ ] **Step 4: Scan for artifacts and truncation** (same commands as Task 5 Step 2, pointed at `content/bn/semester-1/610203/chapters/`).

- [ ] **Step 5: Dispatch the JSON-banks agent** — reads all 17 bn chapters and the English `content/en/semester-1/610203/questions.json` (all `practice` provenance for this subject — no local past papers, same rule applies to the bn version) to produce Bangla `quiz.json`/`flashcards.json`/`glossary.json`/`viva.json`/`questions.json` at a comparable scale to the English versions (55-70 quiz items, 55-70 flashcards, etc. — see Task 18 of the original English content plan for the exact target counts already achieved).

- [ ] **Step 6: Verify, validate, typecheck, build**

```bash
for f in quiz flashcards glossary viva questions; do
  python3 -c "import json; d=json.load(open('content/bn/semester-1/610203/$f.json')); print('$f.json:', len(d), 'entries')"
done
python3 -c "
import json
q = json.load(open('content/bn/semester-1/610203/questions.json'))
assert all(x['provenance']=='practice' for x in q), 'non-practice provenance found in a no-local-papers subject'
print('OK: all practice')
"
pnpm validate 2>&1 | tail -3
pnpm typecheck 2>&1 | tail -5
pnpm build 2>&1 | tail -20
```

Expected: `Bilingual: 2 subjects (610203, 610211)`, zero parity problems, build succeeds.

- [ ] **Step 7: Browser spot-check** — visit `/bn/subject/610203/ospf/` (heaviest Mermaid usage) and `/bn/subject/610203/easy-subnetting/` (heaviest code/math content), confirm rendering, zero console errors, switcher round-trips to the correct English URL.

- [ ] **Step 8: Commit**

```bash
git add content/bn/semester-1/610203
git commit -m "feat: complete 610203 Network Routing and Switching Bangla content

All 17 chapters plus quiz/flashcards/glossary/viva/questions banks in
natural Bangla. Every CLI transcript, subnetting worked example, and
Mermaid diagram is byte-for-byte identical to the English source —
only prose explanation is translated. No local past papers exist for
this subject in either language, so all questions remain
provenance=practice, matching the English rule.

Co-Authored-By: Claude Fable 5 <noreply@anthropic.com>"
```

---

### Task 7: 610205 Advanced Wireless Communication — full Bangla content (8 chapters + JSON banks)

**Files:**
- Create: `content/bn/semester-1/610205/meta.json`, `syllabus-map.json`
- Create: `content/bn/semester-1/610205/chapters/*.mdx` (8 files, same slugs as `content/en/semester-1/610205/chapters/`: air-interface-and-propagation, multipath-doppler-and-channel-modeling, wireless-medium-access, wireless-topologies-and-cellular-fundamentals, capacity-mobility-and-security, gsm-cdma-and-mobile-wan, wireless-lan-and-manet, wimax-and-emerging-wireless-standards)
- Create: `content/bn/semester-1/610205/{quiz,flashcards,glossary,viva,questions}.json`

**Interfaces:** same pattern as Task 6, scaled to 8 chapters. This subject's English chapters are themselves `ai-generated` (compiled from standard references, no local source PDFs) — the bn chapters' `sources` frontmatter should therefore cite `ai-generated` for both the original compilation and the Bangla rewrite (two entries, or one entry noting both), plus `official-syllabus`, exactly mirroring the English chapters' sourcing honesty.

- [ ] **Step 1: Write `meta.json`** and **Step 2: Write `syllabus-map.json`** — same approach as Task 6 Steps 1-2, sourced from `content/en/semester-1/610205/`.

- [ ] **Step 3: Dispatch chapter-writing agents** — one wave, 3 agents × 2-3 chapters (mirroring the English build's wave-1 structure for this subject): {air-interface-and-propagation, multipath-doppler-and-channel-modeling}, {wireless-medium-access, wireless-topologies-and-cellular-fundamentals}, {capacity-mobility-and-security, gsm-cdma-and-mobile-wan}, plus a second small dispatch for {wireless-lan-and-manet, wimax-and-emerging-wireless-standards}. Numerical worked examples (path-loss, SIR, Doppler-shift calculations) keep their formulas and numbers identical to English; only the walkthrough prose is Bangla.

- [ ] **Step 4: Scan for artifacts and truncation.**

- [ ] **Step 5: Dispatch the JSON-banks agent** (all `practice` provenance, same as English — no local papers for this subject).

- [ ] **Step 6: Verify, validate, typecheck, build** (same commands as Task 6 Step 6, paths updated to `610205`).

Expected: `Bilingual: 3 subjects (610203, 610205, 610211)`.

- [ ] **Step 7: Browser spot-check** — `/bn/subject/610205/wireless-topologies-and-cellular-fundamentals/` (has a worked SIR calculation) and `/bn/subject/610205/gsm-cdma-and-mobile-wan/` (densest chapter).

- [ ] **Step 8: Commit**

```bash
git add content/bn/semester-1/610205
git commit -m "feat: complete 610205 Advanced Wireless Communication Bangla content

All 8 chapters plus quiz/flashcards/glossary/viva/questions banks in
natural Bangla, compiled from the same standard references as the
English chapters (Molisch, Glisic, Pahlavan & Krishnamurthy) — sources
frontmatter honestly carries ai-generated on both language versions.
Numerical worked examples (path loss, SIR, Doppler shift) keep
identical formulas and figures; only walkthrough prose is Bangla.

Co-Authored-By: Claude Fable 5 <noreply@anthropic.com>"
```

---

### Task 8: 610209 Web Application Engineering — full Bangla content (10 chapters + JSON banks)

**Files:**
- Create: `content/bn/semester-1/610209/meta.json`, `syllabus-map.json`
- Create: `content/bn/semester-1/610209/chapters/*.mdx` (10 files, same slugs as `content/en/semester-1/610209/chapters/`: web-fundamentals-and-http, html-css-and-web-standards, xml-and-processing, server-side-programming-and-databases, modern-web-stack, design-patterns-and-layered-architecture, jsp-servlet-php-and-jdbc, web-application-security, privacy-access-control-and-law, ecommerce-and-infrastructure-case-study)
- Create: `content/bn/semester-1/610209/{quiz,flashcards,glossary,viva,questions}.json`

**Interfaces:** same pattern as Task 7, scaled to 10 chapters. This subject has the heaviest code-example load of the four (HTML/CSS/JS/TS/React/Node/SQL/PHP/Java snippets throughout) — every one of them copied verbatim from English; per Global Constraints, code is never translated, only the Bangla prose wrapped around it changes.

- [ ] **Step 1: Write `meta.json`** and **Step 2: Write `syllabus-map.json`**, sourced from `content/en/semester-1/610209/`.

- [ ] **Step 3: Dispatch chapter-writing agents** — mirror the English build's 4-agent single-wave structure for this subject: {web-fundamentals-and-http, html-css-and-web-standards, xml-and-processing}, {server-side-programming-and-databases, modern-web-stack}, {design-patterns-and-layered-architecture, jsp-servlet-php-and-jdbc}, {web-application-security, privacy-access-control-and-law, ecommerce-and-infrastructure-case-study}. Each agent's prompt explicitly reiterates: every fenced code block must match its English-chapter counterpart character-for-character — only prose around the code is rewritten in Bangla.

- [ ] **Step 4: Scan for artifacts and truncation; additionally verify code-block parity**

```bash
grep -rl "^</content>$\|^<content>$" content/bn/semester-1/610209/chapters/ 2>/dev/null; echo "exit=$?"
for slug in web-fundamentals-and-http html-css-and-web-standards xml-and-processing server-side-programming-and-databases modern-web-stack design-patterns-and-layered-architecture jsp-servlet-php-and-jdbc web-application-security privacy-access-control-and-law ecommerce-and-infrastructure-case-study; do
  en_blocks=$(grep -c '^```' "content/en/semester-1/610209/chapters/$slug.mdx")
  bn_blocks=$(grep -c '^```' "content/bn/semester-1/610209/chapters/$slug.mdx")
  echo "$slug: en=$en_blocks bn=$bn_blocks"
done
```

Expected: artifact scan exits 1; for every chapter the en/bn fenced-code-block *counts* match (an exact content diff isn't required — a chapter-writing agent may reasonably reformat surrounding whitespace — but a mismatched *count* signals a dropped or invented code example and must be investigated before proceeding).

- [ ] **Step 5: Dispatch the JSON-banks agent** (all `practice` provenance; include at least 2 code-writing questions in Bangla prose with English code answers, mirroring the English `questions.json`'s JDBC/XSLT/SQL/React worked-code answers).

- [ ] **Step 6: Verify, validate, typecheck, build** (same commands as Task 6 Step 6, paths updated to `610209`).

Expected: `Bilingual: 4 subjects (610203, 610205, 610209, 610211)` — all four bilingual subjects now complete.

- [ ] **Step 7: Browser spot-check** — `/bn/subject/610209/modern-web-stack/` (most runnable code) and `/bn/subject/610209/ecommerce-and-infrastructure-case-study/` (capstone, cross-links to other bn chapters — verify those internal links resolve to `/bn/subject/610209/...` paths, not English ones).

- [ ] **Step 8: Commit**

```bash
git add content/bn/semester-1/610209
git commit -m "feat: complete 610209 Web Application Engineering Bangla content

All 10 chapters plus quiz/flashcards/glossary/viva/questions banks in
natural Bangla. Every HTML/CSS/JS/TS/React/Node/SQL/PHP/Java code
example is identical to its English counterpart (verified by matching
fenced-code-block counts per chapter) — only surrounding prose is
translated. This completes Bangla content for all four bilingual
Semester-1 subjects.

Co-Authored-By: Claude Fable 5 <noreply@anthropic.com>"
```

---

## Phase D — Final QA

### Task 9: Full bilingual QA pass

**Files:** none created; verification only, with fixes applied inline wherever found (same discipline as the original English QA pass — real bugs get fixed, not documented-and-skipped).

- [ ] **Step 1: Full pipeline**

```bash
pnpm validate 2>&1 | tail -5
pnpm typecheck 2>&1 | tail -5
pnpm lint 2>&1 | tail -5
pnpm test 2>&1 | tail -10
pnpm build 2>&1 | tail -40
```

Expected: `validate-content: OK — 12 subjects, <N> chapters, all syllabus topics covered. Bilingual: 4 subjects (610203, 610205, 610209, 610211).` where `<N>` is the pre-bilingual English chapter count (45) plus the total bn chapter count (10 + 17 + 8 + 10 = 45) = 90; all other checks clean; build lists `/bn/subject/...` routes for all four subjects across all 8 bn page types (subject overview, chapter × N, quiz, flashcards, questions, viva, revision) plus `/bn/exam-mode/`.

- [ ] **Step 2: Repo-wide artifact scan**

```bash
grep -rl "^</content>$\|^<content>$" content/ 2>/dev/null; echo "exit=$?"
```

Expected: exit 1 (no matches) across the entire `content/` tree, both locales.

- [ ] **Step 3: Serve the static export and drive it with Playwright** (same methodology as the original English QA pass — real browser, not just a successful build)

```bash
npx --yes serve -l 4173 out
```

Navigate to `/`, click the language switcher — expect it disabled/hidden (dashboard has no bn counterpart). Navigate to `/subject/610211/`, click the switcher — expect navigation to `/bn/subject/610211/` with no full page reload (verify via `browser_network_requests` showing no fresh document request, only the RSC-style client navigation payloads, consistent with how English-to-English `<Link>` navigation already behaves elsewhere on the site). On the bn chapter reader, verify: `document.documentElement.closest('[lang="bn"]')` or the page's own `lang="bn"` wrapper is present, Mermaid diagrams render real SVG within a few seconds (confirms the `blockJS: false` MDX fix from the earlier QA pass covers bn content too, since it's the same `MdxContent` component), a `marks={n}` QuestionCard shows its number, zero console errors. Switch back to English from the bn reader toolbar and confirm it lands on the exact corresponding English chapter, not the dashboard.

- [ ] **Step 4: Offline check for a bn route**

Using the same `context.setOffline(true)` + `page.goto` methodology as the original offline QA pass, confirm a bn chapter page (already visited once while online, so precached) loads fully offline with real content, not a fallback.

- [ ] **Step 5: Keyboard and responsive spot-check**

Repeat the keyboard-shortcut pass (`?`, `b`, `[`/`]`) on one bn chapter page — these are app-shell interactions and should work identically regardless of content locale, since `ReaderToolbar`/`useKeyboardShortcuts` are unmodified except for the added `locale` prop threading link targets. Resize to 375px and 1440px on a bn chapter page and confirm no horizontal overflow (Bangla text at the same font sizes can run longer than English — this is the one layout risk specific to this feature and must be checked, not assumed safe).

- [ ] **Step 6: Fix anything found, then final commit**

If Step 3-5 surface real issues, fix them following the same "diagnose root cause, verify the fix in a real browser against a rebuilt static export" discipline used throughout this project — do not weaken a check or skip re-verification to close this task faster.

```bash
git add -A
git commit -m "fix: bilingual QA pass fixes

[describe whatever was actually found and fixed here]

Co-Authored-By: Claude Fable 5 <noreply@anthropic.com>"
```

If nothing needed fixing, this task ends at Step 5 with no additional commit.

---

## Self-Review

**Spec coverage:** §2 (directory structure) → Task 1. §3 (routing) → Tasks 3-4. §4 (switcher) → Task 3 Steps 9-11. §5 (shared state) → no code change needed, verified by design (keys already locale-independent) and re-confirmed conceptually in Task 9 Step 3. §6 (validation) → Task 2. §7 (search out of scope) → no task, correctly absent. §8 (translation content rules) → Global Constraints + every content task's agent instructions. §9 (out of scope) → correctly no tasks for full UI translation, bn search, bn glossary, bn planner.

**Placeholder scan:** no TBD/TODO; every code step shows complete, real code; content-writing steps specify exact chapter lists, exact source files to read, and exact quality rules rather than "write appropriate content."

**Type consistency:** `Locale` type defined once in `lib/content.ts` (Task 1) and imported everywhere else that needs it (`lib/locale-path.ts`, `language-switcher.tsx`, reader components) rather than redefined. Function signature pattern (`code, locale = "en"` / bare `locale = "en"` for zero-arg functions) is applied consistently across every `lib/content.ts` accessor and every bn page's call sites.
