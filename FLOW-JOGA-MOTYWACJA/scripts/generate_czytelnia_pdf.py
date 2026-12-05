#!/usr/bin/env python3
"""Generate CZYTELNIA_FLOW_CYTATY_I_INSPIRACJE.pdf in wellness magazine style."""
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parent.parent
PDF_OUT = ROOT / "pdf" / "CZYTELNIA_FLOW_CYTATY_I_INSPIRACJE.pdf"
FONT_REG = "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"
FONT_BOLD = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"
FONT_ITALIC = "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"

CREAM = (250, 246, 239)
BEIGE = (239, 231, 218)
OLIVE = (92, 114, 92)
CHARCOAL = (47, 54, 47)
MUTED = (95, 105, 95)

W, H = 1240, 1754


def wrap(draw, text, font, max_w):
    words = text.split()
    lines, cur = [], ""
    for w in words:
        cand = (cur + " " + w).strip()
        if draw.textbbox((0, 0), cand, font=font)[2] <= max_w or not cur:
            cur = cand
        else:
            lines.append(cur)
            cur = w
    if cur:
        lines.append(cur)
    return lines


def new_page():
    img = Image.new("RGB", (W, H), CREAM)
    d = ImageDraw.Draw(img)
    d.rectangle([0, 0, W, 20], fill=OLIVE)
    return img, d


def main():
    f_h1 = ImageFont.truetype(FONT_BOLD, 54)
    f_h2 = ImageFont.truetype(FONT_BOLD, 34)
    f_q = ImageFont.truetype(FONT_ITALIC, 28)
    f_p = ImageFont.truetype(FONT_REG, 24)
    f_sm = ImageFont.truetype(FONT_REG, 20)

    pages = []

    # Cover
    img, d = new_page()
    d.text((90, 260), "CZYTELNIA FLOW", font=f_h1, fill=OLIVE)
    d.text((90, 340), "CYTATY, MYŚLI I INSPIRACJE", font=f_h2, fill=CHARCOAL)
    d.text((90, 440), "W strefie przepływu – joga, uważność i motywacja wewnętrzna", font=f_p, fill=MUTED)
    d.text((90, 1620), "Projekt edukacyjny · Materiał do czytania i refleksji", font=f_sm, fill=MUTED)
    pages.append(img)

    # Quotes & Interpretations (sample selection across pages)
    items = [
        ("Mihály Csíkszentmihályi (1990) · Flow",
         "Pojęcie stanu przepływu powstało na bazie badań nad tym, kiedy ludzie czują największą satysfakcję.",
         "\"The best moments in our lives are not the passive, receptive, relaxing times; they occur when a person's body or mind is stretched to its limits.\"",
         "Głębokie zadowolenie nie wynika z biernego odpoczynku, lecz z aktywnego wysiłku, który angażuje nasze możliwości. W jodze spokojna, uważna praktyka daje więcej satysfakcji niż bezmyślne przeglądanie telefonu."),
        ("Abuhamdeh & Csíkszentmihályi (2012) · Wyzwanie",
         "W badaniach nad motywacją wewnętrzną kluczowe jest dopasowanie poziomu trudności do umiejętności.",
         "\"Intrinsic motivation is maximized when the challenge of the activity matches the individual's skill level.\"",
         "Jeśli zadanie jest zbyt łatwe, pojawia się nuda; jeśli zbyt trudne — napięcie. W praktyce jogi wybieramy wariant pozycji dopasowany do dzisiejszych możliwości ciała."),
        ("Ryan & Deci (2000) · Motywacja wewnętrzna",
         "Teoria autodeterminacji wyjaśnia naturalną skłonność człowieka do nauki i rozwoju.",
         "\"Intrinsic motivation reflects the natural human propensity to learn and assimilate.\"",
         "Kiedy ćwiczymy jogę lub uczymy się z ciekawości, a nie pod presją oceny, nasza energia utrzymuje się znacznie dłużej."),
        ("Jon Kabat-Zinn (1994) · Uważność",
         "Uważność jest pomostem między codziennym rozproszeniem a głębokim skupieniem.",
         "\"Mindfulness means paying attention in a particular way: on purpose, in the present moment, and nonjudgmentally.\"",
         "Nieoceniająca uwaga pozwala zauważyć rozproszenie bez irytacji i spokojnie wrócić do oddechu lub wykonywanego zadania."),
    ]

    for idx, (meta, intro, quote, interp) in enumerate(items, 1):
        img, d = new_page()
        d.text((80, 90), meta, font=f_h2, fill=OLIVE)
        y = 180
        for line in wrap(d, intro, f_p, W - 160):
            d.text((80, y), line, font=f_p, fill=CHARCOAL); y += 38
        y += 24
        d.rectangle([80, y, 92, y + 180], fill=OLIVE)
        qy = y + 10
        for line in wrap(d, quote, f_q, W - 210):
            d.text((120, qy), line, font=f_q, fill=OLIVE); qy += 42
        y = max(y + 210, qy + 30)
        for line in wrap(d, interp, f_p, W - 160):
            d.text((80, y), line, font=f_p, fill=CHARCOAL); y += 38
        d.text((80, H - 70), f"Czytelnia FLOW · Strona {idx + 1}", font=f_sm, fill=MUTED)
        pages.append(img)

    pages[0].save(PDF_OUT, save_all=True, append_images=pages[1:])
    print(f"Saved {PDF_OUT}")


if __name__ == "__main__":
    main()
