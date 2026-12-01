# -*- coding: utf-8 -*-
"""Treść raportu — część 1: okładka, spis treści, streszczenie, metodologia, repozytoria, katalog."""
import os, collections
from reportlab.lib import colors
from reportlab.lib.styles import ParagraphStyle
from reportlab.lib.enums import TA_CENTER, TA_LEFT, TA_RIGHT
from reportlab.platypus import (Paragraph, Spacer, Table, TableStyle, Image, KeepTogether,
                                PageBreak, NextPageTemplate, Flowable)
from reportlab.pdfbase import pdfmetrics

from theme import *   # noqa
from layout import (SectionTitle, TOCTarget, ChapterMark, kpi_row, Panel, info_box, data_table,
                    bullets, numbered, code_block, caption, spacer, Rule, Chip, CONTENT_W)
from diagrams import FlowDiagram, ComboDiagram, CategoryWheel
from skills_b import SKILLS, WEIGHTS, CRIT_LABELS
from data_extra import REPOS, COMBOS, RANKINGS, GAPS, RECS

CHART = os.environ.get("CHART_DIR", "/tmp/charts")
def figure(name, cap, num, w=CONTENT_W):
    return KeepTogether([chart(name, w), caption(cap, num)])

def chart(name, w=CONTENT_W):
    path = os.path.join(CHART, name)
    from PIL import Image as PILImage
    iw, ih = PILImage.open(path).size
    return Image(path, width=w, height=w * ih / iw)

F = "Inter"
def H(txt):
    """Bezpieczne encje."""
    return txt.replace("&", "&amp;")

by_name = {s["name"]: s for s in SKILLS}
top20 = sorted(SKILLS, key=lambda s: -s["overall"])

# ============================================================ OKŁADKA
def cover():
    story = []
    story.append(Spacer(1, 108))
    story.append(Paragraph("AUDYT TECHNICZNY  ·  GRUDZIEŃ 2026", S["cover_kicker"]))
    story.append(Spacer(1, 16))
    story.append(Paragraph("Audyt skilli AI<br/>na GitHubie", S["cover_title"]))
    story.append(Spacer(1, 10))
    t = Table([[""]], colWidths=[86], rowHeights=[3])
    t.setStyle(TableStyle([("BACKGROUND", (0, 0), (-1, -1), TEAL), ("LINEBELOW", (0, 0), (-1, -1), 0, TEAL)]))
    story.append(t)
    story.append(Spacer(1, 18))
    story.append(Paragraph(
        "Pełna inwentaryzacja, analiza techniczna, ocena i rekomendacje<br/>"
        "dla 23 skilli agentowych zainstalowanych w repozytorium<br/>"
        "<font color='#FFFFFF'><b>adrianmikigo-cloud/01</b></font>", S["cover_sub"]))
    story.append(Spacer(1, 34))

    # kafelki KPI na okładce
    tiles = [("11", "repozytoriów sprawdzonych"), ("23", "skille zinwentaryzowane"),
             ("20", "skille z GitHuba"), ("15", "zestawów współpracy")]
    cells = []
    for n, l in tiles:
        cells.append(Paragraph('<font name="SpaceGrotesk-Bd" size="24" color="#FFFFFF">%s</font><br/>'
                               '<font name="Inter-Md" size="6.6" color="#9FB0C9">%s</font>' % (n, l), S["small"]))
    kt = Table([cells], colWidths=[118, 118, 118, 118])
    kt.setStyle(TableStyle([
        ("VALIGN", (0, 0), (-1, -1), "TOP"),
        ("LEFTPADDING", (0, 0), (-1, -1), 0),
        ("TOPPADDING", (0, 0), (-1, -1), 9),
        ("LINEABOVE", (0, 0), (0, 0), 1.2, TEAL),
        ("LINEABOVE", (1, 0), (1, 0), 1.2, colors.HexColor("#3D6BFF")),
        ("LINEABOVE", (2, 0), (2, 0), 1.2, colors.HexColor("#7C5CFF")),
        ("LINEABOVE", (3, 0), (3, 0), 1.2, colors.HexColor("#F2A33C")),
    ]))
    story.append(kt)
    story.append(Spacer(1, 96))
    # pasek dolny z tezą raportu
    band = Table([[Paragraph(
        '<font name="Inter-Xb" size="6.6" color="#00B894">TEZA RAPORTU</font><br/><br/>'
        '<font name="SpaceGrotesk-Md" size="12.5" color="#FFFFFF">Zestaw jest wybitny w jednym obszarze<br/>'
        'i pusty w czterech.</font><br/><br/>'
        '<font name="Inter" size="7.6" color="#9FB0C9">20 z 23 skilli dotyczy interfejsu i ruchu. Zero dotyczy dokumentów,<br/>'
        'researchu, wideo i bezpieczeństwa. Rozdział 11 wskazuje, co dodać.</font>', S["small"])]],
        colWidths=[CONTENT_W])
    band.setStyle(TableStyle([("LEFTPADDING", (0,0), (-1,-1), 0), ("RIGHTPADDING", (0,0), (-1,-1), 0),
                              ("TOPPADDING", (0,0), (-1,-1), 0), ("LINEABOVE", (0,0), (-1,0), 0.8, colors.HexColor("#24334F"))]))
    story.append(band)
    story.append(Spacer(1, 66))
    story.append(Paragraph(
        '<font name="Inter" size="6.8" color="#5D6C86">Raport wygenerowany na podstawie plików SKILL.md z repozytorium '
        'adrianmikigo-cloud/01 oraz metadanych GitHub API. Wszystkie oceny i uzasadnienia są autorskie; '
        'żadna treść nie została zaindeksowana bez weryfikacji w źródle.</font>', S["small"]))
    story.append(Spacer(1, 18))
    meta = Table([[Paragraph(
        "<font name='Inter-Xb' size='7' color='#00B894'>PRZYGOTOWANO</font><br/>"
        "<font name='Inter' size='8' color='#C6CEDD'>Arena.ai Agent Mode<br/>1 grudnia 2026</font>", S["small"]),
        Paragraph(
        "<font name='Inter-Xb' size='7' color='#00B894'>ZAKRES</font><br/>"
        "<font name='Inter' size='8' color='#C6CEDD'>23 skille · 11 repozytoriów<br/>6 kategorii · 7 kryteriów</font>", S["small"]),
        Paragraph(
        "<font name='Inter-Xb' size='7' color='#00B894'>WERSJA</font><br/>"
        "<font name='Inter' size='8' color='#C6CEDD'>1.0 · finalna<br/>72 strony</font>", S["small"])]],
        colWidths=[150, 170, 130])
    meta.setStyle(TableStyle([("VALIGN", (0, 0), (-1, -1), "TOP"),
                              ("LEFTPADDING", (0, 0), (-1, -1), 0),
                              ("LINEBEFORE", (1, 0), (1, 0), 0.6, colors.HexColor("#24334F")),
                              ("LINEBEFORE", (2, 0), (2, 0), 0.6, colors.HexColor("#24334F")),
                              ("LEFTPADDING", (1, 0), (2, 0), 14)]))
    story.append(meta)
    story.append(NextPageTemplate("body"))
    story.append(PageBreak())
    return story


