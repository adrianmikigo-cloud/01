#!/usr/bin/env python3
"""
make_roll_v2.py — rolka 9:16 (1080x1920) z DWUPOZIOMOWYMI napisami:
  • GÓRA  — hasło-klucz (żółty/czerwony, duży, glow, pop, błysk światła)
  • DÓŁ   — pełna treść wypowiedzi (biały, czarny obrys, cień)
Dodatkowo: grading (ekspozycja, kontrast, cienie, saturacja, wyostrzenie),
winieta, light sweep, subtle push-in, loudnorm audio.

Użycie:
  python3 w10/scripts/make_roll_v2.py --video <mp4> --srt <srt> --out w10/output
"""

from __future__ import annotations

import argparse
import json
import math
import os
import subprocess
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import caption_core as core          # noqa: E402
import make_roll as mr               # noqa: E402

FFMPEG = os.environ.get("FFMPEG_BIN") or "ffmpeg"
OUT_W, OUT_H = 1080, 1920

# ------------------------------------------------------------------ style ASS
HEADER = """[Script Info]
; Wygenerowane przez w10/scripts/make_roll_v2.py
ScriptType: v4.00+
PlayResX: 1080
PlayResY: 1920
WrapStyle: 0
ScaledBorderAndShadow: yes
YCbCr Matrix: TV.709

[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: Roll,Oswald,132,&H00FFFFFF,&H00FFFFFF,&H00000000,&H96000000,-1,0,0,0,100,100,1.2,0,1,7.0,3.0,5,54,54,0,1
Style: Hero,Oswald,150,&H0000D4FF,&H0000D4FF,&H00000000,&H96000000,-1,0,0,0,100,100,2.0,0,1,9.0,0,5,40,40,0,1
Style: FX,Oswald,20,&H00FFFFFF,&H00FFFFFF,&H00FFFFFF,&H00FFFFFF,0,0,0,0,100,100,0,0,1,0,0,7,0,0,0,1

[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
"""


