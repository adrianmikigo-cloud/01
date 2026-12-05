#!/usr/bin/env python3
"""
Generate wellness infographics (07_schemat_flow.png, 08_protokol_flow.png),
4 PDFs (Version A, B, C + Participant Materials), and the portfolio thumbnail.
"""
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parent.parent
IMG_DIR = ROOT / "assets" / "images"
PDF_DIR = ROOT / "pdf"
IMG_DIR.mkdir(parents=True, exist_ok=True)
PDF_DIR.mkdir(parents=True, exist_ok=True)
THUMB_OUT = ROOT.parent / "portfolio" / "thumbnails" / "flow-joga-motywacja.jpg"

FONT_REG = "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"
FONT_BOLD = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"

CREAM = (250, 246, 239)
BEIGE = (239, 231, 218)
SAGE = (143, 169, 143)
OLIVE = (92, 114, 92)
ROSE = (214, 175, 170)
CHARCOAL = (55, 62, 55)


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


def make_flow_chart():
    W, H = 1400, 900
    img = Image.new("RGB", (W, H), CREAM)
    d = ImageDraw.Draw(img)
    f_h1 = ImageFont.truetype(FONT_BOLD, 42)
    f_lbl = ImageFont.truetype(FONT_BOLD, 28)
    f_sub = ImageFont.truetype(FONT_REG, 22)

    d.text((80, 50), "Wyzwanie a Umiejętności — Strefa Przepływu (Flow)", font=f_h1, fill=CHARCOAL)
    # Axes
    d.line([(160, 760), (1260, 760)], fill=CHARCOAL, width=5)
    d.line([(160, 760), (160, 160)], fill=CHARCOAL, width=5)
    # Flow channel polygon
    d.polygon([(160, 760), (1040, 160), (1260, 160), (1260, 320), (380, 760)], fill=(215, 228, 212), outline=OLIVE, width=4)

    d.text((620, 790), "UMIEJĘTNOŚCI  →", font=f_lbl, fill=CHARCOAL)
    d.text((60, 440), "WYZWANIE ↑", font=f_lbl, fill=CHARCOAL)

    d.text((310, 260), "Zbyt trudne zadanie", font=f_lbl, fill=(165, 95, 90))
    d.text((310, 300), "(napięcie, frustracja)", font=f_sub, fill=(165, 95, 90))

    d.text((640, 410), "STREFA FLOW", font=f_h1, fill=OLIVE)
    d.text((620, 465), "skupienie · rozwój · satysfakcja", font=f_sub, fill=OLIVE)

    d.text((860, 620), "Zbyt łatwe zadanie", font=f_lbl, fill=(120, 115, 105))
    d.text((860, 660), "(nuda, brak zaangażowania)", font=f_sub, fill=(120, 115, 105))

    img.save(IMG_DIR / "07_schemat_flow.png")
    print("Saved 07_schemat_flow.png")


def make_protocol_infographic():
    W, H = 1400, 900
    img = Image.new("RGB", (W, H), CREAM)
    d = ImageDraw.Draw(img)
    f_h1 = ImageFont.truetype(FONT_BOLD, 42)
    f_step = ImageFont.truetype(FONT_BOLD, 26)
    f_desc = ImageFont.truetype(FONT_REG, 21)

    d.text((80, 50), "Protokół Wejścia w Flow (8 kroków)", font=f_h1, fill=CHARCOAL)
    steps = [
        ("1. Jedna czynność", "Wybierz jedno konkretne zadanie lub sekwencję."),
        ("2. Jasny cel", "Określ, co chcesz osiągnąć w tej sesji."),
        ("3. Poziom trudności", "Dopasuj wyzwanie do swoich umiejętności."),
        ("4. Przestrzeń", "Przygotuj miejsce i ogranicz rozpraszacze."),
        ("5. Oddech", "Uspokój uwagę kilkoma świadomymi oddechami."),
        ("6. Działanie", "Rozpocznij i utrzymuj uwagę na jednym kroku."),
        ("7. Informacja zwrotna", "Obserwuj postępy i odczucia z ciała."),
        ("8. Refleksja", "Zakończ krótką oceną skupienia i satysfakcji."),
    ]
    cols, rows = 2, 4
    bw, bh = 580, 145
    for i, (title, desc) in enumerate(steps):
        c, r = i // rows, i % rows
        x = 80 + c * 640
        y = 140 + r * 175
        d.rounded_rectangle([x, y, x + bw, y + bh], radius=18, fill=BEIGE, outline=SAGE, width=3)
        d.text((x + 24, y + 22), title, font=f_step, fill=OLIVE)
        d.text((x + 24, y + 68), desc, font=f_desc, fill=CHARCOAL)

    img.save(IMG_DIR / "08_protokol_flow.png")
    print("Saved 08_protokol_flow.png")


