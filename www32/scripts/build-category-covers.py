#!/usr/bin/env python3
"""Generuje okładki „keyframe panorama” dla kategorii wydarzeń KOCIEWIE LIVE.

Dla każdej kategorii wybierane są różne zdjęcia wydarzeń z jej zakresu
(po zdjęciach, nie plakatach). Powstają trzy warianty:

  keyframe-label — 2–3 panoramiczne kadry obok siebie + pas z nazwą kategorii,
  cover-label    — jeden kadr pełnoekranowy + gradient i napis,
  cover          — kadr bez tekstu (etykieta nakładana przez CSS).

Wymiary: 1600 × 600 px. Formaty: WebP (quality 78) i AVIF (quality 62).
Uruchomienie: python3 scripts/build-category-covers.py
"""

from __future__ import annotations

import json
import subprocess
import tempfile
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DATA = ROOT / "data"
SRC = ROOT / "assets" / "images" / "jpg"
OUT = ROOT / "assets" / "covers"

WIDTH = 1600
HEIGHT = 600
MARGIN = 4
GAP = 8
POSTER_MARKERS = ("-plakat", "plakat")


def run(command: list[str]) -> None:
    result = subprocess.run(command, stdout=subprocess.PIPE, stderr=subprocess.PIPE, text=True)
    if result.returncode != 0:
        raise RuntimeError(f"{' '.join(command)}\n{result.stderr.strip()}")


def ratio(path: Path) -> float:
    output = subprocess.run(
        ["identify", "-format", "%w %h", str(path)], capture_output=True, text=True
    ).stdout.strip()
    width, height = (int(v) for v in output.split())
    return width / height


def photo_score(path: Path) -> tuple[float, float]:
    name = path.name.lower()
    penalty = 0.0 if any(marker in name for marker in POSTER_MARKERS) else 0.0
    bonus = 0.0 if "panorama" in name else 0.0
    return (penalty + bonus, abs(ratio(path) - 16 / 9))


def pick_photos(category_id: str, limit: int = 3) -> list[Path]:
    events = json.loads((DATA / "events.json").read_text(encoding="utf-8"))
    names = set()
    for event in events:
        if category_id not in event.get("categories", []):
            continue
        names.add(Path(event["image"]["jpg"]).name)
        for item in event.get("gallery", []):
            names.add(Path(item["jpg"]).name)
    candidates = [SRC / name for name in names if (SRC / name).is_file()]
    candidates.sort(key=photo_score)
    return candidates[:limit]


def crop(path: Path, width: int, height: int, target: Path) -> Path:
    run(
        [
            "convert",
            str(path),
            "-auto-orient",
            "-strip",
            "-gravity",
            "center",
            "-crop",
            f"{width}x{height}+0+0",
            "+repage",
            "-quality",
            "95",
            str(target),
        ]
    )
    return target


def label_band(command: list[str], accent: str, label: str, count_text: str, band_y: int) -> None:
    command += [
        "-fill", accent,
        "-draw", f"rectangle {MARGIN},{band_y - 4} {WIDTH - MARGIN},{band_y}",
        "-fill", "#0b0e16",
        "-draw", f"rectangle {MARGIN},{band_y} {WIDTH - MARGIN},{HEIGHT}",
        "-font", "Oswald-SemiBold", "-pointsize", "19", "-fill", accent,
        "-annotate", f"+{MARGIN + 24}+{band_y + 30}", "KATEGORIA",
        "-font", "Oswald-SemiBold", "-pointsize", "56", "-fill", "#ffffff",
        "-annotate", f"+{MARGIN + 24}+{band_y + 92}", label,
        "-font", "Oswald-SemiBold", "-pointsize", "21", "-fill", "#c4b5fd",
        "-annotate", f"+{MARGIN + 24}+{band_y + 158}", count_text,
        "-font", "Oswald-SemiBold", "-pointsize", "18", "-fill", "#ffffff",
        "-gravity", "east", "-annotate", f"+{MARGIN + 24}+{band_y + 158}", "KOCIEWIE LIVE",
    ]


