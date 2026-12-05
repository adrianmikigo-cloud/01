#!/usr/bin/env python3
"""
Temporary painted backgrounds for four locations whose bespoke illustrations
are still in the art queue (shop, library, workshop, playground).

Each one is built from a differently framed, colour-graded crop of a finished
painting so the whole village keeps the same hand-painted look and nothing in
the game is ever empty. Re-running after the real paintings land simply
overwrites these files (see tools/gen_brand.py for the same pattern).
"""
import os

from PIL import Image, ImageEnhance, ImageFilter

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ROOMS = os.path.join(ROOT, "public", "assets", "rooms")
ENV = os.path.join(ROOT, "public", "assets", "environments")


def crop(path, box, tint, size=(1280, 720)):
    im = Image.open(path).convert("RGB")
    w, h = im.size
    x0, y0, x1, y1 = box
    # keep the crop inside the painting and at the 16:9 of the game stage
    x1 = min(x1, w); y1 = min(y1, h)
    bw, bh = x1 - x0, y1 - y0
    target = size[0] / size[1]
    if bw / bh > target:
        bw = int(bh * target)
        x1 = x0 + bw
    else:
        bh = int(bw / target)
        y1 = y0 + bh
    im = im.crop((x0, y0, x1, y1)).resize(size, Image.LANCZOS)
    # unify the temperature a little so the crop reads as its own room
    r, g, b = im.split()
    r = r.point(lambda v: min(255, int(v * tint[0])))
    g = g.point(lambda v: min(255, int(v * tint[1])))
    b = b.point(lambda v: min(255, int(v * tint[2])))
    im = Image.merge("RGB", (r, g, b))
    im = ImageEnhance.Color(im).enhance(1.04)
    im = ImageEnhance.Contrast(im).enhance(1.03)
    # soft vignette keeps the walkable floor readable
    vig = Image.new("L", size, 0)
    from PIL import ImageDraw
    d = ImageDraw.Draw(vig)
    d.ellipse([-size[0] * 0.15, -size[1] * 0.2, size[0] * 1.15, size[1] * 1.2], fill=255)
    vig = vig.filter(ImageFilter.GaussianBlur(60))
    dark = Image.new("RGB", size, (30, 22, 18))
    im = Image.composite(im, Image.blend(im, dark, 0.22), vig)
    return im


JOBS = [
    # (source, crop box, tint, target)
    (os.path.join(ROOMS, "kitchen.webp"), (40, 30, 1360, 766), (1.04, 1.0, 0.94),
     os.path.join(ENV, "shop.webp")),
    (os.path.join(ROOMS, "livingroom.webp"), (520, 80, 1340, 766), (1.0, 0.99, 1.03),
     os.path.join(ENV, "library.webp")),
    (os.path.join(ROOMS, "garage.webp"), (280, 30, 1240, 766), (1.02, 0.99, 0.97),
     os.path.join(ENV, "workshop.webp")),
    (os.path.join(ENV, "park.webp"), (420, 40, 1160, 456), (1.03, 1.02, 0.96),
     os.path.join(ENV, "playground.webp")),
]

if __name__ == "__main__":
    for src, box, tint, dst in JOBS:
        im = crop(src, box, tint)
        im.save(dst, "WEBP", quality=88, method=5)
        print("wrote", os.path.relpath(dst, ROOT), im.size)