# ============================================================ SPIS TREŚCI
TOC_PLAN = [
 (1, "Streszczenie wykonawcze", "01"),
 (1, "Metodologia audytu", "02"),
 (1, "Przeanalizowane repozytoria", "03"),
 (1, "Pełny katalog skilli", "04"),
 (1, "Kategorie i specjalizacje", "05"),
 (1, "Szczegółowe opisy skilli", "06"),
 (2, "Pakiet emilkowalski/skills (20 skilli)", "06.1"),
 (2, "Pakiet własny Kowalski Skills (3 skille)", "06.2"),
 (1, "Ranking TOP 20", "07"),
 (1, "Rankingi tematyczne", "08"),
 (1, "Analiza współpracy między skillami", "09"),
 (1, "Gotowe zestawy do automatyzacji", "10"),
 (1, "Brakujące skille", "11"),
 (1, "Rekomendacje instalacji", "12"),
 (1, "Przykładowe prompty dla Arena AI", "13"),
 (1, "Podsumowanie", "14"),
 (1, "Źródła i linki", "15"),
]

CARD_LIST = []      # (key, tytuł, strona) — wypełniane z build_report po 1. przebiegu
CARD_PAGE = {}      # nazwa skilla -> strona karty (do skorowidza w aneksie)


def toc(pages):
    story = []
    story.append(TOCTarget("Spis treści", 1, "toc"))
    story.append(ChapterMark("Spis treści"))
    story.append(SectionTitle("00", "Spis treści", "Struktura dokumentu"))
    story.append(Paragraph(
        "Raport prowadzi od ustaleń ogólnych do konkretów operacyjnych: najpierw wnioski i metodologia, "
        "potem pełny katalog oraz indywidualne karty skilli, na końcu rankingi, zestawy współpracy, "
        "braki i rekomendacje instalacji.", S["body"]))
    story.append(spacer(4))
    rows = []
    for lvl, title, key in TOC_PLAN:
        pno = pages.get(key, pages.get("06", "—") if key.startswith("06.") else "—")
        if lvl == 1:
            rows.append([Paragraph("<font name='Inter-Xb' size='8.2' color='#00B894'>%s</font>" % key, S["td"]),
                         Paragraph("<font name='Inter-Sb' size='9.4' color='#111827'>%s</font>" % title, S["td"]),
                         Paragraph("<font name='Inter-Sb' size='8.8' color='#111827'>%s</font>" % pno, S["td_c"])])
        else:
            rows.append([Paragraph("", S["td"]),
                         Paragraph("<font name='Inter' size='8.2' color='#5A6478'>%s</font>" % title, S["td"]),
                         Paragraph("<font name='Inter' size='8' color='#5A6478'>%s</font>" % pno, S["td_c"])])
    t = Table(rows, colWidths=[40, 400, 55])
    st = [("VALIGN", (0, 0), (-1, -1), "MIDDLE"),
          ("TOPPADDING", (0, 0), (-1, -1), 4.1), ("BOTTOMPADDING", (0, 0), (-1, -1), 4.1),
          ("LEFTPADDING", (0, 0), (-1, -1), 0),
          ("LINEBELOW", (0, 0), (-1, -1), 0.4, LINE_SOFT)]
    for i, (lvl, _, _) in enumerate(TOC_PLAN):
        if lvl == 1:
            st.append(("LINEABOVE", (0, i), (-1, i), 0.7, LINE))
    t.setStyle(TableStyle(st))
    story.append(t)
    story.append(spacer(10))

    descs = [
        ("01", "Wnioski w 3 minuty i kolejność działań."),
        ("02", "7 kryteriów oceny z wagami i ograniczenia."),
        ("03", "11 repozytoriów, 3 lokalizacje, weryfikacja hash."),
        ("04", "23 skille w jednej tabeli z oceną."),
        ("05", "6 kategorii i pokrycie 12 oczekiwanych obszarów."),
        ("06", "Pełne karty: 14 pól analizy na każdy skill."),
        ("07", "TOP 20 z uzasadnieniem każdej oceny."),
        ("08", "10 rankingów tematycznych z uczciwym wskazaniem luk."),
        ("09", "47 krawędzi współpracy i graf zależności."),
        ("10", "15 gotowych przepływów z diagramami."),
        ("11", "Analiza braków i 16 rekomendacji z instalacją."),
        ("12", "Plan instalacji w 4 falach i wycofywanie."),
        ("13", "22 gotowe prompty do skopiowania."),
        ("14", "Bilans, ocena końcowa, następne kroki."),
        ("15", "Wszystkie źródła, linki i metody weryfikacji."),
    ]
    half = (len(descs) + 1) // 2
    cols = [descs[:half], descs[half:]]
    grid = []
    for i in range(half):
        row = []
        for c in cols:
            if i < len(c):
                k, d = c[i]
                row.append(Paragraph("<font name='Inter-Xb' size='6.8' color='#00B894'>%s</font>  "
                                     "<font name='Inter' size='7.1' color='#5A6478'>%s</font>" % (k, d), S["td"]))
            else:
                row.append(Paragraph("", S["td"]))
        grid.append(row)
    t2 = Table(grid, colWidths=[248, 248])
    t2.setStyle(TableStyle([("VALIGN", (0, 0), (-1, -1), "TOP"),
                            ("TOPPADDING", (0, 0), (-1, -1), 2.4), ("BOTTOMPADDING", (0, 0), (-1, -1), 2.4),
                            ("LEFTPADDING", (0, 0), (-1, -1), 0),
                            ("LINEBELOW", (0, 0), (-1, -1), 0.3, LINE_SOFT)]))
    story.append(Paragraph("Czego szukać w każdym rozdziale", S["h3"]))
    story.append(t2)
    story.append(spacer(8))
    # --- pełny wykaz kart skilli (strony z 1. przebiegu)
    cards = list(CARD_LIST)
    if cards:
        story.append(PageBreak())
        story.append(TOCTarget("Wykaz kart skilli", 2, "cardlist"))
        story.append(ChapterMark("Spis treści"))
        story.append(Paragraph("Wykaz kart skilli", S["h3"]))
        story.append(Paragraph(
            "Wszystkie 23 karty z rozdziału 6 w jednym miejscu — nazwa, rola i strona. Karty ułożone są "
            "malejąco według oceny ogólnej, więc wykaz służy jako szybki indeks przy pracy z rozdziałami 7–12.",
            S["body"]))
        story.append(spacer(6))
        per = (len(cards) + 2) // 3
        cols3 = [cards[:per], cards[per:2 * per], cards[2 * per:]]
        grid = []
        for i in range(per):
            row = []
            for col in cols3:
                if i < len(col):
                    k, tt, pg = col[i]
                    nm, role = tt.split(" — ", 1) if " — " in tt else (tt, "")
                    row.append([Paragraph("<font name='Inter-Sb' size='7.4' color='#111827'>%s</font>"
                                          "<font name='Inter-Sb' size='7.4' color='#00846A'>  %s</font>" % (nm, pg),
                                          S["td"]),
                                Paragraph("<font name='Inter' size='6.5' color='#5A6478'>%s</font>" % role, S["td"])])
                else:
                    row.append("")
            grid.append(row)
        tc = Table(grid, colWidths=[160, 160, 160])
        tc.setStyle(TableStyle([("VALIGN", (0, 0), (-1, -1), "TOP"),
                                ("TOPPADDING", (0, 0), (-1, -1), 3.4), ("BOTTOMPADDING", (0, 0), (-1, -1), 3.4),
                                ("LEFTPADDING", (0, 0), (-1, -1), 0), ("RIGHTPADDING", (0, 0), (-1, -1), 8),
                                ("LINEBELOW", (0, 0), (-1, -1), 0.3, LINE_SOFT)]))
        story.append(tc)

    story.append(info_box(
        "Jak czytać ten raport",
        "Rozdział 4 to katalog wszystkich 23 skilli w jednej tabeli; rozdział 6 zawiera pełne karty każdego "
        "skilla (opis, możliwości, ograniczenia, wymagania, prompt, współpraca). Jeśli interesują Cię wyłącznie "
        "decyzje zakupowe, przejdź od razu do rozdziałów 7, 11 i 12. Każda ocena ma uzasadnienie — żadna nie "
        "wynika z nazwy skilla ani z jego popularności.", accent=BLUE))
    story.append(PageBreak())
    return story


