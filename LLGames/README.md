# LLGames — Słoneczne Wzgórze

Prosta gra sandbox dla dzieci w stylu **Toca Boca**: bez przegrywania, bez czasu, bez reklam.
Wybierasz postać, wchodzisz do pomieszczeń w czterech obszarach świata (Dom, Ogród, Miasteczko, Plaża),
dotykasz hotspotów, zbierasz przedmioty do plecaka i używasz ich na innych obiektach.

- **Bez frameworków i bez build-stepu** — czysty HTML + CSS + moduły ES + SVG.
- **Bez instalacji** — wystarczy otworzyć `index.html` (lub wejść na GitHub Pages).
- **Zapis stanu** w `localStorage` (postać, ostatni pokój, plecak, ustawienie dźwięku).
- **16 pomieszczeń**, **4 postacie × 4 emocje**, **20 przedmiotów**, **8 dźwięków**.
- **Prowadzenie postaci**: przeciąganie palcem/myszką, dotknięcie podłogi, strzałki `←` `→`; pozycja zapisywana osobno dla każdego pokoju.

Podgląd online: `https://adrianmikigo-cloud.github.io/01/LLGames/`

---

## Struktura katalogów (krótkie nazwy)

```
LLGames/
├── index.html              # jedyna strona: hero, wybór postaci, świat, galeria, widok pokoju
├── 404.html
├── css/main.css            # wszystkie style (zmienne CSS, duże przyciski, RWD, reduced-motion)
├── js/
│   ├── main.js             # start, router widoków, sterowanie postacią, plecak, toast, localStorage
│   ├── chr.js              # postacie: wygląd, ubrania, emocje, kwestie
│   ├── itm.js              # przedmioty: nazwa, akcje, dźwięk, zdanie
│   ├── rms.js              # pomieszczenia: tło, hotspoty, otoczenie + graf WYJSCIA
│   └── wld.js              # świat: 4 obszary i ich pomieszczenia
├── chr/                    # chr/<postac>-<emocja>.svg  (4 × 4)
├── rms/                    # rms/<pokoj>.svg             (16 teł 1600×1000)
├── itm/                    # itm/<przedmiot>.svg         (20 ikon 128×128)
├── ui/                     # ikony interfejsu: back, sound, mute, full, play, bag, home…
├── img/                    # favicon, mapa świata, og-image.jpg, ikony PWA
├── snd/                    # tap, pop, door, happy, step, splash, take, drop (.wav)
├── tools/
│   ├── gen.py              # generator wszystkich SVG i dźwięków (tylko przy zmianie grafiki)
│   └── smoke.mjs           # test dymny w jsdom (380 asercji: dane, pliki, render, kliknięcia)
├── manifest.webmanifest, robots.txt, sitemap.xml
└── PROMPT.md               # brief, z którego powstał projekt
```

Zasady nazewnictwa: małe litery, bez spacji i polskich znaków, kebab-case dla plików.

---

## Uruchomienie lokalne

```bash
cd LLGames
python3 -m http.server 8080
# http://localhost:8080/LLGames/
```

Gra działa też po dwukliku w `index.html`, ale moduły ES wymagają `http://` w niektórych przeglądarkach — dlatego polecany jest powyższy serwer.

## Testy

```bash
cd LLGames
npm install          # tylko jsdom (dev)
npm test             # node tools/smoke.mjs
```

Test sprawdza m.in. sterowanie (dotknięcie podłogi, strzałki, przeciąganie) oraz:
- czy każda postać ma 4 pliki emocji, każde pomieszczenie tło, każdy hotspot i przedmiot ikonę,
- czy każdy przedmiot użyty w hotspocie istnieje w `itm.js`,
- czy każde wyjście jest dwukierunkowe,
- czy strona renderuje 4 postacie, 4 obszary i 16 miniatur,
- czy klik w postać, „Zaczynamy”, hotspot, wyjście i „Wróć” działa i zapisuje stan.

## Rozbudowa

**Nowe pomieszczenie**
1. Dodaj wpis w `tools/gen.py` (`rooms['nazwa']`) i uruchom `python3 tools/gen.py`.
2. Dodaj pokój do `RMS` w `js/rms.js`: tło, hotspoty (`ikona` musi istnieć w `itm.js`), `obszar`.
3. Dopisz wyjścia w `WYJSCIA` (pamiętaj o symetrii) i dodaj pokój do `OBSZARY` w `js/wld.js`.

**Nowy przedmiot** — wpis w `ITM` (`js/itm.js`) + ikona `itm/<id>.svg` (generator lub własny plik).

**Nowa postać** — wpis w `CHR` (`js/chr.js`) + 4 pliki `chr/<id>-<emocja>.svg`.


---

## Przygotowanie nowej gry (Lofty Praga · Śródmieście)

W tym samym katalogu przygotowane są zasoby pod nową grę — **LLGames działa bez zmian**:

- `chr/zosia-*.svg` i `chr/kuba-*.svg` — dwie nowe postacie, po 4 emocje;
- `rms/loft-praga.svg` i `rms/loft-srodmiescie.svg` — dwa wnętrza-lokalizacje (cegła/loft i ściana okien);
- `foto/` — sortowanie zdjęć po lokalizacjach, pomieszczeniach i cenach: `mapowanie.json` (25 zdjęć),
  `praga/cennik.json`, `srodmiescie/cennik.json`, instrukcja w `foto/README.md`;
- `tools/foto.mjs` — skan biblioteki, inicjacja struktury, mapowanie, walidacja i (opcjonalnie) kopiowanie:

```bash
node tools/foto.mjs --scan    # co jest w bibliotece LOKI STUDIO i co już przypisane
node tools/foto.mjs --init    # tworzy foto/<lokalizacja>/<pomieszczenie>/
node tools/foto.mjs --map     # zapisuje mapowanie.json i liczniki w cennikach
node tools/foto.mjs --check   # walidacja: lokalizacja + pomieszczenie + cena, każde pomieszczenie ma zdjęcia
node tools/foto.mjs --copy    # kopiuje zdjęcia (jawna decyzja, nic nie dzieje się automatycznie)
```

- `PLAN-NOWA-GRA.md` — brief, pętla gry, ekrany, etapy i lista decyzji potrzebnych od Ciebie.

## Dostępność i wydajność

- Duże cele dotyku (min. 48 px), obsługa klawiatury, `Escape` zamyka pokój, `aria-label` na hotspotach.
- `prefers-reduced-motion` wyłącza animacje i iskry.
- Animacje tylko na `transform`/`opacity`, grafiki jako SVG (całość < 600 kB bez `node_modules`).
- `viewport-fit=cover` + `env(safe-area-inset-*)`, brak auto-zoomu na iOS.
