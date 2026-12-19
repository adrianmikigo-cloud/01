# www38 — STUDIO NAPISÓW PRO (zaawansowany projektant ubrań)

Rozbudowana wersja `www37` oparta na **Fabric.js 7.4** (silnik używany przez
najpopularniejsze open-source'owe edytory designu z GitHub).

## Różnice względem www37 (wersja podstawowa)

| Cecha | www37 | **www38 PRO** |
|---|---|---|
| Silnik | własny SVG + drag | **Fabric.js** (kanwa, uchwyty skalowania/obrotu) |
| Obiekty | 1 napis | **wiele warstw**: napisy, obrazy, prostokąt, koło, gwiazdka |
| Edycja tekstu | suwaki | **podwójne kliknięcie → edycja na żywo**, B/K kursywa |
| Upload logo | ✗ | **✓ (FileReader → kanwa)** |
| Właściwości | rozmiar/kolor/kontur | kontur + **cień** + wyśrodkowanie + gruba/kursywa |
| Historia | ✗ | **undo/redo** (Ctrl+Z / Ctrl+Shift+Z), 60 kroków |
| Warstwy | ✗ | **lista warstw**: wybierz,▲/▼, duplikuj, usuń |
| Zapis | localStorage stanu modułów | **autozapis projektu** (Wczytaj/Zapisz) |
| Eksport | PNG/SVG | PNG z ubraniem, **PNG sam nadruk (przezroczysty)**, SVG |
| Skróty | — | Delete, Ctrl+Z/Y |

## Pliki

- `index.html` — UI (3 kolumny: sterowanie | płótno | warstwy/projekt)
- `js/garments.js` — makiety SVG (bluza/t-shirt/longsleeve) jako tło kanwy
- `js/app.js` — logika Fabric.js
- `vendor/fabric.min.js` — Fabric.js 7.4.0 (UMD, z npm — bez CDN)

## Publikacja

`https://adrianmikigo-cloud.github.io/01/www38/` — automatycznie po pushu
gałęzi `arena/f2022f51-01` (workflow `pages-arena.yml`).
