# -*- coding: utf-8 -*-
"""Build finalnego raportu: dwa przebiegi (spis treści z prawdziwymi numerami stron)."""
import os, sys, shutil
from reportlab.platypus import NextPageTemplate, PageBreak

from layout import Doc
from theme import S
import report_p1 as P1
import report_p2 as P2
import report_p3 as P3
import report_p4 as P4

OUT_DIR = os.environ.get("OUT_DIR", "/home/user/01/reports/skills-audit")
FINAL = os.path.join(OUT_DIR, "GITHUB_AI_SKILLS_AUDIT_REPORT_2026.pdf")


CARD_LIST = []          # (key, tytuł, strona) — wypełniane po 1. przebiegu
CARD_PAGE = {}          # nazwa skilla -> strona karty


def assemble(pages=None, second_pass=False):
    pages = pages or {}
    import report_p1
    report_p1.CARD_LIST[:] = CARD_LIST
    report_p1.CARD_PAGE.clear()
    report_p1.CARD_PAGE.update(CARD_PAGE)
    story = []
    story += P1.cover()
    story += P1.toc(pages)
    story += P1.summary()
    story += P1.methodology()
    story += P1.repositories()
    story += P1.catalog()
    story += P1.categories()
    story += P2.details()
    story += P2.ranking_top()
    story += P2.ranking_thematic()
    story += P3.collaboration()
    story += P3.sets()
    story += P3.gaps()
    story += P3.recommendations()
    story += P4.prompts()
    story += P4.summary_end()
    story += P4.sources()
    story += P4.appendix()
    return story


def build(path, pages=None, second_pass=False, headers=None):
    doc = Doc(path)
    doc.record_headers = second_pass
    if headers:
        doc.header_map = dict(headers)
    doc.build(assemble(pages, second_pass))
    return doc


def main():
    tmp1 = "/tmp/_pass1.pdf"
    print("przebieg 1…")
    d1 = build(tmp1)
    # zbierz numery stron rozdziałów
    pages = {}
    for lvl, title, page, key in d1.toc_entries:
        if lvl == 1:
            pages.setdefault(_keynum(title), page)
        if key.startswith("card-"):
            CARD_LIST.append((key, title, page))
            CARD_PAGE[title.split(" — ")[0]] = page
    print("  stron:", d1.page, "| wpisy TOC:", len(d1.toc_entries), "| kart:", len(CARD_LIST))
    print("przebieg 2 (nagłówki stron)…")
    d2 = build("/tmp/_pass2.pdf", pages, second_pass=True)
    print("  stron:", d2.page, "| wpisów nagłówków:", len(d2.header_map))
    print("przebieg 3 (finalny)…")
    d3 = build(FINAL, pages, second_pass=False, headers=d2.header_map)
    print("  stron:", d3.page, "| plik:", FINAL)
    return d3, pages


def _keynum(title):
    m = {
        "Spis treści": "00", "Streszczenie wykonawcze": "01", "Metodologia audytu": "02",
        "Przeanalizowane repozytoria": "03", "Pełny katalog skilli": "04",
        "Kategorie i specjalizacje": "05", "Szczegółowe opisy skilli": "06",
        "Ranking TOP 20": "07", "Rankingi tematyczne": "08",
        "Analiza współpracy między skillami": "09", "Gotowe zestawy do automatyzacji": "10",
        "Brakujące skille": "11", "Rekomendacje instalacji": "12",
        "Przykładowe prompty dla Arena AI": "13", "Podsumowanie": "14",
        "Źródła i linki": "15", "Aneks": "A1",
    }
    return m.get(title, title)


if __name__ == "__main__":
    main()
