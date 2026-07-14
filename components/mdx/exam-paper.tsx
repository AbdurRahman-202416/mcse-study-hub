interface ExamPaperProps {
  title: string;
  subjectCode: string;
  year: number;
  timeAllowed: string;
  fullMarks: number;
  instructions: string;
  children: React.ReactNode;
}

/** Faithful rendering of an official question paper. */
export function ExamPaper({
  title,
  subjectCode,
  year,
  timeAllowed,
  fullMarks,
  instructions,
  children,
}: ExamPaperProps) {
  return (
    <article className="bg-card my-8 rounded-lg border-2 p-6 sm:p-8">
      <header className="border-b pb-4 text-center">
        <p className="code-plate text-primary text-sm font-semibold tracking-widest">
          {subjectCode} · {year}
        </p>
        <h3 className="mt-2 text-lg font-bold text-balance">{title}</h3>
        <p className="text-muted-foreground mt-2 text-sm">
          Time — {timeAllowed} · Full marks — {fullMarks}
        </p>
        <p className="text-muted-foreground mt-1 text-xs italic">
          {instructions}
        </p>
      </header>
      <div className="pt-4 [&_ol]:space-y-4">{children}</div>
    </article>
  );
}
