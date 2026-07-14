"use client";

import * as React from "react";

import { cn } from "@/lib/utils";
import type { ChapterHeading } from "@/types/content";

export function TocRail({
  headings,
  onNavigate,
}: {
  headings: ChapterHeading[];
  onNavigate?: () => void;
}) {
  const [activeId, setActiveId] = React.useState<string | null>(null);

  React.useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible[0]) setActiveId(visible[0].target.id);
      },
      { rootMargin: "-80px 0px -70% 0px" },
    );
    for (const h of headings) {
      const el = document.getElementById(h.id);
      if (el) observer.observe(el);
    }
    return () => observer.disconnect();
  }, [headings]);

  if (headings.length === 0) return null;

  return (
    <nav aria-label="On this page" className="text-sm">
      <p className="text-foreground mb-2 font-semibold">On this page</p>
      <ul className="border-s">
        {headings.map((h) => (
          <li key={h.id}>
            <a
              href={`#${h.id}`}
              onClick={onNavigate}
              className={cn(
                "-ms-px block border-s py-1 pe-2 transition-colors",
                h.depth === 2 ? "ps-3" : "ps-6",
                activeId === h.id
                  ? "border-primary text-primary font-medium"
                  : "text-muted-foreground hover:text-foreground border-transparent",
              )}
            >
              {h.text}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
