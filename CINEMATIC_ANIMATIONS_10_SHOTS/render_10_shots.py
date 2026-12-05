#!/usr/bin/env python3
"""
Render 10 cinematic 1920x1080 16:9 24fps MP4 clips from the Warsaw City Centre
source photograph, plus start/end frames, contact sheet, prompts.json, and settings.json.
"""
import json
import os
import shutil
import subprocess
from pathlib import Path

import imageio_ffmpeg
import numpy as np
from PIL import Image, ImageDraw, ImageEnhance, ImageFilter, ImageFont

ROOT = Path(__file__).resolve().parent.parent
OUT_DIR = Path(__file__).resolve().parent
FRAMES_DIR = OUT_DIR / "frames"
FRAMES_DIR.mkdir(parents=True, exist_ok=True)

SOURCE_ORIG = ROOT / "WARSAW_4K_STYLES" / "00_SOURCE_original.jpg"
SOURCE_4K = ROOT / "WARSAW_4K_STYLES" / "01_ORIGINAL_PHOTOREALISTIC_4K.png"

FFMPEG = imageio_ffmpeg.get_ffmpeg_exe()
W, H = 1920, 1080
FPS = 24
DURATION = 7.0
NUM_FRAMES = int(FPS * DURATION)  # 168 frames


def ease_in_out_cubic(t: float) -> float:
    if t < 0.5:
        return 4.0 * t * t * t
    return 1.0 - pow(-2.0 * t + 2.0, 3) / 2.0


def lerp(a: float, b: float, t: float) -> float:
    return a + (b - a) * t


def crop_and_resize(img: Image.Image, cx: float, cy: float, vw: float, vh: float) -> Image.Image:
    """
    Crop normalized rect centered at (cx, cy) with normalized size (vw, vh)
    and resize to (W, H) using Lanczos.
    """
    iw, ih = img.size
    x0 = (cx - vw / 2.0) * iw
    y0 = (cy - vh / 2.0) * ih
    x1 = (cx + vw / 2.0) * iw
    y1 = (cy + vh / 2.0) * ih
    # Clamp to image bounds
    if x0 < 0:
        x1 -= x0
        x0 = 0
    if y0 < 0:
        y1 -= y0
        y0 = 0
    if x1 > iw:
        x0 -= (x1 - iw)
        x1 = iw
    if y1 > ih:
        y0 -= (y1 - ih)
        y1 = ih
    x0, y0 = max(0.0, x0), max(0.0, y0)
    x1, y1 = min(float(iw), x1), min(float(ih), y1)
    return img.crop((x0, y0, x1, y1)).resize((W, H), Image.Resampling.LANCZOS)


def apply_cinema_grade(img: Image.Image, contrast: float = 1.06, color: float = 1.05, vignette: float = 0.18) -> Image.Image:
    img = ImageEnhance.Contrast(img).enhance(contrast)
    img = ImageEnhance.Color(img).enhance(color)
    if vignette > 0:
        arr = np.asarray(img, dtype=np.float32)
        yy, xx = np.mgrid[0:H, 0:W]
        nx = (xx - W / 2.0) / (W / 2.0)
        ny = (yy - H / 2.0) / (H / 2.0)
        r2 = nx * nx + ny * ny
        mask = np.clip(1.0 - vignette * (r2 ** 1.3), 0.55, 1.0)[..., None]
        arr = np.clip(arr * mask, 0, 255).astype(np.uint8)
        img = Image.fromarray(arr)
    return img


def render_clip(name: str, frame_fn, total_frames: int = NUM_FRAMES) -> dict:
    out_path = OUT_DIR / name
    cmd = [
        FFMPEG, "-y",
        "-f", "rawvideo",
        "-vcodec", "rawvideo",
        "-s", f"{W}x{H}",
        "-pix_fmt", "rgb24",
        "-r", str(FPS),
        "-i", "-",
        "-c:v", "libx264",
        "-preset", "medium",
        "-crf", "18",
        "-pix_fmt", "yuv420p",
        "-movflags", "+faststart",
        str(out_path),
    ]
    proc = subprocess.Popen(cmd, stdin=subprocess.PIPE, stdout=subprocess.DEVNULL, stderr=subprocess.PIPE)
    stem = name.replace(".mp4", "")
    mid_frame = None
    for i in range(total_frames):
        t = i / (total_frames - 1)
        frame = frame_fn(t)
        if frame.size != (W, H):
            frame = frame.resize((W, H), Image.Resampling.LANCZOS)
        if i == 0:
            frame.save(FRAMES_DIR / f"{stem}_start.jpg", quality=92)
        elif i == total_frames // 2:
            mid_frame = frame.copy()
        elif i == total_frames - 1:
            frame.save(FRAMES_DIR / f"{stem}_end.jpg", quality=92)
        proc.stdin.write(frame.tobytes())
    proc.stdin.close()
    stderr = proc.stderr.read().decode("utf-8", errors="replace")
    rc = proc.wait()
    if rc != 0:
        raise RuntimeError(f"ffmpeg failed for {name}: {stderr}")
    size_mb = out_path.stat().st_size / (1024 * 1024)
    print(f"Rendered {name} ({size_mb:.2f} MB)", flush=True)
    return {"file": name, "size_mb": round(size_mb, 2), "mid_frame": mid_frame}


