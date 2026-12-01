# -*- coding: utf-8 -*-
"""Treść raportu — część 4: prompty (13), podsumowanie (14), źródła (15), aneksy."""
import os, collections
from reportlab.lib import colors
from reportlab.lib.styles import ParagraphStyle
from reportlab.lib.enums import TA_CENTER
from reportlab.platypus import (Paragraph, Spacer, Table, TableStyle, Image, KeepTogether,
                                PageBreak, Flowable)
from reportlab.pdfbase import pdfmetrics

from theme import *   # noqa
from layout import (SectionTitle, TOCTarget, ChapterMark, kpi_row, Panel, info_box, data_table,
                    bullets, numbered, code_block, caption, spacer, Rule, CONTENT_W)
from diagrams import FlowDiagram
from skills_b import SKILLS
try:
    from report_p1 import CARD_PAGE
except Exception:
    CARD_PAGE = {}
from data_extra import REPOS, RECS
from report_p1 import figure

by = {s["name"]: s for s in SKILLS}
ordered = sorted(SKILLS, key=lambda s: -s["overall"])

# ============================================================ 13 PROMPTY
PROMPTS = [
 ("Strona od zera (własny pakiet)", "strony-www → web-quality → web-deploy",
  "„Zbuduj stronę wizytówki dla gabinetu fizjoterapii w Starogardzie Gdańskim. Czysty HTML5/CSS3/Vanilla JS, "
  "jasny motyw z akcentem zieleni, sekcje: hero 100svh, o gabinecie, zabiegi, cennik, opinie, kontakt z formularzem. "
  "Użyj skilla strony-www, a na końcu web-quality i web-deploy (GitHub Pages z korzenia main, ścieżka /www31/).”",
  "Gotowy katalog z 3 plikami, raport audytu i działający adres."),
 ("Redesign istniejącej strony", "emil-design-eng → animate → review-animations",
  "„Użyj skilla emil-design-eng, aby zrecenzować www30/index.html (BETBOARD) pod kątem jakości interfejsu. "
  "Zwróć tabelę Before/After z konkretnymi wartościami CSS, a następnie wdróż poprawki w sekcji hero i kartach ofert. "
  "Na końcu uruchom review-animations na wprowadzonych zmianach.”",
  "Uporządkowany interfejs + raport zgodności z zasadami."),
 ("Audyt mobilny", "mobile-native → web-quality",
  "„Przejdź przez www22/index.html skillem mobile-native: sprawdź wszystkie 11 typowych problemów (sticky hover, "
  "tap highlight, 100vh, zoom inputów, safe-area, pull-to-refresh, long-press). Napraw to, co da się zweryfikować "
  "z kodu, i wypisz listę rzeczy wymagających testu na telefonie.”",
  "Lista poprawek + świadoma lista rzeczy do sprawdzenia na sprzęcie."),
 ("Nowa sekcja z animacją", "find-animation-opportunities → choreograph → animate",
  "„W www15 dodaję sekcję z polecanymi promocjami (6 kart). Najpierw sprawdź skillem find-animation-opportunities, "
  "czy w ogóle warto ją animować, potem zaprojektuj wejście skillem choreograph, a pojedyncze animacje skillem animate. "
  "Podaj timeline i wartości.”",
  "Uzasadniona decyzja + kod animacji zgodny z regułami."),
 ("Diagnoza „wolnej” animacji", "animation-performance → remove-animations",
  "„Strona www16 wydaje się wolna na telefonie. Użyj skilla animation-performance, aby wskazać animacje wychodzące "
  "z budżetu klatki, i skilla remove-animations, aby usunąć ruch, który nie zarabia na siebie. Podaj plan z priorytetami.”",
  "Diagnoza + konkretne usunięcia i uproszczenia."),
 ("Test skrajnych danych", "break-ui → prototype",
  "„Użyj skilla break-ui na karcie promocji w www15: zbuduj realistyczny worst case (nazwa 60 znaków, 0 zł, "
  "-100%, brak zdjęcia, emoji, tekst RTL) za przełącznikiem i wypisz, co się zepsuje. Dla złamanych elementów "
  "zaproponuj poprawkę.”",
  "Odporny komponent + raport 3-częściowy."),
 ("Wybór wariantu designu", "prototype → pick-ui-library",
  "„Nie mogę wybrać układu sekcji cennika w www07. Użyj skilla prototype: zbuduj 3 istotnie różne kierunki "
  "(redakcyjny, kinowy, minimalny) za wizualnym pickerem. Po moim wyborze wdróż wybrany wariant w projekcie.”",
  "Picker z wariantami + wdrożony zwycięzca."),
 ("Plan naprawczy dla całego repo", "improve-animations → animate",
  "„Użyj skilla improve-animations w trybie audit na katalogach www02, www13, www16, www22. Zwróć priorytetyzowaną "
  "tabelę znalezisk i 3 plany w formacie PLAN-TEMPLATE, które mogę przekazać innemu agentowi do wykonania.”",
  "Backlog + samowystarczalne plany implementacji."),
 ("Utrwalenie preferencji", "learn-taste",
  "„Użyj skilla learn-taste: w tej sesji trzy razy poprawiałem promień zaokrągleń i kolor akcentu. Zamień te poprawki "
  "w reguły z uzasadnieniem, zaproponuj miejsce zapisu (DESIGN.md w repo 01) i wskaż, które reguły da się zamienić "
  "w sprawdzenie lintera.”",
  "Trwałe reguły projektu zamiast powtarzalnych poprawek."),
 ("Dokumentacja i raport PDF (po instalacji `pdf`)", "pdf → diagram-design",
  "„Na podstawie README www17 i struktury backendu przygotuj 6-stronicowy raport techniczny PDF: architektura, "
  "schemat bazy (21 tabel), przepływ importu XML, ryzyka. Użyj skilla pdf do złożenia dokumentu i diagram-design "
  "do schematów.”",
  "Raport PDF z diagramami, gotowy do wysyłki."),
 ("Research rynku (po instalacji `firecrawl`)", "firecrawl → pdf",
  "„Użyj skilla firecrawl, aby zebrać oferty 5 porównywarek cen w Polsce: struktura strony, liczba kategorii, "
  "model monetyzacji. Zbierz dane z 12 stron, zrób tabelę porównawczą i złóż PDF.”",
  "Uzasadniona analiza konkurencji z linkami źródłowymi."),
 ("Bezpieczeństwo przed publikacją (po instalacji)", "security-audit-skill → web-deploy",
  "„Uruchom security-audit-skill na www17 (formularz kontaktowy + API ofert). Wypisz ustalenia z wagą, zaproponuj "
  "poprawki dla blokerów i wstrzymaj deploy do momentu ich zamknięcia.”",
  "Bramka bezpieczeństwa z maszynowym raportem."),
 ("Wideo promocyjne (po instalacji `remotion-dev/skills`)", "remotion-create → remotion-captions → remotion-render",
  "„Przygotuj 20-sekundowy klip promocyjny www28 (kanał PRECIZION2026) w Remotion: 3 sceny, napisy, logo, "
  "muzyka. Wyrenderuj MP4 1080×1920 i wersję 1920×1080 z napisami.”",
  "Dwa pliki MP4 gotowe do publikacji."),
 ("Onboarding nowego projektu", "ask-emil → pick-ui-library → strony-www",
  "„Zaczynam nowy projekt portalu wydarzeń. Użyj ask-emil, aby wskazać właściwą kolejność skilli, potem "
  "pick-ui-library do wyboru zależności (kalendarz, mapa, wirtualizacja), a na końcu strony-www do szkieletu.”",
  "Uzgodniony stack i szkielet w jednej sesji."),
 ("Audyt SEO istniejącej strony (po instalacji)", "claude-seo → web-quality → strony-www",
  "„Użyj claude-seo do audytu technicznego www18: meta, schema, nagłówki, E-E-A-T, GEO. Wdróż poprawki w kodzie "
  "skillem strony-www i zweryfikuj skillem web-quality.”",
  "Poprawiony SEO z raportem przed/po."),
 ("Kurs jako strona", "superpowers/writing-plans → strony-www → vercel",
  "„Zaplanuj strukturę 8-lekcyjnego kursu jogi dla początkujących i zbuduj go jako statyczną stronę z nawigacją "
  "między lekcjami i oznaczeniem postępu (localStorage). Opublikuj na Vercel.”",
  "Gotowy kurs online bez backendu."),
 ("Analiza architektury projektu", "archify → pdf",
  "„Użyj archify, aby zdiagnozować architekturę www17 (Next.js + PostgreSQL): cykle zależności, moduły silnie "
  "powiązane, naruszenia warstw. Wygeneruj diagram i dołącz go do raportu PDF.”",
  "Diagnoza architektury z odnośnikami do kodu."),
 ("Porównywarka cen — automat", "firecrawl → eCommerce-Skills → pdf",
  "„Codziennie zbieraj ceny 200 produktów z 3 sklepów, dopasuj po EAN, zapisz historię i wygeneruj tygodniowy "
  "raport PDF z największymi zmianami cen.”",
  "Powtarzalny raport cenowy (wymaga harmonogramu)."),
 ("Konwersja dokumentacji do bazy wiedzy", "MinerU → graphify",
  "„Skonwertuj 60 PDF-ów z dokumentacją techniczną do markdownu (MinerU) i zbuduj graf wiedzy (graphify), "
  "żebym mógł pytać o zależności między modułami.”",
  "Przeszukiwalna baza wiedzy bez wektorowej infrastruktury."),
 ("Sprint porządkowy", "review-animations → remove-animations → web-quality → learn-taste",
  "„Zrób sprint porządkowy w www02 i www13: oceń ruch, usuń zbędne animacje, przejdź audyt jakości, a na końcu "
  "zapisz wyciągnięte reguły w DESIGN.md.”",
  "Czysty projekt + reguły na przyszłość."),
 ("Publikacja portfolio klienta", "prototype → emil-design-eng → mobile-native → web-deploy",
  "„Zbuduj portfolio fotografa (www31): 3 warianty hero przez prototype, dopracowanie detali skillem emil-design-eng, "
  "warstwa mobilna mobile-native i publikacja na Vercel z domeną własną.”",
  "Portfolio premium z publikacją i domeną."),
 ("Weryfikacja przed oddaniem", "web-quality → break-ui → web-deploy",
  "„Przed przekazaniem www21 klientowi: pełny audyt web-quality (a11y, SEO, wydajność, RWD), test skrajnych danych "
  "break-ui na kartach wydarzeń, a po naprawie — deploy i weryfikacja 200 na 10 podstronach.”",
  "Raport jakości + potwierdzenie publikacji."),
]


