/** Optional Bengali clarification, rendered inline in a distinct voice. */
export function Bn({ children }: { children: React.ReactNode }) {
  return (
    <span lang="bn" className="bn-text text-muted-foreground">
      {" "}
      ({children})
    </span>
  );
}
