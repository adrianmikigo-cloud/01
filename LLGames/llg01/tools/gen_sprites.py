#!/usr/bin/env python3
"""
Little World Adventure - sprite sheet + item icon generator.

Produces animatable, painterly character sheets (walk / idle / cheer, 4 facing
directions) and 128x128 inventory icons in the game's palette. Everything is
drawn at 4x and downsampled so the edges stay soft and anti-aliased.

Output:
  public/assets/animations/<id>_sheet.png   (8 cols x 4 rows, 128x160 cells)
  public/assets/animations/<id>_sheet.json
  public/assets/items/<item>.png            (128x128)
"""
import json
import math
import os
from PIL import Image, ImageDraw, ImageFilter

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT_ANIM = os.path.join(ROOT, "public", "assets", "animations")
OUT_ITEMS = os.path.join(ROOT, "public", "assets", "items")
os.makedirs(OUT_ANIM, exist_ok=True)
os.makedirs(OUT_ITEMS, exist_ok=True)

S = 4              # supersample factor
CW, CH = 128, 160  # cell size
FRAMES = 8         # 6 walk + idle + cheer

# ---------------------------------------------------------------- palette ----
INK = (43, 32, 26, 255)
SKIN = (242, 195, 155, 255)
SKIN_SH = (214, 160, 121, 255)
CREAM = (246, 231, 201, 255)
HONEY = (232, 169, 59, 255)
HONEY_SH = (196, 133, 36, 255)
TERRA = (196, 97, 59, 255)
TERRA_SH = (160, 72, 44, 255)
SAGE = (140, 164, 107, 255)
SAGE_SH = (104, 128, 78, 255)
TEAL = (39, 77, 76, 255)
WOOD = (139, 90, 52, 255)
RED = (186, 74, 58, 255)
LAV = (167, 148, 196, 255)
LAV_SH = (133, 114, 165, 255)
WHITE = (250, 246, 236, 255)


def sc(c):
    return tuple(c)


def ellipse(d, box, fill, outline=None, width=1):
    d.ellipse([box[0] * S, box[1] * S, box[2] * S, box[3] * S], fill=fill,
              outline=outline, width=int(width * S))


def rect(d, box, fill, outline=None, width=1, radius=0):
    b = [box[0] * S, box[1] * S, box[2] * S, box[3] * S]
    if radius:
        d.rounded_rectangle(b, radius=radius * S, fill=fill, outline=outline,
                            width=int(width * S))
    else:
        d.rectangle(b, fill=fill, outline=outline, width=int(width * S))


def poly(d, pts, fill, outline=None, width=1):
    p = [(x * S, y * S) for x, y in pts]
    d.polygon(p, fill=fill)
    if outline:
        d.line(p + [p[0]], fill=outline, width=int(width * S), joint="curve")


def capsule(d, x1, y1, x2, y2, w1, w2, fill, outline=None, ow=1.0):
    """Tapered limb from (x1,y1) to (x2,y2)."""
    ang = math.atan2(y2 - y1, x2 - x1)
    nx, ny = -math.sin(ang), math.cos(ang)
    pts = [
        (x1 + nx * w1, y1 + ny * w1),
        (x2 + nx * w2, y2 + ny * w2),
        (x2 - nx * w2, y2 - ny * w2),
        (x1 - nx * w1, y1 - ny * w1),
    ]
    poly(d, pts, fill, outline, ow)
    ellipse(d, (x1 - w1, y1 - w1, x1 + w1, y1 + w1), fill)
    ellipse(d, (x2 - w2, y2 - w2, x2 + w2, y2 + w2), fill)


def shade(img, dirn):
    """Soft directional shading pass - keeps the painterly feel."""
    if dirn == "down":
        grad = Image.new("L", (CW * S, CH * S), 0)
        gd = ImageDraw.Draw(grad)
        for i in range(0, CW * S, 2):
            gd.rectangle([i, 0, i + 2, CH * S], fill=int(46 * (i / (CW * S))))
        dark = Image.new("RGBA", img.size, (40, 26, 22, 255))
        img.paste(dark, (0, 0), grad.point(lambda v: int(v * 0.55)))
    return img


# ------------------------------------------------------------- characters ----
FOOT_Y = 150.0
HIP_Y = 116.0
SHOULDER_Y = 88.0
HEAD_Y = 62.0
CX = 64.0

INK_W = 1.35


