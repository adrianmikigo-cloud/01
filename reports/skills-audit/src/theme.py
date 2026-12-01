# -*- coding: utf-8 -*-
"""Palette, typografia i rejestracja fontów dla raportu PDF."""
import os
from reportlab.lib import colors
from reportlab.lib.styles import ParagraphStyle
from reportlab.lib.enums import TA_LEFT, TA_CENTER, TA_JUSTIFY, TA_RIGHT
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.lib.fonts import addMapping

FONT_DIR = os.environ.get("FONT_DIR", "/tmp/fonts")

# ---------------------------------------------------------------- kolory
INK        = colors.HexColor("#0A1020")
INK_2      = colors.HexColor("#101A2E")
PANEL      = colors.HexColor("#16233B")
PAPER      = colors.HexColor("#FFFFFF")
PAPER_SOFT = colors.HexColor("#F6F7FA")
PAPER_TINT = colors.HexColor("#EEF1F7")
LINE       = colors.HexColor("#DDE2EB")
LINE_SOFT  = colors.HexColor("#EAEEF5")

TEXT       = colors.HexColor("#111827")
TEXT_MUTED = colors.HexColor("#5A6478")
TEXT_LIGHT = colors.HexColor("#C6CEDD")

TEAL       = colors.HexColor("#00B894")
TEAL_DARK  = colors.HexColor("#00846A")
BLUE       = colors.HexColor("#3D6BFF")
BLUE_SOFT  = colors.HexColor("#E8EEFF")
AMBER      = colors.HexColor("#F2A33C")
CORAL      = colors.HexColor("#F2543D")
VIOLET     = colors.HexColor("#7C5CFF")
SLATE      = colors.HexColor("#7C8798")

CAT_COLORS = {
    "Frontend":          colors.HexColor("#3D6BFF"),
    "UI/UX Design":      colors.HexColor("#7C5CFF"),
    "Web Development":   colors.HexColor("#00B894"),
    "AI Agents":         colors.HexColor("#F2A33C"),
    "GitHub & Git":      colors.HexColor("#F2543D"),
    "Other":             colors.HexColor("#7C8798"),
}
CAT_COLORS_HEX = {k: v.hexval().replace("0x", "#") for k, v in CAT_COLORS.items()}
CAT_ORDER = ["Frontend", "UI/UX Design", "Web Development", "AI Agents", "GitHub & Git", "Other"]

def cat_color(cat):
    return CAT_COLORS.get(cat, SLATE)

# ---------------------------------------------------------------- fonty
FONTS = {
    "body":    ("Inter",          "Inter-Regular.ttf"),
    "medium":  ("Inter-Md",       "Inter-Medium.ttf"),
    "semi":    ("Inter-Sb",       "Inter-SemiBold.ttf"),
    "bold":    ("Inter-Bd",       "Inter-Bold.ttf"),
    "xb":      ("Inter-Xb",       "Inter-ExtraBold.ttf"),
    "head":    ("SpaceGrotesk",   "SpaceGrotesk-Regular.ttf"),
    "head-md": ("SpaceGrotesk-Md","SpaceGrotesk-Medium.ttf"),
    "head-sb": ("SpaceGrotesk-Sb","SpaceGrotesk-SemiBold.ttf"),
    "head-bd": ("SpaceGrotesk-Bd","SpaceGrotesk-Bold.ttf"),
    "mono":    ("JetBrainsMono",  "JetBrainsMono-Regular.ttf"),
    "mono-md": ("JetBrainsMono-Md","JetBrainsMono-Medium.ttf"),
}

_registered = False

def register_fonts():
    global _registered
    if _registered:
        return
    for key, (name, fname) in FONTS.items():
        path = os.path.join(FONT_DIR, fname)
        if os.path.exists(path):
            pdfmetrics.registerFont(TTFont(name, path))
    addMapping("Inter", 0, 0, "Inter")
    addMapping("Inter", 1, 0, "Inter-Bd")
    addMapping("Inter", 0, 1, "Inter")
    addMapping("Inter", 1, 1, "Inter-Bd")
    addMapping("SpaceGrotesk", 0, 0, "SpaceGrotesk")
    addMapping("SpaceGrotesk", 1, 0, "SpaceGrotesk-Bd")
    _registered = True

