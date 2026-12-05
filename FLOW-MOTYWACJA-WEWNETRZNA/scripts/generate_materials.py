#!/usr/bin/env python3
"""
Generate PDFs for all 3 presentation versions (A, B, C), the participant materials PDF,
and the portfolio thumbnail for FLOW-MOTYWACJA-WEWNETRZNA.
"""
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parent.parent
PDF_DIR = ROOT / "pdf"
PDF_DIR.mkdir(parents=True, exist_ok=True)
REPO_ROOT = ROOT.parent
THUMB_OUT = REPO_ROOT / "portfolio" / "thumbnails" / "flow-motywacja.jpg"

FONT_REG = "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"
FONT_BOLD = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"

SLIDES = [
    ("01 · Tytuł", "W strefie przepływu (flow)", "Jak projektować warunki dla głębokiej motywacji wewnętrznej?"),
    ("02 · Problem", "Dlaczego czasem pracujemy godzinami, a czasem nie możemy się skupić?", "Różnica wynika z dopasowania wyzwania, jasności celu i kontroli rozpraszaczy."),
    ("03 · Czym jest Flow?", "Stan optymalnego doświadczenia (Csíkszentmihályi)", "Głęboka koncentracja, poczucie kontroli, zatracenie poczucia czasu i satysfakcja z działania."),
    ("04 · Motywacja wewnętrzna", "Motywacja wewnętrzna vs zewnętrzna", "Działamy dla samej przyjemności i sensu zadania, a nie wyłącznie dla nagrody zewnętrznej."),
    ("05 · Wyzwanie a umiejętności", "Model kanału flow (Abuhamdeh & Csíkszentmihályi, 2012)", "Za łatwe = nuda · Za trudne = niepokój · Dopasowane wyzwanie = strefa flow."),
    ("06 · Warunki flow", "6 filarów głębokiego skupienia", "Jasny cel · Dopasowana trudność · Szybka informacja zwrotna · Jedno zadanie · Brak rozpraszaczy · Kontrola."),
    ("07 · Cele SMART", "Konkretne projektowanie celu", "Zamiast 'chcę się lepiej uczyć' → 'Przez 14 dni codziennie 30 min biologii + min. 10 zadań, test co tydzień'."),
    ("08 · Protokół wejścia w flow", "8 kroków do głębokiej pracy", "1. Zadanie 2. Cel 3. Poziom trudności 4. Etapy 5. Środowisko 6. Czas 7. Feedback 8. Ocena."),
    ("09 · Ćwiczenie praktyczne", "Kalibracja wyzwania (3 minuty)", "Wybierz zadanie, oceń umiejętności (1-10), dopasuj trudność i zapisz jeden cel SMART."),
    ("10 · Podsumowanie", "Najważniejsze wnioski", "Flow nie jest przypadkowe — można projektować warunki, które je wywołują."),
    ("11 · Źródła", "Bibliografia naukowa", "Abuhamdeh & Csíkszentmihályi (2012); Csíkszentmihályi (1990); Deci & Ryan (2000)."),
]


def wrap_text(draw, text, font, max_w):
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


def render_deck_pdf(filename: str, bg: tuple, fg: tuple, accent: tuple, label: str):
    pages = []
    W, H = 1600, 900
    f_tag = ImageFont.truetype(FONT_BOLD, 24)
    f_title = ImageFont.truetype(FONT_BOLD, 54)
    f_sub = ImageFont.truetype(FONT_REG, 32)
    f_foot = ImageFont.truetype(FONT_REG, 22)

    for tag, title, body in SLIDES:
        img = Image.new("RGB", (W, H), bg)
        d = ImageDraw.Draw(img)
        d.rectangle([0, 0, 18, H], fill=accent)
        d.text((80, 70), f"{label}  |  {tag}", font=f_tag, fill=accent)

        y = 180
        for line in wrap_text(d, title, f_title, W - 180):
            d.text((80, y), line, font=f_title, fill=fg)
            y += 72

        y += 36
        for line in wrap_text(d, body, f_sub, W - 180):
            d.text((80, y), line, font=f_sub, fill=fg)
            y += 46

        d.text((80, H - 65), "W strefie przepływu (flow) · Czas prezentacji: ~9 min", font=f_foot, fill=accent)
        pages.append(img)

    pages[0].save(PDF_DIR / filename, save_all=True, append_images=pages[1:])
    print(f"Saved {filename}")