SLIDES = [
    ("01 · Tytuł", "W strefie przepływu (flow)", "Jak joga, oddech i świadomy ruch mogą pomóc zrozumieć stan flow?"),
    ("02 · Problem", "Dlaczego czasem jesteśmy w pełni skupieni, a czasem rozproszeni?", "Przykłady: nauka, praca, ćwiczenia jogi, rozwijanie umiejętności, codzienne obowiązki."),
    ("03 · Czym jest Flow?", "Stan optymalnego doświadczenia (Csíkszentmihályi)", "Głęboka koncentracja, pełne zaangażowanie, poczucie kontroli, jasny cel i satysfakcja."),
    ("04 · Motywacja wewnętrzna", "Ruch i działanie dla samej satysfakcji", "Ćwiczymy jogę nie dla nagrody zewnętrznej, lecz dla poczucia rozwoju, spokoju i przyjemności."),
    ("05 · Wyzwanie a umiejętności", "Zależność trudności od kompetencji", "Za łatwa pozycja = brak zaangażowania · Za trudna = napięcie · Dopasowana = skupienie."),
    ("06 · Warunki flow", "7 warunków sprzyjających koncentracji", "Jasny cel · Dopasowana trudność · Koncentracja · Feedback · Brak rozpraszaczy · Kontrola · Środowisko."),
    ("07 · Cele SMART", "Konkretne projektowanie praktyki", "Przez 14 dni: 15 min łagodnej jogi 3× w tygodniu, skupienie na oddechu i ocena po 2 tygodniach."),
    ("08 · Protokół wejścia w flow", "8 prostych kroków", "1. Czynność 2. Cel 3. Trudność 4. Przestrzeń 5. Oddech 6. Działanie 7. Feedback 8. Refleksja."),
    ("09 · Ćwiczenie praktyczne", "5 minut świadomego skupienia", "30s miejsce · 1 min oddech · 2 min łagodny ruch · 1 min uważność · 30s refleksja."),
    ("10 · Podsumowanie", "Najważniejsze wnioski", "Flow to stan głębokiego zaangażowania. Joga jest praktycznym przykładem świadomego działania."),
    ("11 · Źródła", "Bibliografia", "Abuhamdeh & Csikszentmihalyi (2012); Csikszentmihalyi (1990); Ryan & Deci (2000)."),
]


def render_deck_pdf(filename: str, bg: tuple, fg: tuple, accent: tuple, label: str):
    pages = []
    W, H = 1600, 900
    f_tag = ImageFont.truetype(FONT_BOLD, 24)
    f_title = ImageFont.truetype(FONT_BOLD, 50)
    f_sub = ImageFont.truetype(FONT_REG, 30)
    f_foot = ImageFont.truetype(FONT_REG, 22)

    for tag, title, body in SLIDES:
        img = Image.new("RGB", (W, H), bg)
        d = ImageDraw.Draw(img)
        d.rectangle([0, 0, 18, H], fill=accent)
        d.text((80, 70), f"{label}  |  {tag}", font=f_tag, fill=accent)
        y = 180
        for line in wrap(d, title, f_title, W - 180):
            d.text((80, y), line, font=f_title, fill=fg)
            y += 66
        y += 32
        for line in wrap(d, body, f_sub, W - 180):
            d.text((80, y), line, font=f_sub, fill=fg)
            y += 44
        d.text((80, H - 65), "FLOW · Joga, Uważność i Motywacja Wewnętrzna · ~9 min", font=f_foot, fill=accent)
        pages.append(img)

    pages[0].save(PDF_DIR / filename, save_all=True, append_images=pages[1:])
    print(f"Saved {filename}")


