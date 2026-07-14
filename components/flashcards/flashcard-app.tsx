"use client";

import * as React from "react";
import { motion, useReducedMotion } from "framer-motion";
import { Check, Layers, RefreshCcw, X } from "lucide-react";

import { Button } from "@/components/ui/button";
import { useMounted } from "@/hooks/use-mounted";
import { useStoredState } from "@/hooks/use-stored-state";
import {
  cardStatesSchema,
  recordActivity,
  activityLogSchema,
  STORAGE_KEYS,
  toDayString,
  type CardStates,
} from "@/lib/storage";
import { cn } from "@/lib/utils";
import type { Flashcard } from "@/types/content";

/** Leitner intervals in days per box. */
const INTERVALS: Record<1 | 2 | 3, number> = { 1: 1, 2: 3, 3: 7 };

function addDaysIso(days: number): string {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return d.toISOString();
}

interface FlashcardAppProps {
  subjectCode: string;
  cards: Flashcard[];
}

export function FlashcardApp({ subjectCode, cards }: FlashcardAppProps) {
  const reduceMotion = useReducedMotion();
  const [states, setStates] = useStoredState<CardStates>(
    STORAGE_KEYS.cardStates,
    cardStatesSchema,
    {},
  );
  const [, setActivity] = useStoredState<string[]>(
    STORAGE_KEYS.activityLog,
    activityLogSchema,
    [],
  );
  const [queue, setQueue] = React.useState<Flashcard[] | null>(null);
  const [flipped, setFlipped] = React.useState(false);
  const [reviewed, setReviewed] = React.useState(0);
  const mounted = useMounted();

  // Build today's queue on first client render (due cards first, then new).
  // setState-during-render is the sanctioned "derived state" pattern and
  // avoids an SSR/localStorage hydration mismatch.
  if (mounted && queue === null) {
    const now = new Date().toISOString();
    const due = cards.filter((c) => {
      const s = states[`${subjectCode}/${c.id}`];
      return s && s.due <= now;
    });
    const fresh = cards.filter((c) => !states[`${subjectCode}/${c.id}`]);
    setQueue([...due, ...fresh]);
  }

  if (queue === null) return null;

  const card = queue[0];

  function grade(correct: boolean) {
    if (!card) return;
    const key = `${subjectCode}/${card.id}`;
    const prevBox = states[key]?.box ?? 1;
    const nextBox = correct ? ((Math.min(prevBox + 1, 3) as 1 | 2 | 3)) : 1;
    setStates((prev) => ({
      ...prev,
      [key]: { box: nextBox, due: addDaysIso(INTERVALS[nextBox]) },
    }));
    setActivity((log) => recordActivity(log, toDayString(new Date())));
    setFlipped(false);
    setReviewed((n) => n + 1);
    setQueue((q) => (q ? q.slice(1) : q));
  }

  if (!card) {
    return (
      <div className="bg-card flex flex-col items-center gap-3 rounded-xl border py-14 text-center">
        <Layers className="text-official size-8" aria-hidden />
        <p className="text-lg font-semibold">
          {reviewed > 0
            ? `Done — ${reviewed} card${reviewed === 1 ? "" : "s"} reviewed.`
            : "Nothing due right now."}
        </p>
        <p className="text-muted-foreground max-w-sm text-sm">
          Cards return on a spaced schedule: daily until you know them, then
          every 3 and 7 days.
        </p>
        <Button
          variant="outline"
          className="mt-2"
          onClick={() => {
            setQueue([...cards]);
            setReviewed(0);
          }}
        >
          <RefreshCcw className="size-4" /> Practice all {cards.length} anyway
        </Button>
      </div>
    );
  }

  return (
    <div>
      <p className="text-muted-foreground mb-3 text-center font-mono text-xs">
        {queue.length} card{queue.length === 1 ? "" : "s"} left today
      </p>

      <div style={{ perspective: 1200 }}>
        <motion.button
          type="button"
          onClick={() => setFlipped((f) => !f)}
          aria-label={flipped ? "Show question" : "Show answer"}
          className="relative block min-h-64 w-full cursor-pointer"
          animate={{ rotateX: flipped ? 180 : 0 }}
          transition={
            reduceMotion
              ? { duration: 0 }
              : { type: "spring", stiffness: 260, damping: 24 }
          }
          style={{ transformStyle: "preserve-3d" }}
        >
          <span
            className={cn(
              "bg-card absolute inset-0 flex items-center justify-center rounded-2xl border-2 p-8 text-center text-lg font-medium text-balance",
            )}
            style={{ backfaceVisibility: "hidden" }}
          >
            {card.front}
          </span>
          <span
            className="border-primary/40 bg-primary/5 absolute inset-0 flex items-center justify-center overflow-y-auto rounded-2xl border-2 p-8 text-center text-balance"
            style={{
              backfaceVisibility: "hidden",
              transform: "rotateX(180deg)",
            }}
          >
            {card.back}
          </span>
        </motion.button>
      </div>

      <p className="text-muted-foreground mt-3 text-center text-xs">
        Tap the card to flip
      </p>

      {flipped ? (
        <div className="mx-auto mt-4 flex max-w-sm gap-2">
          <Button
            variant="outline"
            className="border-destructive text-destructive flex-1"
            onClick={() => grade(false)}
          >
            <X className="size-4" /> Again
          </Button>
          <Button
            variant="outline"
            className="border-official text-official flex-1"
            onClick={() => grade(true)}
          >
            <Check className="size-4" /> Got it
          </Button>
        </div>
      ) : null}
    </div>
  );
}
