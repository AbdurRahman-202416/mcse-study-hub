import type { Metadata } from "next";
import { Suspense } from "react";

import { SearchClient } from "@/components/search/search-client";

export const metadata: Metadata = {
  title: "Search",
  description:
    "Instantly search every chapter, glossary term and exam question.",
};

export default function SearchPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <h1 className="text-3xl font-bold tracking-tight">Search</h1>
      <p className="text-muted-foreground mt-2">
        Chapters, subjects, glossary terms and exam questions — all offline.
      </p>
      <Suspense>
        <SearchClient />
      </Suspense>
    </div>
  );
}