def render_materials_pdf():
    W, H = 1240, 1754
    f_h1 = ImageFont.truetype(FONT_BOLD, 42)
    f_p = ImageFont.truetype(FONT_REG, 24)
    sections = [
        ("Karta Ćwiczenia: 5 minut świadomego skupienia", [
            "• 30 s — przygotuj spokojne miejsce i wyłącz powiadomienia.",
            "• 1 min — spokojna obserwacja oddechu (bez wymuszania).",
            "• 2 min — łagodne, proste ruchy lub rozciąganie (można pominąć).",
            "• 1 min — koncentracja na odczuciach z ciała i ruchu.",
            "• 30 s — krótka refleksja:",
            "  Poziom koncentracji (1–10): [  ]   Rozproszenia: ______________",
            "  Odczuwana trudność (1–10): [  ]    Przyjemność (1–10): [  ]",
        ]),
        ("Ściąga: Jak wejść w flow? (8 kroków)", [
            "1. Wybierz jedną czynność.",
            "2. Określ konkretny cel (SMART).",
            "3. Dopasuj poziom trudności do swoich umiejętności.",
            "4. Przygotuj przestrzeń i ogranicz rozpraszacze.",
            "5. Skup się na oddechu.",
            "6. Rozpocznij działanie i utrzymuj uwagę.",
            "7. Obserwuj postępy i informację zwrotną.",
            "8. Zakończ krótką refleksją.",
        ]),
        ("Cele SMART i Bibliografia", [
            "Przykład celu SMART:",
            "„Przez najbliższe 14 dni będę wykonywać 15 minut łagodnej jogi",
            "trzy razy w tygodniu, skupiając się na oddechu i poprawie",
            "koncentracji. Po dwóch tygodniach ocenię regularność i odczucia.”",
            "",
            "Bibliografia:",
            "• Abuhamdeh, S., & Csikszentmihalyi, M. (2012). The importance of",
            "  challenge for the enjoyment of intrinsically motivated, goal-directed",
            "  activities. Personality and Social Psychology Bulletin, 38(3), 317–330.",
            "• Csikszentmihalyi, M. (1990). Flow: The Psychology of Optimal Experience.",
            "• Ryan, R. M., & Deci, E. L. (2000). Self-determination theory.",
        ]),
    ]
    pages = []
    for title, lines in sections:
        img = Image.new("RGB", (W, H), CREAM)
        d = ImageDraw.Draw(img)
        d.rectangle([0, 0, W, 24], fill=OLIVE)
        d.text((70, 80), title, font=f_h1, fill=OLIVE)
        y = 180
        for line in lines:
            for wl in wrap(d, line, f_p, W - 140):
                d.text((70, y), wl, font=f_p, fill=CHARCOAL)
                y += 40
            y += 12
        pages.append(img)
    pages[0].save(PDF_DIR / "Materialy_Uczestnika_Flow_Joga.pdf", save_all=True, append_images=pages[1:])
    print("Saved Materialy_Uczestnika_Flow_Joga.pdf")


def make_thumbnail():
    src = Image.open(IMG_DIR / "01_joga_harmonia.png").convert("RGB")
    src = src.resize((1280, 720), Image.Resampling.LANCZOS)
    THUMB_OUT.parent.mkdir(parents=True, exist_ok=True)
    src.save(THUMB_OUT, quality=92)
    print(f"Saved {THUMB_OUT}")


if __name__ == "__main__":
    make_flow_chart()
    make_protocol_infographic()
    render_deck_pdf("Prezentacja_Flow_Joga_Wersja_A.pdf", CREAM, CHARCOAL, OLIVE, "WERSJA A · NAUKOWA")
    render_deck_pdf("Prezentacja_Flow_Joga_Wersja_B.pdf", (247, 242, 234), CHARCOAL, (158, 122, 92), "WERSJA B · WARSZTATOWA")
    render_deck_pdf("Prezentacja_Flow_Joga_Wersja_C.pdf", (244, 247, 242), CHARCOAL, SAGE, "WERSJA C · MULTIMEDIALNA")
    render_materials_pdf()
    make_thumbnail()
