import type { Locale } from "@/lib/content";

const BN_ROUTE_PATTERNS: {
  match: RegExp;
  toEn: (m: RegExpMatchArray) => string;
  toBn: (m: RegExpMatchArray) => string;
}[] = [
  {
    match: /^\/subject\/(\d{6})\/$/,
    toEn: (m) => `/subject/${m[1]}/`,
    toBn: (m) => `/bn/subject/${m[1]}/`,
  },
  {
    match: /^\/bn\/subject\/(\d{6})\/$/,
    toEn: (m) => `/subject/${m[1]}/`,
    toBn: (m) => `/bn/subject/${m[1]}/`,
  },
  {
    match: /^\/subject\/(\d{6})\/([a-z0-9-]+)\/$/,
    toEn: (m) => `/subject/${m[1]}/${m[2]}/`,
    toBn: (m) => `/bn/subject/${m[1]}/${m[2]}/`,
  },
  {
    match: /^\/bn\/subject\/(\d{6})\/([a-z0-9-]+)\/$/,
    toEn: (m) => `/subject/${m[1]}/${m[2]}/`,
    toBn: (m) => `/bn/subject/${m[1]}/${m[2]}/`,
  },
];

/**
 * Given the current pathname, returns the equivalent path in targetLocale,
 * or null if this route shape has no localized counterpart (e.g. dashboard,
 * /glossary, /search — English-only shell pages).
 */
export function localizedPath(pathname: string, targetLocale: Locale): string | null {
  for (const { match, toEn, toBn } of BN_ROUTE_PATTERNS) {
    const m = pathname.match(match);
    if (m) return targetLocale === "en" ? toEn(m) : toBn(m);
  }
  return null;
}