def prompts():
    s = []
    s.append(TOCTarget("Przykładowe prompty dla Arena AI", 1, "s13"))
    s.append(ChapterMark("Przykładowe prompty dla Arena AI"))
    s.append(SectionTitle("13", "Przykładowe prompty dla Arena AI", "22 gotowe do skopiowania"))
    s.append(Paragraph(
        "Prompty są napisane tak, aby działały bez zmian: wskazują skille po nazwie, podają konkretne pliki "
        "z repozytorium i definiują oczekiwany produkt. Można je kopiować w całości. Jeśli skille nie są jeszcze "
        "zainstalowane, prompt wskaże to i zaproponuje odpowiednik z obecnego zestawu.", S["body"]))
    s.append(spacer(4))
    for i, (title, flow, text, result) in enumerate(PROMPTS, start=1):
        head = Paragraph('<font name="Inter-Xb" size="6.6" color="#00B894">PROMPT %02d</font>'
                         '<font name="Inter" size="6.6" color="#9FB0C9">   ·   %s</font><br/>'
                         '<font name="SpaceGrotesk-Sb" size="10" color="#FFFFFF">%s</font>'
                         % (i, flow, title), S["small"])
        h = Table([[head]], colWidths=[CONTENT_W])
        h.setStyle(TableStyle([("BACKGROUND", (0, 0), (-1, -1), INK),
                               ("LEFTPADDING", (0, 0), (-1, -1), 10), ("RIGHTPADDING", (0, 0), (-1, -1), 10),
                               ("TOPPADDING", (0, 0), (-1, -1), 6), ("BOTTOMPADDING", (0, 0), (-1, -1), 6)]))
        body = Table([[Paragraph(text, ParagraphStyle("pp", fontName="Inter", fontSize=8, leading=12.2,
                                                      textColor=colors.HexColor("#1B2A45")))]],
                     colWidths=[CONTENT_W])
        body.setStyle(TableStyle([("BACKGROUND", (0, 0), (-1, -1), PAPER_SOFT),
                                  ("LEFTPADDING", (0, 0), (-1, -1), 10), ("RIGHTPADDING", (0, 0), (-1, -1), 10),
                                  ("TOPPADDING", (0, 0), (-1, -1), 7), ("BOTTOMPADDING", (0, 0), (-1, -1), 7)]))
        res = Paragraph('<font name="Inter-Xb" size="6" color="#5A6478">OCZEKIWANY PRODUKT   </font>'
                        '<font name="Inter" size="6.8" color="#5A6478">%s</font>' % result, S["small"])
        s.append(KeepTogether([h, body, res, Spacer(1, 8)]))
    s.append(PageBreak())
    return s


