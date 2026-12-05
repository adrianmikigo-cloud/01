#!/usr/bin/env python3
"""Generator statycznych zasobów LLGames: postacie, pomieszczenia, przedmioty, ikony, dźwięki.
Uruchomienie: python3 tools/gen.py   (tylko przy zmianie grafiki — gra nie wymaga build-stepu)
"""
import math
import os
import struct
import wave

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))


def out(rel, content):
    p = os.path.join(ROOT, rel)
    os.makedirs(os.path.dirname(p), exist_ok=True)
    with open(p, 'w', encoding='utf-8') as f:
        f.write(content)


def R(x, y, w, h, fill, rx=0, extra=''):
    return f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="{rx}" fill="{fill}" {extra}/>'


def C(cx, cy, r, fill, extra=''):
    return f'<circle cx="{cx}" cy="{cy}" r="{r}" fill="{fill}" {extra}/>'


def E(cx, cy, rx, ry, fill, extra=''):
    return f'<ellipse cx="{cx}" cy="{cy}" rx="{rx}" ry="{ry}" fill="{fill}" {extra}/>'


def P(d, fill, extra=''):
    return f'<path d="{d}" fill="{fill}" {extra}/>'


def L(x1, y1, x2, y2, color, w=6):
    return f'<line x1="{x1}" y1="{y1}" x2="{x2}" y2="{y2}" stroke="{color}" stroke-width="{w}" stroke-linecap="round"/>'


INK = '#2C2340'


# ---------------------------------------------------------------- POSTACIE
CHARS = [
    # ── Zosia i Kuba: bohaterowie nowej gry (przygotowanie, LLGames bez zmian)
    dict(id='zosia', name='Zosia', skin='#F7C9A6', hair='#8B5A2B', cloth='#FF6FB5',
         shoe='#3DD6C4', acc='bow', cheek='#FFB1A0'),
    dict(id='kuba', name='Kuba', skin='#F3D2B3', hair='#4A3222', cloth='#3DD6C4',
         shoe='#FFD447', acc='cap', cheek='#E8B79A'),
    dict(id='mila', name='Mila', skin='#FFD3B8', hair='#FF6FB5', cloth='#3DD6C4',
         shoe='#9B6BFF', acc='bow', cheek='#FF9CC7'),
    dict(id='bobo', name='Bobo', skin='#8FD3FF', hair='#2E77D0', cloth='#FFD447',
         shoe='#FF6FB5', acc='cap', cheek='#63B8F0'),
    dict(id='kiki', name='Kiki', skin='#F7C9A6', hair='#9B6BFF', cloth='#FF9147',
         shoe='#3DD6C4', acc='glasses', cheek='#FFB1A0'),
    dict(id='zek', name='Zek', skin='#B7E88A', hair='#3F9A4F', cloth='#FF6FB5',
         shoe='#FFD447', acc='leaf', cheek='#8FD06A'),
]

EMOTIONS = ['radosc', 'smiech', 'zdziwienie', 'smutek']


