# -*- coding: utf-8 -*-
"""Silnik layoutu: siatka, nagłówki, stopki, komponenty (KPI, karty, tabele, diagramy)."""
import os
from reportlab.lib import colors
from reportlab.lib.units import mm
from reportlab.lib.styles import ParagraphStyle
from reportlab.lib.enums import TA_CENTER, TA_LEFT, TA_RIGHT
from reportlab.platypus import (BaseDocTemplate, PageTemplate, Frame, Paragraph, Spacer, Table,
                                TableStyle, KeepTogether, Flowable, PageBreak, NextPageTemplate)
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfgen import canvas

from theme import *   # noqa
from theme import S, PAGE_W, PAGE_H, M_LEFT, M_RIGHT, M_TOP, M_BOTTOM, CONTENT_W

# ------------------------------------------------------------------ dokument
class Doc(BaseDocTemplate):
    def __init__(self, path, **kw):
        BaseDocTemplate.__init__(self, path, pagesize=(PAGE_W, PAGE_H),
                                 leftMargin=M_LEFT, rightMargin=M_RIGHT,
                                 topMargin=M_TOP, bottomMargin=M_BOTTOM,
                                 title="GitHub AI Skills Audit Report 2026",
                                 author="Arena.ai Agent Mode — zespół audytu",
                                 subject="Pełny audyt skilli AI na GitHubie",
                                 keywords="agent skills, GITHUB, audyt, PDF, raport, 2026",
                                 **kw)
        frame = Frame(M_LEFT, M_BOTTOM, CONTENT_W, PAGE_H - M_TOP - M_BOTTOM, id="body",
                      leftPadding=0, rightPadding=0, topPadding=0, bottomPadding=0)
        cover = Frame(0, 0, PAGE_W, PAGE_H, id="cover", leftPadding=M_LEFT, rightPadding=M_RIGHT,
                      topPadding=0, bottomPadding=0)
        self.addPageTemplates([
            PageTemplate(id="cover", frames=[cover], onPage=draw_cover_bg),
            PageTemplate(id="body", frames=[frame], onPage=draw_body_chrome),
            PageTemplate(id="divider", frames=[frame], onPage=draw_divider_bg),
        ])
        self.chapter = ""
        self.toc_entries = []      # (level, title, page)
        self.header_map = {}       # page -> chapter title (2. przebieg)
        self.record_headers = False
        self._sect = None

    def afterFlowable(self, flowable):
        if isinstance(flowable, ChapterMark):
            self.chapter = flowable.title
            return
        if isinstance(flowable, SectionTitle):
            # nagłówek strony wiążemy z tytułem, który faktycznie na niej stoi
            self.chapter = flowable.title
            if self.record_headers and self.page not in self.header_map:
                self.header_map[self.page] = flowable.title
        if isinstance(flowable, TOCTarget):
            self.toc_entries.append((flowable.level, flowable.title, self.page, flowable.key))
            self.canv.bookmarkPage(flowable.key)
            if flowable.level == 1:
                self.canv.addOutlineEntry(flowable.title, flowable.key, level=0, closed=False)
            else:
                self.canv.addOutlineEntry(flowable.title, flowable.key, level=1, closed=True)


class ChapterMark(Flowable):
    def __init__(self, title):
        Flowable.__init__(self); self.title = title; self.width = 0; self.height = 0
    def draw(self):
        pass


class TOCTarget(Flowable):
    def __init__(self, title, level=1, key=None):
        Flowable.__init__(self)
        self.title = title; self.level = level
        self.key = key or ("sec-%d" % abs(hash(title)))
        self.width = 0; self.height = 0
    def draw(self):
        pass


