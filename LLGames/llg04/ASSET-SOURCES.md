# Asset Sources — llg04

All artwork below reuses files already committed to this repository under `GRAFIKA INTERFEJSU 01/`. No external/stock images or new generated characters were substituted. Room illustrations were converted from source PNG to WebP (quality 83) to reduce first-load size; other original art sheets are preserved in this isolated game's `public/assets/`. `hero-front.png`, the six `hero-walk-*.png` frames and NPC PNGs are transparent crops prepared from their named original sheets for in-world sprites/dialogue portraits. Audio was reused from the established LLGames shared sound folder.

## Room illustrations

| In-game asset | Original source | Category / usage | Status |
|---|---|---|---|
| `public/assets/rooms/01_hero_house_exterior.webp` | `GRAFIKA INTERFEJSU 01/B_LOKACJE/01_hero_house_exterior.png` | House exterior / mailbox and entrance | Shared source, converted to WebP derivative (83 quality) |
| `public/assets/rooms/02_bedroom.webp` | `.../B_LOKACJE/02_bedroom.png` | M01 and S11/S15 | Shared source, converted to WebP derivative (83 quality) |
| `public/assets/rooms/03_living_room.webp` | `.../B_LOKACJE/03_living_room.png` | M02 and S04/S18 | Shared source, converted to WebP derivative (83 quality) |
| `public/assets/rooms/04_kitchen.webp` | `.../B_LOKACJE/04_kitchen.png` | M03 and S03 | Shared source, converted to WebP derivative (83 quality) |
| `public/assets/rooms/05_bathroom.webp` | `.../B_LOKACJE/05_bathroom.png` | M04 | Shared source, converted to WebP derivative (83 quality) |
| `public/assets/rooms/06_hallway.webp` | `.../B_LOKACJE/06_hallway.png` | M05 and S17 | Shared source, converted to WebP derivative (83 quality) |
| `public/assets/rooms/07_garage.webp` | `.../B_LOKACJE/07_garage.png` | M06 and S02/S07 | Shared source, converted to WebP derivative (83 quality) |
| `public/assets/rooms/08_garden.webp` | `.../B_LOKACJE/08_garden.png` | M07 and S06 | Shared source, converted to WebP derivative (83 quality) |
| `public/assets/rooms/09_street.webp` | `.../B_LOKACJE/09_street.png` | M08 and S01/S13/S16 | Shared source, converted to WebP derivative (83 quality) |
| `public/assets/rooms/10_shop.webp` | `.../B_LOKACJE/10_shop.png` | M09 and S10 | Shared source, converted to WebP derivative (83 quality) |
| `public/assets/rooms/11_park.webp` | `.../B_LOKACJE/11_park.png` | M10 and S14/S20 | Shared source, converted to WebP derivative (83 quality) |
| `public/assets/rooms/12_playground.webp` | `.../B_LOKACJE/12_playground.png` | S09/S19 | Shared source, converted to WebP derivative (83 quality) |
| `public/assets/rooms/13_library.webp` | `.../B_LOKACJE/13_library.png` | M11 and S08 | Shared source, converted to WebP derivative (83 quality) |
| `public/assets/rooms/14_workshop.webp` | `.../B_LOKACJE/14_workshop.png` | M12 and S12 | Shared source, converted to WebP derivative (83 quality) |

## Character reference art and usable sprites

- Full sheets `public/assets/characters/hero_main_sheet.png`, `hero_alt_poses_sheet.png`, `npc_gardener_sheet.png`, `npc_neighbor_sheet.png`, `npc_shopkeeper_sheet.png`, `npc_townsfolk_kids_sheet.png`, `npc_quest_characters_sheet.png` are copied from the matching `GRAFIKA INTERFEJSU 01/A_POSTACIE/` files.
- `hero-front.png`, `hero-walk-1.png`–`hero-walk-6.png`, `gardener.png`, `neighbor.png`, `shopkeeper.png`, `girl.png`, `librarian.png` and `mechanic.png` are transparent PNG crops of the matching original sheets, used to render the player and resident figures. These are derived from existing art, not new designs.

## Interface, collectible, furniture and world art

- All ten PNG files in `public/assets/ui/` come from `GRAFIKA INTERFEJSU 01/F_UI/`. The game uses the start illustration and logo on its title screen; the painted map in the map panel; puzzle, journal, dialogue and victory art in their matching windows. `ui_buttons_and_inventory_icons.png`, `ui_notifications_achievements.png` and `ui_pause_screen.png` are retained in-project as available UI library references.
- `public/assets/items/collectibles_clues_pack.png` and `collectibles_tools_puzzles_pack.png` come from `GRAFIKA INTERFEJSU 01/D_PRZEDMIOTY/`; these illustrate the clue and puzzle panels. Item names/icons in HUD are rendered as accessible text/emoji, not falsely extracted as a transparent icon atlas.
- All three `public/assets/furniture/*.png` files come from `GRAFIKA INTERFEJSU 01/C_MEBLE/`; furniture is already painted into the corresponding room images, while the packs remain included as reusable prop sheets.
- Both `public/assets/environment/*.png` files come from `GRAFIKA INTERFEJSU 01/E_SWIAT/` and are included for nature/town-prop reference.
- Audio files under `public/assets/audio/` (`tap`, `pop`, `door`, `take`, `drop`, `happy`, `step`) are copies from `LLGames/snd/`, the existing shared LLGames sound pack.

## Missing source material (not fabricated)

- No separate animal sprite exists. S20 uses the existing park background and tracks-only task description; the absent pet sprite is explicitly called **BRAKUJĄCY ASSET** in the journal and scenario document.
- No standalone food/drink or clothing icon set exists. Clothing appears only as part of the original characters, and food is not rendered as a fabricated collectible.
