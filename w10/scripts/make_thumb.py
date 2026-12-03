#!/usr/bin/env python3
"""make_thumb.py — miniatura rolki (1080x1920 JPG) z realnej klatki nagrania.

Kadruje dół źródła (bez wypalonego paska z podpisem), skaluje do 9:16,
delikatnie grade'uje i dokłada krótki, mocny napis.
"""
from __future__ import annotations

import os
import subprocess
import sys
from pathlib import Path

from PIL import Image, ImageDraw, ImageFilter, ImageFont

FFMPEG = os.environ.get("FFMPEG_BIN") or "ffmpeg"
OUT_W, OUT_H = 1080, 1920


def grab(video: Path, t: float, out: Path) -> Image.Image:
    subprocess.run([FFMPEG, "-v", "error", "-ss", f"{t}", "-i", str(video),
                    "-frames:v", "1", str(out), "-y"], check=True)
    return Image.open(out).convert("RGB")


def grade(im: Image.Image) -> Image.Image:
    im = im.filter(ImageFilter.UnsharpMask(radius=2, percent=60, threshold=3))
    from PIL import ImageEnhance
    im = ImageEnhance.Contrast(im).enhance(1.07)
    im = ImageEnhance.Color(im).enhance(1.08)
    im = ImageEnhance.Brightness(im).enhance(1.02)
    return im


def vignette(im: Image.Image, strength: float = 0.35) -> Image.Image:
    w, h = im.size
    mask = Image.new("L", (w, h), 0)
    d = ImageDraw.Draw(mask)
    d.ellipse((-w * 0.28, -h * 0.18, w * 1.28, h * 1.18), fill=255)
    mask = mask.filter(ImageFilter.GaussianBlur(160))
    dark = Image.new("RGB", (w, h), (0, 0, 0))
    return Image.composite(im, Image.blend(im, dark, strength), mask)


def text_block(im: Image.Image, font_path: Path, lines, accent=(255, 210, 0)) -> Image.Image:
    d = ImageDraw.Draw(im, "RGBA")
    # dolny gradient dla czytelności
    gh = 820
    grad = Image.new("L", (1, gh), 0)
    for y in range(gh):
        grad.putpixel((0, y), int(205 * (y / (gh - 1)) ** 1.5))
    grad = grad.resize((im.width, gh))
    black = Image.new("RGBA", (im.width, gh), (6, 7, 10, 255))
    im.paste(black, (0, im.height - gh), grad)

    sizes = [128, 118]
    y = im.height - 795
    for i, line in enumerate(lines):
        fs = sizes[i] if i < len(sizes) else 110
        while True:
            font = ImageFont.truetype(str(font_path), fs)
            w = d.textlength(line, font=font)
            if w <= im.width - 110 or fs <= 60:
                break
            fs -= 4
        x = (im.width - w) / 2
        col = accent if i == len(lines) - 1 else (255, 255, 255)
        d.text((x + 5, y + 6), line, font=font, fill=(0, 0, 0, 200))
        d.text((x, y), line, font=font, fill=col + (255,))
        y += int(fs * 1.12)
    return im


def main() -> None:
    src, out = Path(sys.argv[1]), Path(sys.argv[2])
    t = float(sys.argv[3]) if len(sys.argv) > 3 else 6.9
    top = int(sys.argv[4]) if len(sys.argv) > 4 else 0
    zoom = float(os.environ.get("THUMB_ZOOM", "1"))
    focus_y = int(os.environ.get("THUMB_FOCUS_Y", "700"))
    lines = [a for a in sys.argv[5:7] if a] or ["BOISZ SIĘ", "MMA?"]
    if len(lines) == 1:
        lines = [lines[0], ""]
    tmp = Path("/tmp/_thumb_frame.png")
    im = grab(src, t, tmp)
    # 1) odcinamy wypalony pasek/podpis u góry, 2) kadr 9:16, 3) skala 1080x1920
    w_src, h_src = im.size
    crop_h = h_src - top
    crop_w = int(round(crop_h * 9 / 16))
    x0 = (w_src - crop_w) // 2
    im = im.crop((x0, top, x0 + crop_w, h_src)).resize((OUT_W, OUT_H), Image.LANCZOS)
    if zoom > 1.0:                        # opcjonalne zbliżenie na twarz (kadr z 720p)
        ch, cw = int(OUT_H / zoom), int(OUT_W / zoom)
        cy = max(0, min(OUT_H - ch, focus_y - ch // 2))
        cx = max(0, (OUT_W - cw) // 2)
        im = im.crop((cx, cy, cx + cw, cy + ch)).resize((OUT_W, OUT_H), Image.LANCZOS)
    im = vignette(grade(im))
    font_path = Path(__file__).resolve().parent.parent / "fonts" / "Oswald-Bold.ttf"
    im = text_block(im, font_path, [l for l in lines if l])
    out.parent.mkdir(parents=True, exist_ok=True)
    im.save(out, quality=94, optimize=True, progressive=True)
    print("OK →", out, im.size)


if __name__ == "__main__":
    main()
