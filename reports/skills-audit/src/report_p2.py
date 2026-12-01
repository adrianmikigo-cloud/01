# -*- coding: utf-8 -*-
"""Treść raportu — część 2: karty skilli (rozdz. 6), ranking TOP 20 (7), rankingi tematyczne (8)."""
import os, collections
from reportlab.lib import colors
from reportlab.lib.styles import ParagraphStyle
from reportlab.lib.enums import TA_CENTER, TA_LEFT
from reportlab.platypus import (Paragraph, Spacer, Table, TableStyle, Image, KeepTogether,
                                PageBreak, NextPageTemplate, Flowable, CondPageBreak)
from reportlab.pdfbase import pdfmetrics

from theme import *   # noqa
from layout import (SectionTitle, TOCTarget, ChapterMark, kpi_row, Panel, info_box, data_table,
                    bullets, numbered, code_block, caption, spacer, Rule, CONTENT_W)
from diagrams import FlowDiagram, ComboDiagram
from skills_b import SKILLS, WEIGHTS, CRIT_LABELS
from report_p1 import figure, H

CHART = os.environ.get("CHART_DIR", "/tmp/charts")
by = {s["name"]: s for s in SKILLS}
ordered = sorted(SKILLS, key=lambda s: -s["overall"])
num_of = {s["name"]: i for i, s in enumerate(ordered, start=1)}

ADOPT = {
 "animate": "W www01, www02 i www13 przejścia już korzystają z tych reguł. Sięgaj po skill przy każdej nowej interakcji (np. koszyk w www15) i gdy pojawia się zgłoszenie „animacja skacze”.",
 "emil-design-eng": "Największy zwrot w www04–www07 (portfolio i strony premium). Poproś o recenzję w formacie tabeli Before/After przed każdą publikacją.",
 "choreograph": "www16 i www22 mają najwięcej sekwencji. Stosuj przy każdej nowej sekcji z czterema lub więcej ruchomymi elementami.",
 "gestures": "www22 używa szuflad w stylu Vaul. Skill przypilnuje progów odrzucenia i przekazania prędkości przy kolejnych komponentach dotykowych.",
 "apple-design": "Referencja przy www13 (motion design): daje liczbowe uzasadnienie sprężyn w rozmowie z klientem.",
 "mobile-native": "Obowiązkowy krok przed deployem portali mobilnych www18–www23 oraz www28.",
 "animation-performance": "www21 i www22 mają ciężkie media. Użyj, gdy na telefonach spada płynność przewijania.",
 "review-animations": "Brama przed publikacją: uruchom na www02, www13 i www22 przed każdym większym wdrożeniem.",
 "improve-animations": "Zaplanuj audyt raz na kwartał na całym repozytorium; gotowe plany można przekazać tańszemu modelowi.",
 "break-ui": "Przed publikacją www15 (promocje) i www17 (oferty) — dane produktowe zawsze psują interfejs.",
 "prototype": "Gdy klient nie umie wybrać układu (jak w www05–www07), picker rozstrzyga to szybciej niż makieta.",
 "pick-ui-library": "Nowe zależności tylko przez ten skill — przy 26 projektach spójność stacku ma realne znaczenie.",
 "animation-vocabulary": "Przy pisaniu briefów: nazwij efekt zamiast go opisywać.",
 "ask-emil": "Na początku nowej sesji, gdy nie wiesz, który skill wybrać — zwłaszcza przed dużym refaktorem.",
 "ask-sonner": "Wymaga Reacta; w repozytorium 01 nie ma aplikacji React, więc w praktyce pozostaje nieaktywny.",
 "write-swift": "Zero zastosowań w repo 01 (brak plików Swift). Rozważ odinstalowanie albo zostaw na przyszłość.",
 "animate-expo": "Zero zastosowań (brak React Native). Przyda się dopiero przy aplikacji mobilnej.",
 "find-animation-opportunities": "Przy stronach, które „wydają się statyczne” (np. www30) — dostaniesz krótką, uzasadnioną listę.",
 "remove-animations": "Po audycie www16 i www22: usuń ruch, który nie zarabia na siebie, i posprzątaj klasy.",
 "learn-taste": "Po każdej sesji, w której poprawiałeś design — zapisz reguły, żeby te same błędy nie wracały.",
 "strony-www": "Skill pierwszego wyboru przy każdym nowym katalogu (www31, www32…).",
 "web-deploy": "Po każdym nowym projekcie: Pages z korzenia main, ścieżki względne, weryfikacja has_pages.",
 "web-quality": "Bramka przed każdym deployem — skrypty z treści skilla działają bez instalacji zależności.",
}

CRIT_KEYS = ["przydatnosc", "mozliwosci", "dokumentacja", "wszechstronnosc", "latwosc", "automatyzacja", "codzienna"]
SHORT_LBL = {"przydatnosc": "Przydatność", "mozliwosci": "Możliwości", "dokumentacja": "Dokumentacja",
             "wszechstronnosc": "Wszechstronność", "latwosc": "Łatwość", "automatyzacja": "Automatyzacja",
             "codzienna": "Codzienna praca"}


