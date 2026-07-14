# Chapter authoring conventions (MCSE Study Hub)

Every chapter is an `.mdx` file in `content/semester-N/<code>-<subject-slug>/chapters/`.
File name = chapter slug + `.mdx`.

## Frontmatter (zod-validated — build fails on violations)

```yaml
---
title: Plain-language chapter title
slug: kebab-case-slug            # must match the file name
order: 3                          # unique integer per subject, 1-based
description: One sentence a student reads to decide whether this chapter is what they need.
objectives:                       # 3-6, each starts with a verb (Define, Explain, Calculate…)
  - Explain the difference between …
prerequisites: []                 # human-readable strings, or []
tags: [lowercase, keywords]
sources:                          # ≥1; closed type enum
  - type: teacher-notes           # official-syllabus | teacher-notes | reference-book | official-exam | suggestion-sheet | ai-generated
    citation: DSS class lecture notes (Lec-3), MCSE 610211
---
```

## Required section flow (h2 headings, in this order)

1. intro paragraph(s) right after frontmatter — no heading, 2-4 sentences, why this matters for the exam and real life
2. `## In simple terms` — the whole chapter's idea in plain English (+ optional `<Bn>` Bengali clarification for the hardest idea)
3. Core content sections — as many `##`/`###` as the material needs. Merge ALL sources into one narrative; never repeat the same topic twice.
4. `## Real-life example` (or `## Case study`) — concrete, ideally Bangladeshi context where natural
5. `## Key points` — `<KeyPoints>` with a markdown list
6. `## Common mistakes` — `<CommonMistakes>` with a list of exam-losing errors
7. `## Quick revision` — `<RevisionBox>` with the night-before summary
8. `## Exam focus` — `<ExamTip>` naming which past/suggestion questions this chapter answers (cite years/sources honestly)

## Components available (import nothing — they're global)

- `<Callout variant="info|tip|warning|note" title="…">…</Callout>`
- `<ExamTip>…</ExamTip>`
- `<KeyPoints>` / `<CommonMistakes>` — wrap a markdown `-` list
- `<Definition term="Exact Term">definition prose</Definition>` — use for EVERY glossary-worthy term; the glossary deep-links to these
- `<Figure caption="Figure caption">…inline SVG or content…</Figure>`
- `<Mermaid caption="…" chart={`...`} />` — pass the diagram as a template-literal prop. Prefer Mermaid for flows/hierarchies; hand-SVG inside `<Figure>` for stacks/frames
- `<Steps>` — wrap a run of `### Step title` + paragraphs for genuine sequences
- `<Bn>বাংলা ব্যাখ্যা</Bn>` — short inline Bengali clarification after a hard sentence
- `<QuestionCard provenance="official|suggestion|practice" marks={8} source="NU 2023, Q1(a)">question text + brief answer sketch</QuestionCard>`
- `<ExamPaper …>` — only for rendering a full official paper verbatim
- Code fences with a language get shiki highlighting + copy button; add `filename="…"` via meta string if useful: ```js filename="min-cost.js"

## Style rules

- Simple English first; define every acronym on first use.
- Tables for comparisons (markdown tables are styled automatically).
- Every diagram needs a caption AND a following prose explanation.
- Never fabricate official questions, years, or marks. Official = transcribed real paper only.
- Reference-book material: explain in your own words and cite the book+chapter in `sources`; do not copy paragraphs.
- Chapters sourced without local materials must include `ai-generated` in `sources` (the reader shows the disclaimer automatically).
- Internal links: absolute paths with trailing slash, e.g. `[subnetting](/subject/610203/easy-subnetting/)` — the validator checks them.
- Length target: 1,500–3,000 words of body text per chapter (10-20 min reading time), denser for exam-heavy topics.

## Companion JSON banks (per subject, in the subject root)

- `syllabus-map.json`: `[{ "topic": "verbatim syllabus clause", "chapters": ["slug", …] }, …]` — every clause of the official outline must appear
- `questions.json`: `[{ id, text, provenance, marks?, source?, year?, topic?, answerOutline? }]`
- `quiz.json`: `[{ id, type: mcq|truefalse|fillblank|short|broad|code|scenario, difficulty: easy|medium|hard, prompt, options?, answerIndex?, answerBool?, answerText, explanation, chapterSlug? }]` — mcq needs options+answerIndex; truefalse needs answerBool
- `flashcards.json`: `[{ id, front, back, chapterSlug? }]`
- `glossary.json`: `[{ term, definition, chapterSlug? }]` — term must match a `<Definition>` in that chapter
- `viva.json`: `[{ id, question, answer, category: viva|interview|expected }]`

IDs: `<subjectcode>-q-001` style, unique within the file.
