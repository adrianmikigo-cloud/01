#!/usr/bin/env python3
"""
Little World Adventure - procedural audio.

Generates original ambience loops and sound effects as 16-bit mono WAV files,
so the game ships with real audio and no external samples. Deterministic:
re-running produces the same files.
"""
import math
import os
import random
import struct
import wave

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, "public", "assets", "audio")
os.makedirs(OUT, exist_ok=True)
SR = 22050


def write(name, samples):
    peak = max(1e-6, max(abs(s) for s in samples))
    norm = 0.86 / peak
    data = b"".join(struct.pack("<h", int(max(-1.0, min(1.0, s * norm)) * 32767)) for s in samples)
    with wave.open(os.path.join(OUT, name), "wb") as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes(data)
    print("audio", name, f"{len(samples)/SR:.2f}s")


def t_axis(dur):
    n = int(dur * SR)
    return [i / SR for i in range(n)]


def env(t, a, d, s=0.0, r=0.0, dur=None):
    if dur is None:
        dur = t[-1]
    if t < a:
        return t / a
    if t < a + d:
        return 1 - (1 - s) * ((t - a) / d)
    if t < dur - r:
        return s
    return max(0.0, s * (dur - t) / max(r, 1e-4))


def tone(freq, dur, a=0.01, d=0.2, s=0.3, r=0.1, wave_kind="sine", detune=0.0):
    out = []
    ph = 0.0
    for t in t_axis(dur):
        ph += 2 * math.pi * (freq + detune * math.sin(2 * math.pi * 5 * t)) / SR
        if wave_kind == "sine":
            v = math.sin(ph)
        elif wave_kind == "tri":
            v = 2 / math.pi * math.asin(math.sin(ph))
        elif wave_kind == "soft_square":
            v = math.tanh(2.2 * math.sin(ph))
        else:
            v = math.sin(ph)
        out.append(v * env(t, a, d, s, r, dur))
    return out


def mix(*parts):
    n = max(len(p) for p in parts)
    out = [0.0] * n
    for p in parts:
        for i, v in enumerate(p):
            out[i] += v
    return out


def at(offset, samples, total):
    out = [0.0] * int(total * SR)
    start = int(offset * SR)
    for i, v in enumerate(samples):
        if start + i < len(out):
            out[start + i] += v
    return out


def noise_burst(dur, a=0.002, d=0.08, lowpass=0.4, seed=1):
    rnd = random.Random(seed)
    out = []
    y = 0.0
    for t in t_axis(dur):
        y += (rnd.uniform(-1, 1) - y) * lowpass
        out.append(y * env(t, a, d, 0.0, dur * 0.5, dur))
    return out


# ------------------------------------------------------------------- sfx ----
def sfx_click():
    write("click.wav", mix(tone(880, 0.09, 0.002, 0.05, 0.05, 0.03, "tri"),
                           tone(1320, 0.07, 0.002, 0.04, 0.02)))


def sfx_hover():
    write("hover.wav", tone(1180, 0.07, 0.004, 0.05, 0.0, 0.02, "sine"))


def sfx_pickup():
    seq = []
    for i, (f, off) in enumerate(((784, 0.0), (988, 0.07), (1175, 0.14))):
        seq.append(at(off, tone(f, 0.34, 0.005, 0.28, 0.08, 0.1, "tri"), 0.5))
    write("pickup.wav", mix(*seq))


def sfx_door():
    low = mix(noise_burst(0.45, 0.01, 0.22, 0.09, 3), tone(120, 0.4, 0.02, 0.3, 0.05, 0.1, "sine"))
    creak = []
    for t in t_axis(0.5):
        f = 520 + 260 * math.sin(2 * math.pi * 1.6 * t) + 40 * math.sin(2 * math.pi * 37 * t)
        creak.append(math.sin(2 * math.pi * f * t) * env(t, 0.08, 0.3, 0.2, 0.12, 0.5) * 0.4)
    write("door.wav", mix(low, creak))


def sfx_locked():
    write("locked.wav", mix(tone(150, 0.16, 0.004, 0.12, 0.0, 0.04, "soft_square"),
                            at(0.14, tone(120, 0.2, 0.004, 0.16, 0.0, 0.05, "soft_square"), 0.4),
                            noise_burst(0.1, 0.001, 0.04, 0.15, 9)))


def sfx_unlock():
    write("unlock.wav", mix(noise_burst(0.09, 0.001, 0.04, 0.5, 4),
                            at(0.05, tone(660, 0.1, 0.002, 0.06, 0.0, 0.03, "tri"), 0.3),
                            at(0.12, tone(990, 0.3, 0.01, 0.2, 0.1, 0.1, "tri"), 0.5)))


def sfx_correct():
    notes = [(659, 0.0), (784, 0.09), (988, 0.18), (1319, 0.27)]
    write("correct.wav", mix(*[at(o, tone(f, 0.55, 0.006, 0.4, 0.14, 0.15, "tri"), 0.9) for f, o in notes]))


def sfx_wrong():
    write("wrong.wav", mix(tone(207, 0.34, 0.006, 0.28, 0.05, 0.1, "soft_square"),
                           tone(196, 0.34, 0.006, 0.28, 0.05, 0.1, "soft_square")))