def _shadow(dct, cfg=None):
    sh = Image.new("RGBA", (CW * S, CH * S), (0, 0, 0, 0))
    sd = ImageDraw.Draw(sh)
    ellipse(sd, (40, 144, 90, 154), (58, 38, 28, 90))
    sh = sh.filter(ImageFilter.GaussianBlur(2.2 * S))
    dct.im.paste(sh, (0, 0), sh)


def _hair_style(d, cfg, hx, hy, layer="back"):
    hair, hair_sh = cfg["hair"], cfg.get("hair_sh", cfg["hair"])
    style = cfg.get("hair_style", "bob")
    if cfg.get("hat"):
        if layer == "back":
            ellipse(d, (hx - 17, hy - 8, hx - 8, hy + 13), hair, INK, 1.0)
            ellipse(d, (hx + 8, hy - 8, hx + 17, hy + 13), hair, INK, 1.0)
        if cfg["hat"] == "straw":
            ellipse(d, (hx - 28, hy - 19, hx + 28, hy - 1), (226, 200, 138, 255), INK, INK_W)
            ellipse(d, (hx - 28, hy - 19, hx + 28, hy - 9), (238, 216, 160, 255), None)
            ellipse(d, (hx - 16, hy - 29, hx + 16, hy - 4), (212, 184, 118, 255), INK, INK_W)
            rect(d, (hx - 15, hy - 11, hx + 15, hy - 5), TERRA, None)
        else:
            ellipse(d, (hx - 27, hy - 22, hx + 27, hy - 3), (240, 236, 226, 255), INK, INK_W)
            ellipse(d, (hx - 16, hy - 32, hx + 16, hy - 10), (250, 247, 240, 255), INK, INK_W)
            ellipse(d, (hx - 14, hy - 28, hx + 1, hy - 17), (255, 255, 255, 160), None)
        return
    if style == "bald":
        if layer == "back":
            ellipse(d, (hx - 16, hy - 8, hx - 3, hy + 11), hair, INK, 1.0)
            ellipse(d, (hx + 3, hy - 8, hx + 16, hy + 11), hair, INK, 1.0)
            ellipse(d, (hx - 13, hy - 16, hx + 13, hy - 4), hair, None)
        return
    if style == "bob":
        if layer == "back":
            ellipse(d, (hx - 19, hy - 20, hx + 19, hy + 14), hair, INK, INK_W)
        else:
            # fringe sits above the eyes only
            poly(d, [(hx - 19, hy - 18), (hx + 19, hy - 18), (hx + 19, hy - 6),
                     (hx + 8, hy - 3), (hx - 2, hy - 5), (hx - 13, hy - 2), (hx - 19, hy - 6)],
                 hair, INK, INK_W)
            ellipse(d, (hx - 13, hy - 17, hx + 3, hy - 8), hair_sh, None)
            ellipse(d, (hx - 20, hy - 8, hx - 12, hy + 14), hair, INK, 1.0)
            ellipse(d, (hx + 12, hy - 8, hx + 20, hy + 14), hair, INK, 1.0)
    elif style == "curly":
        if layer == "back":
            for a in range(9):
                ang = math.pi * (0.02 + 0.96 * a / 8)
                px = hx - 17 * math.cos(ang)
                py = hy - 4 - 16 * math.sin(ang)
                ellipse(d, (px - 7.5, py - 7.5, px + 7.5, py + 7.5), hair, INK, 1.0)
        else:
            for px, py in ((-12, -15), (-2, -18), (8, -15)):
                ellipse(d, (hx + px - 6, hy + py - 6, hx + px + 6, hy + py + 6), hair, INK, 1.0)
            ellipse(d, (hx - 18, hy - 8, hx - 11, hy + 10), hair, None)
            ellipse(d, (hx + 11, hy - 8, hx + 18, hy + 10), hair, None)
    else:  # short / bun
        if layer == "back":
            ellipse(d, (hx - 17, hy - 19, hx + 17, hy + 8), hair, INK, INK_W)
            if style == "bun":
                ellipse(d, (hx - 9, hy - 30, hx + 9, hy - 14), hair, INK, INK_W)
        else:
            poly(d, [(hx - 17, hy - 17), (hx + 17, hy - 17), (hx + 17, hy - 8),
                     (hx + 6, hy - 5), (hx - 4, hy - 7), (hx - 17, hy - 9)], hair, INK, INK_W)
            ellipse(d, (hx - 12, hy - 16, hx + 2, hy - 9), hair_sh, None)
            ellipse(d, (hx - 18, hy - 7, hx - 11, hy + 11), hair, None)
            ellipse(d, (hx + 11, hy - 7, hx + 18, hy + 11), hair, None)


