"use client";

import { Flame } from "lucide-react";

import { useActivityLog } from "@/hooks/use-reading-progress";
import { useMounted } from "@/hooks/use-mounted";
import { bestStreak, currentStreak, toDayString } from "@/lib/storage";

export function StreakWidget() {
  const [log] = useActivityLog();
  const mounted = useMounted();
  const today = toDayString(new Date());
  const current = mounted ? currentStreak(log, today) : 0;
  const best = mounted ? bestStreak(log) : 0;

  return (
    <div className="bg-card flex items-center gap-3 rounded-xl border p-4">
      <div className="bg-suggestion/15 text-suggestion rounded-lg p-2.5">
        <Flame className="size-5" aria-hidden />
      </div>
      <div>
        <p className="text-2xl leading-none font-bold tabular-nums">
          {current}
          <span className="text-muted-foreground ms-1 text-sm font-normal">
            day{current === 1 ? "" : "s"}
          </span>
        </p>
        <p className="text-muted-foreground mt-1 text-xs">
          Study streak · best {best}
        </p>
      </div>
    </div>
  );
}
