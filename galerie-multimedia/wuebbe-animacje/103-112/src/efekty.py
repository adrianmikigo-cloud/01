"""Wspólne, spokojne efekty dla rolek WÜBBE 103–112.

Obrazy są w świetle liniowym. Cząsteczki mają małe sprite'y i miękkie
przejścia; finał logo dokłada nieregularne, ciemne tło dopiero przed znakiem.
"""
from foto import *  # noqa: F401,F403
from silnik import iskry as _iskry_nb  # noqa: F401

YY, XX = np.mgrid[0:H, 0:W].astype('float32')


def _miękki_brzeg(x, a=.72, b=1.18):
    return 1. - prog(a, b, x)


def plama_miekka(cx, cy, rx, ry, ziarno=1, niereg=.14):
    """Nieregularna, miękka plama 0..1 bez prostokątnego obramowania."""
    n = szum(ziarno, max(8, W // 4), max(8, H // 4), 95, 3)
    n = cv2.resize(n, (W, H), interpolation=cv2.INTER_LINEAR)
    d = np.hypot((XX - cx) / rx, (YY - cy) / ry) + (n - .5) * niereg
    return _miękki_brzeg(d).astype('float32')


class Final:
    """Czytelny finał: plama, ciemny kontur i właściwe kolory logo.

    `Logo(szer,cx,cy)` używa środka całego znaku. Logo nie jest przekształcane
    kolorystycznie; jedynie tło dostaje miękki, lokalny cień.
    """
    def __init__(s, szer=700, cx=540., cy=900., ziarno=1, cien=.76):
        s.szer, s.cx, s.cy = szer, cx, cy
        s.L = Logo(szer, cx, cy)
        s.C = s.L.cz('wszystko')
        s.AL = s.C[..., 3].copy()
        s.plama = plama_miekka(cx, cy, szer * .66, szer * .53, ziarno)
        s.cien = cien
        # Ciemna obwódka tylko przy krawędziach znaku, nie prostokątna maska.
        d = cv2.dilate(s.AL, np.ones((7, 7), 'uint8'))
        s.rim = cv2.GaussianBlur(d, (0, 0), 2.2).astype('float32')
        s.glow = cv2.GaussianBlur(s.AL, (0, 0), 30).astype('float32')
        # Dodatkowy, bardzo miękki cień pod drobnym zielonym podpisem.
        p = cv2.dilate(s.L.cz('podpis')[..., 3], np.ones((17, 17), 'uint8'))
        s.podpis = cv2.GaussianBlur(p, (0, 0), 13).astype('float32')

    def przygotuj(s, ob, t):
        q = plynnie(t, 5.65, 6.75)
        if q <= .001:
            return ob
        ob = ob * (1. - s.cien * q * s.plama[..., None])
        ob = ob * (1. - .48 * q * s.rim[..., None])
        ob = ob * (1. - .40 * q * s.podpis[..., None])
        ob = ob + (s.glow * (.022 * q))[..., None] * np.array([.82, .90, 1.], 'float32')
        return ob

    def rys(s, ob, t):
        q = plynnie(t, 6.30, 7.50)
        if q <= .001:
            return ob
        ob = s.przygotuj(ob, t)
        return naloz(ob, s.C, q)

    def maska(s):
        return s.AL


class Drobiny:
    """Mały pył/śnieg: dryf, własna faza i różna głębia, bez wirów."""
    def __init__(s, n=120, ziarno=1, kolor=(1., .91, .72), jasn=.18,
                 vx=18., vy=-10., r=(.65, 1.8), obszar=None):
        rng = np.random.default_rng(ziarno)
        x0, y0, x1, y1 = obszar or (-60, -60, W + 60, H + 60)
        s.x, s.y = rng.uniform(x0, x1, n), rng.uniform(y0, y1, n)
        s.vx, s.vy = vx * rng.uniform(.65, 1.35, n), vy * rng.uniform(.65, 1.35, n)
        s.f = rng.uniform(0, 6.28, n)
        s.r = rng.uniform(*r, n).astype('float64')
        s.k = np.asarray(kolor, 'float32') * jasn
        s.n = n

    def rys(s, ob, t, moc=1.):
        if moc <= .005 or s.n == 0:
            return ob
        x = (s.x + s.vx * t + 12 * np.sin(t * .73 + s.f) + 60) % (W + 120) - 60
        y = (s.y + s.vy * t + 8 * np.cos(t * .61 + s.f) + 60) % (H + 120) - 60
        a = moc * (.58 + .42 * np.sin(t * .91 + s.f * 2.3))
        c = (a[:, None] * s.k).astype('float64')
        punkty(ob, x.astype('float64'), y.astype('float64'), c,
               np.maximum(s.r, .55))
        return ob


class Deszcz:
    """Drobny deszcz: krótkie smugi 12–34 px, nie duże białe kreski."""
    def __init__(s, n=120, ziarno=1, sila=1450., dl=(12., 34.),
                 krycie=.16, kat=.075, grub=1):
        rng = np.random.default_rng(ziarno)
        s.x, s.y = rng.uniform(-80, W + 80, n), rng.uniform(-180, H + 180, n)
        s.v = sila * rng.uniform(.78, 1.22, n)
        s.dl = rng.uniform(*dl, n)
        s.f = rng.uniform(0, 6.28, n)
        s.krycie, s.kat, s.grub = krycie, kat, grub

    def rys(s, ob, t, moc=1.):
        if moc <= .005:
            return ob
        m = np.zeros((H, W), 'uint8')
        for i in range(len(s.v)):
            y = (s.y[i] + s.v[i] * t) % (H + 360) - 180
            x = s.x[i] + s.kat * y + 2.2 * math.sin(t * .63 + s.f[i])
            if not (-50 < x < W + 50):
                continue
            xa, ya = int(x), int(y)
            xb, yb = int(x - s.dl[i] * s.kat), int(y - s.dl[i])
            cv2.line(m, (xa, ya), (xb, yb), 190, s.grub, cv2.LINE_AA)
        a = cv2.GaussianBlur(m.astype('float32') / 255., (0, 0), .55)
        a = np.clip(a * s.krycie * moc, 0, .32)
        kol = np.array([.56, .69, .84], 'float32')
        return ob * (1. - a[..., None]) + a[..., None] * kol


class Mgla:
    """Trzy przesuwające się warstwy mgły o miękkich pasmach."""
    def __init__(s, ziarno=1, warstwy=3):
        s.tex = [szum(ziarno + j * 17, W, H, 105 + j * 35, 3) for j in range(warstwy)]
        s.band = []
        for j in range(warstwy):
            cy = 650 + j * 390
            sig = 360 + j * 90
            s.band.append(np.exp(-((YY - cy) / sig) ** 2).astype('float32'))
        s.kol = [np.array([.72, .80, .90], 'float32'),
                 np.array([.82, .86, .91], 'float32'),
                 np.array([.68, .77, .86], 'float32')]

    def rys(s, ob, t, moc=1.):
        if moc <= .005:
            return ob
        for j, tex in enumerate(s.tex):
            dx = int(t * (7 + j * 4)) % W
            dy = int(t * (2 + j)) % H
            m = np.roll(tex, (dy, dx), (0, 1))
            m = np.clip((m - .24) * 1.45, 0, 1)
            a = (m * s.band[j] * (.115 if j == 0 else .085) * moc)[..., None]
            ob = ob * (1. - a) + a * s.kol[j]
        return ob


class Iskry:
    """Małe iskry 1–2 px, krótki ogon i spokojna łuna."""
    def __init__(s, n=100, ziarno=1, x=540., y=1250., spread=35.,
                 v=(90., 430.), zycie=(.40, .90)):
        rng = np.random.default_rng(ziarno)
        t0 = np.sort(rng.uniform(.25, 5.75, n))
        s.P = np.c_[x + rng.normal(0, spread, n), y + rng.normal(0, 10, n),
                    rng.normal(0, 170, n), -rng.uniform(*v, n), t0,
                    rng.uniform(*zycie, n), rng.uniform(.75, 1.65, n)].astype('float64')

    def lyna(s, t):
        return .72 + .16 * math.sin(t * 2.1) + .10 * math.sin(t * 3.7 + 1.2)

    def rys(s, ob, t, moc=1.):
        if moc <= .005:
            return ob
        sp = np.zeros_like(ob)
        _iskry_nb(sp, s.P, t, 2600., 1.15, .010, .78 * moc)
        ob += sp + cv2.GaussianBlur(sp, (0, 0), 3.2) * .32
        return ob


class Chips:
    """Małe wióry 2–5 px z rotacją i oporem powietrza."""
    def __init__(s, n=180, ziarno=1, x=540., y=900., spread=45.):
        rng = np.random.default_rng(ziarno)
        t0 = np.sort(rng.uniform(.25, 5.4, n))
        s.w = Wiory(t0, x + rng.normal(0, spread, n), y + rng.normal(0, 20, n),
                    rng.normal(0, 210, n), -rng.uniform(80, 390, n), ziarno,
                    graw=1900., opor=1.35, rozm=(2., 5.), zycie=1.05)

    def rys(s, ob, t, moc=1.):
        return s.w.rys(ob, t, max(0., moc))


class Tecza:
    """Dwa łuki z przesunięciem kanałów RGB 2–4 px i pasmem Alexander."""
    def __init__(s, cx=540., cy=2260., R=1560., szer=64., ziarno=1):
        s.cx, s.cy, s.R, s.szer = cx, cy, R, szer
        d = np.hypot(XX - cx, YY - cy)
        stops = np.array([[1., .25, .30], [1., .58, .22], [1., .91, .36],
                          [.38, .90, .35], [.25, .67, 1.], [.38, .36, .96],
                          [.72, .36, .90]], 'float32')
        xs = np.linspace(0, 1, len(stops))
        spek = np.stack([np.interp(np.linspace(0, 1, 256), xs, stops[:, c])
                         for c in range(3)], -1).astype('float32')
        buf = np.zeros((H, W, 3), 'float32')
        cien = np.zeros((H, W), 'float32')
        for off, wiel, odw in ((0., 1., False), (330., .28, True)):
            for c, przes in enumerate((-2.5, 0., 2.5)):
                u = (d - (R + off + przes)) / (szer * (1.65 if odw else 1.))
                pas = np.exp(-((u / .64) ** 4)) * np.clip(1. - np.abs(u) * 1.1, 0, 1)
                pas *= np.clip((cy - YY) / 180., 0, 1)
                k = np.clip((u + 1.) * .5, 0, 1)
                if odw:
                    k = 1. - k
                kol = np.stack([np.interp(k, np.linspace(0, 1, 256), spek[:, q])
                                for q in range(3)], -1)
                buf[..., c] += (pas * kol[..., c] * wiel).astype('float32')
            u = (d - (R + off)) / (szer * (1.65 if odw else 1.))
            cien += (np.exp(-((u / .32) ** 2)) * .055 * wiel).astype('float32')
        s.buf, s.cien = buf, cien

    def rys(s, ob, t, moc=1.):
        if moc <= .005:
            return ob
        ob = ob * (1. - s.cien[..., None] * moc)
        return ob + s.buf * (.72 * moc)


class Mapa:
    """Warstwice jako cienkie linie, odsłaniane falą od środka."""
    def __init__(s, ziarno=1):
        ter = szum(ziarno, W, H, 155, 4)
        f = np.abs((ter * 10.) % 1. - .5)
        s.linie = (1. - prog(.025, .085, f)).astype('float32')
        d = np.hypot((XX - 540.) / 700., (YY - 900.) / 1050.)
        s.d = d.astype('float32')

    def rys(s, ob, t, moc=1.):
        q = plynnie(t, .8, 5.8)
        front = np.clip((q * 1.35 - s.d) * 5., 0, 1)
        a = (s.linie * front * .24 * moc)[..., None]
        kol = np.array([.12, .34, .055], 'float32')
        return ob * (1. - a) + a * kol


def kontur_z_maski(m, prog_niski=40, prog_wysoki=100, blur=.8):
    """Ostry, ale nie zapalony kontur z maski; alpha z miękką krawędzią."""
    a = cv2.Canny((np.clip(m, 0, 1) * 255).astype('uint8'), prog_niski, prog_wysoki)
    return cv2.GaussianBlur(a.astype('float32') / 255., (0, 0), blur)


def dodaj_kontur(ob, kraw, moc=.12, kolor=(.72, .82, .92)):
    a = (kraw * moc)[..., None]
    return ob * (1. - a * .25) + a * np.asarray(kolor, 'float32')