def _face(d, cfg, dirn, hx, hy):
    if dirn == "up":
        return
    off = {"down": 0.0, "left": -6.0, "right": 6.0}[dirn]
    eyes = (-6.0, 6.0) if dirn == "down" else (off,)
    if cfg.get("glasses"):
        for ex in ((-6.0, 6.0) if dirn == "down" else (off,)):
            ellipse(d, (hx + ex - 5, hy - 5, hx + ex + 5, hy + 4), None, INK, 1.1)
        d.line([((hx + off - 1.6) * S, (hy - 0.6) * S), ((hx + off + 1.6) * S, (hy - 0.6) * S)],
               fill=INK, width=int(1.0 * S))
    for ex in eyes:
        ellipse(d, (hx + ex - 2.8, hy - 1.4, hx + ex + 2.8, hy + 4.6), (58, 88, 86, 255))
        ellipse(d, (hx + ex - 0.8, hy - 0.4, hx + ex + 1.4, hy + 2.0), WHITE)
        ellipse(d, (hx + ex - 2.8, hy - 1.4, hx + ex + 2.8, hy + 4.6), None, INK, 0.7)
    if cfg.get("beard"):
        ellipse(d, (hx + off - 10, hy + 2, hx + off + 10, hy + 16), (236, 232, 224, 255), INK, 1.0)
        d.arc([(hx + off - 6) * S, (hy + 6) * S, (hx + off + 6) * S, (hy + 12) * S], 200, 340,
              fill=(190, 120, 110, 255), width=int(1.4 * S))
    else:
        d.arc([(hx + off - 5.0) * S, (hy + 5) * S, (hx + off + 5.0) * S, (hy + 12) * S], 25, 155,
              fill=INK, width=int(1.2 * S))
    if cfg.get("freckles") and dirn == "down":
        for fx in (-10, -6.5, 6.5, 10):
            ellipse(d, (hx + fx - 1, hy + 3, hx + fx + 1, hy + 5), (206, 138, 112, 255))