# ------------------------------------------------------------------ tło stron
def draw_cover_bg(canv, doc):
    canv.saveState()
    canv.setFillColor(INK)
    canv.rect(0, 0, PAGE_W, PAGE_H, stroke=0, fill=1)
    # siatka
    canv.setStrokeColor(colors.HexColor("#1B2A45"))
    canv.setLineWidth(0.4)
    for x in range(0, int(PAGE_W) + 1, 24):
        canv.line(x, 0, x, PAGE_H)
    for y in range(0, int(PAGE_H) + 1, 24):
        canv.line(0, y, PAGE_W, y)
    # poświaty
    from reportlab.pdfbase.pdfdoc import PDFObject
    canv.setFillColor(colors.HexColor("#12213A"))
    canv.circle(PAGE_W - 40, PAGE_H - 60, 150, stroke=0, fill=1)
    canv.setFillColor(colors.HexColor("#0E1B30"))
    canv.circle(30, 90, 120, stroke=0, fill=1)
    canv.setStrokeColor(TEAL)
    canv.setLineWidth(1.2)
    canv.line(0, 0, PAGE_W, 0)
    canv.restoreState()


def draw_divider_bg(canv, doc):
    canv.saveState()
    canv.setFillColor(INK)
    canv.rect(0, 0, PAGE_W, PAGE_H, stroke=0, fill=1)
    canv.setStrokeColor(colors.HexColor("#1B2A45"))
    canv.setLineWidth(0.4)
    for y in range(0, int(PAGE_H) + 1, 24):
        canv.line(0, y, PAGE_W, y)
    canv.setFillColor(colors.HexColor("#101C31"))
    canv.circle(PAGE_W - 20, PAGE_H - 120, 130, stroke=0, fill=1)
    canv.restoreState()


def draw_body_chrome(canv, doc):
    canv.saveState()
    page = canv.getPageNumber()
    # nagłówek
    canv.setFont("Inter-Sb", 6.8)
    canv.setFillColor(TEXT_MUTED)
    canv.drawString(M_LEFT, PAGE_H - 40, "GITHUB AI SKILLS AUDIT  ·  RAPORT 2026")
    canv.setFont("Inter", 6.8)
    hdr = doc.header_map.get(page) or doc.chapter
    canv.drawRightString(PAGE_W - M_RIGHT, PAGE_H - 40, hdr[:70].upper())
    canv.setStrokeColor(LINE)
    canv.setLineWidth(0.6)
    canv.line(M_LEFT, PAGE_H - 47, PAGE_W - M_RIGHT, PAGE_H - 47)
    # stopka
    canv.line(M_LEFT, M_BOTTOM - 20, PAGE_W - M_RIGHT, M_BOTTOM - 20)
    canv.setFont("Inter", 6.6)
    canv.setFillColor(TEXT_MUTED)
    canv.drawString(M_LEFT, M_BOTTOM - 32, "adrianmikigo-cloud  ·  audyt wykonany w Arena.ai Agent Mode  ·  1 grudnia 2026")
    canv.setFont("Inter-Sb", 7.6)
    canv.setFillColor(INK)
    canv.drawRightString(PAGE_W - M_RIGHT, M_BOTTOM - 32, "%02d" % page)
    canv.restoreState()


# ------------------------------------------------------------------ komponenty
class Rule(Flowable):
    def __init__(self, w=None, color=LINE, thickness=0.7, space=6):
        Flowable.__init__(self); self.w = w; self.color = color
        self.thickness = thickness; self.space = space
    def wrap(self, aw, ah):
        self.width = self.w or aw; self.height = self.thickness + self.space
        return self.width, self.height
    def draw(self):
        self.canv.setStrokeColor(self.color); self.canv.setLineWidth(self.thickness)
        self.canv.line(0, self.space, self.width, self.space)


class Chip(Flowable):
    """Kolorowy „chip” z etykietą."""
    def __init__(self, text, bg, fg=colors.white, pad=5, fs=6.9):
        Flowable.__init__(self); self.text = text; self.bg = bg; self.fg = fg
        self.padx = pad; self.fs = fs
        self.width = pdfmetrics.stringWidth(text, "Inter-Xb", fs) + 2 * pad
        self.height = fs + 4.4
    def draw(self):
        c = self.canv
        c.setFillColor(self.bg)
        c.roundRect(0, 0, self.width, self.height, 2.2, stroke=0, fill=1)
        c.setFillColor(self.fg)
        c.setFont("Inter-Xb", self.fs)
        c.drawString(self.padx, 2.0, self.text)


