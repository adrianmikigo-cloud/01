"""104 Kałuża: naczepa odbija się w małej, falującej wodzie.
Zdjęcie: ../zdjecia/naczepa.jpg (materiał firmy).
"""
from foto import *  # noqa: F401,F403
from efekty import Final, Drobiny, plama_miekka, YY, XX
from krople import Krople

SEK = 9.0
P = plakat('naczepa', sk=1.50, sx=468, sy=330, X=540, Y=880,
           gora=120, dol=330, y_a=120, y_b=520)
P = np.clip(P, 0, 1) ** 1.12 * np.array([.76, .84, .92], 'float32') * .82 + .003
WIN = winietaf(.48, .50)
S = Final(700, 540, 900, 104, .78)
WATER = plama_miekka(540., 1450., 500., 285., 104, .20) * np.clip((YY - 1160.) / 220., 0, 1)
WATER = cv2.GaussianBlur(WATER, (0, 0), 3).astype('float32')
MAPX = np.ascontiguousarray(XX, dtype='float32')
KR = Krople(ziarno=1041, mikro=100, male=25, duze=4, od_y=80.)
DUST = Drobiny(45, 1042, (.72, .82, .92), .08, 8, -4, (.55, 1.1))


def ef(t):
    return plynnie(t, .1, .9) * (1. - plynnie(t, 5.0, 6.35))


def kam(t):
    u = plynnie(t, 0., SEK)
    return 1.02 + .04 * u, -8 + 18 * u, 5 - 12 * u


def widok(t, i, znak=True, przes=0.):
    z, dx, dy = kam(t)
    ob = ruch(P, z, dx + przes, dy, 540, 960).astype('float32')
    q = ef(t)
    # Odbicie tylko w nieregularnej kałuży; fala uspokaja się przed logo.
    fala = (5.5 * q + 1.2) * np.sin(YY * .035 + t * 2.0) + 2.0 * np.sin(XX * .021 - t * 1.3)
    mapy = np.ascontiguousarray(2520. - YY + fala, dtype='float32')
    odb = cv2.remap(ob, MAPX, mapy, cv2.INTER_LINEAR, borderMode=cv2.BORDER_REFLECT)
    a = (WATER * (.62 - .18 * plynnie(t, 4.8, 6.3)))[..., None]
    ob = ob * (1. - a) + odb * a
    # Kilka małych, nieregularnych kręgów, nie idealna siatka.
    if q > .01:
        buf = np.zeros_like(ob)
        for j in range(7):
            cx = 220 + (j * 137) % 650
            cy = 1370 + (j * 83) % 300
            rr = 3 + (j % 3) * 2 + 2 * math.sin(t * 1.4 + j)
            cv2.circle(buf, (int(cx), int(cy)), max(2, int(rr)), (.20, .28, .34), 1, cv2.LINE_AA)
        ob += buf * (WATER * q * .32)[..., None]
    KR.rys(ob, t, q)
    DUST.rys(ob, t, q)
    ob *= WIN
    if znak:
        ob = S.rys(ob, t)
    return ob


def klatka(t, i):
    return wyj(widok(t, i).astype('float32'), i)


def tlo_(t, i):
    return wyj(widok(t, i, False, 8 * math.sin(t * .45)).astype('float32'), i)


start('104-kaluza', klatka, SEK, 7.8, tlo_, 'naczepa-kaluza')
