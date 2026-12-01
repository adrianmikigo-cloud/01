# -*- coding: utf-8 -*-
"""Treść raportu — część 3: współpraca (9), zestawy (10), braki (11), rekomendacje (12)."""
import os, json, collections
from reportlab.lib import colors
from reportlab.lib.styles import ParagraphStyle
from reportlab.lib.enums import TA_LEFT, TA_CENTER
from reportlab.platypus import (Paragraph, Spacer, Table, TableStyle, Image, KeepTogether,
                                PageBreak, Flowable)
from reportlab.pdfbase import pdfmetrics

from theme import *   # noqa
from layout import (SectionTitle, TOCTarget, ChapterMark, kpi_row, Panel, info_box, data_table,
                    bullets, numbered, code_block, caption, spacer, Rule, CONTENT_W)
from diagrams import FlowDiagram, ComboDiagram, MatrixDiagram
from skills_b import SKILLS
from data_extra import COMBOS, GAPS, RECS
from report_p1 import figure

by = {s["name"]: s for s in SKILLS}
ordered = sorted(SKILLS, key=lambda s: -s["overall"])

EDGES = json.load(open("/tmp/edges.json", encoding="utf-8")) if os.path.exists("/tmp/edges.json") else []


# ============================================================ 09 WSPÓŁPRACA
def collaboration():
    s = []
    s.append(TOCTarget("Analiza współpracy między skillami", 1, "s09"))
    s.append(ChapterMark("Analiza współpracy między skillami"))
    s.append(SectionTitle("09", "Analiza współpracy między skillami", "47 krawędzi · 4 archetypy"))
    s.append(Paragraph(
        "Skille rzadko działają w izolacji. Każdy plik <font name='JetBrainsMono' size='8'>SKILL.md</font> zawiera "
        "odsyłacze do innych skilli — jawne („for X use Y”) i ukryte (wspólne pojęcia, te same biblioteki). "
        "Poniższa analiza powstała przez wyszukanie w treści każdego skilla nazw pozostałych 22 skilli jako "
        "samodzielnych słów. Dało to <b>47 skierowanych krawędzi</b> — mapa pokazuje, które skille są "
        "fundamentem, a które dodatkiem.", S["body"]))
    s.append(spacer(4))
    s.append(Paragraph("Skille o najwyższym stopniu wejściowym (najczęściej wskazywane)", S["h2"]))
    inc = collections.Counter()
    for e in EDGES:
        inc[e["to"]] += e["mentions"]
    rows = []
    for name, cnt in inc.most_common(8):
        sk = by.get(name)
        if not sk:
            continue
        rows.append([Paragraph("<b>%s</b>" % name, S["td"]),
                     Paragraph(str(cnt), S["td_c"]),
                     Paragraph("%.1f" % sk["overall"], S["td_c"]),
                     Paragraph(sk["role"], S["td_m"]),
                     Paragraph("Fundament pakietu" if cnt >= 10 else ("Referencja" if cnt >= 4 else "Dodatek"), S["td_m"])])
    s.append(data_table(["Skill", "Wskazania", "Ocena", "Rola", "Wniosek"], rows, [112, 50, 40, 160, 133],
                        font_size=7.5, leading=10.6))
    s.append(caption("Tabela 9. Skille najczęściej przywoływane przez pozostałe — to one tworzą wspólny język zestawu.", "T9"))
    s.append(spacer(6))
    s.append(Paragraph(
        "<b>animate</b> jest wskazywany 48 razy przez 12 różnych skilli — to centrum grafu. Nie oznacza to, że jest "
        "najlepszy, ale że <i>definiuje słownik</i>: krzywe, czasy, właściwości, przerwanie. Kiedy zabraknie tego "
        "skilla, pozostałe tracą punkt odniesienia. Podobnie <b>review-animations</b> pełni rolę bramki (10 wskazań), "
        "a <b>gestures</b> — wspólnego mianownika dla mobilności i animacji.", S["body"]))

    s.append(spacer(6))
    s.append(Paragraph("Cztery archetypy współpracy", S["h2"]))
    s.append(Paragraph(
        "Współpraca przyjmuje cztery powtarzalne wzorce. Rozpoznanie, do którego wzorca należy zadanie, jest "
        "ważniejsze niż dobór pojedynczego skilla — od tego zależy kolejność i to, kto podejmuje decyzję.", S["body"]))
    s.append(spacer(4))
    rows = [
        [Paragraph("<b>Pipeline</b><br/><font size='6.4' color='#5A6478'>sekwencja</font>", S["td"]),
         Paragraph("Wyjście jednego skilla jest wejściem następnego. Każdy krok ma inny produkt (dane → decyzja → kod).", S["td"]),
         Paragraph("improve-animations → animate → review-animations", S["td_m"]),
         Paragraph("Pełna automatyzacja; człowiek zatwierdza wynik końcowy.", S["td_m"])],
        [Paragraph("<b>Gate</b><br/><font size='6.4' color='#5A6478'>bramka</font>", S["td"]),
         Paragraph("Skill nie tworzy, tylko dopuszcza lub odrzuca. Wynik jest binarny — dobry kandydat na CI.", S["td"]),
         Paragraph("web-quality → web-deploy, review-animations → merge", S["td_m"]),
         Paragraph("Blokada wdrożenia; wymaga zdefiniowanego kryterium przejścia.", S["td_m"])],
        [Paragraph("<b>Advisor</b><br/><font size='6.4' color='#5A6478'>doradca</font>", S["td"]),
         Paragraph("Skill dostarcza wiedzę lub plan, ale nie dotyka kodu. Wynik czyta człowiek albo inny agent.", S["td"]),
         Paragraph("apple-design, improve-animations, learn-taste", S["td_m"]),
         Paragraph("Wymaga decyzji; nie da się w pełni zautomatyzować.", S["td_m"])],
        [Paragraph("<b>Router</b><br/><font size='6.4' color='#5A6478'>router</font>", S["td"]),
         Paragraph("Skill wskazuje, którego innego skilla użyć. Sam nie wykonuje pracy merytorycznej.", S["td"]),
         Paragraph("ask-emil → dowolny skill pakietu", S["td_m"]),
         Paragraph("Wejście do systemu; wartość tylko przy dużej liczbie skilli.", S["td_m"])],
    ]
    s.append(data_table(["Archetyp", "Jak działa", "Przykład w Twoim zestawie", "Automatyzacja"], rows,
                        [78, 172, 128, 117], font_size=7.3, leading=10.6))
    s.append(caption("Tabela 10. Cztery archetypy współpracy między skillami.", "T10"))

    s.append(spacer(8))
    s.append(Paragraph("Jak czytać mapę", S["h2"]))
    s.append(Paragraph(
        "Poniższa mapa pokazuje przepływy, które występują w dokumentacji najczęściej. Strzałka oznacza "
        "„wskazuje na / wymaga”. Grubość odzwierciedla liczbę wskazań. Skille po lewej to narzędzia budowy, "
        "w środku — ocena, po prawej — publikacja i utrwalanie wiedzy.", S["body"]))
    s.append(spacer(2))
    s.append(EdgeMap(EDGES))
    s.append(caption("Diagram 1. Mapa współpracy 23 skilli zbudowana na 47 jaw­nych odwołaniach w treści plików SKILL.md.", "D1"))

    s.append(spacer(8))
    s.append(Paragraph("Zasady łączenia skilli, których warto przestrzegać", S["h2"]))
    rules = [
        ("Jedna decyzja, jeden skill", "Nie uruchamiaj `animate` i `choreograph` równolegle na tym samym elemencie — pierwszy ustala pojedynczy ruch, drugi relacje. Równoległość daje sprzeczne wartości."),
        ("Bramka po budowie, nie przed", "`web-quality`, `review-animations` i `break-ui` mają sens dopiero na gotowym kodzie. Uruchomione na początku dają ogólniki."),
        ("Plan przed wykonaniem", "`improve-animations` generuje plany — przekaż je do `animate` lub innemu agentowi. Bez tego dwa skille wykonają tę samą pracę dwa razy."),
        ("Kontekst zewnętrzny zostaje na zewnątrz", "`write-swift`, `animate-expo` i `ask-sonner` wymagają technologii, których w repo 01 nie ma. Nie łącz ich w łańcuchy z skillami webowymi — nie mają wspólnego artefaktu."),
        ("Zapisuj wynik, nie tylko decyzję", "Po `learn-taste` i `improve-animations` zapisz reguły/plany w repo. Inaczej następna sesja zaczyna od zera."),
    ]
    for i, (t, d) in enumerate(rules, start=1):
        s.append(Paragraph("<b>%d. %s.</b> %s" % (i, t, d), S["body"]))

    s.append(spacer(8))
    s.append(Paragraph("Pełna lista krawędzi", S["h2"]))
    s.append(Paragraph(
        "Tabela zawiera wszystkie 47 wykrytych odwołań. Kolumna „Siła” to liczba wystąpień nazwy w treści skilla "
        "źródłowego — wartości powyżej 4 oznaczają zależność strukturalną, nie dygresję.", S["body"]))
    s.append(spacer(3))
    rows = []
    for e in EDGES:
        a, b = e["from"], e["to"]
        if a not in by or b not in by:
            continue
        rows.append([Paragraph(a, S["td"]), Paragraph("→", S["td_c"]), Paragraph(b, S["td"]),
                     Paragraph(str(e["mentions"]), S["td_c"]),
                     Paragraph("zależność strukturalna" if e["mentions"] >= 4 else "wzmianka kontekstowa", S["td_m"])])
    s.append(data_table(["Skill źródłowy", "", "Skill wskazywany", "Siła", "Charakter odwołania"],
                        rows, [118, 12, 128, 30, 207], font_size=7.0, leading=9.6, pad=2.6))
    s.append(caption("Tabela 11. Wszystkie 47 krawędzi współpracy (źródło → cel, liczba wskazań).", "T11"))
    s.append(PageBreak())
    return s


