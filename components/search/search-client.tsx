"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  BookOpen,
  CircleHelp,
  GraduationCap,
  Library,
  Search,
} from "lucide-react";

import { Input } from "@/components/ui/input";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  orderedGroups,
  searchAll,
  type SearchResultGroups,
} from "@/lib/search";
import type { SearchDocument } from "@/types/content";

const TYPE_ICONS: Record<SearchDocument["type"], typeof BookOpen> = {
  chapter: BookOpen,
  subject: Library,
  glossary: GraduationCap,
  question: CircleHelp,
};

const EMPTY: SearchResultGroups = {
  chapter: [],
  subject: [],
  glossary: [],
  question: [],
};

type Filter = "all" | SearchDocument["type"];

function Highlight({ text, query }: { text: string; query: string }) {
  const terms = query
    .trim()
    .toLowerCase()
    .split(/\s+/)
    .filter((t) => t.length >= 2);
  if (terms.length === 0) return <>{text}</>;
  const pattern = new RegExp(
    `(${terms.map((t) => t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|")})`,
    "gi",
  );
  const parts = text.split(pattern);
  return (
    <>
      {parts.map((part, i) =>
        pattern.test(part) ? (
          <mark key={i} className="bg-suggestion/30 text-inherit rounded-sm">
            {part}
          </mark>
        ) : (
          <React.Fragment key={i}>{part}</React.Fragment>
        ),
      )}
    </>
  );
}

export function SearchClient() {
  const router = useRouter();
  const params = useSearchParams();
  const [query, setQuery] = React.useState(params.get("q") ?? "");
  const [filter, setFilter] = React.useState<Filter>("all");
  const [groups, setGroups] = React.useState<SearchResultGroups>(EMPTY);
  const [searched, setSearched] = React.useState(false);

  React.useEffect(() => {
    let cancelled = false;
    const t = setTimeout(() => {
      void searchAll(query, 20).then((g) => {
        if (cancelled) return;
        setGroups(g);
        setSearched(query.trim().length >= 2);
      });
      const next = query
        ? `/search/?q=${encodeURIComponent(query)}`
        : "/search/";
      window.history.replaceState(window.history.state, "", next);
    }, 150);
    return () => {
      cancelled = true;
      clearTimeout(t);
    };
  }, [query, router]);

  const visible = orderedGroups(groups).filter(
    (g) => filter === "all" || g.type === filter,
  );
  const total = visible.reduce((n, g) => n + g.docs.length, 0);

  return (
    <div className="mt-6">
      <div className="relative">
        <Search
          className="text-muted-foreground absolute top-1/2 left-3 size-4 -translate-y-1/2"
          aria-hidden
        />
        <Input
          autoFocus
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search everything… (e.g. subnetting, ERP, OSPF)"
          aria-label="Search"
          className="h-11 ps-9 text-base"
        />
      </div>

      <Tabs
        value={filter}
        onValueChange={(v) => setFilter(v as Filter)}
        className="mt-4"
      >
        <TabsList>
          <TabsTrigger value="all">All</TabsTrigger>
          <TabsTrigger value="chapter">Chapters</TabsTrigger>
          <TabsTrigger value="subject">Subjects</TabsTrigger>
          <TabsTrigger value="glossary">Glossary</TabsTrigger>
          <TabsTrigger value="question">Questions</TabsTrigger>
        </TabsList>
      </Tabs>

      <div aria-live="polite" className="mt-6">
        {searched && total === 0 ? (
          <p className="text-muted-foreground py-10 text-center">
            No results for “{query}”. Try a different term or check the
            glossary.
          </p>
        ) : null}
        {visible.map(({ type, label, docs }) => {
          const Icon = TYPE_ICONS[type];
          return (
            <section key={type} className="mb-8">
              <h2 className="text-muted-foreground mb-2 text-xs font-semibold tracking-wide uppercase">
                {label}
              </h2>
              <ul className="grid grid-cols-1 gap-2">
                {docs.map((doc) => (
                  <li key={doc.id}>
                    <Link
                      href={doc.url}
                      className="group bg-card hover:border-primary/50 flex items-start gap-3 rounded-lg border p-3 transition-colors"
                    >
                      <Icon
                        className="text-primary mt-0.5 size-4 shrink-0"
                        aria-hidden
                      />
                      <span className="min-w-0">
                        <span className="group-hover:text-primary block font-medium">
                          <Highlight text={doc.title} query={query} />
                        </span>
                        <span className="text-muted-foreground block text-xs">
                          {doc.subtitle}
                        </span>
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          );
        })}
      </div>
    </div>
  );
}
