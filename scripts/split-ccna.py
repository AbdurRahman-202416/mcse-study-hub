#!/usr/bin/env python3
"""Split the extracted CCNA Study Guide text into per-chapter files.

pdftotext separates PDF pages with form-feeds. Each chapter opens on a title
page whose first non-empty line is "Chapter   <Title>" with the chapter number
at the start of a following line (e.g. "1        The following ICND1 exam
topics are covered in this chapter:"). We split on those title pages.
"""
from __future__ import annotations

import re
import sys
from pathlib import Path


def chapter_number(page: str) -> int | None:
    lines = [l.strip() for l in page.strip().splitlines() if l.strip()]
    if not lines or not re.match(r"^Chapter\s{2,}\S", lines[0]):
        return None
    for line in lines[1:4]:
        m = re.match(r"^(\d{1,2})\b", line)
        if m:
            return int(m.group(1))
    return None


def main() -> None:
    full_path = Path(sys.argv[1])
    out_dir = Path(sys.argv[2])
    pages = full_path.read_text(errors="replace").split("\f")

    starts: list[tuple[int, int]] = []  # (page_idx, chapter_no)
    for i, page in enumerate(pages):
        n = chapter_number(page)
        if n is not None and 1 <= n <= 21 and (not starts or n == starts[-1][1] + 1):
            starts.append((i, n))

    if len(starts) != 21:
        print(f"warning: found {len(starts)} chapter starts, expected 21", file=sys.stderr)

    starts.append((len(pages), 99))
    for (begin, n), (end, _) in zip(starts, starts[1:]):
        out = out_dir / f"chapter-{n:02d}.txt"
        out.write_text("\f".join(pages[begin:end]))
        print(f"{out.name}: pdf pages {begin}-{end - 1}")


if __name__ == "__main__":
    main()