class EdgeMap(Flowable):
    """Trójkolumnowa mapa przepływów (budowa → ocena → publikacja)."""
    def __init__(self, edges):
        Flowable.__init__(self)
        self.edges = edges
    def wrap(self, aw, ah):
        self.width = aw; self.height = 190
        return self.width, self.height
    def draw(self):
        c = self.canv
        cols = [
            ("BUDOWA", ["animate", "choreograph", "gestures", "prototype",
                        "pick-ui-library", "ask-sonner", "animate-expo"], TEAL),
            ("OCENA I PLAN", ["review-animations", "improve-animations", "break-ui",
                              "find-animation-opportunities", "remove-animations",
                              "animation-performance", "web-quality"], BLUE),
            ("WIEDZA I PUBLIKACJA", ["apple-design", "emil-design-eng", "learn-taste",
                                     "web-deploy", "ask-emil", "strony-www", "write-swift"], VIOLET),
        ]
        colw = (self.width - 40) / 3
        box_h = 15.5
        gap = 4.0
        top = self.height - 6
        for ci, (title, items, col) in enumerate(cols):
            x = ci * (colw + 20)
            c.setFillColor(col)
            c.rect(x, top - 2.4, colw, 2.4, stroke=0, fill=1)
            c.setFont("Inter-Xb", 6.2); c.setFillColor(TEXT_MUTED)
            c.drawString(x, top + 2, title)
            for ii, nm in enumerate(items):
                y = top - 10 - ii * (box_h + gap)
                sc = by.get(nm)
                c.setFillColor(PAPER_SOFT); c.setStrokeColor(LINE); c.setLineWidth(0.4)
                c.roundRect(x, y - box_h, colw, box_h, 1.8, stroke=1, fill=1)
                c.setFillColor(INK); c.setFont("Inter-Sb", 6.4)
                c.drawString(x + 5, y - box_h + 5, nm)
                if sc:
                    c.setFillColor(TEXT_MUTED); c.setFont("Inter", 5.8)
                    c.drawRightString(x + colw - 5, y - box_h + 5, "%.1f" % sc["overall"])
            # strzałki do następnej kolumny
            if ci < 2:
                ax = x + colw + 2
                c.setStrokeColor(colors.HexColor("#C9D2E0")); c.setLineWidth(0.7)
                c.setDash(2, 2)
                c.line(ax, top - 30, ax + 14, top - 30)
                c.setDash()
                p = c.beginPath()
                p.moveTo(ax + 14, top - 28.4); p.lineTo(ax + 14, top - 31.6); p.lineTo(ax + 17, top - 30)
                p.close(); c.setFillColor(colors.HexColor("#C9D2E0")); c.drawPath(p, stroke=0, fill=1)
                c.setFillColor(TEXT_MUTED); c.setFont("Inter", 5.2)
                c.drawCentredString(ax + 7, top - 40, "wynik")


