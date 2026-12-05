# Game Scenario — The Missing Key · Episode 01

## Source of truth and scope

The story and mission content in this game is adapted from the existing `GRAFIKA INTERFEJSU 01/SCENARIUSZ_I_MISJE.md` in this same repository. The `LLGames/llg02/index.html` page is a small mission-log prototype; it does not contain a richer canonical script. Mission titles, locations, residents, collectible clues and the ending below therefore follow the source Markdown rather than treating that prototype's generic side-task list as a full script.

The episode's original story is titled **„Sekret starego zegara miasteczka”**. The episode subtitle **The Missing Key** frames the brass key found in the new home as the first gameplay objective, without changing the established conclusion: the residents help return the founder's Golden Pocket Watch to the town.

## Canonical story summary

A young explorer has just moved with family into a new home. On the first morning, a brass key and a letter bearing a compass symbol are discovered in the bedroom. The trail reveals that the town founder hid the Golden Pocket Watch and pieces of a mechanical puzzle in meaningful places around the neighbourhood. The explorer works with the gardener, neighbour, shopkeeper, girl in the red coat, librarian Elara and mechanic Jax. Clues lead from home and garden to the shop, park, library and old workshop. The finale restores the pocket watch as a shared town keepsake.

## Characters (names used only where present in source graphics / project)

- **Young explorer** — the mustard-jacketed, teal-scarf protagonist from `hero_main_sheet.png`; player-controlled.
- **Gardener** — gardener sprite-sheet resident; gives the garden clue.
- **Neighbour** — woman in a rust cardigan; shares the street letter.
- **Shopkeeper** — shopkeeper sprite-sheet resident; exchanges town map for coins.
- **Girl in the red coat** — townsfolk sheet character; points to the park card.
- **Elara** — name printed on the quest-character sheet (“ELARA (LIBRARIAN)”).
- **Jax** — name printed on the quest-character sheet (“JAX (MECHANIC)”).

## Main mission sequence (12)

The game implements the following order from the source. Each objective advances through an actual hotspot or solved puzzle; there is no “complete mission” shortcut button.

1. **M01 — Tajemnica nowego domu** · Bedroom: find the compass letter and brass key beneath the floorboard, solve the wardrobe combination (314), then open the hallway entrance.
2. **M02 — Sekret salonu** · Living room: search the sofa and inspect the old photograph on the chest.
3. **M03 — Zagadka kuchennej szafki** · Kitchen: find the code note at the fridge and answer the compass-symbol quiz at the oven.
4. **M04 — Ślad w łazience** · Bathroom: find the flashlight under the sink cabinet and reveal the glowing mirror symbol.
5. **M05 — Zamknięty korytarz** · Hallway: use the brass key to open the old keepsake chest and discover a map fragment.
6. **M06 — Narzędzia z garażu** · Garage: collect a screwdriver, batteries and magnet; inspect the bicycle.
7. **M07 — Tajemnica ogrodu** · Garden: ask the gardener about the compass, then search beneath the shrub for a puzzle piece.
8. **M08 — List ze skrzynki** · Street: talk to the neighbour and collect the founder's letter from the mailbox.
9. **M09 — Zakupy u sklepikarza** · Shop: talk to the shopkeeper and exchange earned coins for the town map.
10. **M10 — Poszukiwania w parku** · Park: help the girl in the red coat and find the access card by the fountain.
11. **M11 — Archiwum biblioteki** · Small library: speak to Elara, order the dated books (1912–1924–1938), then take the workshop diagram.
12. **M12 — Finał w warsztacie** · Workshop: speak to Jax, solve the gear order (241), open the mechanism and recover the Golden Pocket Watch.

Rewards are coins, clues, collected objects, unlocked areas and the six achievement badges. Side quests are optional and never block the ending.

## Twenty source side quests

All 20 names and locations come from the source scenario. Each is activated by interacting with its listed hotspot; the game records completion and awards coins. Some hotspots overlap main-story objects, allowing both systems to progress from the same visit.

| ID | Source task | Location | Note |
|---|---|---|---|
| S01 | Zagubiony klucz sąsiadki | Street | Key prop / clue |
| S02 | Latarka bez baterii | Garage | Battery box; flashlight is found in the bathroom story task |
| S03 | Porządek w kuchennych półkach | Kitchen | Shelf interaction |
| S04 | Zagubiona moneta pod kanapą | Living room | Sofa interaction |
| S05 | Wiadomość w skrzynce pocztowej | House exterior | Mailbox interaction |
| S06 | Podlewanie kwiatów ogrodnika | Garden | Flower bed interaction |
| S07 | Naprawa roweru | Garage | Bicycle; screwdriver is available from the main garage task |
| S08 | Zaginiona karta biblioteczna | Small library | Library-card hotspot |
| S09 | Tajemniczy symbol na placu zabaw | Playground | Engraved-symbol hotspot |
| S10 | Pomoc sklepikarzowi w liczeniu monet | Shop | Coin-counter hotspot |
| S11 | Zdjęcie z dawnych lat | Bedroom | Photo hotspot |
| S12 | Magnes i zagubiona śrubka | Workshop | Magnet/screw hotspot |
| S13 | List do sąsiadki | Street | Letter hotspot |
| S14 | Odczytanie starej mapy | Park | Map hotspot |
| S15 | Ukryta kartka w szufladzie | Bedroom | Drawer hotspot |
| S16 | Naprawa latarni ulicznej | Street | Lamp hotspot; battery use is supported |
| S17 | Skrzynia pełna pamiątek | Hallway | Chest hotspot |
| S18 | Zagadka zegara w salonie | Living room | Clock hotspot |
| S19 | Poszukiwanie brakującego puzzla | Playground | Puzzle-piece hotspot |
| S20 | Opieka nad śladami zaginionego pupila | Park | Tracks only. **BRAKUJĄCY ASSET:** no standalone animal graphic exists in the library, so no pet sprite is fabricated. |

## Dialogues and puzzles

NPC dialogue choices are explicit in `src/data/campaign.ts`. The six named residents offer branches, clues and repeatable conversations. Four implemented challenges are:

- Bedroom combination: 314, deduced from the compass letter's three symbols.
- Kitchen quiz: identify the compass as the direction-finding mark.
- Library order: 1912–1924–1938, earliest to latest.
- Workshop gears: 241, the order described by Jax.

## Implementation notes / declared limits

- The source illustrations are full painted room scenes, not separable layered furniture. Interactable hotspots are overlaid on those real paintings; the game does not claim to physically open each painted cupboard as a separately animated asset.
- The protagonist and residents use transparently cropped images extracted from the existing reference sprite sheets. The full sheets remain included for provenance.
- There is no standalone animal, food or clothing icon set in the source library. The park pet-tracks task explicitly avoids inventing an animal image.
