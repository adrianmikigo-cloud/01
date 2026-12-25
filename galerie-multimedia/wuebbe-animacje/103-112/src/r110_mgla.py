"""110 Mgła: trzy warstwy porannej mgły i światło odsłaniające maszynę.
Zdjęcie: ../zdjecia/lot.jpg (materiał firmy).
"""
from foto import *  # noqa: F401,F403
from efekty import Final, Mgla, YY, XX, kontur_z_maski, dodaj_kontur

SEK = 9.0
P = plakat('lot', sk=2.00, sx=1120, sy=400, X=560, Y=1080,
           gora=200, dol=100, y_a=140, y_b=500)
P = np.clip(P, 0, 1) ** 1.16 * np.array([.82, .90, 1.08], 'float32') * .70 + .004
WIN = winietaf(.48, .48)
S = Final(700, 540, 900, 110, .80)
MG = Mgla(1101, 3)
SL = np.exp(-(((XX - 180.) / 250.) ** 2 + ((YY - 350.) / 850.) ** 2)).astype('float32')
# Kontur z tej samej transformacji co plakat: miękki brzeg 0,8 px, bez dilate.
_raw = rozszerz(maskaz('lot'), 200, 100, 140, 500)
_z = 2.00 / FZ
_M = np.float32([[ _z, 0, 560 + ZAP - 1120 * 2.00],
                 [0, _z, 1080 + ZAP - (400 + 200) * 2.00]])
_poster = cv2.warpAffine(_raw, _M, (W + 2 * ZAP, H + 2 * ZAP),
                         flags=cv2.INTER_LINEAR, borderMode=cv2.BORDER_CONSTANT)
KRAW = kontur_z_maski(_poster, 40, 100, .8)


def ef(t):
    return plynnie(t, .1, .9) * (1. - plynnie(t, 5.0, 6.35))


def kam(t):
    u = plynnie(t, 0., SEK)
    return 1.02 + .04 * u, -8 + 18 * u, 5 - 12 * u


def widok(t, i, znak=True, przes=0.):
    z, dx, dy = kam(t)
    ob = ruch(P, z, dx + przes, dy, 540, 960).astype('float32')
    q = ef(t)
    ob += (SL * (.09 * (.35 + .65 * q)))[..., None] * np.array([1., .88, .66], 'float32')
    ob = MG.rys(ob, t, .30 + .70 * q)
    kraw = ruch(KRAW, z, dx + przes, dy, 540, 960)
    ob = dodaj_kontur(ob, kraw, .10 * q)
    ob *= WIN
    if znak:
        ob = S.rys(ob, t)
    return ob


def klatka(t, i):
    return wyj(widok(t, i).astype('float32'), i)


def tlo_(t, i):
    return wyj(widok(t, i, False, 8 * math.sin(t * .45)).astype('float32'), i)


start('110-mgla', klatka, SEK, 7.8, tlo_, 'lot-mgla')