def label_overlay(
    command: list[str],
    accent: str,
    label: str,
    count_text: str | None,
    temp_dir: Path,
) -> None:
    run(["convert", "-size", f"{WIDTH}x220", "gradient:#0b0e1600-#0b0e16FF", str(temp_dir / "grad.png")])
    command += [str(temp_dir / "grad.png"), "-geometry", "+0+380", "-composite"]
    command += [
        "-font", "Oswald-SemiBold", "-pointsize", "19", "-fill", accent,
        "-gravity", "southwest", "-annotate", "+48+20", "KATEGORIA",
        "-font", "Oswald-SemiBold", "-pointsize", "56", "-fill", "#ffffff",
        "-gravity", "southwest", "-annotate", "+48+86", label,
    ]
    brand_y = 196
    if count_text:
        command += [
            "-font", "Oswald-SemiBold", "-pointsize", "21", "-fill", "#c4b5fd",
            "-gravity", "southwest", "-annotate", "+48+150", count_text,
        ]
    else:
        brand_y = 150
    command += [
        "-font", "Oswald-SemiBold", "-pointsize", "18", "-fill", "#ffffff",
        "-gravity", "southwest", "-annotate", f"+48+{brand_y}", "KOCIEWIE LIVE",
    ]


def build(category: dict, photos: list[Path], variant: str, include_count: bool = True) -> Path:
    accent = category.get("color", "#f97316")
    label = (category.get("label") or category["name"]).upper()
    count = category.get("_count", 0)
    count_text = f"{count} {'wydarzeń' if count != 1 else 'wydarzenie'}" if include_count else None
    with tempfile.TemporaryDirectory(prefix="covers-") as temp:
        temp_dir = Path(temp)
        if variant.startswith("keyframe"):
            panel_w = (WIDTH - 2 * MARGIN - (len(photos) - 1) * GAP) // len(photos)
            frame_h = round(panel_w * 9 / 16)
            band_y = MARGIN + frame_h + 28
            layers = []
            for i, photo in enumerate(photos):
                panel = crop(photo, panel_w, frame_h, temp_dir / f"p{i}.png")
                layers.append((panel, MARGIN + i * (panel_w + GAP), 24))
        else:
            panel = crop(photos[0], WIDTH, HEIGHT, temp_dir / "p0.png")
            layers = [(panel, 0, 0)]
            band_y = HEIGHT

        command = ["convert", "-size", f"{WIDTH}x{HEIGHT}", "xc:#0b0e16"]
        for panel_file, x, y in layers:
            command += [str(panel_file), "-geometry", f"+{x}+{y}", "-composite"]

        if variant.endswith("-label"):
            if band_y < HEIGHT:
                label_band(command, accent, label, count_text, band_y)
            else:
                label_overlay(command, accent, label, count_text, temp_dir)

        destination = OUT / category["id"] / f"{category['id']}-{variant}"
        destination.parent.mkdir(parents=True, exist_ok=True)
        run(command + ["-quality", "78", f"{destination}.webp"])
        run(command + ["-quality", "62", f"{destination}.avif"])
        return Path(f"{destination}.webp")


def main() -> int:
    categories = json.loads((DATA / "categories.json").read_text(encoding="utf-8"))
    events = json.loads((DATA / "events.json").read_text(encoding="utf-8"))
    counts: dict[str, int] = {}
    for event in events:
        for category_id in event.get("categories", []):
            counts[category_id] = counts.get(category_id, 0) + 1

    generated = 0
    for category in categories:
        category["_count"] = counts.get(category["id"], 0)
        photos = pick_photos(category["id"])
        if not photos:
            print(f"pominięto {category['id']}: brak zdjęć w assets/images/jpg")
            continue
        variants = ["keyframe-label"] if len(photos) > 1 else []
        variants += ["cover-label", "cover"]
        for variant in variants:
            path = build(category, photos, variant)
            print(f"{category['id']:20} {variant:14} {path.name}  {path.stat().st_size // 1024} KB")
            generated += 2
    print(f"\nGotowe okładki: {generated} pliki (WebP + AVIF)")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
