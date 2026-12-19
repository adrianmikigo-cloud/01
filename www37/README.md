# www37 — STUDIO NAPISÓW (projektant ubrań)

Narzędzie na GitHub Pages do projektowania napisów na ubraniach:
**bluza z kapturem · t-shirt · longsleeve**.

## Funkcje

- 3 kreje ubrań (wektory SVG, bez zdjęć — ostra jakość w każdym rozmiarze)
- 10 kolorów ubrania + własny (input color)
- Napis: wielolinijkowy, 6 czcionek, rozmiar, obrót, rozstawa liter, 8 kolorów + własny, kontur
- **Przeciąganie napisu** myszą/palcem po makięcie
- Presety (REKSIO FIGHT TEAM, KOCIEWIE DRUŻYNA, TWÓJ NAPIS) + przycisk „Losuj"
- Eksport: **PNG** (1200×1320) i **SVG** — wszystko lokalnie w przeglądarce, bez serwera

## Pliki

| Plik | Opis |
|---|---|
| `index.html` | Aplikacja (jeden plik, responsywna) |
| `css/app.css` | Ciemny motyw, wersaliki, prostokątne przyciski |
| `js/app.js` | Logika: makiety SVG, stan, drag & drop, eksport |

## Publikacja

Katalog publikowany automatycznie przez `.github/workflows/pages-arena.yml`
przy pushu gałęzi `arena/f2022f51-01` → `https://adrianmikigo-cloud.github.io/01/www37/`
