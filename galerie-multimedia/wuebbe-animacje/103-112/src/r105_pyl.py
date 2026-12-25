"""105 Pył: złote drobiny dryfują nad leśną drogą i osiadają przed logo.
Zdjęcie: ../zdjecia/droga.jpg (materiał firmy).
"""
from foto import *  # noqa: F401,F403
from efekty import Final, Drobiny, plama_miekka, YY, XX

SEK = 9.0
P = plakat('droga', sk=2.30, sx=600, sy=420, X=560, Y=1150,
           gora=90, dol=40, y_a=200, y_b=640)
P = np.clip(P, 0, 1) ** 1.10 * np.array([1.02, .94, .80], 'float32') * .80 + .003
WIN = winietaf(.50, .48)
S = Final(700, 540, 900, 105, .78)
CHMURA = plama_miekka(330., 1190., 360., 500., 105, .22)
SWIATLO = np.exp(-(((XX - 180.) / 310.) ** 2 + ((YY - 280.) / 700.) ** 2)).astype('float32')
DUST = Drobiny(155, 1051, (1., .86, .58), .24, 28, -8, (.60, 1.65))
DUST2 = Drobiny(70, 1052, (1., .93, .72), .14, 46, -14, (.50, 1.15))


def ef(t):
    return plynnie(t, .1, .9) * (1. - plynnie(t, 5.0, 6.35))


def kam(t):
    u = plynnie(t, 0., SEK)
    return 1.025 + .04 * u, -9 + 20 * u, 5 - 12 * u


def widok(t, i, znak=True, przes=0.):
    z, dx, dy = kam(t)
    ob = ruch(P, z, dx + przes, dy, 540, 960).astype('float32')
    q = ef(t)
    ob += (SWIATLO * (.10 * q))[..., None] * np.array([1., .82, .52], 'float32')
    ob += (CHMURA * (.035 * q * (.8 + .2 * math.sin(t * .6))))[..., None] * np.array([1., .78, .48], 'float32')
    DUST.rys(ob, t, q)
    DUST2.rys(ob, t, q)
    ob *= WIN
    if znak:
        ob = S.rys(ob, t)
    return ob


def klatka(t, i):
    return wyj(widok(t, i).astype('float32'), i)


def tlo_(t, i):
    return wyj(widok(t, i, False, 8 * math.sin(t * .45)).astype('float32'), i)


start('105-pyl', klatka, SEK, 7.8, tlo_, 'droga-pyl')