def draw_character(d, dirn, frame, cfg):
    walk = frame < 6
    phase = (frame / 6.0) * math.tau if walk else 0.0
    cheer = frame == 7
    bob = -abs(math.sin(phase)) * 2.6 if walk else (math.sin(phase * 2) * 0.8 if frame == 6 else -2.0)
    lean = math.sin(phase) * 1.6 if walk else 0.0
    if cfg.get("short"):
        bob += 8
    hip = HIP_Y + bob
    sh = SHOULDER_Y + bob
    hy = HEAD_Y + bob
    cx = CX + lean * 0.5

    _shadow(d, cfg)
    shirt, shirt_sh = cfg["shirt"], cfg["shirt_sh"]
    pants = cfg["pants"]

    # ---- back limbs
    order = (-1, 1)
    if dirn in ("left", "right"):
        order = (1, -1)
    for side in order:
        p = phase + (0 if side < 0 else math.pi)
        sw = math.sin(p) if walk else 0.0
        if cheer:
            sw = 0.25 * side
        if dirn == "left":
            sw = -sw if side > 0 else sw
        hx_ = cx + side * 6
        ax = hx_ + sw * 11
        ay = FOOT_Y - 5 - abs(sw) * 3
        col = pants if side < 0 else tuple(max(0, c - 14) if i < 3 else c for i, c in enumerate(pants))
        capsule(d, hx_, hip + 2, hx_ + sw * 6, hip + 20, 5.4, 4.8, col, INK, INK_W)
        capsule(d, hx_ + sw * 6, hip + 20, ax, ay - 3, 4.8, 4.0, col, INK, INK_W)
        ellipse(d, (ax - 7, ay - 5, ax + 7, ay + 4), cfg["shoes"], INK, INK_W)
        ellipse(d, (ax - 4, ay - 3, ax + 2, ay), (255, 255, 255, 40), None)

    # ---- torso
    wide = 2 if cfg.get("wide") else 0
    if dirn in ("left", "right"):
        f = 1 if dirn == "right" else -1
        poly(d, [(cx - 16 - wide, sh), (cx + 16 + wide, sh),
                 (cx + 18 + wide, hip + 4), (cx - 18 - wide, hip + 4)], shirt, INK, INK_W)
        poly(d, [(cx + f * 8, sh + 2), (cx + f * 20, sh + 12), (cx + f * 18, hip + 2)], shirt_sh, None)
        if cfg.get("apron"):
            poly(d, [(cx + f * 2, sh + 6), (cx + f * 20, sh + 10), (cx + f * 19, hip + 6),
                     (cx + f * 1, hip + 6)], WHITE, INK, 1.0)
    else:
        poly(d, [(cx - 16 - wide, sh), (cx + 16 + wide, sh),
                 (cx + 19 + wide, hip + 4), (cx - 19 - wide, hip + 4)], shirt, INK, INK_W)
        rect(d, (cx - 2.2, sh + 3, cx + 2.2, hip + 4), shirt_sh, None, radius=1)
        for by in (sh + 7, sh + 15, sh + 23):
            ellipse(d, (cx - 1.8, by - 1.8, cx + 1.8, by + 1.8), cfg["accent"], INK, 0.6)
        # collar
        poly(d, [(cx - 9, sh), (cx, sh + 8), (cx + 9, sh)], cfg.get("collar", shirt_sh), INK, 0.9)
        if cfg.get("apron"):
            poly(d, [(cx - 12, sh + 8), (cx + 12, sh + 8), (cx + 15, hip + 6),
                     (cx - 15, hip + 6)], WHITE, INK, 1.0)
            rect(d, (cx - 15, sh + 8, cx + 15, sh + 11), (226, 218, 202, 255), None)
        if cfg.get("scarf"):
            rect(d, (cx - 13, sh - 1, cx + 13, sh + 6), cfg["scarf"], INK, 0.9, radius=3)
    # hem
    rect(d, (cx - 17 - wide, hip + 1, cx + 17 + wide, hip + 5), cfg.get("hem", shirt_sh), INK, 0.9, radius=2)

    # ---- front limbs
    for side in (1, -1) if dirn in ("left", "right") else (-1, 1):
        p = phase + (0 if side < 0 else math.pi)
        sw = math.sin(p) if walk else 0.0
        s_x, s_y = cx + side * (16 + wide), sh + 7
        if cheer:
            hand_x, hand_y = cx + side * 23, sh - 16
        elif dirn in ("left", "right"):
            hand_x, hand_y = cx + side * 3 + sw * 7, hip - 2 + abs(sw) * 2
        else:
            hand_x, hand_y = cx + side * 21, hip - 1 + sw * 5
        capsule(d, s_x, s_y, hand_x, hand_y, 5.0, 4.0, shirt_sh, INK, INK_W)
        ellipse(d, (hand_x - 4.4, hand_y - 4.4, hand_x + 4.4, hand_y + 4.4), SKIN, INK, INK_W)
        if cfg.get("basket") and side == 1:
            rect(d, (hand_x - 7, hand_y + 2, hand_x + 7, hand_y + 14), (176, 138, 92, 255), INK, 1.0, radius=2)
            d.arc([(hand_x - 7) * S, (hand_y - 3) * S, (hand_x + 7) * S, (hand_y + 7) * S], 180, 360,
                  fill=(196, 158, 108, 255), width=int(1.6 * S))

    # ---- neck + head
    rect(d, (cx - 4.6, sh - 7, cx + 4.6, sh + 2), SKIN_SH, None, radius=2)
    _hair_style(d, cfg, cx, hy, "back")
    ellipse(d, (cx - 16, hy - 15, cx + 16, hy + 15), SKIN, INK, INK_W)
    _hair_style(d, cfg, cx, hy, "front")
    _face(d, cfg, dirn, cx, hy)


