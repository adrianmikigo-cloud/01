# Warsaw Five — gotowe prompty i następne 10 grafik

Bloki stałe kopiujesz bez zmian. Zmieniasz tylko `TEMAT`, `MIEJSCE`, `PORA`, `DETALE` (i `TOŻSAMOŚĆ`
przy portretach). Każda pozycja to **jeden obraz** — nie siatka, nie kolaż, nie „cztery warianty".

## Bloki stałe

### A. LOKACJA / TŁO (1600×672, 2.39:1, bez postaci)

```text
Cinematic 2.39:1 film still, painterly semi-realistic illustration, grounded stylised realism.

SUBJECT: {{TEMAT}}
PLACE: {{MIEJSCE}}
TIME: {{PORA}}

DETAILS: {{DETALE}}

LIGHT: one small warm practical light source (2700K bulb, string lights, lit window, torch) against a cold
teal-blue ambient fill from the night sky; thin volumetric mist where the light cuts through; wet surfaces
with vertical reflections, no mirror finish; deep shadow blocks in #0a0c0f and #1b2a33, warm accents only
in #e5a340 and #c4552f.

CAMERA: 35mm anamorphic still, horizon on the lower third, off-centre vanishing point, foreground cropped
by architecture (roof edge, railing, doorframe) for depth, three planes — dark foreground, lit middle
ground, misty background.

TEXTURE: used surfaces — patina, rust, chipped plaster, dust in the light, film grain ISO 400.

TECHNICAL: no people, no characters, no text, no letters, no signage lettering, no logos, no watermark,
no frame, no border, no UI. Sharp focus on the focal point, soft bokeh background. 1600x672.

EXCLUDE: text, typography, signage with letters, collage, contact sheet, mockup, signature, oversaturation,
HDR, purple or magenta cast, pastel palette, plastic surfaces.
```

### B. SCENA (1600×672, 2.39:1, postacie dozwolone)

```text
Cinematic 2.39:1 film still from an animated series, painterly semi-realistic illustration.
Characters are stylised but grounded — proportions of a 15-year-old, no cartoon exaggeration.

STORY BEAT: {{TEMAT}}
PLACE: {{MIEJSCE}}
TIME: {{PORA}}
WHO: {{KTO}} — {{CO_ROBIA}}

Same light, palette, texture and grain as block A: one warm practical, cold teal ambient, volumetric mist,
wet reflections, film grain.

CAMERA: staging in depth, figures readable by silhouette first, faces lit by the practical, horizon on a
third, foreground element cropped at frame edge.

TECHNICAL: no text, no letters, no logos, no watermark, no frame. Faces must be anatomically correct —
reject and regenerate if hands or faces are distorted. 1600x672.
```

### C. PROP (1408×768, 1.83:1, neutralne tło)

```text
Product-style still of a single worn object from an animated series, painterly semi-realistic rendering.

OBJECT: {{OBIEKT}}
OWNER: {{WŁAŚCICIEL}} — {{ZNACZENIE}}
CONDITION: clearly used — scratches, tape, fingerprints, patina, one repair that does not match

LIGHT: single warm key from upper left, cold teal fill from the right, soft shadow pooling under the object,
subtle dust in the beam. Object sits on a dark neutral surface (#0a0c0f), no environment, no props around it.

CAMERA: 85mm, slight three-quarter angle, object fills 70% of frame, sharp focus across the whole object.

TECHNICAL: no text, no labels, no letters, no logos, no watermark, no frame, no hands, no people. 1408x768.

EXCLUDE: glossy product render, white background, reflection sheet, collage, multiple angles in one image.
```

### D. PORTRET (768×1376 pion dla głównej obsady, 1408×768 poziom dla dorosłych)

```text
Cinematic character portrait for an animated series, painterly semi-realistic style, chest-up framing.

IDENTITY: {{TOŻSAMOŚĆ}} — age {{WIEK}}, {{WŁOSY}}, {{TWARZ}},
wearing {{UBIÓR}}, signature detail: {{SIGNATURE}}
EXPRESSION: {{EMOCJA}} — held, not theatrical
PLACE: {{MIEJSCE}} (blurred)

LIGHT: warm key from screen-left (2700K), cold teal rim from behind, background falling into bokeh with
2–3 out-of-focus warm points of light. Skin keeps its texture — freckles, pores, no airbrushing.

PALETTE: {{PALETA}} — keep these exact accents in costume and light.

CAMERA: 85mm, shallow depth of field, eye-level, eyes in the upper third.

TECHNICAL: no text, no logo, no watermark, no frame, no extra people. Hands out of frame if not needed.
Anatomically correct face and ears; regenerate if the eyes or teeth are wrong.
```

## Następne 10 grafik

Dobrane tak, żeby **domknąć świat, a nie dublować to, co jest**. Każda ma już miejsce w danych,
w grze albo w segregacji. Kolejność = kolejność robienia.

---

