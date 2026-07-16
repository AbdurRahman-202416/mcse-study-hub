import Link from "next/link";

import { CommandPaletteTrigger } from "@/components/layout/command-palette";
import { LanguageSwitcher } from "@/components/layout/language-switcher";
import { MobileNav } from "@/components/layout/mobile-nav";
import { ThemeSwitcher } from "@/components/layout/theme-switcher";

export const NAV_LINKS = [
  { href: "/semester/1/", label: "Semester 1" },
  { href: "/semester/2/", label: "Semester 2" },
  { href: "/glossary/", label: "Glossary" },
  { href: "/exam-mode/", label: "Exam mode" },
  { href: "/planner/", label: "Planner" },
] as const;

export function Header() {
  return (
    <header className="bg-background/85 sticky top-0 z-40 border-b backdrop-blur">
      <div className="mx-auto flex h-14 max-w-7xl items-center gap-3 px-4">
        <MobileNav />
        <Link
          href="/"
          className="code-plate text-primary shrink-0 text-base font-bold tracking-wide"
        >
          MCSE<span className="text-foreground/70">·Hub</span>
        </Link>
        <nav aria-label="Main" className="ml-4 hidden gap-1 lg:flex">
          {NAV_LINKS.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className="text-muted-foreground hover:text-foreground hover:bg-accent rounded-md px-3 py-1.5 text-sm font-medium transition-colors"
            >
              {l.label}
            </Link>
          ))}
        </nav>
        <div className="ml-auto flex items-center gap-2">
          <div className="hidden sm:block">
            <CommandPaletteTrigger />
          </div>
          <LanguageSwitcher className="hidden sm:flex" />
          <ThemeSwitcher />
        </div>
      </div>
      <div className="flex items-center gap-2 border-t px-4 py-2 sm:hidden">
        <CommandPaletteTrigger className="text-muted-foreground min-w-0 flex-1 justify-start gap-2" />
        <LanguageSwitcher />
      </div>
    </header>
  );
}