# ============================================================ 14 PODSUMOWANIE
def summary_end():
    s = []
    s.append(TOCTarget("Podsumowanie", 1, "s14"))
    s.append(ChapterMark("Podsumowanie"))
    s.append(SectionTitle("14", "Podsumowanie", "Bilans i ocena końcowa"))
    s.append(Paragraph(
        "Audyt objął 11 repozytoriów, 30 plików dokumentacji i 23 skille. Poniżej bilans w liczbach, ocena "
        "końcowa zestawu oraz lista działań, które warto podjąć — w kolejności wpływu.", S["body"]))
    s.append(spacer(4))
    s.append(kpi_row([("23", "skille"), ("10 749", "słów dokumentacji"), ("7,1", "średnia ocena"),
                      ("9,2", "najlepszy"), ("4,8", "najsłabszy")], dark=True))
    s.append(spacer(10))
    s.append(figure("chart_distribution.png", "Wykres 7. Rozkład ocen ogólnych. Zestaw jest dwubiegunowy: 11 skilli "
                    "w przedziale 7,5–9,2 i 5 skilli poniżej 5,6. Mediana 7,3 jest wyższa od średniej 7,1.", "W7"))
    s.append(spacer(8))

    s.append(Paragraph("Ocena końcowa zestawu", S["h2"]))
    rows = [
        ("Głębia w obszarze interfejsów", "9,0 / 10",
         "20 skilli pokrywa motion, gesty, mobile, design, recenzję, testowanie i wydajność. Trudno o lepszy zestaw w tej dziedzinie."),
        ("Dopasowanie do Twoich projektów", "8,5 / 10",
         "Wszystkie 26 projektów to strony statyczne; 20 z 23 skilli działa dokładnie w tym kontekście."),
        ("Pokrycie szerokości potrzeb", "4,5 / 10",
         "Brak dokumentów, researchu, wideo, bezpieczeństwa i backendu — pięć kategorii z zerowym pokryciem."),
        ("Jakość dokumentacji", "8,0 / 10",
         "30 plików, tabele wartości, receptury, wymuszone formaty wyjścia. Luki: brak wersji EN we własnym pakiecie, brak katalogu references/."),
        ("Gotowość do automatyzacji", "6,5 / 10",
         "Silne bramki (web-quality, review-animations, web-deploy) i słabsze ogniwa doradcze wymagające osądu."),
        ("Utrzymanie i higiena", "7,0 / 10",
         "Lockfile z hashami, symlinki zamiast duplikatów, ale trzy skille bez zastosowania i dwa miejsca instalacji własnego pakietu."),
    ]
    s.append(data_table(["Wymiar", "Ocena", "Uzasadnienie"], rows, [148, 62, 285], font_size=7.6, leading=10.8))
    s.append(caption("Tabela 14. Ocena końcowa zestawu w sześciu wymiarach.", "T14"))
    s.append(spacer(8))

    s.append(Paragraph("Pięć zdań, które streszczają raport", S["h2"]))
    for i, t in enumerate([
        "Masz najlepszy możliwy zestaw do budowy i oceny interfejsów — 20 skilli Emila Kowalskiego plus trzy własne, "
        "napisane pod Twoje 26 projektów.",
        "Twoje własne skille (strony-www 8,5 · web-quality 8,1 · web-deploy 7,9) są warte więcej niż większość "
        "skilli z GitHuba, bo znają Twoje realia — rozwijaj je w pierwszej kolejności.",
        "Cztery kategorie są puste: dokumenty (PDF/DOCX/XLSX), research (scraping), wideo i bezpieczeństwo. "
        "To nie kosmetyka — bez nich całe klasy zadań wykonujesz ręcznie.",
        "Trzy instalacje (anthropics/skills, firecrawl/firecrawl, obra/superpowers) zmieniają charakter zestawu "
        "bardziej niż jakiekolwiek dziesięć kolejnych skilli projektowych.",
        "Zestaw ma najwyższą wartość, gdy działa jako pipeline: research → budowa → audyt → publikacja → "
        "utrwalenie reguł. Pojedyncze skille są dobre; połączone w przepływ stają się procesem.",
    ], start=1):
        s.append(Paragraph("%d. %s" % (i, t), S["body"]))

    s.append(spacer(6))
    s.append(Paragraph("Trzy scenariusze na najbliższy kwartał", S["h2"]))
    rows = [
        ("MINIMALNY", "Zainstaluj `pdf`, `docx`, `xlsx`, `firecrawl`. Używaj istniejących skilli jak dotąd.",
         "Raporty i research przestają być ręczne. Nakład: 10 minut.", "Koszt: 0 zł"),
        ("ZALECANY", "Fala 1 + fala 2 (`superpowers`, `agent-skills`, `security-audit`). Wprowadź bramkę "
         "`web-quality` przed każdym deployem i `review-animations` przed każdym mergem.",
         "Zestaw staje się procesem wytwarzania, nie zbiorem narzędzi. Nakład: 30 minut + dyscyplina.", "Koszt: 0 zł"),
        ("PEŁNY", "Wszystkie cztery fale + rozbudowa własnego pakietu (wersja EN, `references/`, bloki sekcji) "
         "i publikacja jako osobne repo `kowalski-skills`.",
         "Zestaw kompletny, z własnym pakietem wielokrotnego użytku. Nakład: 6–10 h.", "Koszt: 0 zł (poza czasem)"),
    ]
    s.append(data_table(["Scenariusz", "Zakres", "Efekt", "Koszt"], rows, [72, 214, 165, 44],
                        font_size=7.3, leading=10.4))
    s.append(caption("Tabela 15. Trzy scenariusze rozwoju zestawu na najbliższy kwartał.", "T15"))

    s.append(spacer(8))
    s.append(Panel([
        (Paragraph('<font name="SpaceGrotesk-Bd" size="11" color="#0A1020">Werdykt</font>', S["small"]), 5),
        (Paragraph("Zestaw oceniam na <b>7,1/10</b> — wysoko jak na 23 skille, ale z wyraźnym zastrzeżeniem: "
                   "to zestaw jednej specjalności. W swojej specjalności jest znakomity i prawdopodobnie "
                   "wystarczający na lata. Poza nią — pusty. Trzy komendy i pół godziny pracy wystarczą, "
                   "by tę lukę zamknąć.", S["quote"]), 0),
    ], bg=colors.HexColor("#F2FBF8"), bar=TEAL, pad=13))
    s.append(PageBreak())
    return s


