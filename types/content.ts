/** Where a piece of study material originally came from. */
export type SourceType =
  | "official-syllabus"
  | "teacher-notes"
  | "reference-book"
  | "official-exam"
  | "suggestion-sheet"
  | "ai-generated";

/** Provenance of an exam question. `official` is reserved for verified NU papers. */
export type Provenance = "official" | "suggestion" | "practice";

export type Difficulty = "easy" | "medium" | "hard";

export type QuizType =
  | "mcq"
  | "truefalse"
  | "fillblank"
  | "short"
  | "broad"
  | "code"
  | "scenario";

export interface SourceRef {
  type: SourceType;
  citation: string;
}

export interface SubjectMeta {
  code: string;
  slug: string;
  title: string;
  semester: 1 | 2;
  credits: number;
  marks: number;
  classHours: number;
  description: string;
  /** Official course outline, verbatim from the syllabus. */
  outline: string;
  books: string[];
  hasContent: boolean;
  /** Lucide icon name used on subject cards. */
  icon: string;
}

export interface ChapterFrontmatter {
  title: string;
  slug: string;
  order: number;
  description: string;
  objectives: string[];
  prerequisites: string[];
  tags: string[];
  sources: SourceRef[];
}

export interface ChapterHeading {
  depth: 2 | 3;
  text: string;
  id: string;
}

export interface Chapter extends ChapterFrontmatter {
  subjectCode: string;
  readingMinutes: number;
  headings: ChapterHeading[];
  /** Raw MDX body (without frontmatter). */
  body: string;
}

/** Chapter without body/headings, for lists and navigation. */
export type ChapterSummary = Omit<Chapter, "body" | "headings">;

export interface Question {
  id: string;
  text: string;
  provenance: Provenance;
  marks?: number;
  /** e.g. "NU MCSE First Semester Examination 2023, Q1(a)" */
  source?: string;
  year?: number;
  topic?: string;
  answerOutline?: string;
}

export interface QuizItem {
  id: string;
  type: QuizType;
  difficulty: Difficulty;
  prompt: string;
  options?: string[];
  answerIndex?: number;
  answerBool?: boolean;
  answerText: string;
  explanation: string;
  chapterSlug?: string;
}

export interface Flashcard {
  id: string;
  front: string;
  back: string;
  chapterSlug?: string;
}

export interface GlossaryEntry {
  term: string;
  definition: string;
  chapterSlug?: string;
}

export interface VivaItem {
  id: string;
  question: string;
  answer: string;
  category: "viva" | "interview" | "expected";
}

export interface SyllabusTopic {
  topic: string;
  /** Chapter slugs that cover this syllabus topic. */
  chapters: string[];
}

export interface SearchDocument {
  id: string;
  type: "chapter" | "glossary" | "question" | "subject";
  title: string;
  subtitle: string;
  url: string;
  text: string;
}
