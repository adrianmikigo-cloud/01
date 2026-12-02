#!/usr/bin/env python3
"""
Helper ekstraktora metadanych i generatora miniatur dla MULTIMEDIA PORTFOLIO.
Obsługuje:
- Obrazy (JPG, JPEG, PNG, WEBP, GIF, BMP, AVIF, SVG) -> miniatura WebP + wymiary
- Wideo (MP4, WEBM, MOV, M4V) -> klatka podglądowa WebP + czas trwania + rozdzielczość (ffmpeg)
- Audio (MP3, WAV, OGG, M4A, FLAC) -> czas trwania + bitrate + sampleRate + 64-punktowy waveform PCM + okładka WebP
- Dokumenty PDF -> miniatura 1. strony WebP + liczba stron + wymiary (pypdfium2)
- Pliki graficzne PSD -> kompozytowa miniatura WebP + wymiary (ImageMagick convert/identify)
Nie modyfikuje ani nie przenosi oryginalnych plików multimedialnych.
"""

import json
import math
import os
import re
import shutil
import struct
import subprocess
import sys
from pathlib import Path


def get_ffmpeg_bin():
    env_bin = os.environ.get("FFMPEG_BIN")
    if env_bin and os.path.exists(env_bin):
        return env_bin
    sys_bin = shutil.which("ffmpeg")
    if sys_bin:
        return sys_bin
    try:
        import imageio_ffmpeg
        return imageio_ffmpeg.get_ffmpeg_exe()
    except Exception:
        return None


FFMPEG_BIN = get_ffmpeg_bin()
CONVERT_BIN = shutil.which("convert")
IDENTIFY_BIN = shutil.which("identify")

try:
    from PIL import Image, ImageDraw
    HAS_PIL = True
except Exception:
    HAS_PIL = False

try:
    import pypdfium2 as pdfium
    HAS_PDFIUM = True
except Exception:
    HAS_PDFIUM = False

try:
    import mutagen
    HAS_MUTAGEN = True
except Exception:
    HAS_MUTAGEN = False


def save_pil_thumb(img, out_path: Path, max_side: int = 640):
    out_path.parent.mkdir(parents=True, exist_ok=True)
    w, h = img.size
    if w <= 0 or h <= 0:
        return None
    scale = min(1.0, max_side / float(max(w, h)))
    nw = max(1, int(round(w * scale)))
    nh = max(1, int(round(h * scale)))
    if (nw, nh) != (w, h):
        resample = getattr(Image, "Resampling", Image).LANCZOS
        resized = img.resize((nw, nh), resample)
    else:
        resized = img.copy()

    # Zachowaj przezroczystość dla PNG/SVG/WebP, spłaszcz dla CMYK/innych trybów
    if resized.mode not in ("RGB", "RGBA"):
        if "A" in resized.mode or resized.mode == "P":
            resized = resized.convert("RGBA")
        else:
            resized = resized.convert("RGB")

    resized.save(str(out_path), format="WEBP", quality=82, method=4)
    return {"thumbWidth": nw, "thumbHeight": nh}


def parse_svg_dimensions(svg_path: Path):
    try:
        head = svg_path.read_text(encoding="utf-8", errors="ignore")[:4096]
        vb = re.search(r'viewBox=["\']\s*([-\d.]+)[,\s]+([-\d.]+)[,\s]+([\d.]+)[,\s]+([\d.]+)\s*["\']', head, re.I)
        if vb:
            w = float(vb.group(3))
            h = float(vb.group(4))
            if w > 0 and h > 0:
                return int(round(w)), int(round(h))
        wm = re.search(r'\bwidth=["\']([\d.]+)', head, re.I)
        hm = re.search(r'\bheight=["\']([\d.]+)', head, re.I)
        if wm and hm:
            return int(round(float(wm.group(1)))), int(round(float(hm.group(1))))
    except Exception:
        pass
    return 1024, 1024


