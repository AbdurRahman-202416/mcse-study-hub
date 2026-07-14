"use client";

import Link from "next/link";
import { CalendarClock } from "lucide-react";

import { useMounted } from "@/hooks/use-mounted";
import { daysUntil, usePlanner } from "@/hooks/use-planner";
import { toDayString } from "@/lib/storage";

export function ExamCountdownWidget({
  subjectTitles,
}: {
  subjectTitles: Record<string, string>;
}) {
  const [planner] = usePlanner();
  const mounted = useMounted();
  const today = toDayString(new Date());

  const upcoming = mounted
    ? Object.entries(planner.examDates)
        .map(([code, date]) => ({ code, date, days: daysUntil(date, today) }))
        .filter((e) => e.days >= 0)
        .sort((a, b) => a.days - b.days)[0]
    : undefined;

  return (
    <Link
      href="/planner/"
      className="bg-card hover:border-primary/50 flex items-center gap-3 rounded-xl border p-4 transition-colors"
    >
      <div className="bg-chart-3/15 text-chart-3 rounded-lg p-2.5">
        <CalendarClock className="size-5" aria-hidden />
      </div>
      {upcoming ? (
        <div>
          <p className="text-2xl leading-none font-bold tabular-nums">
            {upcoming.days}
            <span className="text-muted-foreground ms-1 text-sm font-normal">
              days
            </span>
          </p>
          <p className="text-muted-foreground mt-1 truncate text-xs">
            Until {subjectTitles[upcoming.code] ?? upcoming.code} exam
          </p>
        </div>
      ) : (
        <div>
          <p className="font-semibold">Exam countdown</p>
          <p className="text-muted-foreground mt-0.5 text-xs">
            Set your exam dates in the planner
          </p>
        </div>
      )}
    </Link>
  );
}
