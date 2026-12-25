"""106 Śnieg: trzy plany drobnych płatków nad zimowym drewnem.
Zdjęcie: ../zdjecia/drzewo.jpg (materiał firmy; zimowy efekt jest animacją).
"""
from foto import *  # noqa: F401,F403
from efekty import Final, Drobiny, Mgla, YY, XX

SEK = 9.0
P = plakat('drzewo', sk=3.05, sx=845, sy=315, X=540, Y=1100,
           gora=14, dol=14, y_a=10, y_b=600)
P = np.clip(P, 0, 1) ** 1.15 * np.array([.76, .86, 1.06], 'float32') * .58 + .004
WIN = winietaf(.48, .50)
S = Final(700, 540, 900, 106, .92)
MG = Mgla(1061, 2)
FAR = Drobiny(85, 1062, (.78, .88, 1.), .20, 12, 34, (.55, 1.15))
MID = Drobiny(70, 1063, (.86, .93, 1.), .25, 20, 62, (.75, 1.65))
NEAR = Drobiny(35, 1064, (.90, .96, 1.), .22, 30, 96, (1.15, 2.15))
# Szron tylko przy krawędziach; środek pozostaje czytelny.
EDGE = np.clip((180. - np.minimum(XX, W - XX)) / 180., 0, 1) + np.clip((120. - np.minimum(YY, H - YY)) / 120., 0, 1)
EDGE = np.clip(EDGE, 0, 1).astype('float32')


def ef(t):
    return plynnie(t, .1, .9) * (1. - plynnie(t, 5.0, 6.35))


def kam(t):
    u = plynnie(t, 0., SEK)
    return 1.025 + .04 * u, -8 + 18 * u, 5 - 12 * u


def widok(t, i, znak=True, przes=0.):
    z, dx, dy = kam(t)
    ob = ruch(P, z, dx + przes, dy, 540, 960).astype('float32')
    q = ef(t)
    ob = MG.rys(ob, t, .22 + .35 * q)
    ob += (EDGE * (.10 + .08 * q))[..., None] * np.array([.72, .84, 1.], 'float32')
    FAR.rys(ob, t, q)
    MID.rys(ob, t, q)
    NEAR.rys(ob, t, q)
    ob *= WIN
    if znak:
        ob = S.rys(ob, t)
    return ob


def klatka(t, i):
    return wyj(widok(t, i).astype('float32'), i)


def tlo_(t, i):
    return wyj(widok(t, i, False, 8 * math.sin(t * .45)).astype('float32'), i)


start('106-snieg', klatka, SEK, 7.8, tlo_, 'drzewo-snieg')
