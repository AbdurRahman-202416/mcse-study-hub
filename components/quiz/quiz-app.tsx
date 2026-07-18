"use client";

import * as React from "react";
import { CircleCheck, CircleX, RotateCcw, Trophy } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { useStoredState } from "@/hooks/use-stored-state";
import {
  quizHistorySchema,
  recordActivity,
  activityLogSchema,
  STORAGE_KEYS,
  toDayString,
  type QuizAttempt,
} from "@/lib/storage";
import { cn } from "@/lib/utils";
import type { Difficulty, QuizItem, QuizType } from "@/types/content";

const TYPE_LABELS: Record<QuizType, string> = {
  mcq: "Multiple choice",
  truefalse: "True / False",
  fillblank: "Fill in the blank",
  short: "Short question",
  broad: "Broad question",
  code: "Programming",
  scenario: "Scenario",
};

const SELF_MARKED: QuizType[] = ["short", "broad", "code", "scenario"];

interface QuizAppProps {
  subjectCode: string;
  subjectTitle: string;
  items: QuizItem[];
}

type Stage = "config" | "running" | "done";

interface AnswerState {
  answered: boolean;
  correct: boolean;
  selectedIndex?: number;
  selectedBool?: boolean;
  typed?: string;
  revealed?: boolean;
}

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export function QuizApp({ subjectCode, subjectTitle, items }: QuizAppProps) {
  const [stage, setStage] = React.useState<Stage>("config");
  const [enabledTypes, setEnabledTypes] = React.useState<Set<QuizType>>(
    () => new Set(Object.keys(TYPE_LABELS) as QuizType[]),
  );
  const [difficulty, setDifficulty] = React.useState<Difficulty | "any">("any");
  const [count, setCount] = React.useState(10);
  const [questions, setQuestions] = React.useState<QuizItem[]>([]);
  const [current, setCurrent] = React.useState(0);
  const [answers, setAnswers] = React.useState<AnswerState[]>([]);
  const [, setHistory] = useStoredState<QuizAttempt[]>(
    STORAGE_KEYS.quizHistory,
    quizHistorySchema,
    [],
  );
  const [, setActivity] = useStoredState<string[]>(
    STORAGE_KEYS.activityLog,
    activityLogSchema,
    [],
  );

  const available = items.filter(
    (q) =>
      enabledTypes.has(q.type) &&
      (difficulty === "any" || q.difficulty === difficulty),
  );

  function start() {
    const picked = shuffle(available).slice(0, count);
    setQuestions(picked);
    setAnswers(picked.map(() => ({ answered: false, correct: false })));
    setCurrent(0);
    setStage("running");
  }

  function answer(update: Partial<AnswerState> & { correct: boolean }) {
    setAnswers((prev) =>
      prev.map((a, i) =>
        i === current ? { ...a, ...update, answered: true } : a,
      ),
    );
  }

  function finish() {
    const correct = answers.filter((a) => a.correct).length;
    setHistory((prev) => [
      ...prev,
      {
        subjectCode,
        finishedAt: new Date().toISOString(),
        total: questions.length,
        correct,
        types: [...enabledTypes],
        difficulty,
      },
    ]);
    setActivity((log) => recordActivity(log, toDayString(new Date())));
    setStage("done");
  }

  /* ------------------------------- config ------------------------------- */
  if (stage === "config") {
    return (
      <Card>
        <CardContent className="grid grid-cols-1 gap-6 pt-2">
          <div>
            <h2 className="mb-3 font-semibold">Question types</h2>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              {(Object.keys(TYPE_LABELS) as QuizType[]).map((t) => {
                const n = items.filter((q) => q.type === t).length;
                return (
                  <label
                    key={t}
                    className={cn(
                      "flex items-center justify-between gap-2 rounded-lg border p-3 text-sm",
                      n === 0 && "opacity-50",
                    )}
                  >
                    <span>
                      {TYPE_LABELS[t]}
                      <span className="text-muted-foreground ms-1 text-xs">
                        ({n})
                      </span>
                    </span>
                    <Switch
                      checked={enabledTypes.has(t)}
                      disabled={n === 0}
                      onCheckedChange={(on) =>
                        setEnabledTypes((prev) => {
                          const next = new Set(prev);
                          if (on) next.add(t);
                          else next.delete(t);
                          return next;
                        })
                      }
                      aria-label={TYPE_LABELS[t]}
                    />
                  </label>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="grid grid-cols-1 gap-2">
              <Label htmlFor="quiz-difficulty">Difficulty</Label>
              <Select
                value={difficulty}
                onValueChange={(v) => setDifficulty(v as Difficulty | "any")}
              >
                <SelectTrigger id="quiz-difficulty">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="any">Mixed</SelectItem>
                  <SelectItem value="easy">Easy</SelectItem>
                  <SelectItem value="medium">Medium</SelectItem>
                  <SelectItem value="hard">Hard</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="grid grid-cols-1 gap-2">
              <Label htmlFor="quiz-count">Number of questions</Label>
              <Select
                value={String(count)}
                onValueChange={(v) => setCount(Number(v))}
              >
                <SelectTrigger id="quiz-count">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {[5, 10, 15, 20].map((n) => (
                    <SelectItem key={n} value={String(n)}>
                      {n}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="flex items-center justify-between">
            <p className="text-muted-foreground text-sm">
              {available.length} question{available.length === 1 ? "" : "s"}{" "}
              match your filters.
            </p>
            <Button onClick={start} disabled={available.length === 0}>
              Start quiz
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  /* -------------------------------- done -------------------------------- */
  if (stage === "done") {
    const correct = answers.filter((a) => a.correct).length;
    const pct = Math.round((correct / questions.length) * 100);
    return (
      <Card>
        <CardContent className="flex flex-col items-center gap-4 py-10 text-center">
          <Trophy
            className={cn(
              "size-10",
              pct >= 70 ? "text-suggestion" : "text-muted-foreground",
            )}
            aria-hidden
          />
          <p className="text-4xl font-bold tabular-nums">
            {correct}/{questions.length}
          </p>
          <p className="text-muted-foreground">
            {pct >= 80
              ? "Excellent — exam ready on these topics."
              : pct >= 50
                ? "Good progress. Review the explanations you missed."
                : "Keep going — re-read the chapters and try again."}
          </p>
          <div className="mt-2 flex gap-2">
            <Button onClick={() => setStage("config")} variant="outline">
              <RotateCcw className="size-4" /> New quiz
            </Button>
            <Button onClick={start}>Retry same settings</Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  /* ------------------------------- running ------------------------------ */
  const q = questions[current];
  const a = answers[current];
  const answeredCount = answers.filter((x) => x.answered).length;

  return (
    <div>
      <div className="mb-4 flex items-center gap-3">
        <Progress
          value={(answeredCount / questions.length) * 100}
          className="h-1.5 flex-1"
          aria-label={`${answeredCount} of ${questions.length} answered`}
        />
        <span className="text-muted-foreground font-mono text-xs">
          {current + 1}/{questions.length}
        </span>
      </div>

      <Card>
        <CardContent className="pt-2">
          <div className="mb-3 flex flex-wrap items-center gap-2">
            <Badge variant="secondary">{TYPE_LABELS[q.type]}</Badge>
            <Badge variant="outline" className="capitalize">
              {q.difficulty}
            </Badge>
          </div>
          <p className="text-lg font-medium wrap-break-word whitespace-pre-wrap">{q.prompt}</p>

          {/* MCQ */}
          {q.type === "mcq" && q.options ? (
            <div className="mt-4 grid grid-cols-1 gap-2">
              {q.options.map((opt, i) => {
                const isAnswer = i === q.answerIndex;
                const isSelected = a.selectedIndex === i;
                return (
                  <button
                    key={i}
                    type="button"
                    disabled={a.answered}
                    onClick={() => answer({ correct: isAnswer, selectedIndex: i })}
                    className={cn(
                      "rounded-lg border p-3 text-left text-sm transition-colors",
                      !a.answered && "hover:border-primary/60 hover:bg-accent",
                      a.answered && isAnswer && "border-official bg-official/10",
                      a.answered &&
                        isSelected &&
                        !isAnswer &&
                        "border-destructive bg-destructive/10",
                    )}
                  >
                    <span className="text-muted-foreground me-2 font-mono text-xs">
                      {String.fromCharCode(65 + i)}.
                    </span>
                    {opt}
                  </button>
                );
              })}
            </div>
          ) : null}

          {/* True / False */}
          {q.type === "truefalse" ? (
            <div className="mt-4 flex gap-2">
              {([true, false] as const).map((v) => {
                const isAnswer = q.answerBool === v;
                const isSelected = a.selectedBool === v;
                return (
                  <button
                    key={String(v)}
                    type="button"
                    disabled={a.answered}
                    onClick={() => answer({ correct: isAnswer, selectedBool: v })}
                    className={cn(
                      "flex-1 rounded-lg border p-3 font-medium transition-colors",
                      !a.answered && "hover:border-primary/60 hover:bg-accent",
                      a.answered && isAnswer && "border-official bg-official/10",
                      a.answered &&
                        isSelected &&
                        !isAnswer &&
                        "border-destructive bg-destructive/10",
                    )}
                  >
                    {v ? "True" : "False"}
                  </button>
                );
              })}
            </div>
          ) : null}

          {/* Fill in the blank */}
          {q.type === "fillblank" ? (
            <form
              className="mt-4 flex gap-2"
              onSubmit={(e) => {
                e.preventDefault();
                if (a.answered) return;
                const typed = (
                  new FormData(e.currentTarget).get("blank") as string
                ).trim();
                answer({
                  correct:
                    typed.toLowerCase() === q.answerText.trim().toLowerCase(),
                  typed,
                });
              }}
            >
              <Input
                name="blank"
                autoComplete="off"
                disabled={a.answered}
                placeholder="Your answer…"
                aria-label="Your answer"
              />
              <Button type="submit" disabled={a.answered}>
                Check
              </Button>
            </form>
          ) : null}

          {/* Self-marked types */}
          {SELF_MARKED.includes(q.type) ? (
            <div className="mt-4">
              {!a.revealed ? (
                <Button
                  variant="outline"
                  onClick={() =>
                    setAnswers((prev) =>
                      prev.map((x, i) =>
                        i === current ? { ...x, revealed: true } : x,
                      ),
                    )
                  }
                >
                  Reveal model answer
                </Button>
              ) : !a.answered ? (
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    className="border-official text-official flex-1"
                    onClick={() => answer({ correct: true })}
                  >
                    <CircleCheck className="size-4" /> I got it right
                  </Button>
                  <Button
                    variant="outline"
                    className="border-destructive text-destructive flex-1"
                    onClick={() => answer({ correct: false })}
                  >
                    <CircleX className="size-4" /> I missed it
                  </Button>
                </div>
              ) : null}
            </div>
          ) : null}

          {/* Feedback */}
          {(a.answered || a.revealed) && (
            <div
              className={cn(
                "mt-5 rounded-lg border p-4 text-sm",
                a.answered
                  ? a.correct
                    ? "border-official/40 bg-official/5"
                    : "border-destructive/40 bg-destructive/5"
                  : "bg-muted/40",
              )}
            >
              {a.answered ? (
                <p className="mb-1 flex items-center gap-1.5 font-semibold">
                  {a.correct ? (
                    <>
                      <CircleCheck className="text-official size-4" /> Correct
                    </>
                  ) : (
                    <>
                      <CircleX className="text-destructive size-4" /> Not quite
                    </>
                  )}
                </p>
              ) : null}
              <p className="font-medium">Answer: {q.answerText}</p>
              <p className="text-muted-foreground mt-1 wrap-break-word whitespace-pre-wrap">
                {q.explanation}
              </p>
            </div>
          )}

          <div className="mt-6 flex justify-between">
            <Button
              variant="ghost"
              disabled={current === 0}
              onClick={() => setCurrent((c) => c - 1)}
            >
              Previous
            </Button>
            {current < questions.length - 1 ? (
              <Button
                disabled={!a.answered && !a.revealed}
                onClick={() => setCurrent((c) => c + 1)}
              >
                Next
              </Button>
            ) : (
              <Button disabled={!a.answered} onClick={finish}>
                Finish quiz
              </Button>
            )}
          </div>
        </CardContent>
      </Card>

      <p className="text-muted-foreground mt-3 text-center text-xs">
        {subjectTitle} · answers are saved to your quiz history on this device
      </p>
    </div>
  );
}
