import { BadgeCheck, Bot, Star } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import type { Provenance } from "@/types/content";

const CONFIG: Record<
  Provenance,
  { label: string; icon: typeof BadgeCheck; className: string }
> = {
  official: {
    label: "Official exam",
    icon: BadgeCheck,
    className: "bg-official text-official-foreground border-transparent",
  },
  suggestion: {
    label: "Teacher suggestion",
    icon: Star,
    className: "bg-suggestion text-suggestion-foreground border-transparent",
  },
  practice: {
    label: "AI practice",
    icon: Bot,
    className: "bg-practice text-practice-foreground border-transparent",
  },
};

export function ProvenanceBadge({ provenance }: { provenance: Provenance }) {
  const { label, icon: Icon, className } = CONFIG[provenance];
  return (
    <Badge className={className}>
      <Icon className="size-3" aria-hidden />
      {label}
    </Badge>
  );
}
