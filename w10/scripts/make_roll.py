#!/usr/bin/env python3
"""
make_roll.py — render pionowej rolki 9:16 (1080x1920, H.264) z dynamicznymi napisami.

Użycie:
    python3 w10/scripts/make_roll.py \
        --video BielonS001/<plik>.mp4 \
        --srt   BielonS001/<plik>.srt \
        --out   w10/output

Efekt (w katalogu --out):
    rolka_final.mp4, napisy_final.srt, napisy_stylowane.ass, miniatura.jpg

Założenia:
- kadr 9:16 wycinany z materiału źródłowego; okno kadru centrowane na twarzy,
- napisy w dolnej strefie (70–82% wysokości), ale NIGDY na twarzy,
- krótkie grupy 2–4 słów, słowa-klucze w kolorze (żółty/czerwony) z pop-em,
- cięte są wyłącznie puste fragmenty (cisza), wszystkie wypowiedzi zostają,
- audio: oryginalny głos + loudnorm (bez dodawania muzyki).
"""

from __future__ import annotations

import argparse
import json
import math
import os
import shutil
import subprocess
import re
import sys
import tempfile
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import caption_core as core  # noqa: E402

FFMPEG = os.environ.get("FFMPEG_BIN") or "ffmpeg"
OUT_W, OUT_H = 1080, 1920
TEXT_MAX_WIDTH = 900


def detect_silences(path: Path, noise_db: int = -32, min_dur: float = 0.35, total: float = 0.0):
    """Zwraca listę (start, end) ciszy — do naprawy synchronizacji napisów."""
    proc = run([FFMPEG, "-hide_banner", "-nostats", "-i", str(path.resolve()),
                "-af", f"silencedetect=noise={noise_db}dB:d={min_dur}", "-f", "null", "-"])
    spans, current = [], None
    for match in re.finditer(r"silence_(start|end): ([\d.]+)", proc.stderr):
        value = float(match.group(2))
        if match.group(1) == "start":
            current = value
        elif current is not None:
            spans.append((current, value))
            current = None
    if current is not None:
        spans.append((current, total or current + 1.0))
    return spans


def snap_cues_to_speech(cues, silences, max_shift: float = 0.45):
    """Dociąga granice napisów do początku/końca mowy (naprawa oczywistych błędów sync)."""
    def inside(t, slack: float = 0.06):
        for start, end in silences:
            if start - slack <= t <= end + slack:
                return (start, end)
        return None

    fixed = 0
    out = []
    for cue in cues:
        start, end = cue.start, cue.end
        span = inside(start)
        if span and span[1] - start <= max_shift and span[1] < end:
            start = span[1]
            fixed += 1
        span = inside(end)
        if span and end - span[0] <= max_shift and span[0] > start + 0.30:
            end = span[0]
            fixed += 1
        if end - start < 0.30:
            start, end = cue.start, cue.end
        out.append(core.Cue(start=round(start, 3), end=round(end, 3), text=cue.text))
    return out, fixed


# --------------------------------------------------------------------- ffmpeg
def run(cmd: list[str], cwd: Path | None = None) -> subprocess.CompletedProcess:
    return subprocess.run(cmd, cwd=cwd, stdout=subprocess.PIPE, stderr=subprocess.PIPE, text=True)


def probe(path: Path) -> dict:
    proc = run([FFMPEG, "-hide_banner", "-i", str(path)])
    info = proc.stderr
    result = {"width": 0, "height": 0, "fps": 30.0, "duration": 0.0, "has_audio": "Audio:" in info}
    for line in info.splitlines():
        line = line.strip()
        if line.startswith("Duration:"):
            hh, mm, ss = line.split("Duration:")[1].split(",")[0].strip().split(":")
            result["duration"] = int(hh) * 3600 + int(mm) * 60 + float(ss)
        if "Video:" in line and "Stream #" in line:
            for token in line.split(","):
                token = token.strip()
                if "x" in token and token.split("x")[0].isdigit() and token.split("x")[-1].split()[0].isdigit():
                    w, h = token.split(" ")[0].split("x")[:2]
                    result["width"], result["height"] = int(w), int(h)
                if token.endswith("fps"):
                    try:
                        result["fps"] = float(token.replace("fps", ""))
                    except ValueError:
                        pass
    return result


