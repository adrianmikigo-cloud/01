#!/usr/bin/env python3
"""Analiza muzyczna utworu na potrzeby teledysku (beat grid, sekcje, obwiednie).

Wejście : s003/PRECIZION - W otchłani pustki.mp3
Wyjście : s003/build/analysis.json  (grid rytmiczny + krzywe energii w 30 fps)

Narzędzia: librosa / numpy / scipy (analiza), ffmpeg (dekodowanie), brak chmury.
"""
import json
import os
import subprocess
import sys

import librosa
import numpy as np
import scipy.signal as ss
from scipy.ndimage import gaussian_filter1d

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
SRC = os.path.join(ROOT, "s003", "PRECIZION - W otchłani pustki.mp3")
OUT = os.path.join(ROOT, "s003", "build", "analysis.json")
WAV = "/tmp/teledysk_src.wav"
FPS = 30
SR = 22050
HOP = 256


def decode():
    ff = subprocess.run([sys.executable, "-c", "import imageio_ffmpeg;print(imageio_ffmpeg.get_ffmpeg_exe())"],
                        capture_output=True, text=True, check=True).stdout.strip()
    subprocess.run([ff, "-y", "-hide_banner", "-loglevel", "error", "-i", SRC,
                    "-ac", "1", "-ar", str(SR), "-c:a", "pcm_s16le", WAV], check=True)


def smooth(x, n):
    return np.convolve(x, np.ones(n) / n, mode="same")


def curve_at_fps(x, times, fps, n_frames, gauss=0.0):
    """Resample a frame-rate curve onto the video timeline."""
    t = np.arange(n_frames) / fps
    if gauss > 0:
        x = gaussian_filter1d(x, gauss / max(1e-6, np.mean(np.diff(times))))
    return np.interp(t, times, x, left=x[0], right=x[-1])