PROFILES = {
    "hero": dict(shirt=HONEY, shirt_sh=HONEY_SH, pants=(92, 104, 138, 255),
                 shoes=(186, 74, 58, 255), hair=(168, 83, 44, 255), hair_sh=(196, 108, 62, 255),
                 accent=TEAL, collar=(238, 224, 196, 255), hem=(238, 224, 196, 255),
                 hair_style="bob", freckles=True),
    "granny": dict(shirt=LAV, shirt_sh=LAV_SH, pants=(96, 92, 112, 255),
                   shoes=(112, 84, 66, 255), hair=(228, 226, 220, 255), hair_sh=(244, 242, 238, 255),
                   accent=HONEY, apron=True, hair_style="bun", wide=True),
    "oskar": dict(shirt=(88, 150, 150, 255), shirt_sh=(66, 122, 124, 255), pants=(122, 92, 62, 255),
                  shoes=(70, 54, 44, 255), hair=(104, 96, 88, 255), accent=HONEY, glasses=True,
                  hair_style="bald", collar=(238, 224, 196, 255)),
    "klara": dict(shirt=(246, 240, 228, 255), shirt_sh=(222, 214, 198, 255), pants=(120, 104, 132, 255),
                  shoes=(84, 64, 54, 255), hair=(206, 154, 78, 255), accent=TERRA, apron=True,
                  hat="cap", hair_style="short"),
    "gardener": dict(shirt=(122, 150, 96, 255), shirt_sh=(94, 120, 72, 255), pants=(104, 116, 84, 255),
                     shoes=(78, 62, 46, 255), hair=(140, 108, 70, 255), accent=HONEY, hat="straw",
                     beard=True, hair_style="short", basket=True),
    "child": dict(shirt=(104, 136, 186, 255), shirt_sh=(80, 108, 152, 255), pants=(74, 82, 104, 255),
                  shoes=(186, 74, 58, 255), hair=(84, 58, 46, 255), accent=HONEY, short=True,
                  hair_style="curly", collar=(240, 236, 226, 255)),
}


def build_sheet(sheet_id, cfg):
    img = Image.new("RGBA", (CW * S * FRAMES, CH * S * 4), (0, 0, 0, 0))
    for row, dirn in enumerate(("down", "up", "left", "right")):
        for col in range(FRAMES):
            cell = Image.new("RGBA", (CW * S, CH * S), (0, 0, 0, 0))
            d = ImageDraw.Draw(cell, "RGBA")
            d.im = cell
            draw_character(d, dirn, col, cfg)
            cell = cell.filter(ImageFilter.GaussianBlur(0.5))
            img.alpha_composite(cell, (col * CW * S, row * CH * S))
    img = img.resize((CW * FRAMES, CH * 4), Image.LANCZOS)
    path = os.path.join(OUT_ANIM, f"{sheet_id}_sheet.png")
    img.save(path)
    meta = {
        "image": f"{sheet_id}_sheet.png",
        "frameWidth": CW, "frameHeight": CH,
        "directions": ["down", "up", "left", "right"],
        "frames": ["walk0", "walk1", "walk2", "walk3", "walk4", "walk5", "idle", "cheer"],
        "walk": [0, 1, 2, 3, 4, 5], "idle": 6, "cheer": 7,
    }
    with open(os.path.join(OUT_ANIM, f"{sheet_id}_sheet.json"), "w") as f:
        json.dump(meta, f, indent=2)
    print("sheet", path, img.size)


# ------------------------------------------------------------------ icons ----
def icon_key(bg=False):
    return "key"


def make_icon(name, draw_fn):
    img = Image.new("RGBA", (128 * S, 128 * S), (0, 0, 0, 0))
    d = ImageDraw.Draw(img, "RGBA")
    d.im = img
    draw_fn(d)
    img = img.filter(ImageFilter.GaussianBlur(0.7)).resize((128, 128), Image.LANCZOS)
    img.save(os.path.join(OUT_ITEMS, f"{name}.png"))
    print("icon", name)


def _paper(d, box, col=CREAM):
    rect(d, box, col, INK, 1.0, radius=3)


def ic_note(d):
    _paper(d, (24, 18, 104, 110))
    for y in (38, 50, 62, 74, 86):
        rect(d, (34, y, 94 - (12 if y == 86 else 0), y + 4), (196, 168, 132, 255), None, radius=2)
    rect(d, (34, 26, 62, 32), TERRA, None, radius=2)


def ic_photo(d):
    _paper(d, (18, 24, 110, 104), (250, 244, 228, 255))
    rect(d, (26, 32, 102, 88), (150, 180, 170, 255), None)
    ellipse(d, (72, 40, 88, 56), (240, 200, 90, 255))
    poly(d, [(26, 88), (54, 56), (78, 88)], SAGE, None)
    poly(d, [(58, 88), (84, 62), (102, 88)], SAGE_SH, None)
    rect(d, (44, 96, 84, 99), (200, 180, 150, 255), None, radius=1)


def ic_coin(d):
    ellipse(d, (22, 22, 106, 106), HONEY, INK, 1.4)
    ellipse(d, (30, 30, 98, 98), (248, 205, 106, 255), None)
    ellipse(d, (46, 46, 82, 82), HONEY_SH, None)
    for a in range(8):
        ang = a * math.pi / 4
        poly(d, [(64 + math.cos(ang) * 20, 64 + math.sin(ang) * 20),
                 (64 + math.cos(ang + 0.35) * 26, 64 + math.sin(ang + 0.35) * 26),
                 (64 + math.cos(ang - 0.35) * 26, 64 + math.sin(ang - 0.35) * 26)], (248, 205, 106, 255))


