import { getSubjects } from "@/lib/content";

/** Params for per-subject tool routes — only subjects with real content. */
export function contentSubjectParams(): { code: string }[] {
  return getSubjects()
    .filter((s) => s.hasContent)
    .map((s) => ({ code: s.code }));
}