# ============================================================ 10 ZESTAWY
def sets():
    s = []
    s.append(TOCTarget("Gotowe zestawy do automatyzacji", 1, "s10"))
    s.append(ChapterMark("Gotowe zestawy do automatyzacji"))
    s.append(SectionTitle("10", "Gotowe zestawy do automatyzacji", "15 przepływów"))
    s.append(Paragraph(
        "Poniższe zestawy to gotowe do wdrożenia przepływy pracy agenta. Każdy zawiera listę skilli w kolejności "
        "wykonania, zadanie, które realizuje, zakres automatyzacji, wymagania zewnętrzne oraz realne ograniczenia. "
        "Zestawy oznaczone jako „dostępne dziś” działają wyłącznie na Twoich obecnych 23 skillach; pozostałe "
        "wymagają instalacji z rozdziału 12. Kolejność jest częścią przepisu — zmiana kolejności zmienia wynik.", S["body"]))
    s.append(spacer(4))
    avail = [c for c in COMBOS if all(x.split("/")[-1] in by or x in ("generate_image", "vercel", "gh") for x in c["skills"])]
    s.append(kpi_row([("15", "zestawy"), (str(len(avail)), "gotowe dziś"),
                      (str(15 - len(avail)), "po instalacji"), ("9", "śr. wartość /10")], dark=False))
    s.append(spacer(8))

    for i, c in enumerate(COMBOS, start=1):
        head = Table([[Paragraph(
            '<font name="Inter-Xb" size="6.6" color="#00B894">ZESTAW %s</font>'
            '<font name="Inter" size="6.6" color="#9FB0C9">   ·   %s</font><br/>'
            '<font name="SpaceGrotesk-Bd" size="12.5" color="#FFFFFF">%s</font>' % (c["code"], c["cat"], c["name"]),
            S["small"]),
            Paragraph('<font name="Inter-Xb" size="5.8" color="#9FB0C9">WARTOŚĆ</font><br/>'
                      '<font name="SpaceGrotesk-Bd" size="15" color="#FFFFFF">%d</font>'
                      '<font name="Inter" size="6.4" color="#7C8798">/10</font>' % c["value"], S["small"])]],
            colWidths=[CONTENT_W - 66, 66])
        head.setStyle(TableStyle([("BACKGROUND", (0, 0), (-1, -1), INK),
                                  ("VALIGN", (0, 0), (-1, -1), "MIDDLE"),
                                  ("LEFTPADDING", (0, 0), (0, 0), 10), ("LEFTPADDING", (1, 0), (1, 0), 6),
                                  ("RIGHTPADDING", (1, 0), (1, 0), 10),
                                  ("TOPPADDING", (0, 0), (-1, -1), 7), ("BOTTOMPADDING", (0, 0), (-1, -1), 7),
                                  ("LINEBEFORE", (1, 0), (1, 0), 0.5, colors.HexColor("#24334F"))]))
        block = [head, Spacer(1, 5)]
        # diagram
        combo_col = TEAL if c["value"] >= 8 else (BLUE if c["value"] >= 7 else AMBER)
        block.append(ComboDiagram(c["steps"], c["task"], accent=combo_col))
        block.append(Spacer(1, 5))
        info = Table([
            [Paragraph('<font name="Inter-Xb" size="6.2" color="#5A6478">CO AGENT ROBI AUTOMATYCZNIE</font><br/>'
                       '<font name="Inter" size="7" color="#111827">%s</font>' % c["auto"], S["small"]),
             Paragraph('<font name="Inter-Xb" size="6.2" color="#5A6478">NARZĘDZIA ZEWNĘTRZNE</font><br/>'
                       '<font name="Inter" size="7" color="#111827">%s</font>' % " · ".join(c["ext"]), S["small"])],
            [Paragraph('<font name="Inter-Xb" size="6.2" color="#B06A00">OGRANICZENIA</font><br/>'
                       '<font name="Inter" size="7" color="#111827">%s</font>' % c["risk"], S["small"]),
             Paragraph('<font name="Inter-Xb" size="6.2" color="#5A6478">SKILLE W ZESTAWIE</font><br/>'
                       '<font name="Inter" size="6.8" color="#7C5CFF">%s</font>' % " · ".join(c["skills"]), S["small"])],
        ], colWidths=[250, 245])
        info.setStyle(TableStyle([("VALIGN", (0, 0), (-1, -1), "TOP"),
                                  ("BACKGROUND", (0, 0), (-1, -1), PAPER_SOFT),
                                  ("LEFTPADDING", (0, 0), (-1, -1), 8), ("RIGHTPADDING", (0, 0), (-1, -1), 8),
                                  ("TOPPADDING", (0, 0), (-1, -1), 6), ("BOTTOMPADDING", (0, 0), (-1, -1), 6),
                                  ("LINEAFTER", (0, 0), (0, -1), 0.5, colors.white),
                                  ("LINEBELOW", (0, 0), (-1, 0), 0.5, colors.white)]))
        block.append(info)
        block.append(Spacer(1, 12))
        s.append(KeepTogether(block))

    # tabela zbiorcza
    s.append(PageBreak())
    s.append(Paragraph("Zestawy w jednej tabeli", S["h2"]))
    s.append(Paragraph(
        "Tabela zbiorcza pozwala szybko ocenić, który zestaw wybrać. Kolumna „Gotowy” mówi, czy przepływ działa "
        "na obecnych 23 skillach, czy wymaga instalacji.", S["body"]))
    s.append(spacer(3))
    rows = []
    for c in COMBOS:
        ok = all(x.split("/")[-1] in by or x in ("generate_image", "vercel", "gh") for x in c["skills"])
        rows.append([Paragraph("<b>%s</b>" % c["code"], S["td"]),
                     Paragraph(c["name"], S["td"]),
                     Paragraph(" → ".join(x.split("/")[-1] for x in c["skills"][:3]) +
                               (" → …" if len(c["skills"]) > 3 else ""), S["td_m"]),
                     Paragraph(c["task"], S["td_m"]),
                     Paragraph('<font color="%s">%s</font>' % ("#00846A" if ok else "#B06A00",
                                                               "tak" if ok else "nie"), S["td_c"])])
    s.append(data_table(["#", "Nazwa procesu", "Kolejność (skrót)", "Rezultat", "Gotowy"], rows,
                        [22, 118, 140, 168, 47], font_size=7.0, leading=9.8))
    s.append(caption("Tabela 4. Zestawy współpracy skilli w układzie zbiorczym.", "T4"))
    s.append(PageBreak())
    return s