def sfx_achievement():
    notes = [(523, 0.0), (659, 0.1), (784, 0.2), (1046, 0.3), (1318, 0.42)]
    write("achievement.wav", mix(*[at(o, tone(f, 0.8, 0.01, 0.5, 0.2, 0.3, "tri"), 1.3) for f, o in notes]))


def sfx_step():
    write("step.wav", mix(noise_burst(0.1, 0.002, 0.05, 0.12, 7), tone(90, 0.08, 0.002, 0.05, 0.0, 0.02)))


def sfx_drawer():
    slide = []
    for t in t_axis(0.42):
        slide.append(math.sin(2 * math.pi * (170 + 60 * t) * t) * env(t, 0.02, 0.35, 0.3, 0.06, 0.42) * 0.5)
    write("drawer.wav", mix(noise_burst(0.38, 0.01, 0.3, 0.07, 12), slide))


def sfx_page():
    write("page.wav", mix(noise_burst(0.16, 0.01, 0.09, 0.3, 15), at(0.1, noise_burst(0.12, 0.01, 0.07, 0.3, 16), 0.3)))


def sfx_pop():
    out = []
    for t in t_axis(0.2):
        f = 900 - 500 * t / 0.2
        out.append(math.sin(2 * math.pi * f * t) * env(t, 0.003, 0.16, 0.05, 0.05, 0.2))
    write("pop.wav", out)


def sfx_win():
    mel = [(523, 0.0, 0.5), (659, 0.16, 0.5), (784, 0.32, 0.5), (1046, 0.48, 0.9),
           (784, 0.48, 0.9), (1046, 0.66, 1.3)]
    write("win.wav", mix(*[at(o, tone(f, d, 0.01, d * 0.6, 0.2, d * 0.4, "tri"), 2.1) for f, o, d in mel]))


def sfx_rustle():
    write("rustle.wav", mix(noise_burst(0.3, 0.02, 0.2, 0.25, 21), at(0.12, noise_burst(0.24, 0.02, 0.16, 0.3, 22), 0.4)))


# ---------------------------------------------------------------- music -----
def pad_chord(freqs, dur, fade=0.6, amp=0.5):
    out = [0.0] * int(dur * SR)
    for f in freqs:
        for kind, det in (("sine", 1.0), ("tri", 0.997), ("sine", 2.002)):
            ph = 0.0
            for i, t in enumerate(t_axis(dur)):
                ph += 2 * math.pi * f * det / SR
                v = math.sin(ph) if kind == "sine" else 2 / math.pi * math.asin(math.sin(ph))
                lfo = 0.75 + 0.25 * math.sin(2 * math.pi * (0.09 + f * 0.0007) * t)
                out[i] += v * lfo / len(freqs) * 0.34
    n = len(out)
    f_n = max(1, int(fade * SR))
    for i in range(f_n):
        g = i / f_n
        out[i] *= g
        out[n - 1 - i] *= g
    return [v * amp for v in out]


def music(name, chords, beat=2.2, seed=3):
    rnd = random.Random(seed)
    total = len(chords) * beat
    buf = [0.0] * int(total * SR)
    for i, ch in enumerate(chords):
        part = pad_chord(ch, beat + 1.2, 0.9, 0.55)
        start = int(i * beat * SR)
        for j, v in enumerate(part):
            if start + j < len(buf):
                buf[start + j] += v
    # gentle music-box sparkles
    scale = [1046, 1174, 1318, 1568, 1760, 2093]
    for k in range(int(total / 0.55)):
        if rnd.random() < 0.45:
            f = rnd.choice(scale)
            st = k * 0.55 + rnd.uniform(0, 0.2)
            bell = tone(f, 1.1, 0.004, 1.0, 0.0, 0.4, "sine")
            for j, v in enumerate(bell):
                idx = int(st * SR) + j
                if idx < len(buf):
                    buf[idx] += v * 0.09
    # seamless-ish loop with crossfade
    fade = int(1.2 * SR)
    out = buf[:]
    for i in range(fade):
        g = i / fade
        out[i] = buf[i] * g + buf[len(buf) - fade + i] * (1 - g)
    out = out[:len(buf) - fade]
    write(name, out)


def main():
    sfx_click(); sfx_hover(); sfx_pickup(); sfx_door(); sfx_locked(); sfx_unlock()
    sfx_correct(); sfx_wrong(); sfx_achievement(); sfx_step(); sfx_drawer(); sfx_page()
    sfx_pop(); sfx_win(); sfx_rustle()
    music("theme_home.wav", [
        (261.6, 329.6, 392.0), (246.9, 293.7, 349.2), (220.0, 261.6, 329.6),
        (233.1, 293.7, 349.2), (329.6, 415.3, 493.9), (261.6, 329.6, 392.0),
    ], beat=2.0)
    music("theme_village.wav", [
        (293.7, 370.0, 440.0), (329.6, 392.0, 493.9), (261.6, 329.6, 392.0),
        (349.2, 440.0, 523.3), (246.9, 311.1, 370.0), (329.6, 415.3, 493.9),
    ], beat=2.2, seed=8)
    music("theme_mystery.wav", [
        (220.0, 261.6, 311.1), (196.0, 233.1, 293.7), (174.6, 220.0, 261.6),
        (207.7, 246.9, 311.1), (185.0, 233.1, 277.2), (220.0, 261.6, 311.1),
    ], beat=2.6, seed=13)


if __name__ == "__main__":
    main()
