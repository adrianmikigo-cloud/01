"""Szybki audyt klatki finałowej jednej rolki 103–112.
Użycie: python qa.py r103_promienie [r104_kaluza ...]
"""
import importlib
import json
import sys
from pathlib import Path

import cv2
import numpy as np

SRC = Path(__file__).resolve().parent / 'src'
sys.path.insert(0, str(SRC))
import silnik  # noqa: E402
silnik.film = lambda *a, **k: None
silnik.tlo_film = lambda *a, **k: None


def stats(y, m):
    a = y[m]
    if not a.size:
        return None
    return {'n': int(a.size), 'med': round(float(np.median(a)), 3),
            'p5': round(float(np.percentile(a, 5)), 3),
            'mean': round(float(np.mean(a)), 3)}


def one(name):
    sys.argv = [sys.argv[0]]
    m = importlib.import_module(name)
    t, i = 7.8, 234
    f = m.klatka(t, i)
    y = (f[..., 0].astype('float32') * .2126 + f[..., 1] * .7152 + f[..., 2] * .0722) / 255.
    al = m.S.AL
    allm = al > .10
    yy, xx = np.nonzero(allm)
    box = [int(xx.min()), int(yy.min()), int(xx.max()), int(yy.max())] if len(xx) else []
    white = np.zeros(al.shape, bool)
    green = np.zeros(al.shape, bool)
    for group in ('ring', 'slowo', 'gmbh'):
        q = m.S.L.cz(group)
        a = q[..., 3]
        # Białe części: kolor po odpremnożeniu jest neutralny.
        rgb = q[..., :3] / np.maximum(a[..., None], 1e-4)
        white |= (a > .45) & (rgb.max(2) - rgb.min(2) < .20)
    for group in ('kolo', 'podpis'):
        q = m.S.L.cz(group)
        a = q[..., 3]
        rgb = q[..., :3] / np.maximum(a[..., None], 1e-4)
        green |= (a > .35) & (rgb[..., 1] > rgb[..., 0] * 1.25) & (rgb[..., 1] > rgb[..., 2] * 1.5)
    near = (cv2.dilate(allm.astype('uint8'), np.ones((25, 25), 'uint8')) > 0) & ~allm
    # Nie bierzemy pikseli innych części logo do tła obok zieleni.
    near_green = (cv2.dilate(green.astype('uint8'), np.ones((31, 31), 'uint8')) > 0) & ~allm
    out = {'id': name, 'frame': list(f.shape), 'logo_box': box,
           'frame_mean': round(float(y.mean()), 3), 'bright_.9': round(float((y > .9).mean()), 4),
           'white': stats(y, white), 'green': stats(y, green),
           'bg_near_logo': stats(y, near), 'bg_near_green': stats(y, near_green)}
    print(json.dumps(out, ensure_ascii=False))


if __name__ == '__main__':
    for name in sys.argv[1:]:
        one(name)
