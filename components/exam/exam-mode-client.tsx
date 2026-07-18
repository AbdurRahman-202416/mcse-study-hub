"use client";

import * as React from "react";
import { AlarmClock, FileText, Flag, Play } from "lucide-react";

import { ProvenanceBadge } from "@/components/mdx/provenance-badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";
import type { Question } from "@/types/content";

const EXAM_SECONDS = 4 * 60 * 60;
const PAPER_SIZE = 8;
const TO_ANSWER = 5;

interface ExamSubject {
  code: string;
  title: string;
  questions: Question[];
}

type Stage = "setup" | "running" | "review";

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function buildPaper(questions: Question[]): Question[] {
  const official = shuffle(questions.filter((q) => q.provenance === "official"));
  const suggestion = shuffle(
    questions.filter((q) => q.provenance === "suggestion"),
  );
  const practice = shuffle(questions.filter((q) => q.provenance === "practice"));
  return [...official, ...suggestion, ...practice].slice(0, PAPER_SIZE);
}

function formatTime(totalSeconds: number): string {
  const h = Math.floor(totalSeconds / 3600);
  const m = Math.floor((totalSeconds % 3600) / 60);
  const s = totalSeconds % 60;
  return [h, m, s].map((n) => String(n).padStart(2, "0")).join(":");
}

export function ExamModeClient({ subjects }: { subjects: ExamSubject[] }) {
  const [stage, setStage] = React.useState<Stage>("setup");
  const [code, setCode] = React.useState(subjects[0]?.code ?? "");
  const [paper, setPaper] = React.useState<Question[]>([]);
  const [attempted, setAttempted] = React.useState<Set<string>>(new Set());
  const [secondsLeft, setSecondsLeft] = React.useState(EXAM_SECONDS);

  const subject = subjects.find((s) => s.code === code);

  React.useEffect(() => {
    if (stage !== "running") return;
    const t = window.setInterval(() => {
      setSecondsLeft((s) => {
        if (s <= 1) {
          window.clearInterval(t);
          setStage("review");
          return 0;
        }
        return s - 1;
      });
    }, 1000);
    return () => window.clearInterval(t);
  }, [stage]);

  if (subjects.length === 0) {
    return (
      <Card className="mt-8">
        <CardContent className="text-muted-foreground py-10 text-center">
          Exam mode unlocks once a subject has a full question bank.
        </CardContent>
      </Card>
    );
  }

  if (stage === "setup") {
    return (
      <Card className="mt-8">
        <CardContent className="grid grid-cols-1 gap-5 pt-2">
          <div className="grid grid-cols-1 gap-2">
            <Label htmlFor="exam-subject">Subject</Label>
            <Select value={code} onValueChange={setCode}>
              <SelectTrigger id="exam-subject">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {subjects.map((s) => (
                  <SelectItem key={s.code} value={s.code}>
                    {s.code} · {s.title}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <ul className="text-muted-foreground grid grid-cols-1 gap-1 text-sm">
            <li>• 8 questions on the paper — answer any {TO_ANSWER}</li>
            <li>• 16 marks per question · 80 marks total</li>
            <li>• 4-hour countdown, just like the hall</li>
            <li>• Write your answers on paper; mark what you attempted</li>
          </ul>
          <Button
            size="lg"
            onClick={() => {
              if (!subject) return;
              setPaper(buildPaper(subject.questions));
              setAttempted(new Set());
              setSecondsLeft(EXAM_SECONDS);
              setStage("running");
            }}
          >
            <Play className="size-4" /> Start exam
          </Button>
        </CardContent>
      </Card>
    );
  }

  const low = secondsLeft < 30 * 60;

  return (
    <div className="mt-8">
      <div
        className={cn(
          "bg-background/95 sticky top-14 z-30 -mx-4 mb-6 flex items-center gap-3 border-b px-4 py-3 backdrop-blur",
        )}
      >
        <AlarmClock
          className={cn("size-5", low ? "text-destructive" : "text-primary")}
          aria-hidden
        />
        <span
          className={cn(
            "font-mono text-xl font-bold tabular-nums",
            low && "text-destructive",
          )}
          role="timer"
          aria-live="off"
          aria-label={`Time remaining ${formatTime(secondsLeft)}`}
        >
          {stage === "running" ? formatTime(secondsLeft) : "Time's up"}
        </span>
        <span className="text-muted-foreground ms-auto text-sm">
          {attempted.size}/{TO_ANSWER} attempted
        </span>
        {stage === "running" ? (
          <Button variant="outline" size="sm" onClick={() => setStage("review")}>
            <Flag className="size-3.5" /> Finish
          </Button>
        ) : null}
      </div>

      <div className="bg-card rounded-xl border p-6">
        <header className="border-b pb-4 text-center">
          <p className="code-plate text-primary text-xs font-semibold tracking-widest">
            MOCK EXAMINATION · MCSE-{code}
          </p>
          <h2 className="mt-1 font-bold">{subject?.title}</h2>
          <p className="text-muted-foreground mt-1 text-sm">
            Time — 4 hours · Full marks — 80 · Answer any {TO_ANSWER} questions
          </p>
        </header>
        <ol className="mt-4 grid grid-cols-1 gap-4">
          {paper.map((q, i) => {
            const isAttempted = attempted.has(q.id);
            return (
              <li key={q.id} className="flex items-start gap-3">
                <span className="text-muted-foreground w-6 shrink-0 pt-3 text-right font-mono text-sm">
                  {i + 1}.
                </span>
                <div
                  className={cn(
                    "flex-1 rounded-lg border p-3 transition-colors",
                    isAttempted && "border-primary/50 bg-primary/5",
                  )}
                >
                  <p className="wrap-break-word whitespace-pre-wrap">{q.text}</p>
                  <div className="mt-2 flex flex-wrap items-center gap-2">
                    <ProvenanceBadge provenance={q.provenance} />
                    <span className="text-muted-foreground font-mono text-xs">
                      {q.marks ?? 16} marks
                    </span>
                    {stage === "review" && q.answerOutline ? null : null}
                  </div>
                  {stage === "review" && q.answerOutline ? (
                    <p className="text-muted-foreground mt-3 border-t pt-3 text-sm wrap-break-word whitespace-pre-wrap">
                      <span className="text-foreground font-medium">
                        Answer outline:{" "}
                      </span>
                      {q.answerOutline}
                    </p>
                  ) : null}
                  {stage === "running" ? (
                    <Button
                      variant={isAttempted ? "secondary" : "outline"}
                      size="sm"
                      className="mt-3"
                      aria-pressed={isAttempted}
                      disabled={!isAttempted && attempted.size >= TO_ANSWER}
                      onClick={() =>
                        setAttempted((prev) => {
                          const next = new Set(prev);
                          if (next.has(q.id)) next.delete(q.id);
                          else next.add(q.id);
                          return next;
                        })
                      }
                    >
                      <FileText className="size-3.5" />
                      {isAttempted ? "Attempted ✓" : "Mark as attempted"}
                    </Button>
                  ) : null}
                </div>
              </li>
            );
          })}
        </ol>
      </div>

      {stage === "review" ? (
        <div className="mt-6 flex justify-between">
          <p className="text-muted-foreground text-sm">
            You attempted {attempted.size} of {TO_ANSWER}. Compare your written
            answers with the outlines above.
          </p>
          <Button variant="outline" onClick={() => setStage("setup")}>
            New exam
          </Button>
        </div>
      ) : null}
    </div>
  );
}
