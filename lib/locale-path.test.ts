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
