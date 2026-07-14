import { z } from "zod";

export const sourceTypeSchema = z.enum([
  "official-syllabus",
  "teacher-notes",
  "reference-book",
  "official-exam",
  "suggestion-sheet",
  "ai-generated",
]);

export const provenanceSchema = z.enum(["official", "suggestion", "practice"]);

export const difficultySchema = z.enum(["easy", "medium", "hard"]);

export const quizTypeSchema = z.enum([
  "mcq",
  "truefalse",
  "fillblank",
  "short",
  "broad",
  "code",
  "scenario",
]);

export const sourceRefSchema = z.object({
  type: sourceTypeSchema,
  citation: z.string().min(1),
});

export const subjectMetaSchema = z.object({
  code: z.string().regex(/^\d{6}$/),
  slug: z.string().regex(/^[a-z0-9-]+$/),
  title: z.string().min(1),
  semester: z.union([z.literal(1), z.literal(2)]),
  credits: z.number().int().positive(),
  marks: z.number().int().positive(),
  classHours: z.number().int().positive(),
  description: z.string().min(1),
  outline: z.string().min(1),
  books: z.array(z.string().min(1)),
  hasContent: z.boolean(),
  icon: z.string().min(1),
});

export const chapterFrontmatterSchema = z.object({
  title: z.string().min(1),
  slug: z.string().regex(/^[a-z0-9-]+$/),
  order: z.number().int().positive(),
  description: z.string().min(1),
  objectives: z.array(z.string().min(1)).min(1),
  prerequisites: z.array(z.string()),
  tags: z.array(z.string()),
  sources: z.array(sourceRefSchema).min(1),
});

export const questionSchema = z.object({
  id: z.string().min(1),
  text: z.string().min(1),
  provenance: provenanceSchema,
  marks: z.number().positive().optional(),
  source: z.string().optional(),
  year: z.number().int().optional(),
  topic: z.string().optional(),
  answerOutline: z.string().optional(),
});

export const quizItemSchema = z
  .object({
    id: z.string().min(1),
    type: quizTypeSchema,
    difficulty: difficultySchema,
    prompt: z.string().min(1),
    options: z.array(z.string().min(1)).min(2).optional(),
    answerIndex: z.number().int().nonnegative().optional(),
    answerBool: z.boolean().optional(),
    answerText: z.string().min(1),
    explanation: z.string().min(1),
    chapterSlug: z.string().optional(),
  })
  .superRefine((item, ctx) => {
    if (item.type === "mcq") {
      if (!item.options || item.answerIndex === undefined) {
        ctx.addIssue({
          code: "custom",
          message: "mcq items require options and answerIndex",
        });
      } else if (item.answerIndex >= item.options.length) {
        ctx.addIssue({
          code: "custom",
          message: "answerIndex out of range",
        });
      }
    }
    if (item.type === "truefalse" && item.answerBool === undefined) {
      ctx.addIssue({
        code: "custom",
        message: "truefalse items require answerBool",
      });
    }
  });

export const flashcardSchema = z.object({
  id: z.string().min(1),
  front: z.string().min(1),
  back: z.string().min(1),
  chapterSlug: z.string().optional(),
});

export const glossaryEntrySchema = z.object({
  term: z.string().min(1),
  definition: z.string().min(1),
  chapterSlug: z.string().optional(),
});

export const vivaItemSchema = z.object({
  id: z.string().min(1),
  question: z.string().min(1),
  answer: z.string().min(1),
  category: z.enum(["viva", "interview", "expected"]),
});

export const syllabusTopicSchema = z.object({
  topic: z.string().min(1),
  chapters: z.array(z.string().min(1)).min(1),
});

export const questionsFileSchema = z.array(questionSchema);
export const quizFileSchema = z.array(quizItemSchema);
export const flashcardsFileSchema = z.array(flashcardSchema);
export const glossaryFileSchema = z.array(glossaryEntrySchema);
export const vivaFileSchema = z.array(vivaItemSchema);
export const syllabusMapFileSchema = z.array(syllabusTopicSchema);
