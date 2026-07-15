import { describe, expect, it } from "vitest";

import {
  extractHeadings,
  getBilingualSubjectCodes,
  getChapter,
  getChapters,
  getSubject,
  getSubjects,
  headingId,
  readingMinutes,
} from "@/lib/content";

describe("headingId", () => {
  it("slugifies like github-slugger", () => {
    expect(headingId("What is an Information System?")).toBe(
      "what-is-an-information-system",
    );
    expect(headingId("VLSMs, Summarization & Troubleshooting")).toBe(
      "vlsms-summarization--troubleshooting",
    );
  });
});

describe("extractHeadings", () => {
  it("extracts h2/h3 and skips code fences and h1/h4", () => {
    const body = [
      "# Title",
      "## Section One",
      "```md",
      "## not a heading",
      "```",
      "### Sub **bold**",
      "#### too deep",
    ].join("\n");
    expect(extractHeadings(body)).toEqual([
      { depth: 2, text: "Section One", id: "section-one" },
      { depth: 3, text: "Sub bold", id: "sub-bold" },
    ]);
  });
});

describe("readingMinutes", () => {
  it("rounds to at least one minute", () => {
    expect(readingMinutes("only a few words here")).toBe(1);
    expect(readingMinutes(Array(600).fill("word").join(" "))).toBe(3);
  });
});

describe("content loader (against real content tree)", () => {
  it("loads subjects sorted by code with valid meta", () => {
    const subjects = getSubjects();
    expect(subjects.length).toBeGreaterThan(0);
    const codes = subjects.map((s) => s.code);
    expect([...codes].sort()).toEqual(codes);
    expect(getSubject("610211").title).toBe("Decision Support System");
  });

  it("loads chapters ordered and enriched", () => {
    const chapters = getChapters("610211");
    expect(chapters.length).toBeGreaterThan(0);
    expect(chapters.map((c) => c.order)).toEqual(
      [...chapters.map((c) => c.order)].sort((a, b) => a - b),
    );
    const first = getChapter("610211", chapters[0].slug);
    expect(first.readingMinutes).toBeGreaterThanOrEqual(1);
    expect(first.headings.length).toBeGreaterThan(0);
    expect(first.subjectCode).toBe("610211");
  });

  it("throws on unknown subject or chapter", () => {
    expect(() => getSubject("999999")).toThrow(/Unknown subject/);
    expect(() => getChapter("610211", "nope")).toThrow(/Unknown chapter/);
  });
});

describe("locale defaults", () => {
  it("defaults to English when locale is omitted", () => {
    const enDefault = getSubjects();
    const enExplicit = getSubjects("en");
    expect(enDefault).toEqual(enExplicit);
  });

  it("getBilingualSubjectCodes returns an array (empty until bn content exists)", () => {
    expect(Array.isArray(getBilingualSubjectCodes())).toBe(true);
  });
});