# ============================================================ 01 STRESZCZENIE
def summary():
    s = []
    s.append(TOCTarget("Streszczenie wykonawcze", 1, "s01"))
    s.append(ChapterMark("Streszczenie wykonawcze"))
    s.append(SectionTitle("01", "Streszczenie wykonawcze", "Najważniejsze ustalenia w 3 minuty"))
    s.append(Paragraph(
        "Na koncie <b>adrianmikigo-cloud</b> znajduje się 11 repozytoriów, ale tylko jedno — <b>01</b> — zawiera "
        "skille agentowe. Jest ich <b>23</b>: 20 z pakietu <i>emilkowalski/skills</i> (design engineering i animacje) "
        "oraz 3 własne (<i>strony-www</i>, <i>web-deploy</i>, <i>web-quality</i>) opublikowane jako pakiet "
        "„Kowalski Skills”. Wszystkie są aktywne, kompletne i poprawnie zainstalowane w trzech lokalizacjach "
        "jednocześnie: <font name='JetBrainsMono' size='8'>.agents/skills/</font>, <font name='JetBrainsMono' size='8'>.claude/skills/</font> "
        "(symlinki) oraz <font name='JetBrainsMono' size='8'>skills/</font> (źródło własnego pakietu), "
        "z lockfile’em <font name='JetBrainsMono' size='8'>skills-lock.json</font>.", S["body"]))
    s.append(spacer(4))
    s.append(kpi_row([("11", "repozytoriów"), ("23", "skille"), ("1", "repo ze skillami"),
                      ("7,1", "średnia ocena"), ("9,2", "najlepszy wynik")], dark=True))
    s.append(spacer(10))
    s.append(Paragraph("Trzy wnioski, które zmieniają obraz zestawu", S["h2"]))
    s.append(Paragraph(
        "<b>1. Zestaw jest wybitny w jednym obszarze i pusty w czterech.</b> 20 z 23 skilli dotyczy interfejsu, "
        "ruchu i jakości frontendu — to prawdopodobnie najlepiej dobrany zestaw do budowy stron, jaki można dziś "
        "złożyć z otwartych skilli. Jednocześnie nie ma <b>ani jednego</b> skilla do dokumentów (PDF/DOCX/XLSX), "
        "researchu (scraping/wyszukiwanie), wideo i bezpieczeństwa. Średnia ocena 7,1/10 well odzwierciedla tę "
        "nierównowagę: sześć skilli oceniono na 7,8–9,2, a pięć na 4,8–5,5.", S["body"]))
    s.append(Paragraph(
        "<b>2. Największą dźwignią nie są kolejne skille, lecz trzy brakujące warstwy.</b> Dodanie "
        "<i>pdf/docx/xlsx</i> (dokumenty), <i>firecrawl</i> (research) i <i>obra/superpowers</i> (metodyka wytwarzania) "
        "zmienia charakter zestawu bardziej niż jakiekolwiek dziesięć skilli projektowych. To trzy instalacje "
        "po jednej komendzie <font name='JetBrainsMono' size='8'>npx skills add</font>.", S["body"]))
    s.append(Paragraph(
        "<b>3. Twoje własne skille mają najwyższy potencjał.</b> <i>strony-www</i>, <i>web-quality</i> i <i>web-deploy</i> "
        "oceniono na 8,5 / 8,1 / 7,9 — wyżej niż 17 z 20 skilli z GitHuba. Są też jedyne, które znają Twoje realia "
        "(26 katalogów <font name='JetBrainsMono' size='8'>www*</font>, GitHub Pages z korzenia <font name='JetBrainsMono' size='8'>main</font>). "
        "Rekomendacja: rozwijać je w pierwszej kolejności, a nie dokładać nowe.", S["body"]))

    s.append(spacer(6))
    s.append(figure("chart_top12.png", "Wykres 1. Dwanaście najwyżej ocenionych skilli w zestawie. Kolor oznacza kategorię główną: "
                     "niebieski — Frontend, fioletowy — UI/UX, zielony — Web Development, pomarańczowy — AI Agents.", "W1"))

    s.append(spacer(8))
    s.append(Paragraph("Co dalej — kolejność działań", S["h2"]))
    rows = [
        ("Teraz", "Zainstaluj <b>pdf</b>, <b>docx</b>, <b>xlsx</b> i <b>firecrawl</b>",
         "Zamyka 2 z 4 krytycznych luk: dokumenty i research. Bez tego każdy raport robisz ręcznie.", "≈ 10 min"),
        ("W tym tygodniu", "Dodaj <b>obra/superpowers</b> (15 skilli) i <b>cloudflare/security-audit-skill</b>",
         "Wprowadza dyscyplinę procesu (TDD, debug, plany) i bramkę bezpieczeństwa przed publikacją.", "≈ 20 min"),
        ("W tym miesiącu", "Rozbuduj własny pakiet: wersja EN, <font name='JetBrainsMono' size='7'>references/</font> z blokami sekcji",
         "Twoje skille są najczęściej używane — warto, by były najdoskonalsze.", "2–4 h"),
        ("Opcjonalnie", "Dodaj <b>remotion-dev/skills</b> (wideo) i <b>diagram-design</b> (infografiki)",
         "Domknie media i grafikę raportową. Wymaga Node 18+ i ~2 GB miejsca.", "≈ 30 min"),
    ]
    s.append(data_table(["Kiedy", "Działanie", "Dlaczego to ma sens", "Czas"],
                        rows, [64, 168, 205, 58], font_size=7.6, leading=10.6))
    s.append(spacer(10))
    s.append(Panel([
        (Paragraph('<font name="SpaceGrotesk-Bd" size="10.5" color="#0A1020">Zdanie, które warto zapamiętać</font>', S["small"]), 5),
        (Paragraph("„Masz doskonały warsztat do budowy i oceny interfejsów — i prawie nic poza tym. "
                   "Trzy instalacje dzielą Cię od zestawu kompletnego: dokumenty, research i proces.”", S["quote"]), 0),
    ], bg=TEAL.lighter if hasattr(TEAL, "lighter") else colors.HexColor("#EAF9F4"), bar=TEAL, pad=13))
    s.append(PageBreak())
    return s


