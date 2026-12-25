"""108 Wióry: małe, obracające się drobinki z rębaka; spokojny finał logo.
Zdjęcie: ../zdjecia/rebak.jpg (materiał firmy).
"""
from foto import *  # noqa: F401,F403
from efekty import Final, Chips, Drobiny, plama_miekka, YY, XX

SEK = 9.0
P = plakat('rebak', sk=2.05, sx=610, sy=520, X=540, Y=1240,
           gora=300, dol=110, y_a=170, y_b=700)
P = np.clip(P, 0, 1) ** 1.12 * np.array([1.02, .94, .82], 'float32') * .70 + .003
WIN = winietaf(.50, .48)
S = Final(700, 540, 900, 108, .78)
ZL = plama_miekka(540., 850., 170., 130., 108, .12)
CHIPS = Chips(180, 1081, 540., 850., 55.)
DUST = Drobiny(65, 1082, (1., .84, .58), .12, 20, -7, (.55, 1.25))


def ef(t):
    return plynnie(t, .1, .9) * (1. - plynnie(t, 5.0, 6.35))


def kam(t):
    u = plynnie(t, 0., SEK)
    return 1.025 + .04 * u, -9 + 20 * u, 5 - 12 * u


def widok(t, i, znak=True, przes=0.):
    z, dx, dy = kam(t)
    ob = ruch(P, z, dx + przes, dy, 540, 960).astype('float32')
    q = ef(t)
    ob += (ZL * (.10 * q))[..., None] * np.array([1., .68, .30], 'float32')
    CHIPS.rys(ob, t, q)
    DUST.rys(ob, t, q)
    ob *= WIN
    if znak:
        ob = S.rys(ob, t)
    return ob


def klatka(t, i):
    return wyj(widok(t, i).astype('float32'), i)


def tlo_(t, i):
    return wyj(widok(t, i, False, 8 * math.sin(t * .45)).astype('float32'), i)


start('108-wiory', klatka, SEK, 7.8, tlo_, 'rebak-wiory')
