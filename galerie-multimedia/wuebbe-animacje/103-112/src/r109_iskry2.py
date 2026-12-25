"""109 Iskry 2: małe iskry po zmroku, krótki ogon i ciepła łuna.
Zdjęcie: ../zdjecia/plac.jpg (materiał firmy).
"""
from foto import *  # noqa: F401,F403
from efekty import Final, Iskry, Drobiny, Mgla, YY, XX

SEK = 9.0
P = plakat('plac', sk=1.95, sx=800, sy=470, X=540, Y=1120,
           gora=70, dol=160, y_a=150, y_b=560)
P = np.clip(P, 0, 1) ** 1.18 * np.array([.78, .86, 1.08], 'float32') * .72 + .004
WIN = winietaf(.54, .50)
S = Final(700, 540, 900, 109, .80)
ISK = Iskry(100, 1091, 650., 1250., 32., (80., 360.), (.40, .90))
DUST = Drobiny(45, 1092, (1., .72, .38), .08, 12, -5, (.55, 1.1))
MG = Mgla(1093, 2)
ZZ = np.exp(-(((XX - 650.) ** 2 + (YY - 1250.) ** 2) / (2 * 230. ** 2))).astype('float32')


def ef(t):
    return plynnie(t, .1, .9) * (1. - plynnie(t, 5.0, 6.35))


def kam(t):
    u = plynnie(t, 0., SEK)
    return 1.02 + .04 * u, -8 + 18 * u, 5 - 12 * u


def widok(t, i, znak=True, przes=0.):
    z, dx, dy = kam(t)
    ob = ruch(P, z, dx + przes, dy, 540, 960).astype('float32')
    q = ef(t)
    ob = MG.rys(ob, t, .18 + .25 * q)
    ob += (ZZ * (.12 * q * ISK.lyna(t)))[..., None] * np.array([1., .62, .25], 'float32')
    ISK.rys(ob, t, q)
    DUST.rys(ob, t, q)
    ob *= WIN
    if znak:
        ob = S.rys(ob, t)
    return ob


def klatka(t, i):
    return wyj(widok(t, i).astype('float32'), i)


def tlo_(t, i):
    return wyj(widok(t, i, False, 8 * math.sin(t * .45)).astype('float32'), i)


start('109-iskry2', klatka, SEK, 7.8, tlo_, 'plac-iskry')
