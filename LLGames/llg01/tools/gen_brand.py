#!/usr/bin/env python3
"""Generates the game logo badge and favicon in the same painted palette."""
import math
import os

from PIL import Image, ImageDraw, ImageFilter

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, "public", "assets", "ui")
os.makedirs(OUT, exist_ok=True)
S = 4
N = 512 * S

INK = (43, 32, 26, 255)


def lerp(a, b, t):
    return tuple(int(a[i] + (b[i] - a[i]) * t) for i in range(4))


def vgrad(img, box, top, bottom):
    x0, y0, x1, y1 = box
    h = max(1, y1 - y0)
    for y in range(y0, y1):
        t = (y - y0) / h
        ImageDraw.Draw(img).line([(x0, y), (x1, y)], fill=lerp(top, bottom, t))


def radial(img, cx, cy, r, inner, outer):
    layer = Image.new("RGBA", img.size, (0, 0, 0, 0))
    d = ImageDraw.Draw(layer)
    steps = 48
    for i in range(steps, 0, -1):
        t = i / steps
        d.ellipse([cx - r * t, cy - r * t, cx + r * t, cy + r * t],
                  fill=lerp(inner, outer, t)[:3] + (int(255 * (1 - t) ** 1.4) if outer[3] else 255,))
    img.alpha_composite(layer)


