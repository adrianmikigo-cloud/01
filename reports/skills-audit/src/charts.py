# -*- coding: utf-8 -*-
"""Wykresy do raportu — matplotlib, paleta spójna z resztą publikacji."""
import os, collections
import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
from matplotlib import font_manager as fm
from matplotlib.patches import Rectangle, Circle
import numpy as np

from skills_b import SKILLS, WEIGHTS, CRIT_LABELS
from theme import CAT_COLORS_HEX as CH, CAT_ORDER

OUT = os.environ.get("CHART_DIR", "/tmp/charts")
os.makedirs(OUT, exist_ok=True)

INK = "#0A1020"; TEXT = "#111827"; MUTED = "#5A6478"; LINE = "#DDE2EB"
TEAL = "#00B894"; BLUE = "#3D6BFF"; AMBER = "#F2A33C"; CORAL = "#F2543D"; VIOLET = "#7C5CFF"

for f in ["Inter-Regular.ttf", "Inter-Medium.ttf", "Inter-SemiBold.ttf", "Inter-Bold.ttf"]:
    p = os.path.join("/tmp/fonts", f)
    if os.path.exists(p):
        fm.fontManager.addfont(p)
plt.rcParams.update({
    "font.family": "Inter",
    "font.size": 9,
    "axes.edgecolor": LINE,
    "axes.labelcolor": MUTED,
    "text.color": TEXT,
    "xtick.color": MUTED,
    "ytick.color": MUTED,
    "axes.titlecolor": INK,
    "savefig.dpi": 200,
    "figure.facecolor": "white",
    "axes.facecolor": "white",
})

def _clean(ax, grid="y", spines=("top", "right")):
    for s in spines:
        ax.spines[s].set_visible(False)
    if grid:
        ax.grid(axis=grid, color="#EDF0F5", linewidth=0.8)
        ax.set_axisbelow(True)
    ax.tick_params(length=0)

def save(fig, name):
    path = os.path.join(OUT, name)
    fig.savefig(path, bbox_inches="tight", pad_inches=0.12, facecolor="white")
    plt.close(fig)
    return path

# ---------------------------------------------------------------- 1. kategorie
def chart_categories():
    cnt = collections.Counter(s["category"] for s in SKILLS)
    cats = [c for c in CAT_ORDER if cnt.get(c)]
    vals = [cnt[c] for c in cats]
    fig, ax = plt.subplots(figsize=(6.6, 2.5))
    y = np.arange(len(cats))[::-1]
    bars = ax.barh(y, vals, height=0.58, color=[CH[c] for c in cats], zorder=3)
    for yi, v in zip(y, vals):
        ax.text(v + 0.12, yi, str(v), va="center", ha="left", fontsize=10, fontweight="bold", color=INK)
    ax.set_yticks(y); ax.set_yticklabels(cats, fontsize=9)
    ax.set_xlim(0, max(vals) + 1.1)
    ax.set_xlabel("Liczba skilli")
    _clean(ax, grid="x")
    ax.set_title("Liczba skilli według kategorii głównej", loc="left", fontsize=11, fontweight="bold", pad=10)
    return save(fig, "chart_categories.png")

# ---------------------------------------------------------------- 2. średnia ocena
def chart_category_scores():
    d = collections.defaultdict(list)
    for s in SKILLS:
        d[s["category"]].append(s["overall"])
    cats = [c for c in CAT_ORDER if d.get(c)]
    avg = [sum(d[c]) / len(d[c]) for c in cats]
    mx = [max(d[c]) for c in cats]
    fig, ax = plt.subplots(figsize=(6.6, 2.6))
    x = np.arange(len(cats)); w = 0.36
    ax.bar(x - w/2, avg, w, color=[CH[c] for c in cats], zorder=3, label="średnia kategorii")
    ax.bar(x + w/2, mx, w, color="#C9D2E0", zorder=3, label="najlepszy skill")
    for xi, a, b in zip(x, avg, mx):
        ax.text(xi - w/2, a + 0.12, f"{a:.1f}", ha="center", fontsize=8.4, color=INK, fontweight="bold")
        ax.text(xi + w/2, b + 0.12, f"{b:.1f}", ha="center", fontsize=8.4, color=MUTED)
    ax.set_xticks(x); ax.set_xticklabels([c.replace(" ", "\n") for c in cats], fontsize=8.4)
    ax.set_ylim(0, 10); ax.set_ylabel("Ocena ogólna (0–10)")
    ax.legend(frameon=False, fontsize=8, loc="upper right", ncol=2)
    _clean(ax)
    ax.set_title("Średnia ocena kategorii na tle najlepszego skilla", loc="left", fontsize=11, fontweight="bold", pad=10)
    return save(fig, "chart_cat_scores.png")