def ass_t(t: float) -> str:
    t = max(0.0, t)
    h = int(t // 3600)
    m = int((t % 3600) // 60)
    s = t % 60
    return f"{h}:{m:02d}:{s:05.2f}"


def build_scrim(path: Path, height: int = 470, solid_to: int = 368, fade_to: int = 435) -> Path:
    """Gradientowa „kurtyna” u góry kadru: wygasza wypalone w źródle napisy/logo
    i daje czyste, ciemne tło pod hasła górne. Zwraca ścieżkę PNG (RGBA)."""
    from PIL import Image
    band = max(1, fade_to - solid_to)
    rows = []
    for y in range(height):
        if y <= solid_to:
            a = 1.0
        elif y >= fade_to:
            a = 0.0
        else:
            a = (1.0 - (y - solid_to) / band) ** 1.5
        rows.append(b"\x09\x0a\x0d" + bytes([int(round(a * 255))]))
    raw = b"".join(b"\x00" + row * OUT_W for row in rows)
    import zlib, struct
    def chunk(tag: bytes, data: bytes) -> bytes:
        return (struct.pack(">I", len(data)) + tag + data
                + struct.pack(">I", zlib.crc32(tag + data) & 0xFFFFFFFF))
    png = (b"\x89PNG\r\n\x1a\n"
           + chunk(b"IHDR", struct.pack(">IIBBBBB", OUT_W, height, 8, 6, 0, 0, 0))
           + chunk(b"IDAT", zlib.compress(raw, 9))
           + chunk(b"IEND", b""))
    path.write_bytes(png)
    return path


WEAK_WORDS = {"i", "a", "w", "z", "ze", "bo", "by", "to", "na", "do", "o", "u",
              "że", "no", "już", "mi", "ci", "się", "ta", "ten", "jak"}


def merge_short_chunks(chunks: list[core.Chunk]) -> list[core.Chunk]:
    """Nie zostawiaj osamotnionych spójników („I”, „A”, „W”) jako osobnej grupy."""
    out: list[core.Chunk] = []
    i = 0
    while i < len(chunks):
        c = chunks[i]
        raw = c.words[0][0].strip(".,!?…") if c.words else ""
        weak = (len(c.words) == 1
                and (len(raw) <= 2 or raw.lower() in WEAK_WORDS))
        if weak and i + 1 < len(chunks) and len(chunks[i + 1].words) <= 3:
            nxt = chunks[i + 1]
            out.append(core.Chunk(start=c.start, end=nxt.end, words=c.words + nxt.words))
            i += 2
            continue
        if weak and out and len(out[-1].words) <= 3:
            prev = out[-1]
            out[-1] = core.Chunk(start=prev.start, end=c.end, words=prev.words + c.words)
            i += 1
            continue
        out.append(c)
        i += 1
    return out


def hero_word(chunk: core.Chunk) -> tuple[str, str] | None:
    """Najmocniejsze słowo grupy: RED > YELLOW, maks. 2 słowa."""
    reds = [w for w, st in chunk.words if st == core.RED]
    yels = [w for w, st in chunk.words if st == core.YELLOW]
    picked = reds or yels
    if not picked:
        return None
    style = core.RED if reds else core.YELLOW
    words = picked[:2]
    if len(" ".join(words)) > 16:
        words = words[:1]
    return " ".join(words).upper(), style


def face_top_at(chunk: core.Chunk, faces_out) -> float | None:
    boxes = mr.faces_at(chunk, faces_out, window=0.5)
    if not boxes:
        return None
    return min(fy for _t, _fx, fy, _fw, _fh in boxes)


def build_ass(chunks, positions, hero_positions, sweeps) -> str:
    out = [HEADER]

    # --- DÓŁ: pełna treść (bez zmian w treści, kolor tylko na słowach-kluczach)
    for chunk, y in zip(chunks, positions):
        fs, layout = core.fit_layout(chunk, base=132)
        step = fs * 0.95
        count = len(layout)
        for i, line in enumerate(layout):
            y_line = int(round(y + (i - (count - 1) / 2) * step))
            text = core.chunk_ass_text(chunk, [line])
            pos = (f"{{\\pos(540,{y_line})\\fs{fs}\\fad(80,60)"
                   f"\\fscx106\\fscy106\\t(0,110,\\fscx100\\fscy100)}}")
            out.append(f"Dialogue: 0,{ass_t(chunk.start)},{ass_t(chunk.end + 0.04)},"
                       f"Roll,,0,0,0,,{pos}{text}\n")

    # --- GÓRA: hasło-klucz (glow + błysk)
    for chunk, y in zip(chunks, hero_positions):
        if y is None:
            continue
        item = hero_word(chunk)
        if item is None:
            continue
        word, style = item
        start, end = chunk.start - 0.02, chunk.end + 0.30
        fs = 150
        if core.text_width(word, fs) > 940:
            fs = 126
        if core.text_width(word, fs) > 940:
            fs = 108
        colour = core.RED if style == core.RED else core.YELLOW
        safe = word.replace("{", "(").replace("}", ")")

        # poświata (warstwa niżej) — miękka plama pod hasłem
        glow = (f"{{\\p1\\pos(540,{y})\\frz0\\bord0\\shad0\\1c{colour}&\\alpha&H8C&\\blur30"
                f"\\fscx70\\fscy70\\t(0,200,\\fscx100\\fscy100)\\fad(70,240)}}"
                f"m -300 0 b -300 -70 -170 -84 0 -84 b 170 -84 300 -70 300 0 "
                f"b 300 70 170 84 0 84 b -170 84 -300 70 -300 0")
        out.append(f"Dialogue: 0,{ass_t(start)},{ass_t(end)},FX,,0,0,0,,{glow}\n")

        # tekst: pop + delikatne drgnięcie skali + glow przez \blur
        anim = (f"{{\\pos(540,{y})\\fs{fs}\\c{colour}&\\bord9\\shad0\\blur1.6"
                f"\\fad(60,120)\\fscx72\\fscy72"
                f"\\t(0,150,\\fscx106\\fscy106)\\t(150,270,\\fscx100\\fscy100)}}")
        out.append(f"Dialogue: 2,{ass_t(start)},{ass_t(end)},Hero,,0,0,0,,{anim}{safe}\n")

    # --- LIGHT SWEEP: ukośna smuga światła przechodząca przez kadr
    for t0, dur, alpha in sweeps:
        band = (f"{{\\p1\\bord0\\shad0\\1c&HFFFFFF&\\alpha&H{alpha}&\\blur46\\frz17"
                f"\\move(-360,{OUT_H * 0.52:.0f},1440,{OUT_H * 0.46:.0f},0,{int(dur * 1000)})"
                f"\\fad(240,320)}}"
                f"m -150 -1500 l 150 -1500 l 150 1500 l -150 1500")
        out.append(f"Dialogue: 0,{ass_t(t0)},{ass_t(t0 + dur)},FX,,0,0,0,,{band}\n")

    return "".join(out)


# -------------------------------------------------------------------- render
def render(video: Path, ass_name: str, out_path: Path, crop, fps: float,
           segments, span: float, crf: int, zoom: bool, scrim: Path | None) -> None:
    x, y, w, h = crop
    # grading: odszum → wyostrzenie → ekspozycja/kontrast/saturacja → balans barw → winieta
    grade = (
        "hqdn3d=1.7:1.4:5:5,"
        "unsharp=5:5:0.55:5:5:0.0,"
        "eq=contrast=1.055:brightness=0.012:saturation=1.07:gamma=1.015,"
        "colorbalance=rs=-0.018:bs=0.028:rm=0.012:bm=-0.012,"
        "vignette=angle=PI/5"
    )
    fonts_dir = (Path(__file__).resolve().parent.parent / "fonts").as_posix()

    audio = "highpass=f=90,afftdn=nr=6:nf=-40,loudnorm=I=-16:TP=-1.5:LRA=11"
    has_audio = bool(mr.probe(video).get("has_audio"))

    cmd = [FFMPEG, "-hide_banner", "-y", "-i", str(video.resolve())]
    cuts = segments and (len(segments) > 1 or segments[0][0] > 0.08
                         or segments[-1][1] < span + 0.09)

    graph: list[str] = []
    if cuts:
        parts_v, parts_a, labels = [], [], []
        for i, (s, e) in enumerate(segments):
            parts_v.append(f"[0:v]trim=start={s:.3f}:end={e:.3f},setpts=PTS-STARTPTS[v{i}]")
            parts_a.append(f"[0:a]atrim=start={s:.3f}:end={e:.3f},asetpts=PTS-STARTPTS[a{i}]")
            labels.append(f"[v{i}][a{i}]")
        graph += parts_v + parts_a
        graph.append(f"{''.join(labels)}concat=n={len(segments)}:v=1:a=1[cv][ca]")
        vsrc, asrc = "[cv]", "[ca]"
    else:
        vsrc, asrc = "[0:v]", "[0:a]"

    vchain = (f"{vsrc}crop={w}:{h}:{x}:{y},scale={OUT_W}:{OUT_H}:flags=lanczos,"
              f"setsar=1")
    vchain += f",fps={fps}"
    vchain += "," + grade
    vchain += (f",fade=t=in:st=0:d=0.28,fade=t=out:st={max(0.0, span - 0.55):.2f}:d=0.55")

    if scrim is not None:
        cmd += ["-i", str(scrim.resolve())]
        graph.append("[1:v]format=rgba[sc]")
        graph.append(f"{vchain}[vg]")
        graph.append("[vg][sc]overlay=0:0:format=auto[vb]")
        vtail = "[vb]"
    else:
        vtail = vchain

    graph.append(f"{vtail},ass={ass_name}:fontsdir={fonts_dir},format=yuv420p[vout]")
    if has_audio:
        graph.append(f"{asrc}{audio},afade=t=in:st=0:d=0.20,"
                     f"afade=t=out:st={max(0.0, span - 0.45):.2f}:d=0.45"
                     f",aresample=48000[aout]")

    cmd += ["-filter_complex", ";".join(graph), "-map", "[vout]"]
    if has_audio:
        cmd += ["-map", "[aout]"]

    cmd += ["-c:v", "libx264", "-preset", "medium", "-crf", str(crf),
            "-profile:v", "high", "-level", "4.2", "-pix_fmt", "yuv420p",
            "-c:a", "aac", "-b:a", "192k", "-ar", "48000", "-ac", "2",
            "-movflags", "+faststart", "-shortest", str(out_path)]
    proc = mr.run(cmd, cwd=out_path.parent)
    if proc.returncode != 0:
        log = out_path.parent / "render_log.txt"
        log.write_text(" ".join(cmd) + "\n\n" + proc.stderr, encoding="utf-8")
        errs = [l for l in proc.stderr.splitlines() if "rror" in l or "ailed" in l or "nvalid" in l]
        print("\n".join(errs[-20:]) or proc.stderr[-1200:])
        raise SystemExit("Renderowanie nie powiodło się — szczegóły w render_log.txt")


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("--video", required=True)
    ap.add_argument("--srt", required=True)
    ap.add_argument("--out", default="w10/output")
    ap.add_argument("--crf", type=int, default=20)
    ap.add_argument("--max-words", type=int, default=3)
    ap.add_argument("--zoom", action="store_true", default=False,
                    help="subtelny push-in (zoompan) — domyślnie wyłączony: stabilniejsze")
    ap.add_argument("--scrim", action="store_true", default=False,
                    help="ciemna kurtyna u góry — tylko gdy źródło ma wypalone napisy/logo")
    ap.add_argument("--hero-y", type=int, default=250, help="środek hasła górnego (px)")
    ap.add_argument("--max-pause", type=float, default=2.0,
                    help="ciszy dłuższe niż N s są skracane (montaż)")
    ap.add_argument("--keep-pause", type=float, default=1.3,
                    help="ile sekund ciszy zostawić po skróceniu")
    args = ap.parse_args()

    video, srt = Path(args.video), Path(args.srt)
    out_dir = Path(args.out).resolve()
    out_dir.mkdir(parents=True, exist_ok=True)

    meta = mr.probe(video)
    fps = 60.0 if meta["fps"] >= 50 else 30.0
    duration = meta["duration"]

    cues = core.parse_srt(srt.read_text(encoding="utf-8", errors="replace"))
    cues, notes = core.fix_sync(cues)
    silences = mr.detect_silences(video, total=duration)
    cues, snapped = mr.snap_cues_to_speech(cues, silences)
    if snapped:
        notes.append(f"dociągnięto {snapped} granic do mowy")

    head = max(0.0, cues[0].start - 0.15)
    tail = min(duration, cues[-1].end + 0.45)

    # --- montaż: wycinamy tylko długie martwe ciszy (zostawiamy oddech po cięciu)
    segments: list[tuple[float, float]] = []
    cuts_made: list[tuple[float, float]] = []
    cursor = head
    for s, e in silences:
        if e - s < args.max_pause or s <= cursor + 0.8 or e >= tail - 0.4:
            continue
        keep = min(args.keep_pause, (e - s) / 2)
        segments.append((cursor, round(s + keep, 3)))
        cuts_made.append((round(s + keep, 3), round(e - min(0.55, keep), 3)))
        cursor = round(e - min(0.55, keep), 3)
    segments.append((cursor, tail))
    segments = [(a, b) for a, b in segments if b - a > 0.25]
    if len(segments) > 1:
        notes.append("wycięto " + ", ".join(f"{b - a:.2f}s ciszy" for a, b in cuts_made))
    span = sum(b - a for a, b in segments)
    cues_final = core.remap_cues(cues, segments)

    chunks = merge_short_chunks(core.build_chunks(cues_final, max_words=args.max_words))
    faces = mr.filter_faces(mr.detect_faces(video), meta["width"], meta["height"])
    crop = mr.compute_crop(meta["width"], meta["height"], faces, smart=True)
    faces_out = mr.map_faces(faces, crop, meta["width"], meta["height"])

    base_y, positions, _worst = mr.choose_caption_y(chunks, faces_out)
    collisions = mr.count_collisions(chunks, positions, faces_out)

    # --- hasła górne: pas scrimu u góry (czyste tło), z odstępem min. 0.9 s
    hero_positions: list[int | None] = []
    last_end = -9.9
    hero_count = 0
    for chunk in chunks:
        if hero_word(chunk) is None or chunk.start - last_end < 0.9:
            hero_positions.append(None)
            continue
        top = face_top_at(chunk, faces_out)
        y = args.hero_y
        if top is not None and top < y + 92:      # twarz zbyt blisko góry
            hero_positions.append(None)
            continue
        hero_positions.append(y)
        last_end = chunk.end
        hero_count += 1

    # --- light sweep: 5 przejść, rozłożone, delikatne
    sweep_times = [span * p for p in (0.06, 0.24, 0.43, 0.63, 0.82)]
    sweeps = [(t, 1.15, "B4" if i % 2 == 0 else "BC") for i, t in enumerate(sweep_times)]
    sweeps = [s for s in sweeps if s[0] + s[1] < span]

    ass_path = out_dir / "napisy_stylowane.ass"
    ass_path.write_text(build_ass(chunks, positions, hero_positions, sweeps), encoding="utf-8")
    core.write_srt(cues_final, str(out_dir / "napisy_final.srt"))

    final = out_dir / "rolka_final.mp4"
    print(f"Źródło: {video.name} {meta['width']}x{meta['height']}@{meta['fps']:.1f} → {OUT_W}x{OUT_H}@{fps:.0f}")
    print(f"Kadr: {crop[2]}x{crop[3]} offset ({crop[0]},{crop[1]}) | grup napisów: {len(chunks)} | "
          f"dół Y={base_y} ({base_y / OUT_H * 100:.0f}%), kolizje z twarzą: {collisions}")
    print(f"Hasła górne: {hero_count} | sweepów: {len(sweeps)} | czas: {span:.2f}s")

    scrim = build_scrim(out_dir / "_scrim.png") if args.scrim else None
    render(video, ass_path.name, final, crop, fps, segments, span, args.crf, args.zoom, scrim)
    if scrim is not None:
        scrim.unlink(missing_ok=True)

    (out_dir / "raport_renderu.json").write_text(json.dumps({
        "source": str(video), "srt": str(srt), "source_meta": meta,
        "output": str(final), "output_res": [OUT_W, OUT_H], "output_fps": fps,
        "crop": dict(zip(("x", "y", "w", "h"), crop)),
        "caption_y": base_y, "caption_y_percent": round(base_y / OUT_H * 100, 1),
        "caption_groups": len(chunks), "caption_face_collisions": collisions,
        "hero_captions": hero_count, "light_sweeps": len(sweeps),
        "duration_out": round(span, 2), "sync_notes": notes,
        "segments": [[round(a, 2), round(b, 2)] for a, b in segments],
        "grading": "hqdn3d+unsharp+eq(contrast 1.055/sat 1.07)+colorbalance+vignette",
    }, ensure_ascii=False, indent=2), encoding="utf-8")
    print("OK →", final)


if __name__ == "__main__":
    main()
