import type { Metadata } from "next";
import { BadgeCheck, Bot, Star } from "lucide-react";

export const metadata: Metadata = {
  title: "About & sources",
  description:
    "What MCSE Study Hub is, where its content comes from, and how question provenance is labeled.",
};

export default function AboutPage() {
  return (
    <div className="reader-prose mx-auto max-w-3xl px-4 py-10">
      <h1 className="text-3xl font-bold tracking-tight">About MCSE Study Hub</h1>

      <p className="mt-4">
        MCSE Study Hub is an independent, free study companion for the{" "}
        <strong>
          National University (Bangladesh) one-year Master of Computer Science
          and Engineering
        </strong>{" "}
        program (syllabus effective from session 2021–2022). It turns the
        official syllabus, teacher lecture notes, reference books and real exam
        papers into structured chapters with quizzes, flashcards, revision
        sheets and a mock exam mode — all working offline.
      </p>

      <h2>It is not an official university source</h2>
      <p>
        This site is built by students, for students. It is not affiliated
        with, or endorsed by, the National University. Always treat your
        teacher’s materials and the official syllabus as authoritative.
      </p>

      <h2>Where the content comes from</h2>
      <ul>
        <li>
          <strong>Official NU MCSE Syllabus 2021–22</strong> — the source of
          truth for course outlines and topic coverage. Every chapter is mapped
          against it, and the build fails if a syllabus topic is left
          uncovered.
        </li>
        <li>
          <strong>Teacher lecture notes</strong> — the DSS (610211) chapters
          follow the class lecture sequence and merge the teacher’s notes with
          the recommended textbooks.
        </li>
        <li>
          <strong>Reference books</strong> — chapter content for Network
          Routing &amp; Switching (610203) is written against the Todd Lammle
          CCNA Routing and Switching Study Guide named in the syllabus. Book
          content is cited, never reproduced wholesale, and the books
          themselves are not distributed here.
        </li>
        <li>
          <strong>Official exam papers</strong> — the 2023 NU MCSE First
          Semester DSS paper (MCSE-610211) is transcribed from the original.
        </li>
        <li>
          <strong>Suggestion sheets</strong> — the teacher’s 2025 DSS final
          exam suggestion list (54 questions with marks).
        </li>
        <li>
          <strong>AI-generated material</strong> — where no local materials
          exist (Advanced Wireless Communication 610205 and Web Application
          Engineering 610209), chapters are AI-generated educational material
          based on the official syllabus outline and reputable academic
          references, and are labeled as such on every page.
        </li>
      </ul>

      <h2>Question provenance</h2>
      <p>Every question on this site carries one of three labels:</p>
      <ul>
        <li className="flex items-start gap-2">
          <BadgeCheck className="text-official mt-1 size-4 shrink-0" aria-hidden />
          <span>
            <strong>Official exam</strong> — transcribed from a verified NU
            question paper, with year and question number. These are never
            invented.
          </span>
        </li>
        <li className="flex items-start gap-2">
          <Star className="text-suggestion mt-1 size-4 shrink-0" aria-hidden />
          <span>
            <strong>Teacher suggestion</strong> — from a teacher-provided
            suggestion or model-question sheet.
          </span>
        </li>
        <li className="flex items-start gap-2">
          <Bot className="text-practice mt-1 size-4 shrink-0" aria-hidden />
          <span>
            <strong>AI practice</strong> — generated for practice from the
            syllabus and chapter content. Useful for drilling, but not a claim
            about what will appear in your exam.
          </span>
        </li>
      </ul>

      <h2>Your data</h2>
      <p>
        There are no accounts and no server. Bookmarks, reading progress, quiz
        history, flashcard schedules, streaks and planner entries live only in
        your browser’s local storage on your device.
      </p>

      <h2>Colophon</h2>
      <p>
        Built with Next.js (static export), TypeScript, Tailwind CSS,
        shadcn/ui and MDX. Diagrams are rendered with Mermaid and hand-built
        SVG — no screenshots. The site is a Progressive Web App: install it
        and the whole syllabus works offline.
      </p>
    </div>
  );
}