# ---------------------------------------------------------------- 3. rozkład
def chart_distribution():
    vals = sorted(s["overall"] for s in SKILLS)
    buckets = [(4.0, 5.0), (5.0, 6.0), (6.0, 7.0), (7.0, 7.5), (7.5, 8.0), (8.0, 9.0), (9.0, 10.0)]
    labels = ["4–5", "5–6", "6–7", "7–7,5", "7,5–8", "8–9", "9–10"]
    counts = [sum(1 for v in vals if lo <= v < hi) for lo, hi in buckets]
    fig, ax = plt.subplots(figsize=(6.6, 2.3))
    x = np.arange(len(counts))
    cols = ["#D8DEE9"] * 3 + ["#A9B7CE", "#8FA2C0", BLUE, TEAL]
    ax.bar(x, counts, 0.62, color=cols, zorder=3)
    for xi, c in zip(x, counts):
        if c:
            ax.text(xi, c + 0.12, str(c), ha="center", fontsize=9.5, fontweight="bold", color=INK)
    ax.set_xticks(x); ax.set_xticklabels(labels)
    ax.set_xlabel("Przedział oceny ogólnej")
    ax.set_ylabel("Liczba skilli")
    ax.set_ylim(0, max(counts) + 1)
    _clean(ax)
    ax.axvline(5.4, color=CORAL, lw=0.9, ls=(0, (3, 3)))
    ax.text(5.4, max(counts) + 0.55, "mediana 7,3", color=CORAL, fontsize=7.6, ha="right")
    ax.set_title("Rozkład ocen ogólnych (mediana 7,3 · średnia 7,1)", loc="left", fontsize=11, fontweight="bold", pad=10)
    return save(fig, "chart_distribution.png")

# ---------------------------------------------------------------- 4. radar
def chart_radar(names=("animate", "emil-design-eng", "web-quality", "strony-www")):
    keys = ["przydatnosc", "mozliwosci", "dokumentacja", "wszechstronnosc", "latwosc", "automatyzacja", "codzienna"]
    labels = ["Przydatność", "Możliwości", "Dokumentacja", "Wszechstronność", "Łatwość", "Automatyzacja", "Codzienna praca"]
    angle = np.linspace(0, 2*np.pi, len(keys), endpoint=False).tolist()
    angle += angle[:1]
    fig = plt.figure(figsize=(4.3, 4.0))
    ax = fig.add_subplot(111, polar=True)
    cols = [TEAL, VIOLET, BLUE, AMBER]
    for nm, col in zip(names, cols):
        sk = next(s for s in SKILLS if s["name"] == nm)
        v = [sk["scores"][k] for k in keys] + [sk["scores"][keys[0]]]
        ax.plot(angle, v, color=col, lw=1.8, label=nm)
        ax.fill(angle, v, color=col, alpha=0.10)
    ax.set_xticks(angle[:-1]); ax.set_xticklabels(labels, fontsize=7.0)
    ax.tick_params(axis="x", pad=13)
    ax.set_ylim(0, 10); ax.set_yticks([2, 4, 6, 8, 10])
    ax.set_yticklabels(["2", "4", "6", "8", "10"], fontsize=6.4, color="#9AA5B5")
    ax.grid(color="#E8ECF2", lw=0.8)
    ax.spines["polar"].set_color("#E8ECF2")
    ax.legend(loc="upper center", bbox_to_anchor=(0.5, -0.10), ncol=2, frameon=False, fontsize=7.6)
    ax.set_title("Profile 7 kryteriów — 4 najlepsze skille", fontsize=10, fontweight="bold", pad=16)
    return save(fig, "chart_radar.png")

