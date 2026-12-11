# KINETIC / 13 BETA — Motion Lab

Public preview path on GitHub Pages: `https://adrianmikigo-cloud.github.io/01/www13BETA/`

The stable `www13/` site is left unchanged. This beta copy adds a live design laboratory with:

- 9 responsive layout presets: Atelier, Kino, Editorial, Bento, Masonry, Galeria, Immersive, Minimal and Slider (a 10-frame portfolio carousel).
- 8 palettes: Cyber Cyan, Ivory/Vermilion, Obsidian Gold, Arctic Silver, Amber Midnight, Acid Graphite, Ultraviolet, Jade Copper.
- 6 motion profiles: Kinowy, Sprężysty, Dryf, Świetlny, Cząsteczki, Spokojny.
- Independent visual-effect switches: cursor spotlight, scroll parallax, film grain, animated aurora and page-transition curtain.
- A shared intensity slider that tunes the live spotlight, parallax, grain and aurora effects; reduced-motion preferences remain respected.
- A layout scrubber slider synchronized with all 9 selectable layout cards.
- The Slider layout adds 10 selectable portfolio frames, previous/next controls, keyboard arrow navigation, category filtering and a responsive thumbnail rail.
- A dedicated Motion Playground with three fresh CSS animation studies (orbit, silk ribbons, resonance), replay impulses, and a shared 50–150% tempo slider in both the showcase and lab. Tempo is saved and shareable via `tempo`; reduced-motion simulations disable the showcases.
- Visual testing tools: A/B baseline/effects toggle, responsive iframe previews at desktop/tablet/mobile CSS widths, randomize, replay and four presets.
- Accessibility checks: simulate reduced motion, preview high contrast, and inspect live WCAG contrast ratios for main, secondary and accent tokens.
- An optional requestAnimationFrame FPS estimate (starts only when enabled and pauses when the tab is hidden).
- Shareable URLs (`layout`, `palette`, `motion`, `effects`, `intensity`, `tempo`, `ab`, `reduce`, `contrast` query parameters), saved preferences, reset, keyboard shortcut **L**, Escape-to-close and focus restoration.
- A `noindex` directive so the experimental duplicate does not compete with the stable page in search results.

## Validation

Static JavaScript syntax, local HTML references and local HTTP asset requests should be checked before publishing. Browser rendering and visual regression must be tested with a browser-automation setup that is already installed; do not claim those tests passed when no browser is available.