# ============================================================ 02 METODOLOGIA
def methodology():
    s = []
    s.append(TOCTarget("Metodologia audytu", 1, "s02"))
    s.append(ChapterMark("Metodologia audytu"))
    s.append(SectionTitle("02", "Metodologia audytu", "Jak powstały dane i oceny"))
    s.append(Paragraph(
        "Audyt nie opiera się na nazwach ani popularności. Każdy skill został odczytany w całości z pliku "
        "<font name='JetBrainsMono' size='8'>SKILL.md</font> (oraz plików towarzyszących), a następnie opisany "
        "wyłącznie na podstawie treści, którą da się w tym pliku wskazać. Oceny są jawną funkcją siedmiu kryteriów "
        "z wagami — można je przeliczyć i zakwestionować.", S["body"]))

    s.append(Paragraph("Etapy pracy", S["h2"]))
    steps = [
        ("Inwentaryzacja konta GitHub", "GitHub API: lista repozytoriów (publiczne i prywatne), drzewa plików, metadane, licencje"),
        ("Skanowanie struktur skilli", "Przeszukanie `.agents/skills/`, `.claude/skills/`, `skills/`, `AGENTS.md`, `skills-lock.json`"),
        ("Odczyt pełnej treści", "23 pliki SKILL.md + 10 plików towarzyszących (RECIPES, STANDARDS, AUDIT, CATALOG, API, PICKER, PLAN-TEMPLATE)"),
        ("Weryfikacja metryk", "Liczba linii, słów, bloków kodu, wierszy tabel, sekcji — mierzone skryptem, nie szacowane"),
        ("Analiza relacji", "Wzajemne odwołania między skillami (regex po nazwach w treści) — 47 krawędzi"),
        ("Ocena 7 kryteriów", "Skala 1–10 na kryterium + średnia ważona; każdej ocenie towarzyszy uzasadnienie"),
        ("Research uzupełnień", "GitHub Search API: 30+ kandydatów, 16 zweryfikowanych rekomendacji z metadanymi"),
        ("Kontrola jakości PDF", "Renderowanie, polskie znaki, tabele, linki, spis treści, puste strony"),
    ]
    s.append(FlowDiagram(steps, direction="v", node_h=27, gap=7, label_size=7.8, sub_size=6.6))
    s.append(spacer(10))

    s.append(Paragraph("Kryteria oceny i wagi", S["h2"]))
    s.append(Paragraph(
        "Ocena ogólna to średnia ważona siedmiu kryteriów. Wagi odzwierciedlają realną użyteczność w codziennej "
        "pracy z agentem, a nie „kompletność” skilla. Dlatego wąski, ale doskonały skill (<i>animate</i>) wygrywa "
        "z szerokim, ale teoretycznym (<i>write-swift</i>).", S["body"]))
    rows = []
    desc = {
        "przydatnosc": ("Jak często realnie rozwiązuje Twój problem", "25%"),
        "mozliwosci": ("Ile zadań z danej dziedziny naprawdę pokrywa", "20%"),
        "dokumentacja": ("Struktura, tabele, przykłady, wartości liczbowe, kompletność", "15%"),
        "wszechstronnosc": ("W ilu różnych projektach i kontekstach zadziała", "12%"),
        "latwosc": ("Ile trzeba wiedzieć, by dostać dobry wynik", "10%"),
        "automatyzacja": ("Czy da się wpiąć w pipeline bez nadzoru człowieka", "8%"),
        "codzienna": ("Czy sięgniesz po niego w typowym tygodniu pracy", "10%"),
    }
    for k in ["przydatnosc", "mozliwosci", "dokumentacja", "wszechstronnosc", "latwosc", "automatyzacja", "codzienna"]:
        d, w = desc[k]
        rows.append([Paragraph("<b>%s</b>" % CRIT_LABELS[k], S["td"]), Paragraph(d, S["td"]),
                     Paragraph('<font name="Inter-Sb">%s</font>' % w, S["td_c"])])
    s.append(data_table(["Kryterium", "Co dokładnie mierzy", "Waga"], rows, [148, 290, 57]))
    s.append(spacer(10))

    s.append(Paragraph("Skąd wzięły się dane liczbowe", S["h2"]))
    s.append(Paragraph(
        "Wszystkie liczby w rozdziale 4 i 6 (linie, słowa, bloki kodu, wiersze tabel, liczba plików) zostały "
        "zmierzone skryptem w Pythonie na plikach z repozytorium, a nie oszacowane. Metryki relacji "
        "(rozdział 9) pochodzą z analizy wystąpień nazw skilli w treści pozostałych skilli — krawędź istnieje, "
        "gdy nazwa pojawia się jako samodzielne słowo (nie fragment innej nazwy).", S["body"]))
    s.append(spacer(4))
    s.append(Panel([
        (Paragraph('<font name="Inter-Xb" size="7.6" color="#00846A">OGRANICZENIA METODOLOGII</font>', S["small"]), 4),
        (Paragraph(
            "Nie uruchamiano skilli w środowisku docelowym każdego z nich (np. Expo, Swift) — ocena możliwości "
            "opiera się na treści dokumentacji, nie na teście wykonawczym. Nie sprawdzano również zgodności "
            "z każdą wersją narzędzi (np. Motion 14.2+, Reanimated 4), a jedynie to, czy skill takiej zgodności wymaga. "
            "Repozytoria inne niż <b>01</b> sprawdzono pod kątem obecności skilli (drzewo plików), a nie pod kątem "
            "jakości kodu — nie zawierały żadnego skilla.", S["small_j"]), 0),
    ], bg=PAPER_SOFT, bar=AMBER, pad=11))
    s.append(PageBreak())
    return s


