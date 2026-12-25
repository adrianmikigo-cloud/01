"""107 Deszcz 2: drobny deszcz na mokrej szybie i jeden miękki wycieraczka.
Zdjęcie: ../zdjecia/transport.jpg (materiał firmy).
"""
from foto import *  # noqa: F401,F403
from efekty import Final, Deszcz, YY, XX
from krople import Krople

SEK = 9.0
P = plakat('transport', sk=1.75, sx=660, sy=350, X=520, Y=1080,
           gora=260, dol=190, y_a=240, y_b=560)
P = np.clip(P, 0, 1) ** 1.22 * np.array([.72, .84, 1.05], 'float32') * .58 + .004
WIN = winietaf(.52, .48)
S = Final(700, 540, 900, 107, .80)
D1 = Deszcz(105, 1071, 1350., (12., 28.), .12, .065, 1)
D2 = Deszcz(55, 1072, 1900., (20., 38.), .10, .10, 1)
KR = Krople(ziarno=1073, mikro=120, male=30, duze=5, od_y=60.)
OY, OX = 2320., 470.
RAD = np.hypot(XX - OX, YY - OY).astype('float32')
ANG = np.arctan2(YY - OY, XX - OX).astype('float32')
SECTOR = ((RAD > 720.) & (RAD < 1900.) & (ANG > -2.95) & (ANG < -1.05)).astype('float32')


def ef(t):
    return plynnie(t, .1, .9) * (1. - plynnie(t, 5.0, 6.35))


def kam(t):
    u = plynnie(t, 0., SEK)
    return 1.02 + .04 * u, -8 + 18 * u, 5 - 12 * u


def widok(t, i, znak=True, przes=0.):
    z, dx, dy = kam(t)
    ob = ruch(P, z, dx + przes, dy, 540, 960).astype('float32')
    q = ef(t)
    # Mokre szkło: lekka, jednolita mgiełka bez dużych plam.
    ob = cv2.GaussianBlur(ob, (0, 0), .65) * .82 + ob * .18
    ob = D1.rys(ob, t, q)
    ob = D2.rys(ob, t, q)
    KR.rys(ob, t, q)
    # Jedno przejście wycieraczki; krawędź pasa jest rozmyta na 1–2 px.
    u = plynnie(t, 2.1, 4.35)
    if u > .001:
        threshold = -2.95 + 1.90 * u
        wipe = SECTOR * np.clip((threshold - ANG) / .10, 0, 1)
        wipe = cv2.GaussianBlur(wipe, (0, 0), 1.2)
        czyste = cv2.GaussianBlur(ob, (0, 0), 2.0)
        ob = ob * (1. - .48 * wipe[..., None]) + czyste * (.48 * wipe[..., None])
    ob *= WIN
    if znak:
        ob = S.rys(ob, t)
    return ob


def klatka(t, i):
    return wyj(widok(t, i).astype('float32'), i)


def tlo_(t, i):
    return wyj(widok(t, i, False, 8 * math.sin(t * .45)).astype('float32'), i)


start('107-deszcz2', klatka, SEK, 7.8, tlo_, 'transport-deszcz')