# ---------------------------------------------------------------- 5. heatmapa obszarów
AREAS = ["Strony WWW", "Ruch / animacje", "Mobile", "Design / UI", "Jakość / audyt",
         "Publikacja", "Automatyzacja", "Dokumenty"]
AREA_MAP = {
 "strony-www":          [3, 2, 1, 2, 2, 1, 2, 0],
 "web-deploy":          [2, 0, 0, 0, 1, 3, 3, 0],
 "web-quality":         [3, 1, 1, 1, 3, 1, 2, 1],
 "animate":             [2, 3, 1, 2, 2, 0, 1, 0],
 "choreograph":         [2, 3, 0, 2, 1, 0, 1, 0],
 "gestures":            [1, 3, 2, 1, 1, 0, 0, 0],
 "animate-expo":        [0, 3, 3, 1, 0, 0, 0, 0],
 "mobile-native":       [2, 1, 3, 1, 1, 0, 0, 0],
 "animation-performance":[1, 3, 1, 0, 2, 0, 1, 0],
 "emil-design-eng":     [2, 3, 1, 3, 2, 0, 0, 0],
 "apple-design":        [1, 3, 2, 3, 0, 0, 0, 0],
 "review-animations":   [1, 3, 0, 1, 3, 0, 1, 1],
 "improve-animations":  [1, 3, 0, 0, 3, 0, 3, 1],
 "find-animation-opportunities": [1, 2, 0, 1, 3, 0, 1, 0],
 "remove-animations":   [1, 3, 0, 0, 2, 0, 1, 0],
 "break-ui":            [2, 1, 1, 1, 3, 0, 1, 0],
 "prototype":           [1, 1, 0, 3, 1, 0, 0, 0],
 "pick-ui-library":     [1, 1, 0, 1, 0, 0, 1, 0],
 "animation-vocabulary":[0, 2, 0, 1, 0, 0, 0, 0],
 "ask-sonner":          [1, 1, 0, 1, 0, 0, 0, 0],
 "ask-emil":            [0, 1, 0, 1, 1, 0, 0, 1],
 "learn-taste":         [1, 0, 0, 0, 1, 0, 2, 2],
 "write-swift":         [0, 0, 1, 0, 0, 0, 0, 0],
}
def chart_heatmap():
    names = [s["name"] for s in sorted(SKILLS, key=lambda x: -x["overall"])]
    M = np.array([AREA_MAP[n] for n in names])
    fig, ax = plt.subplots(figsize=(6.9, 5.4))
    cmap = matplotlib.colors.LinearSegmentedColormap.from_list("cov", ["#F4F6FA", "#C9D6FF", "#7C97FF", "#2A50D6"])
    im = ax.imshow(M, aspect="auto", cmap=cmap, vmin=0, vmax=3)
    ax.set_xticks(range(len(AREAS))); ax.set_xticklabels(AREAS, rotation=35, ha="right", fontsize=7.4)
    ax.set_yticks(range(len(names))); ax.set_yticklabels(names, fontsize=7.2)
    for i in range(M.shape[0]):
        for j in range(M.shape[1]):
            v = M[i, j]
            if v:
                ax.text(j, i, str(v), ha="center", va="center", fontsize=6.2,
                        color="white" if v >= 2 else "#5A6478")
    ax.tick_params(length=0)
    for s in ax.spines.values():
        s.set_visible(False)
    ax.set_title("Pokrycie obszarów zastosowań (0 = brak, 3 = pełne)", loc="left", fontsize=10.5,
                 fontweight="bold", pad=10)
    return save(fig, "chart_heatmap.png")

