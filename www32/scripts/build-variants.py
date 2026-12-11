#!/usr/bin/env python3
"""Generuje responsywne warianty zdjęć i plakatów portalu KOCIEWIE LIVE.

Pliki źródłowe w assets/images i assets/posters pozostają nietknięte. Skrypt
tworzy:

  assets/thumbs/<images|posters>/<format>/<nazwa>.<ext>   — max 512 px,
  assets/large/<images|posters>/<format>/<nazwa>.<ext>   — max 1024 px,
  assets/panorama/images/<format>/<nazwa>.<ext>          — kadr 16:9 (tylko
                                                          zdjęcia, bez plakatów).

Dla każdego źródła generowane są trzy formaty: JPEG, WebP i AVIF. Wariant
„large” nigdy nie powiększa zdjęcia (używa flagi `>` w resize), więc dla
mniejszych plików powstaje kopia w tej samej rozdzielczości. Kadr panoramiczny
jest przycinany w rozdzielczości źródła — bez upscalingu.

Uruchomienie:
    python3 scripts/build-variants.py
"""

from __future__ import annotations

import argparse
import os
import shutil
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
ASSETS = ROOT / "assets"
BASES = ("images", "posters")
FORMATS = ("jpg", "webp", "avif")
PANORAMA_RATIO = 16 / 9
PANORAMA_MIN_RATIO = 1.15

# Jakość wg tieru. AVIF i tak jest najlżejszy; wartości są konserwatywne,
# aby miniatury nie miały pozornego „plasticznego” pogłębienia.
QUALITY = {
    "thumbs": {"jpg": 72, "webp": 75, "avif": 60},
    "large": {"jpg": 82, "webp": 80, "avif": 65},
    "panorama": {"jpg": 78, "webp": 80, "avif": 65},
}
WIDTH = {"thumbs": 512, "large": 1024}

CONVERT = os.environ.get("IMAGEMAGICK_CONVERT") or shutil.which("convert") or "convert"


def log(message: str) -> None:
    print(message, flush=True)


def run(command: list[str]) -> str:
    result = subprocess.run(
        command,
        stdout=subprocess.PIPE,
        stderr=subprocess.PIPE,
        text=True,
    )
    if result.returncode != 0:
        raise RuntimeError(
            f"Polecenie nie powiodło się ({result.returncode}): {' '.join(command)}\n"
            f"{result.stderr.strip()}"
        )
    return result.stdout.strip()


def source_paths(base: str, fmt: str) -> list[Path]:
    folder = ASSETS / base / fmt
    if not folder.exists():
        return []
    return sorted(folder.glob(f"*.{fmt}"))


def dimensions(path: Path) -> tuple[int, int]:
    """Szerokość i wysokość po uwzględnieniu orientacji EXIF."""
    output = run([CONVERT, str(path), "-auto-orient", "-format", "%w %h", "info:"])
    width, height = output.split()
    return int(width), int(height)


def output_path(tier: str, base: str, fmt: str, name: str) -> Path:
    return ASSETS / tier / base / fmt / f"{name}.{fmt}"


def resize_args(tier: str) -> list[str]:
    return ["-resize", f"{WIDTH[tier]}x{WIDTH[tier]}>"]


def crop_args(width: int, height: int) -> tuple[list[str], int, int]:
    """Oblicza prostokąt 16:9 i offset środka kadru."""
    if width / height > PANORAMA_RATIO:
        crop_h = height
        crop_w = max(1, round(height * PANORAMA_RATIO))
        x = (width - crop_w) // 2
        y = 0
    else:
        crop_w = width
        crop_h = max(1, round(width / PANORAMA_RATIO))
        x = 0
        y = (height - crop_h) // 2
    return ["-gravity", "center", "-crop", f"{crop_w}x{crop_h}+{x}+{y}"], crop_w, crop_h


def build_tier(tier: str, base: str, fmt: str, name: str, source: Path) -> Path:
    destination = output_path(tier, base, fmt, name)
    destination.parent.mkdir(parents=True, exist_ok=True)
    quality = QUALITY[tier][fmt]
    if tier == "panorama":
        width, height = dimensions(source)
        if width / height < PANORAMA_MIN_RATIO:
            return None
        extra, crop_w, crop_h = crop_args(width, height)
        log(f"  panorama: {name}.{fmt} ({crop_w}x{crop_h})")
    else:
        extra = resize_args(tier)
        log(f"  {tier}: {name}.{fmt}")
    run(
        [
            CONVERT,
            str(source),
            "-auto-orient",
            "-strip",
            *extra,
            "-quality",
            str(quality),
            str(destination),
        ]
    )
    return destination


def main() -> int:
    parser = argparse.ArgumentParser(description="Generuj warianty miniatur, większe i panoramiczne.")
    parser.add_argument(
        "--tier",
        choices=("thumbs", "large", "panorama", "all"),
        default="all",
        help="Pokazuje tylko wybrany zestaw (domyślnie: all).",
    )
    parser.add_argument(
        "--quiet",
        action="store_true",
        help="Nie wypisuj nazw pojedynczych plików.",
    )
    args = parser.parse_args()

    if not Path(CONVERT).exists() and not shutil.which(CONVERT):
        log(f"Błąd: nie znaleziono ImageMagick (convert). Ustaw IMAGEMAGICK_CONVERT.", file=sys.stderr)
        return 1

    tiers = ("thumbs", "large", "panorama") if args.tier == "all" else (args.tier,)
    total = 0
    skipped = 0

    for base in BASES:
        names = sorted({path.stem for fmt in FORMATS for path in source_paths(base, fmt)})
        for name in names:
            for tier in tiers:
                if tier == "panorama" and base != "images":
                    continue
                for fmt in FORMATS:
                    source = ASSETS / base / fmt / f"{name}.{fmt}"
                    if not source.exists():
                        continue
                    if not args.quiet:
                        log(f"{base}/{name}")
                    try:
                        result = build_tier(tier, base, fmt, name, source)
                    except RuntimeError as error:
                        log(str(error), file=sys.stderr)
                        return 1
                    if result is None:
                        skipped += 1
                    else:
                        total += 1

    log(f"\nGotowe warianty: {total}")
    if skipped:
        log(f"Pominięte (kadr pionowy lub brak pliku): {skipped}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
