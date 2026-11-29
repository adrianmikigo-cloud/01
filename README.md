# 01 — Reksio Team + Kowalski Skills

Kompletne repozytorium zawiera dwie rzeczy:

## 1. Strona Reksio Team (one-page)

Nowoczesna, responsywna strona klubu sportowego — czysty **HTML5 + CSS3 + Vanilla JS**, bez frameworków.

- [`index.html`](index.html) — struktura (navbar, hero, oferta, grafik, osiągnięcia, kontakt, stopka)
- [`style.css`](style.css) — ciemny motyw, akcent `#e63946`, animacje, RWD
- [`script.js`](script.js) — hamburger, slider hero, filtr grafiku, liczniki, lightbox, walidacja formularza

**Podgląd lokalny:**

```bash
python3 -m http.server 8080
# http://localhost:8080
```

**Wdrożenie:** GitHub Pages (Settings → Pages → `main` + `/(root)`).

## 2. Pakiet skilli — Kowalski Skills

Otwarty pakiet skilli do stron www (format [Agent Skills](https://agentskills.io/specification)) — katalog [`skills/`](skills/):

| Skill | Opis |
| --- | --- |
| `strony-www` | Budowa stron www od zera |
| `web-deploy` | GitHub Pages / Vercel, diagnoza błędów |
| `web-quality` | Audyt jakości przed publikacją |

**Instalacja w dowolnym projekcie:**

```bash
npx skills add adrianmikigo-cloud/01
```

Szczegóły: [`skills/README.md`](skills/README.md).