# ---------------------------------------------------------------- 6. źródła / typ
def chart_sources():
    fig, (ax1, ax2) = plt.subplots(1, 2, figsize=(6.8, 2.35), gridspec_kw={"width_ratios": [1, 1]})
    # donut źródeł
    vals = [20, 3]
    labels = ["emilkowalski/skills\n20 skilli", "adrianmikigo-cloud/01\n3 skille"]
    cols = [VIOLET, TEAL]
    ax1.pie(vals, colors=cols, startangle=90, counterclock=False,
            wedgeprops=dict(width=0.34, edgecolor="white", linewidth=2))
    ax1.text(0, 0, "23", ha="center", va="center", fontsize=20, fontweight="bold", color=INK)
    ax1.text(0, -0.24, "skille", ha="center", va="center", fontsize=7.5, color=MUTED)
    ax1.legend(labels, loc="upper center", bbox_to_anchor=(0.5, -0.02), frameon=False, fontsize=6.8, ncol=1)
    ax1.set_title("Pochodzenie skilli", fontsize=9.5, fontweight="bold", loc="left")
    # bar: typ
    types = collections.Counter()
    for s in SKILLS:
        types[s["role"].split()[0]] += 1
    lab = ["Konstruktor", "Recenzent", "Doradca", "Diagnosta", "Ekspert", "Router", "Naprawiacz",
           "Adwersaryjny", "Eksplorator", "Kurator", "Słownik", "Skill", "Filozofia", "Koordynator", "Warsztat",
           "Referencja", "Ekspert języka", "Konstruktor"]
    # uproszczone grupy funkcjonalne
    groups = {"Buduje kod": 0, "Ocenia / audytuje": 0, "Doradza / planuje": 0, "Wiedza / słownik": 0}
    build = {"animate", "choreograph", "gestures", "animate-expo", "prototype", "strony-www", "remove-animations"}
    audit = {"review-animations", "improve-animations", "break-ui", "web-quality", "find-animation-opportunities",
             "animation-performance"}
    advice = {"emil-design-eng", "apple-design", "mobile-native", "pick-ui-library", "ask-sonner",
              "learn-taste", "ask-emil", "web-deploy"}
    for s in SKILLS:
        n = s["name"]
        if n in build: groups["Buduje kod"] += 1
        elif n in audit: groups["Ocenia / audytuje"] += 1
        elif n in advice: groups["Doradza / planuje"] += 1
        else: groups["Wiedza / słownik"] += 1
    ks = list(groups); vs = [groups[k] for k in ks]
    ax2.barh(range(len(ks))[::-1], vs, 0.55, color=["#2A50D6", "#7C5CFF", "#00B894", "#C9D2E0"], zorder=3)
    for i, v in zip(range(len(ks))[::-1], vs):
        ax2.text(v + 0.1, i, str(v), va="center", fontsize=8.6, fontweight="bold", color=INK)
    ax2.set_yticks(range(len(ks))[::-1]); ax2.set_yticklabels(ks, fontsize=8)
    ax2.set_xlim(0, max(vs) + 1)
    _clean(ax2, grid="x")
    ax2.set_title("Charakter pracy skilla", fontsize=9.5, fontweight="bold", loc="left")
    plt.subplots_adjust(wspace=0.55)
    return save(fig, "chart_sources.png")

# ---------------------------------------------------------------- 7. objętość vs ocena
def chart_volume_score():
    fig, ax = plt.subplots(figsize=(6.6, 2.7))
    for s in SKILLS:
        x = s["metrics"]["words"]
        y = s["overall"]
        c = CH[s["category"]]
        ax.scatter(x, y, s=s["metrics"]["files"] * 26, color=c, alpha=0.85, edgecolor="white", linewidth=0.8, zorder=3)
    for s in SKILLS:
        if s["overall"] >= 7.9 or s["metrics"]["words"] > 5000 or s["overall"] <= 5.5:
            ax.annotate(s["name"], (s["metrics"]["words"], s["overall"]), fontsize=6.6, color=MUTED,
                        xytext=(4, 4), textcoords="offset points")
    ax.set_xlabel("Objętość dokumentacji (słowa)")
    ax.set_ylabel("Ocena ogólna")
    ax.set_ylim(4, 10)
    _clean(ax, grid="both")
    ax.set_title("Objętość dokumentacji a ocena — rozmiar punktu = liczba plików", loc="left",
                 fontsize=10.5, fontweight="bold", pad=10)
    return save(fig, "chart_volume_score.png")

