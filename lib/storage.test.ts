import { describe, expect, it } from "vitest";

import {
  bestStreak,
  currentStreak,
  recordActivity,
  toDayString,
} from "@/lib/storage";

describe("currentStreak", () => {
  it("counts consecutive days ending today", () => {
    expect(
      currentStreak(["2026-07-12", "2026-07-13", "2026-07-14"], "2026-07-14"),
    ).toBe(3);
  });

  it("gives grace when today has no activity yet", () => {
    expect(currentStreak(["2026-07-12", "2026-07-13"], "2026-07-14")).toBe(2);
  });

  it("breaks on a gap and handles month boundaries", () => {
    expect(currentStreak(["2026-07-10", "2026-07-14"], "2026-07-14")).toBe(1);
    expect(
      currentStreak(["2026-06-29", "2026-06-30", "2026-07-01"], "2026-07-01"),
    ).toBe(3);
  });

  it("is zero with no recent activity", () => {
    expect(currentStreak([], "2026-07-14")).toBe(0);
    expect(currentStreak(["2026-07-01"], "2026-07-14")).toBe(0);
  });
});

describe("bestStreak", () => {
  it("finds the longest run anywhere in the log", () => {
    expect(
      bestStreak([
        "2026-07-01",
        "2026-07-02",
        "2026-07-03",
        "2026-07-10",
        "2026-07-11",
      ]),
    ).toBe(3);
  });

  it("dedupes days", () => {
    expect(bestStreak(["2026-07-01", "2026-07-01", "2026-07-02"])).toBe(2);
  });

  it("handles empty logs", () => {
    expect(bestStreak([])).toBe(0);
  });
});

describe("recordActivity", () => {
  it("adds a new day sorted and is idempotent", () => {
    const log = recordActivity(["2026-07-12"], "2026-07-14");
    expect(log).toEqual(["2026-07-12", "2026-07-14"]);
    expect(recordActivity(log, "2026-07-14")).toBe(log);
  });
});

describe("toDayString", () => {
  it("formats local dates with zero padding", () => {
    expect(toDayString(new Date(2026, 0, 5))).toBe("2026-01-05");
  });
});