# ---------------------------------------------------------------- siatka
PAGE_W, PAGE_H = 595.276, 841.890
M_LEFT, M_RIGHT = 50, 50
M_TOP, M_BOTTOM = 78, 58
CONTENT_W = PAGE_W - M_LEFT - M_RIGHT      # 495.28

def styles():
    register_fonts()
    s = {}
    s["cover_kicker"] = ParagraphStyle("cover_kicker", fontName="Inter-Xb", fontSize=9.5,
                                       leading=13, textColor=TEAL, charSpace=2.4)
    s["cover_title"] = ParagraphStyle("cover_title", fontName="SpaceGrotesk-Bd", fontSize=45,
                                      leading=47, textColor=colors.white)
    s["cover_sub"] = ParagraphStyle("cover_sub", fontName="Inter", fontSize=13.5, leading=20,
                                    textColor=TEXT_LIGHT)
    s["cover_meta"] = ParagraphStyle("cover_meta", fontName="Inter-Md", fontSize=8.6, leading=13,
                                     textColor=TEXT_LIGHT, charSpace=0.6)
    s["h1"] = ParagraphStyle("h1", fontName="SpaceGrotesk-Bd", fontSize=25, leading=29,
                             textColor=INK, spaceBefore=0, spaceAfter=6)
    s["h2"] = ParagraphStyle("h2", fontName="SpaceGrotesk-Sb", fontSize=14.5, leading=19,
                             textColor=INK, spaceBefore=14, spaceAfter=5)
    s["h3"] = ParagraphStyle("h3", fontName="Inter-Xb", fontSize=9.4, leading=13,
                             textColor=TEAL_DARK, charSpace=1.3, spaceBefore=9, spaceAfter=3)
    s["body"] = ParagraphStyle("body", fontName="Inter", fontSize=9.5, leading=15.2,
                               textColor=TEXT, alignment=TA_JUSTIFY, spaceAfter=6, charSpace=0.02)
    s["body_l"] = ParagraphStyle("body_l", parent=s["body"], alignment=TA_LEFT)
    s["lead"] = ParagraphStyle("lead", fontName="Inter", fontSize=11.2, leading=18,
                               textColor=colors.HexColor("#313B4E"), alignment=TA_LEFT, spaceAfter=8)
    s["small"] = ParagraphStyle("small", fontName="Inter", fontSize=8.2, leading=12.4,
                                textColor=TEXT_MUTED, alignment=TA_LEFT)
    s["small_j"] = ParagraphStyle("small_j", parent=s["small"], alignment=TA_JUSTIFY)
    s["bullet"] = ParagraphStyle("bullet", fontName="Inter", fontSize=9.3, leading=14.4,
                                 textColor=TEXT, leftIndent=12, bulletIndent=1,
                                 spaceAfter=3.2, alignment=TA_LEFT)
    s["bullet_s"] = ParagraphStyle("bullet_s", parent=s["bullet"], fontSize=8.7, leading=13.2,
                                   spaceAfter=2.4)
    s["bullet_teal"] = ParagraphStyle("bullet_teal", parent=s["bullet_s"], bulletFontName="Inter-Sb",
                                      bulletFontSize=6.4, bulletColor=TEAL_DARK, bulletIndent=0,
                                      leftIndent=11)
    s["bullet_blue"] = ParagraphStyle("bullet_blue", parent=s["bullet_teal"], bulletColor=BLUE)
    s["bullet_violet"] = ParagraphStyle("bullet_violet", parent=s["bullet_teal"], bulletColor=VIOLET)
    s["bullet_arrow"] = ParagraphStyle("bullet_arrow", parent=s["bullet_s"], bulletFontName="Inter",
                                       bulletFontSize=7.2, bulletColor=TEAL_DARK, bulletIndent=0, leftIndent=11)
    s["bullet_dot"] = ParagraphStyle("bullet_dot", parent=s["bullet_s"], bulletFontName="Inter-Sb",
                                     bulletFontSize=8, bulletColor=AMBER, bulletIndent=0, leftIndent=11)
    s["num"] = ParagraphStyle("num", fontName="Inter", fontSize=9.3, leading=14.2, textColor=TEXT,
                              leftIndent=16, bulletIndent=2, spaceAfter=3)
    s["code"] = ParagraphStyle("code", fontName="JetBrainsMono", fontSize=7.6, leading=11.4,
                               textColor=colors.HexColor("#DFF5EE"))
    s["code_light"] = ParagraphStyle("code_light", fontName="JetBrainsMono", fontSize=7.6,
                                     leading=11.6, textColor=colors.HexColor("#26324A"))
    s["cap"] = ParagraphStyle("cap", fontName="Inter", fontSize=7.6, leading=11,
                              textColor=TEXT_MUTED, spaceBefore=4)
    s["th"] = ParagraphStyle("th", fontName="Inter-Xb", fontSize=7.6, leading=10.4,
                             textColor=colors.white, charSpace=0.5)
    s["td"] = ParagraphStyle("td", fontName="Inter", fontSize=7.9, leading=11.4, textColor=TEXT)
    s["td_b"] = ParagraphStyle("td_b", parent=s["td"], fontName="Inter-Sb")
    s["td_m"] = ParagraphStyle("td_m", parent=s["td"], textColor=TEXT_MUTED)
    s["td_c"] = ParagraphStyle("td_c", parent=s["td"], alignment=TA_CENTER)
    s["td_r"] = ParagraphStyle("td_r", parent=s["td"], alignment=TA_RIGHT)
    s["chip"] = ParagraphStyle("chip", fontName="Inter-Xb", fontSize=6.9, leading=9,
                               textColor=colors.white, charSpace=0.7, alignment=TA_CENTER)
    s["kpi_num"] = ParagraphStyle("kpi_num", fontName="SpaceGrotesk-Bd", fontSize=21,
                                  leading=22, textColor=INK, alignment=TA_LEFT)
    s["kpi_lbl"] = ParagraphStyle("kpi_lbl", fontName="Inter-Sb", fontSize=7.1, leading=9.6,
                                  textColor=TEXT_MUTED, charSpace=0.6, alignment=TA_LEFT)
    s["kpi_num_d"] = ParagraphStyle("kpi_num_d", parent=s["kpi_num"], textColor=colors.white)
    s["kpi_lbl_d"] = ParagraphStyle("kpi_lbl_d", parent=s["kpi_lbl"], textColor=TEXT_LIGHT)
    s["toc1"] = ParagraphStyle("toc1", fontName="Inter-Sb", fontSize=10.5, leading=15,
                               textColor=INK)
    s["toc2"] = ParagraphStyle("toc2", fontName="Inter", fontSize=8.8, leading=13,
                               textColor=TEXT_MUTED, leftIndent=14)
    s["quote"] = ParagraphStyle("quote", fontName="SpaceGrotesk-Md", fontSize=11.5, leading=17,
                                textColor=INK, alignment=TA_LEFT, leftIndent=10, rightIndent=6)
    s["score_big"] = ParagraphStyle("score_big", fontName="SpaceGrotesk-Bd", fontSize=27,
                                    leading=26, textColor=colors.white, alignment=TA_CENTER)
    s["score_lbl"] = ParagraphStyle("score_lbl", fontName="Inter-Xb", fontSize=6.4, leading=8,
                                    textColor=TEXT_LIGHT, alignment=TA_CENTER, charSpace=1.2)
    s["link"] = ParagraphStyle("link", fontName="Inter", fontSize=8.2, leading=12.6,
                               textColor=BLUE)
    return s

S = styles()
