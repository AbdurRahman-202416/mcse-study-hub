import { ProvenanceBadge } from "@/components/mdx/provenance-badge";
import type { Provenance } from "@/types/content";

interface QuestionCardProps {
  provenance: Provenance;
  marks?: number;
  source?: string;
  children: React.ReactNode;
}

export function QuestionCard({
  provenance,
  marks,
  source,
  children,
}: QuestionCardProps) {
  return (
    <div className="bg-card my-4 rounded-lg border p-4">
      <div className="mb-2 flex flex-wrap items-center gap-2">
        <ProvenanceBadge provenance={provenance} />
        {marks !== undefined && (
          <span className="text-muted-foreground font-mono text-xs">
            {marks} marks
          </span>
        )}
        {source && (
          <span className="text-muted-foreground text-xs">{source}</span>
        )}
      </div>
      <div className="[&>p:first-child]:mt-0 [&>p:last-child]:mb-0">
        {children}
      </div>
    </div>
  );
}