# ============================================================ 11 BRAKI
def gaps():
    s = []
    s.append(TOCTarget("Brakujące skille", 1, "s11"))
    s.append(ChapterMark("Brakujące skille"))
    s.append(SectionTitle("11", "Brakujące skille", "Diagnoza luk i kandydaci"))
    s.append(Paragraph(
        "Luki oceniano nie po liczbie skilli, ale po tym, czy brak danego typu uniemożliwia wykonanie całej klasy "
        "zadań. Brak skilla PDF nie oznacza „mniej wygody” — oznacza, że każdy raport trzeba złożyć ręcznie. "
        "Dlatego luki mają priorytety: <b>krytyczny</b> (blokuje całą kategorię pracy), <b>wysoki</b> (obniża jakość "
        "wielu zadań), <b>średni</b> (przyspiesza pracę), <b>niski</b> (niszowy lub zastępowalny).", S["body"]))
    s.append(spacer(4))
    cnt = collections.Counter(g[4] for g in GAPS)
    s.append(kpi_row([(str(cnt["KRYTYCZNY"]), "luki krytyczne"), (str(cnt["WYSOKI"]), "luki wysokie"),
                      (str(cnt["ŚREDNI"]), "luki średnie"), (str(cnt["NISKI"]), "luki niskie"),
                      ("16", "rekomendacje")], dark=True))
    s.append(spacer(8))
    rows = []
    prio_col = {"KRYTYCZNY": "#F2543D", "WYSOKI": "#F2A33C", "ŚREDNI": "#3D6BFF", "NISKI": "#7C8798"}
    for cat, have, miss, rec, prio in GAPS:
        rows.append([Paragraph("<b>%s</b>" % cat, S["td"]),
                     Paragraph(have, S["td_m"]),
                     Paragraph(miss, S["td_m"]),
                     Paragraph(rec, S["td"]),
                     Paragraph('<font name="Inter-Sb" color="%s">%s</font>' % (prio_col[prio], prio), S["td_c"])])
    s.append(data_table(["Kategoria", "Co już posiadam", "Czego brakuje", "Rekomendacja", "Priorytet"], rows,
                        [74, 120, 132, 122, 47], font_size=6.9, leading=9.6))
    s.append(caption("Tabela 3. Analiza braków — 13 obszarów, w których zestaw nie pokrywa potrzeb.", "T3"))
    s.append(PageBreak())

    # karty rekomendacji (ciąg dalszy rozdziału 11 — bez powtarzania nagłówka rozdziału)
    s.append(Paragraph("Kandydaci do instalacji", S["h2"]))
    s.append(Paragraph("16 kandydatów z GitHub — ocena rzeczywistej przydatności, wymagań i ryzyka.", S["body"]))
    s.append(spacer(4))
    s.append(Paragraph(
        "Każdy kandydat został sprawdzony w GitHub API (istnienie repozytorium, licencja, popularność, instrukcja "
        "instalacji) oraz w treści README. Odrzucono kandydatów bez licencji, bez instrukcji instalacji albo "
        "o niejasnej jakości. Nie instalowano niczego — to lista do Twojej decyzji.", S["body"]))
    s.append(spacer(6))
    prio_order = {"Obowiązkowy": 0, "Wysoki": 1, "Średni": 2, "Eksperymentalny": 3, "Specjalistyczny": 4}
    for i, r in enumerate(sorted(RECS, key=lambda x: prio_order.get(x["prio"], 9)), start=1):
        colr = {"Obowiązkowy": CORAL, "Wysoki": AMBER, "Średni": BLUE,
                "Eksperymentalny": VIOLET, "Specjalistyczny": SLATE}.get(r["prio"], SLATE)
        head = Table([[Paragraph('<font name="Inter-Xb" size="6.4" color="%s">R%02d · %s</font><br/>'
                                 '<font name="SpaceGrotesk-Bd" size="12" color="#FFFFFF">%s</font>'
                                 '<font name="Inter" size="6.6" color="#9FB0C9">   %s</font>'
                                 % (colr.hexval().replace("0x", "#"), i, r["prio"].upper(), r["name"],
                                    r["src_name"]), S["small"]),
                          Paragraph('<font name="Inter" size="6.4" color="#C6CEDD">★ %s<br/>%s</font>'
                                    % (format(r["stars"], ",").replace(",", " ") if r.get("stars") else "—",
                                       r["license"]), S["small"])]],
                        colWidths=[CONTENT_W - 120, 120])
        head.setStyle(TableStyle([("BACKGROUND", (0, 0), (-1, -1), INK_2),
                                  ("VALIGN", (0, 0), (-1, -1), "MIDDLE"),
                                  ("LEFTPADDING", (0, 0), (0, 0), 10), ("LEFTPADDING", (1, 0), (1, 0), 6),
                                  ("RIGHTPADDING", (1, 0), (1, 0), 10),
                                  ("TOPPADDING", (0, 0), (-1, -1), 6), ("BOTTOMPADDING", (0, 0), (-1, -1), 6)]))
        body = Paragraph("%s <b>Zastosowanie:</b> %s <b>Dlaczego:</b> %s" %
                         (r["desc"], r["use"], r["why"]), S["small_j"])
        req = Table([[Paragraph('<font name="Inter-Xb" size="6" color="#5A6478">WYMAGANIA</font><br/>'
                                '<font name="Inter" size="6.8">%s</font>' % r["req"], S["small"]),
                      Paragraph('<font name="Inter-Xb" size="6" color="#5A6478">RYZYKO</font><br/>'
                                '<font name="Inter" size="6.8">%s</font>' % r["risk"], S["small"]),
                      Paragraph('<font name="Inter-Xb" size="6" color="#5A6478">BEZPŁATNY</font><br/>'
                                '<font name="Inter" size="6.8">%s</font>' % r["free"], S["small"])]],
                    colWidths=[190, 205, 100])
        req.setStyle(TableStyle([("VALIGN", (0, 0), (-1, -1), "TOP"),
                                 ("LEFTPADDING", (0, 0), (-1, -1), 8), ("RIGHTPADDING", (0, 0), (-1, -1), 6),
                                 ("TOPPADDING", (0, 0), (-1, -1), 5), ("BOTTOMPADDING", (0, 0), (-1, -1), 5),
                                 ("BACKGROUND", (0, 0), (-1, -1), PAPER_SOFT),
                                 ("LINEBEFORE", (1, 0), (1, 0), 0.5, colors.white),
                                 ("LINEBEFORE", (2, 0), (2, 0), 0.5, colors.white)]))
        inst = Table([[Paragraph('<font name="Inter-Xb" size="6" color="#7C8798">INSTALACJA</font>   '
                                 '<font name="JetBrainsMono" size="6.3" color="#DFF5EE">%s</font>' % r["install"],
                                 S["small"]),
                       Paragraph('<font name="Inter-Xb" size="6" color="#7C8798">ŹRÓDŁO</font>   '
                                 '<link href="%s" color="#6F8CFF"><font name="Inter" size="6.3">%s</font></link>'
                                 % (r["src"], r["src"]), S["small"])]],
                     colWidths=[272, 223])
        inst.setStyle(TableStyle([("BACKGROUND", (0, 0), (-1, -1), INK_2),
                                  ("VALIGN", (0, 0), (-1, -1), "MIDDLE"),
                                  ("LEFTPADDING", (0, 0), (-1, -1), 8), ("RIGHTPADDING", (0, 0), (-1, -1), 5),
                                  ("TOPPADDING", (0, 0), (-1, -1), 5), ("BOTTOMPADDING", (0, 0), (-1, -1), 5),
                                  ("LINEBEFORE", (1, 0), (1, 0), 0.5, colors.HexColor("#24334F"))]))
        block = [head, Spacer(1, 4), body, Spacer(1, 4), req, Spacer(1, 3), inst, Spacer(1, 10)]
        s.append(KeepTogether(block))
        if i in (4, 8, 12):
            s.append(PageBreak())
    s.append(PageBreak())
    return s


