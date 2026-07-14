import { CircleCheck, CircleX } from "lucide-react";

export function KeyPoints({ children }: { children: React.ReactNode }) {
  return (
    <section className="border-primary/30 bg-primary/[0.03] my-6 rounded-lg border p-4">
      <p className="text-primary mb-2 flex items-center gap-2 font-semibold">
        <CircleCheck className="size-4" aria-hidden />
        Key points
      </p>
      <div className="[&_li]:my-1.5 [&_ul]:my-0 [&_ul]:list-none [&_ul]:pl-0 [&_ul>li]:relative [&_ul>li]:pl-6 [&_ul>li]:before:absolute [&_ul>li]:before:left-0 [&_ul>li]:before:font-semibold [&_ul>li]:before:text-primary [&_ul>li]:before:content-['✓']">
        {children}
      </div>
    </section>
  );
}

export function CommonMistakes({ children }: { children: React.ReactNode }) {
  return (
    <section className="border-destructive/30 bg-destructive/[0.04] my-6 rounded-lg border p-4">
      <p className="text-destructive mb-2 flex items-center gap-2 font-semibold">
        <CircleX className="size-4" aria-hidden />
        Common mistakes
      </p>
      <div className="[&_li]:my-1.5 [&_ul]:my-0 [&_ul]:list-none [&_ul]:pl-0 [&_ul>li]:relative [&_ul>li]:pl-6 [&_ul>li]:before:absolute [&_ul>li]:before:left-0 [&_ul>li]:before:font-semibold [&_ul>li]:before:text-destructive [&_ul>li]:before:content-['✗']">
        {children}
      </div>
    </section>
  );
}
