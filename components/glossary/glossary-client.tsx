"use client";

import * as React from "react";
import Link from "next/link";
import { Search } from "lucide-react";

import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { headingId } from "@/lib/slug";
import type { GlossaryEntry } from "@/types/content";

type Entry = GlossaryEntry & { subjectCode: string };

interface GlossaryClientProps {
  entries: Entry[];
  subjectTitles: Record<string, string>;
}

export function GlossaryClient({ entries, subjectTitles }: GlossaryClientProps) {
  const [query, setQuery] = React.useState("");
  const [subject, setSubject] = React.useState("all");

  const visible = entries.filter(
    (e) =>
      (subject === "all" || e.subjectCode === subject) &&
      (query.trim() === "" ||
        e.term.toLowerCase().includes(query.trim().toLowerCase()) ||
        e.definition.toLowerCase().includes(query.trim().toLowerCase())),
  );

  const byLetter = new Map<string, Entry[]>();
  for (const e of visible) {
    const letter = /^[a-z]/i.test(e.term) ? e.term[0].toUpperCase() : "#";
    byLetter.set(letter, [...(byLetter.get(letter) ?? []), e]);
  }
  const letters = [...byLetter.keys()].sort();

  const codes = [...new Set(entries.map((e) => e.subjectCode))].sort();

  return (
    <div className="mt-6">
      <div className="mb-6 grid grid-cols-1 gap-3 sm:flex">
        <div className="relative flex-1">
          <Search
            className="text-muted-foreground absolute top-1/2 left-3 size-4 -translate-y-1/2"
            aria-hidden
          />
          <Input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Find a term…"
            aria-label="Find a term"
            className="ps-9"
          />
        </div>
        <Select value={subject} onValueChange={setSubject}>
          <SelectTrigger className="sm:w-64" aria-label="Filter by subject">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All subjects</SelectItem>
            {codes.map((c) => (
              <SelectItem key={c} value={c}>
                {c} · {subjectTitles[c] ?? c}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {letters.length === 0 ? (
        <p className="text-muted-foreground py-10 text-center">
          No terms match.
        </p>
      ) : (
        letters.map((letter) => (
          <section key={letter} className="mb-8">
            <h2 className="code-plate text-primary border-b pb-1 text-xl font-bold">
              {letter}
            </h2>
            <dl className="mt-3 grid grid-cols-1 gap-4">
              {byLetter.get(letter)!.map((e) => (
                <div key={`${e.subjectCode}-${e.term}`}>
                  <dt className="font-semibold">
                    {e.chapterSlug ? (
                      <Link
                        href={`/subject/${e.subjectCode}/${e.chapterSlug}/#def-${headingId(e.term)}`}
                        className="hover:text-primary underline-offset-2 hover:underline"
                      >
                        {e.term}
                      </Link>
                    ) : (
                      e.term
                    )}
                    <span className="text-muted-foreground ms-2 text-xs font-normal">
                      {subjectTitles[e.subjectCode] ?? e.subjectCode}
                    </span>
                  </dt>
                  <dd className="text-muted-foreground mt-0.5 text-sm">
                    {e.definition}
                  </dd>
                </div>
              ))}
            </dl>
          </section>
        ))
      )}
    </div>
  );
}