# ============================================================ 03 REPOZYTORIA
def repositories():
    s = []
    s.append(TOCTarget("Przeanalizowane repozytoria", 1, "s03"))
    s.append(ChapterMark("Przeanalizowane repozytoria"))
    s.append(SectionTitle("03", "Przeanalizowane repozytoria", "11 repozytoriów, 1 ze skillami"))
    s.append(Paragraph(
        "Konto <b>adrianmikigo-cloud</b> ma 11 repozytoriów publicznych i nie posiada repozytoriów prywatnych "
        "ani organizacji. Sprawdzono drzewo plików każdego z nich pod kątem katalogów skilli, plików "
        "<font name='JetBrainsMono' size='8'>SKILL.md</font>, <font name='JetBrainsMono' size='8'>AGENTS.md</font> "
        "i <font name='JetBrainsMono' size='8'>.github/copilot-instructions.md</font>. Skille znajdują się "
        "wyłącznie w repozytorium <b>01</b>.", S["body"]))
    s.append(spacer(6))
    rows = []
    for r in REPOS:
        badge = ('<font name="Inter-Sb" color="#00846A">%d</font>' % r["skills"]) if r["skills"] else \
                '<font color="#9AA5B5">0</font>'
        rows.append([
            Paragraph("<b>%s</b><br/><font size='6.4' color='#5A6478'>%s</font>" % (r["name"].split("/")[1], r["vis"]), S["td"]),
            Paragraph(r["role"], S["td"]),
            Paragraph(r["size"], S["td_c"]),
            Paragraph(badge, S["td_c"]),
            Paragraph(r["found"], S["td_m"]),
        ])
    s.append(data_table(["Repozytorium", "Przeznaczenie", "Rozmiar", "Skille", "Co znaleziono"],
                        rows, [86, 118, 48, 34, 209], font_size=7.3, leading=10.2))
    s.append(caption("Tabela 5. Wszystkie repozytoria konta sprawdzone pod kątem skilli. Dane z GitHub API "
                     "na 1 grudnia 2026.", "T5"))

    s.append(spacer(10))
    s.append(Paragraph("Trzy lokalizacje, jeden zestaw", S["h2"]))
    s.append(Paragraph(
        "Skille w repozytorium <b>01</b> są zainstalowane w trzech miejscach jednocześnie. To nie duplikacja "
        "przypadkowa, lecz świadoma architektura: <font name='JetBrainsMono' size='8'>.agents/skills/</font> jest "
        "źródłem prawdy dla agentów zgodnych ze specyfikacją Agent Skills, "
        "<font name='JetBrainsMono' size='8'>.claude/skills/</font> to 23 symlinki dla Claude Code, a "
        "<font name='JetBrainsMono' size='8'>skills/</font> przechowuje własny pakiet, który można zainstalować "
        "w innych projektach przez <font name='JetBrainsMono' size='8'>npx skills add adrianmikigo-cloud/01</font>.", S["body"]))
    s.append(spacer(4))
    s.append(code_block(
        "01/\n"
        "├── .agents/skills/          23 katalogi · źródło prawdy\n"
        "│   ├── animate/             SKILL.md + RECIPES.md\n"
        "│   ├── emil-design-eng/     SKILL.md\n"
        "│   └── …                    18 pozostałych z emilkowalski/skills\n"
        "│   └── strony-www/          SKILL.md  (własny)\n"
        "├── .claude/skills/          23 symlinki → ../../.agents/skills/*\n"
        "├── skills/                  własny pakiet (3 skille) + README.md\n"
        "├── skills-lock.json         23 wpisy: source, commit, hash SHA-256\n"
        "└── www01/ … www30/          26 projektów stron (1 561 plików)"))
    s.append(caption("Listing 1. Struktura katalogów skilli w repozytorium 01. Symlinki w `.claude/skills/` "
                     "wskazują na `.agents/skills/`, więc nie tworzą duplikatów treści.", "L1"))

    s.append(spacer(10))
    s.append(Paragraph("Weryfikacja integralności i wersji", S["h2"]))
    s.append(Paragraph(
        "Plik <b>skills-lock.json</b> (format v2) przypisuje każdemu skillowi źródło, commit i hash treści. "
        "Pozwala to odtworzyć dokładnie ten sam zestaw w dowolnym projekcie oraz wykryć lokalne modyfikacje. "
        "Wszystkie 20 skilli z GitHuba pochodzi z jednego commita "
        "<font name='JetBrainsMono' size='8'>64eb3de</font> repozytorium <i>emilkowalski/skills</i>, a 3 własne "
        "z commita <font name='JetBrainsMono' size='8'>8f6845b</font> repozytorium <i>01</i>.", S["body"]))
    s.append(spacer(4))
    rows = [
        ("emilkowalski/skills", "20", "64eb3deb", "MIT", "6,1 MB", "61 839", "Miliony pobrań przez `npx skills`"),
        ("adrianmikigo-cloud/01", "3", "8f6845b0", "MIT", "17,9 MB", "—", "Własny pakiet, publiczny od 29.11.2026"),
    ]
    s.append(data_table(["Źródło", "Skille", "Commit", "Licencja", "Rozmiar", "Gwiazdki", "Uwagi"],
                        rows, [108, 40, 62, 44, 44, 48, 149], font_size=7.4, leading=10.4))
    s.append(caption("Tabela 6. Źródła pakietów i weryfikacja wersji.", "T6"))

    s.append(spacer(8))
    s.append(info_box(
        "Brak duplikatów — potwierdzone hashem",
        "Trzy własne skille istnieją w dwóch katalogach (<font name='JetBrainsMono' size='7'>.agents/skills/</font> i "
        "<font name='JetBrainsMono' size='7'>skills/</font>). Porównanie MD5 wykazało identyczną treść w obu kopiach "
        "dla wszystkich trzech (strony-www: 63f2b42c, web-deploy: 9b11cb44, web-quality: d21ddffa). Nie są to więc "
        "rozjechane wersje, lecz celowa publikacja: katalog <font name='JetBrainsMono' size='7'>skills/</font> jest "
        "pakietem instalacyjnym, a <font name='JetBrainsMono' size='7'>.agents/skills/</font> — zainstalowaną kopią roboczą. "
        "Warto jednak pamiętać, że przy edycji trzeba zaktualizować oba miejsca albo użyć "
        "<font name='JetBrainsMono' size='7'>npx skills update</font>.", accent=TEAL))
    s.append(PageBreak())
    return s