def render_materials_pdf():
    W, H = 1240, 1754  # A4-ish
    f_h1 = ImageFont.truetype(FONT_BOLD, 44)
    f_h2 = ImageFont.truetype(FONT_BOLD, 30)
    f_p = ImageFont.truetype(FONT_REG, 24)

    sections = [
        ("Karta Ćwiczenia Uczestnika — Wejście w Flow", [
            "1. Wybierz jedno konkretne zadanie na dziś:",
            "   ____________________________________________________________",
            "2. Oceń swoje obecne umiejętności w tym zadaniu (1–10):  [   ]",
            "3. Oceń poziom trudności zadania (1–10):  [   ]",
            "4. Jeśli trudność < umiejętności (nuda): jak podniesiesz poprzeczkę?",
            "   Jeśli trudność > umiejętności (stres): jak podzielisz zadanie?",
            "5. Twój cel SMART na najbliższe 30 minut:",
            "   S (Konkretny): _____________________________________________",
            "   M (Mierzalny): _____________________________________________",
            "   T (Czas): __________________________________________________",
        ]),
        ("Ściąga: Jak wejść w flow? (8 kroków)", [
            "1. Wybierz jedno konkretne zadanie (bez multitaskingu).",
            "2. Określ jasny, mierzalny cel (SMART).",
            "3. Dopasuj trudność do umiejętności (zasada +4% wyzwania).",
            "4. Podziel większy projekt na etapy 25–45 minutowe.",
            "5. Usuń rozpraszacze (telefon poza zasięgiem wzroku, tryb skupienia).",
            "6. Ustal stały blok czasowy.",
            "7. Zapewnij sobie szybką informację zwrotną (checklista / test).",
            "8. Po zakończeniu oceń swoje zaangażowanie i wyciągnij wniosek.",
        ]),
        ("Bibliografia", [
            "• Abuhamdeh, S., & Csikszentmihalyi, M. (2012). The importance of",
            "  challenge for the enjoyment of intrinsically motivated, goal-directed",
            "  activities. Personality and Social Psychology Bulletin, 38(3), 317–330.",
            "• Csikszentmihalyi, M. (1990). Flow: The Psychology of Optimal Experience.",
            "• Ryan, R. M., & Deci, E. L. (2000). Self-determination theory and the",
            "  facilitation of intrinsic motivation. American Psychologist, 55(1), 68–78.",
        ]),
    ]

    pages = []
    for title, lines in sections:
        img = Image.new("RGB", (W, H), (250, 250, 248))
        d = ImageDraw.Draw(img)
        d.rectangle([0, 0, W, 24], fill=(26, 54, 93))
        d.text((70, 80), title, font=f_h1, fill=(26, 54, 93))
        y = 180
        for line in lines:
            for wl in wrap_text(d, line, f_p, W - 140):
                d.text((70, y), wl, font=f_p, fill=(30, 35, 45))
                y += 40
            y += 12
        pages.append(img)

    pages[0].save(PDF_DIR / "Materialy_Uczestnika_Flow.pdf", save_all=True, append_images=pages[1:])
    print("Saved Materialy_Uczestnika_Flow.pdf")


def render_thumbnail():
    W, H = 1280, 720
    img = Image.new("RGB", (W, H), (14, 20, 34))
    d = ImageDraw.Draw(img)
    d.rectangle([0, 0, 24, H], fill=(232, 184, 109))
    f_tag = ImageFont.truetype(FONT_BOLD, 28)
    f_h1 = ImageFont.truetype(FONT_BOLD, 64)
    f_sub = ImageFont.truetype(FONT_REG, 32)
    d.text((80, 120), "PROJEKT EDUKACYJNY · 3 WERSJE PREZENTACJI", font=f_tag, fill=(232, 184, 109))
    d.text((80, 210), "W strefie przepływu (FLOW)", font=f_h1, fill=(245, 247, 250))
    d.text((80, 305), "Jak projektować warunki dla głębokiej", font=f_sub, fill=(190, 200, 215))
    d.text((80, 350), "motywacji wewnętrznej?", font=f_sub, fill=(190, 200, 215))
    d.text((80, 560), "Wersja A: Naukowa  ·  Wersja B: Warsztatowa  ·  Wersja C: Multimedialna", font=f_tag, fill=(140, 190, 255))
    THUMB_OUT.parent.mkdir(parents=True, exist_ok=True)
    img.save(THUMB_OUT, quality=92)
    print(f"Saved {THUMB_OUT}")


if __name__ == "__main__":
    render_deck_pdf("Prezentacja_Flow_Wersja_A.pdf", (246, 248, 252), (20, 30, 48), (26, 86, 160), "WERSJA A · NAUKOWA")
    render_deck_pdf("Prezentacja_Flow_Wersja_B.pdf", (28, 26, 23), (245, 240, 230), (232, 168, 56), "WERSJA B · WARSZTATOWA")
    render_deck_pdf("Prezentacja_Flow_Wersja_C.pdf", (11, 13, 22), (240, 244, 255), (56, 189, 248), "WERSJA C · NOWOCZESNA")
    render_materials_pdf()
    render_thumbnail()
