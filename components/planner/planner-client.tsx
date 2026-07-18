"use client";

import * as React from "react";
import { CalendarDays, Flame, Plus, Trash2 } from "lucide-react";

import { StreakCalendar } from "@/components/planner/streak-calendar";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { useMounted } from "@/hooks/use-mounted";
import { daysUntil, usePlanner } from "@/hooks/use-planner";
import { useActivityLog } from "@/hooks/use-reading-progress";
import { bestStreak, currentStreak, toDayString } from "@/lib/storage";
import { cn } from "@/lib/utils";

interface PlannerClientProps {
  subjects: { code: string; title: string }[];
}

export function PlannerClient({ subjects }: PlannerClientProps) {
  const [planner, setPlanner] = usePlanner();
  const [log] = useActivityLog();
  const mounted = useMounted();
  const [taskTitle, setTaskTitle] = React.useState("");
  const [taskDate, setTaskDate] = React.useState("");

  if (!mounted) return null;

  const today = toDayString(new Date());
  const sortedTasks = [...planner.tasks].sort((a, b) =>
    a.date.localeCompare(b.date),
  );

  function addTask(e: React.FormEvent) {
    e.preventDefault();
    if (!taskTitle.trim() || !taskDate) return;
    setPlanner((p) => ({
      ...p,
      tasks: [
        ...p.tasks,
        {
          id: crypto.randomUUID(),
          title: taskTitle.trim(),
          date: taskDate,
          done: false,
        },
      ],
    }));
    setTaskTitle("");
  }

  return (
    <div className="mt-8 grid grid-cols-1 gap-6">
      {/* Exam dates */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <CalendarDays className="text-primary size-4.5" aria-hidden />
            Exam dates
          </CardTitle>
        </CardHeader>
        <CardContent className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {subjects.map((s) => {
            const date = planner.examDates[s.code] ?? "";
            const days = date ? daysUntil(date, today) : null;
            return (
              <div key={s.code} className="rounded-lg border p-3">
                <Label
                  htmlFor={`exam-${s.code}`}
                  className="flex items-baseline justify-between gap-2"
                >
                  <span className="truncate text-sm">{s.title}</span>
                  {days !== null && days >= 0 ? (
                    <span
                      className={cn(
                        "shrink-0 font-mono text-xs font-semibold",
                        days <= 7 ? "text-destructive" : "text-primary",
                      )}
                    >
                      {days === 0 ? "today!" : `${days}d left`}
                    </span>
                  ) : null}
                </Label>
                <Input
                  id={`exam-${s.code}`}
                  type="date"
                  value={date}
                  onChange={(e) =>
                    setPlanner((p) => {
                      const examDates = { ...p.examDates };
                      if (e.target.value) examDates[s.code] = e.target.value;
                      else delete examDates[s.code];
                      return { ...p, examDates };
                    })
                  }
                  className="mt-2"
                />
              </div>
            );
          })}
        </CardContent>
      </Card>

      {/* Study tasks */}
      <Card>
        <CardHeader>
          <CardTitle>Study tasks</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={addTask} className="mb-4 grid grid-cols-1 gap-2 sm:flex">
            <Input
              value={taskTitle}
              onChange={(e) => setTaskTitle(e.target.value)}
              placeholder="e.g. Revise subnetting + practice quiz"
              aria-label="Task description"
              className="flex-1"
            />
            <Input
              type="date"
              value={taskDate}
              onChange={(e) => setTaskDate(e.target.value)}
              aria-label="Task date"
              className="sm:w-44"
            />
            <Button type="submit" disabled={!taskTitle.trim() || !taskDate}>
              <Plus className="size-4" /> Add
            </Button>
          </form>
          {sortedTasks.length === 0 ? (
            <p className="text-muted-foreground py-6 text-center text-sm">
              No tasks yet. Plan tomorrow tonight — your future self says
              thanks.
            </p>
          ) : (
            <ul className="grid grid-cols-1 gap-2">
              {sortedTasks.map((t) => {
                const overdue = !t.done && t.date < today;
                return (
                  <li
                    key={t.id}
                    className={cn(
                      "flex items-center gap-3 rounded-lg border p-3",
                      t.done && "opacity-60",
                    )}
                  >
                    <Switch
                      checked={t.done}
                      onCheckedChange={(done) =>
                        setPlanner((p) => ({
                          ...p,
                          tasks: p.tasks.map((x) =>
                            x.id === t.id ? { ...x, done } : x,
                          ),
                        }))
                      }
                      aria-label={`Mark "${t.title}" ${t.done ? "not done" : "done"}`}
                    />
                    <span
                      className={cn(
                        "min-w-0 flex-1 text-sm",
                        t.done && "line-through",
                      )}
                    >
                      {t.title}
                    </span>
                    <span
                      className={cn(
                        "shrink-0 font-mono text-xs",
                        overdue ? "text-destructive" : "text-muted-foreground",
                      )}
                    >
                      {t.date}
                    </span>
                    <Button
                      variant="ghost"
                      size="icon-sm"
                      aria-label={`Delete task: ${t.title}`}
                      onClick={() =>
                        setPlanner((p) => ({
                          ...p,
                          tasks: p.tasks.filter((x) => x.id !== t.id),
                        }))
                      }
                    >
                      <Trash2 className="size-4" />
                    </Button>
                  </li>
                );
              })}
            </ul>
          )}
        </CardContent>
      </Card>

      {/* Streak */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Flame className="text-suggestion size-4.5" aria-hidden />
            Reading streak
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground mb-4 text-sm">
            Current streak{" "}
            <span className="text-foreground font-bold">
              {currentStreak(log, today)} days
            </span>{" "}
            · best <span className="text-foreground font-bold">{bestStreak(log)}</span>.
            Any chapter read, quiz taken or flashcard reviewed counts.
          </p>
          <StreakCalendar activeDays={log} today={today} />
        </CardContent>
      </Card>
    </div>
  );
}
