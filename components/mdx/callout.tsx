import {
  AlertTriangle,
  GraduationCap,
  Info,
  Lightbulb,
  StickyNote,
} from "lucide-react";

import { cn } from "@/lib/utils";

const VARIANTS = {
  info: {
    icon: Info,
    label: "Info",
    className: "border-chart-3/40 bg-chart-3/5 [&_svg]:text-chart-3",
  },
  tip: {
    icon: Lightbulb,
    label: "Tip",
    className: "border-official/40 bg-official/5 [&_svg]:text-official",
  },
  warning: {
    icon: AlertTriangle,
    label: "Warning",
    className: "border-suggestion/50 bg-suggestion/10 [&_svg]:text-suggestion",
  },
  note: {
    icon: StickyNote,
    label: "Note",
    className: "border-border bg-muted/50 [&_svg]:text-muted-foreground",
  },
  exam: {
    icon: GraduationCap,
    label: "Exam tip",
    className: "border-primary/40 bg-primary/5 [&_svg]:text-primary",
  },
} as const;

interface CalloutProps {
  variant?: keyof typeof VARIANTS;
  title?: string;
  children: React.ReactNode;
}

export function Callout({ variant = "info", title, children }: CalloutProps) {
  const v = VARIANTS[variant];
  const Icon = v.icon;
  return (
    <aside
      role="note"
      className={cn("my-6 rounded-lg border p-4 text-[0.95em]", v.className)}
    >
      <p className="mb-1.5 flex items-center gap-2 font-semibold">
        <Icon className="size-4 shrink-0" aria-hidden />
        {title ?? v.label}
      </p>
      <div className="[&>p:first-child]:mt-0 [&>p:last-child]:mb-0">
        {children}
      </div>
    </aside>
  );
}

export function ExamTip({ children, title }: { children: React.ReactNode; title?: string }) {
  return (
    <Callout variant="exam" title={title}>
      {children}
    </Callout>
  );
}