def main():
    img = Image.new("RGBA", (N, N), (0, 0, 0, 0))
    # rounded-square sky
    mask = Image.new("L", (N, N), 0)
    ImageDraw.Draw(mask).rounded_rectangle([0, 0, N - 1, N - 1], radius=96 * S, fill=255)
    sky = Image.new("RGBA", (N, N), (0, 0, 0, 0))
    vgrad(sky, (0, 0, N, N), (247, 215, 155, 255), (196, 97, 59, 255))
    img.paste(sky, (0, 0), mask)
    d = ImageDraw.Draw(img, "RGBA")

    # sun glow
    glow = Image.new("RGBA", (N, N), (0, 0, 0, 0))
    gd = ImageDraw.Draw(glow)
    gd.ellipse([352 * S - 120 * S, 150 * S - 120 * S, 352 * S + 120 * S, 150 * S + 120 * S], fill=(253, 241, 207, 90))
    glow = glow.filter(ImageFilter.GaussianBlur(18 * S))
    img.alpha_composite(glow)
    d.ellipse([352 * S - 58 * S, 150 * S - 58 * S, 352 * S + 58 * S, 150 * S + 58 * S], fill=(253, 241, 207, 255))

    # clouds
    for cx, cy, rx, ry in ((130, 130, 54, 24), (168, 126, 40, 20), (400, 228, 44, 18)):
        d.ellipse([(cx - rx) * S, (cy - ry) * S, (cx + rx) * S, (cy + ry) * S], fill=(253, 246, 230, 205))

    # hills
    def wave(y, amp, phase, col, bottom):
        pts = []
        for x in range(-10, 523, 6):
            yy = y + amp * math.sin((x + phase) / 88.0) + amp * 0.4 * math.sin((x + phase) / 31.0)
            pts.append((x * S, yy * S))
        pts += [(522 * S, N), (-10 * S, N)]
        d.polygon(pts, fill=col)
        vgrad2 = None

    wave(372, 26, 0, (140, 164, 107, 255), None)
    wave(416, 18, 120, (94, 122, 74, 255), None)

    # cottage
    d.rectangle([176 * S, 232 * S, 336 * S, 340 * S], fill=(246, 231, 201, 255), outline=INK, width=7 * S)
    d.polygon([(164 * S, 236 * S), (256 * S, 170 * S), (348 * S, 236 * S)],
              fill=(201, 90, 64, 255), outline=INK)
    for w in range(0, 3):
        pass
    d.line([(164 * S, 236 * S), (256 * S, 170 * S), (348 * S, 236 * S), (164 * S, 236 * S)], fill=INK, width=7 * S, joint="curve")
    d.rectangle([232 * S, 286 * S, 280 * S, 340 * S], fill=(139, 90, 52, 255), outline=INK, width=6 * S)
    d.ellipse([264 * S, 310 * S, 272 * S, 318 * S], fill=(232, 169, 59, 255))
    for x in (192, 288):
        d.rectangle([x * S, 258 * S, (x + 34) * S, 292 * S], fill=(247, 215, 155, 255), outline=INK, width=6 * S)
        d.line([((x + 17) * S, 258 * S), ((x + 17) * S, 292 * S)], fill=(139, 90, 52, 255), width=4 * S)
    d.rectangle([240 * S, 182 * S, 258 * S, 214 * S], fill=(160, 72, 44, 255), outline=INK, width=5 * S)

    # key badge
    cx, cy, r = 256, 408, 62
    d.ellipse([(cx - r) * S, (cy - r) * S, (cx + r) * S, (cy + r) * S], fill=(253, 246, 230, 255), outline=INK, width=8 * S)
    d.ellipse([(cx - r + 12) * S, (cy - r + 12) * S, (cx + r - 12) * S, (cy + r - 12) * S], fill=(243, 219, 168, 255))
    # key shape
    ang = math.radians(-18)
    ca, sa = math.cos(ang), math.sin(ang)

    def rot(px, py):
        return (cx + (px * ca - py * sa)) * S, (cy + (px * sa + py * ca)) * S

    GOLD = (222, 178, 74, 255)
    GOLD_HI = (247, 214, 128, 255)
    # key head (ring) on the left
    hx, hy, hr = -26, -2, 20
    pts = []
    for i in range(48):
        a = i / 48 * math.tau
        pts.append(rot(hx + math.cos(a) * hr, hy + math.sin(a) * hr))
    d.polygon(pts, fill=GOLD)
    d.line(pts + [pts[0]], fill=INK, width=5 * S, joint="curve")
    hole = []
    for i in range(40):
        a = i / 40 * math.tau
        hole.append(rot(hx + math.cos(a) * 8, hy + math.sin(a) * 8))
    d.polygon(hole, fill=(253, 246, 230, 255))
    d.line(hole + [hole[0]], fill=INK, width=4 * S, joint="curve")
    # shaft
    shaft = [rot(-8, -7), rot(44, -7), rot(44, 7), rot(-8, 7)]
    d.polygon(shaft, fill=GOLD)
    d.line(shaft + [shaft[0]], fill=INK, width=5 * S, joint="curve")
    # teeth pointing down
    for tx, tw in ((18, 11), (34, 11)):
        tooth = [rot(tx, 6), rot(tx + tw, 6), rot(tx + tw, 20), rot(tx, 20)]
        d.polygon(tooth, fill=GOLD)
        d.line(tooth + [tooth[0]], fill=INK, width=5 * S, joint="curve")
    # highlight
    d.line([rot(-14, -12), rot(38, -12)], fill=GOLD_HI, width=3 * S)

    # flowers
    for fx, fy, col in ((104, 430, (196, 97, 59, 255)), (404, 446, (167, 148, 196, 255))):
        for i in range(5):
            a = i * math.tau / 5
            d.ellipse([(fx + math.cos(a) * 9 - 7) * S, (fy + math.sin(a) * 9 - 7) * S,
                       (fx + math.cos(a) * 9 + 7) * S, (fy + math.sin(a) * 9 + 7) * S], fill=col)
        d.ellipse([(fx - 5) * S, (fy - 5) * S, (fx + 5) * S, (fy + 5) * S], fill=(247, 215, 155, 255))

    out = img.resize((512, 512), Image.LANCZOS)
    out.save(os.path.join(OUT, "logo.png"))
    out.resize((180, 180), Image.LANCZOS).save(os.path.join(OUT, "logo-180.png"))
    out.resize((64, 64), Image.LANCZOS).save(os.path.join(OUT, "favicon.png"))
    print("logo written")


if __name__ == "__main__":
    main()
