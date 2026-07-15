"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import {
  BookOpen,
  CircleHelp,
  GraduationCap,
  Library,
  Search,
} from "lucide-react";

import {
  Command,
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import { Button } from "@/components/ui/button";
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

const CommandPaletteContext = React.createContext<{
  open: boolean;
  setOpen: (open: boolean) => void;
} | null>(null);

/**
 * Single source of truth for the palette's open state, mounted once at the
 * app root. Multiple trigger buttons (desktop/mobile header variants) share
 * this instead of each owning its own dialog + ⌘K listener — otherwise
 * pressing ⌘K opens one dialog per mounted trigger simultaneously.
 */
export function CommandPaletteProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [open, setOpen] = React.useState(false);

  React.useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "k" && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        setOpen((v) => !v);
      }
    }
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, []);

  return (
    <CommandPaletteContext.Provider value={{ open, setOpen }}>
      {children}
      <CommandPaletteDialog open={open} setOpen={setOpen} />
    </CommandPaletteContext.Provider>
  );
}

function useCommandPalette() {
  const ctx = React.useContext(CommandPaletteContext);
  if (!ctx) {
    throw new Error("CommandPaletteTrigger must be inside CommandPaletteProvider");
  }
  return ctx;
}

/** Trigger button — render as many of these as needed (desktop/mobile). */
export function CommandPaletteTrigger({
  className,
}: {
  className?: string;
}) {
  const { setOpen } = useCommandPalette();
  return (
    <Button
      variant="outline"
      onClick={() => setOpen(true)}
      className={className ?? "text-muted-foreground w-full justify-start gap-2 sm:w-56"}
      aria-label="Search (Ctrl+K)"
    >
      <Search className="size-4" aria-hidden />
      <span className="flex-1 text-left text-sm">Search…</span>
      <kbd className="bg-muted pointer-events-none hidden rounded border px-1.5 font-mono text-[10px] font-medium sm:inline-block">
        ⌘K
      </kbd>
    </Button>
  );
}

function CommandPaletteDialog({
  open,
  setOpen,
}: {
  open: boolean;
  setOpen: (open: boolean) => void;
}) {
  const router = useRouter();
  const [query, setQuery] = React.useState("");
  const [groups, setGroups] = React.useState<SearchResultGroups>(EMPTY);

  React.useEffect(() => {
    if (!open) return;
    let cancelled = false;
    const t = setTimeout(() => {
      void searchAll(query).then((g) => {
        if (!cancelled) setGroups(g);
      });
    }, 120);
    return () => {
      cancelled = true;
      clearTimeout(t);
    };
  }, [query, open]);

  function go(url: string) {
    setOpen(false);
    setQuery("");
    router.push(url);
  }

  const resultGroups = orderedGroups(groups);

  return (
    <CommandDialog
      open={open}
      onOpenChange={setOpen}
      title="Search"
      description="Search chapters, glossary terms and questions"
    >
      <Command shouldFilter={false}>
        <CommandInput
          placeholder="Search chapters, terms, questions…"
          value={query}
          onValueChange={setQuery}
        />
        <CommandList>
          <CommandEmpty>
            {query.trim().length < 2
              ? "Type at least two characters."
              : "No results found."}
          </CommandEmpty>
          {resultGroups.map(({ type, label, docs }) => {
            const Icon = TYPE_ICONS[type];
            return (
              <CommandGroup key={type} heading={label}>
                {docs.map((doc) => (
                  <CommandItem
                    key={doc.id}
                    value={doc.id}
                    onSelect={() => go(doc.url)}
                  >
                    <Icon className="size-4 shrink-0" aria-hidden />
                    <div className="min-w-0">
                      <p className="truncate">{doc.title}</p>
                      <p className="text-muted-foreground truncate text-xs">
                        {doc.subtitle}
                      </p>
                    </div>
                  </CommandItem>
                ))}
              </CommandGroup>
            );
          })}
        </CommandList>
      </Command>
    </CommandDialog>
  );
}
