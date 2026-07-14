/** Slugify heading/term text the same way rehype-slug (github-slugger) does. */
export function headingId(text: string): string {
  // Match github-slugger: strip symbols, then map EACH space to a hyphen
  // (double spaces left by a removed symbol become double hyphens).
  return text
    .toLowerCase()
    .trim()
    .replace(/[^\p{L}\p{N}\s-]/gu, "")
    .replace(/\s/g, "-");
}