class SectionTitle(Flowable):
    """Nagłówek rozdziału z numerem, tytułem i linią."""
    def __init__(self, number, title, kicker=None, color=TEAL):
        Flowable.__init__(self)
        self.number = number; self.title = title; self.kicker = kicker; self.color = color
    def wrap(self, aw, ah):
        self.width = aw
        self.height = 74 if self.kicker else 60
        return self.width, self.height
    def draw(self):
        c = self.canv
        c.setFillColor(self.color)
        c.setFont("Inter-Xb", 8)
        c.drawString(0, self.height - 12, "ROZDZIAŁ %s" % self.number)
        if self.kicker:
            c.setFillColor(TEXT_MUTED)
            c.setFont("Inter", 7.6)
            c.drawString(pdfmetrics.stringWidth("ROZDZIAŁ %s" % self.number, "Inter-Xb", 8) + 8,
                         self.height - 12, self.kicker)
        c.setFillColor(INK)
        c.setFont("SpaceGrotesk-Bd", 24)
        c.drawString(0, self.height - 40, self.title)
        c.setStrokeColor(self.color); c.setLineWidth(2.2)
        c.line(0, self.height - 50, 46, self.height - 50)
        c.setStrokeColor(LINE); c.setLineWidth(0.7)
        c.line(46, self.height - 50, self.width, self.height - 50)


def kpi_row(items, dark=False, height=52):
    """items: [(liczba, etykieta)]"""
    n = len(items)
    gap = 7
    w = (CONTENT_W - gap * (n - 1)) / n
    data = []
    row = []
    for num, lbl in items:
        st_n = S["kpi_num_d"] if dark else S["kpi_num"]
        st_l = S["kpi_lbl_d"] if dark else S["kpi_lbl"]
        cell = Table([[Paragraph(str(num), st_n)], [Paragraph(lbl.upper(), st_l)]],
                     colWidths=[w - 14])
        cell.setStyle(TableStyle([
            ("LEFTPADDING", (0, 0), (-1, -1), 0), ("RIGHTPADDING", (0, 0), (-1, -1), 0),
            ("TOPPADDING", (0, 0), (-1, -1), 0), ("BOTTOMPADDING", (0, 0), (-1, -1), 1),
            ("VALIGN", (0, 0), (-1, -1), "TOP"),
        ]))
        row.append(cell)
    t = Table([row], colWidths=[w] * n)
    style = [
        ("VALIGN", (0, 0), (-1, -1), "MIDDLE"),
        ("LEFTPADDING", (0, 0), (-1, -1), 9), ("RIGHTPADDING", (0, 0), (-1, -1), 5),
        ("TOPPADDING", (0, 0), (-1, -1), 7), ("BOTTOMPADDING", (0, 0), (-1, -1), 7),
        ("BOX", (0, 0), (0, 0), 0, colors.white),
    ]
    if dark:
        style.append(("BACKGROUND", (0, 0), (-1, -1), INK))
    else:
        for i in range(n):
            style.append(("BACKGROUND", (i, 0), (i, 0), PAPER_SOFT))
            style.append(("LINEBEFORE", (i, 0), (i, 0), 2.0, TEAL))
    t.setStyle(TableStyle(style))
    return t


class Panel(Flowable):
    """Panel z tłem, opcjonalnym paskiem akcentu i wieloma blokami tekstu."""
    def __init__(self, blocks, bg=PAPER_SOFT, bar=None, pad=10, radius=3):
        Flowable.__init__(self)
        self.blocks = blocks  # list of (Paragraph|flowable, spacing)
        self.bg = bg; self.bar = bar; self.pad = pad; self.radius = radius
    def wrap(self, aw, ah):
        self.width = aw
        inner = aw - 2 * self.pad - (4 if self.bar else 0)
        h = 0
        for b, sp in self.blocks:
            _, bh = b.wrap(inner, ah)
            h += bh + sp
        self.inner = inner
        self.height = h + 2 * self.pad
        return self.width, self.height
    def draw(self):
        c = self.canv
        c.setFillColor(self.bg)
        c.roundRect(0, 0, self.width, self.height, self.radius, stroke=0, fill=1)
        if self.bar:
            c.setFillColor(self.bar)
            c.roundRect(0, 0, 3.2, self.height, 1.6, stroke=0, fill=1)
        y = self.height - self.pad
        x = self.pad + (5 if self.bar else 0)
        for b, sp in self.blocks:
            _, bh = b.wrap(self.inner, self.height)
            b.drawOn(c, x, y - bh)
            y -= bh + sp