# ---------------------------------------------------------------- 8. kryteria wg kategorii
def chart_criteria_by_cat():
    keys = ["przydatnosc", "mozliwosci", "dokumentacja", "wszechstronnosc", "latwosc", "automatyzacja", "codzienna"]
    cats = [c for c in CAT_ORDER if any(s["category"] == c for s in SKILLS)]
    fig, ax = plt.subplots(figsize=(6.7, 2.9))
    x = np.arange(len(keys)); n = len(cats); w = 0.8 / n
    for i, c in enumerate(cats):
        vals = [np.mean([s["scores"][k] for s in SKILLS if s["category"] == c]) for k in keys]
        ax.bar(x + (i - (n-1)/2) * w, vals, w, label=c, color=CH[c], zorder=3)
    ax.set_xticks(x); ax.set_xticklabels(["Przydat.", "Możliw.", "Dokum.", "Wszechstr.", "Łatwość", "Automat.", "Codzienna"], fontsize=7.8)
    ax.set_ylim(0, 10); ax.set_ylabel("Średnia ocena")
    ax.legend(frameon=False, fontsize=7, ncol=5, loc="upper center", bbox_to_anchor=(0.5, 1.14))
    _clean(ax)
    ax.set_title("Profil 7 kryteriów w podziale na kategorie", loc="left", fontsize=10.5, fontweight="bold", pad=20)
    return save(fig, "chart_criteria.png")

# ---------------------------------------------------------------- 9. ranking top 12
def chart_top():
    top = sorted(SKILLS, key=lambda s: -s["overall"])[:12][::-1]
    fig, ax = plt.subplots(figsize=(6.6, 3.1))
    y = np.arange(len(top))
    ax.barh(y, [s["overall"] for s in top], 0.6, color=[CH[s["category"]] for s in top], zorder=3)
    for yi, s in zip(y, top):
        ax.text(s["overall"] + 0.08, yi, f"{s['overall']:.1f}", va="center", fontsize=8.4, fontweight="bold", color=INK)
    ax.set_yticks(y); ax.set_yticklabels([s["name"] for s in top], fontsize=8)
    ax.set_xlim(0, 10.6); ax.set_xlabel("Ocena ogólna")
    _clean(ax, grid="x")
    ax.set_title("TOP 12 — ocena ogólna", loc="left", fontsize=10.5, fontweight="bold", pad=10)
    return save(fig, "chart_top12.png")

# ---------------------------------------------------------------- 10. potencjał vs łatwość
QJIT = {"strony-www": (0.0, -0.16), "web-quality": (0.11, 0.06), "web-deploy": (0.0, -0.16),
        "animate": (-0.10, 0.04), "review-animations": (0.13, -0.08), "choreograph": (-0.12, 0.08),
        "remove-animations": (0.17, -0.12), "find-animation-opportunities": (-0.17, 0.04),
        "pick-ui-library": (0.06, -0.14), "ask-sonner": (-0.06, 0.02),
        "apple-design": (0.15, 0.17), "gestures": (0.0, -0.17),
        "break-ui": (0.10, -0.14)}

