import { NotebookPen } from "lucide-react";

/** Condensed revision summary — what to re-read the night before the exam. */
export function RevisionBox({ children }: { children: React.ReactNode }) {
  return (
    <section className="border-primary bg-card my-8 rounded-lg border-2 border-dashed p-5">
      <p className="text-primary mb-2 flex items-center gap-2 font-semibold">
        <NotebookPen className="size-4" aria-hidden />
        Quick revision
      </p>
      <div className="text-[0.95em] [&>p:first-child]:mt-0 [&>p:last-child]:mb-0">
        {children}
      </div>
    </section>
  );
}