def info_box(title, body, accent=TEAL, bg=PAPER_SOFT, icon="!"):
    blocks = []
    t = Table([[Paragraph('<font name="Inter-Xb" size="8" color="%s">%s</font>' %
                          (accent.hexval().replace("0x", "#"), title.upper()), S["small"]),
               ]], colWidths=[CONTENT_W - 30])
    blocks.append((Paragraph('<font name="Inter-Xb" size="7.6" color="%s">%s</font>' %
                             (accent.hexval().replace("0x", "#"), title.upper()), S["small"]), 3))
    blocks.append((Paragraph(body, S["small_j"]), 0))
    return Panel(blocks, bg=bg, bar=accent, pad=9)


def data_table(header, rows, widths, header_bg=INK, zebra=True, font_size=7.9,
               align_center_cols=(), valign="TOP", row_colors=None, header_fs=7.6,
               pad=4.2, leading=11.0):
    th = ParagraphStyle("thx", parent=S["th"], fontSize=header_fs)
    td = ParagraphStyle("tdx", parent=S["td"], fontSize=font_size, leading=leading)
    data = [[Paragraph(h, th) for h in header]]
    for r in rows:
        data.append([c if isinstance(c, Flowable) else Paragraph(str(c), td) for c in r])
    t = Table(data, colWidths=widths, repeatRows=1)
    style = [
        ("BACKGROUND", (0, 0), (-1, 0), header_bg),
        ("TEXTCOLOR", (0, 0), (-1, 0), colors.white),
        ("VALIGN", (0, 0), (-1, -1), valign),
        ("TOPPADDING", (0, 0), (-1, -1), pad),
        ("BOTTOMPADDING", (0, 0), (-1, -1), pad),
        ("LEFTPADDING", (0, 0), (-1, -1), 4.6),
        ("RIGHTPADDING", (0, 0), (-1, -1), 4.6),
        ("LINEBELOW", (0, 0), (-1, -1), 0.45, LINE),
        ("LINEBELOW", (0, 0), (-1, 0), 0, colors.white),
    ]
    if zebra:
        for i in range(1, len(data)):
            if i % 2 == 0:
                style.append(("BACKGROUND", (0, i), (-1, i), PAPER_SOFT))
    if row_colors:
        for i, col in row_colors.items():
            style.append(("BACKGROUND", (0, i), (-1, i), col))
    t.setStyle(TableStyle(style))
    return t


def bullets(items, style=None, bullet="—", color=None):
    style = style or S["bullet"]
    out = []
    for it in items:
        out.append(Paragraph(it, style, bulletText=bullet))
    return out


def numbered(items, style=None):
    style = style or S["num"]
    return [Paragraph(t, style, bulletText="%d." % (i + 1)) for i, t in enumerate(items)]


def code_block(text, dark=True, bg=None, pad=8):
    st = S["code"] if dark else S["code_light"]
    lines = text.rstrip("\n").split("\n")
    para = Paragraph("<br/>".join(l.replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;")
                                 .replace(" ", "&nbsp;") or "&nbsp;" for l in lines), st)
    inner_w = CONTENT_W - 2 * pad - 4
    t = Table([[para]], colWidths=[CONTENT_W])
    t.setStyle(TableStyle([
        ("BACKGROUND", (0, 0), (-1, -1), bg or (INK_2 if dark else PAPER_TINT)),
        ("LEFTPADDING", (0, 0), (-1, -1), pad + 4),
        ("RIGHTPADDING", (0, 0), (-1, -1), pad),
        ("TOPPADDING", (0, 0), (-1, -1), pad),
        ("BOTTOMPADDING", (0, 0), (-1, -1), pad),
        ("LINEBEFORE", (0, 0), (0, -1), 2, TEAL if dark else BLUE),
    ]))
    return t


def caption(text, num=None):
    prefix = ('<font name="Inter-Sb" color="#5A6478">%s</font>  ' % num) if num else ""
    return Paragraph(prefix + text, S["cap"])


def spacer(h=6):
    return Spacer(1, h)