def ic_map(d):
    _paper(d, (12, 24, 116, 104), (244, 230, 198, 255))
    poly(d, [(12, 24), (44, 34), (12, 104)], (222, 204, 164, 255))
    poly(d, [(116, 24), (84, 34), (116, 104)], (222, 204, 164, 255))
    d.line([(40*S, 40*S), (66*S, 78*S), (92*S, 52*S)], fill=TERRA, width=int(3 * S), joint="curve")
    ellipse(d, (86, 44, 100, 58), RED, INK, 1.0)
    ellipse(d, (88, 46, 98, 56), WHITE)


def ic_book(d):
    poly(d, [(20, 28), (64, 36), (64, 104), (20, 96)], (150, 74, 62, 255), INK, 1.3)
    poly(d, [(108, 28), (64, 36), (64, 104), (108, 96)], (168, 86, 70, 255), INK, 1.3)
    for y in (48, 60, 72, 84):
        rect(d, (28, y, 56, y + 3), (228, 200, 160, 255), None, radius=1)
    rect(d, (24, 30, 30, 98), TEAL, None)


def ic_tin(d):
    rect(d, (24, 40, 104, 104), (150, 120, 96, 255), INK, 1.3, radius=5)
    rect(d, (24, 40, 104, 64), (176, 146, 118, 255), INK, 1.0, radius=4)
    rect(d, (34, 68, 94, 72), (196, 168, 136, 255), None, radius=2)
    ellipse(d, (44, 78, 84, 94), HONEY, INK, 0.8)
    rect(d, (56, 82, 72, 88), HONEY_SH, None, radius=2)


def ic_magnet(d):
    d.arc([24 * S, 24 * S, 104 * S, 104 * S], 0, 180, fill=RED, width=int(16 * S))
    rect(d, (24, 64, 40, 92), RED, INK, 1.0, radius=3)
    rect(d, (88, 64, 104, 92), RED, INK, 1.0, radius=3)
    rect(d, (24, 84, 40, 94), (200, 200, 208, 255), INK, 0.8, radius=2)
    rect(d, (88, 84, 104, 94), (200, 200, 208, 255), INK, 0.8, radius=2)


def ic_flashlight(d):
    poly(d, [(28, 46), (74, 40), (80, 88), (34, 94)], (86, 106, 126, 255), INK, 1.3)
    rect(d, (78, 34, 100, 94), (132, 152, 168, 255), INK, 1.3, radius=6)
    ellipse(d, (88, 44, 106, 84), (250, 232, 160, 255), INK, 1.0)
    rect(d, (38, 54, 70, 60), HONEY, None, radius=2)


def ic_battery(d):
    rect(d, (32, 30, 96, 104), (70, 92, 92, 255), INK, 1.3, radius=6)
    rect(d, (32, 30, 96, 52), HONEY, None, radius=5)
    rect(d, (56, 22, 72, 32), (180, 180, 176, 255), INK, 1.0, radius=2)
    poly(d, [(72, 48), (56, 76), (68, 76), (58, 96), (80, 66), (68, 66)], WHITE)


def ic_button(d):
    ellipse(d, (26, 26, 102, 102), TERRA, INK, 1.4)
    ellipse(d, (34, 34, 94, 94), (214, 120, 80, 255), None)
    for p in ((52, 52), (76, 52), (52, 76), (76, 76)):
        ellipse(d, (p[0] - 5, p[1] - 5, p[0] + 5, p[1] + 5), TEAL)
        d.line([((p[0] - 4)*S, (p[1] - 4)*S), ((p[0] + 4)*S, (p[1] + 4)*S)], fill=CREAM, width=int(1.4 * S))


def ic_screwdriver(d):
    poly(d, [(52, 30), (70, 34), (64, 76), (48, 74)], HONEY, INK, 1.2)
    capsule(d, 56, 74, 58, 108, 4.0, 2.2, (176, 182, 190, 255), INK, 1.0)
    rect(d, (48, 30, 72, 38), HONEY_SH, None, radius=2)


def ic_crowbar(d):
    capsule(d, 40, 104, 88, 32, 5.0, 4.0, (150, 156, 166, 255), INK, 1.0)
    poly(d, [(86, 30), (102, 20), (106, 30), (94, 40)], (150, 156, 166, 255), INK, 1.0)


