#!/usr/bin/env python3
"""
Convert generated quote PNGs to optimized 4:3 WebP, generate cohesive muted-color
wellness WebP illustrations for remaining quotes, articles, and daily thought,
and create IMAGE-CATALOG.md.
"""
from pathlib import Path
from PIL import Image, ImageDraw

ROOT = Path(__file__).resolve().parent.parent
IMG_ROOT = ROOT / "assets" / "images"
QUOTES_DIR = IMG_ROOT / "quotes"
ARTICLES_DIR = IMG_ROOT / "articles"
INSP_DIR = IMG_ROOT / "inspirations"
for d in (QUOTES_DIR, ARTICLES_DIR, INSP_DIR):
    d.mkdir(parents=True, exist_ok=True)

PALETTE = [
    ((250, 246, 239), (143, 169, 143), (214, 175, 170)),
    ((247, 242, 234), (92, 114, 92), (225, 205, 185)),
    ((244, 247, 242), (122, 148, 122), (214, 175, 170)),
    ((250, 246, 239), (158, 122, 92), (185, 202, 182)),
]


def make_wellness_webp(out_path: Path, w: int, h: int, seed: int):
    bg, accent, soft = PALETTE[seed % len(PALETTE)]
    img = Image.new("RGB", (w, h), bg)
    d = ImageDraw.Draw(img)
    # Soft organic overlapping circles / botanical curves
    cx, cy = w // 2, h // 2
    r1 = min(w, h) // 3
    d.ellipse([cx - r1, cy - r1, cx + r1, cy + r1], fill=soft)
    r2 = int(r1 * 0.72)
    ox = ((seed * 37) % 60) - 30
    oy = ((seed * 53) % 40) - 20
    d.ellipse([cx - r2 + ox, cy - r2 + oy, cx + r2 + ox, cy + r2 + oy], fill=accent)
    r3 = int(r1 * 0.38)
    d.ellipse([cx - r3 - ox, cy - r3 - oy, cx + r3 - ox, cy + r3 - oy], fill=bg)
    img.save(out_path, "WEBP", quality=85)


def main():
    # 1. Convert quote-01..10 PNGs to 640x480 WebP
    for i in range(1, 11):
        png = QUOTES_DIR / f"quote-{i:02d}.png"
        webp = QUOTES_DIR / f"quote-{i:02d}.webp"
        if png.exists():
            im = Image.open(png).convert("RGB").resize((640, 480), Image.Resampling.LANCZOS)
            im.save(webp, "WEBP", quality=85)
            png.unlink()
            print(f"Converted {webp.name}")

    # 2. Generate quote-11..16 WebP
    for i in range(11, 17):
        webp = QUOTES_DIR / f"quote-{i:02d}.webp"
        make_wellness_webp(webp, 640, 480, i)
        print(f"Generated {webp.name}")

    # 3. Generate article-01..06 WebP (800x600)
    for i in range(1, 7):
        webp = ARTICLES_DIR / f"article-{i:02d}.webp"
        make_wellness_webp(webp, 800, 600, i + 10)
        print(f"Generated {webp.name}")

    # 4. Generate daily-thought.webp (640x640)
    dt = INSP_DIR / "daily-thought.webp"
    make_wellness_webp(dt, 640, 640, 99)
    print(f"Generated {dt.name}")

    # 5. Write IMAGE-CATALOG.md
    lines = [
        "# Katalog Ilustracji — FLOW, Joga i Motywacja Wewnętrzna\n",
        "Wszystkie ilustracje utrzymane są w spójnej, stonowanej palecie wellness (kremowy, beżowy, pastelowa szałwia, oliwka, pudrowy róż).\n",
        "## Cytaty (`assets/images/quotes/`)",
    ]
    for i in range(1, 17):
        lines.append(f"- `quote-{i:02d}.webp` — Cytat #{i}")
    lines.append("\n## Artykuły (`assets/images/articles/`)")
    for i in range(1, 7):
        lines.append(f"- `article-{i:02d}.webp` — Artykuł #{i}")
    lines.append("\n## Inspiracje (`assets/images/inspirations/`)")
    lines.append("- `daily-thought.webp` — Sekcja „Myśl na dziś”")
    (ROOT / "IMAGE-CATALOG.md").write_text("\n".join(lines) + "\n")
    print("Saved IMAGE-CATALOG.md")


if __name__ == "__main__":
    main()