def main():
    decode()
    y, sr = librosa.load(WAV, sr=SR, mono=True)
    dur = len(y) / sr
    n_frames = int(np.ceil(dur * FPS))

    S = np.abs(librosa.stft(y, n_fft=2048, hop_length=HOP))
    freqs = librosa.fft_frequencies(sr=sr, n_fft=2048)
    times = librosa.times_like(S[0], sr=sr, hop_length=HOP)

    def band(lo, hi):
        m = (freqs >= lo) & (freqs < hi)
        return S[m].mean(0)

    low = band(25, 110)           # sub / stopa
    bassmid = band(110, 300)
    mid = band(300, 2000)
    high = band(4000, 12000)
    centroid = librosa.feature.spectral_centroid(S=S, sr=sr)[0]
    rms = librosa.feature.rms(y=y, frame_length=2048, hop_length=HOP)[0]
    flatness = librosa.feature.spectral_flatness(S=S)[0]

    # ---- kick / hat / snare mapa uderzeń -------------------------------------
    S1 = np.abs(librosa.stft(y, n_fft=1024, hop_length=HOP))
    f1 = librosa.fft_frequencies(sr=sr, n_fft=1024)

    def onset_of(lo, hi, dist, h):
        m = (f1 >= lo) & (f1 < hi)
        e = S1[m].sum(0)
        oe = np.maximum(0, np.diff(e, prepend=e[0]))
        oe = oe / (np.percentile(oe, 99.5) + 1e-9)
        pk, props = ss.find_peaks(np.clip(oe, 0, 1), height=h, distance=int(dist * sr / HOP))
        return pk, np.clip(oe[pk], 0, 1), oe

    kpk, kstr, koe = onset_of(30, 110, 0.30, 0.30)
    hpk, hstr, hoe = onset_of(6000, 11000, 0.11, 0.26)
    snpk, snstr, _ = onset_of(1500, 3500, 0.18, 0.30)
    kicks = [{"t": round(float(p * HOP / sr), 3), "v": round(float(v), 3)} for p, v in zip(kpk, kstr)]
    hats = [{"t": round(float(p * HOP / sr), 3), "v": round(float(v), 3)} for p, v in zip(hpk, hstr)]
    snares = [{"t": round(float(p * HOP / sr), 3), "v": round(float(v), 3)} for p, v in zip(snpk, snstr)]

    # ---- beat grid: dopasowanie siatki do uderzeń stopy ----------------------
    bt = librosa.beat.beat_track(y=y, sr=sr, hop_length=HOP, units="time", tightness=200)[1]
    diffs = np.diff(bt)
    period = float(np.median(diffs))
    # doprecyzowanie: regresja liniowa indeks -> czas
    idx = np.arange(len(bt))
    A = np.vstack([idx, np.ones_like(idx)]).T
    period, phase0 = np.linalg.lstsq(A, bt, rcond=None)[0]
    bpm = 60.0 / period
    # faza siatki od stopy (najsilniejsze uderzenia) w obrębie jednego bitu
    if len(kicks) > 20:
        kk = np.array([k["t"] for k in kicks])
        off = np.median(((kk - phase0) % period))
        phase = (phase0 + off) % period
    else:
        phase = phase0 % period
    grid = np.arange(phase - period * 4, dur + period, period)
    grid = grid[(grid >= -0.001) & (grid < dur + 0.5)]

    # ---- sekcje (nowość widmowa + obwiednie pasm) ----------------------------
    nov = np.zeros_like(times)
    for b in (low, mid, high):
        v = np.log1p(b / (np.median(b) + 1e-9))
        nov += np.abs(np.diff(np.concatenate([[v[0]], v])))
    nov = smooth(nov, 43)
    nov = nov / (nov.max() + 1e-9)

    def snap(t, tol=0.9):
        g = grid[np.argmin(np.abs(grid - t))]
        return round(float(g), 3) if abs(g - t) <= tol else round(float(t), 3)

    # ręcznie zweryfikowane granice (patrz tabela energii) dosnapowane do taktu
    raw_sections = [
        (0.0, 8.0, "intro"),
        (8.0, 11.0, "build1"),
        (11.0, 42.0, "verse1"),
        (42.0, 55.0, "verse2"),
        (55.0, 82.0, "chorus1"),
        (82.0, 95.0, "break1"),
        (95.0, 116.0, "verse3"),
        (116.0, 126.0, "lift1"),
        (126.0, 149.0, "chorus2"),
        (149.0, 172.0, "build2"),
        (172.0, 203.0, "chorus3"),
        (203.0, 224.0, "climax"),
        (224.0, 236.0, "breakdown"),
        (236.0, 245.6, "finale"),
        (245.6, 247.83, "outro"),
    ]
    sections = []
    for i, (a, b, name) in enumerate(raw_sections):
        a2 = snap(a) if i else 0.0
        b2 = snap(b) if i < len(raw_sections) - 1 else dur
        sections.append({"start": a2, "end": b2, "name": name})
    for i, s in enumerate(sections[:-1]):
        sections[i + 1]["start"] = s["end"]
    sections[-1]["end"] = round(float(dur), 3)

    def stat(lo, hi, arr):
        i0, i1 = np.searchsorted(times, lo), np.searchsorted(times, hi)
        return float(arr[i0:i1].mean()) if i1 > i0 else 0.0

    for s in sections:
        s["low"] = round(stat(s["start"], s["end"], low), 5)
        s["mid"] = round(stat(s["start"], s["end"], mid), 5)
        s["high"] = round(stat(s["start"], s["end"], high), 5)
        s["rms"] = round(stat(s["start"], s["end"], rms), 5)
        s["centroid"] = round(stat(s["start"], s["end"], centroid), 1)
        s["dur"] = round(s["end"] - s["start"], 2)

    def norm(x):
        lo, hi = np.percentile(x, 2), np.percentile(x, 99)
        return np.clip((x - lo) / (hi - lo + 1e-9), 0, 1)

    data = {
        "source": os.path.basename(SRC),
        "duration": round(float(dur), 3),
        "fps": FPS,
        "frames": n_frames,
        "bpm": round(bpm, 2),
        "beatPeriod": round(float(period), 5),
        "gridPhase": round(float(phase), 4),
        "beats": [round(float(x), 3) for x in grid],
        "kicks": kicks,
        "snares": snares,
        "hats": hats,
        "sections": sections,
        "curves": {
            "rms": [round(float(v), 4) for v in curve_at_fps(norm(rms), times, FPS, n_frames, 0.03)],
            "low": [round(float(v), 4) for v in curve_at_fps(norm(low), times, FPS, n_frames, 0.02)],
            "mid": [round(float(v), 4) for v in curve_at_fps(norm(mid), times, FPS, n_frames, 0.05)],
            "high": [round(float(v), 4) for v in curve_at_fps(norm(high), times, FPS, n_frames, 0.05)],
            "centroid": [round(float(v), 4) for v in curve_at_fps(norm(centroid), times, FPS, n_frames, 0.15)],
            "flatness": [round(float(v), 4) for v in curve_at_fps(norm(flatness), times, FPS, n_frames, 0.10)],
        },
    }
    os.makedirs(os.path.dirname(OUT), exist_ok=True)
    json.dump(data, open(OUT, "w"))
    print(f"{OUT}: {data['duration']}s, {data['frames']} klatek @ {FPS}fps, "
          f"{data['bpm']} BPM, {len(kicks)} stóp, {len(hats)} hatów, {len(sections)} sekcji")
    for s in sections:
        print(f"  {s['start']:7.2f}-{s['end']:7.2f} {s['name']:10s} low={s['low']:.3f} "
              f"mid={s['mid']:.3f} high={s['high']:.3f} rms={s['rms']:.3f}")


if __name__ == "__main__":
    main()