### 01. `location-wisla-boulevards-winter-dawn` — Powiśle, bulwary w zimowy świt
**Dlaczego:** Powiśle ma tylko 3 plansze, a jest domem Zosi. Zima + świt to jedyna kombinacja, której
w cyklu nie ma (`-winter` istnieje tylko dla Łazienek).
**Plik:** `assets/img/locations/location-wisla-boulevards-winter-dawn.png` (1600×672)
**Blok:** A · **PORA:** `dawn, winter, thin ice on the river, breath-fog`
**MIEJSCE:** `Vistula boulevards below the Old Town escarpment, empty promenade, frosted railings`
**DETALE:** `frozen puddles cracked like glass; one still-lit street lamp; a bench with snow on the seat, not on the back; the river pale grey-green; a single set of footprints`
**Wpięcie:** `project.json` → `locations` (`district: "Powiśle"`), potem pipeline z `SKILL.md`.

---

### 02. `location-underground-passage-srodmiescie-night` — Śródmieście, podziemne przejście
**Dlaczego:** Gra ma 8 kafli na dzielnicę, a Śródmieście ma ich 6. Podziemne przejście to ikona miasta,
której nie ma w żadnym pliku — i naturalna „brama" do tajemnicy mapy.
**Plik:** `assets/img/locations/location-underground-passage-srodmiescie-night.png` (1600×672)
**Blok:** A · **PORA:** `night, after the last metro, wet tiles`
**MIEJSCE:** `pedestrian underpass under Marszałkowska, tiled walls, low ceiling, stairs up at both ends`
**DETALE:** `a row of fluorescent tubes with one dead; graffiti scratched, not sprayed; a closed kiosk with a metal shutter; reflections doubling the corridor; a puddle at the bottom of the stairs`
**Wpięcie:** `locations`, `district: "Śródmieście"` → wchodzi na planszę gry.

---

### 03. `location-old-town-cellar-vault-night` — Stare Miasto, piwnica pod Rynkiem
**Dlaczego:** Stare Miasto ma jedną planszę i jest w niej tylko rynek. Scena „The Map Room" dzieje się
**pod** dziedzińcem — brakuje jej planszy.
**Plik:** `assets/img/locations/location-old-town-cellar-vault-night.png` (1600×672)
**Blok:** A · **PORA:** `night, underground, lamp only`
**MIEJSCE:** `brick vaulted cellar under the Old Town square, low arches, earthen floor`
**DETALE:** `one caged bulb on a long cable; stacked wooden crates stencilled with numbers (no words); a bricked-up arch that is slightly newer than the wall; damp patches shaped like countries; a folding chair`
**Wpięcie:** `locations`, `district: "Stare Miasto"`.

---

### 04. `location-tram-depot-interior-dawn` — Wola, hala zajezdni od środka
**Dlaczego:** Zajezdnia istnieje tylko z zewnątrz (`location-tram-depot-night`). Wnętrze hali to
naturalna scena dla Kuby i miejsce, w którym stoi tramwaj nr 4.
**Plik:** `assets/img/locations/location-tram-depot-interior-dawn.png` (1600×672)
**Blok:** A · **PORA:** `dawn, cold blue light through high windows, dust in the air`
**MIEJSCE:** `interior of a tram depot hall, four rails converging, inspection pit, overhead catenary`
**DETALE:** `one 1948 tram under a work lamp, doors open; oil stains in the pit; a wall of hanging tools; a kettle on a stool; pigeons in the roof trusses`
**Wpięcie:** `locations`, `district: "Wola"`.

---

### 05. `scene-13-the-street-that-wasnt` — scena 13, pierwszy kadr sezonu 2
**Dlaczego:** Sezon ma 12 scen i kończy się na „The Second Map". Nowy materiał potrzebuje **pierwszej**
sceny kolejnego łuku — inaczej galeria i segregacja nie mają co pokazać.
**Plik:** `assets/img/scenes/scene-13-the-street-that-wasnt.png` (1600×672)
**Blok:** B · **PORA:** `night, rain just stopped`
**KTO:** `Zosia (red curly hair under a mustard beanie, denim jacket with patches) and Kuba (buzz cut, brass goggles on forehead, olive bomber)`
**CO_ROBIA:** `stand at a gap between two tenements where a street should be — Zosia holds the sketchbook open, Kuba looks up at the missing wall`
**STORY BEAT:** `the map draws a street that exists in the drawing but not in the city — and the gap is the width of a street`
**Uwaga:** w `project.json` **musisz** dodać `"act": "Act I"` (nowy łuk), inaczej segregacja zgadnie akt z numeru 13 → akt 5 → błąd.
**Wpięcie:** `scenes` + `act`, potem `segreguj.mjs`.

---

