# -*- coding: utf-8 -*-
"""Generuje pliki towarzyszące raportowi: CSV i Markdown."""
import csv, os, sys

from skills_b import SKILLS, CRIT_LABELS, WEIGHTS
import data_extra as D

OUT = os.environ.get("OUT_DIR", "/home/user/01/reports/skills-audit")
os.makedirs(OUT, exist_ok=True)
CRIT_KEYS = ["przydatnosc", "mozliwosci", "dokumentacja", "wszechstronnosc",
             "latwosc", "automatyzacja", "codzienna"]
ordered = sorted(SKILLS, key=lambda s: -s["overall"])
num = {s["name"]: i for i, s in enumerate(ordered, start=1)}


def w(name, rows, header):
    path = os.path.join(OUT, name)
    with open(path, "w", newline="", encoding="utf-8") as f:
        c = csv.writer(f, delimiter=";", quoting=csv.QUOTE_MINIMAL)
        c.writerow(header)
        c.writerows(rows)
    print("  ", path, len(rows), "wierszy")
    return path


# ------------------------------------------------------------------ 1. inwentarz
inv = []
for s in ordered:
    inv.append([
        num[s["name"]], s["name"], s["category"], s["sub"], s["role"],
        s["repo"], s["path"], s["ver"], s["license"],
        s["metrics"].get("files", ""), s["metrics"].get("lines", ""), s["metrics"].get("words", ""),
        ", ".join(s["tags"]),
        " / ".join(s["tools"]) or "—",
        " / ".join(s["apis"]) or "—",
        " / ".join(s["deps"]) or "—",
        "TAK" if all(s["scores"][k] >= 7 for k in CRIT_KEYS) else "CZĘŚCIOWO",
        "%.2f" % s["overall"],
        s["repo_url"],
    ])
w("SKILLS_INVENTORY.csv", inv, [
    "pozycja", "skill", "kategoria", "specjalizacja", "charakter_pracy",
    "repozytorium", "plik", "wersja_commit", "licencja",
    "pliki", "linie", "slowa", "tagi",
    "narzedzia", "api_klucze", "zaleznosci", "kompletny", "ocena_ogolna", "url_repozytorium"])

# ------------------------------------------------------------------ 2. ranking
rk = []
for s in ordered:
    rk.append([num[s["name"]], s["name"], s["category"]] +
              ["%d" % s["scores"][k] for k in CRIT_KEYS] +
              ["%.2f" % s["overall"], s["status"]])
w("SKILLS_RANKING.csv", rk, ["pozycja", "skill", "kategoria"] +
  ["ocena_" + k for k in CRIT_KEYS] + ["ocena_ogolna", "status"])

# ------------------------------------------------------------------ 3. rekomendacje (MD)
by_cat = {}
for s in ordered:
    by_cat.setdefault(s["category"], []).append(s)

L = []
L.append("# Rekomendacje instalacji — audyt skilli AI (grudzień 2026)\n")
L.append("Dokument towarzyszący raportowi `GITHUB_AI_SKILLS_AUDIT_REPORT_2026.pdf`.")
L.append("Wszystkie oceny i linki pochodzą z audytu z 1 grudnia 2026; nic nie zostało zainstalowane.\n")
L.append("## 1. Co już masz\n")
L.append("| Kategoria | Liczba skilli | Najlepszy skill | Ocena |")
L.append("|---|---|---|---|")
for cat, items in sorted(by_cat.items(), key=lambda kv: -len(kv[1])):
    best = max(items, key=lambda s: s["overall"])
    L.append("| %s | %d | `%s` | %.1f |" % (cat, len(items), best["name"], best["overall"]))
L.append("\n## 2. TOP 10 wg oceny ogólnej\n")
L.append("| # | Skill | Ocena | Kategoria | Najlepsze zastosowanie |")
L.append("|---|---|---|---|---|")
for i, s in enumerate(ordered[:10], start=1):
    L.append("| %d | `%s` | %.1f | %s | %s |" % (i, s["name"], s["overall"], s["category"], s["short"]))
L.append("\n## 3. Kandydaci do instalacji (16 rekomendacji)\n")
L.append("Kolejność według priorytetu: KRYTYCZNY → WYSOKI → ŚREDNI → NISKI.\n")
order = {"KRYTYCZNY": 0, "WYSOKI": 1, "ŚREDNI": 2, "NISKI": 3}
for r in sorted(D.RECS, key=lambda r: (order.get(r["prio"], 9), -r.get("stars", 0))):
    L.append("### %s — `%s` (%s)" % (r["prio"], r["name"], r["src"]))
    L.append("")
    L.append("- **Co daje:** %s" % r["desc"])
    L.append("- **Zastosowanie u Ciebie:** %s" % r["use"])
    L.append("- **Dlaczego teraz:** %s" % r["why"])
    L.append("- **Licencja / popularność:** %s" % r["license"])
    L.append("- **Wymagania:** %s" % r["req"])
    L.append("- **Koszt:** %s" % r["free"])
    L.append("- **Ryzyko:** %s" % r["risk"])
    L.append("- **Instalacja (do wykonania ręcznie, po akceptacji):** `%s`" % r["install"])
    L.append("")

