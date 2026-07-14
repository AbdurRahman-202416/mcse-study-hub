#!/usr/bin/env bash
# Extracts study-source text from the PDFs in the parent MCSE folder into sources/.
# sources/ is gitignored: the extracts derive from copyrighted / unpublished materials.
# Requires: poppler (pdftotext).
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
PDF_DIR="$ROOT/.."
OUT="$ROOT/sources"

mkdir -p "$OUT/dss" "$OUT/ccna"

pdftotext -layout "$PDF_DIR/DOC-20250813-WA0021..pdf" "$OUT/dss/notes.txt"
pdftotext -layout "$PDF_DIR/DSS-sugestions-2025-final.pdf" "$OUT/dss/suggestions-2025.txt"
pdftotext -layout "$PDF_DIR/Master's in Computer Science and Engineering Syllabus 2021-2022 12.05.2019_pub_date_03072019.pdf" "$OUT/syllabus.txt"

# Full CCNA text, then split per book chapter with the companion python script.
pdftotext -layout "$PDF_DIR/CCNA Routing and Switching Study Guide - Todd Lammle.pdf" "$OUT/ccna/full.txt"
python3 "$ROOT/scripts/split-ccna.py" "$OUT/ccna/full.txt" "$OUT/ccna"

echo "Done. Extracted to $OUT"
