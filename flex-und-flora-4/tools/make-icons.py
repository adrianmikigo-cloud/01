#!/usr/bin/env python3
"""Generate PWA PNG icons (192 / 512 / 512-maskable) from assets/favicon.svg geometry.

The SVG cannot be rasterised in every environment (no rsvg/cairo), so the icon is
re-drawn with the exact same coordinates on an 8x supersampled canvas and downscaled
with Lanczos. Dev-only tool:

    pip install pillow
    python3 tools/make-icons.py
"""

from pathlib import Path

from PIL import Image, ImageDraw

ASSETS = Path(__file__).resolve().parent.parent / "assets"
SS = 8          # supersampling factor of the 64x64 source grid
S = 64 * SS     # canvas size before downscale

BG = "#F8F1DA"
BLUE = "#2563EB"
GREEN = "#1F8A5B"
RED = "#D9483B"
YELLOW = "#EAB308"
WHITE = (255, 255, 255, 242)  # white @ 0.95 opacity, flattened look

# 5-point star outline from the SVG path (viewBox units)
STAR = [
    (44.0, 34.0), (45.8, 37.6), (49.8, 38.2), (46.9, 41.0), (47.6, 45.0),
    (44.0, 43.1), (40.4, 45.0), (41.1, 41.0), (38.2, 38.2), (42.2, 37.6),
]


def draw_icon(scale: float = 1.0, bleed_bg: bool = False) -> Image.Image:
    """Draw the book icon. scale < 1 shrinks the artwork (used for maskable safe zone)."""
    img = Image.new("RGBA", (S, S), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)

    off = 32 * (1 - scale)  # keeps the artwork centred when scaled down

    def b(xy):  # viewBox units -> canvas px
        return [(v * scale + off) * SS for v in xy]

    if bleed_bg:
        d.rectangle([0, 0, S, S], fill=BG)
    else:
        d.rounded_rectangle(b([0, 0, 64, 64]), radius=16 * scale * SS, fill=BG)

    # book covers
    d.rounded_rectangle(b([10, 13, 32, 51]), radius=4 * scale * SS, fill=BLUE)
    d.rounded_rectangle(b([32, 13, 54, 51]), radius=4 * scale * SS, fill=GREEN)
    # pages (white, rounded on the outer edge)
    d.rounded_rectangle(b([12, 17, 28, 47]), radius=2 * scale * SS, fill=WHITE)
    d.rounded_rectangle(b([36, 17, 52, 47]), radius=2 * scale * SS, fill=WHITE)
    # spine
    d.rectangle(b([30, 13, 34, 51]), fill=RED)

    # text lines
    lw = int(round(2.5 * scale * SS))
    for (x1, y1, x2, y2), col in (
        ((16, 24, 25, 24), BLUE),
        ((16, 30, 25, 30), BLUE),
        ((16, 36, 22, 36), BLUE),
        ((39, 24, 48, 24), GREEN),
        ((39, 30, 48, 30), GREEN),
    ):
        d.line(b([x1, y1]) + b([x2, y2]), fill=col, width=lw, joint="curve")

    # star
    d.polygon([c for pt in STAR for c in b(list(pt))], fill=YELLOW)
    return img


def save(img: Image.Image, size: int, name: str) -> None:
    out = img.resize((size, size), Image.LANCZOS).convert("RGBA")
    out.save(ASSETS / name, "PNG", optimize=True)
    print(f"wrote assets/{name} ({size}x{size})")


def main() -> None:
    ASSETS.mkdir(parents=True, exist_ok=True)
    save(draw_icon(scale=1.0), 192, "icon-192.png")
    save(draw_icon(scale=1.0), 512, "icon-512.png")
    # maskable: artwork shrunk into the 80 % safe zone on a full-bleed background
    save(draw_icon(scale=0.72, bleed_bg=True), 512, "icon-maskable-512.png")


if __name__ == "__main__":
    main()