# ============================================================ 15 ŹRÓDŁA
def sources():
    s = []
    s.append(TOCTarget("Źródła i linki", 1, "s15"))
    s.append(ChapterMark("Źródła i linki"))
    s.append(SectionTitle("15", "Źródła i linki", "Wszystko, na czym oparto raport"))
    s.append(Paragraph(
        "Raport opiera się na trzech typach źródeł: plikach z Twojego repozytorium (podstawa wszystkich opisów), "
        "GitHub API (metadane, drzewa plików, licencje, popularność) oraz treści README repozytoriów "
        "rekomendowanych. Żadna informacja o możliwościach skilla nie pochodzi z zewnętrznego opisu — wyłącznie "
        "z pliku <font name='JetBrainsMono' size='8'>SKILL.md</font>.", S["body"]))
    s.append(spacer(6))

    s.append(Paragraph("Repozytorium audytowane", S["h3"]))
    rows = [
        ("adrianmikigo-cloud/01", "https://github.com/adrianmikigo-cloud/01", "23 skille, 26 projektów www"),
        ("— katalog skilli", "…/tree/main/.agents/skills", "źródło prawdy 20 skilli z GitHuba + 3 własnych"),
        ("— pakiet własny", "…/tree/main/skills", "strony-www, web-deploy, web-quality (MIT)"),
        ("— lockfile", "…/blob/main/skills-lock.json", "wersje, commity, hashe SHA-256"),
        ("— projekty", "…/tree/main/www01 … www30", "kontekst zastosowań i przykłady"),
    ]
    s.append(data_table(["Element", "Link", "Zawartość"], rows, [110, 230, 155], font_size=7.3, leading=10.2))
    s.append(spacer(8))

    s.append(Paragraph("Źródła skilli i narzędzi", S["h3"]))
    rows = [
        ("emilkowalski/skills", "https://github.com/emilkowalski/skills", "MIT", "61 839", "20 skilli, commit 64eb3de"),
        ("vercel-labs/skills", "https://github.com/vercel-labs/skills", "MIT", "41 604", "CLI `npx skills` — instalacja i lockfile"),
        ("agentskills.io", "https://agentskills.io/specification", "—", "—", "specyfikacja formatu SKILL.md"),
        ("skills.sh", "https://skills.sh", "—", "—", "rejestr skilli i statystyki instalacji"),
    ]
    s.append(data_table(["Projekt", "Link", "Licencja", "★", "Znaczenie dla audytu"], rows,
                        [112, 190, 40, 40, 113], font_size=7.2, leading=10.0))
    s.append(spacer(8))

    s.append(Paragraph("Rekomendowane skille (16 kandydatów)", S["h3"]))
    rows = []
    for r in RECS:
        rows.append([Paragraph("<b>%s</b>" % r["name"], S["td"]),
                     Paragraph('<link href="%s" color="#3D6BFF">%s</link>' % (r["src"], r["src"].replace("https://github.com/", "")), S["link"]),
                     Paragraph(r["license"], S["td_m"]),
                     Paragraph(format(r["stars"], ",").replace(",", " ") if r.get("stars") else "—", S["td_c"]),
                     Paragraph(r["prio"], S["td_m"])])
    s.append(data_table(["Skill / pakiet", "Repozytorium", "Licencja", "★", "Priorytet"], rows,
                        [140, 202, 74, 40, 39], font_size=7.1, leading=9.8))
    s.append(caption("Tabela 16. Wszystkie rekomendowane repozytoria z linkami, licencjami i popularnością "
                     "(stan na 1 grudnia 2026).", "T16"))
    s.append(spacer(8))

    s.append(Paragraph("Metody weryfikacji", S["h3"]))
    s.append(Paragraph(
        "Dane liczbowe pochodzą z pomiarów na plikach (linie, słowa, bloki kodu, wiersze tabel). Metadane "
        "repozytoriów pobrano przez GitHub API (<font name='JetBrainsMono' size='8'>/repos</font>, "
        "<font name='JetBrainsMono' size='8'>/git/trees</font>, <font name='JetBrainsMono' size='8'>/contents</font>). "
        "Mapę współpracy zbudowano przez dopasowanie nazw skilli w treści pozostałych plików. Oceny siedmiu "
        "kryteriów są autorskie i mają jawnie podane wagi, więc można je przeliczyć. Kontrola jakości PDF "
        "objęła renderowanie wszystkich stron, sprawdzenie polskich znaków w osadzonych fontach, ciągłości numeracji "
        "tabel i wykresów, obecności linków oraz braku pustych stron.", S["body"]))

    s.append(spacer(6))
    s.append(info_box(
        "Oświadczenie o bezstronności",
        "Żadne z rekomendowanych repozytoriów nie jest powiązane z autorem raportu. Popularność (gwiazdki) "
        "podano wyłącznie jako kontekst — nie wpływała na ocenę przydatności. Skille odrzucone (np. z powodu "
        "licencji niekomercyjnej) zostały wymienione wraz z powodem, aby decyzja pozostała po Twojej stronie. "
        "Nic nie zostało zainstalowane ani zmienione w repozytorium.", accent=VIOLET))
    s.append(PageBreak())
    return s


