/**
 * Content gatekeeper. Fails the build when:
 *  - any meta/chapter/JSON file fails its zod schema
 *  - a syllabus topic maps to no existing chapter (coverage guarantee)
 *  - a subject with hasContent has chapters not referenced by the syllabus map
 *    duplicate chapter slugs or orders exist
 *  - an internal markdown link points at a route that will not exist
 *  - quiz/flashcard/glossary chapterSlug references are broken
 *  - (bilingual) a subject's English and Bangla chapter slug sets differ
 */
import {
  getBilingualSubjectCodes,
  getChapters,
  getFlashcards,
  getGlossary,
  getQuestions,
  getQuiz,
  getSubjects,
  getSyllabusMap,
  getViva,
  type Locale,
} from "../lib/content";

interface Problem {
  subject: string;
  kind: string;
  detail: string;
}

const problems: Problem[] = [];

function check(subject: string, kind: string, ok: boolean, detail: string) {
  if (!ok) problems.push({ subject, kind, detail });
}

function main(): void {
  // getSubjects/getChapters/etc. throw on schema errors; catch per subject so
  // we report everything at once.
  const subjects = getSubjects();
  const bilingualCodes = getBilingualSubjectCodes();
  const knownRoutes = new Set<string>([
    "/",
    "/search/",
    "/glossary/",
    "/bookmarks/",
    "/exam-mode/",
    "/planner/",
    "/about/",
    "/semester/1/",
    "/semester/2/",
  ]);
  for (const s of subjects) {
    knownRoutes.add(`/subject/${s.code}/`);
    for (const sub of ["quiz", "flashcards", "questions", "viva", "revision"]) {
      knownRoutes.add(`/subject/${s.code}/${sub}/`);
    }
  }
  for (const code of bilingualCodes) {
    knownRoutes.add(`/bn/subject/${code}/`);
    knownRoutes.add("/bn/exam-mode/");
    for (const sub of ["quiz", "flashcards", "questions", "viva", "revision"]) {
      knownRoutes.add(`/bn/subject/${code}/${sub}/`);
    }
  }

  for (const s of subjects) {
    try {
      const chapters = getChapters(s.code);
      for (const c of chapters) knownRoutes.add(`/subject/${s.code}/${c.slug}/`);
    } catch (e) {
      problems.push({ subject: s.code, kind: "schema", detail: String(e) });
    }
  }
  for (const code of bilingualCodes) {
    try {
      const chapters = getChapters(code, "bn");
      for (const c of chapters) knownRoutes.add(`/bn/subject/${code}/${c.slug}/`);
    } catch {
      // Reported in detail by the bilingual-parity pass below.
    }
  }

  function validateSubjectContent(
    code: string,
    label: string,
    locale: Locale,
    routePrefix: string,
  ): void {
    let chapters;
    try {
      chapters = getChapters(code, locale);
      // Trigger schema parsing of every JSON bank.
      getQuestions(code, locale);
      getQuiz(code, locale);
      getFlashcards(code, locale);
      getGlossary(code, locale);
      getViva(code, locale);
    } catch (e) {
      problems.push({ subject: label, kind: "schema", detail: String(e) });
      return;
    }

    const slugs = new Set(chapters.map((c) => c.slug));
    check(
      label,
      "duplicate-slug",
      slugs.size === chapters.length,
      "duplicate chapter slugs",
    );
    const orders = new Set(chapters.map((c) => c.order));
    check(
      label,
      "duplicate-order",
      orders.size === chapters.length,
      "duplicate chapter order values",
    );

    check(label, "no-chapters", chapters.length > 0, "hasContent but no chapters");

    const map = getSyllabusMap(code, locale);
    check(label, "no-syllabus-map", map.length > 0, "hasContent but no syllabus-map.json");
    const mapped = new Set<string>();
    for (const topic of map) {
      for (const slug of topic.chapters) {
        mapped.add(slug);
        check(
          label,
          "unmapped-topic-target",
          slugs.has(slug),
          `syllabus topic "${topic.topic}" maps to missing chapter "${slug}"`,
        );
      }
    }
    for (const slug of slugs) {
      check(
        label,
        "orphan-chapter",
        mapped.has(slug),
        `chapter "${slug}" is not referenced by any syllabus topic`,
      );
    }

    for (const bank of [
      { name: "quiz", refs: getQuiz(code, locale).map((q) => q.chapterSlug) },
      { name: "flashcards", refs: getFlashcards(code, locale).map((f) => f.chapterSlug) },
      { name: "glossary", refs: getGlossary(code, locale).map((g) => g.chapterSlug) },
    ]) {
      for (const ref of bank.refs) {
        if (ref !== undefined) {
          check(
            label,
            "broken-chapter-ref",
            slugs.has(ref),
            `${bank.name} references missing chapter "${ref}"`,
          );
        }
      }
    }

    // Internal links inside chapter bodies.
    for (const c of chapters) {
      for (const m of c.body.matchAll(/\]\((\/[^)#\s]*)(?:#[^)\s]*)?\)/g)) {
        let target = m[1];
        if (!target.endsWith("/")) target += "/";
        // A bn chapter linking to a bare /subject/... path (not /bn/subject/...)
        // would silently drop the reader out of Bangla mode — treat that as a
        // broken link too, not just a genuinely-missing route.
        if (routePrefix === "/bn" && target.startsWith("/subject/")) {
          check(
            label,
            "bn-chapter-links-to-english-route",
            false,
            `bn chapter "${c.slug}" links to "${m[1]}" instead of its /bn/ counterpart`,
          );
          continue;
        }
        check(
          label,
          "broken-link",
          knownRoutes.has(target),
          `chapter "${c.slug}" links to unknown route ${m[1]}`,
        );
      }
    }
  }

  for (const s of subjects) {
    if (!s.hasContent) continue;
    validateSubjectContent(s.code, s.code, "en", "");
  }

  for (const code of bilingualCodes) {
    validateSubjectContent(code, `${code} (bn)`, "bn", "/bn");

    // Bilingual parity: English and Bangla chapter slug sets must match exactly.
    let enChapters, bnChapters;
    try {
      enChapters = getChapters(code, "en");
      bnChapters = getChapters(code, "bn");
    } catch {
      continue; // already reported above
    }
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
  }

  if (problems.length > 0) {
    console.error(`\nvalidate-content: ${problems.length} problem(s)\n`);
    for (const p of problems) {
      console.error(`  [${p.subject}] ${p.kind}: ${p.detail}`);
    }
    console.error();
    process.exit(1);
  }
  const chapterCount = subjects.reduce(
    (n, s) => n + getChapters(s.code).length,
    0,
  );
  const bnChapterCount = bilingualCodes.reduce(
    (n, code) => n + getChapters(code, "bn").length,
    0,
  );
  console.log(
    `validate-content: OK — ${subjects.length} subjects, ${chapterCount} chapters, all syllabus topics covered. ` +
      `Bilingual: ${bilingualCodes.length} subjects (${bilingualCodes.join(", ") || "none yet"}), ${bnChapterCount} Bangla chapters.`,
  );
}

main();
