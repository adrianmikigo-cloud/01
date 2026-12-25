"""103 Promienie: światło między koronami nad harwesterem; drobny pył.
Zdjęcie: ../zdjecia/forwarder.jpg (materiał firmy).
"""
from foto import *  # noqa: F401,F403
from efekty import Final, Drobiny, YY, XX

SEK = 9.0
P = plakat('forwarder', sk=2.30, sx=450, sy=420, X=520, Y=1180,
           gora=190, dol=60, y_a=150, y_b=640)
P = np.clip(P, 0, 1) ** 1.16 * np.array([.82, .86, .90], 'float32') * .88 + .003
WIN = winietaf(.50, .48)
S = Final(700, 540, 900, 103, .78)

# Trzy miękkie snopy; szum łamie ich brzeg, żeby nie przypominały geometrycznych pasów.
SNOPY = []
for j, (kat, szer) in enumerate(((101., 48.), (109., 62.), (117., 40.))):
    a = math.radians(kat)
    dx, dy = XX - 1000., YY + 120.
    wzd = dx * math.cos(a) + dy * math.sin(a)
    popr = -dx * math.sin(a) + dy * math.cos(a)
    m = np.exp(-(popr / szer) ** 2) * np.clip(wzd / 180., 0, 1) * np.clip((1900. - wzd) / 500., 0, 1)
    SNOPY.append(m.astype('float32'))
SNOP = sum(SNOPY) / 3.
BRANCH = np.zeros((H, W), 'uint8')
cv2.fillPoly(BRANCH, [np.array([(0, 1550), (240, 1320), (420, 1510), (180, 1920), (0, 1920)])], 255)
BRANCH = cv2.GaussianBlur(BRANCH.astype('float32') / 255., (0, 0), 9)
DUST = Drobiny(125, 1031, (1., .88, .65), .22, 22, -9, (.60, 1.55))
DUST2 = Drobiny(55, 1032, (1., .94, .78), .13, 38, -15, (.55, 1.15))


def ef(t):
    return plynnie(t, .1, .9) * (1. - plynnie(t, 5.0, 6.35))


def kam(t):
    u = plynnie(t, 0., SEK)
    return 1.025 + .045 * u, -10 + 22 * u, 6 - 13 * u


def widok(t, i, znak=True, przes=0.):
    z, dx, dy = kam(t)
    ob = ruch(P, z, dx + przes, dy, 540, 960).astype('float32')
    q = ef(t)
    ob += (SNOP * (.12 * q * ( .92 + .08 * math.sin(t * .7))))[..., None] * np.array([1., .83, .56], 'float32')
    ob *= (1. - .24 * BRANCH[..., None])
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


start('103-promienie', klatka, SEK, 7.8, tlo_, 'forwarder-promienie')