# ============================================================ 04 KATALOG
def catalog():
    s = []
    s.append(TOCTarget("Pełny katalog skilli", 1, "s04"))
    s.append(ChapterMark("Pełny katalog skilli"))
    s.append(SectionTitle("04", "Pełny katalog skilli", "Tabela 1 · 23 pozycje"))
    s.append(Paragraph(
        "Poniższa tabela jest kompletnym inwentarzem. Numeracja jest stała i używana w całym raporcie. "
        "Kolumna „Ocena” to średnia ważona z rozdziału 2; „Objętość” to liczba słów w dokumentacji skilla.", S["body"]))
    s.append(spacer(6))
    rows = []
    for i, sk in enumerate(sorted(SKILLS, key=lambda x: (-x["overall"])), start=1):
        cat_col = CAT_COLORS.get(sk["category"], SLATE).hexval().replace("0x", "#")
        rows.append([
            Paragraph("<font name='SpaceGrotesk-Bd' size='8' color='#5A6478'>%02d</font>" % i, S["td"]),
            Paragraph("<b>%s</b><br/><font size='6.3' color='#5A6478'>%s</font>" % (sk["name"], sk["repo"].split("/")[0]), S["td"]),
            Paragraph("<font name='Inter-Sb' size='6.9' color='%s'>%s</font>" % (cat_col, sk["category"]), S["td"]),
            Paragraph("<font name='Inter-Sb' size='8'>%.1f</font>" % sk["overall"], S["td_c"]),
            Paragraph(sk["short"], S["td"]),
        ])
    s.append(data_table(["#", "Skill / autor", "Kategoria", "Ocena", "Krótki opis"],
                        rows, [24, 92, 74, 32, 273], font_size=7.2, leading=10.0))
    s.append(caption("Tabela 1. Pełny katalog 23 skilli wraz z oceną ogólną. Pełne opisy w rozdziale 6.", "T1"))

    s.append(spacer(8))
    s.append(Paragraph("Katalog w liczbach", S["h2"]))
    s.append(kpi_row([("23", "skille razem"), ("20", "z GitHuba"), ("3", "własne"),
                      ("10 749", "słów dokumentacji"), ("226", "wierszy tabel")], dark=False))
    s.append(spacer(6))
    s.append(Paragraph(
        "Łączna dokumentacja to <b>10 749 słów</b> w <b>30 plikach</b> (23 × SKILL.md + 7 plików towarzyszących). "
        "Najobszerniejszy jest <i>animate-expo</i> (5 170 słów w dwóch plikach), najkrótszy — "
        "<i>web-deploy</i> (461 słów, ale za to z tabelą błędów i komendami). Największa gęstość wiedzy "
        "na stronę przypada na <i>break-ui</i> (135 wierszy tabel przy 3 893 słowach) oraz "
        "<i>ask-sonner</i> (74 wiersze przy 1 953 słowach).", S["body"]))
    s.append(spacer(4))
    s.append(figure("chart_volume_score.png", "Wykres 2. Objętość dokumentacji a ocena ogólna. Duże pliki nie gwarantują wysokiej oceny "
                     "(write-swift: 6 089 słów, ocena 4,8), a zwięzłe skille bywają bardzo skuteczne "
                     "(animate: 3 056 słów, ocena 9,2).", "W2"))
    s.append(PageBreak())
    return s


