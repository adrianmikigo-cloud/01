#!/usr/bin/env bash
# Generuje miniatury plansz 4K (512×384, JPEG) do galerii na plansze.html.
# Miniatury są osobnymi plikami — pliki 4K pozostają bez zmian.
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/../../.." && pwd)"
SRC="$ROOT/assets/generated/boards"
DST="$ROOT/assets/generated/boards-thumbs"
mkdir -p "$DST"

for file in "$SRC"/*-4k-left.jpg; do
  [ -e "$file" ] || continue
  base="$(basename "$file" -4k-left.jpg)"
  convert "$file" -resize 512x384! -strip -quality 82 "$DST/${base}-thumb.jpg"
done

echo "Miniatury: $(find "$DST" -name '*-thumb.jpg' | wc -l)"
