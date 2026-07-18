"use client";

import { usePathname } from "next/navigation";
import Link from "next/link";

import { localizedPath } from "@/lib/locale-path";
import { cn } from "@/lib/utils";
import type { Locale } from "@/lib/content";

/** Flag always shows; the name is dropped on narrow screens to save toolbar width. */
const LABELS: Record<Locale, { flag: string; name: string }> = {
  en: { flag: "🇺🇸", name: "English" },
  bn: { flag: "🇧🇩", name: "বাংলা" },
};

function Label({ locale }: { locale: Locale }) {
  return (
    <>
      {LABELS[locale].flag}
      <span className="ms-1 hidden sm:inline">{LABELS[locale].name}</span>
    </>
  );
}

export function LanguageSwitcher({ className }: { className?: string }) {
  const pathname = usePathname();
  const currentLocale: Locale = pathname.startsWith("/bn/") || pathname === "/bn" ? "bn" : "en";

  return (
    <div
      className={cn("flex items-center gap-1 rounded-md border p-0.5 text-xs", className)}
      role="group"
      aria-label="Language"
    >
      {(["en", "bn"] as const).map((locale) => {
        const isCurrent = locale === currentLocale;
        const target = isCurrent ? pathname : localizedPath(pathname, locale);
        const disabled = !isCurrent && target === null;
        return disabled ? (
          <span
            key={locale}
            aria-disabled="true"
            className="text-muted-foreground/40 cursor-not-allowed rounded px-2 py-1"
            title="No Bangla version of this page"
          >
            <Label locale={locale} />
          </span>
        ) : (
          <Link
            key={locale}
            href={isCurrent ? pathname : (target as string)}
            aria-current={isCurrent ? "true" : undefined}
            className={cn(
              "rounded px-2 py-1 transition-colors",
              isCurrent
                ? "bg-primary text-primary-foreground font-medium"
                : "text-muted-foreground hover:text-foreground hover:bg-accent",
            )}
          >
            <Label locale={locale} />
          </Link>
        );
      })}
    </div>
  );
}
