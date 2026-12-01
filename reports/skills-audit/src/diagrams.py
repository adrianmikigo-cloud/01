# -*- coding: utf-8 -*-
"""Diagramy wektorowe: przepływy pracy, architektura, koło kategorii."""
from reportlab.lib import colors
from reportlab.lib.styles import ParagraphStyle
from reportlab.platypus import Flowable, Paragraph, Table, TableStyle
from reportlab.pdfbase import pdfmetrics

from theme import *   # noqa
from layout import CONTENT_W

def _fit(text, font, size, maxw):
    if pdfmetrics.stringWidth(text, font, size) <= maxw:
        return size
    while size > 5:
        size -= 0.3
        if pdfmetrics.stringWidth(text, font, size) <= maxw:
            return size
    return size


class FlowDiagram(Flowable):
    """Pionowy albo poziomy przepływ etapów z numerami.

    steps: [(label, sublabel)]
    """
    def __init__(self, steps, direction="v", node_h=30, gap=9, accent=TEAL, numbered=True,
                 label_size=7.6, sub_size=6.4):
        Flowable.__init__(self)
        self.steps = steps; self.direction = direction; self.node_h = node_h
        self.gap = gap; self.accent = accent; self._numbered = numbered
        self.label_size = label_size; self.sub_size = sub_size
    def wrap(self, aw, ah):
        self.width = aw
        if self.direction == "v":
            self.height = len(self.steps) * self.node_h + (len(self.steps) - 1) * self.gap
        else:
            self.height = self.node_h + 12
        return self.width, self.height
    def draw(self):
        self.numbered = self._numbered
        c = self.canv
        if self.direction == "v":
            y = self.height
            for i, (lab, sub) in enumerate(self.steps):
                y -= self.node_h
                self._node(c, 0, y, self.width, self.node_h, i + 1, lab, sub)
                if i < len(self.steps) - 1:
                    cy = y
                    c.setStrokeColor(colors.HexColor("#B9C4D6")); c.setLineWidth(1)
                    c.line(self.width / 2, cy - 1, self.width / 2, cy - self.gap + 1)
                    c.setFillColor(colors.HexColor("#B9C4D6"))
                    p = c.beginPath()
                    p.moveTo(self.width / 2 - 2.2, cy - self.gap + 4.5)
                    p.lineTo(self.width / 2 + 2.2, cy - self.gap + 4.5)
                    p.lineTo(self.width / 2, cy - self.gap + 0.8)
                    p.close(); c.drawPath(p, stroke=0, fill=1)
                y -= self.gap
        else:
            n = len(self.steps)
            gap = 16
            w = (self.width - gap * (n - 1)) / n
            for i, (lab, sub) in enumerate(self.steps):
                x = i * (w + gap)
                self._node(c, x, 0, w, self.node_h, i + 1, lab, sub, compact=True)
                if i < n - 1:
                    cy = self.node_h / 2
                    c.setStrokeColor(colors.HexColor("#B9C4D6")); c.setLineWidth(1)
                    c.line(x + w + 3, cy, x + w + gap - 3, cy)
                    c.setFillColor(colors.HexColor("#B9C4D6"))
                    p = c.beginPath()
                    p.moveTo(x + w + gap - 3, cy + 2.2)
                    p.lineTo(x + w + gap - 3, cy - 2.2)
                    p.lineTo(x + w + gap + 0.5, cy)
                    p.close(); c.drawPath(p, stroke=0, fill=1)
    def _node(self, c, x, y, w, h, num, lab, sub, compact=False):
        c.setFillColor(PAPER_SOFT)
        c.setStrokeColor(LINE); c.setLineWidth(0.6)
        c.roundRect(x, y, w, h, 2.4, stroke=1, fill=1)
        c.setFillColor(self.accent)
        c.roundRect(x, y, 2.6, h, 1.2, stroke=0, fill=1)
        tx = x + 8
        if self.numbered:
            c.setFillColor(INK)
            c.setFont("SpaceGrotesk-Bd", 9)
            c.drawString(tx, y + h / 2 - 3.2, "%02d" % num)
            tx = x + 24
        if sub:
            c.setFillColor(INK)
            c.setFont("Inter-Sb", _fit(lab, "Inter-Sb", self.label_size, w - (tx - x) - 6))
            c.drawString(tx, y + h / 2 + 1.2, lab)
            c.setFillColor(TEXT_MUTED)
            c.setFont("Inter", _fit(sub, "Inter", self.sub_size, w - (tx - x) - 6))
            c.drawString(tx, y + h / 2 - 7.4, sub)
        else:
            c.setFillColor(INK)
            c.setFont("Inter-Sb", _fit(lab, "Inter-Sb", self.label_size, w - (tx - x) - 6))
            c.drawString(tx, y + h / 2 - 2.6, lab)


