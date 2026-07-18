import Link from "next/link";

export function Footer() {
  return (
    <footer className="text-muted-foreground mt-auto border-t py-8 text-sm">
      <div className="mx-auto grid grid-cols-1 max-w-7xl gap-4 px-4 sm:flex sm:items-start sm:justify-between">
        <div className="max-w-xl">
          <p className="code-plate text-foreground font-semibold">MCSE·Hub</p>
          <p className="mt-1">
            Independent study companion for the National University (Bangladesh)
            Master of CSE program. Not an official university publication.
            Official exam questions are transcribed from real NU papers;
            AI-generated practice material is always labeled.
          </p>
        </div>
        <nav aria-label="Footer" className="flex gap-4">
          <Link href="/about/" className="hover:text-foreground">
            About &amp; sources
          </Link>
          <Link href="/bookmarks/" className="hover:text-foreground">
            Bookmarks
          </Link>
        </nav>
      </div>
    </footer>
  );
}