L.append("## 4. Plan w czterech falach\n")
L.append("| Fala | Co instalujesz | Efekt |")
L.append("|---|---|---|")
L.append("| 1 | `pdf`, `docx`, `xlsx`, `pptx`, `firecrawl` | domyka raportowanie i research — dwie największe luki |")
L.append("| 2 | `playwright-skill`, `remotion-*`, `subagent-skills` | testy, wideo, orkiestracja zespołu agentów |")
L.append("| 3 | `skills` (obrazy), `marketing-skills`, `eCommerce-Skills` | kanały treści i sprzedaży |")
L.append("| 4 | eksperymentalne (`agı`, `calendar`, `devtool`) | po ocenie w praktyce, nie wcześniej |")
L.append("\n## 5. Czego nie instalować\n")
L.append("- Zduplikowane pakiety animacji — masz 20 skilli Emila Kowalskiego; inne wersje wprowadzą sprzeczne reguły.")
L.append("- Skille wymagające kluczy bez jasnego kosztu (np. komercyjne API do wideo) — najpierw policz limit.")
L.append("- Repozytoria bez licencji — ryzyko prawne przy publikacji klientom.\n")
L.append("## 6. Po instalacji — sześć kontroli\n")
L.append("1. `SKILL.md` ma poprawny frontmatter (name, description).")
L.append("2. Skill jest widoczny w `.agents/skills/` i w `.claude/skills/`.")
L.append("3. Nie nadpisał żadnego istniejącego skilla (sprawdź `skills-lock.json`).")
L.append("4. Test na jednym zadaniu z realnego projektu.")
L.append("5. Zapis commita źródła, z którego pochodzi.")
L.append("6. Wpis w `AUDIT.md` z datą i wynikiem testu.\n")
path = os.path.join(OUT, "SKILLS_RECOMMENDATIONS.md")
open(path, "w", encoding="utf-8").write("\n".join(L))
print("  ", path)

# ------------------------------------------------------------------ 4. kombinacje (MD)
M = []
M.append("# Zestawy współpracy skilli — 15 przepływów\n")
M.append("Dokument towarzyszący raportowi `GITHUB_AI_SKILLS_AUDIT_REPORT_2026.pdf` (rozdział 10).")
M.append("Kolejność skilli jest częścią przepisu — zmiana kolejności zmienia wynik.\n")
avail = lambda c: all(x.split("/")[-1] in {s["name"] for s in SKILLS} or
                      x in ("generate_image", "vercel", "gh") for x in c["skills"])
M.append("Legenda: **gotowy dziś** = działa na obecnych 23 skillach; **po instalacji** = wymaga skilli z `SKILLS_RECOMMENDATIONS.md`.\n")
for c in D.COMBOS:
    M.append("## %s · %s — %s" % (c["code"], c["name"], c["task"]))
    M.append("")
    M.append("- **Status:** %s" % ("gotowy dziś" if avail(c) else "po instalacji"))
    M.append("- **Kolejność:** %s" % " → ".join("`%s`" % x for x in c["skills"]))
    M.append("- **Kroki:**")
    for i, st in enumerate(c["steps"], start=1):
        if isinstance(st, (tuple, list)):
            who, what = st[0], st[1]
            M.append("  %d. `%s` — %s" % (i, who, what))
        else:
            M.append("  %d. %s" % (i, st))
    M.append("- **Automatyzacja:** %s" % c["auto"])
    M.append("- **Narzędzia zewnętrzne:** %s" % ("; ".join(c["ext"]) if isinstance(c["ext"], (list, tuple)) else c["ext"]))
    M.append("- **Ograniczenia:** %s" % c["risk"])
    M.append("- **Wartość:** %s" % c["value"])
    M.append("")
M.append("## Tabela zbiorcza\n")
M.append("| # | Zestaw | Skille (skrót) | Rezultat | Gotowy |")
M.append("|---|---|---|---|---|")
for c in D.COMBOS:
    M.append("| %s | %s | %s | %s | %s |" % (
        c["code"], c["name"],
        " → ".join(x.split("/")[-1] for x in c["skills"][:3]) + (" → …" if len(c["skills"]) > 3 else ""),
        c["task"], "tak" if avail(c) else "nie"))
path = os.path.join(OUT, "SKILLS_COMBINATIONS.md")
open(path, "w", encoding="utf-8").write("\n".join(M))
print("  ", path)
print("gotowe.")