def char_svg(c, emo):
    s = [f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" width="512" height="512">']
    s.append(R(0, 0, 512, 512, 'none'))
    # cień
    s.append(E(256, 470, 132, 26, 'rgba(44,35,64,0.18)'))
    # nogi + buty
    s.append(R(224, 340, 26, 92, c['skin'], 13))
    s.append(R(262, 340, 26, 92, c['skin'], 13))
    s.append(R(210, 424, 54, 30, c['shoe'], 15, f'stroke="{INK}" stroke-width="6"'))
    s.append(R(248, 424, 54, 30, c['shoe'], 15, f'stroke="{INK}" stroke-width="6"'))
    # sukienka / koszulka
    if c['id'] in ('mila', 'kiki'):
        s.append(P('M196 250 h120 l34 128 h-188 z', c['cloth'], f'stroke="{INK}" stroke-width="7" stroke-linejoin="round"'))
        s.append(R(196, 246, 120, 40, c['cloth'], 20, f'stroke="{INK}" stroke-width="7"'))
    else:
        s.append(R(192, 250, 128, 118, c['cloth'], 34, f'stroke="{INK}" stroke-width="7"'))
        s.append(R(196, 352, 120, 34, '#5A4B82', 16, f'stroke="{INK}" stroke-width="6"'))
    # ręce
    s.append(f'<g stroke="{INK}" stroke-width="7" stroke-linecap="round">')
    s.append(f'<path d="M196 278 q-54 26 -50 84" fill="none" stroke="{INK}" stroke-width="30"/>')
    s.append(f'<path d="M316 278 q54 26 50 84" fill="none" stroke="{INK}" stroke-width="30"/>')
    s.append('</g>')
    s.append(f'<path d="M196 278 q-54 26 -50 84" fill="none" stroke="{c["skin"]}" stroke-width="20" stroke-linecap="round"/>')
    s.append(f'<path d="M316 278 q54 26 50 84" fill="none" stroke="{c["skin"]}" stroke-width="20" stroke-linecap="round"/>')
    s.append(C(146, 366, 17, c['skin'], f'stroke="{INK}" stroke-width="6"'))
    s.append(C(366, 366, 17, c['skin'], f'stroke="{INK}" stroke-width="6"'))
    # uszy
    s.append(C(164, 208, 20, c['skin'], f'stroke="{INK}" stroke-width="6"'))
    s.append(C(348, 208, 20, c['skin'], f'stroke="{INK}" stroke-width="6"'))
    # głowa
    s.append(C(256, 196, 94, c['skin'], f'stroke="{INK}" stroke-width="8"'))

    # włosy
    if c['id'] == 'mila':
        s.append(P('M162 190 q-4 -104 94 -104 q98 0 94 104 q-18 -46 -94 -46 q-76 0 -94 46 z', c['hair'], f'stroke="{INK}" stroke-width="7"'))
        s.append(C(168, 122, 34, c['hair'], f'stroke="{INK}" stroke-width="7"'))
        s.append(C(344, 122, 34, c['hair'], f'stroke="{INK}" stroke-width="7"'))
    elif c['id'] == 'bobo':
        s.append(P('M160 176 q6 -92 96 -92 q90 0 96 92 q-30 -22 -96 -22 q-66 0 -96 22 z', c['hair'], f'stroke="{INK}" stroke-width="7"'))
    elif c['id'] == 'kiki':
        s.append(P('M156 200 q0 -112 100 -112 q100 0 100 112 q-12 60 -22 60 q-6 -74 -78 -74 q-72 0 -78 74 q-10 0 -22 -60 z', c['hair'], f'stroke="{INK}" stroke-width="7"'))
        s.append(P('M186 128 q70 -40 140 0 q-14 44 -70 44 q-56 0 -70 -44 z', c['hair'], f'stroke="{INK}" stroke-width="6"'))
    else:
        s.append(P('M170 168 q4 -34 26 -30 q2 -32 30 -22 q6 -30 34 -16 q10 -24 34 -8 q16 -16 34 6 q26 -6 30 26 q22 2 22 44 q-26 -30 -106 -30 q-78 0 -104 30 z', c['hair'], f'stroke="{INK}" stroke-width="7"'))

    # oczy / usta
    lx, rx, ey = 222, 290, 196
    if emo == 'smiech':
        s.append(f'<path d="M{lx-16} {ey} q16 -18 32 0" fill="none" stroke="{INK}" stroke-width="8" stroke-linecap="round"/>')
        s.append(f'<path d="M{rx-16} {ey} q16 -18 32 0" fill="none" stroke="{INK}" stroke-width="8" stroke-linecap="round"/>')
        s.append(P(f'M228 232 q28 40 56 0 q-28 18 -56 0 z', '#7A3B57', f'stroke="{INK}" stroke-width="6"'))
    elif emo == 'zdziwienie':
        s.append(C(lx, ey, 17, '#FFFFFF', f'stroke="{INK}" stroke-width="6"'))
        s.append(C(rx, ey, 17, '#FFFFFF', f'stroke="{INK}" stroke-width="6"'))
        s.append(C(lx, ey + 2, 8, INK))
        s.append(C(rx, ey + 2, 8, INK))
        s.append(E(256, 246, 15, 19, '#7A3B57', f'stroke="{INK}" stroke-width="6"'))
    elif emo == 'smutek':
        s.append(C(lx, ey + 2, 12, INK))
        s.append(C(rx, ey + 2, 12, INK))
        s.append(L(lx - 20, ey - 30, lx + 18, ey - 20, INK, 7))
        s.append(L(rx + 20, ey - 30, rx - 18, ey - 20, INK, 7))
        s.append(f'<path d="M232 252 q24 -20 48 0" fill="none" stroke="{INK}" stroke-width="7" stroke-linecap="round"/>')
        s.append(P('M300 224 q10 26 0 34 q-12 -8 0 -34 z', '#63C8FF', f'stroke="{INK}" stroke-width="4"'))
    else:
        s.append(C(lx, ey, 15, INK))
        s.append(C(rx, ey, 15, INK))
        s.append(C(lx + 5, ey - 5, 5, '#FFFFFF'))
        s.append(C(rx + 5, ey - 5, 5, '#FFFFFF'))
        s.append(f'<path d="M228 238 q28 30 56 0" fill="none" stroke="{INK}" stroke-width="8" stroke-linecap="round"/>')

    # rumieńce
    s.append(E(196, 224, 20, 12, c['cheek'], 'opacity="0.75"'))
    s.append(E(316, 224, 20, 12, c['cheek'], 'opacity="0.75"'))

    # dodatki
    if c['acc'] == 'bow':
        s.append(P('M198 100 q-30 -26 -46 2 q-4 30 30 28 q-34 6 -26 32 q22 16 42 -20 z', '#FFD447', f'stroke="{INK}" stroke-width="6"'))
        s.append(P('M222 100 q30 -26 46 2 q4 30 -30 28 q34 6 26 32 q-22 16 -42 -20 z', '#FFD447', f'stroke="{INK}" stroke-width="6"'))
        s.append(C(210, 118, 12, '#FF9147', f'stroke="{INK}" stroke-width="5"'))
    elif c['acc'] == 'cap':
        s.append(P('M158 152 q6 -96 98 -96 q92 0 98 96 q-98 -34 -196 0 z', '#FF6FB5', f'stroke="{INK}" stroke-width="7"'))
        s.append(R(300, 138, 86, 26, '#FF6FB5', 13, f'stroke="{INK}" stroke-width="7"'))
        s.append(C(256, 62, 16, '#FFD447', f'stroke="{INK}" stroke-width="6"'))
    elif c['acc'] == 'glasses':
        s.append(f'<g fill="none" stroke="{INK}" stroke-width="7">')
        s.append(f'<rect x="194" y="176" width="58" height="44" rx="16" fill="rgba(255,255,255,0.35)"/>')
        s.append(f'<rect x="260" y="176" width="58" height="44" rx="16" fill="rgba(255,255,255,0.35)"/>')
        s.append('<path d="M252 196 h8"/>')
        s.append('</g>')
    elif c['acc'] == 'leaf':
        s.append(P('M256 88 q-6 -40 26 -52 q10 34 -18 54 z', '#4FBF5F', f'stroke="{INK}" stroke-width="6"'))
        s.append(P('M256 88 q6 -34 -22 -50 q-14 30 14 52 z', '#7BE07F', f'stroke="{INK}" stroke-width="6"'))

    s.append('</svg>')
    return '\n'.join(s)


# ---------------------------------------------------------------- TŁA POMIESZCZEŃ
def frame(x, y, w, h, art, wall='#FFF6E9'):
    return (R(x - 10, y - 10, w + 20, h + 20, '#FFFFFF', 10, f'stroke="{INK}" stroke-width="7"')
            + R(x, y, w, h, art) + P(f'M{x} {y+h} l{w*0.4} {-h*0.6} l{w*0.25} {h*0.35} l{w*0.2} {-h*0.25} l{w*0.15} {h*0.5} z', wall, 'opacity="0.5"'))


def window(x, y, w, h, sky='#BFE9FF'):
    return (R(x - 12, y - 12, w + 24, h + 24, '#FFFFFF', 16, f'stroke="{INK}" stroke-width="8"')
            + R(x, y, w, h, sky, 8)
            + C(x + w * 0.72, y + h * 0.3, 26, '#FFD447')
            + P(f'M{x} {y+h*0.75} q{w*0.25} -{h*0.3} {w*0.5} 0 q{w*0.25} {h*0.25} {w*0.5} 0 v{h*0.25} h-{w} z', '#9BE07A')
            + f'<path d="M{x+w/2} {y} v{h} M{x} {y+h/2} h{w}" stroke="{INK}" stroke-width="7"/>')


def plant(x, y, scale=1.0, pot='#FF9147'):
    g = [f'<g transform="translate({x},{y}) scale({scale})">']
    g.append(L(0, 0, 0, -70, '#3F9A4F', 8))
    g.append(E(-34, -78, 40, 22, '#5FCB66', f'transform="rotate(-24 -34 -78)"'))
    g.append(E(34, -78, 40, 22, '#7BE07F', 'transform="rotate(24 34 -78)"'))
    g.append(E(0, -108, 30, 20, '#4FBF5F'))
    g.append(P('M-46 0 h92 l-12 68 h-68 z', pot, f'stroke="{INK}" stroke-width="7" stroke-linejoin="round"'))
    g.append('</g>')
    return ''.join(g)


def rug(x, y, w, h, c1='#FF9CC7', c2='#FFD447'):
    return (E(x + w / 2, y + h / 2, w / 2, h / 2, c1, f'stroke="{INK}" stroke-width="6"')
            + E(x + w / 2, y + h / 2, w / 2 - 26, h / 2 - 18, c2, 'opacity="0.8"'))


def chair(x, y, cloth, flip=False):
    f = -1 if flip else 1
    g = [f'<g transform="translate({x},{y}) scale({f},1)">']
    g.append(R(-46, -150, 92, 32, cloth, 14, f'stroke="{INK}" stroke-width="6"'))
    g.append(R(-46, -126, 16, 126, cloth, 8, f'stroke="{INK}" stroke-width="6"'))
    g.append(R(-52, -20, 108, 26, cloth, 10, f'stroke="{INK}" stroke-width="6"'))
    g.append(L(-34, 6, -40, 56, INK, 8))
    g.append(L(34, 6, 40, 56, INK, 8))
    g.append('</g>')
    return ''.join(g)


def table(x, y, w, h, top='#E8B98A', leg='#C98B57'):
    return (R(x, y, w, h, top, 14, f'stroke="{INK}" stroke-width="7"')
            + R(x + 20, y + h, 22, 120, leg, 8, f'stroke="{INK}" stroke-width="6"')
            + R(x + w - 42, y + h, 22, 120, leg, 8, f'stroke="{INK}" stroke-width="6"'))


def shelf_jar(x, y, color, h=54):
    return (R(x, y, 40, h, color, 12, f'stroke="{INK}" stroke-width="5"')
            + R(x + 6, y - 12, 28, 14, '#FFFFFF', 5, f'stroke="{INK}" stroke-width="4"'))


def room_svg(area, name, body, wall, floor, floor_type='wood', extra_bg=''):
    w, h = 1600, 1000
    s = [f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" width="{w}" height="{h}" preserveAspectRatio="xMidYMid slice">']
    s.append(R(0, 0, w, h, wall))
    s.append(extra_bg)
    # podłoga
    fy = 660
    if floor_type == 'wood':
        s.append(R(0, fy, w, h - fy, floor))
        for i in range(0, w, 160):
            s.append(L(i, fy, i - 40, h, 'rgba(120,70,30,0.16)', 5))
        for yy in range(fy + 80, h, 110):
            s.append(L(0, yy, w, yy, 'rgba(120,70,30,0.12)', 4))
    elif floor_type == 'tile':
        s.append(R(0, fy, w, h - fy, floor))
        for xx in range(0, w, 160):
            s.append(L(xx, fy, xx, h, 'rgba(255,255,255,0.55)', 5))
        for yy in range(fy, h, 110):
            s.append(L(0, yy, w, yy, 'rgba(255,255,255,0.55)', 5))
    elif floor_type == 'grass':
        s.append(R(0, fy, w, h - fy, floor))
        for i in range(40):
            gx = 30 + (i * 137) % (w - 40)
            gy = fy + 40 + (i * 71) % 320
            s.append(P(f'M{gx} {gy} l-10 -26 M{gx} {gy} l0 -30 M{gx} {gy} l12 -24', 'none', 'stroke="#6FCB55" stroke-width="7" stroke-linecap="round"'))
    elif floor_type == 'sand':
        s.append(R(0, fy, w, h - fy, floor))
        for i in range(60):
            s.append(C(20 + (i * 197) % w, fy + 20 + (i * 83) % 320, 5, 'rgba(200,150,80,0.35)'))
    elif floor_type == 'water':
        s.append(R(0, fy - 40, w, h - fy + 40, floor))
    s.append(R(0, fy - 16, w, 20, 'rgba(44,35,64,0.12)'))
    s.append(body)
    s.append('</svg>')
    return '\n'.join(s)


def build_rooms():
    rooms = {}

    # ------- DOM
    domek_wall, domek_floor = '#FFE3C7', '#E8B98A'
    rooms['kuchnia'] = room_svg('dom', 'Kuchnia', ''.join([
        window(1120, 150, 300, 230),
        R(140, 250, 620, 90, '#FFFFFF', 18, f'stroke="{INK}" stroke-width="7"'),
        R(170, 262, 150, 66, '#FFD447', 12, f'stroke="{INK}" stroke-width="6"'),
        shelf_jar(360, 262, '#FF6FB5'), shelf_jar(420, 262, '#3DD6C4'),
        shelf_jar(480, 262, '#FF9147'), shelf_jar(540, 262, '#9B6BFF'),
        R(120, 330, 700, 200, '#FFF6E9', 22, f'stroke="{INK}" stroke-width="7"'),
        R(110, 320, 720, 30, '#FF9147', 12, f'stroke="{INK}" stroke-width="6"'),
        R(160, 400, 150, 130, '#CFE9F7', 10, f'stroke="{INK}" stroke-width="6"'),
        P('M160 400 h150 v130 h-30 v-100 h-90 v100 h-30 z', '#BBDCF0'),
        C(235, 380, 16, '#9AA5B8', f'stroke="{INK}" stroke-width="5"'),
        R(370, 400, 160, 110, '#5A4B82', 12, f'stroke="{INK}" stroke-width="6"'),
        R(392, 420, 50, 50, '#8E7BB8', 8), R(458, 420, 50, 50, '#8E7BB8', 8),
        R(590, 350, 190, 180, '#FF6FB5', 16, f'stroke="{INK}" stroke-width="7"'),
        L(685, 360, 685, 530, '#C24E8A', 6),
        R(612, 380, 46, 20, '#FFFFFF', 6), R(712, 380, 46, 20, '#FFFFFF', 6),
        rug(880, 700, 460, 190, '#FF9CC7', '#FFE3C7'),
        table(1010, 560, 330, 30),
        chair(960, 620, '#3DD6C4'),
        chair(1410, 620, '#3DD6C4', flip=True),
        C(1175, 520, 34, '#FFD447', f'stroke="{INK}" stroke-width="6"'),
        plant(1470, 640, 1.1),
        frame(120, 120, 190, 140, '#3DD6C4'),
    ]).replace('<svg', '<svg', 1), domek_wall, domek_floor, 'wood')

    rooms['salon'] = room_svg('dom', 'Salon', ''.join([
        window(120, 170, 250, 200),
        frame(470, 140, 200, 150, '#FF6FB5'),
        frame(720, 170, 150, 120, '#FFD447'),
        R(980, 330, 470, 230, '#3DD6C4', 40, f'stroke="{INK}" stroke-width="8"'),
        R(1010, 290, 190, 90, '#FFD447', 26, f'stroke="{INK}" stroke-width="7"'),
        R(1230, 290, 190, 90, '#FF6FB5', 26, f'stroke="{INK}" stroke-width="7"'),
        R(960, 380, 60, 160, '#2FB6A6', 22, f'stroke="{INK}" stroke-width="7"'),
        R(1410, 380, 60, 160, '#2FB6A6', 22, f'stroke="{INK}" stroke-width="7"'),
        rug(880, 690, 640, 220, '#FFE3C7', '#FFD447'),
        R(1080, 620, 300, 40, '#E8B98A', 14, f'stroke="{INK}" stroke-width="7"'),
        R(1100, 660, 20, 90, '#C98B57', 8), R(1340, 660, 20, 90, '#C98B57', 8),
        C(1160, 600, 26, '#FF6FB5', f'stroke="{INK}" stroke-width="5"'),
        R(1180, 70, 150, 100, '#5A4B82', 14, f'stroke="{INK}" stroke-width="7"'),
        R(1200, 90, 110, 60, '#8E7BB8', 8),
        plant(470, 660, 1.3),
        C(650, 590, 44, '#FF9147', f'stroke="{INK}" stroke-width="7"'),
        R(636, 590, 28, 130, '#FFD447', 8),
        P('M610 560 q40 -60 80 0 z', '#FFF6E9', f'stroke="{INK}" stroke-width="7"'),
    ]), domek_wall, domek_floor, 'wood')

    rooms['sypialnia'] = room_svg('dom', 'Sypialnia', ''.join([
        frame(180, 130, 180, 130, '#9B6BFF'),
        window(1180, 160, 260, 210),
        R(760, 340, 380, 300, '#FFD447', 30, f'stroke="{INK}" stroke-width="8"'),
        R(760, 300, 380, 80, '#FF6FB5', 24, f'stroke="{INK}" stroke-width="7"'),
        R(790, 320, 140, 70, '#FFFFFF', 20, f'stroke="{INK}" stroke-width="6"'),
        R(960, 320, 140, 70, '#FFFFFF', 20, f'stroke="{INK}" stroke-width="6"'),
        R(740, 470, 420, 60, '#FFE3C7', 16, f'stroke="{INK}" stroke-width="6"'),
        R(560, 560, 200, 100, '#E8B98A', 14, f'stroke="{INK}" stroke-width="7"'),
        R(600, 570, 120, 80, '#FFF6E9', 8, f'stroke="{INK}" stroke-width="5"'),
        C(660, 545, 26, '#FFD447', f'stroke="{INK}" stroke-width="6"'),
        R(1210, 600, 260, 240, '#9B6BFF', 18, f'stroke="{INK}" stroke-width="8"'),
        L(1340, 610, 1340, 830, '#7A4FD0', 8),
        C(1310, 700, 10, '#FFD447'), C(1370, 700, 10, '#FFD447'),
        rug(430, 720, 380, 160, '#FF9CC7', '#FFF6E9'),
        plant(300, 700, 1.0, '#3DD6C4'),
    ]), domek_wall, domek_floor, 'wood')

    rooms['lazienka'] = room_svg('dom', 'Łazienka', ''.join([
        ''.join([R(0, y, 1600, 4, 'rgba(255,255,255,0.7)') for y in range(90, 660, 130)]),
        ''.join([R(x, 0, 4, 660, 'rgba(255,255,255,0.7)') for x in range(90, 1600, 130)]),
        R(150, 400, 470, 250, '#FFFFFF', 40, f'stroke="{INK}" stroke-width="8"'),
        R(190, 430, 390, 150, '#BFE9FF', 26, f'stroke="{INK}" stroke-width="6"'),
        C(390, 505, 26, '#FFFFFF', f'stroke="{INK}" stroke-width="5"'),
        R(600, 560, 20, 120, '#9AA5B8', 8),
        L(600, 560, 640, 520, '#9AA5B8', 16),
        R(830, 400, 330, 130, '#FFFFFF', 20, f'stroke="{INK}" stroke-width="7"'),
        C(995, 400, 60, '#FFFFFF', f'stroke="{INK}" stroke-width="7"'),
        C(995, 402, 42, '#BFE9FF'),
        R(940, 330, 20, 70, '#9AA5B8', 8),
        R(1180, 250, 280, 190, '#FFFFFF', 24, f'stroke="{INK}" stroke-width="7"'),
        R(1210, 280, 220, 130, '#BFE9FF', 12),
        R(1270, 540, 130, 120, '#FFFFFF', 26, f'stroke="{INK}" stroke-width="7"'),
        R(1230, 480, 210, 70, '#FFD447', 18, f'stroke="{INK}" stroke-width="6"'),
        R(520, 180, 210, 70, '#FF9CC7', 14, f'stroke="{INK}" stroke-width="6"'),
        R(680, 196, 90, 10, '#FFFFFF', 5),
        plant(1480, 640, 0.8, '#3DD6C4'),
    ]).replace('<rect x="0" y="0" width="1600" height="1000" fill="#FFE3C7"/>',
               '<rect x="0" y="0" width="1600" height="1000" fill="#CFEFF3"/>'),
        '#CFEFF3', '#E9F4F6', 'tile')

    # ------- OGRÓD
    sky_room = ''.join([C(1330, 130, 70, '#FFD447'), C(1330, 130, 92, '#FFE889', 'opacity="0.5"')])
    rooms['trawnik'] = room_svg('ogrod', 'Trawnik', ''.join([
        sky_room,
        E(420, 520, 150, 90, '#7BE07F'), L(300, 640, 550, 640, '#8A5A34', 30),
        R(400, 330, 60, 310, '#8A5A34', 20, f'stroke="{INK}" stroke-width="7"'),
        P('M430 350 q-160 -140 -220 -40 q90 30 220 40 z', '#5FCB66', f'stroke="{INK}" stroke-width="7"'),
        P('M430 340 q140 -160 250 -60 q-110 40 -250 60 z', '#4FBF5F', f'stroke="{INK}" stroke-width="7"'),
        P('M430 400 q-200 -60 -240 40 q120 20 240 0 z', '#7BE07F', f'stroke="{INK}" stroke-width="7"'),
        R(760, 560, 420, 40, '#E8B98A', 12, f'stroke="{INK}" stroke-width="7"'),
        R(790, 600, 26, 100, '#C98B57', 8), R(1120, 600, 26, 100, '#C98B57', 8),
        R(760, 470, 40, 100, '#E8B98A', 10, f'stroke="{INK}" stroke-width="6"'),
        R(1140, 470, 40, 100, '#E8B98A', 10, f'stroke="{INK}" stroke-width="6"'),
        P('M950 480 q0 -60 30 -100 M950 480 q30 -40 70 -50 M950 480 q-20 -50 -50 -70', 'none', 'stroke="#3F9A4F" stroke-width="9" stroke-linecap="round"'),
        P('M1270 620 h240 v90 a120 120 0 0 1 -240 0 z', '#FFD447', f'stroke="{INK}" stroke-width="7"'),
        C(1330, 760, 40, '#FF9CC7'), C(1420, 780, 30, '#3DD6C4'),
        ''.join([P(f'M{240 + i * 170} 700 q-16 -34 0 -60 q16 26 0 60 z', '#FF6FB5', f'stroke="{INK}" stroke-width="4"') for i in range(7)]),
        plant(1520, 660, 1.0, '#FF9147'),
    ]), '#BFE9FF', '#9BE07A', 'grass')

    rooms['warzywniak'] = room_svg('ogrod', 'Warzywniak', ''.join([
        sky_room,
        R(120, 560, 620, 360, '#8A5A34', 20),
        ''.join([R(120, 640 + i * 90, 620, 18, '#A9703F', 9) for i in range(3)]),
        ''.join([P(f'M{180 + i * 95} 620 q-12 -30 0 -52 q12 22 0 52 z', '#4FBF5F') for i in range(6)]),
        ''.join([C(180 + i * 95, 600, 20, '#FF7A3D', f'stroke="{INK}" stroke-width="5"') for i in range(6)]),
        R(820, 540, 500, 90, '#8A5A34', 16, f'stroke="{INK}" stroke-width="7"'),
        ''.join([C(860 + i * 70, 520, 24, '#FF6B35', f'stroke="{INK}" stroke-width="5"') for i in range(6)]),
        ''.join([P(f'M{860 + i * 70} 500 l-8 -22' , 'none', 'stroke="#3F9A4F" stroke-width="6"') for i in range(6)]),
        R(880, 640, 380, 250, '#CFEFF3', 20, f'stroke="{INK}" stroke-width="7"'),
        P('M880 740 h380 M880 820 h380', 'none', 'stroke="#FFFFFF" stroke-width="7" opacity="0.7"'),
        R(1380, 470, 130, 150, '#3DD6C4', 16, f'stroke="{INK}" stroke-width="7"'),
        L(1510, 520, 1550, 480, '#3DD6C4', 14),
        L(1550, 480, 1550, 420, '#3DD6C4', 12),
        L(1445, 470, 1445, 430, '#3DD6C4', 10),
        R(60, 640, 30, 300, '#E8B98A', 8), R(1500, 640, 30, 300, '#E8B98A', 8),
        P('M60 700 h1470', 'none', 'stroke="#E8B98A" stroke-width="18"'),
    ]), '#BFE9FF', '#9BE07A', 'grass')

    rooms['hustawka'] = room_svg('ogrod', 'Huśtawka', ''.join([
        sky_room,
        L(420, 250, 300, 660, '#FF9147', 22), L(420, 250, 540, 660, '#FF9147', 22),
        L(420, 250, 1120, 250, '#FF9147', 22),
        L(980, 250, 860, 660, '#FF9147', 22), L(980, 250, 1100, 660, '#FF9147', 22),
        L(500, 300, 500, 470, '#7A618F', 8), L(530, 300, 530, 470, '#7A618F', 8),
        R(470, 460, 100, 26, '#FF6FB5', 12, f'stroke="{INK}" stroke-width="6"'),
        L(1010, 300, 1010, 470, '#7A618F', 8), L(1040, 300, 1040, 470, '#7A618F', 8),
        R(980, 460, 100, 26, '#3DD6C4', 12, f'stroke="{INK}" stroke-width="6"'),
        P('M1240 640 q-40 -120 0 -240 q40 120 0 240 z', '#FFD447', f'stroke="{INK}" stroke-width="7"'),
        R(1180, 600, 130, 60, '#9B6BFF', 26, f'stroke="{INK}" stroke-width="6"'),
        R(120, 620, 220, 120, '#E8B98A', 16, f'stroke="{INK}" stroke-width="7"'),
        C(230, 780, 30, '#FF6FB5', f'stroke="{INK}" stroke-width="5"'),
        C(230, 830, 30, '#FFD447', f'stroke="{INK}" stroke-width="5"'),
        plant(700, 680, 0.9, '#9B6BFF'),
        ''.join([P(f'M{1320 + i * 60} 740 q-14 -30 0 -52 q14 22 0 52 z', '#FF6FB5', f'stroke="{INK}" stroke-width="4"') for i in range(4)]),
    ]), '#BFE9FF', '#9BE07A', 'grass')

    rooms['basen'] = room_svg('ogrod', 'Basen', ''.join([
        sky_room,
        P('M120 600 h1360 v220 a40 40 0 0 1 -40 40 h-1280 a40 40 0 0 1 -40 -40 z', '#FFFFFF', f'stroke="{INK}" stroke-width="8"'),
        P('M170 640 h1260 v160 h-1260 z', '#5DD6E8'),
        ''.join([P(f'M{190 + i * 90} 700 q22 -22 44 0 q22 22 44 0', 'none', 'stroke="#FFFFFF" stroke-width="9" opacity="0.8"') for i in range(13)]),
        ''.join([P(f'M{190 + i * 90} 790 q22 -22 44 0 q22 22 44 0', 'none', 'stroke="#FFFFFF" stroke-width="9" opacity="0.6"') for i in range(13)]),
        C(1290, 700, 70, '#FFD447', f'stroke="{INK}" stroke-width="8"'),
        C(1290, 700, 40, '#FFFFFF', 'opacity="0.7"'),
        R(1120, 560, 26, 160, '#9AA5B8', 8), R(1350, 560, 26, 160, '#9AA5B8', 8),
        P('M1330 470 q120 0 120 120 q-120 0 -120 -120 z', '#FF6FB5', f'stroke="{INK}" stroke-width="7"'),
        L(1330, 470, 1440, 580, '#FF6FB5', 12),
        R(900, 520, 200, 70, '#FFD447', 30, f'stroke="{INK}" stroke-width="7"'),
        P('M920 520 q80 -80 160 0 z', '#FF9147', f'stroke="{INK}" stroke-width="6"'),
        E(330, 760, 90, 40, '#FF6FB5', f'stroke="{INK}" stroke-width="7"'),
        E(330, 760, 40, 18, '#FFFFFF'),
        plant(1430, 660, 1.0, '#FF9147'),
    ]), '#BFE9FF', '#9BE07A', 'grass')

    # ------- MIASTO
    bld = ''.join([
        R(60, 180, 260, 480, '#FFB3D9', 20, f'stroke="{INK}" stroke-width="7"'),
        ''.join([R(100 + (i % 3) * 76, 240 + (i // 3) * 110, 48, 60, '#FFF6E9', 8, f'stroke="{INK}" stroke-width="5"') for i in range(9)]),
        R(380, 260, 200, 400, '#A8E6FF', 20, f'stroke="{INK}" stroke-width="7"'),
        ''.join([R(410 + (i % 2) * 80, 310 + (i // 2) * 100, 50, 56, '#FFF6E9', 8, f'stroke="{INK}" stroke-width="5"') for i in range(8)]),
        R(1240, 200, 300, 460, '#FFE3A3', 20, f'stroke="{INK}" stroke-width="7"'),
        ''.join([R(1280 + (i % 3) * 80, 260 + (i // 3) * 120, 52, 64, '#FFF6E9', 8, f'stroke="{INK}" stroke-width="5"') for i in range(9)]),
    ])

    rooms['piekarnia'] = room_svg('miasto', 'Piekarnia', ''.join([
        R(0, 0, 1600, 660, '#FFF1D6'),
        ''.join([R(0, y, 1600, 60, '#FFD9A3', 0, 'opacity="0.5"') for y in range(70, 660, 150)]),
        window(1080, 160, 300, 220, '#FFDCA8'),
        R(120, 300, 760, 60, '#C98B57', 12, f'stroke="{INK}" stroke-width="7"'),
        R(140, 240, 720, 60, '#E8B98A', 12, f'stroke="{INK}" stroke-width="7"'),
        ''.join([R(180 + i * 120, 250, 80, 40, '#FFD447' if i % 2 else '#FF9147', 14, f'stroke="{INK}" stroke-width="5"') for i in range(6)]),
        ''.join([R(190 + i * 120, 300, 70, 46, '#FFD447' if i % 2 else '#FFB877', 14, f'stroke="{INK}" stroke-width="5"') for i in range(6)]),
        R(120, 420, 700, 210, '#FFF6E9', 20, f'stroke="{INK}" stroke-width="7"'),
        R(110, 400, 720, 40, '#FF9147', 14, f'stroke="{INK}" stroke-width="6"'),
        ''.join([C(200 + i * 110, 470, 42, '#F0B36B', f'stroke="{INK}" stroke-width="5"') for i in range(6)]),
        ''.join([E(200 + i * 110, 462, 26, 12, '#FFE3B0') for i in range(6)]),
        R(950, 420, 330, 210, '#FFD447', 22, f'stroke="{INK}" stroke-width="8"'),
        R(980, 450, 270, 150, '#FF9147', 16, f'stroke="{INK}" stroke-width="6"'),
        R(1040, 480, 150, 60, '#FFF6E9', 12, f'stroke="{INK}" stroke-width="6"'),
        R(1340, 300, 180, 330, '#FF6FB5', 18, f'stroke="{INK}" stroke-width="7"'),
        ''.join([R(1360, 330 + i * 70, 140, 50, '#FFF6E9', 8) for i in range(4)]),
        plant(1400, 660, 0.9, '#3DD6C4'),
    ]), '#FFF1D6', '#E8B98A', 'wood')

    rooms['sklep'] = room_svg('miasto', 'Sklep', ''.join([
        R(0, 0, 1600, 660, '#EFF7FF'),
        R(120, 180, 620, 340, '#FFFFFF', 18, f'stroke="{INK}" stroke-width="7"'),
        ''.join([R(120, 300 + i * 100, 620, 14, '#9AA5B8', 7) for i in range(3)]),
        ''.join([R(160 + i * 90, 240 + (i % 2) * 60, 52, 60, ['#FF6FB5', '#3DD6C4', '#FFD447', '#9B6BFF', '#FF9147', '#7BE07F'][i % 6], 10, f'stroke="{INK}" stroke-width="5"') for i in range(6)]),
        ''.join([R(180 + i * 90, 340 + (i % 2) * 20, 52, 58, ['#9B6BFF', '#FF9147', '#7BE07F', '#FF6FB5', '#3DD6C4', '#FFD447'][i % 6], 10, f'stroke="{INK}" stroke-width="5"') for i in range(6)]),
        ''.join([R(200 + i * 90, 440, 52, 56, ['#3DD6C4', '#FFD447', '#FF6FB5'][i % 3], 10, f'stroke="{INK}" stroke-width="5"') for i in range(6)]),
        R(880, 420, 500, 220, '#FFD447', 22, f'stroke="{INK}" stroke-width="8"'),
        R(910, 450, 200, 120, '#5A4B82', 16, f'stroke="{INK}" stroke-width="6"'),
        R(930, 470, 160, 40, '#8E7BB8', 8),
        R(1140, 450, 210, 160, '#FFF6E9', 14, f'stroke="{INK}" stroke-width="6"'),
        C(1245, 470, 26, '#FF6FB5', f'stroke="{INK}" stroke-width="5"'),
        R(1140, 560, 210, 20, '#9AA5B8', 6),
        R(1340, 220, 200, 190, '#CFEFF3', 18, f'stroke="{INK}" stroke-width="7"'),
        R(1360, 250, 160, 130, '#BFE9FF', 10),
        C(1440, 300, 22, '#FFD447'),
        R(180, 560, 200, 100, '#3DD6C4', 16, f'stroke="{INK}" stroke-width="6"'),
        plant(760, 660, 1.0, '#FF6FB5'),
    ]), '#EFF7FF', '#E4E0EE', 'tile')

    rooms['park'] = room_svg('miasto', 'Park', ''.join([
        sky_room,
        R(0, 600, 1600, 60, '#CFC6DE'),
        ''.join([R(x, 600, 10, 60, '#FFFFFF', 0, 'opacity="0.7"') for x in range(80, 1600, 180)]),
        L(520, 620, 520, 380, '#8A5A34', 28),
        P('M520 400 q-160 -160 -240 -40 q100 40 240 40 z', '#5FCB66', f'stroke="{INK}" stroke-width="7"'),
        P('M520 390 q150 -180 260 -60 q-120 50 -260 60 z', '#4FBF5F', f'stroke="{INK}" stroke-width="7"'),
        P('M520 450 q-220 -60 -260 40 q130 20 260 0 z', '#7BE07F', f'stroke="{INK}" stroke-width="7"'),
        E(1040, 640, 180, 60, '#BFE9FF', f'stroke="{INK}" stroke-width="7"'),
        R(1010, 520, 60, 120, '#CFC6DE', 16, f'stroke="{INK}" stroke-width="6"'),
        P('M900 620 q140 -60 280 0', 'none', 'stroke="#FFFFFF" stroke-width="9" opacity="0.8"'),
        R(820, 640, 300, 40, '#E8B98A', 12, f'stroke="{INK}" stroke-width="7"'),
        R(840, 680, 24, 90, '#C98B57', 8), R(1080, 680, 24, 90, '#C98B57', 8),
        L(1300, 620, 1300, 400, '#7A618F', 12),
        C(1300, 370, 46, '#FFD447', f'stroke="{INK}" stroke-width="7"'),
        ''.join([P(f'M{200 + i * 90} 700 q-16 -34 0 -60 q16 26 0 60 z', ['#FF6FB5', '#FFD447', '#9B6BFF'][i % 3], f'stroke="{INK}" stroke-width="4"') for i in range(5)]),
        plant(1500, 660, 1.1, '#FF9147'),
    ]), '#BFE9FF', '#9BE07A', 'grass')

    rooms['przystanek'] = room_svg('miasto', 'Przystanek', ''.join([
        sky_room,
        bld,
        R(0, 560, 1600, 140, '#5A4B82'),
        ''.join([R(0, y, 1600, 12, '#FFF6E9', 0, 'opacity="0.85"') for y in (620, 680)]),
        R(260, 300, 560, 40, '#FF6FB5', 14, f'stroke="{INK}" stroke-width="7"'),
        R(300, 340, 30, 260, '#FF6FB5', 8, f'stroke="{INK}" stroke-width="6"'),
        R(750, 340, 30, 260, '#FF6FB5', 8, f'stroke="{INK}" stroke-width="6"'),
        R(300, 330, 480, 200, '#CFEFF3', 12, 'opacity="0.45"'),
        R(340, 470, 300, 36, '#3DD6C4', 12, f'stroke="{INK}" stroke-width="6"'),
        R(340, 520, 300, 30, '#E8B98A', 10, f'stroke="{INK}" stroke-width="5"'),
        L(980, 300, 980, 620, '#9AA5B8', 14),
        C(980, 290, 46, '#FFD447', f'stroke="{INK}" stroke-width="7"'),
        R(946, 250, 68, 44, '#FF6FB5', 10, f'stroke="{INK}" stroke-width="6"'),
        R(1150, 420, 380, 150, '#FFD447', 26, f'stroke="{INK}" stroke-width="8"'),
        R(1180, 450, 120, 80, '#CFEFF3', 12, f'stroke="{INK}" stroke-width="6"'),
        R(1320, 450, 180, 30, '#FF9147', 12, f'stroke="{INK}" stroke-width="5"'),
        C(1230, 590, 52, '#5A4B82', f'stroke="{INK}" stroke-width="8"'),
        C(1450, 590, 52, '#5A4B82', f'stroke="{INK}" stroke-width="8"'),
    ]), '#BFE9FF', '#CFC6DE', 'tile')

    # ------- PLAŻA
    sea = R(0, 420, 1600, 240, '#5DD6E8') + ''.join(
        [P(f'M{40 + i * 120} 500 q30 -24 60 0 q30 24 60 0', 'none', 'stroke="#FFFFFF" stroke-width="9" opacity="0.7"') for i in range(12)])
    rooms['piasek'] = room_svg('plaza', 'Piasek', ''.join([
        sky_room, sea,
        P('M0 600 q400 -60 800 0 q400 60 800 0 v400 h-1600 z', '#FFE1A8', f'stroke="{INK}" stroke-width="6"'),
        L(260, 640, 260, 420, '#8A5A34', 30),
        P('M260 430 q-160 -110 -230 -20 q110 30 230 20 z', '#4FBF5F', f'stroke="{INK}" stroke-width="7"'),
        P('M260 425 q150 -130 240 -40 q-110 40 -240 40 z', '#5FCB66', f'stroke="{INK}" stroke-width="7"'),
        P('M260 460 q-180 -40 -220 50 q120 10 220 -20 z', '#7BE07F', f'stroke="{INK}" stroke-width="7"'),
        R(640, 720, 380, 120, '#FF9CC7', 26, f'stroke="{INK}" stroke-width="7"'),
        P('M660 720 h340 v18 h-340 z', '#FFFFFF', 'opacity="0.7"'),
        C(1180, 700, 62, '#FFD447', f'stroke="{INK}" stroke-width="8"'),
        P('M1140 700 l40 40 l50 -60', 'none', f'stroke="{INK}" stroke-width="6"'),
        C(1120, 700, 60, '#FF6FB5', 'opacity="0.35"'),
        R(900, 780, 220, 60, '#FFFFFF', 18, f'stroke="{INK}" stroke-width="6"'),
        R(940, 720, 160, 70, '#3DD6C4', 14, f'stroke="{INK}" stroke-width="6"'),
        C(1420, 800, 34, '#FF9147', f'stroke="{INK}" stroke-width="6"'),
        C(1470, 830, 22, '#9B6BFF', f'stroke="{INK}" stroke-width="5"'),
    ]), '#BFE9FF', '#FFE1A8', 'sand')

    rooms['woda'] = room_svg('plaza', 'Woda', ''.join([
        sky_room,
        R(0, 400, 1600, 260, '#5DD6E8'),
        ''.join([P(f'M{20 + i * 110} 470 q30 -26 60 0 q30 26 60 0', 'none', 'stroke="#FFFFFF" stroke-width="10" opacity="0.75"') for i in range(15)]),
        ''.join([P(f'M{40 + i * 130} 560 q30 -26 60 0 q30 26 60 0', 'none', 'stroke="#FFFFFF" stroke-width="10" opacity="0.5"') for i in range(13)]),
        P('M0 660 q400 -50 800 0 q400 50 800 0 v340 h-1600 z', '#BFE9FF', 'opacity="0.5"'),
        P('M0 660 q400 -50 800 0 q400 50 800 0 v340 h-1600 z', '#FFE1A8', 'opacity="0.55"'),
        E(560, 780, 190, 80, '#FF6FB5', f'stroke="{INK}" stroke-width="8"'),
        E(560, 780, 90, 34, '#FFE3C7'),
        ''.join([L(500 + i * 30, 730, 490 + i * 30, 840, '#FF9CC7', 6) for i in range(5)]),
        E(1180, 860, 150, 55, '#FFD447', f'stroke="{INK}" stroke-width="7"'),
        E(1180, 860, 60, 22, '#FF9147'),
        R(1180, 700, 26, 90, '#9AA5B8', 10), L(1180, 700, 1160, 670, '#9AA5B8', 12),
        C(950, 520, 46, '#FFD447', f'stroke="{INK}" stroke-width="7"'),
        E(320, 900, 120, 40, '#FFFFFF', 'opacity="0.65"'),
        P('M200 900 q30 -18 60 0 q30 18 60 0 q30 -18 60 0', 'none', 'stroke="#3DD6C4" stroke-width="8"'),
    ]), '#BFE9FF', '#5DD6E8', 'sand')

    rooms['muszle'] = room_svg('plaza', 'Muszle', ''.join([
        sky_room, sea,
        P('M0 620 q400 -40 800 0 q400 40 800 0 v380 h-1600 z', '#FFE1A8'),
        P('M300 720 q140 -150 280 0 q-140 40 -280 0 z', '#FF9CC7', f'stroke="{INK}" stroke-width="7"'),
        ''.join([L(440, 720, 380 + i * 30, 690, '#FFFFFF', 4) for i in range(6)]),
        P('M900 780 q100 -110 200 0 q-100 30 -200 0 z', '#FFD447', f'stroke="{INK}" stroke-width="6"'),
        ''.join([L(1000, 780, 950 + i * 25, 755, '#FFF6E9', 4) for i in range(4)]),
        P('M1180 700 q70 -80 140 0 q-70 26 -140 0 z', '#9B6BFF', f'stroke="{INK}" stroke-width="6"'),
        E(1320, 830, 70, 40, '#CFC6DE', f'stroke="{INK}" stroke-width="7"'),
        E(1390, 860, 50, 30, '#B8AEDA', f'stroke="{INK}" stroke-width="6"'),
        P('M600 860 q-40 -30 -80 -6 M600 860 q-44 10 -74 40 M600 860 q10 40 -8 66', 'none', 'stroke="#FF6B35" stroke-width="8" stroke-linecap="round"'),
        C(596, 850, 16, '#FF9147', f'stroke="{INK}" stroke-width="5"'),
        R(760, 800, 160, 130, '#FF6FB5', 20, f'stroke="{INK}" stroke-width="7"'),
        L(760, 830, 920, 830, '#C24E8A', 8),
        C(240, 800, 30, '#3DD6C4', f'stroke="{INK}" stroke-width="6"'),
        P('M180 860 q30 -22 60 0 M180 900 q30 -22 60 0', 'none', 'stroke="#FFFFFF" stroke-width="8"'),
    ]), '#BFE9FF', '#FFE1A8', 'sand')

    rooms['lody'] = room_svg('plaza', 'Lody', ''.join([
        sky_room,
        R(0, 600, 1600, 400, '#FFE1A8'),
        P('M0 600 q400 40 800 0 q400 -40 800 0 v-40 h-1600 z', '#5DD6E8', 'opacity="0.5"'),
        R(200, 320, 700, 300, '#FFF6E9', 24, f'stroke="{INK}" stroke-width="8"'),
        ''.join([R(200 + i * 100, 300, 100, 60, '#FF6FB5' if i % 2 else '#FFFFFF', 0) for i in range(7)]),
        R(240, 400, 620, 160, '#CFEFF3', 16, f'stroke="{INK}" stroke-width="6"'),
        R(260, 430, 140, 90, '#FFD447', 12, f'stroke="{INK}" stroke-width="5"'),
        R(430, 430, 140, 90, '#FF9CC7', 12, f'stroke="{INK}" stroke-width="5"'),
        R(600, 430, 140, 90, '#3DD6C4', 12, f'stroke="{INK}" stroke-width="5"'),
        R(770, 430, 70, 90, '#9B6BFF', 12, f'stroke="{INK}" stroke-width="5"'),
        R(240, 560, 620, 40, '#E8B98A', 12, f'stroke="{INK}" stroke-width="6"'),
        L(1330, 400, 1330, 700, '#7A618F', 16),
        P('M1120 400 q210 -180 420 0 z', '#FF6FB5', f'stroke="{INK}" stroke-width="8"'),
        P('M1150 400 q180 -140 360 0 z', '#FFD447'),
        R(1260, 700, 140, 60, '#9B6BFF', 16, f'stroke="{INK}" stroke-width="6"'),
        P('M1000 700 l60 -60 l60 60 z', '#FF9147', f'stroke="{INK}" stroke-width="7"'),
        C(1060, 620, 46, '#FFFFFF', f'stroke="{INK}" stroke-width="7"'),
        C(1060, 600, 40, '#FFD447', f'stroke="{INK}" stroke-width="6"'),
        C(1060, 570, 32, '#FF6FB5', f'stroke="{INK}" stroke-width="6"'),
        plant(1500, 640, 0.9, '#FF9147'),
    ]), '#BFE9FF', '#FFE1A8', 'sand')

    # ─────── NOWA GRA: LOFTY PRAGA + ŚRÓDMIEŚCIE (przygotowanie layoutu)
    loft_wall, loft_floor = '#EDE6DC', '#C9A27C'
    rooms['loft-praga'] = room_svg('nowa-gra', 'Loft Praga', ''.join([
        R(0, 0, 1600, 660, '#EDE6DC'),
        R(0, 0, 1600, 300, '#C98B6B'),          # ceglana ściana
        ''.join([R(x + (0 if (i % 2 == 0) else 45), y, 86, 34, '#DDA07E', 4, 'stroke="rgba(120,70,50,0.35)" stroke-width="3"')
                 for i, y in enumerate(range(0, 300, 40)) for x in range(-90, 1600, 90)]),
        R(980, 120, 420, 340, '#BFE9FF', 6, f'stroke="{INK}" stroke-width="10"'),   # wielkie okno fabryczne
        ''.join([R(980 + i * 105, 120, 10, 340, INK) for i in range(1, 5)]),
        R(980, 280, 420, 10, INK),
        C(1240, 200, 40, '#FFD447'),
        R(160, 250, 560, 40, '#8A5A34', 8, f'stroke="{INK}" stroke-width="7"'),     # drewniana belka
        R(80, 420, 620, 240, '#9AA5B8', 12, f'stroke="{INK}" stroke-width="8"'),     # aneks kuchenny
        R(80, 400, 620, 30, '#7A8598', 8),
        ''.join([R(120 + i * 130, 440, 100, 60, '#CFD6E2', 8) for i in range(4)]),
        R(1400, 300, 180, 360, '#C9A27C', 10, f'stroke="{INK}" stroke-width="8"'),   # regał
        ''.join([L(1400, 380 + i * 90, 1580, 380 + i * 90, INK, 6) for i in range(3)]),
        R(820, 560, 300, 40, '#E8B98A', 10, f'stroke="{INK}" stroke-width="7"'),      # stół
        R(840, 600, 24, 90, '#C98B57'), R(1080, 600, 24, 90, '#C98B57'),
        rug(700, 720, 560, 200, '#C24E8A', '#FFE3C7'),
        plant(700, 660, 1.2, '#9B6BFF'),
        C(1300, 700, 60, '#FF6FB5', f'stroke="{INK}" stroke-width="7"'),              # worek sako / poducha
        P('M1180 760 q80 -60 160 0 z', '#FFD447', f'stroke="{INK}" stroke-width="6"'),
    ]), loft_wall, loft_floor, 'wood')

    rooms['loft-srodmiescie'] = room_svg('nowa-gra', 'Loft Śródmieście', ''.join([
        R(0, 0, 1600, 660, '#F3EFF6'),
        R(0, 0, 1600, 660, '#E8E2F0'),
        ''.join([R(60 + i * 190, 90, 150, 480, '#BFE9FF', 8, f'stroke="{INK}" stroke-width="7"') for i in range(8)]),  # ściana okien
        ''.join([R(60 + i * 190, 330, 150, 8, INK) for i in range(8)]),
        ''.join([R(60 + i * 190, 400, 150, 170, '#DCE9F5', 8) for i in range(8)]),
        R(500, 590, 620, 34, '#E8B98A', 12, f'stroke="{INK}" stroke-width="7"'),      # wyspa kuchenna
        R(540, 624, 120, 200, '#9AA5B8'), R(960, 624, 120, 200, '#9AA5B8'),
        ''.join([C(560 + i * 80, 560, 22, ['#FF6FB5', '#3DD6C4', '#FFD447'][i % 3], f'stroke="{INK}" stroke-width="5"') for i in range(6)]),
        C(1050, 300, 90, '#FFD447', f'stroke="{INK}" stroke-width="7"'),               # lampa
        L(1050, 210, 1050, 0, INK, 7),
        R(120, 560, 300, 240, '#FFD447', 30, f'stroke="{INK}" stroke-width="8"'),      # sofa
        R(120, 500, 300, 90, '#FFE889', 24, f'stroke="{INK}" stroke-width="7"'),
        R(1000, 640, 460, 200, '#C9D2E0', 20, f'stroke="{INK}" stroke-width="8"'),     # wykładzina
        rug(420, 700, 420, 180, '#9B6BFF', '#3DD6C4'),
        plant(1480, 700, 1.3, '#FF9147'),
    ]), '#F3EFF6', '#E8E2F0', 'tile')

    for key, svg in rooms.items():
        out(f'rms/{key}.svg', svg)


# ---------------------------------------------------------------- PRZEDMIOTY
ITEMS = {
    'garnek': [R(30, 52, 62, 46, '#9AA5B8', 10, f'stroke="{INK}" stroke-width="5"'), R(26, 44, 70, 14, '#B8C1D1', 7, f'stroke="{INK}" stroke-width="5"'), L(24, 60, 10, 60, INK, 8), L(98, 60, 112, 60, INK, 8)],
    'lyzka': [P('M60 18 q22 0 22 26 q0 26 -22 26 q-22 0 -22 -26 q0 -26 22 -26 z', '#C9D2E0', f'stroke="{INK}" stroke-width="5"'), R(56, 70, 10, 44, '#C9D2E0', 5, f'stroke="{INK}" stroke-width="5"')],
    'talerz': [C(64, 64, 48, '#FFFFFF', f'stroke="{INK}" stroke-width="5"'), C(64, 64, 30, '#FFE3C7', f'stroke="{INK}" stroke-width="4"')],
    'ciasto': [P('M28 82 l36 -52 l36 52 z', '#FFD447', f'stroke="{INK}" stroke-width="5"'), R(24, 82, 80, 14, '#FF9147', 6, f'stroke="{INK}" stroke-width="5"'), C(64, 42, 10, '#FF6FB5')],
    'lody': [P('M64 116 l-26 -44 h52 z', '#E8B98A', f'stroke="{INK}" stroke-width="5"'), C(64, 54, 26, '#FF9CC7', f'stroke="{INK}" stroke-width="5"'), C(46, 40, 20, '#3DD6C4', f'stroke="{INK}" stroke-width="5"'), C(80, 38, 18, '#FFD447', f'stroke="{INK}" stroke-width="5"')],
    'pilka': [C(64, 64, 46, '#FFFFFF', f'stroke="{INK}" stroke-width="5"'), P('M64 18 a46 46 0 0 1 0 92 a30 60 0 0 0 0 -92', '#FF6FB5'), C(64, 64, 14, '#FFD447', f'stroke="{INK}" stroke-width="4"')],
    'konewka': [R(38, 54, 52, 44, '#3DD6C4', 12, f'stroke="{INK}" stroke-width="5"'), L(90, 64, 116, 40, '#3DD6C4', 12), C(118, 38, 10, '#3DD6C4', f'stroke="{INK}" stroke-width="4"'), P('M40 54 q24 -24 48 0', 'none', 'stroke="#2FB6A6" stroke-width="9"')],
    'kwiat': [L(64, 116, 64, 60, '#3F9A4F', 8), C(64, 40, 16, '#FFD447'), ''.join([C(64 + 22 * math.cos(a), 40 + 22 * math.sin(a), 15, '#FF6FB5', f'stroke="{INK}" stroke-width="4"') for a in [0, 1.26, 2.51, 3.77, 5.03]]), C(64, 40, 12, '#FFD447', f'stroke="{INK}" stroke-width="4"')],
    'ksiazka': [R(20, 30, 88, 68, '#9B6BFF', 8, f'stroke="{INK}" stroke-width="5"'), R(28, 30, 10, 68, '#7A4FD0'), L(20, 30, 108, 30, '#FFFFFF', 4), R(52, 54, 44, 8, '#FFD447', 4)],
    'miska': [P('M18 52 h92 q-6 48 -46 48 q-40 0 -46 -48 z', '#FF6FB5', f'stroke="{INK}" stroke-width="5"'), C(64, 52, 8, '#FFD447')],
    'piasek': [P('M30 56 h68 l-10 48 h-48 z', '#FFD447', f'stroke="{INK}" stroke-width="5"'), C(64, 46, 16, '#FFE1A8', f'stroke="{INK}" stroke-width="4"'), C(86, 42, 10, '#FFE1A8')],
    'muszla': [P('M64 104 q-52 -20 -52 -56 q0 -34 52 -30 q52 -4 52 30 q0 36 -52 56 z', '#FF9CC7', f'stroke="{INK}" stroke-width="5"'), ''.join([L(64, 96, 24 + i * 20, 24, '#FFFFFF', 4) for i in range(5)])],
    'wiadro': [P('M28 42 h72 l-12 72 h-48 z', '#3DD6C4', f'stroke="{INK}" stroke-width="5"'), P('M28 42 q36 -34 72 0', 'none', 'stroke="{INK}" stroke-width="5"')],
    'czapeczka': [P('M18 76 q0 -54 46 -54 q46 0 46 54 z', '#FF6FB5', f'stroke="{INK}" stroke-width="5"'), R(96, 66, 26, 14, '#FF6FB5', 7, f'stroke="{INK}" stroke-width="4"'), C(64, 26, 8, '#FFD447')],
    'okulary': [R(16, 44, 40, 34, 'rgba(255,255,255,0.6)', 12, f'stroke="{INK}" stroke-width="6"'), R(72, 44, 40, 34, 'rgba(255,255,255,0.6)', 12, f'stroke="{INK}" stroke-width="6"'), L(56, 58, 72, 58, INK, 5)],
    'buty': [P('M16 76 q0 -30 26 -30 q12 0 18 14 l34 8 q16 4 16 22 v14 h-94 z', '#9B6BFF', f'stroke="{INK}" stroke-width="5"'), R(16, 96, 94, 10, '#5A4B82', 4)],
    'poduszka': [R(18, 28, 92, 76, '#FFE3C7', 24, f'stroke="{INK}" stroke-width="5"'), C(64, 66, 14, '#FF9CC7'), P('M32 40 q20 12 20 30', 'none', 'stroke="#E8C9A6" stroke-width="4"')],
    'mydlo': [R(26, 40, 76, 52, '#3DD6C4', 16, f'stroke="{INK}" stroke-width="5"'), C(48, 62, 10, '#FFFFFF', 'opacity="0.7"'), C(84, 60, 7, '#FFFFFF', 'opacity="0.6"')],
    'recznik': [R(34, 20, 60, 92, '#FFD447', 12, f'stroke="{INK}" stroke-width="5"'), L(34, 54, 94, 54, '#FF9147', 8), L(34, 74, 94, 74, '#FF9147', 8)],
    'jablko': [P('M64 30 q-34 -14 -42 24 q-8 44 30 60 q6 2 12 0 q38 -16 30 -60 q-8 -38 -30 -24 z', '#FF6B35', f'stroke="{INK}" stroke-width="5"'), L(64, 30, 66, 14, '#8A5A34', 6), P('M66 20 q22 -14 26 4 q-16 8 -26 -4 z', '#4FBF5F', f'stroke="{INK}" stroke-width="4"')],
}


def build_items():
    for name, parts in ITEMS.items():
        svg = ('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 128 128" width="128" height="128">'
               + ''.join(parts) + '</svg>')
        out(f'itm/{name}.svg', svg)


# ---------------------------------------------------------------- IKONY UI
def ui_icons():
    icons = {
        'back': P('M78 28 L40 64 L78 100', 'none', f'stroke="{INK}" stroke-width="14" stroke-linecap="round" stroke-linejoin="round"'),
        'home': P('M22 62 L64 24 L106 62 v44 h-30 v-26 h-24 v26 h-30 z', '#FFD447', f'stroke="{INK}" stroke-width="9" stroke-linejoin="round"'),
        'sound': (P('M28 52 h18 l22 -20 v66 l-22 -20 h-18 z', '#3DD6C4', f'stroke="{INK}" stroke-width="7" stroke-linejoin="round"')
                  + P('M82 44 q16 20 0 40 M96 32 q28 32 0 64', 'none', f'stroke="{INK}" stroke-width="8" stroke-linecap="round"')),
        'mute': (P('M28 52 h18 l22 -20 v66 l-22 -20 h-18 z', '#B8C1D1', f'stroke="{INK}" stroke-width="7" stroke-linejoin="round"')
                 + L(82, 44, 110, 84, INK, 9) + L(110, 44, 82, 84, INK, 9)),
        'bag': (P('M26 48 h76 l-8 60 h-60 z', '#9B6BFF', f'stroke="{INK}" stroke-width="7" stroke-linejoin="round"')
                + P('M44 48 q0 -24 20 -24 q20 0 20 24', 'none', f'stroke="{INK}" stroke-width="8"')),
        'star': P('M64 18 l14 30 l32 4 l-24 22 l7 32 l-29 -17 l-29 17 l7 -32 l-24 -22 l32 -4 z', '#FFD447', f'stroke="{INK}" stroke-width="7" stroke-linejoin="round"'),
        'close': L(36, 36, 92, 92, INK, 12) + L(92, 36, 36, 92, INK, 12),
        'play': P('M44 30 L100 64 L44 98 z', '#FF6FB5', f'stroke="{INK}" stroke-width="8" stroke-linejoin="round"'),
        'full': (L(40, 28, 28, 28, INK, 10) + L(28, 28, 28, 40, INK, 10) + L(88, 28, 100, 28, INK, 10) + L(100, 28, 100, 40, INK, 10)
                 + L(40, 100, 28, 100, INK, 10) + L(28, 100, 28, 88, INK, 10) + L(88, 100, 100, 100, INK, 10) + L(100, 100, 100, 88, INK, 10)),
    }
    for name, shape in icons.items():
        out(f'ui/{name}.svg', f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 128 128" width="128" height="128">{shape}</svg>')

    out('img/favicon.svg', '''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">
<rect width="64" height="64" rx="16" fill="#FF6FB5"/>
<circle cx="24" cy="26" r="6" fill="#2C2340"/><circle cx="40" cy="26" r="6" fill="#2C2340"/>
<path d="M20 38 q12 14 24 0" fill="none" stroke="#2C2340" stroke-width="5" stroke-linecap="round"/>
<circle cx="15" cy="36" r="4" fill="#FFD447"/><circle cx="49" cy="36" r="4" fill="#3DD6C4"/>
</svg>''')

    out('img/mapa.svg', '''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 700" width="1200" height="700">
<rect width="1200" height="700" rx="40" fill="#BFE9FF"/>
<path d="M0 470 q300 -90 600 -10 q300 80 600 -20 v260 h-1200 z" fill="#9BE07A"/>
<path d="M0 560 h1200" stroke="#FFF6E9" stroke-width="40"/>
<path d="M120 700 V520 H1080 V700" stroke="#FFF6E9" stroke-width="34" fill="none"/>
<circle cx="1040" cy="120" r="62" fill="#FFD447"/>
<g stroke="#2C2340" stroke-width="7">
  <rect x="120" y="300" width="230" height="180" rx="18" fill="#FFB3D9"/>
  <rect x="480" y="250" width="170" height="230" rx="18" fill="#FFE3A3"/>
  <rect x="790" y="290" width="250" height="190" rx="18" fill="#FF9CC7"/>
</g>
<text x="235" y="400" font-family="Verdana" font-size="34" fill="#2C2340" text-anchor="middle">DOM</text>
<text x="565" y="380" font-family="Verdana" font-size="30" fill="#2C2340" text-anchor="middle">OGRÓD</text>
<text x="915" y="400" font-family="Verdana" font-size="30" fill="#2C2340" text-anchor="middle">MIASTO</text>
<path d="M0 640 q300 -40 600 0 q300 40 600 0 v60 h-1200 z" fill="#FFE1A8"/>
<text x="600" y="668" font-family="Verdana" font-size="28" fill="#2C2340" text-anchor="middle">PLAŻA</text>
<circle cx="380" cy="120" r="40" fill="#FFFFFF" opacity="0.85"/>
<circle cx="440" cy="110" r="28" fill="#FFFFFF" opacity="0.85"/>
</svg>''')

    out('img/og-image.svg', '''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 630" width="1200" height="630">
<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
<stop offset="0" stop-color="#FF6FB5"/><stop offset="0.5" stop-color="#9B6BFF"/><stop offset="1" stop-color="#3DD6C4"/>
</linearGradient></defs>
<rect width="1200" height="630" fill="url(#g)"/>
<circle cx="150" cy="110" r="70" fill="#FFD447" opacity="0.9"/>
<circle cx="1050" cy="500" r="120" fill="#FFFFFF" opacity="0.25"/>
<circle cx="980" cy="120" r="60" fill="#FF9147" opacity="0.8"/>
<text x="70" y="330" font-family="Verdana" font-weight="bold" font-size="150" fill="#FFF6E9">LLGames</text>
<text x="76" y="420" font-family="Verdana" font-size="52" fill="#2C2340">Słoneczne Wzgórze</text>
<text x="76" y="490" font-family="Verdana" font-size="38" fill="#FFF6E9">mała gra do zabawy w przeglądarce</text>
</svg>''')


# ---------------------------------------------------------------- DŹWIĘKI
def tone(path, freqs, dur=0.16, vol=0.32, wave_type='sine', gap=0.0):
    sr = 22050
    frames = []
    for f in freqs:
        n = int(sr * dur)
        for i in range(n):
            t = i / sr
            env = min(1.0, t * 40) * max(0.0, 1 - t / dur) ** 1.6
            if wave_type == 'sine':
                v = math.sin(2 * math.pi * f * t)
            elif wave_type == 'triangle':
                v = 2 * abs(2 * ((f * t) % 1) - 1) - 1
            else:
                v = 1 if (f * t) % 1 < 0.5 else -1
            frames.append(v * env * vol)
        frames.extend([0.0] * int(sr * gap))
    p = os.path.join(ROOT, path)
    os.makedirs(os.path.dirname(p), exist_ok=True)
    with wave.open(p, 'w') as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(sr)
        w.writeframes(b''.join(struct.pack('<h', int(max(-1, min(1, v)) * 32767)) for v in frames))


def build_sounds():
    tone('snd/tap.wav', [880], 0.07, 0.25)
    tone('snd/pop.wav', [520, 780], 0.09, 0.3, 'triangle')
    tone('snd/door.wav', [240, 320], 0.12, 0.28, 'sine', 0.02)
    tone('snd/happy.wav', [660, 880, 1046], 0.12, 0.28, 'triangle')
    tone('snd/step.wav', [190], 0.06, 0.18)
    tone('snd/splash.wav', [720, 480, 300], 0.07, 0.26, 'triangle')
    tone('snd/take.wav', [740, 990], 0.08, 0.24, 'triangle')
    tone('snd/drop.wav', [420], 0.09, 0.2)


if __name__ == '__main__':
    build_rooms()
    for c in CHARS:
        for e in EMOTIONS:
            out(f'chr/{c["id"]}-{e}.svg', char_svg(c, e))
    build_items()
    ui_icons()
    build_sounds()
    print('OK — zasoby wygenerowane')