# ============================================================ ANEKS
def appendix():
    s = []
    s.append(TOCTarget("Aneks: metodologia pomiarów", 1, "s16"))
    s.append(ChapterMark("Aneks"))
    s.append(SectionTitle("A1", "Aneks", "Tabele pomocnicze"))
    s.append(Paragraph(
        "Aneks zawiera dane surowe, na których oparto rozdziały 4, 6 i 7, oraz skorowidz skilli. Dzięki temu "
        "każdą ocenę można zweryfikować bez zaglądania do plików źródłowych.", S["body"]))
    s.append(spacer(6))
    s.append(Paragraph("Tabela A1. Metryki dokumentacji wszystkich skilli", S["h3"]))
    rows = []
    for sk in ordered:
        m = sk["metrics"]
        rows.append([Paragraph(sk["name"], S["td"]),
                     Paragraph(str(m["files"]), S["td_c"]),
                     Paragraph(str(m["lines"]), S["td_c"]),
                     Paragraph(str(m["words"]), S["td_c"]),
                     Paragraph(str(m["code"]), S["td_c"]),
                     Paragraph(str(m["tables"]), S["td_c"]),
                     Paragraph(", ".join(m["extras"]) or "—", S["td_m"]),
                     Paragraph("%.1f" % sk["overall"], S["td_c"])])
    s.append(data_table(["Skill", "Pliki", "Linie", "Słowa", "Bloki kodu", "Wiersze tabel", "Pliki dodatkowe", "Ocena"],
                        rows, [118, 32, 40, 44, 46, 52, 120, 43], font_size=7.0, leading=9.6, pad=2.6))
    s.append(caption("Tabela A1. Metryki zmierzone skryptem na plikach SKILL.md i plikach towarzyszących.", "TA1"))

    s.append(spacer(8))
    s.append(Paragraph("Tabela A2. Macierz ocen cząstkowych", S["h3"]))
    keys = ["przydatnosc", "mozliwosci", "dokumentacja", "wszechstronnosc", "latwosc", "automatyzacja", "codzienna"]
    rows = []
    for sk in ordered:
        rows.append([Paragraph(sk["name"], S["td"])] +
                    [Paragraph(str(sk["scores"][k]), S["td_c"]) for k in keys] +
                    [Paragraph("<b>%.2f</b>" % sk["overall"], S["td_c"])])
    t = data_table(["Skill", "Przyd.", "Możliw.", "Dokum.", "Wszech.", "Łatw.", "Automat.", "Codzienna", "Ważona"],
                   rows, [122, 44, 48, 46, 46, 42, 52, 54, 41], font_size=7.0, leading=9.6, pad=2.6)
    s.append(t)
    s.append(caption("Tabela A2. Wszystkie oceny cząstkowe (1–10) oraz wynik ważony z wagami z rozdziału 2.", "TA2"))

    s.append(spacer(8))
    s.append(Paragraph("Skorowidz skilli (alfabetyczny)", S["h3"]))
    s.append(Paragraph(
        "Indeks wszystkich 23 skilli z numerem karty w rozdziale 6 — najszybsza droga od nazwy do pełnego opisu.",
        S["body"]))
    s.append(spacer(6))
    rows = []
    for sk in sorted(SKILLS, key=lambda x: x["name"]):
        rows.append([Paragraph("<b>%s</b>" % sk["name"], S["td"]),
                     Paragraph(sk["sub"], S["td"]),
                     Paragraph(sk["category"], S["td_m"]),
                     Paragraph("<b>%.1f</b>" % sk["overall"], S["td_c"]),
                     Paragraph("s. %d" % CARD_PAGE.get(sk["name"], 0), S["td_c"])])
    s.append(data_table(["Skill", "Specjalizacja", "Kategoria", "Ocena", "Karta"],
                        rows, [118, 150, 118, 40, 40], font_size=7.2, leading=9.8, pad=2.6))
    s.append(caption("Tabela A3. Skorowidz: nazwa, specjalizacja, kategoria, ocena.", "TA3"))

    s.append(spacer(10))
    s.append(Paragraph("Kolofon", S["h3"]))
    s.append(Paragraph(
        "Dokument przygotowany w Arena.ai Agent Mode. Skład: ReportLab (PDF), typografia: Space Grotesk "
        "(nagłówki, SIL Open Font License), Inter (tekst, SIL OFL), JetBrains Mono (kod, SIL OFL). Wykresy: "
        "matplotlib. Paleta: czerń atramentowa #0A1020, turkus #00B894, błękit #3D6BFF, fiolet #7C5CFF, "
        "bursztyn #F2A33C, koral #F2543D. Format A4 (210 × 297 mm), marginesy 50/58 pt, siatka 12-kolumnowa "
        "o szerokości 495 pt. Wersja 1.0, 1 grudnia 2026.", S["small"]))
    return s