# ------------------------------------------------------------ detekcja twarzy
def detect_faces(path: Path, sample_fps: float = 2.0) -> list[tuple[float, float, float, float, float]]:
    """Zwraca listę (t, x, y, w, h) w układzie źródła. Wymaga OpenCV."""
    try:
        import cv2  # type: ignore
    except ImportError:
        print("UWAGA: brak OpenCV — kadrowanie i pozycja napisów będą centralne (bez detekcji twarzy).")
        return []

    cap = cv2.VideoCapture(str(path))
    if not cap.isOpened():
        return []
    fps = cap.get(cv2.CAP_PROP_FPS) or 30.0
    step = max(1, int(round(fps / sample_fps)))
    cascades = []
    for name in ("haarcascade_frontalface_default.xml", "haarcascade_profileface.xml"):
        cascade_path = Path(cv2.data.haarcascades) / name
        cascade = cv2.CascadeClassifier(str(cascade_path))
        if not cascade.empty():
            cascades.append(cascade)

    faces: list[tuple[float, float, float, float, float]] = []
    idx = 0
    while True:
        ok, frame = cap.read()
        if not ok:
            break
        if idx % step == 0:
            small = cv2.resize(frame, (frame.shape[1] // 2, frame.shape[0] // 2))
            gray = cv2.cvtColor(small, cv2.COLOR_BGR2GRAY)
            gray = cv2.equalizeHist(gray)
            found = []
            for cascade in cascades:
                detections = cascade.detectMultiScale(gray, scaleFactor=1.12, minNeighbors=6, minSize=(40, 40))
                found.extend(detections)
            for (x, y, w, h) in found:
                faces.append((idx / fps, x * 2.0, y * 2.0, w * 2.0, h * 2.0))
        idx += 1
    cap.release()
    return faces


def filter_faces(faces, src_w: int, src_h: int):
    """Odrzuca fałszywe detekcje (logo, tekst, tło) — zostaje pas twarzy mówiącego."""
    if not faces:
        return []
    heights = sorted(f[4] for f in faces)
    centers_x = sorted(f[1] + f[3] / 2 for f in faces)
    centers_y = sorted(f[2] + f[4] / 2 for f in faces)
    med_h = heights[len(heights) // 2]
    med_cx = centers_x[len(centers_x) // 2]
    med_cy = centers_y[len(centers_y) // 2]

    kept = []
    for f in faces:
        _t, x, y, w, h = f
        cx, cy = x + w / 2, y + h / 2
        if not (0.60 * med_h <= h <= 1.7 * med_h):
            continue
        if abs(cx - med_cx) > 0.32 * src_w:
            continue
        if abs(cy - med_cy) > 0.35 * src_h:
            continue
        if y + h > 0.92 * src_h:
            continue
        kept.append(f)
    return kept


def compute_crop(src_w: int, src_h: int, faces, smart: bool = True) -> tuple[int, int, int, int]:
    """Okno 9:16 w układzie źródła, centrowane na twarzy (jeśli wykryta)."""
    target_ar = OUT_W / OUT_H
    src_ar = src_w / src_h
    if src_ar > target_ar:          # materiał poziomy -> wycinamy pionowy pas
        crop_w, crop_h = int(round(src_h * target_ar)), src_h
    else:                            # materiał pionowy -> ewentualnie skracamy górę/dół
        crop_w, crop_h = src_w, int(round(src_w / target_ar))
    crop_w, crop_h = min(crop_w, src_w), min(crop_h, src_h)

    cx = src_w / 2
    cy = src_h / 2
    if smart and faces:
        xs = sorted(f[1] + f[3] / 2 for f in faces)
        ys = sorted(f[2] + f[4] / 2 for f in faces)
        cx = xs[len(xs) // 2]
        # twarz trzymamy w górnej tercji kadru (naturalne kadrowanie portretowe)
        cy = ys[len(ys) // 2] - crop_h * 0.10

    x = int(round(min(max(0, cx - crop_w / 2), src_w - crop_w)))
    y = int(round(min(max(0, cy - crop_h / 2), src_h - crop_h)))
    return x, y, crop_w, crop_h


# ----------------------------------------------------------- pozycja napisów
Y_CANDIDATES = (1440, 1510, 1360, 1290, 1600, 1210)   # 63%–83% wysokości kadru
SAFE_BOTTOM = 1700                                      # margines na UI TikToka/IG


def map_faces(faces, crop, src_w: int, src_h: int) -> list[tuple[float, float, float, float, float]]:
    """Rzutuje twarze do układu wyjściowego: (t, x, y, w, h)."""
    x0, y0, cw, ch = crop
    sx, sy = OUT_W / cw, OUT_H / ch
    mapped = []
    for t, x, y, w, h in faces:
        ox, oy = (x - x0) * sx, (y - y0) * sy
        ow, oh = w * sx, h * sy
        if ox + ow < 0 or oy + oh < 0 or ox > OUT_W or oy > OUT_H:
            continue
        mapped.append((t, ox, oy, ow, oh))
    return mapped


def faces_at(chunk: core.Chunk, faces_out, window: float = 0.55):
    """Twarze widoczne w czasie trwania danej grupy napisów."""
    mid = (chunk.start + chunk.end) / 2
    near = [f for f in faces_out if abs(f[0] - mid) <= window]
    if near:
        return near
    if faces_out:
        return [min(faces_out, key=lambda f: abs(f[0] - mid))]
    return []


def block_half_height(chunk: core.Chunk, font_size: int = 132) -> float:
    fs, layout = core.fit_layout(chunk, base=font_size)
    line_h = fs * 1.17
    return (len(layout) * line_h) / 2 + 28


def choose_caption_y(chunks: list[core.Chunk], faces_out) -> tuple[int, list[int], float]:
    """Wybiera jedną, stabilną pozycję Y dla całej rolki.

    Punktacja: liczba grup kolidujących z twarzą (minimalizowana), przy preferencji
    strefy 70–82% wysokości kadru. Jeśli w tej strefie nie ma miejsca, wybieramy
    najbliższą wolną pozycję powyżej/poniżej twarzy.
    """
    if not chunks:
        return Y_CANDIDATES[0], [], 110

    half_h = {id(c): block_half_height(c) for c in chunks}
    candidates = [c for c in list(Y_CANDIDATES) + [1660, 1140, 1080] if c <= 1660]
    preferred = OUT_H * 0.76

    best_y, best_score = Y_CANDIDATES[0], None
    for cand in candidates:
        collisions = 0
        for chunk in chunks:
            half = half_h[id(chunk)]
            top, bottom = cand - half, cand + half
            for _t, _fx, fy, _fw, fh in faces_at(chunk, faces_out):
                if not (bottom < fy - 18 or top > fy + fh + 18):
                    collisions += 1
                    break
        if cand + max(half_h.values()) > SAFE_BOTTOM:
            collisions += 6            # kara za wejście w strefę UI TikToka/IG
        outside_band = 0 if 1340 <= cand <= 1580 else 1
        score = (collisions, outside_band, abs(cand - preferred))
        if best_score is None or score < best_score:
            best_score, best_y = score, cand
    return best_y, [best_y] * len(chunks), max(half_h.values())


def count_collisions(chunks, positions, faces_out) -> int:
    bad = 0
    for chunk, y in zip(chunks, positions):
        half = block_half_height(chunk)
        for _t, _fx, fy, _fw, fh in faces_at(chunk, faces_out):
            if not (y + half < fy - 18 or y - half > fy + fh + 18):
                bad += 1
                break
    return bad


# ------------------------------------------------------------------- render
def render(video: Path, ass_name: str, out_path: Path, crop, fps: float,
           segments, duration: float, crf: int, zoom: bool,
           enhance: bool = False, denoise_audio: bool = False) -> None:
    x, y, w, h = crop
    pre = ""
    if enhance:
        pre = "hqdn3d=2.2:1.9:6:6,unsharp=5:5:0.45:5:5:0.0,"
    gear = f"{pre}crop={w}:{h}:{x}:{y},scale={OUT_W}:{OUT_H}:flags=lanczos,setsar=1,fps={fps}"
    if zoom:
        gear += f",zoompan=z='min(1+0.0004*on,1.05)':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':d=1:s={OUT_W}x{OUT_H}"
    fonts_dir = (Path(__file__).resolve().parent.parent / "fonts").as_posix()
    gear += f",ass={ass_name}:fontsdir={fonts_dir},format=yuv420p"

    audio_filter = "loudnorm=I=-16:TP=-1.5:LRA=11"
    if denoise_audio:
        audio_filter = "highpass=f=90,afftdn=nr=6:nf=-40," + audio_filter
    has_audio = bool(probe(video).get("has_audio"))
    cuts_audio = segments and (len(segments) > 1 or segments[0][0] > 0.08 or segments[-1][1] < duration - 0.08)

    cmd = [FFMPEG, "-hide_banner", "-y", "-i", str(video.resolve())]
    if cuts_audio:
        parts_v, parts_a, labels = [], [], []
        for i, (s, e) in enumerate(segments):
            parts_v.append(f"[0:v]trim=start={s:.3f}:end={e:.3f},setpts=PTS-STARTPTS[v{i}]")
            parts_a.append(f"[0:a]atrim=start={s:.3f}:end={e:.3f},asetpts=PTS-STARTPTS[a{i}]")
            labels.append(f"[v{i}][a{i}]")
        graph = ";".join(parts_v + parts_a)
        graph += f";{''.join(labels)}concat=n={len(segments)}:v=1:a=1[cv][ca]"
        graph += f";[cv]{gear}[vout]"
        graph += f";[ca]{audio_filter}[aout]" if has_audio else ""
        cmd += ["-filter_complex", graph, "-map", "[vout]"]
        cmd += ["-map", "[aout]"] if has_audio else []
    else:
        cmd += ["-vf", gear, "-map", "0:v:0"]
        if has_audio:
            cmd += ["-af", audio_filter, "-map", "0:a:0?"]

    cmd += [
        "-c:v", "libx264", "-preset", "medium", "-crf", str(crf),
        "-profile:v", "high", "-level", "4.1", "-pix_fmt", "yuv420p",
        "-c:a", "aac", "-b:a", "192k", "-ar", "48000", "-ac", "2",
        "-movflags", "+faststart", "-shortest", str(out_path),
    ]
    proc = run(cmd, cwd=out_path.parent)
    if proc.returncode != 0:
        print(proc.stderr[-3000:])
        raise SystemExit("Renderowanie nie powiodło się.")


def make_thumbnail(video: Path, chunks, positions, out_path: Path) -> None:
    target = None
    for chunk, y in zip(chunks, positions):
        if any(style == core.RED for _w, style in chunk.words):
            target = chunk
            break
    t = (target.start + target.end) / 2 if target else 1.0
    proc = run([
        FFMPEG, "-hide_banner", "-y", "-ss", f"{t:.3f}", "-i", str(video.resolve()),
        "-frames:v", "1", "-q:v", "2", str(out_path),
    ])
    if proc.returncode != 0 or not out_path.exists():
        raise SystemExit("Nie udało się wygenerować miniatury.")


# --------------------------------------------------------------------- main
def main() -> None:
    parser = argparse.ArgumentParser(description="Rolka 9:16 z dynamicznymi napisami")
    parser.add_argument("--video", required=True)
    parser.add_argument("--srt", required=True)
    parser.add_argument("--out", default="w10/output")
    parser.add_argument("--fps", type=float, default=0, help="0 = fps źródła (30 lub 60)")
    parser.add_argument("--max-words", type=int, default=3)
    parser.add_argument("--crf", type=int, default=19)
    parser.add_argument("--no-trim", action="store_true", help="nie usuwaj ciszy")
    parser.add_argument("--keep-gaps", action="store_true",
                        help="tnij tylko ciszę na początku/końcu (zostaw przerwy w środku)")
    parser.add_argument("--enhance", action="store_true", help="odszum + wyostrzenie obrazu")
    parser.add_argument("--denoise-audio", action="store_true", help="highpass + afftdn przed loudnorm")
    parser.add_argument("--no-smart-crop", action="store_true")
    parser.add_argument("--zoom", action="store_true", help="delikatny push-in")
    args = parser.parse_args()

    video, srt = Path(args.video), Path(args.srt)
    out_dir = Path(args.out).resolve()
    out_dir.mkdir(parents=True, exist_ok=True)

    if not video.exists():
        raise SystemExit(f"Brak pliku wideo: {video}")
    if not srt.exists():
        raise SystemExit(f"Brak pliku SRT: {srt}")

    meta = probe(video)
    if not meta["width"]:
        raise SystemExit("Nie mogę odczytać parametrów wideo.")
    fps = args.fps or (60.0 if meta["fps"] >= 50 else 30.0)
    duration = meta["duration"]

    cues = core.parse_srt(srt.read_text(encoding="utf-8", errors="replace"))
    if not cues:
        raise SystemExit("SRT nie zawiera poprawnych napisów.")
    cues, sync_notes = core.fix_sync(cues)
    silences = detect_silences(video, total=duration)
    cues, snapped = snap_cues_to_speech(cues, silences)
    if snapped:
        sync_notes.append(f"dociągnięto {snapped} granic napisów do mowy")

    segments = [(0.0, duration)]
    trimmed = False
    if args.no_trim:
        segments = [(0.0, duration)]
        cues_final = cues
        video_duration = duration
    elif args.keep_gaps:
        head = max(0.0, cues[0].start - 0.15)
        tail = min(duration, cues[-1].end + 0.45)
        segments = [(head, tail)]
        trimmed = head > 0.35 or tail < duration - 0.35
        cues_final = core.remap_cues(cues, segments)
        video_duration = tail - head
    else:
        segments = core.plan_segments(cues, duration)
        coverage = sum(e - s for s, e in segments) / duration if duration else 1
        if len(segments) > 1 or coverage < 0.97:
            trimmed = True
            cues_final = core.remap_cues(cues, segments)
            video_duration = sum(e - s for s, e in segments)
        else:
            segments = [(0.0, duration)]
            cues_final = cues
            video_duration = duration

    chunks = core.build_chunks(cues_final, max_words=args.max_words)
    if not chunks:
        raise SystemExit("Nie udało się zbudować grup napisów.")

    faces = filter_faces(detect_faces(video), meta["width"], meta["height"])
    crop = compute_crop(meta["width"], meta["height"], faces, smart=not args.no_smart_crop)
    faces_out = map_faces(faces, crop, meta["width"], meta["height"])
    base_y, positions, _worst = choose_caption_y(chunks, faces_out)
    collisions = count_collisions(chunks, positions, faces_out)

    ass_path = out_dir / "napisy_stylowane.ass"
    ass_path.write_text(core.build_ass(chunks, positions), encoding="utf-8")
    core.write_srt(cues_final, str(out_dir / "napisy_final.srt"))

    final = out_dir / "rolka_final.mp4"
    print(f"Źródło: {video.name} {meta['width']}x{meta['height']} @ {meta['fps']:.2f} fps, {duration:.2f}s")
    print(f"Kadr 9:16: {crop[2]}x{crop[3]} z offsetem ({crop[0]},{crop[1]}), twarze wykryte: {len(faces)}")
    print(f"Napisy: {len(chunks)} grup, pozycja Y={base_y}px ({base_y / OUT_H * 100:.0f}% kadru), kolizje z twarzą: {collisions}")
    if trimmed:
        print(f"Cisza: wycięto {sum(e - s for s, e in segments):.2f}s z {duration:.2f}s (zachowane wypowiedzi)")

    keep = segments if trimmed else []
    span = sum(e - s for s, e in segments) if trimmed else duration
    render(video, ass_path.name, final, crop, fps, keep, span, args.crf, args.zoom,
           enhance=args.enhance, denoise_audio=args.denoise_audio)

    make_thumbnail(final, chunks, positions, out_dir / "miniatura.jpg")

    report = {
        "source": str(video),
        "srt": str(srt),
        "source_meta": meta,
        "output": str(final),
        "output_fps": fps,
        "crop": dict(zip(("x", "y", "w", "h"), crop)),
        "faces_detected": len(faces),
        "caption_y": base_y,
        "caption_y_percent": round(base_y / OUT_H * 100, 1),
        "caption_groups": len(chunks),
        "caption_face_collisions": collisions,
        "trimmed": trimmed,
        "kept_duration": round(video_duration, 2),
        "sync_fixes": sync_notes,
    }
    (out_dir / "raport_renderu.json").write_text(json.dumps(report, indent=2, ensure_ascii=False), encoding="utf-8")
    print(json.dumps({k: report[k] for k in ("caption_y_percent", "caption_face_collisions", "kept_duration")}, ensure_ascii=False))


if __name__ == "__main__":
    main()