class ScoreBar(Flowable):
    """Poziomy pasek oceny 1–10 z etykietą."""
    def __init__(self, label, value, w=150, color=TEAL):
        Flowable.__init__(self)
        self.label = label; self.value = value; self.w = w; self.color = color
    def wrap(self, aw, ah):
        self.width = self.w; self.height = 11
        return self.width, self.height
    def draw(self):
        c = self.canv
        c.setFont("Inter", 6.2); c.setFillColor(TEXT_MUTED)
        c.drawString(0, 3.4, self.label)
        bx = 62; bw = self.w - bx - 18
        c.setFillColor(colors.HexColor("#E7EBF2"))
        c.roundRect(bx, 3.6, bw, 4.2, 2, stroke=0, fill=1)
        c.setFillColor(self.color if self.value >= 7 else (AMBER if self.value >= 5 else CORAL))
        c.roundRect(bx, 3.6, bw * self.value / 10.0, 4.2, 2, stroke=0, fill=1)
        c.setFillColor(INK); c.setFont("Inter-Sb", 6.4)
        c.drawRightString(self.w, 3.2, "%.0f" % self.value)


def score_bars(sk, w=228, two_col=False):
    rows = []
    for k in CRIT_KEYS:
        rows.append([ScoreBar(SHORT_LBL[k], sk["scores"][k], w=w // (2 if two_col else 1))])
    t = Table(rows, colWidths=[w // (2 if two_col else 1)])
    t.setStyle(TableStyle([("LEFTPADDING", (0, 0), (-1, -1), 0), ("RIGHTPADDING", (0, 0), (-1, -1), 0),
                           ("TOPPADDING", (0, 0), (-1, -1), 0.6), ("BOTTOMPADDING", (0, 0), (-1, -1), 0.6)]))
    return t


def card_header(sk):
    col = CAT_COLORS.get(sk["category"], SLATE)
    dark = INK
    num = num_of[sk["name"]]
    left = Paragraph(
        '<font name="Inter-Xb" size="7" color="#00B894">%02d / 23</font>'
        '<font name="Inter" size="7" color="#7C8798">   ·   %s</font><br/>'
        '<font name="SpaceGrotesk-Bd" size="17" color="#FFFFFF">%s</font><br/>'
        '<font name="Inter" size="7.6" color="#9FB0C9">%s</font>' % (num, sk["sub"], sk["name"], sk["role"]),
        S["small"])
    right = Table([[Paragraph('<font name="Inter-Xb" size="5.6" color="#7C8798">OCENA OGÓLNA</font>', S["small"])],
                   [Paragraph('<font name="SpaceGrotesk-Bd" size="21" color="#FFFFFF">%.1f</font>'
                              '<font name="Inter" size="7" color="#7C8798">/10</font>' % sk["overall"], S["small"])],
                   [Paragraph('<font name="Inter" size="5.8" color="#7C8798">%s</font>' % sk["category"], S["small"])]],
                  colWidths=[84])
    right.setStyle(TableStyle([("LEFTPADDING", (0, 0), (-1, -1), 0), ("RIGHTPADDING", (0, 0), (-1, -1), 0),
                               ("TOPPADDING", (0, 0), (-1, -1), 0), ("BOTTOMPADDING", (0, 0), (-1, -1), 0.5),
                               ("VALIGN", (0, 0), (-1, -1), "TOP")]))
    t = Table([[left, right]], colWidths=[CONTENT_W - 96, 96])
    t.setStyle(TableStyle([
        ("BACKGROUND", (0, 0), (-1, -1), dark),
        ("VALIGN", (0, 0), (-1, -1), "MIDDLE"),
        ("LEFTPADDING", (0, 0), (0, 0), 12), ("LEFTPADDING", (1, 0), (1, 0), 4),
        ("RIGHTPADDING", (1, 0), (1, 0), 10),
        ("TOPPADDING", (0, 0), (-1, -1), 9), ("BOTTOMPADDING", (0, 0), (-1, -1), 9),
        ("LINEBEFORE", (1, 0), (1, 0), 0.6, colors.HexColor("#24334F")),
    ]))
    return t


def meta_table(sk, w1=74, w2=170):
    def cell(lbl, val):
        return Paragraph('<font name="Inter-Xb" size="6.1" color="#7C8798">%s</font><br/>'
                         '<font name="Inter" size="7.2" color="#111827">%s</font>' % (lbl.upper(), val), S["small"])
    left = [
        (cell("Repozytorium", "<link href='%s' color='#3D6BFF'>%s</link>" % (sk["repo_url"], sk["repo"])), 0),
        (cell("Plik", "<font name='JetBrainsMono' size='6.6'>%s</font>" % sk["path"]), 6),
        (cell("Wersja / commit", "<font name='JetBrainsMono' size='6.6'>%s</font>" % sk["ver"]), 6),
        (cell("Licencja", sk["license"]), 6),
        (cell("Objętość", "%d plik(i) · %d linii · %d słów%s" %
              (sk["metrics"]["files"], sk["metrics"]["lines"], sk["metrics"]["words"],
               (" · " + ", ".join(sk["metrics"]["extras"])) if sk["metrics"]["extras"] else "")), 6),
        (cell("Charakter pracy", sk["role"]), 0),
    ]
    lt = Table([[p] for p, _ in left], colWidths=[w1 + w2])
    st = [("LEFTPADDING", (0, 0), (-1, -1), 0), ("RIGHTPADDING", (0, 0), (-1, -1), 0),
          ("TOPPADDING", (0, 0), (-1, -1), 0), ("BOTTOMPADDING", (0, 0), (-1, -1), 0)]
    for i, (_, sp) in enumerate(left):
        st.append(("BOTTOMPADDING", (0, i), (0, i), sp))
    lt.setStyle(TableStyle(st))
    tags = " ".join("<font name='Inter-Sb' size='6.2' color='#3D6BFF'>· %s</font>" % t for t in sk["tags"][:6])
    return lt, tags


def _hw(f, w=CONTENT_W):
    """Rzeczywista wysokość zajmowana na stronie: wrap + spaceBefore/spaceAfter."""
    if isinstance(f, KeepTogether):
        return sum(_hw(c, w) for c in f._content)
    try:
        h = f.wrap(w, 2000)[1]
    except Exception:
        return 0
    try:
        h += f.getSpaceBefore() + f.getSpaceAfter()
    except Exception:
        pass
    return h


def _h(f, w=CONTENT_W):
    return _hw(f, w)


def _paginate(segs, limit=696, reserve_second=26, max_pages=2):
    """Dzieli segmenty karty na strony o zbalansowanej wysokości.
    Dla dwóch stron wybiera podział minimalizujący różnicę wypełnienia (i mieszczący się w limicie)."""
    heights = [sum(_h(f) for f in seg) for seg in segs]
    n = len(segs)
    total = sum(heights)

    def split_at(k):
        return sum(heights[:k]), sum(heights[k:])

    if max_pages >= 2 and n > 1:
        best, best_score = None, None
        for k in range(1, n):
            a, b = split_at(k)
            if a <= limit and b + reserve_second <= limit:
                score = abs(a - b)          # im mniejsza różnica, tym lepiej
                if best_score is None or score < best_score:
                    best, best_score = k, score
        if best is not None:
            return [list(range(best)), list(range(best, n))]

    # awaryjnie: zwykłe pakowanie po kolei (karty wyjątkowo długie)
    pages, cur, curh = [], [], 0.0
    for i, h in enumerate(heights):
        if curh + h <= limit or not cur:
            cur.append(i)
            curh += h
        else:
            pages.append(cur)
            cur, curh = [i], h
    if cur:
        pages.append(cur)
    return pages


def skill_card(sk, verbose=True):
    """Karta skilla: segmenty treści są rozdzielane na strony pomiarem, nie zgadywaniem.
    Dzięki temu każda karta ma pełne strony bez przyciętych bloków."""
    segs = []

    # ---- 1. nagłówek + identyfikacja + oceny
    left_meta, tags = meta_table(sk)
    right = [Paragraph('<font name="Inter-Xb" size="6.4" color="#00846A">OCENY CZĄSTKOWE</font>', S["small"]),
             Spacer(1, 2), score_bars(sk, w=190)]
    rt = Table([[right[0]], [right[1]], [right[2]]], colWidths=[190])
    rt.setStyle(TableStyle([("LEFTPADDING", (0, 0), (-1, -1), 0), ("RIGHTPADDING", (0, 0), (-1, -1), 0),
                            ("TOPPADDING", (0, 0), (-1, -1), 0), ("BOTTOMPADDING", (0, 0), (-1, -1), 0)]))
    top = Table([[left_meta, rt]], colWidths=[286, 200])
    top.setStyle(TableStyle([("VALIGN", (0, 0), (-1, -1), "TOP"),
                             ("LEFTPADDING", (0, 0), (-1, -1), 0), ("LEFTPADDING", (1, 0), (1, 0), 12),
                             ("LINEBEFORE", (1, 0), (1, 0), 0.5, LINE),
                             ("TOPPADDING", (0, 0), (-1, -1), 0), ("BOTTOMPADDING", (0, 0), (-1, -1), 0)]))
    segs.append([card_header(sk), Spacer(1, 5), top, Spacer(1, 4)])

    # ---- 2. opis i tagi
    segs.append([Paragraph(sk["purpose"], S["body"]), Paragraph(tags, S["small"]), Spacer(1, 4)])

    # ---- 3. funkcje / możliwości
    st_b = ParagraphStyle("card_b", parent=S["bullet_s"], fontSize=8.3, leading=12.0, spaceAfter=2.0)
    st_b_blue = ParagraphStyle("card_b_blue", parent=st_b, bulletFontName="Inter-Sb", bulletFontSize=6.2,
                               bulletColor=BLUE, bulletIndent=0, leftIndent=11)
    st_b_teal = ParagraphStyle("card_b_teal", parent=st_b, bulletFontName="Inter-Sb", bulletFontSize=6.2,
                               bulletColor=TEAL_DARK, bulletIndent=0, leftIndent=11)
    st_b_dot = ParagraphStyle("card_b_dot", parent=st_b, bulletFontName="Inter-Sb", bulletFontSize=7,
                              bulletColor=AMBER, bulletIndent=0, leftIndent=11)
    st_b_arrow = ParagraphStyle("card_b_arrow", parent=st_b, bulletFontName="Inter", bulletFontSize=7.2,
                                bulletColor=TEAL_DARK, bulletIndent=0, leftIndent=11)

    def sec(title, items, col, bstyle):
        blocks = [Paragraph('<font name="Inter-Xb" size="7.2" color="%s">%s</font>' % (col, title.upper()), S["small"]),
                  Spacer(1, 4)]
        blocks += bullets(items, bstyle, bullet="▪")
        return blocks

    lt = Table([[b] for b in sec("Najważniejsze funkcje", sk["funcs"], "#00846A", st_b_teal)], colWidths=[240])
    lt.setStyle(TableStyle([("LEFTPADDING", (0, 0), (-1, -1), 0), ("RIGHTPADDING", (0, 0), (-1, -1), 6),
                            ("TOPPADDING", (0, 0), (-1, -1), 0), ("BOTTOMPADDING", (0, 0), (-1, -1), 2)]))
    rtx = Table([[b] for b in sec("Możliwości", sk["caps"], "#3D6BFF", st_b_blue)], colWidths=[237])
    rtx.setStyle(TableStyle([("LEFTPADDING", (0, 0), (-1, -1), 0), ("RIGHTPADDING", (0, 0), (-1, -1), 0),
                             ("TOPPADDING", (0, 0), (-1, -1), 0), ("BOTTOMPADDING", (0, 0), (-1, -1), 2)]))
    two = Table([[lt, rtx]], colWidths=[246, 249])
    two.setStyle(TableStyle([("VALIGN", (0, 0), (-1, -1), "TOP"),
                             ("LEFTPADDING", (0, 0), (-1, -1), 0), ("TOPPADDING", (0, 0), (-1, -1), 0),
                             ("BOTTOMPADDING", (0, 0), (-1, -1), 0)]))
    segs.append([two, Spacer(1, 4)])

    # ---- 4. ograniczenia
    lim = [Paragraph('<font name="Inter-Xb" size="7.2" color="#B06A00">OGRANICZENIA I ZASTRZEŻENIA</font>', S["small"]),
           Spacer(1, 3)]
    lim += [Paragraph(t, st_b_dot, bulletText="•") for t in sk["lims"]]
    segs.append([Panel([(b, 1.8) for b in lim[:-1]] + [(lim[-1], 0)],
                       bg=colors.HexColor("#FFF9EE"), bar=AMBER, pad=8), Spacer(1, 4)])

    # ---- 5. porównanie z alternatywami
    def sim2(sk2):
        a, b = set(sk["tags"]), set(sk2["tags"])
        return len(a & b) / max(1, len(a | b))
    alts = sorted([x for x in SKILLS if x["name"] != sk["name"]], key=lambda x: -sim2(x))[:2]
    head = [Paragraph('<font name="Inter-Xb" size="6" color="#5A6478">KRYTERIUM</font>', S["td"]),
            Paragraph('<font name="Inter-Xb" size="6.4" color="#00846A">%s (ten skill)</font>' % sk["name"], S["td"])]
    for a in alts:
        head.append(Paragraph('<font name="Inter-Xb" size="6.4" color="#7C5CFF">%s</font>' % a["name"], S["td"]))
    head.append(Paragraph('<font name="Inter-Xb" size="6" color="#5A6478">RÓŻNICA</font>', S["td"]))
    rows2 = [head]
    for k in CRIT_KEYS:
        v0 = sk["scores"][k]
        vs = [a["scores"][k] for a in alts]
        diff = v0 - max(vs)
        col = "#00846A" if diff > 0 else ("#F2543D" if diff < 0 else "#7C8798")
        rows2.append([Paragraph(SHORT_LBL[k], S["td"]),
                      Paragraph("<b>%d</b>" % v0, S["td_c"]),
                      Paragraph(str(vs[0]), S["td_c"]),
                      Paragraph(str(vs[1]), S["td_c"]),
                      Paragraph('<font name="Inter-Sb" color="%s">%+d</font>' % (col, diff), S["td_c"])])
    top_other = max(alts[0]["overall"], alts[1]["overall"])
    rows2.append([Paragraph("<b>Ocena ogólna</b>", S["td"]),
                  Paragraph("<b>%.2f</b>" % sk["overall"], S["td_c"]),
                  Paragraph("%.2f" % alts[0]["overall"], S["td_c"]),
                  Paragraph("%.2f" % alts[1]["overall"], S["td_c"]),
                  Paragraph('<font name="Inter-Sb" color="%s">%+.2f</font>'
                            % ("#00846A" if sk["overall"] >= top_other else "#F2543D", sk["overall"] - top_other), S["td_c"])])
    cmp_t = Table(rows2, colWidths=[112, 118, 88, 88, 55])
    cmp_t.setStyle(TableStyle([("VALIGN", (0, 0), (-1, -1), "MIDDLE"),
                               ("BACKGROUND", (0, 0), (-1, 0), colors.HexColor("#E7EBF2")),
                               ("LEFTPADDING", (0, 0), (-1, -1), 4), ("RIGHTPADDING", (0, 0), (-1, -1), 4),
                               ("TOPPADDING", (0, 0), (-1, -1), 1.2), ("BOTTOMPADDING", (0, 0), (-1, -1), 1.2),
                               ("LINEBELOW", (0, 0), (-1, -1), 0.3, LINE),
                               ("BACKGROUND", (0, len(rows2) - 1), (-1, len(rows2) - 1), colors.HexColor("#F2FBF8"))]))
    segs.append([Paragraph('<font name="Inter-Xb" size="7.2" color="#00846A">PORÓWNANIE Z NAJBLIŻSZYMI ALTERNATYWAMI</font>'
                           '   <font name="Inter" size="6.6" color="#5A6478">dobór po podobieństwie tagów; różnica liczona do lepszego z dwóch</font>',
                           S["small"]),
                 Spacer(1, 3), cmp_t, Spacer(1, 4)])

    # ---- 6. uzasadnienie ocen
    def why_cell(k):
        return (Paragraph("<font name='Inter-Sb' size='6.1' color='#5A6478'>%s</font>"
                          "<font name='Inter-Sb' size='6.4' color='#111827'> %d</font>" % (SHORT_LBL[k], sk["scores"][k]), S["small"]),
                Paragraph("<font name='Inter' size='6.2' color='#37424F'>%s</font>" % sk["why"][k], S["small"]))
    cols = []
    for g in (CRIT_KEYS[:2], CRIT_KEYS[2:4], CRIT_KEYS[4:6], CRIT_KEYS[6:]):
        items = []
        for k in g:
            items.extend(why_cell(k))
        t = Table([[x] for x in items], colWidths=[118])
        t.setStyle(TableStyle([("LEFTPADDING", (0, 0), (-1, -1), 0), ("RIGHTPADDING", (0, 0), (-1, -1), 6),
                               ("TOPPADDING", (0, 0), (-1, -1), 0), ("BOTTOMPADDING", (0, 0), (-1, -1), 1.2)]))
        cols.append(t)
    both = Table([cols], colWidths=[124, 124, 124, 124])
    both.setStyle(TableStyle([("VALIGN", (0, 0), (-1, -1), "TOP"),
                              ("LEFTPADDING", (0, 0), (-1, -1), 0), ("TOPPADDING", (0, 0), (-1, -1), 0)]))
    segs.append([Paragraph('<font name="Inter-Xb" size="7.2" color="#00846A">UZASADNIENIE OCEN CZĄSTKOWYCH</font>', S["small"]),
                 Spacer(1, 3), both, Spacer(1, 4)])

    # ---- 7. wymagania
    def req_cell(title, items, kind="plain"):
        head = '<font name="Inter-Xb" size="6.4" color="#5A6478">%s</font><br/>' % title.upper()
        if kind == "mono":
            body = "<br/>".join("<font name='JetBrainsMono' size='6.2' color='#111827'>%s</font>" % i for i in items) or "&mdash;"
        else:
            body = " · ".join(items) if items else "&mdash;"
        return Paragraph(head + '<font name="Inter" size="7" color="#111827">%s</font>' % body, S["small"])

    req = Table([[req_cell("Wymagane narzędzia", sk["tools"]),
                  req_cell("API / klucze", sk["apis"]),
                  req_cell("Zależności", sk["deps"], "mono")]], colWidths=[150, 130, 215])
    req.setStyle(TableStyle([("VALIGN", (0, 0), (-1, -1), "TOP"),
                             ("BACKGROUND", (0, 0), (-1, -1), PAPER_SOFT),
                             ("LEFTPADDING", (0, 0), (-1, -1), 8), ("RIGHTPADDING", (0, 0), (-1, -1), 6),
                             ("TOPPADDING", (0, 0), (-1, -1), 6), ("BOTTOMPADDING", (0, 0), (-1, -1), 6),
                             ("LINEBEFORE", (1, 0), (1, 0), 0.5, LINE),
                             ("LINEBEFORE", (2, 0), (2, 0), 0.5, LINE)]))
    segs.append([req, Spacer(1, 4)])

    # ---- 8. uruchomienie
    segs.append([Paragraph('<font name="Inter-Xb" size="7.2" color="#00846A">JAK URUCHOMIĆ</font>', S["small"]),
                 Spacer(1, 3), code_block(sk["run"], dark=True), Spacer(1, 4)])

    # ---- 9. przykłady
    ex = [Paragraph('<font name="Inter-Xb" size="7.2" color="#00846A">PRZYKŁADOWE ZASTOSOWANIA</font>', S["small"]),
          Spacer(1, 3)]
    ex += [Paragraph(t, st_b_arrow, bulletText="→") for t in sk["examples"]]
    segs.append(ex + [Spacer(1, 4)])   # bez zagnieżdżonego KeepTogether (psuł wysokość)

    # ---- 10. prompt
    pr = [Paragraph('<font name="Inter-Xb" size="7.2" color="#3D6BFF">PRZYKŁADOWY PROMPT DO ARENA AI</font>', S["small"]),
          Spacer(1, 3),
          Paragraph(sk["prompt"], ParagraphStyle("pr", fontName="Inter", fontSize=8.1, leading=12.4,
                                                 textColor=colors.HexColor("#1B2A45")))]
    prt = Table([[b] for b in pr], colWidths=[CONTENT_W])
    prt.setStyle(TableStyle([("BACKGROUND", (0, 0), (-1, -1), BLUE_SOFT),
                             ("LEFTPADDING", (0, 0), (-1, -1), 10), ("RIGHTPADDING", (0, 0), (-1, -1), 10),
                             ("TOPPADDING", (0, 0), (0, 0), 7), ("BOTTOMPADDING", (0, -1), (-1, -1), 7),
                             ("TOPPADDING", (0, 1), (-1, -1), 0), ("BOTTOMPADDING", (0, 0), (0, 0), 0),
                             ("LINEBEFORE", (0, 0), (0, -1), 2.4, BLUE)]))
    segs.append([prt, Spacer(1, 4)])

    # ---- 11. wdrożenie
    segs.append([Panel([
        (Paragraph('<font name="Inter-Xb" size="7.2" color="#00846A">JAK WDROŻYĆ W TWOIM REPOZYTORIUM</font>', S["small"]), 4),
        (Paragraph(ADOPT.get(sk["name"], ""), ParagraphStyle("ad", fontName="Inter", fontSize=8.1, leading=12.2,
                                                             textColor=colors.HexColor("#1B2A45"))), 0),
    ], bg=colors.HexColor("#F2FBF8"), bar=TEAL, pad=9), Spacer(1, 4)])

    # ---- 12. współpraca
    w = sk["with_"]
    pairs = "     ".join("<font name='Inter-Sb' size='7' color='#7C5CFF'>%s</font>"
                         "<font name='Inter' size='6.8' color='#5A6478'> — %s</font>" % (a, b) for a, b in w)
    used = [c for c in __import__("data_extra").COMBOS
            if any(sk["name"] in x or x.split("/")[-1] == sk["name"] for x in c["skills"])]
    if used:
        pairs += "     <font name='Inter-Md' size='6.8' color='#F2A33C'>zestawy: %s</font>" % ", ".join(c["code"] for c in used[:6])
    segs.append([Paragraph('<font name="Inter-Xb" size="7.2" color="#7C5CFF">WSPÓŁPRACA Z INNYMI SKILLAMI</font>', S["small"]),
                 Spacer(1, 3), Paragraph(pairs, S["small"])])

    # podział na dwie strony o zbalansowanej wysokości (pomiar po poprawce zagnieżdżonych KeepTogether)
    pages = _paginate(segs, limit=700, reserve_second=22, max_pages=2)
    out = []
    for pi, page in enumerate(pages):
        if pi > 0:
            out.append(PageBreak())
        for j in page:
            out.append(KeepTogether(segs[j]))
    out.append(PageBreak())
    return out


# ============================================================ 06 OPISY
def details():
    s = []
    s.append(TOCTarget("Szczegółowe opisy skilli", 1, "s06"))
    s.append(ChapterMark("Szczegółowe opisy skilli"))
    s.append(SectionTitle("06", "Szczegółowe opisy skilli", "23 karty · 14 pól analizy"))
    s.append(Paragraph(
        "Każda karta zawiera te same pola, w tej samej kolejności: identyfikację (repo, plik, commit, licencja, "
        "objętość), oceny cząstkowe z wykresem, przeznaczenie, funkcje, możliwości, ograniczenia, wymagania "
        "(narzędzia/API/zależności), sposób uruchomienia, przykłady użycia, gotowy prompt oraz listę skilli, "
        "z którymi dany skill współpracuje. Karty są uporządkowane od najwyższej oceny ogólnej.", S["body"]))
    s.append(spacer(6))
    # spis kart
    rows = []
    for i, sk in enumerate(ordered, start=1):
        rows.append([Paragraph("<font name='SpaceGrotesk-Bd' size='7.4' color='#5A6478'>%02d</font>" % i, S["td"]),
                     Paragraph("<b>%s</b>" % sk["name"], S["td"]),
                     Paragraph(sk["role"], S["td_m"]),
                     Paragraph("<font name='Inter-Sb' size='8'>%.1f</font>" % sk["overall"], S["td_c"])])
    half = (len(rows) + 1) // 2
    left = Table([r[:2] + [r[3]] for r in rows[:half]], colWidths=[22, 150, 32])
    left.setStyle(TableStyle([("LEFTPADDING", (0, 0), (-1, -1), 0), ("RIGHTPADDING", (0, 0), (-1, -1), 4),
                              ("TOPPADDING", (0, 0), (-1, -1), 2.2), ("BOTTOMPADDING", (0, 0), (-1, -1), 2.2),
                              ("LINEBELOW", (0, 0), (-1, -1), 0.3, LINE_SOFT)]))
    right = Table([r[:2] + [r[3]] for r in rows[half:]], colWidths=[22, 150, 32])
    right.setStyle(TableStyle([("LEFTPADDING", (0, 0), (-1, -1), 0), ("RIGHTPADDING", (0, 0), (-1, -1), 4),
                               ("TOPPADDING", (0, 0), (-1, -1), 2.2), ("BOTTOMPADDING", (0, 0), (-1, -1), 2.2),
                               ("LINEBELOW", (0, 0), (-1, -1), 0.3, LINE_SOFT)]))
    two = Table([[left, right]], colWidths=[225, 225])
    two.setStyle(TableStyle([("VALIGN", (0, 0), (-1, -1), "TOP"),
                             ("LEFTPADDING", (0, 0), (-1, -1), 0), ("TOPPADDING", (0, 0), (-1, -1), 0)]))
    s.append(Paragraph("Indeks kart (kolejność = ocena ogólna)", S["h3"]))
    s.append(two)
    s.append(PageBreak())

    # karty
    for idx, sk in enumerate(ordered, start=1):
        s.append(TOCTarget("%s — %s" % (sk["name"], sk["role"]), 2, "card-%s" % sk["key"]))
        s += skill_card(sk)   # karta kończy się już PageBreakiem

    # podsumowanie rozdzialu
    s.append(Paragraph("Czego brakuje w tych opisach", S["h2"]))
    s.append(Paragraph(
        "Dla pięciu skilli dokumentacja jest niepełna w sposób, który warto odnotować: <b>write-swift</b> nie podaje "
        "komend weryfikacyjnych ani wymagań narzędziowych (brak Xcode/swift test w treści), <b>animate-expo</b> wymaga "
        "wersji Reanimated 4 i worklets, ale nie precyzuje minimalnych wersji Expo, <b>pick-ui-library</b> nie wersjonuje "
        "swoich rekomendacji, <b>strony-www</b> i <b>web-quality</b> nie mają katalogu <font name='JetBrainsMono' size='8'>references/</font> "
        "mimo zalecenia w <font name='JetBrainsMono' size='8'>skills/README.md</font>, a <b>gestures</b> nie zawiera żadnych tabel "
        "wartości (wszystkie liczby są w prozie). Te luki zostały odnotowane w kartach, a nie uzupełnione domysłem.", S["body"]))
    return s


# ============================================================ 07 TOP 20
def ranking_top():
    s = []
    s.append(TOCTarget("Ranking TOP 20", 1, "s07"))
    s.append(ChapterMark("Ranking TOP 20"))
    s.append(SectionTitle("07", "Ranking TOP 20", "Ocena ogólna i uzasadnienie"))
    s.append(Paragraph(
        "Ranking obejmuje 20 z 23 skilli. Trzy pozostałe (<i>animate-expo</i> 5,4 · <i>write-swift</i> 4,8 · "
        "<i>animation-vocabulary</i> 5,5) nie weszły do zestawienia nie z powodu jakości, lecz dlatego, że "
        "w Twoim profilu pracy mają znikome zastosowanie — oceny odzwierciedlają dopasowanie do realiów, "
        "nie wartość skilla w oderwaniu od kontekstu.", S["body"]))
    s.append(spacer(4))
    s.append(figure("chart_top12.png", "Wykres 6. TOP 12 według oceny ogólnej (pełna dwudziestka w tabeli poniżej).", "W6"))
    s.append(spacer(6))
    rows = []
    for i, sk in enumerate(ordered[:20], start=1):
        best = max(CRIT_KEYS, key=lambda k: sk["scores"][k])
        rows.append([
            Paragraph("<font name='SpaceGrotesk-Bd' size='9' color='%s'>%s</font>" %
                      ("#00B894" if i <= 3 else "#5A6478", str(i)), S["td"]),
            Paragraph("<b>%s</b><br/><font size='6.1' color='#5A6478'>%s</font>" % (sk["name"], sk["category"]), S["td"]),
            Paragraph("<font name='Inter-Sb' size='8.4'>%.1f</font>" % sk["overall"], S["td_c"]),
            Paragraph(sk["why"][best], S["td"]),
            Paragraph(sk["examples"][0].replace("„", "").replace("”", "")[:96], S["td_m"]),
        ])
    s.append(PageBreak())
    s.append(Paragraph("Tabela TOP 20", S["h3"]))
    s.append(data_table(["#", "Skill", "Ocena", "Największa zaleta (najwyżej oceniane kryterium)", "Najlepsze zastosowanie"],
                        rows, [26, 102, 34, 204, 129], font_size=7.0, leading=9.6, pad=3.6))
    s.append(caption("Tabela 2. TOP 20 najwyżej ocenionych skilli z uzasadnieniem zalety i wskazaniem zastosowania.", "T2"))

    s.append(spacer(8))
    s.append(Paragraph("Dlaczego pierwsza trójka wygrywa", S["h2"]))
    for nm in ["animate", "strony-www", "emil-design-eng"]:
        sk = by[nm]
        s.append(Paragraph("<b>%s — %.1f/10.</b> %s" % (nm, sk["overall"], sk["why"]["przydatnosc"]), S["body"]))
    s.append(spacer(4))
    s.append(info_box(
        "Uwaga o metodzie rankingu",
        "Ocena ogólna to średnia ważona (rozdział 2), więc skill wąski, ale doskonały w swojej roli może wyprzedzić "
        "skill szeroki. Przykład: <i>web-deploy</i> (87 linii dokumentacji) zajmuje 6. miejsce, wyprzedzając "
        "<i>improve-animations</i> (304 linie), ponieważ rozwiązuje problem, który występuje przy każdym wdrożeniu, "
        "i robi to w sposób w pełni weryfikowalny komendami. Objętość dokumentacji nie jest kryterium oceny.", accent=BLUE))
    s.append(PageBreak())
    return s


# ============================================================ 08 RANKINGI TEMATYCZNE
def ranking_thematic():
    from data_extra import RANKINGS
    s = []
    s.append(TOCTarget("Rankingi tematyczne", 1, "s08"))
    s.append(ChapterMark("Rankingi tematyczne"))
    s.append(SectionTitle("08", "Rankingi tematyczne", "10 zestawień · uczciwe luki"))
    s.append(Paragraph(
        "Rankingi tematyczne nie są filtrem rankingu ogólnego — kolejność wynika z przydatności w danym zadaniu. "
        "Tam, gdzie w zestawie jest mniej niż 10 pasujących skilli, pokazano wszystkie dostępne i wyraźnie "
        "zaznaczono lukę. Nie uzupełniano list skillami spoza Twojego repozytorium — te znajdują się w rozdziale 11.", S["body"]))
    s.append(spacer(6))
    for idx, r in enumerate(RANKINGS, start=1):
        if r["ids"] is None:
            items = ordered[:20]
        else:
            items = [by[i] for i in r["ids"] if i in by]
        head = Paragraph(
            '<font name="Inter-Xb" size="7" color="#00B894">RANKING %d/10</font><br/>'
            '<font name="SpaceGrotesk-Bd" size="12.5" color="#0A1020">%s</font>' % (idx, r["title"]), S["small"])
        note = Paragraph('<font name="Inter" size="7" color="#5A6478">%s</font>' % r["note"], S["small"])
        rows = []
        for i, sk in enumerate(items, start=1):
            rows.append([Paragraph("<font name='Inter-Sb' size='7' color='#5A6478'>%d</font>" % i, S["td_c"]),
                         Paragraph("<b>%s</b>" % sk["name"], S["td"]),
                         Paragraph("%.1f" % sk["overall"], S["td_c"]),
                         Paragraph(sk["short"], S["td_m"])])
        n = len(rows)
        half = (n + 1) // 2
        def mk(part):
            t = Table(part, colWidths=[13, 94, 22, 109])
            t.setStyle(TableStyle([("VALIGN", (0, 0), (-1, -1), "TOP"),
                                   ("LEFTPADDING", (0, 0), (-1, -1), 0), ("RIGHTPADDING", (0, 0), (-1, -1), 3),
                                   ("TOPPADDING", (0, 0), (-1, -1), 1.5), ("BOTTOMPADDING", (0, 0), (-1, -1), 1.5),
                                   ("LINEBELOW", (0, 0), (-1, -1), 0.3, LINE_SOFT)]))
            return t
        lt = mk(rows[:half]); rtk = mk(rows[half:])
        two = Table([[lt, rtk]], colWidths=[242, 238])
        two.setStyle(TableStyle([("VALIGN", (0, 0), (-1, -1), "TOP"), ("LEFTPADDING", (0, 0), (-1, -1), 0),
                                 ("RIGHTPADDING", (0, 0), (-1, -1), 0), ("TOPPADDING", (0, 0), (-1, -1), 0)]))
        block = [head, Spacer(1, 2), note, Spacer(1, 4), two, Spacer(1, 9)]
        s.append(KeepTogether(block))
    s.append(PageBreak())
    return s
