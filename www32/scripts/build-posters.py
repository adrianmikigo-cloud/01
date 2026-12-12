#!/usr/bin/env python3
"""
KOCIEWIE LIVE — kompozycja plakatów informacyjnych.

Płótno (ilustracja generowana bez tekstu) jest powiększane, łapane jest
gradientami (mnożnikami), a typografia (tytuł, data, godzina, miejsce) rysowana
jest deterministycznie. Dzięki temu polskie znaki i układ są zawsze ostre
i odtwarzalne — niezależnie od tego, jak model czyta tekst ze zwykłego promptu.

Wyjście: assets/posters/{jpg,webp,avif}/<slug>.jpg|webp|avif
Użycie: python3 scripts/build-posters.py
"""

from __future__ import annotations

import json
import subprocess
import sys
from datetime import date
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
BASE_DIR = Path('/tmp/posters')
OUT = ROOT / 'assets' / 'posters'
WEEKDAYS = ['PONIEDZIAŁEK', 'WTOREK', 'ŚRODA', 'CZWARTEK', 'PIĄTEK', 'SOBOTA', 'NIEDZIELA']
MONTHS = ['STYCZEŃ', 'LUTY', 'MARECZ', 'KWIECIEŃ', 'MAJ', 'CZERWIEC',
          'LIPIEC', 'SIERPIEŃ', 'WRZEŚIEŃ', 'PAŹDZIERNIK', 'LISIEC', 'GRUDZIEŃ']

OSWALD_BOLD = '/home/user/01/g001/BRAND_IDENTITY/TYPOGRAPHY/fonts/Oswald-Bold.ttf'
OSWALD_SEMI = '/home/user/01/g001/BRAND_IDENTITY/TYPOGRAPHY/fonts/Oswald-SemiBold.ttf'
INTER = '/home/user/01/g001/BRAND_IDENTITY/TYPOGRAPHY/fonts/Inter-Regular.ttf'

# slug -> ilustracja (bez tekstu), kategoria, linie tytułu, miejsce, sala
SPECS = [
    {
        'slug': 'kiszewski-jarmark-bozonarodzeniowy-2026',
        'source': BASE_DIR / 'kiszewski-jarmark.png',
        'category': 'JARMARKI',
        'title': ['KISZEWSKI', 'JARMARK BOŻONARODZENIOWY'],
        'place': 'STARA KISZEWA',
        'venue': 'Gminna Hala Sportowa',
    },
    {
        'slug': 'otwarty-turniej-tenisa-stolowego-gmina-tczew-2026',
        'source': BASE_DIR / 'turniej-tenisa.png',
        'category': 'TURNIEJE',
        'title': ['OTWARTY TURNIEJ', 'TENISA STOŁOWEGO'],
        'place': 'TCZEW',
        'venue': 'Hala sportowa w Gminie Tczew',
    },
    {
        'slug': 'pubquiz-w-swieciu-grudzien-2026',
        'source': BASE_DIR / 'pubquiz.png',
        'category': 'EDUKACJA',
        'title': ['PUBQUIZ', 'W ŚWIECIU'],
        'place': 'ŚWIECIE',
        'venue': 'Drużynowa rozgrywka',
    },
    {
        'slug': 'staszek-z-gor-goralski-wieczor-koled-w-tczewie-2026',
        'source': BASE_DIR / 'koledy-gorale.png',
        'category': 'KONCERTY',
        'title': ['GÓRALSKI', 'WIECZÓR KOLĘD'],
        'place': 'TCZEW',
        'venue': 'Sala widowiskowa CKiS',
    },
    {
        'slug': 'nie-tylko-przemyk-spektakl-w-tczewie-2026',
        'source': BASE_DIR / 'spektakl-dokumentalny.png',
        'category': 'TEATR',
        'title': ['NIE TYLKO', 'PRZEMYK'],
        'place': 'TCZEW',
        'venue': 'Centrum Kultury i Sztuki',
    },
    {
        'slug': 'poranek-filmowy-pikkuli-i-swiateczny-renifer-tczew-2026',
        'source': BASE_DIR / 'pikkuli-renifer.png',
        'category': 'DLA DZIECI',
        'title': ['PIKKULI', 'I ŚWIĄTECZNY RENIFER'],
        'place': 'TCZEW',
        'venue': 'Centrum Kultury i Sztuki',
    },
]

# Ilustracje generowane w 768x1376 (9:16) -> 1152x2064 (x1.5).
SCALE = 1.5
W = int(768 * SCALE)
H = int(1376 * SCALE)


def run(*args: str) -> None:
    subprocess.run([str(a) for a in args], check=True, capture_output=True, text=True)


