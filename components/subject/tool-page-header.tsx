import Link from "next/link";
import { ArrowLeft } from "lucide-react";

import type { SubjectMeta } from "@/types/content";

interface ToolPageHeaderProps {
  subject: SubjectMeta;
  title: string;
  blurb: string;
}

export function ToolPageHeader({ subject, title, blurb }: ToolPageHeaderProps) {
  return (
    <header className="mb-8">
      <Link
        href={`/subject/${subject.code}/`}
        className="text-muted-foreground hover:text-primary flex items-center gap-1 text-sm"
      >
        <ArrowLeft className="size-3.5" aria-hidden />
        {subject.code} · {subject.title}
      </Link>
      <h1 className="mt-3 text-3xl font-bold tracking-tight">{title}</h1>
      <p className="text-muted-foreground mt-2">{blurb}</p>
    </header>
  );
}