def probe_ffmpeg_info(src_path: Path):
    if not FFMPEG_BIN:
        return {}
    proc = subprocess.run(
        [FFMPEG_BIN, "-hide_banner", "-i", str(src_path)],
        stdout=subprocess.PIPE,
        stderr=subprocess.PIPE,
        text=True,
    )
    info_text = proc.stderr or ""
    meta = {}
    dur = re.search(r"Duration:\s*(\d+):(\d+):([\d.]+)", info_text)
    if dur:
        secs = int(dur.group(1)) * 3600 + int(dur.group(2)) * 60 + float(dur.group(3))
        meta["duration"] = round(secs, 2)
    br = re.search(r"bitrate:\s*(\d+)\s*kb/s", info_text)
    if br:
        meta["bitrateKbps"] = int(br.group(1))
    vid = re.search(r"Stream #\d+:\d+.*Video:\s*([a-zA-Z0-9_]+).*?,\s*(\d{2,5})x(\d{2,5})", info_text)
    if vid:
        meta["videoCodec"] = vid.group(1)
        meta["width"] = int(vid.group(2))
        meta["height"] = int(vid.group(3))
    fps = re.search(r"([\d.]+)\s*fps", info_text)
    if fps:
        meta["fps"] = round(float(fps.group(1)), 2)
    aud = re.search(r"Stream #\d+:\d+.*Audio:\s*([a-zA-Z0-9_]+),\s*(\d+)\s*Hz,\s*([^,\n]+)", info_text)
    if aud:
        meta["audioCodec"] = aud.group(1)
        meta["sampleRate"] = int(aud.group(2))
        meta["channelsLabel"] = aud.group(3).strip()
    return meta