def main():
    shutil.copy2(SOURCE_ORIG, OUT_DIR / "00_SOURCE_original.jpg")
    master = Image.open(SOURCE_4K).convert("RGB")
    # master is 3840x2160 (16:9)

    shots_meta = [
        {
            "id": "01",
            "file": "01_SLOW_CINEMATIC_ZOOM_IN.mp4",
            "title": "Slow Cinematic Zoom In",
            "prompt": "Wide aerial view of Warsaw city centre slowly zooming in toward the Palace of Culture and Science facade.",
            "fn": lambda t: crop_and_resize(master, lerp(0.50, 0.74, ease_in_out_cubic(t)), lerp(0.50, 0.42, ease_in_out_cubic(t)), lerp(1.0, 0.46, ease_in_out_cubic(t)), lerp(1.0, 0.46, ease_in_out_cubic(t))),
        },
        {
            "id": "02",
            "file": "02_EXTREME_DETAIL_ZOOM.mp4",
            "title": "Extreme Detail Zoom",
            "prompt": "Full Palace of Culture and Science zooming in to an extreme close-up of the clock tower and spire.",
            "fn": lambda t: crop_and_resize(master, lerp(0.75, 0.765, ease_in_out_cubic(t)), lerp(0.36, 0.145, ease_in_out_cubic(t)), lerp(0.56, 0.16, ease_in_out_cubic(t)), lerp(0.56, 0.16, ease_in_out_cubic(t))),
        },
        {
            "id": "03",
            "file": "03_CINEMATIC_CROP_IN.mp4",
            "title": "Cinematic Crop In",
            "prompt": "Progressive framing crop from the entire Warsaw skyline until the Palace of Culture and Science dominates the screen.",
            "fn": lambda t: crop_and_resize(master, lerp(0.50, 0.73, ease_in_out_cubic(t)), lerp(0.50, 0.39, ease_in_out_cubic(t)), lerp(1.0, 0.52, ease_in_out_cubic(t)), lerp(1.0, 0.52, ease_in_out_cubic(t))),
        },
        {
            "id": "04",
            "file": "04_DOLLY_IN_CAMERA.mp4",
            "title": "Dolly In Camera Movement",
            "prompt": "Smooth forward dolly-in toward Zlota 44 and the Palace of Culture and Science across Plac Defilad.",
            "fn": lambda t: crop_and_resize(master, lerp(0.54, 0.62, ease_in_out_cubic(t)), lerp(0.54, 0.44, ease_in_out_cubic(t)), lerp(0.92, 0.48, ease_in_out_cubic(t)), lerp(0.92, 0.48, ease_in_out_cubic(t))),
        },
        {
            "id": "05",
            "file": "05_CINEMATIC_PAN.mp4",
            "title": "Cinematic Pan",
            "prompt": "Horizontal pan from Zlote Tarasy and Warsaw Centralna across Zlota 44, settling on the Palace of Culture and Science.",
            "fn": lambda t: crop_and_resize(master, lerp(0.28, 0.72, ease_in_out_cubic(t)), lerp(0.52, 0.44, ease_in_out_cubic(t)), 0.56, 0.56),
        },
        {
            "id": "06",
            "file": "06_TILT_UP.mp4",
            "title": "Tilt Up",
            "prompt": "Start at the lower neoclassical colonnade and plaza, smoothly tilting up to the clock tower and spire.",
            "fn": lambda t: crop_and_resize(master, lerp(0.70, 0.75, ease_in_out_cubic(t)), lerp(0.72, 0.25, ease_in_out_cubic(t)), 0.48, 0.48),
        },
        {
            "id": "07",
            "file": "07_WINDOW_FOCUS.mp4",
            "title": "Window Focus",
            "prompt": "Transition from a wide architectural view into a close-up of the upper facade windows and clock faces.",
            "fn": lambda t: crop_and_resize(master, lerp(0.65, 0.755, ease_in_out_cubic(t)), lerp(0.45, 0.28, ease_in_out_cubic(t)), lerp(0.85, 0.24, ease_in_out_cubic(t)), lerp(0.85, 0.24, ease_in_out_cubic(t))),
        },
        {
            "id": "08",
            "file": "08_2_5D_PARALLAX.mp4",
            "title": "2.5D Parallax Animation",
            "prompt": "Multi-layer 2.5D depth parallax separating foreground plaza, midground buildings, and background sky.",
            "fn": None,  # handled specially below
        },
        {
            "id": "09",
            "file": "09_CINEMATIC_REVEAL.mp4",
            "title": "Cinematic Reveal",
            "prompt": "Lateral camera reveal moving across foreground trees and plaza to reveal the Palace of Culture and Science.",
            "fn": lambda t: crop_and_resize(master, lerp(0.32, 0.70, ease_in_out_cubic(t)), lerp(0.62, 0.42, ease_in_out_cubic(t)), lerp(0.62, 0.54, ease_in_out_cubic(t)), lerp(0.62, 0.54, ease_in_out_cubic(t))),
        },
        {
            "id": "10",
            "file": "10_FINAL_HERO_SHOT.mp4",
            "title": "Final Hero Shot",
            "prompt": "Premium cinematic push-in toward the Palace of Culture and Science with subtle vignette and cinematic color grading.",
            "fn": lambda t: apply_cinema_grade(crop_and_resize(master, lerp(0.55, 0.73, ease_in_out_cubic(t)), lerp(0.50, 0.40, ease_in_out_cubic(t)), lerp(0.95, 0.50, ease_in_out_cubic(t)), lerp(0.95, 0.50, ease_in_out_cubic(t))), contrast=1.08, color=1.07, vignette=0.22),
        },
    ]

    # Build 2.5D parallax function for shot 08 using depth-banded horizontal/scale motion
    def parallax_frame(t: float) -> Image.Image:
        e = ease_in_out_cubic(t)
        # Background (sky + distant skyline): slow shift
        bg = crop_and_resize(master, lerp(0.52, 0.56, e), lerp(0.46, 0.44, e), lerp(0.88, 0.80, e), lerp(0.88, 0.80, e))
        # Midground (buildings): medium shift
        mid = crop_and_resize(master, lerp(0.51, 0.59, e), lerp(0.48, 0.45, e), lerp(0.86, 0.74, e), lerp(0.86, 0.74, e))
        # Foreground (lower plaza & trees): faster shift
        fg = crop_and_resize(master, lerp(0.49, 0.63, e), lerp(0.52, 0.48, e), lerp(0.84, 0.68, e), lerp(0.84, 0.68, e))

        # Smooth vertical alpha masks: top 35% bg, middle 35% mid, bottom 30% fg
        yy = np.linspace(0, 1, H, dtype=np.float32)[:, None, None]
        w_fg = np.clip((yy - 0.62) / 0.18, 0.0, 1.0)
        w_bg = np.clip((0.36 - yy) / 0.16, 0.0, 1.0)
        w_mid = np.clip(1.0 - w_fg - w_bg, 0.0, 1.0)

        arr = (
            np.asarray(bg, dtype=np.float32) * w_bg
            + np.asarray(mid, dtype=np.float32) * w_mid
            + np.asarray(fg, dtype=np.float32) * w_fg
        )
        return Image.fromarray(np.clip(arr, 0, 255).astype(np.uint8))

    shots_meta[7]["fn"] = parallax_frame

    results = []
    for s in shots_meta:
        res = render_clip(s["file"], s["fn"])
        results.append((s, res))

    # Build 5x2 contact sheet
    thumb_w, thumb_h = 640, 360
    sheet = Image.new("RGB", (thumb_w * 5, thumb_h * 2), (16, 18, 22))
    draw = ImageDraw.Draw(sheet)
    for idx, (s, res) in enumerate(results):
        col = idx % 5
        row = idx // 5
        thumb = res["mid_frame"].resize((thumb_w, thumb_h), Image.Resampling.LANCZOS)
        sheet.paste(thumb, (col * thumb_w, row * thumb_h))
        draw.rectangle([col * thumb_w + 8, row * thumb_h + 8, col * thumb_w + 300, row * thumb_h + 36], fill=(10, 12, 16))
        draw.text((col * thumb_w + 14, row * thumb_h + 14), f"{s['id']} - {s['title']}", fill=(245, 245, 245))
    sheet.save(OUT_DIR / "CONTACT_SHEET.jpg", quality=92)
    print("Saved CONTACT_SHEET.jpg")

    # Save prompts.json and settings.json
    prompts_data = [{"id": s["id"], "file": s["file"], "title": s["title"], "prompt": s["prompt"]} for s in shots_meta]
    (OUT_DIR / "prompts.json").write_text(json.dumps(prompts_data, indent=2) + "\n")

    settings_data = {
        "source_original": "WARSAW_4K_STYLES/00_SOURCE_original.jpg",
        "source_4k_master": "WARSAW_4K_STYLES/01_ORIGINAL_PHOTOREALISTIC_4K.png",
        "resolution": f"{W}x{H}",
        "aspect_ratio": "16:9",
        "fps": FPS,
        "duration_seconds": DURATION,
        "frames_per_clip": NUM_FRAMES,
        "codec": "libx264",
        "pixel_format": "yuv420p",
        "crf": 18,
        "easing": "cubic_ease_in_out",
        "total_clips": len(shots_meta),
    }
    (OUT_DIR / "settings.json").write_text(json.dumps(settings_data, indent=2) + "\n")
    print("All 10 clips and metadata generated successfully.")


if __name__ == "__main__":
    main()
