import { cn } from "@/lib/utils";

const WEEKS = 16;

interface StreakCalendarProps {
  activeDays: string[];
  today: string;
}

/** GitHub-style activity grid for the last 16 weeks. */
export function StreakCalendar({ activeDays, today }: StreakCalendarProps) {
  const active = new Set(activeDays);
  const [y, m, d] = today.split("-").map(Number);
  const end = new Date(y, m - 1, d);
  // Pad to the end of the current week (Saturday) so columns align.
  const daysToShow = WEEKS * 7 - (6 - end.getDay());

  const cells: { day: string; isActive: boolean; inFuture: boolean }[] = [];
  for (let i = daysToShow - 1; i >= -(6 - end.getDay()); i--) {
    const date = new Date(y, m - 1, d - i);
    const day = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
    cells.push({ day, isActive: active.has(day), inFuture: day > today });
  }

  return (
    <div
      className="grid grid-flow-col grid-rows-7 gap-1 overflow-x-auto pb-1"
      role="img"
      aria-label={`Activity calendar: ${activeDays.length} active days in the last ${WEEKS} weeks`}
    >
      {cells.map(({ day, isActive, inFuture }) => (
        <span
          key={day}
          title={`${day}${isActive ? " — studied" : ""}`}
          className={cn(
            "size-3 rounded-[3px]",
            inFuture
              ? "bg-transparent"
              : isActive
                ? "bg-primary"
                : "bg-muted",
            day === today && "ring-ring ring-2",
          )}
        />
      ))}
    </div>
  );
}
