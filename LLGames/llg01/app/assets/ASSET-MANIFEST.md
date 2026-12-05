# ASSET MANIFEST — Little World Adventure · Episode 01

Every file below exists in this repository. Sizes are the actual pixel sizes of
the file on disk; WebP files use quality 88.

Legend for **Źródło** (source):
- **AI** — painted illustration generated with the image model.
- **GEN** — drawn procedurally by `tools/gen_sprites.py`, `tools/gen_brand.py`
  or `tools/gen_audio.py` (reproducible, no external samples).
- **STAGE** — temporary painted composition (`tools/gen_pending_rooms.py`),
  replaced by a bespoke AI painting as soon as an art slot is free. The file
  path never changes, so nothing in the game breaks.

---

## 1. Backgrounds & key art

| Plik | Rozmiar | Źródło | Przeznaczenie | Gdzie użyty |
|---|---|---|---|---|
| `backgrounds/keyart-title.webp` | 1280×715 | AI | Ilustracja tytułowa wioski | Ekran startowy (`#title-screen`), ekran zwycięstwa, `og:image` |

## 2. Rooms (wnętrza)

| Plik | Rozmiar | Źródło | Lokacja | Gdzie użyty |
|---|---|---|---|---|
| `rooms/bedroom.webp` | 1280×715 | AI | Sypialnia | `LOCATIONS[bedroom]`, start gry |
| `rooms/hallway.webp` | 1280×715 | AI | Korytarz + drzwi wejściowe | `LOCATIONS[hallway]` |
| `rooms/kitchen.webp` | 1280×715 | AI | Kuchnia | `LOCATIONS[kitchen]` |
| `rooms/livingroom.webp` | 1280×715 | AI | Salon | `LOCATIONS[livingroom]` |
| `rooms/bathroom.webp` | 1280×715 | AI | Łazienka | `LOCATIONS[bathroom]` |
| `rooms/garage.webp` | 1280×715 | AI | Garaż / warsztat domowy | `LOCATIONS[garage]` oraz tło zagadki „Dark Corner” |

## 3. Environments (plener)

| Plik | Rozmiar | Źródło | Lokacja |
|---|---|---|---|
| `environments/garden.webp` | 1280×715 | AI | Ogród |
| `environments/street.webp` | 1280×715 | AI | Ulica Sunny Hill |
| `environments/park.webp` | 1280×715 | AI | Park |
| `environments/shop.webp` | 1280×720 | STAGE | Sklep Klary |
| `environments/library.webp` | 1280×720 | STAGE | Biblioteka |
| `environments/workshop.webp` | 1280×720 | STAGE | Pracownia zegarmistrza |
| `environments/playground.webp` | 1280×720 | STAGE | Plac zabaw |

### 3a. Makieta ekranu startowego

| Plik | Rozmiar | Przeznaczenie |
|---|---|---|
| `backgrounds/title-preview.svg` | 1280×720 | Wektorowa makieta ekranu startowego (logo + przyciski), używana jako podgląd przed startem gry i og:image dla katalogu projektów |

## 4. Characters (sprite sheets + json)

Wszystkie arkusze: **1024×640 px**, siatka **8 kolumn × 4 wiersze**, komórka
**128×160**, przezroczyste tło. Kolumny 0–5 = chód, 6 = bezczynność,
7 = radość. Wiersze: przód (down), tył (up), lewo, prawo.

| Plik | Postać | Źródło | Gdzie użyty |
|---|---|---|---|
| `animations/hero_sheet.png` + `.json` | Mia (bohaterka) | GEN | Gracz w każdej lokacji, awatary dialogów |
| `animations/granny_sheet.png` | Babcia (NPC) | GEN | Postać drugoplanowa, awatar zapasowy |
| `animations/oskar_sheet.png` | Pan Oskar | GEN | `street`, dialog „oskar” |
| `animations/klara_sheet.png` | Klara piekarka | GEN | `street`, `shop`, dialog „klara” |
| `animations/gardener_sheet.png` | Ben ogrodnik | GEN | `garden`, dialog „gardener” |
| `animations/child_sheet.png` | Pip | GEN | `park`, dialog „child” |
| `characters/` | — | AI | Miejsce na portrety malarskie (rezerwa) |

Animacje Phaser tworzone w `BootScene.createAnimations()`:
`<sheet>-walk-down|up|left|right`, `<sheet>-idle-…`, `<sheet>-cheer`.

## 5. Items (ikony ekwipunku, PNG 128×128, przezroczyste)

Wszystkie wygenerowane przez `tools/gen_sprites.py` (GEN), używane w ekwipunku,
panelu przedmiotu, zagadkach i powiadomieniach.

`note, photo, coin, map, book, tin, magnet, flashlight, battery, button,
screwdriver, crowbar, bread, acorn, diary, gear, paperclip, cheese, apple,
candle, stamp, leaf, mail, lens, feather, glue, ribbon, key, tin_key`

Ścieżka: `items/<id>.png` — mapowana w `src/game/data/items.ts` (`icon`).

## 6. UI

| Plik | Rozmiar | Źródło | Przeznaczenie |
|---|---|---|---|
| `ui/logo.png` | 512×512 | GEN | Logo gry, favicon, karta „About” |
| `ui/logo-180.png` | 180×180 | GEN | `apple-touch-icon` |
| `ui/favicon.png` | 64×64 | GEN | Ikona przeglądarki |
| `ui/logo.src.svg` | wektor | GEN | Źródło logo (nie ładowane w grze) |

Ikony interfejsu (ekwipunek, mapa, dziennik, osiągnięcia, menu, joystick) są
rysowane w CSS/SVG w `src/ui/` — nie wymagają plików graficznych.

## 7. Audio (`audio/`, WAV 22 050 Hz mono, Źródło: GEN)

| Plik | Długość | Przeznaczenie |
|---|---|---|
| `click.wav` / `hover.wav` | 0,09 / 0,07 s | kliknięcia i najechanie |
| `pickup.wav` | 0,50 s | podniesienie przedmiotu |
| `door.wav` | 0,50 s | przejście między lokacjami |
| `locked.wav` | 0,40 s | zamknięte drzwi / zły przedmiot |
| `unlock.wav` | 0,50 s | otwarcie zamka, szuflady |
| `correct.wav` / `wrong.wav` | 0,90 / 0,34 s | zagadki |
| `achievement.wav` | 1,30 s | osiągnięcie / ukończenie misji |
| `step.wav` | 0,10 s | kroki (limitowany w `Audio.ts`) |
| `drawer.wav` / `page.wav` / `pop.wav` / `rustle.wav` | 0,42 / 0,30 / 0,20 / 0,40 s | interakcje |
| `win.wav` | 2,10 s | finał odcinka |
| `theme_home.wav` | 10,80 s | motyw domu (pętla) |
| `theme_village.wav` | 12,00 s | motyw wioski (pętla) |
| `theme_mystery.wav` | 14,40 s | warsztat / biblioteka (pętla) |

## 8. Dane

| Plik | Przeznaczenie |
|---|---|
| `data/game-data.json` | Eksport wszystkich danych gry (lokacje, przedmioty, zagadki, dialogi) do wglądu i testów |

Dane w kodzie: `src/game/data/*.ts` (lokacje, przedmioty, dialogi, misje,
osiągnięcia, typy) oraz `src/systems/Puzzles.ts`.

---

**Regeneracja:** `npm run assets` odtwarza wszystkie assety GEN (grafika
postaci, ikony, logo, dźwięki). Assety AI i STAGE są plikami źródłowymi.
