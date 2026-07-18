"use client";

import * as React from "react";
import Link from "next/link";
import { Bookmark, CalendarDays, Info, Menu } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";

const LINKS = [
  { href: "/semester/1/", label: "Semester 1" },
  { href: "/semester/2/", label: "Semester 2" },
  { href: "/glossary/", label: "Glossary" },
  { href: "/exam-mode/", label: "Exam mode" },
  { href: "/planner/", label: "Planner", icon: CalendarDays },
  { href: "/bookmarks/", label: "Bookmarks", icon: Bookmark },
  { href: "/about/", label: "About", icon: Info },
];

export function MobileNav() {
  const [open, setOpen] = React.useState(false);

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          className="lg:hidden"
          aria-label="Open navigation"
        >
          <Menu className="size-5" />
        </Button>
      </SheetTrigger>
      <SheetContent side="left" className="w-72">
        <SheetHeader>
          <SheetTitle className="code-plate text-primary text-left">
            MCSE·Hub
          </SheetTitle>
          <SheetDescription className="sr-only">
            Site navigation
          </SheetDescription>
        </SheetHeader>
        <nav aria-label="Mobile" className="grid grid-cols-1 gap-1 px-2">
          {LINKS.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              onClick={() => setOpen(false)}
              className="hover:bg-accent flex items-center gap-2 rounded-md px-3 py-2 text-sm font-medium"
            >
              {l.icon ? (
                <l.icon className="text-muted-foreground size-4" aria-hidden />
              ) : null}
              {l.label}
            </Link>
          ))}
        </nav>
      </SheetContent>
    </Sheet>
  );
}
