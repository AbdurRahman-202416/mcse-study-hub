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

const CONTENT_DIR = path.join(process.cwd(), "content");
const WORDS_PER_MINUTE = 200;

function semesterDirs(): string[] {
  return fs
    .readdirSync(CONTENT_DIR)
    .filter((d) => d.startsWith("semester-"))
    .map((d) => path.join(CONTENT_DIR, d));
}

function subjectDirs(): string[] {
  return semesterDirs().flatMap((sem) =>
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

export function getSubjects(): SubjectMeta[] {
  return subjectDirs()
    .map((dir) =>
      readJson(path.join(dir, "meta.json"), (d) => subjectMetaSchema.parse(d)),
    )
    .sort((a, b) => a.code.localeCompare(b.code));
}

export function getSubject(code: string): SubjectMeta {
  const subject = getSubjects().find((s) => s.code === code);
  if (!subject) throw new Error(`Unknown subject code: ${code}`);
  return subject;
}

function subjectDir(code: string): string {
  const dir = subjectDirs().find((d) => path.basename(d).startsWith(code));
  if (!dir) throw new Error(`No content directory for subject ${code}`);
  return dir;
}

/** Slugify heading text the same way rehype-slug (github-slugger) does. */
export function headingId(text: string): string {
  // Match github-slugger: strip symbols, then map EACH space to a hyphen
  // (double spaces left by a removed symbol become double hyphens).
  return text
    .toLowerCase()
    .trim()
    .replace(/[^\p{L}\p{N}\s-]/gu, "")
    .replace(/\s/g, "-");
}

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

export function getChapters(code: string): Chapter[] {
  const dir = path.join(subjectDir(code), "chapters");
  if (!fs.existsSync(dir)) return [];
  return fs
    .readdirSync(dir)
    .filter((f) => f.endsWith(".mdx"))
    .map((f) => loadChapter(code, path.join(dir, f)))
    .sort((a, b) => a.order - b.order);
}

export function getChapterSummaries(code: string): ChapterSummary[] {
  return getChapters(code).map((c) => {
    const { body, headings, ...rest } = c;
    void body;
    void headings;
    return rest;
  });
}

export function getChapter(code: string, slug: string): Chapter {
  const chapter = getChapters(code).find((c) => c.slug === slug);
  if (!chapter) throw new Error(`Unknown chapter ${slug} in subject ${code}`);
  return chapter;
}

function loadOptionalArray<T>(code: string, file: string, parse: (d: unknown) => T[]): T[] {
  const p = path.join(subjectDir(code), file);
  if (!fs.existsSync(p)) return [];
  return readJson(p, parse);
}

export function getQuestions(code: string): Question[] {
  return loadOptionalArray(code, "questions.json", (d) =>
    questionsFileSchema.parse(d),
  );
}

export function getQuiz(code: string): QuizItem[] {
  return loadOptionalArray(code, "quiz.json", (d) => quizFileSchema.parse(d));
}

export function getFlashcards(code: string): Flashcard[] {
  return loadOptionalArray(code, "flashcards.json", (d) =>
    flashcardsFileSchema.parse(d),
  );
}

export function getGlossary(code: string): GlossaryEntry[] {
  return loadOptionalArray(code, "glossary.json", (d) =>
    glossaryFileSchema.parse(d),
  );
}

export function getViva(code: string): VivaItem[] {
  return loadOptionalArray(code, "viva.json", (d) => vivaFileSchema.parse(d));
}

export function getSyllabusMap(code: string): SyllabusTopic[] {
  return loadOptionalArray(code, "syllabus-map.json", (d) =>
    syllabusMapFileSchema.parse(d),
  );
}

export function getAllGlossary(): (GlossaryEntry & { subjectCode: string })[] {
  return getSubjects()
    .filter((s) => s.hasContent)
    .flatMap((s) =>
      getGlossary(s.code).map((g) => ({ ...g, subjectCode: s.code })),
    )
    .sort((a, b) => a.term.localeCompare(b.term));
}
