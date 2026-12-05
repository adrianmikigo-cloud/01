"""Prepare 3840x2160 UHD (16:9) deliverables from 16:9 master renders.

1. auto-detect and trim uniform letterbox/pillow borders
   (plus the rounded-corner paper artifacts on the hand-drawn piece)
2. lossless-feeling upscale to 3840x2160 (Lanczos + unsharp / local contrast)
3. save PNG (and JPEG q=95 for web use)
"""
import cv2
import numpy as np
from pathlib import Path

TARGET_W, TARGET_H = 3840, 2160
SRC = Path("/home/user/01/WARSAW_4K_STYLES")


def detect_border(img):
    """Return (left, right, top, bottom) crop insets for a uniform frame."""
    h, w = img.shape[:2]
    gray = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY).astype(np.float32)

    # sample the outer 3 px ring as the "paper/letterbox" colour reference
    ring = np.concatenate([
        gray[:3].ravel(), gray[-3:].ravel(),
        gray[:, :3].ravel(), gray[:, -3:].ravel(),
    ])
    ref = float(np.median(ring))

    # per-row / per-column deviation from the reference colour
    row_dev = np.abs(gray - ref).mean(axis=1)
    col_dev = np.abs(gray - ref).mean(axis=0)

    thr = 3.0  # mean absolute deviation in 8-bit levels

    def first_content(dev):
        idx = np.where(dev > thr)[0]
        return int(idx[0]) if idx.size else 0

    def last_content(dev):
        idx = np.where(dev > thr)[0]
        return int(idx[-1]) if idx.size else len(dev) - 1

    top = first_content(row_dev)
    bottom = h - 1 - last_content(row_dev)
    left = first_content(col_dev)
    right = w - 1 - last_content(col_dev)
    # never trim more than 12 % of a side
    lim_v, lim_h = int(h * 0.12), int(w * 0.12)
    return (min(left, lim_h), min(right, lim_h), min(top, lim_v), min(bottom, lim_v))


def inpaint_corner_paper(img, pad=14, radius_corners=90):
    """Repair residue from rounded paper corners on the illustrated piece."""
    h, w = img.shape[:2]
    corners = [(0, 0), (w - 1, 0), (0, h - 1), (w - 1, h - 1)]
    mask = np.zeros((h, w), np.uint8)
    yy, xx = np.mgrid[0:h, 0:w]
    for cx, cy in corners:
        d = np.sqrt((xx - cx) ** 2 + (yy - cy) ** 2)
        mask[d < radius_corners] = 255
    return cv2.inpaint(img, mask, 12, cv2.INPAINT_TELEA)


def upscale(img):
    h, w = img.shape[:2]
    # aspect-preserving fit, then a max 0.6 % crop-fill instead of any stretch
    scale = max(TARGET_W / w, TARGET_H / h)
    nw, nh = round(w * scale), round(h * scale)
    up = cv2.resize(img, (nw, nh), interpolation=cv2.INTER_LANCZOS4)

    # centre crop to exact 16:9 UHD (sub-percent trim, never a stretch)
    x0 = (nw - TARGET_W) // 2
    y0 = (nh - TARGET_H) // 2
    up = up[y0:y0 + TARGET_H, x0:x0 + TARGET_W]

    # detail reconstruction: mild local contrast + unsharp on the L channel
    lab = cv2.cvtColor(up, cv2.COLOR_BGR2LAB)
    l, a, b = cv2.split(lab)
    l = l.astype(np.float32)

    blur_big = cv2.GaussianBlur(l, (0, 0), 3.0)
    l = cv2.addWeighted(l, 1.18, blur_big, -0.18, 0)          # local contrast
    blur_small = cv2.GaussianBlur(l, (0, 0), 1.1)
    l = cv2.addWeighted(l, 1.32, blur_small, -0.32, 0)       # edge acutance

    l = np.clip(l, 0, 255).astype(np.uint8)
    out = cv2.cvtColor(cv2.merge([l, a, b]), cv2.COLOR_LAB2BGR)
    return out


def main():
    jobs = [
        ("01_ORIGINAL_PHOTOREALISTIC_4K.png", False),
        ("02_JAPANESE_ANIME_4K.png", False),
        ("03_HAND_DRAWN_ILLUSTRATION_4K.png", True),
        ("04_STYLIZED_3D_ANIMATION_4K.png", False),
    ]
    for name, illustrated in jobs:
        path = SRC / name
        img = cv2.imread(str(path), cv2.IMREAD_COLOR)
        print(f"{name}: in {img.shape[1]}x{img.shape[0]}")
        l, r, t, b = detect_border(img)
        print(f"   border trim L{l} R{r} T{t} B{b}")
        img = img[t:img.shape[0] - b, l:img.shape[1] - r]
        if illustrated:
            img = inpaint_corner_paper(img, radius_corners=110)
        out = upscale(img)
        big = SRC / name.replace(".png", "_3840x2160.png")
        cv2.imwrite(str(big), out, [cv2.IMWRITE_PNG_COMPRESSION, 6])
        cv2.imwrite(str(SRC / name.replace(".png", "_3840x2160.jpg")), out,
                    [cv2.IMWRITE_JPEG_QUALITY, 95])
        print(f"   out {out.shape[1]}x{out.shape[0]}")


if __name__ == "__main__":
    main()
