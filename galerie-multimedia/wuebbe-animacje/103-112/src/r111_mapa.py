"""111 Mapa: warstwice, kompas i pinezka nad rzędami kłód.
Zdjęcie: ../zdjecia/tory.jpg (materiał firmy).
"""
from foto import *  # noqa: F401,F403
from efekty import Final, Mapa, YY, XX

SEK = 9.0
P = plakat('tory', sk=2.50, sx=520, sy=420, X=540, Y=1180,
           gora=90, dol=60, y_a=150, y_b=560)
P = np.clip(P, 0, 1) ** 1.18 * np.array([.78, .88, 1.04], 'float32') * .68 + .004
WIN = winietaf(.50, .48)
S = Final(700, 540, 900, 111, .80)
MAP = Mapa(1111)


def ef(t):
    return plynnie(t, .1, .9) * (1. - plynnie(t, 5.0, 6.35))


def kam(t):
    u = plynnie(t, 0., SEK)
    return 1.02 + .04 * u, -8 + 18 * u, 5 - 12 * u


def dekoracje(ob, t):
    q = plynnie(t, .8, 2.0)
    if q <= .001:
        return ob
    # Geometryczna róża wiatrów bez dodatkowych napisów.
    cx, cy, r = 180., 1590., 58.
    kol = (.18 * q, .38 * q, .07 * q)
    cv2.circle(ob, (int(cx), int(cy)), int(r), kol, 2, cv2.LINE_AA)
    cv2.circle(ob, (int(cx), int(cy)), 5, kol, -1, cv2.LINE_AA)
    a = -math.pi / 2 + .55 * (1. - plynnie(t, 1.0, 4.0)) * math.sin(t * 2.2)
    x2, y2 = cx + math.cos(a) * 45., cy + math.sin(a) * 45.
    cv2.line(ob, (int(cx), int(cy)), (int(x2), int(y2)), kol, 3, cv2.LINE_AA)
    # Pinezka opada i zostaje na miejscu; bez wymyślonych etykiet.
    u = plynnie(t, 3.3, 4.1)
    px, py = 902., 1010. + 205. * u
    pk = (.16 * q, .34 * q, .06 * q)
    cv2.circle(ob, (int(px), int(py)), 18, pk, 2, cv2.LINE_AA)
    cv2.circle(ob, (int(px), int(py)), 5, pk, -1, cv2.LINE_AA)
    cv2.line(ob, (int(px), int(py + 18)), (int(px), int(py + 48)), pk, 3, cv2.LINE_AA)
    return ob


def widok(t, i, znak=True, przes=0.):
    z, dx, dy = kam(t)
    ob = ruch(P, z, dx + przes, dy, 540, 960).astype('float32')
    q = ef(t)
    ob = MAP.rys(ob, t, q)
    ob = dekoracje(ob, t)
    ob *= WIN
    if znak:
        ob = S.rys(ob, t)
    return ob


def klatka(t, i):
    return wyj(widok(t, i).astype('float32'), i)


def tlo_(t, i):
    return wyj(widok(t, i, False, 8 * math.sin(t * .45)).astype('float32'), i)


start('111-mapa', klatka, SEK, 7.8, tlo_, 'tory-mapa')