def ic_bread(d):
    ellipse(d, (20, 34, 108, 106), (196, 142, 74, 255), INK, 1.4)
    for x in (40, 58, 76, 92):
        d.arc([(x - 8) * S, 42 * S, (x + 8) * S, 72 * S], 250, 290, fill=(232, 190, 128, 255), width=int(3 * S))
    ellipse(d, (30, 44, 98, 74), (216, 166, 96, 120), None)


def ic_acorn(d):
    ellipse(d, (34, 44, 94, 108), (176, 118, 66, 255), INK, 1.4)
    d.arc([34 * S, 30 * S, 94 * S, 80 * S], 180, 360, fill=(128, 88, 54, 255), width=int(24 * S))
    rect(d, (60, 22, 68, 36), (104, 74, 44, 255), None, radius=2)


def ic_diary(d):
    rect(d, (22, 20, 104, 108), TEAL, INK, 1.4, radius=5)
    rect(d, (22, 20, 34, 108), (58, 104, 102, 255), None, radius=3)
    rect(d, (44, 40, 92, 46), CREAM, None, radius=2)
    rect(d, (44, 54, 84, 59), CREAM, None, radius=2)
    ellipse(d, (72, 70, 96, 94), HONEY, INK, 0.8)
    rect(d, (76, 78, 92, 82), HONEY_SH, None, radius=2)


def ic_gear(d):
    ellipse(d, (34, 34, 94, 94), (176, 152, 96, 255), INK, 1.4)
    for a in range(8):
        ang = a * math.pi / 4
        rect(d, (64 + math.cos(ang) * 28 - 8, 64 + math.sin(ang) * 28 - 8,
                 64 + math.cos(ang) * 28 + 8, 64 + math.sin(ang) * 28 + 8), (176, 152, 96, 255), INK, 1.0, radius=3)
    ellipse(d, (52, 52, 76, 76), (120, 100, 62, 255), INK, 1.0)


def ic_paper_clip(d):
    d.arc([34 * S, 28 * S, 92 * S, 104 * S], 200, 20, fill=(160, 166, 176, 255), width=int(8 * S))
    d.arc([44 * S, 40 * S, 78 * S, 92 * S], 210, 10, fill=(190, 196, 206, 255), width=int(6 * S))


def ic_cheese(d):
    poly(d, [(20, 92), (108, 92), (108, 60), (60, 40)], (238, 196, 96, 255), INK, 1.4)
    for p in ((44, 80, 9), (72, 76, 11), (94, 70, 7)):
        ellipse(d, (p[0] - p[2], p[1] - p[2], p[0] + p[2], p[1] + p[2]), (206, 160, 62, 255), INK, 0.8)


def ic_apple(d):
    ellipse(d, (26, 34, 100, 108), (188, 70, 58, 255), INK, 1.4)
    ellipse(d, (40, 44, 70, 74), (226, 128, 108, 150), None)
    rect(d, (62, 20, 68, 40), (104, 74, 44, 255), None, radius=2)
    ellipse(d, (66, 26, 96, 44), SAGE, INK, 1.0)


def ic_candle(d):
    rect(d, (48, 44, 80, 104), CREAM, INK, 1.2, radius=4)
    for x in (58, 70):
        rect(d, (x, 52, x + 4, 66), (222, 196, 158, 255), None, radius=2)
    poly(d, [(64, 18), (74, 38), (64, 46), (54, 38)], (250, 200, 70, 255), INK, 1.0)
    ellipse(d, (60, 32, 68, 44), (255, 240, 180, 255))


def ic_stamp(d):
    rect(d, (20, 48, 108, 96), (214, 160, 120, 255), INK, 1.2, radius=4)
    rect(d, (20, 48, 108, 64), (166, 124, 92, 255), None, radius=3)
    ellipse(d, (46, 28, 82, 64), (150, 104, 76, 255), INK, 1.2)
    rect(d, (52, 60, 76, 84), (176, 128, 96, 255), None, radius=2)


def ic_leaf(d):
    poly(d, [(64, 18), (104, 62), (64, 108), (24, 62)], SAGE, INK, 1.3)
    d.line([(64*S, 24*S), (64*S, 104*S)], fill=SAGE_SH, width=int(2 * S))
    for i in range(3):
        y = 44 + i * 18
        d.line([(64*S, y*S), ((88 - i * 6)*S, (y - 10)*S)], fill=SAGE_SH, width=int(1.4 * S))
        d.line([(64*S, y*S), ((40 + i * 6)*S, (y - 10)*S)], fill=SAGE_SH, width=int(1.4 * S))


