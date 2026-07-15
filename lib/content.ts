// Server/build-time only: uses node:fs. Next.js will fail the build if this
// module is pulled into a client bundle, and the validate/search scripts
// import it directly under tsx.
import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";

import {
  chapterFrontmatterSchema,
  flashcardsFileSchema,
  glossaryFileSchema,
  questionsFileSchema,
  quizFileSchema,
  subjectMetaSchema,
  syllabusMapFileSchema,
  vivaFileSchema,
} from "@/lib/schemas";
import type {
  Chapter,
  ChapterHeading,
  ChapterSummary,
  Flashcard,
  GlossaryEntry,
  Question,
  QuizItem,
  SubjectMeta,
  SyllabusTopic,
  VivaItem,
} from "@/types/content";

export type Locale = "en" | "bn";

const CONTENT_ROOT = path.join(process.cwd(), "content");
const WORDS_PER_MINUTE = 200;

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

function readJson<T>(file: string, parse: (data: unknown) => T): T {
  const raw = JSON.parse(fs.readFileSync(file, "utf8")) as unknown;
  return parse(raw);
}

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

/** Bilingual subject codes, derived from what exists on disk under content/bn/semester-1. */
export function getBilingualSubjectCodes(): string[] {
  const bnSem1 = path.join(CONTENT_ROOT, "bn", "semester-1");
  if (!fs.existsSync(bnSem1)) return [];
  return fs
    .readdirSync(bnSem1)
    .filter((d) => fs.statSync(path.join(bnSem1, d)).isDirectory())
    .sort();
}

import { headingId } from "@/lib/slug";

export { headingId };

export function extractHeadings(body: string): ChapterHeading[] {
  const headings: ChapterHeading[] = [];
  let inCode = false;
  for (const line of body.split("\n")) {
    if (line.trimStart().startsWith("```")) {
      inCode = !inCode;
      continue;
    }
    if (inCode) continue;
    const match = /^(#{2,3})\s+(.+?)\s*$/.exec(line);
    if (match) {
      const text = match[2].replace(/[*_`]/g, "");
      headings.push({
        depth: match[1].length as 2 | 3,
        text,
        id: headingId(text),
      });
    }
  }
  return headings;
}

export function readingMinutes(body: string): number {
  const words = body.split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / WORDS_PER_MINUTE));
}

function loadChapter(subjectCode: string, file: string): Chapter {
  const raw = fs.readFileSync(file, "utf8");
  const { data, content } = matter(raw);
  const fm = chapterFrontmatterSchema.parse(data);
  return {
    ...fm,
    subjectCode,
    readingMinutes: readingMinutes(content),
    headings: extractHeadings(content),
    body: content,
  };
}

export function getChapters(code: string, locale: Locale = "en"): Chapter[] {
  const dir = path.join(subjectDir(code, locale), "chapters");
  if (!fs.existsSync(dir)) return [];
  return fs
    .readdirSync(dir)
    .filter((f) => f.endsWith(".mdx"))
    .map((f) => loadChapter(code, path.join(dir, f)))
    .sort((a, b) => a.order - b.order);
}

export function getChapterSummaries(
  code: string,
  locale: Locale = "en",
): ChapterSummary[] {
  return getChapters(code, locale).map((c) => {
    const { body, headings, ...rest } = c;
    void body;
    void headings;
    return rest;
  });
}

export function getChapter(
  code: string,
  slug: string,
  locale: Locale = "en",
): Chapter {
  const chapter = getChapters(code, locale).find((c) => c.slug === slug);
  if (!chapter) {
    throw new Error(`Unknown chapter ${slug} in subject ${code} (locale=${locale})`);
  }
  return chapter;
}

function loadOptionalArray<T>(
  code: string,
  file: string,
  parse: (d: unknown) => T[],
  locale: Locale = "en",
): T[] {
  const p = path.join(subjectDir(code, locale), file);
  if (!fs.existsSync(p)) return [];
  return readJson(p, parse);
}

export function getQuestions(code: string, locale: Locale = "en"): Question[] {
  return loadOptionalArray(
    code,
    "questions.json",
    (d) => questionsFileSchema.parse(d),
    locale,
  );
}

export function getQuiz(code: string, locale: Locale = "en"): QuizItem[] {
  return loadOptionalArray(code, "quiz.json", (d) => quizFileSchema.parse(d), locale);
}

export function getFlashcards(code: string, locale: Locale = "en"): Flashcard[] {
  return loadOptionalArray(
    code,
    "flashcards.json",
    (d) => flashcardsFileSchema.parse(d),
    locale,
  );
}

export function getGlossary(code: string, locale: Locale = "en"): GlossaryEntry[] {
  return loadOptionalArray(
    code,
    "glossary.json",
    (d) => glossaryFileSchema.parse(d),
    locale,
  );
}

export function getViva(code: string, locale: Locale = "en"): VivaItem[] {
  return loadOptionalArray(code, "viva.json", (d) => vivaFileSchema.parse(d), locale);
}

export function getSyllabusMap(
  code: string,
  locale: Locale = "en",
): SyllabusTopic[] {
  return loadOptionalArray(
    code,
    "syllabus-map.json",
    (d) => syllabusMapFileSchema.parse(d),
    locale,
  );
}

export function getAllGlossary(
  locale: Locale = "en",
): (GlossaryEntry & { subjectCode: string })[] {
  return getSubjects(locale)
    .filter((s) => s.hasContent)
    .flatMap((s) =>
      getGlossary(s.code, locale).map((g) => ({ ...g, subjectCode: s.code })),
    )
    .sort((a, b) => a.term.localeCompare(b.term));
}