# ============================================================ 12 REKOMENDACJE
def recommendations():
    s = []
    s.append(TOCTarget("Rekomendacje instalacji", 1, "s12"))
    s.append(ChapterMark("Rekomendacje instalacji"))
    s.append(SectionTitle("12", "Rekomendacje instalacji", "Plan w czterech falach"))
    s.append(Paragraph(
        "Rekomendacje są podzielone na fale według stosunku wartości do kosztu. Pierwsza fala to trzy komendy "
        "i dziesięć minut pracy, które zamykają największe luki. Nic nie zostało zainstalowane automatycznie — "
        "wykonanie poniższych komend wymaga Twojej decyzji.", S["body"]))
    s.append(spacer(6))

    waves = [
        ("FALA 1 · fundament", "Dziś, ≈ 10 minut", CORAL,
         ["pdf", "docx + xlsx", "firecrawl"],
         "Zamyka dokumenty i research — dwie z czterech luk krytycznych.",
         ["npx skills add anthropics/skills --skill pdf --skill docx --skill xlsx",
          "npx skills add firecrawl/firecrawl"],
         "Po instalacji sprawdź: „wygeneruj PDF z tabeli” i „pobierz treść tej strony”."),
        ("FALA 2 · jakość procesu", "Ten tydzień, ≈ 20 minut", AMBER,
         ["obra/superpowers", "addyosmani/agent-skills", "cloudflare/security-audit-skill"],
         "Wprowadza dyscyplinę (TDD, debug, plany) i bramkę bezpieczeństwa. Największy skok jakości kodu.",
         ["npx skills add obra/superpowers",
          "npx skills add addyosmani/agent-skills --skill code-review-and-quality --skill accessibility-engineering",
          "npx skills add https://github.com/cloudflare/security-audit-skill"],
         "Sprawdź: „zaplanuj i przetestuj poprawkę” oraz „audyt bezpieczeństwa strony”."),
        ("FALA 3 · treść i grafika", "Ten miesiąc, ≈ 30 minut", BLUE,
         ["cathrynlavery/diagram-design", "coreyhaines31/marketingskills", "blader/humanizer",
          "AgriciDaniel/claude-seo"],
         "Diagramy do raportów, copy i SEO. Podnosi jakość treści publikowanych na stronach klientów.",
         ["npx skills add cathrynlavery/diagram-design",
          "npx skills add coreyhaines31/marketingskills",
          "npx skills add blader/humanizer",
          "/plugin install claude-seo@agricidaniel-claude-seo"],
         "claude-seo wymaga `/seo setup` (venv + Chromium). Sprawdź: „audyt SEO tej strony”."),
        ("FALA 4 · specjalizacja", "Opcjonalnie", VIOLET,
         ["remotion-dev/skills", "tt-a1i/archify", "opendatalab/MinerU",
          "nextlevelbuilder/ui-ux-pro-max-skill"],
         "Wideo, diagramy architektury, konwersja dokumentów, design system. Wymaga Node 18+ i miejsca na dysku.",
         ["npx skills add remotion-dev/skills",
          "npx skills add tt-a1i/archify",
          "npx skills add opendatalab/MinerU --skill mineru --global"],
         "Remotion: sprawdź render 10-sekundowego klipu przed pełną produkcją."),
    ]
    for title, when, col, names, why, cmds, check in waves:
        head = Table([[Paragraph('<font name="Inter-Xb" size="6.6" color="%s">%s</font><br/>'
                                 '<font name="Inter" size="6.4" color="#9FB0C9">%s</font>'
                                 % (col.hexval().replace("0x", "#"), title, when), S["small"]),
                       Paragraph('<font name="Inter" size="6.8" color="#FFFFFF">%s</font>' %
                                 " · ".join(names), S["small"])]],
                     colWidths=[120, CONTENT_W - 120])
        head.setStyle(TableStyle([("BACKGROUND", (0, 0), (-1, -1), INK),
                                  ("VALIGN", (0, 0), (-1, -1), "MIDDLE"),
                                  ("LEFTPADDING", (0, 0), (-1, -1), 10), ("TOPPADDING", (0, 0), (-1, -1), 6),
                                  ("BOTTOMPADDING", (0, 0), (-1, -1), 6),
                                  ("LINEBEFORE", (1, 0), (1, 0), 0.5, colors.HexColor("#24334F"))]))
        blk = [head, Spacer(1, 4), Paragraph(why, S["body"]), code_block("\n".join(cmds)),
               Spacer(1, 3), Paragraph('<font name="Inter" size="6.8" color="#5A6478">%s</font>' % check, S["small"]),
               Spacer(1, 10)]
        s.append(KeepTogether(blk))

    s.append(Paragraph("Czego nie instalować (i dlaczego)", S["h2"]))
    rows = [
        ("lieflat-charts", "Licencja PolyForm Noncommercial — użycie komercyjne wymaga wykupienia licencji.",
         "Zamiast tego: Recharts/Chart.js w kodzie albo `xlsx` + własny generator wykresów."),
        ("nexscope-ai/eCommerce-Skills", "Niska popularność (1,6 tys. gwiazdek), nieznana jakość treści.",
         "Przejrzeć ręcznie, zanim cokolwiek z tego trafi do pipeline’u."),
        ("Kolejne skille animacyjne", "Masz już 20 skilli Emila Kowalskiego. Nakładanie kolejnych zestawów motion "
         "tworzy sprzeczne zalecenia (różne krzywe, różne czasy).", "Wybierz jedno źródło prawdy: `emilkowalski/skills`."),
        ("Dwa zestawy designu naraz", "`emil-design-eng` i `ui-ux-pro-max` podają różne reguły. Równoległe użycie "
         "daje sprzeczne decyzje w jednym pliku.", "Instaluj `ui-ux-pro-max` tylko jeśli chcesz go używać zamiast, "
         "a nie obok."),
    ]
    s.append(data_table(["Kandydat", "Powód ostrożności", "Alternatywa"], rows, [116, 220, 159],
                        font_size=7.2, leading=10.2))
    s.append(caption("Tabela 12. Kandydaci odrzuceni lub odłożeni wraz z uzasadnieniem.", "T12"))

    s.append(spacer(8))
    s.append(Paragraph("Jeśli chcesz zwęzić zestaw: co usunąć", S["h2"]))
    s.append(Paragraph(
        "Trzy skille nie mają zastosowania w Twoim repozytorium: <b>write-swift</b> (brak plików Swift), "
        "<b>animate-expo</b> (brak React Native) i <b>ask-sonner</b> (brak aplikacji React). Utrzymywanie ich "
        "kosztuje kontekst przy każdym wczytaniu listy skilli i zwiększa ryzyko błędnego wyboru przez agenta. "
        "Jeśli nie planujesz projektów mobilnych w najbliższych miesiącach, odinstaluj je i zainstaluj ponownie, "
        "gdy będą potrzebne. To odwracalne jednym poleceniem.", S["body"]))
    s.append(spacer(3))
    s.append(code_block("# usunięcie (przykład; wykonaj świadomie)\n"
                        "npx skills remove write-swift animate-expo ask-sonner\n\n"
                        "# przywrócenie w przyszłości\n"
                        "npx skills add emilkowalski/skills --skill write-swift --skill animate-expo --skill ask-sonner"))
    s.append(caption("Listing 2. Wycofanie nieużywanych skilli i ich późniejsze przywrócenie. Nazwy komend "
                     "pochodzą z `vercel-labs/skills` (npx skills); przed użyciem sprawdź `npx skills --help` "
                     "w swojej wersji CLI.", "L2"))

    s.append(spacer(8))
    s.append(Paragraph("Weryfikacja po instalacji — 6 kontroli", S["h2"]))
    checks = [
        ("Lista skilli", "`npx skills list` pokazuje nowe pozycje w `.agents/skills/`"),
        ("Lockfile", "`skills-lock.json` zawiera nowe wpisy z commitami i hashami"),
        ("Symlinki", "`.claude/skills/` ma symlinki do nowych katalogów (jeśli używasz Claude Code)"),
        ("Rozpoznanie przez agenta", "Zadaj pytanie testowe z obszaru nowego skilla — agent powinien go użyć bez wskazania"),
        ("Brak konfliktów", "Sprawdź, czy nowy skill nie dubluje funkcji istniejącego (np. dwa skille SEO)"),
        ("Koszt kontekstu", "Po dodaniu 10+ skilli sprawdź, czy agent nadal trafnie wybiera skille (ryzyko „rozproszenia”)"),
    ]
    rows = [[Paragraph("<b>%s</b>" % a, S["td"]), Paragraph(b, S["td"])] for a, b in checks]
    s.append(data_table(["Kontrola", "Kryterium zaliczenia"], rows, [120, 375], font_size=7.4, leading=10.4))
    s.append(caption("Tabela 13. Sześć kontroli po instalacji nowych skilli.", "T13"))
    s.append(PageBreak())
    return s
