#!/usr/bin/env python3
"""Kompozycja okładek kategorii z gotowych ilustracji.

Warianty `*-cover` i `*-cover-label` powstają z plików PNG w podanym katalogu
(jeden plik na kategorię, nazwa pliku = identyfikator kategorii). Obraz jest
przycięty do 1600×600, a w wariancie z napisem nakładany jest gradient
i typografia. Warianty `*-keyframe-label` nadal buduje
`build-category-covers.py` ze zdjęć wydarzeń.

Użycie:
    python3 scripts/build-category-art.py /sciezka/do/plikow/png
"""

from __future__ import annotations

import json
import subprocess
import sys
import tempfile
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DATA = ROOT / "data"
OUT = ROOT / "assets" / "covers"
WIDTH = 1600
HEIGHT = 600
FONT = "/home/user/01/g001/BRAND_IDENTITY/TYPOGRAPHY/fonts/Oswald-SemiBold.ttf"


def run(command: list[str]) -> None:
    result = subprocess.run(command, stdout=subprocess.PIPE, stderr=subprocess.PIPE, text=True)
    if result.returncode != 0:
        raise RuntimeError(f"{' '.join(command)}\n{result.stderr.strip()}")


def main() -> int:
    if len(sys.argv) != 2:
        print(__doc__)
        return 2
    source = Path(sys.argv[1])
    categories = {item["id"]: item for item in json.loads((DATA / "categories.json").read_text())}
    for png in sorted(source.glob("*.png")):
        category = categories.get(png.stem)
        if not category:
            print(f"pominięto {png.name}: brak kategorii")
            continue
        accent = category.get("color", "#f97316")
        label = (category.get("label") or category["name"]).upper()
        destination = OUT / category["id"]
        destination.mkdir(parents=True, exist_ok=True)
        with tempfile.TemporaryDirectory(prefix="art-") as temp:
            temp = Path(temp)
            base = temp / "base.png"
            run([
                "convert", str(png), "-auto-orient", "-resize", f"{WIDTH}x{HEIGHT}^",
                "-gravity", "center", "-crop", f"{WIDTH}x{HEIGHT}+0+0", "+repage", str(base),
            ])
            run(["convert", str(base), "-quality", "78", f"{destination}/{category['id']}-cover.webp"])
            run(["convert", str(base), "-quality", "62", f"{destination}/{category['id']}-cover.avif"])
            scrim = temp / "scrim.png"
            run(["convert", "-size", f"{WIDTH}x{HEIGHT}", "gradient:#0b0e1600-#0b0e16FF", str(scrim)])
            command = ["convert", str(base), str(scrim), "-composite"]
            command += ["-font", FONT, "-pointsize", "19", "-fill", accent,
                        "-gravity", "southwest", "-annotate", "+48+20", "KATEGORIA"]
            command += ["-font", FONT, "-pointsize", "56", "-fill", "#ffffff",
                        "-gravity", "southwest", "-annotate", "+48+86", label]
            command += ["-font", FONT, "-pointsize", "18", "-fill", "#ffffff",
                        "-gravity", "southwest", "-annotate", "+48+150", "KOCIEWIE LIVE"]
            run(command + ["-quality", "78", f"{destination}/{category['id']}-cover-label.webp"])
            run(command + ["-quality", "62", f"{destination}/{category['id']}-cover-label.avif"])
            print(f"{category['id']:20} OK")
    return 0


if __name__ == "__main__":
    sys.exit(main())
