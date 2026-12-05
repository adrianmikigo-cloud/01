# Tests

Two suites, both headless, both run by `npm test` (and by the deploy workflow).

## 1. `smoke.mjs` — logic, content and a full playthrough

Bundles the Phaser-free logic layer with Vite, runs it in Node with a
`localStorage` shim and checks:

- **content integrity** — every location, exit target, item, puzzle and dialogue
  branch exists; every referenced background/icon/sprite/audio file is on disk;
- **save / load / reset** — including corrupt-save handling;
- **doors and movement** — the locked front door, blocked exits, room transitions;
- **a complete Episode 01 walkthrough** — every item, every puzzle (code, magpie
  trade, clock quiz, flashlight hidden-object), the tin key, the crowbar, the
  main quest reaching `Episode Completed`;
- **dialogue data** — each root node, each branch target, each reward item;
- **settings persistence**.

≈292 assertions.

## 2. `ui-dom.mjs` — real UI in jsdom

Bundles the actual `src/main.ts` (Phaser, Howler and GSAP stubbed), boots it in
jsdom, clicks **NEW GAME** and then drives the interface:

- title screen buttons, Phaser game config (1280×720, FIT)
- HUD quest tracker and location chip, save written on launch
- inventory (empty state, item cards, item detail), journal objectives,
  map with every location, achievements grid + statistics, settings switches,
  pause menu, about panel
- dialogue: speaker, choices, advance to reply
- all four puzzles end-to-end through real DOM clicks, including wrong/right
  code entry and the hint button
- pickups produce toasts and inventory slots
- keyboard shortcuts (I / J / M / Esc)
- victory screen
- zero uncaught runtime errors

≈55 assertions.

Run them with `npm run test:logic` / `npm run test:ui`.