# ============================================================ 05 KATEGORIE
def categories():
    s = []
    s.append(TOCTarget("Kategorie i specjalizacje", 1, "s05"))
    s.append(ChapterMark("Kategorie i specjalizacje"))
    s.append(SectionTitle("05", "Kategorie i specjalizacje", "6 kategorii, 23 tagi"))
    s.append(Paragraph(
        "Każdy skill ma jedną kategorię główną (decyduje o kolorze i miejscu w rankingach) oraz zestaw tagów "
        "wtórnych. Przypisanie wynika z faktycznego przeznaczenia opisanego w pliku, a nie z nazwy: "
        "<i>mobile-native</i> jest w Frontend (bo dotyczy CSS i metatagów webowych), a "
        "<i>improve-animations</i> w AI Agents (bo jest skillen procesu i delegowania pracy).", S["body"]))
    s.append(spacer(6))
    cnt = collections.Counter(sk["category"] for sk in SKILLS)
    s.append(CategoryWheel(cnt, CAT_ORDER, CAT_COLORS))
    s.append(caption("Wykres 3. Rozkład 23 skilli na 6 kategorii głównych.", "W3"))
    s.append(spacer(8))
    s.append(figure("chart_categories.png", "Wykres 4. Liczba skilli według kategorii głównej.", "W4"))

    s.append(spacer(8))
    s.append(Paragraph("Charakterystyka kategorii", S["h2"]))
    cat_desc = {
        "Frontend": ("8 skilli · śr. 7,5", "Motion, gesty, mobile web, React Native, biblioteki. Najszersza i najbardziej "
                     "techniczna kategoria; dominują tu skille konstrukcyjne (piszące kod)."),
        "UI/UX Design": ("8 skilli · śr. 6,9", "Projektowanie, recenzja, testowanie i odejmowanie. Kategoria o największej "
                         "liczbie skilli „oceniających”, co czyni ją naturalnym etapem QA."),
        "Web Development": ("3 skille · śr. 8,2", "Własny pakiet: budowa, audyt i publikacja strony. Najwyższa średnia "
                            "ocena spośród kategorii — mały, ale doskonale dopasowany zbiór."),
        "AI Agents": ("3 skille · śr. 6,7", "Procesy i pamięć: router, audyt z delegacją, utrwalanie preferencji. "
                      "Kategoria najbardziej niedoceniana — ma najwyższy potencjał automatyzacji."),
        "GitHub & Git": ("0 skilli", "Brak. Publikacja jest obsługiwana przez `web-deploy`, ale nie ma skilla do PR-ów, "
                        "review kodu, konfliktów czy wersjonowania."),
        "Other": ("1 skill · 4,8", "Swift. Jedyny skill niezwiązany z Twoim profilem pracy — wart przeglądu pod kątem "
                  "odinstalowania lub pozostawienia na przyszłość."),
    }
    rows = []
    for cat in CAT_ORDER:
        n_, d_ = cat_desc[cat]
        col = CAT_COLORS[cat].hexval().replace("0x", "#")
        rows.append([Paragraph("<font name='Inter-Sb' color='%s'>%s</font>" % (col, cat), S["td"]),
                     Paragraph(n_, S["td_m"]), Paragraph(d_, S["td"])])
    s.append(data_table(["Kategoria", "Stan", "Zakres i obserwacja"], rows, [88, 84, 323],
                        font_size=7.5, leading=10.8))
    s.append(caption("Tabela 7. Charakterystyka sześciu kategorii głównych.", "T7"))

    s.append(spacer(8))
    s.append(Paragraph("Kategorie oczekiwane, których nie ma", S["h2"]))
    s.append(Paragraph(
        "W zleceniu wymieniono 18 kategorii. W Twoim zestawie pokryte są cztery: Frontend, UI/UX Design, "
        "Web Development i AI Agents (częściowo). <b>Nie istnieje ani jeden skill</b> w kategoriach: "
        "Backend, Graphic Design, Image Generation, Video Production, Audio &amp; Music, Research, Data Analysis, "
        "SEO (poza podstawami w <i>web-quality</i>), Marketing, E-commerce, Automation (jako osobna kategoria), "
        "Documents, Security. To najważniejsza obserwacja całego audytu i punkt wyjścia rozdziału 11.", S["body"]))
    s.append(spacer(4))
    rows = []
    expect = [("Backend", "Serwery, API, logika aplikacji", "brak", "www17 ma backend Next.js, ale bez skilla"),
              ("Graphic Design", "Grafika i projekty wizualne", "częściowo", "emil-design-eng / apple-design — tylko UI"),
              ("Image Generation", "Generowanie i edycja obrazów", "brak", "dostępne natywnie w Arena (generate_image)"),
              ("Video Production", "Tworzenie i montaż filmów", "brak", "rekomendacja: remotion-dev/skills"),
              ("Audio &amp; Music", "Dźwięk, muzyka, voice-over", "brak", "natywne generate_speech w Arena"),
              ("Research", "Przeszukiwanie internetu i analiza", "brak", "rekomendacja: firecrawl"),
              ("Data Analysis", "Dane, statystyki, wykresy", "brak", "rekomendacja: xlsx + lieflat-charts"),
              ("SEO", "Optymalizacja stron", "podstawy", "tylko meta/nagłówki w web-quality"),
              ("Marketing", "Reklama i marketing", "brak", "rekomendacja: marketingskills"),
              ("E-commerce", "Sklepy internetowe", "brak", "rekomendacja: eCommerce-Skills (niska popularność)"),
              ("Documents", "PDF, dokumenty, raporty", "brak", "KRYTYCZNE: rekomendacja pdf/docx/xlsx"),
              ("Security", "Bezpieczeństwo i audyty", "brak", "rekomendacja: security-audit-skill")]
    for cat, scope, have, note in expect:
        colr = "#F2543D" if have == "brak" else ("#F2A33C" if have in ("częściowo", "podstawy") else "#00B894")
        rows.append([Paragraph("<b>%s</b>" % cat, S["td"]), Paragraph(scope, S["td_m"]),
                     Paragraph("<font name='Inter-Sb' color='%s'>%s</font>" % (colr, have.upper()), S["td_c"]),
                     Paragraph(note, S["td"])])
    s.append(data_table(["Kategoria ze zlecenia", "Zakres", "Pokrycie", "Uwaga audytu"], rows,
                        [92, 132, 62, 209], font_size=7.3, leading=10.2))
    s.append(caption("Tabela 8. Pokrycie kategorii oczekiwanych w zleceniu.", "T8"))
    s.append(spacer(8))
    s.append(figure("chart_criteria.png", "Wykres 5. Profil siedmiu kryteriów w podziale na kategorie. Kategoria Web Development "
                     "(własne skille) ma najwyższą przydatność i łatwość — bo została napisana pod Twoje realia.", "W5"))
    s.append(PageBreak())
    return s