class ComboDiagram(Flowable):
    """Diagram zestawu: skille w sekwencji z wejściem i wyjściem.

    steps: [(skill, rola)]
    """
    def __init__(self, steps, result, accent=TEAL):
        Flowable.__init__(self)
        self.steps = steps; self.result = result; self.accent = accent
    def wrap(self, aw, ah):
        self.width = aw
        self.node_h = 26
        self.gap = 6
        self.height = len(self.steps) * (self.node_h + self.gap) + 30
        return self.width, self.height
    def draw(self):
        c = self.canv
        y = self.height - self.node_h
        for i, (skill, rola) in enumerate(self.steps):
            c.setFillColor(PAPER_SOFT); c.setStrokeColor(LINE); c.setLineWidth(0.55)
            c.roundRect(0, y, self.width, self.node_h, 2.2, stroke=1, fill=1)
            c.setFillColor(self.accent)
            c.roundRect(0, y, 2.6, self.node_h, 1.2, stroke=0, fill=1)
            c.setFillColor(INK); c.setFont("SpaceGrotesk-Bd", 7.4)
            c.drawString(10, y + self.node_h / 2 - 2.4, "%02d" % (i + 1))
            c.setFont("Inter-Bd", _fit(skill, "Inter-Bd", 7.8, self.width * 0.32))
            c.setFillColor(TEAL_DARK if self.accent == TEAL else BLUE)
            c.drawString(26, y + self.node_h / 2 - 2.6, skill)
            c.setFillColor(TEXT_MUTED)
            c.setFont("Inter", _fit(rola, "Inter", 7.0, self.width - 26 -
                                    pdfmetrics.stringWidth(skill, "Inter-Bd", 7.8) - 14))
            c.drawString(26 + pdfmetrics.stringWidth(skill, "Inter-Bd", 7.8) + 8,
                         y + self.node_h / 2 - 2.4, rola)
            y -= self.node_h + self.gap
        # wynik
        c.setFillColor(TEAL)
        c.roundRect(0, 0, self.width, 20, 2.2, stroke=0, fill=1)
        c.setFillColor(colors.white)
        c.setFont("Inter-Xb", 7.4)
        c.drawString(9, 7, "REZULTAT")
        c.setFont("Inter-Md", _fit(self.result, "Inter-Md", 7.4, self.width - 80))
        c.drawString(62, 7, self.result)


class CategoryWheel(Flowable):
    """Wizualizacja kategorii jako pasek proporcjonalny + legenda."""
    def __init__(self, counts, order, colors_map):
        Flowable.__init__(self)
        self.counts = counts; self.order = order; self.colors = colors_map
    def wrap(self, aw, ah):
        self.width = aw
        self.height = 58
        return self.width, self.height
    def draw(self):
        c = self.canv
        total = sum(self.counts.values())
        x = 0
        for cat in self.order:
            v = self.counts.get(cat, 0)
            if not v:
                continue
            w = self.width * v / total
            c.setFillColor(self.colors[cat])
            c.rect(x, self.height - 26, w - 1.5, 18, stroke=0, fill=1)
            c.setFillColor(colors.white)
            c.setFont("SpaceGrotesk-Bd", 9)
            c.drawString(x + 6, self.height - 21, str(v))
            x += w
        # legenda
        lx = 0; ly = 12
        for cat in self.order:
            v = self.counts.get(cat, 0)
            if not v:
                continue
            c.setFillColor(self.colors[cat])
            c.rect(lx, ly + 2.4, 6, 6, stroke=0, fill=1)
            c.setFillColor(TEXT_MUTED)
            c.setFont("Inter-Md", 6.6)
            label = "%s (%d)" % (cat, v)
            c.drawString(lx + 9, ly + 3.4, label)
            lx += pdfmetrics.stringWidth(label, "Inter-Md", 6.6) + 24


class MatrixDiagram(Flowable):
    """Macierz 2×2: osie + etykiety ćwiartek."""
    def __init__(self, quads, xlab, ylab, size=None):
        Flowable.__init__(self)
        self.quads = quads; self.xlab = xlab; self.ylab = ylab
    def wrap(self, aw, ah):
        self.width = aw; self.height = 190
        return self.width, self.height
    def draw(self):
        c = self.canv
        w, h = self.width - 26, self.height - 30
        ox, oy = 26, 24
        c.setStrokeColor(LINE); c.setLineWidth(0.8)
        c.line(ox, oy, ox + w, oy); c.line(ox, oy, ox, oy + h)
        c.setLineDash(3, 3)
        c.line(ox + w / 2, oy, ox + w / 2, oy + h)
        c.line(ox, oy + h / 2, ox + w, oy + h / 2)
        c.setLineDash([])
        pos = {(0, 1): (ox + 8, oy + h / 2 + 8), (1, 1): (ox + w / 2 + 8, oy + h / 2 + 8),
               (0, 0): (ox + 8, oy + 8), (1, 0): (ox + w / 2 + 8, oy + 8)}
        for (qx, qy), (title, body, col) in self.quads.items():
            x, y = pos[(qx, qy)]
            c.setFillColor(col)
            c.setFont("Inter-Xb", 7)
            c.drawString(x, y + 30, title)
            c.setFillColor(TEXT_MUTED)
            c.setFont("Inter", 6.6)
            for i, line in enumerate(body.split("|")):
                c.drawString(x, y + 21 - i * 8.5, line)
        c.setFillColor(TEXT_MUTED); c.setFont("Inter-Md", 6.6)
        c.drawCentredString(ox + w / 2, 8, self.xlab)
        c.saveState(); c.translate(8, oy + h / 2); c.rotate(90)
        c.drawCentredString(0, 0, self.ylab); c.restoreState()
