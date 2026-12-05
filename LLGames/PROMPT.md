# PROMPT — LLGames (gra typu Toca Boca)

Skopiuj cały tekst poniżej i wklej jako polecenie do narzędzia AI / agenta.

---

## Treść prompta

Zbuduj prostą grę przeglądarkową dla dzieci w stylu „Toca Boca" (sandbox, bez przegrywania, bez stresu, duże przyciski, przyjazne kolory) w katalogu `LLGames/`, gotową do publikacji na GitHub Pages.

### 1. Układ folderów — krótkie nazwy (maks. 3–4 znaki)

```
LLGames/
├── index.html          # start gry, ekran wyboru świata i postaci
├── css/
│   └── main.css        # cały styl (zmienne CSS, duże przyciski, RWD)
├── js/
│   ├── main.js         # start, router ekranów, zapis stanu w localStorage
│   ├── world.js        # dane świata: pomieszczenia, przejścia, tło
│   ├── chr.js          # postacie: wygląd, ubrania, emocje
│   ├── rms.js          # pomieszczenia: hotspoty, przedmioty, akcje
│   └── itm.js          # przedmioty: nazwa, ikona, akcje (weź/puść/użyj)
├── chr/                # grafiki postaci  (SVG/PNG 512×512)
├── wld/                # tła światów      (SVG/PNG 1920×1080)
├── rms/                # tła pomieszczeń  (SVG/PNG 1920×1080)
├── itm/                # ikony przedmiotów (SVG 128×128)
├── snd/                # dźwięki: tap.mp3, pop.mp3, door.mp3, happy.mp3
├── ui/                 # ikony interfejsu: back, sound, save, star
└── img/                # miniatury, og-image, favicon
```

Zasady nazewnictwa: tylko małe litery, bez spacji i polskich znaków, bez podkreśleń; pliki `kebab-case` (np. `chr/mila.svg`, `rms/kuchnia.svg`).

### 2. Świat (world)

Jedno miasto‑plac zabaw o nazwie **Słoneczne Wzgórze**, podzielone na 4 obszary:

1. **Dom** — kuchnia, salon, sypialnia, łazienka.
2. **Ogród** — trawnik, warzywniak, huśtawka, basen.
3. **Miasteczko** — piekarnia, sklep, park, przystanek.
4. **Plaża** — piasek, woda, muszle, lody.

Każdy obszar ma 2–4 pomieszczenia; każde pomieszczenie ma 3–6 interaktywnych hotspotów (dotknij → akcja: animacja, dźwięk, zmiana przedmiotu).

### 3. Postacie (chr)

Cztery postacie do wyboru, każda z prostymi, dużymi kształtami i wyrazistymi kolorami:

| id | imię | wygląd | charakter |
|----|------|--------|-----------|
| `mila` | Mila | różowe włosy, turkusowa sukienka | wesoła, lubi gotować |
| `bobo` | Bobo | niebieski, okrągły, czapeczka | niezdarny, lubi skakać |
| `kiki` | Kiki | fioletowe włosy, okulary | ciekawska, lubi czytać |
| `zek` | Zek | zielony, duże stopy | spokojny, lubi rośliny |

Postać ma: 4 emocje (radość, smutek, zdziwienie, śmiech), 3 ubrania do zmiany, prostą animację chodzenia (2 klatki) i dźwięk kroków.

### 4. Pomieszczenia (rms)

Dla każdego pomieszczenia zdefiniuj: `id`, `nazwa`, `tło`, `hotspoty[]`, `wyjścia[]` (do jakich pomieszczeń prowadzi), `muzyka` (opcjonalnie). Przykład danych:

```js
{ id: 'kuchnia', nazwa: 'Kuchnia', tlo: 'rms/kuchnia.svg',
  hotspoty: [
    { id: 'garnek', ikona: 'itm/garnek.svg', akcja: 'gotuj' },
    { id: 'lodowka', ikona: 'itm/lodowka.svg', akcja: 'otworz' }
  ],
  wyjscia: ['salon', 'ogrod'] }
```

### 5. Przedmioty (itm)

Minimum 20 przedmiotów: garnek, łyżka, talerz, ciasto, lody, piłka, konewka, kwiat, książka, miska, piasek, muszla, wiadro, czapeczka, okulary, buty, poduszka, mydło, ręcznik, jabłko.

Każdy przedmiot ma: `id`, `nazwa`, `ikona`, `akcje[]` (weź, puść, użyj, daj postaci), `dźwięk`.

### 6. Mechaniki (proste, bez porażki)

- Dotknij / kliknij, aby wchodzić w interakcję; przeciągnij przedmiot na postać lub hotspot.
- Ekwipunek na dole ekranu (maks. 5 slotów), duże ikony 64 px.
- Przycisk „wstecz" zawsze w lewym górnym rogu, przycisk dźwięku w prawym.
- Brak czasu, braku punktów, brak przegranej — tylko odkrywanie i zabawa.
- Automatyczny zapis stanu (wybrana postać, pomieszczenie, ekwipunek) w `localStorage`.
- Tryb pełnoekranowy i obsługa dotyku (pointer events, min. 48×48 px cele dotyku).

### 7. Styl wizualny (Toca Boca)

- Płaskie kształty, grube ciemne obrysy, brak gradientów fotorealistycznych.
- Paleta: róż `#FF6FB5`, turkus `#3DD6C4`, żółty `#FFD447`, fiolet `#9B6BFF`, pomarańcz `#FF9147`, tło kremowe `#FFF6E9`.
- Zaokrąglenia 24–40 px, miękkie cienie, lekkie „bujanie" elementów (CSS `transform`, 2–4 s).
- Typografia: duża, przyjazna, bezszeryfowa (np. `Nunito` / `Baloo 2` z Google Fonts).
- Animacje tylko `transform` i `opacity`, respektuj `prefers-reduced-motion`.

### 8. Technika

- Czysty HTML + CSS + JavaScript (moduły ES), **zero frameworków i zero build-stepu**.
- Wszystkie grafiki jako SVG (małe pliki, ostre na każdym ekranie).
- Ścieżki względne (`./css/main.css`), aby działało pod `/LLGames/` na GitHub Pages.
- `viewport-fit=cover`, `env(safe-area-inset-*)`, brak auto‑zoom na iOS (pola 16 px).
- Dostępność: `alt`, `aria-label` na hotspotach, nawigacja klawiaturą, kontrast min. 4.5:1.
- SEO/PWA: `manifest.webmanifest`, `favicon.svg`, `og-image.jpg` 1200×630, `robots.txt`, `404.html`.
- Kod czytelny, komentarze po polsku, każdy plik JS odpowiada za jedną warstwę danych.

### 9. Efekt końcowy

Gra ma się uruchamiać po otwarciu `LLGames/index.html` bez serwera i bez instalacji, działać na telefonie i komputerze, a po wrzuceniu na gałąź `main` być dostępna pod:

`https://adrianmikigo-cloud.github.io/01/LLGames/`