def extract_audio_waveform(src_path: Path, bars: int = 64):
    if not FFMPEG_BIN:
        return None
    try:
        proc = subprocess.run(
            [
                FFMPEG_BIN,
                "-hide_banner",
                "-loglevel",
                "error",
                "-i",
                str(src_path),
                "-ac",
                "1",
                "-ar",
                "2000",
                "-f",
                "s16le",
                "pipe:1",
            ],
            stdout=subprocess.PIPE,
            stderr=subprocess.PIPE,
            timeout=25,
        )
        pcm = proc.stdout
        total_samples = len(pcm) // 2
        if total_samples < bars:
            return None
        step = max(1, total_samples // bars)
        peaks = []
        for b in range(bars):
            start = b * step * 2
            end = min(len(pcm), (b + 1) * step * 2)
            chunk = pcm[start:end]
            count = len(chunk) // 2
            if count <= 0:
                peaks.append(0.08)
                continue
            # Próbkuj co 4 próbkę dla szybkości
            acc = 0.0
            n = 0
            for idx in range(0, count * 2, 8):
                val = struct.unpack_from("<h", chunk, idx)[0]
                acc += (val / 32768.0) ** 2
                n += 1
            rms = math.sqrt(acc / max(1, n))
            peaks.append(rms)
        mx = max(peaks) if peaks else 1.0
        if mx <= 1e-6:
            mx = 1.0
        return [round(max(0.08, min(1.0, p / mx)), 3) for p in peaks]
    except Exception:
        return None


def render_audio_cover(peaks, out_path: Path, title_hint: str = "AUDIO"):
    if not HAS_PIL:
        return None
    w, h = 640, 360
    img = Image.new("RGB", (w, h), (13, 15, 22))
    draw = ImageDraw.Draw(img)
    # Subtelna siatka studyjna
    for x in range(0, w, 40):
        draw.line([(x, 0), (x, h)], fill=(24, 28, 40), width=1)
    for y in range(0, h, 40):
        draw.line([(0, y), (w, y)], fill=(24, 28, 40), width=1)

    pts = peaks or [0.35] * 64
    n = len(pts)
    margin_x = 48
    avail_w = w - margin_x * 2
    bar_step = avail_w / float(n)
    bar_w = max(3, int(bar_step * 0.58))
    mid_y = h // 2
    max_half = int(h * 0.34)

    for idx, amp in enumerate(pts):
        cx = int(margin_x + idx * bar_step)
        bh = max(4, int(amp * max_half))
        # Gradient od fioletu/błękitu po ciepły bursztyn
        t = idx / max(1, n - 1)
        r = int(92 + t * 155)
        g = int(118 + (1.0 - abs(t - 0.5) * 2) * 85)
        b = int(245 - t * 120)
        draw.rounded_rectangle(
            [cx, mid_y - bh, cx + bar_w, mid_y + bh],
            radius=2,
            fill=(r, g, b),
        )

    out_path.parent.mkdir(parents=True, exist_ok=True)
    img.save(str(out_path), format="WEBP", quality=84)
    return {"thumbWidth": w, "thumbHeight": h}


def process_item(item, thumb_dir: Path):
    src = Path(item["absPath"])
    ext = item["ext"].lower()
    kind = item["mediaType"]
    thumb_id = item["id"]
    out_webp = thumb_dir / f"{thumb_id}.webp"
    result = {
        "id": thumb_id,
        "metadata": {},
        "thumbnail": None,
        "previewSupported": False,
    }

    if not src.exists():
        return result

    try:
        if kind == "image":
            if ext == "svg":
                w, h = parse_svg_dimensions(src)
                result["metadata"]["width"] = w
                result["metadata"]["height"] = h
                result["metadata"]["isVector"] = True
                # Dla SVG sama ścieżka wektorowa jest lekkim i ostrym podglądem
                result["thumbnail"] = item["relPath"]
                result["previewSupported"] = True
            elif ext == "gif":
                if HAS_PIL:
                    with Image.open(src) as im:
                        w, h = im.size
                        frames = getattr(im, "n_frames", 1)
                        result["metadata"]["width"] = w
                        result["metadata"]["height"] = h
                        result["metadata"]["frames"] = frames
                        result["metadata"]["animated"] = frames > 1
                        if not out_webp.exists():
                            im.seek(0)
                            save_pil_thumb(im.convert("RGBA"), out_webp, 640)
                        result["thumbnail"] = f"multimedia/thumbnails/{out_webp.name}"
                        result["previewSupported"] = True
            elif HAS_PIL:
                with Image.open(src) as im:
                    w, h = im.size
                    result["metadata"]["width"] = w
                    result["metadata"]["height"] = h
                    result["metadata"]["colorMode"] = im.mode
                    if not out_webp.exists():
                        save_pil_thumb(im, out_webp, 640)
                    if out_webp.exists():
                        result["thumbnail"] = f"multimedia/thumbnails/{out_webp.name}"
                        result["previewSupported"] = True

        elif kind == "video":
            info = probe_ffmpeg_info(src)
            result["metadata"].update(info)
            if FFMPEG_BIN and not out_webp.exists():
                dur = info.get("duration", 4.0)
                seek_t = min(1.8, max(0.2, dur * 0.25))
                tmp_jpg = thumb_dir / f"_tmp_{thumb_id}.jpg"
                thumb_dir.mkdir(parents=True, exist_ok=True)
                subprocess.run(
                    [
                        FFMPEG_BIN,
                        "-hide_banner",
                        "-loglevel",
                        "error",
                        "-ss",
                        f"{seek_t:.2f}",
                        "-i",
                        str(src),
                        "-frames:v",
                        "1",
                        "-q:v",
                        "2",
                        "-y",
                        str(tmp_jpg),
                    ],
                    stdout=subprocess.PIPE,
                    stderr=subprocess.PIPE,
                    timeout=25,
                )
                if tmp_jpg.exists() and HAS_PIL:
                    with Image.open(tmp_jpg) as im:
                        save_pil_thumb(im, out_webp, 680)
                    tmp_jpg.unlink(missing_ok=True)
                elif tmp_jpg.exists():
                    tmp_jpg.unlink(missing_ok=True)
            if out_webp.exists():
                result["thumbnail"] = f"multimedia/thumbnails/{out_webp.name}"
                result["previewSupported"] = True

        elif kind == "audio":
            info = probe_ffmpeg_info(src)
            if info.get("videoCodec"):
                info["hasEmbeddedArtwork"] = True
                info.pop("videoCodec", None)
                info.pop("width", None)
                info.pop("height", None)
                info.pop("fps", None)
            if HAS_MUTAGEN:
                try:
                    af = mutagen.File(str(src))
                    if af is not None and getattr(af, "info", None):
                        if getattr(af.info, "length", None):
                            info["duration"] = round(float(af.info.length), 2)
                        if getattr(af.info, "bitrate", None):
                            info["bitrateKbps"] = int(round(af.info.bitrate / 1000.0))
                        if getattr(af.info, "sample_rate", None):
                            info["sampleRate"] = int(af.info.sample_rate)
                        if getattr(af.info, "channels", None):
                            info["channels"] = int(af.info.channels)
                except Exception:
                    pass
            peaks = extract_audio_waveform(src, 64)
            if peaks:
                info["waveformPeaks"] = peaks
            result["metadata"].update(info)
            if not out_webp.exists():
                render_audio_cover(peaks, out_webp, src.stem)
            if out_webp.exists():
                result["thumbnail"] = f"multimedia/thumbnails/{out_webp.name}"
                result["previewSupported"] = True

        elif kind == "document":
            if ext == "pdf" and HAS_PDFIUM:
                doc = pdfium.PdfDocument(str(src))
                page_count = len(doc)
                page0 = doc[0]
                pw, ph = page0.get_size()
                result["metadata"]["pageCount"] = page_count
                result["metadata"]["width"] = int(round(pw))
                result["metadata"]["height"] = int(round(ph))
                if not out_webp.exists() and HAS_PIL:
                    scale = min(2.0, 960.0 / max(1.0, max(pw, ph)))
                    bmp = page0.render(scale=max(0.5, scale))
                    pil_img = bmp.to_pil()
                    save_pil_thumb(pil_img, out_webp, 680)
                doc.close()
                if out_webp.exists():
                    result["thumbnail"] = f"multimedia/thumbnails/{out_webp.name}"
                    result["previewSupported"] = True
            elif ext in ("md", "txt"):
                txt = src.read_text(encoding="utf-8", errors="ignore")
                lines = txt.splitlines()
                words = len(re.findall(r"\S+", txt))
                result["metadata"]["lineCount"] = len(lines)
                result["metadata"]["wordCount"] = words
                # Pierwszy nagłówek i krótki wycinek prawdziwego tekstu dokumentu
                excerpt_lines = [
                    ln.strip()
                    for ln in lines
                    if ln.strip() and not ln.strip().startswith("```") and not ln.strip().startswith("|")
                ]
                heading = ""
                body_excerpt = ""
                for ln in excerpt_lines:
                    if not heading and ln.startswith("#"):
                        heading = re.sub(r"^#+\s*", "", ln).strip()
                    elif not ln.startswith("#") and len(ln) > 25:
                        body_excerpt = re.sub(r"[*_`>]", "", ln).strip()
                        break
                if heading:
                    result["metadata"]["documentHeading"] = heading[:140]
                if body_excerpt:
                    result["metadata"]["excerpt"] = body_excerpt[:240]
                result["previewSupported"] = True

        elif kind in ("3d", "design"):
            if ext == "psd" and CONVERT_BIN:
                if IDENTIFY_BIN:
                    idp = subprocess.run(
                        [IDENTIFY_BIN, "-format", "%w %h", f"{src}[0]"],
                        stdout=subprocess.PIPE,
                        stderr=subprocess.PIPE,
                        text=True,
                        timeout=15,
                    )
                    parts = (idp.stdout or "").strip().split()
                    if len(parts) >= 2 and parts[0].isdigit() and parts[1].isdigit():
                        result["metadata"]["width"] = int(parts[0])
                        result["metadata"]["height"] = int(parts[1])
                if not out_webp.exists():
                    tmp_png = thumb_dir / f"_tmp_{thumb_id}.png"
                    thumb_dir.mkdir(parents=True, exist_ok=True)
                    subprocess.run(
                        [CONVERT_BIN, f"{src}[0]", "-resize", "680x680>", str(tmp_png)],
                        stdout=subprocess.PIPE,
                        stderr=subprocess.PIPE,
                        timeout=25,
                    )
                    if tmp_png.exists() and HAS_PIL:
                        with Image.open(tmp_png) as im:
                            save_pil_thumb(im, out_webp, 680)
                        tmp_png.unlink(missing_ok=True)
                    elif tmp_png.exists():
                        tmp_png.unlink(missing_ok=True)
                if out_webp.exists():
                    result["thumbnail"] = f"multimedia/thumbnails/{out_webp.name}"
                    result["previewSupported"] = True
    except Exception as exc:
        result["metadata"]["probeNote"] = str(exc)[:120]

    return result


def main():
    payload = json.loads(sys.stdin.read())
    thumb_dir = Path(payload["thumbDir"])
    items = payload["items"]
    out = {}
    for item in items:
        res = process_item(item, thumb_dir)
        out[item["id"]] = res
    sys.stdout.write(json.dumps(out))


if __name__ == "__main__":
    main()
