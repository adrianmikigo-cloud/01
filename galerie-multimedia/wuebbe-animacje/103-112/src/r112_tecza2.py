"""112 Tęcza 2: optyczny łuk z dyspersją, druga tęcza i parujące krople.
Zdjęcie: ../zdjecia/pole.jpg (materiał firmy).
"""
from foto import *  # noqa: F401,F403
from efekty import Final, Tecza, Deszcz, Mgla, YY, XX
from krople import Krople

SEK = 9.0
P = plakat('pole', sk=1.90, sx=610, sy=470, X=540, Y=1090,
           gora=200, dol=120, y_a=130, y_b=560)
P = np.clip(P, 0, 1) ** 1.08 * np.array([.78, .86, 1.04], 'float32') * .76 + .004
WIN = winietaf(.48, .50)
S = Final(700, 540, 900, 112, .80)
NIEBO = (np.clip((1100. - YY) / 640., 0, 1) ** 1.1 * np.clip((XX - 180.) / 560., 0, 1)).astype('float32')
TCZ = Tecza(540., 2260., 1560., 64., 112)
MG = Mgla(1121, 2)
D = Deszcz(60, 1122, 1250., (10., 24.), .08, .055, 1)
KR = Krople(ziarno=1123, mikro=100, male=25, duze=4, od_y=40.)


def ef(t):
    return plynnie(t, .1, .9) * (1. - plynnie(t, 5.0, 6.35))


def kam(t):
    u = plynnie(t, 0., SEK)
    return 1.02 + .04 * u, -8 + 18 * u, 5 - 12 * u


def widok(t, i, znak=True, przes=0.):
    z, dx, dy = kam(t)
    ob = ruch(P, z, dx + przes, dy, 540, 960).astype('float32')
    q = ef(t)
    ob *= (1. - .42 * NIEBO[..., None])
    moc = plynnie(t, .5, 4.2) * (1. - plynnie(t, 5.0, 6.35))
    ob = TCZ.rys(ob, t, moc)
    ob = MG.rys(ob, t, .16 + .25 * q)
    ob = D.rys(ob, t, q * (1. - plynnie(t, 3.8, 4.5)))
    KR.rys(ob, t, 1. - plynnie(t, 1.0, 5.8))
    ob *= WIN
    if znak:
        ob = S.rys(ob, t)
    return ob


def klatka(t, i):
    return wyj(widok(t, i).astype('float32'), i)


def tlo_(t, i):
    return wyj(widok(t, i, False, 8 * math.sin(t * .45)).astype('float32'), i)


start('112-tecza2', klatka, SEK, 7.8, tlo_, 'pole-tecza')
