import Link from "next/link";
import { BookX } from "lucide-react";

import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="flex flex-col items-center gap-4 px-4 py-24 text-center">
      <BookX className="text-muted-foreground/50 size-10" aria-hidden />
      <h1 className="text-2xl font-bold">Page not found</h1>
      <p className="text-muted-foreground max-w-sm">
        This chapter doesn’t exist — maybe the link is old, or the content
        hasn’t been generated yet.
      </p>
      <div className="mt-2 flex gap-2">
        <Button asChild>
          <Link href="/">Go to dashboard</Link>
        </Button>
        <Button asChild variant="outline">
          <Link href="/search/">Search instead</Link>
        </Button>
      </div>
    </div>
  );
}
