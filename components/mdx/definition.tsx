import { headingId } from "@/lib/content";

interface DefinitionProps {
  term: string;
  children: React.ReactNode;
}

/** Glossary-feeding definition block; anchorable via #def-<slug>. */
export function Definition({ term, children }: DefinitionProps) {
  return (
    <dl
      id={`def-${headingId(term)}`}
      className="border-primary/50 bg-muted/40 my-6 scroll-mt-24 rounded-r-lg border-l-4 p-4"
    >
      <dt className="font-semibold">{term}</dt>
      <dd className="text-muted-foreground mt-1 [&>p:first-child]:mt-0 [&>p:last-child]:mb-0">
        {children}
      </dd>
    </dl>
  );
}
