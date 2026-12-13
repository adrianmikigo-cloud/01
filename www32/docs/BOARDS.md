# Plansze informacyjne 4:3 (4K)

Jednolity schemat plansz promocyjnych dla wydarzeń. Celem jest ten sam układ,
typografia i paleta niezależnie od wydarzenia i od osoby składającej grafikę,
plus skrypt, który generuje gotową grafikę z rekordu wydarzenia.

## Format

| Parametr | Wartość |
| --- | --- |
| Proporcja | 4:3 |
| Rozmiar | **3840 × 2880 px** (szerokość 4K UHD) |
| Profil kolorów | sRGB |
| Format | JPEG (jakość ~92) lub PNG (do druku/edycji) |
| Nazwa | `<slug-wydarzenia>-4k-<wariant>.jpg` |

Margines bezpieczeństwa: **230 px** (≈ 5,5% szerokości) — nic ważnego nie może wejść
w jego strefę przy obcinaniu przez platformy.

## Układ (wariant „lewa kolumna”)

- Zdjęcie obsługuje całą powierzchnię (full bleed), lekko przyciemnione.
- Po lewej stronie miękki gradient ciemniejący (od ok. 19% jasności do foto),
  na nim tekst.
- Siatka tekstowa: blok od `x = 230` px; szerokość tekstu ≤ 1100 px.
- Hierarchia od góry: eyebrow → tytuł (3 linie) → linia → data → godzina →
  lokalizacja → plakietka „WSTĘP WOLNY”.

## Układ (wariant „panel dolny”)

- Zdjęcie na całej szerokości do `y = 1728 px`, pod nim kremowy panel (`#F6F1E6`)
  z cienką złotą linią na granicy.
- Tekstowy blok na panelu, po prawej — plakietka „WSTĘP WOLNY”.

## Typografia

| Element | Czcionka | Rozmiar 4K | Kolor |
| --- | --- | --- | --- |
| Eyebrow | DejaVu Sans Bold | 64 px | złoty `#E0BD7C` (na ciemnym tle) / `#8A6A2F` (na panelu) |
| Tytuł | DejaVu Serif Bold | 237 px | kremowy `#F8F3E7` / `#14201B` |
| Data, godzina | DejaVu Sans Bold / DejaVu Serif Bold | 83 / 109 px | `#F2E6CD` / `#E0BD7C` |
| Lokalizacja | DejaVu Sans | 77 px | `#DFE6DD` |
| Plakietka | DejaVu Sans Bold | 77 px | tekst `#0A1310`, tło `#E0BD7C` |

Zasady:

- Krótka, konkretna informacja na górze; godzina i „Wstęp wolny” zawsze widoczne bez przewijania.
- Na jasnym tle (panel) tylko ciemne kolory; na ciemnym tle (zdjęcie) tylko jasne.
- Minimalny kontrast tekstu względem tła: ok. 4,5:1 dla małych elementów.

## Zdjęcie

- Zdjęcia wydarzenia pochodzą z galerii (`data/events.json` → `image` / `gallery`), nie
  są generowane.
- Kadr 4:3 przycinamy **symetrycznie od boków** (środek kadru), bez rozciągania.
- **Plakaty nigdy nie są przycinane** — jeśli źródłem jest plakat, wstawiamy go
  całkowicie (`object-fit: contain`) na przygaszonym tle; ten sam wzorzec obowiązuje
  w sliderze strony głównej.

## Wygenerowanie

```bash
scripts/boards/render-board.sh \
  --photo  assets/images/jpg/starogard-rynek-ratusz.jpg \
  --title  "Koncert|Sylwestrowy" \
  --eyebrow "KOCIEWIE LIVE · TCZEW" \
  --date    "31 GRUDNIA 2026 · PIĄTEK" \
  --hours   "18:00" \
  --venue   "Sala widowiskowa CKiS" \
  --badge   "WSTĘP WOLNY" \
  --out     assets/generated/boards/koncert-sylwestrowy-san-remo-na-bis-tczew-2026-4k-left.jpg
```

Warianty: `--variant left` (domyślny) lub `--variant panel`.

W wariancie „lewa kolumna” tytuł dzielimy znakiem `|` na linie (1.–3.), a w przypadku
„panelu dolnego” pierwsza linia trafia na górę panelu, druga na dół.
Rozmiar można nadpisać zmiennymi `W` i `H` (domyślnie 3840×2880).

## Publikacja

Nazwa pliku musi odpowiadać `slugowi` wydarzenia w `data/events.json`
(`<slug>-4k-left.jpg`, opcjonalnie `<slug>-4k-panel.jpg`). Strona plansz nie
sprawdza plików przez HTTP — GitHub Pages odpowiada 200 także dla nieistniejącej
ścieżki — dlatego wykorzystanie planszy określa indeks `data/boards.json`
(generowany przez `node scripts/boards-index.mjs`; test CI pilnuje jego
aktualności).

Plansze są zwykłymi plikami statycznymi w katalogu `assets/generated/boards/`, więc
trafiają na GitHub Pages bez dodatkowego kroku (builder artefaktu kopiuje cały
katalog `www32/assets/generated/`). Adres pliku:

`https://adrianmikigo-cloud.github.io/01/www32/assets/generated/boards/<slug>-4k-<wariant>.jpg`

Wszystkie pliki są też dostępne w przeglądarce jako osobna strona z karuzelą i pobieraniem: [plansze.html](plansze.html) (np. `https://adrianmikigo-cloud.github.io/01/www32/plansze.html`). Poza karuzelą strona ma pasek wyszukiwania i filtra miejscowości: wpisuje się tytuł, miejsce lub organizatora (z podpowiedziami), a lista kart i karuzela aktualizują się natychmiast; przycisk `/` przenosi fokus do wyszukiwarki.

## Miniatury

Galeria na `plansze.html` używa miniatur 512×384 z katalogu
`assets/generated/boards-thumbs/` (`<slug>-thumb.jpg`), żeby strona nie
ładowalała pełnych plików 4K. Generuje je `scripts/boards/make-thumbs.sh`
(ImageMagick, `-resize 512x384! -quality 82`); test `check-boards.mjs` pilnuje,
że każda plansza ma miniaturę.

## Checklista przed publikacją

- [ ] Proporcja 4:3 i rozmiar 3840×2880 (`identify`).
- [ ] Data i godzina zgodne z `data/events.json`.
- [ ] Brak przycięcia plakatu (jeśli źródło jest plakatem).
- [ ] Czytelność: kontrast tekstu, brak przekroczenia marginesu 230 px.
- [ ] Nazwa pliku zgodna ze slugiem wydarzenia.
