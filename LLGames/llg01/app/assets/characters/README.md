# Character library — LITTLE WORLD ADVENTURE

`characters/` holds the canonical artwork for the **playable main character**:

| Plik | Postać | Format | Uwagi |
|---|---|---|---|
| `hero.png` | **Mia** — główna bohaterka gry | 1024×640, 8 kolumn × 4 wiersze, komórka 128×160, RGBA | **Ten plik ładuje Phaser jako teksturę gracza** (`BootScene`, klucz `sheet-hero`). |
| `hero.json` | metadane `hero.png` | JSON | wymiary komórki, kolejność klatek, kierunki |

Kolejność klatek w każdym wierszu: `0–5` chód (6 klatek), `6` bezczynność, `7` radość.
Wiersze: `0` przód (down), `1` tył (up), `2` lewo, `3` prawo.

## Pozostałe postacie (NPC)

Arkusze NPC leżą w `../animations/` i nie są częścią biblioteki bohatera:
`granny_sheet.png`, `oskar_sheet.png`, `klara_sheet.png`, `gardener_sheet.png`, `child_sheet.png`.
Są identycznego formatu (1024×640, 8×4), więc można ich użyć jako dodatkowe
warianty tej samej „rodziny” graficznej. Graładowana jest wyłącznie postać
z tego katalogu — żaden inny plik nie jest przypisany do gracza.

## Regeneracja

`python3 tools/gen_sprites.py` odtwarza `../animations/*`, a następnie:

```bash
cp public/assets/animations/hero_sheet.png public/assets/characters/hero.png
cp public/assets/animations/hero_sheet.json public/assets/characters/hero.json
```
