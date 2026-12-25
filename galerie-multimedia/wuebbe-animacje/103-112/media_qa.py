"""Audyt plików MP4 paczki 103–112 (ffmpeg z imageio-ffmpeg).
Użycie: python media_qa.py [nazwa_mastera ...]
"""
import json
import re
import subprocess
import sys
from pathlib import Path

import imageio_ffmpeg
import numpy as np
from PIL import Image

ROOT = Path(__file__).resolve().parent
FF = imageio_ffmpeg.get_ffmpeg_exe()
SLUGS = {
    '103': ('promienie', 'forwarder-promienie'),
    '104': ('kaluza', 'naczepa-kaluza'),
    '105': ('pyl', 'droga-pyl'),
    '106': ('snieg', 'drzewo-snieg'),
    '107': ('deszcz2', 'transport-deszcz'),
    '108': ('wiory', 'rebak-wiory'),
    '109': ('iskry2', 'plac-iskry'),
    '110': ('mgla', 'lot-mgla'),
    '111': ('mapa', 'tory-mapa'),
    '112': ('tecza2', 'pole-tecza'),
}


def probe(p):
    r = subprocess.run([FF, '-hide_banner', '-i', str(p)], capture_output=True, text=True)
    text = r.stderr
    dur = re.search(r'Duration: (\d+):(\d+):(\d+(?:\.\d+)?)', text)
    video = re.search(r'Video: h264[^\n]*?(\d{3,4})x(\d{3,4})[^\n]*?(\d+(?:\.\d+)?) fps', text)
    if not video:
        video = re.search(r'Video: h264[^\n]*?(\d{3,4})x(\d{3,4})', text)
    decoded = subprocess.run([FF, '-v', 'error', '-i', str(p), '-f', 'null', '-'], capture_output=True)
    return {
        'file': str(p.relative_to(ROOT)), 'bytes': p.stat().st_size,
        'duration_s': round(int(dur[1]) * 3600 + int(dur[2]) * 60 + float(dur[3]), 3) if dur else None,
        'width': int(video[1]) if video and video.lastindex >= 2 else None,
        'height': int(video[2]) if video and video.lastindex >= 2 else None,
        'fps': float(video[3]) if video and video.lastindex >= 3 else None,
        'h264_yuv420p': 'h264' in text and 'yuv420p' in text,
        'audio': 'Audio:' in text,
        'decode_ok': decoded.returncode == 0 and not decoded.stderr,
    }


def small_frames(p):
    raw = subprocess.check_output([FF, '-v', 'error', '-i', str(p), '-vf', 'scale=54:96',
                                   '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'])
    a = np.frombuffer(raw, dtype='uint8').reshape(-1, 96, 54, 3).astype('float32') / 255.
    return a @ np.array([.2126, .7152, .0722], 'float32')


def flicker(y):
    # Duże kafelki, nie pojedyncze cząsteczki. Lokalne maksima/minima o
    # amplitudzie >=0,06 i co najmniej trzy w jednej sekundzie.
    n = len(y)
    tiles = y.reshape(n, 6, 16, 9, 6).mean(axis=(2, 4))
    d = np.diff(tiles, axis=0)
    turns = (d[:-1] * d[1:] < 0) & (np.abs(d[:-1]) >= .06) & (np.abs(d[1:]) >= .06)
    bad = np.zeros(tiles.shape[1:], bool)
    for start in range(0, max(1, n - 30), 15):
        z = turns[start:start + 29]
        if z.shape[0]:
            bad |= z.sum(axis=0) >= 3
    return {'flicker_share': round(float(bad.mean()), 4),
            'max_mean_frame_delta': round(float(np.abs(np.diff(y.mean(axis=(1, 2)))).max()), 4)}


def one(ident):
    slug, bg = SLUGS[ident]
    name = f'wuebbe_rolka-{ident}-{slug}_v1'
    master = ROOT / f'{name}.mp4'
    preview = ROOT / 'podglad' / f'{name}.mp4'
    cover = ROOT / 'okladki' / f'{name}.jpg'
    background = ROOT / 'tla' / 'ruchome' / f'tlo_{bg}_9x16.mp4'
    out = {'id': ident, 'master': probe(master), 'preview': probe(preview),
           'cover': {'size': list(Image.open(cover).size), 'bytes': cover.stat().st_size},
           'background': probe(background)}
    y = small_frames(master)
    out['master'].update(flicker(y))
    yb = small_frames(background)
    out['background']['loop_mean_abs_delta'] = round(float(np.abs(yb[0] - yb[-1]).mean()), 4)
    print(json.dumps(out, ensure_ascii=False))


if __name__ == '__main__':
    ids = sys.argv[1:] or list(SLUGS)
    for ident in ids:
        one(ident)