def ic_mail(d):
    rect(d, (18, 40, 110, 96), (240, 232, 212, 255), INK, 1.3, radius=4)
    d.line([(18*S, 42*S), (64*S, 74*S), (110*S, 42*S)], fill=(200, 176, 140, 255), width=int(3 * S), joint="curve")
    ellipse(d, (82, 74, 106, 96), TERRA, INK, 1.0)
    rect(d, (88, 82, 100, 86), CREAM, None, radius=1)


def ic_lens(d):
    ellipse(d, (24, 24, 96, 96), (170, 200, 210, 170), INK, 1.4)
    ellipse(d, (36, 36, 70, 66), (250, 252, 255, 190), None)
    capsule(d, 84, 84, 108, 108, 9, 7, HONEY, INK, 1.2)


def ic_feather(d):
    poly(d, [(64, 16), (88, 52), (70, 96), (56, 96), (44, 54)], (232, 220, 236, 255), INK, 1.2)
    d.line([(64*S, 20*S), (62*S, 112*S)], fill=(176, 160, 190, 255), width=int(2 * S))
    for i in range(4):
        y = 40 + i * 14
        d.line([(64*S, y*S), ((82 - i * 3)*S, (y + 8)*S)], fill=(196, 182, 210, 255), width=int(1.2 * S))


def ic_glue(d):
    rect(d, (36, 34, 92, 108), (230, 210, 168, 255), INK, 1.3, radius=5)
    poly(d, [(52, 34), (76, 34), (78, 18), (50, 18)], (196, 150, 84, 255), INK, 1.2)
    rect(d, (44, 56, 84, 88), TERRA, None, radius=3)
    rect(d, (50, 64, 78, 68), CREAM, None, radius=2)


def ic_ribbon(d):
    d.arc([16 * S, 24 * S, 72 * S, 90 * S], 40, 320, fill=TERRA, width=int(12 * S))
    d.arc([56 * S, 24 * S, 112 * S, 90 * S], 220, 140, fill=TERRA, width=int(12 * S))
    ellipse(d, (54, 52, 74, 72), TERRA_SH, INK, 1.0)
    poly(d, [(58, 70), (42, 112), (56, 104)], TERRA, INK, 1.0)
    poly(d, [(70, 70), (86, 112), (72, 104)], TERRA, INK, 1.0)


ICONS = {
    "key": ic_note,  # placeholder replaced below
}


def draw_key(d, brass=True):
    col = (222, 178, 74, 255) if brass else (170, 178, 188, 255)
    col_sh = (186, 142, 52, 255) if brass else (136, 144, 154, 255)
    ellipse(d, (20, 30, 72, 82), col, INK, 1.5)
    ellipse(d, (34, 44, 58, 68), (0, 0, 0, 0), INK, 1.3)
    capsule(d, 64, 56, 104, 56, 7, 7, col, INK, 1.4)
    rect(d, (94, 56, 104, 78), col, INK, 1.2, radius=2)
    rect(d, (82, 56, 92, 74), col, INK, 1.2, radius=2)
    ellipse(d, (28, 38, 44, 54), (250, 226, 150, 120), None)
    rect(d, (98, 62, 104, 70), col_sh, None)


def ic_key(d):
    draw_key(d, True)


def ic_tin_key(d):
    draw_key(d, False)


def main():
    for sid, prof in PROFILES.items():
        build_sheet(sid, prof)
    for name, fn in {
        "note": ic_note, "photo": ic_photo, "coin": ic_coin, "map": ic_map, "book": ic_book,
        "tin": ic_tin, "magnet": ic_magnet, "flashlight": ic_flashlight, "battery": ic_battery,
        "button": ic_button, "screwdriver": ic_screwdriver, "crowbar": ic_crowbar, "bread": ic_bread,
        "acorn": ic_acorn, "diary": ic_diary, "gear": ic_gear, "paperclip": ic_paper_clip,
        "cheese": ic_cheese, "apple": ic_apple, "candle": ic_candle, "stamp": ic_stamp,
        "leaf": ic_leaf, "mail": ic_mail, "lens": ic_lens, "feather": ic_feather, "glue": ic_glue,
        "ribbon": ic_ribbon, "key": ic_key, "tin_key": ic_tin_key,
    }.items():
        make_icon(name, fn)


if __name__ == "__main__":
    main()