### 06. `scene-14-the-roof-garden-in-winter` — scena 14, oddech po napięciu
**Dlaczego:** Cykl nie ma jeszcze sceny **cichej** w zimie. „The Empty Seats" pełni tę rolę latem —
zima daje inny rejestr i wykorzystuje Łazienki, których nie użyła żadna scena.
**Plik:** `assets/img/scenes/scene-14-the-roof-garden-in-winter.png` (1600×672)
**Blok:** B · **PORA:** `winter dusk, snow on the hedges, blue hour`
**KTO:** `Mila (short braids, red running jacket, stopwatch on the wrist) alone`
**CO_ROBIA:** `sits on the library roof-garden parapet, legs over the city, stopwatch in her hand, not looking at it`
**STORY BEAT:** `the first time she stops running`
**Wpięcie:** `scenes` + `"act": "Act I"`.

---

### 07. `prop-kuba-multimeter` — prop Kuby, brakujący w kolekcji
**Dlaczego:** Każdy z piątki ma prop z wyjątkiem Kuby (jego „propy" to skrzynka z narzędziami i klucz
antenowy, oba cudze). To luka w kolekcji, nie w scenariuszu.
**Plik:** `assets/img/props/prop-kuba-multimeter.png` (1408×768)
**Blok:** C · **OBIEKT:** `an old analogue multimeter, cracked glass, needle bent, leads taped`
**WŁAŚCICIEL:** `Kuba` · **ZNACZENIE:** `the only instrument that says the city is not where it should be`
**Wpięcie:** `props` (`owner: "kuba"`), potem `build_assets.py`.

---

### 08. `prop-zosia-pencil-tin` — drugi prop Zosi (pudełko po kredkach)
**Dlaczego:** Galeria propów jest jedyną kategorią, gdzie jeden bohater ma dwa przedmioty — a Zosia,
główna bohaterka, ma tylko szkicownik. Puszka po kredkach domyka jej „warsztat".
**Plik:** `assets/img/props/prop-zosia-pencil-tin.png` (1408×768)
**Blok:** C · **OBIEKT:** `a dented tin pencil case, lid bent, five pencil stubs of different lengths, one brush`
**WŁAŚCICIEL:** `Zosia` · **ZNACZENIE:** `she never throws away a pencil that still draws`
**Wpięcie:** `props` (`owner: "zosia"`).

---

### 09. `background-metro-platform-plate` — tło wielokrotnego użytku
**Dlaczego:** Są trzy tła (warsztat, parapet, dach w deszczu), ale **żadne nie jest wnętrzem
publicznym**. Sceny dialogowe w metrze muszą dziś używać pełnej lokacji.
**Plik:** `assets/img/backgrounds/background-metro-platform-plate.png` (1600×672)
**Blok:** A (wariant „plate": `painted as a reusable plate, symmetrical staging, no characters`) · **PORA:** `night, last train gone`
**MIEJSCE:** `metro platform, tiled columns, yellow safety line, tunnel mouth at both ends`
**DETALE:** `one lit vending machine as the only warm source; clock without hands visible; bench with a folded newspaper; the tunnel absolutely black`
**Wpięcie:** `backgrounds` (`{id, title, note, file, image}`).

---

### 10. `location-praga-zabkowska-courtyard-dusk` — Praga, podwórko przy Ząbkowskiej
**Dlaczego:** Praga ma 8 kafli, ale wszystkie „nocne". Brakuje **zmierzchu** — pory, w której Kuba
wraca z warsztatu, i jedynej, w której podwórko jest jeszcze ciepłe.
**Plik:** `assets/img/locations/location-praga-zabkowska-courtyard-dusk.png` (1600×672)
**Blok:** A · **PORA:** `dusk, sky still warm at the top, courtyard already in shadow`
**MIEJSCE:** `Praga courtyard off Ząbkowska street, wooden galleries, cobbles, one birch tree`
**DETALE:** `laundry lines crossing the courtyard; a bicycle chained to a downpipe; a shrine with a candle on the wall; a football against the wall; windows lit one by one`
**Wpięcie:** `locations`, `district: "Praga"` → wchodzi na planszę gry (limit 8 kafli: sprawdź, czy nie wypycha innej — `gra.pokoje()` bierze pierwsze 8).

---

## Czego **nie** robić w tej dziesiątce

- Nie dodawaj nowej postaci — obsada jest zamknięta i opisana w `project.json`.
- Nie rób „sheetu" z czterema ujęciami jednej lokacji. Jeden obraz = jedno ujęcie.
- Nie zmieniaj palety żadnej z piątki, żeby „lepiej pasowała do nowej planszy".
- Nie podpisuj plików po polsku i nie dodawaj `-final`, `-v2`, `-new`.

## Po wygenerowaniu — szybka kontrola

```bash
cd WARSAW-FIVE
python3 tools/build_assets.py       # thumbs + img-webp + manifest
node tools/check_assets.mjs         # 0 braków
node tools/gra-assets.mjs           # pochodne do gry
node tools/segreguj.mjs             # seg/<akt>/<dzielnica>/…
node tests/e2e.mjs                  # portfolio
node tests/gra-e2e.mjs              # gra + segregacja
```

Wszystkie sześć muszą przejść **przed** commitem. Jeśli `segreguj.mjs --check` zgłasza brak, to znaczy,
że `gra-assets.mjs` nie wygenerował któregoś wariantu (najczęściej `-320` przy portrecie).