def text_width(text: str, pointsize: int, font: str = OSWALD_BOLD, kerning: float = 0.5) -> int:
    """Szerokość tekstu w pikselach (IM6 nie umie mierzyć annotate bezpośrednio)."""
    result = subprocess.run(
        ['convert', '-background', 'black', '-fill', 'white', '-font', font,
         '-pointsize', str(pointsize), '-kerning', str(kerning), 'label:' + text,
         '-format', '%w', 'info:'],
        check=True, capture_output=True, text=True,
    )
    return int(result.stdout.strip())


def fit_title(lines: list[str], limit: int, start: int = 94) -> int:
    """Najmniejszy rozmiar, przy którym najdłuższa linia mieści się w kadrze."""
    size = start
    while size > 40 and max(text_width(line, size) for line in lines) > limit:
        size -= 2
    return size


def render(spec: dict, event: dict) -> None:
    start = date.fromisoformat(event['startDate'])
    weekday = WEEKDAYS[start.weekday()]
    month = MONTHS[start.month - 1]
    day = str(start.day)
    if event.get('startTime') and event.get('endTime'):
        time_line = f"{event['startTime']}–{event['endTime']}"
    elif event.get('startTime'):
        time_line = event['startTime']
    else:
        time_line = 'godzina do potwierdzenia'

    source = BASE_DIR / spec['source'].name
    if not source.exists():
        raise SystemExit(f'brak ilustracji: {source}')
    base = BASE_DIR / f"{spec['slug']}-base.png"
    run('convert', source, '-resize', f'{int(SCALE * 100)}%', '-colorspace', 'sRGB', base)

    # Scrimy mnożnikowe: biały = brak zmiany, czarny = pełne przyciemnienie.
    top_scrim = BASE_DIR / f'{spec["slug"]}-top.png'
    run('convert', '-size', f'{W}x{H}', 'gradient:#1A1118-#FFFFFF', top_scrim)
    bottom_scrim = BASE_DIR / f'{spec["slug"]}-bottom.png'
    run('convert', '-size', f'{W}x{H}', 'gradient:#FFFFFF-#120C10', bottom_scrim)

    canvas = BASE_DIR / f'{spec["slug"]}-canvas.png'
    run('convert', base, top_scrim, '-compose', 'multiply', '-composite',
        bottom_scrim, '-compose', 'multiply', '-composite', canvas)

    out = BASE_DIR / f'{spec["slug"]}-poster.png'
    title_size = fit_title(spec['title'], W - 144)
    line_height = int(title_size * 1.12)
    y = 250
    args = ['convert', canvas,
            '-font', OSWALD_SEMI, '-fill', '#F6F1E7',
            '-pointsize', '30', '-kerning', '2.6',
            '-annotate', '+72+118', f'KOCIEWIE LIVE  ·  {spec["category"]}',
            '-font', OSWALD_BOLD, '-fill', '#FFFFFF',
            '-pointsize', str(title_size), '-kerning', '0.5']
    for line in spec['title']:
        args += ['-annotate', f'+72+{y}', line]
        y += line_height
    args += ['-font', OSWALD_SEMI, '-fill', '#F6F1E7',
             '-pointsize', '34', '-kerning', '2',
             '-annotate', f'+72+{y + 30}', f'{weekday}  ·  {day} {month}',
             '-font', OSWALD_BOLD, '-fill', '#FFFFFF',
             '-pointsize', '150', '-kerning', '2',
             '-annotate', f'+72+{y + 170}', f'{day} {month}',
             '-font', INTER, '-fill', '#E9E2D6',
             '-pointsize', '40',
             '-annotate', f'+72+{y + 350}', time_line,
             '-font', OSWALD_SEMI, '-fill', '#F6F1E7',
             '-pointsize', '48', '-kerning', '3.2',
             '-annotate', f'+72+{y + 430}', spec['place'],
             '-font', INTER, '-fill', '#D8D0C2',
             '-pointsize', '32',
             '-annotate', f'+72+{y + 482}', spec['venue']]
    run(*args, out)

    (OUT / 'jpg').mkdir(parents=True, exist_ok=True)
    run('convert', out, '-strip', '-quality', '92', OUT / 'jpg' / f"{spec['slug']}.jpg")
    run('convert', out, '-strip', '-quality', '86', OUT / 'webp' / f"{spec['slug']}.webp")
    run('convert', out, '-strip', '-quality', '78', OUT / 'avif' / f"{spec['slug']}.avif")


def main() -> int:
    events = {item['slug']: item for item in json.loads((ROOT / 'data' / 'events.json').read_text(encoding='utf-8'))}
    for spec in SPECS:
        event = events.get(spec['slug'])
        if not event:
            print(f'pomijam {spec["slug"]}: brak wydarzenia', file=sys.stderr)
            continue
        render(spec, event)
        print(f'plakat: {spec["slug"]} → assets/posters/jpg/{spec["slug"]}.jpg')
    return 0


if __name__ == '__main__':
    raise SystemExit(main())
