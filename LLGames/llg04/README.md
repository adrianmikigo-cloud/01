# Little World Adventure — The Missing Key (Episode 01)

A standalone browser adventure built in Phaser 3.90 + TypeScript + Vite, using the existing Little World Adventure art and source campaign in this repository.

## Run

```bash
cd LLGames/llg04
npm install
npm run dev
```

`npm run build` runs the TypeScript check, then creates `dist/`. The repository's GitHub Pages source is currently the legacy `main` branch root. To preserve the other published projects, the stable root entry `index.html` loads the deterministic `dist/assets/game.js` bundle. The deterministic vendor chunks and `dist/assets/game.js` bundle must be committed when the game is updated; no Pages workflow is added because changing the repository-wide Pages deployment to an Actions artifact would replace the existing root site.

## Controls

- **WASD / arrow keys** — walk around the painted location.
- **E / Space** — interact with the nearest hotspot.
- **Click / tap** — approach a highlighted hotspot; interaction starts when close.
- **I** — inventory, **M** — map, **J** — journal, **Esc** — pause.
- **Touch** — drag the on-screen joystick; use the gold interaction button.

## Included gameplay

- 14 unlockable real painted locations, overlaid with clickable interaction markers and a walkable protagonist.
- A 12-mission story following `GRAFIKA INTERFEJSU 01/SCENARIUSZ_I_MISJE.md`, including the brass key, compass letter, resident dialogue, town map, library archive and Golden Pocket Watch ending.
- 20 source-listed side quests, coin rewards, item descriptions/selection, four answer-checked puzzles, map, journal, six achievements, dialogue choices, sound toggle, auto-save and manual-save control.
- Local progress in `localStorage`; new game/reset and continue.
- Responsive desktop/mobile layout and keyboard/touch control.

## Source material / known gaps

See `GAME-SCENARIO.md`, `ASSET-SOURCES.md` and `public/assets/ASSET-MANIFEST.md`. Full source sheets are preserved alongside character cutouts. The rooms are painted single-layer illustrations, so interactions use hotspots rather than claiming separate animated cupboard/door layers. No standalone animal sprite exists; side quest S20 is tracks-only and calls out **BRAKUJĄCY ASSET**.

## Checks

```bash
npm test
npm run typecheck
npm run build
```