def chart_quadrant():
    fig, ax = plt.subplots(figsize=(6.3, 4.1))
    ax.axhline(7.0, color=LINE, lw=1)
    ax.axvline(7.5, color=LINE, lw=1)
    data = [s for s in SKILLS if s["overall"] >= 6.3]
    data.sort(key=lambda s: -s["overall"])
    handles = []
    for i, s in enumerate(data, start=1):
        n = s["name"]
        x = s["scores"]["latwosc"] + QJIT.get(n, (0, 0))[0]
        y = s["scores"]["przydatnosc"] + QJIT.get(n, (0, 0))[1]
        ax.scatter(x, y, s=105, color=CH[s["category"]], edgecolor="white", linewidth=1.1, zorder=4)
        ax.text(x, y - 0.005, str(i), ha="center", va="center", fontsize=5.4,
                color="white", fontweight="bold", zorder=5)
    ax.set_xlabel("Łatwość użycia →")
    ax.set_ylabel("Przydatność →")
    ax.set_xlim(4.6, 10.6); ax.set_ylim(4.4, 11.0)
    ax.text(10.5, 10.8, "SZYBKA WYGRANA", fontsize=6.2, ha="right", color=TEAL, fontweight="bold")
    ax.text(4.7, 10.8, "WARTO PRACY", fontsize=6.2, color=BLUE, fontweight="bold")
    _clean(ax, grid=None)
    ax.set_title("Mapa decyzyjna: przydatność × łatwość użycia", loc="left", fontsize=10.5,
                 fontweight="bold", pad=10)
    legend = "   ".join(f"{i}={s['name']}" for i, s in enumerate(data, start=1))
    # zawijanie legendy w 3 kolumny
    items = [f"{i}  {s['name']}" for i, s in enumerate(data, start=1)]
    col = 7
    lines = []
    for k in range(0, len(items), col):
        lines.append("      ".join(items[k:k+col]))
    fig.text(0.012, -0.015, "\n".join(lines), fontsize=5.9, color=MUTED, va="top", linespacing=1.9)
    return save(fig, "chart_quadrant.png")

# ---------------------------------------------------------------- 11. języki / zależności
def chart_deps():
    fig, ax = plt.subplots(figsize=(6.5, 2.4))
    cats = ["Zero zależności", "Wymaga Node/npm", "Wymaga Reacta", "Wymaga Expo/RN", "Wymaga urządzenia"]
    mapping = {
      "Zero zależności": [], "Wymaga Node/npm": [], "Wymaga Reacta": [],
      "Wymaga Expo/RN": ["animate-expo"], "Wymaga urządzenia": ["mobile-native", "gestures", "animate-expo"],
    }
    zero = {"strony-www", "web-deploy", "web-quality", "emil-design-eng", "review-animations",
            "improve-animations", "break-ui", "prototype", "pick-ui-library", "animation-vocabulary",
            "ask-emil", "learn-taste", "find-animation-opportunities", "remove-animations",
            "choreograph", "animate", "apple-design", "animation-performance", "ask-sonner"}
    react = {"ask-sonner"}
    for s in SKILLS:
        n = s["name"]
        if n in react: mapping["Wymaga Reacta"].append(n)
        elif n == "animate-expo": pass
        elif n in zero: mapping["Zero zależności"].append(n)
        else: mapping["Wymaga Node/npm"].append(n)
    vals = [len(mapping[c]) for c in cats]
    ax.bar(range(len(cats)), vals, 0.55, color=["#00B894", "#3D6BFF", "#7C5CFF", "#F2A33C", "#F2543D"], zorder=3)
    for i, v in enumerate(vals):
        ax.text(i, v + 0.15, str(v), ha="center", fontsize=9.5, fontweight="bold", color=INK)
    ax.set_xticks(range(len(cats)))
    ax.set_xticklabels(["Zero\nzależności", "Wymaga\nNode/npm", "Wymaga\nReacta", "Wymaga\nExpo/RN", "Weryfikacja\nna urządzeniu"], fontsize=7.6)
    ax.set_ylim(0, max(vals) + 1.6)
    ax.set_ylabel("Liczba skilli")
    _clean(ax)
    ax.set_title("Bariera wejścia — czego wymaga skill, by go użyć", loc="left", fontsize=10.5,
                 fontweight="bold", pad=10)
    return save(fig, "chart_deps.png")

def build_all():
    paths = {}
    for fn in [chart_categories, chart_category_scores, chart_distribution, chart_radar, chart_heatmap,
               chart_sources, chart_volume_score, chart_criteria_by_cat, chart_top, chart_quadrant,
               chart_deps]:
        try:
            paths[fn.__name__] = fn()
        except Exception as e:
            print("CHART FAIL", fn.__name__, e)
    return paths

if __name__ == "__main__":
    print(build_all())
