# IMAGE STUDIO

**One photo → many styles → camera frames → animation prompts.**
A local-first studio for turning a single source photograph into independent visual
interpretations, and from them into ready-to-paste Google Flow animation prompts.

Published at **https://adrianmikigo-cloud.github.io/01/IMAGE-STUDIO/**
→ forwards to `…/IMAGE-STUDIO/app/` (Pages legacy deploy serves the `main` branch
root, so the built app is committed in [`app/`](./app)).

---

## What this is (and what it is not)

The studio is a **real working tool**: it stores your projects and photos, writes
the exact prompts, keeps every variant's metadata, compares versions, exports a
complete project folder and prepares animation prompts.

It does **not** pretend to generate images. This build ships without an image
model, so:

- the **Generate** button appears only when a model provider is registered,
- every image in the gallery is either **imported by you** or part of the
  **bundled example**, and its `origin` field says which,
- prompts are always produced, copyable and downloadable.

To connect a model, register one provider — the whole integration surface is a
single function (see [`src/lib/generator.ts`](./src/lib/generator.ts)):

```ts
window.IMAGE_STUDIO_PROVIDER = {
  id: 'my-model',
  label: 'My image model',
  async generate({ prompt, image, width, height, signal }) {
    const res = await fetch('/api/generate', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ prompt, width, height }),
      signal,
    });
    if (!res.ok) throw new Error(`model error ${res.status}`);
    return await res.blob();           // stored in IndexedDB as the variant image
  },
};
```

When a provider is present, the Style generator gains a real **Generate** button;
results are stored with their prompt, mode, aspect and resolution, and flow into
the gallery, comparison view and exports exactly like imported images.

---

## Features

| Area | What works |
|---|---|
| **Dashboard** | project / source / image / animation counters, recent generations, project list, style library overview |
| **Source images** | drag & drop or browse, JPG/PNG/WEBP up to 40 MB, multi-file, resolution + size + date, full preview, download original, per-project history |
| **Style generator** | 40 styles in 5 categories, multi-select, variants per style, aspect ratio (6), resolution (4K/2K/HD/Web), extra prompt field, live prompt preview, copy one or all |
| **Preservation modes** | **Mode A** exact location preservation, **Mode B** creative interpretation — written into every prompt |
| **Camera frames** | 14 framings with their own prompt, correct aspect per frame, explicit “reframe, never stretch” instruction |
| **Gallery** | search, filter by project and style, 4 sort orders, lightbox with full metadata, download, copy prompt, delete |
| **Compare** | side-by-side and a draggable before/after slider, 4 quick presets (original↔realistic, original↔anime, realistic↔3D, anime↔drawn) |
| **Animation** | pick any image, 15 camera moves, 12 atmosphere effects, 5/8/10/15 s, 16:9 / 9:16 / 1:1, motion strength, full English Google Flow prompt, save + copy + download `.txt` |
| **Projects** | per-project folders (`source/`, `realistic/`, `3d-animation/`, `anime/`, `drawn/`, `graphic-styles/`, `camera-frames/`, `animation-prompts/`, `metadata/`), rename, delete |
| **Export** | project ZIP mirroring that structure, plus a JSON metadata export |
| **Settings** | dark/light theme, thumbnail density, generator defaults, provider status, storage overview, clear-all |
| **Persistence** | IndexedDB for projects, photos, images, prompts and blobs; localStorage for settings — survives refresh |

---

## Style library (40)

- **Realistic (10)** — Original Photography, Photorealistic, Ultra Realistic, Cinematic Photography, Architectural Photography, Golden Hour, Night Photography, Rainy Atmosphere, Foggy Morning, Dramatic Lighting
- **3D Animation (7)** — High-End 3D, Stylized 3D, Cartoon 3D, Family Animation, Game Environment, Miniature World, Realistic 3D Environment
- **Anime (6)** — Japanese Anime, Cinematic Anime, Anime Movie Background, Modern Anime, Detailed Anime Environment, Anime Concept Art
- **Drawn / Illustrated (10)** — Hand Drawn, Pencil Drawing, Ink Drawing, Digital Painting, Watercolor, Comic Book, Storybook, Children's Illustration, Concept Art, Pastel Illustration
- **Graphic (7)** — Pixel Art, Isometric Illustration, Low Poly, Paper Cutout, Vector Art, Vintage Illustration, Retro Poster

Each style owns a prompt describing look, light, texture, materials and rendering —
not a keyword list.

---

## Stack

React 19 · TypeScript (strict) · Vite 7 · plain CSS · IndexedDB (`image-studio`) ·
localStorage for settings · zero runtime dependencies beyond React.

```bash
npm install
npm run dev        # http://localhost:5180/app.html
npm test           # 37 logic checks + 44 DOM checks
npm run build      # typecheck + production build into dist/
```

Publishing is one command: `npm run build` also runs `scripts/postbuild.mjs`,
which renames the built entry to `app/index.html`, copies `dist/` into `app/` and
mirrors the bundled example project. Commit `app/` — that is the deployment.

---

## Project layout

```
IMAGE-STUDIO/
├─ app/                  ← published build (Pages serves this)
├─ app.html / index.html ← Vite entry + landing page (source files)
├─ public/projects/      ← bundled example project (Warsaw city centre)
├─ src/
│  ├─ data/              styles.ts · frames.ts · animation.ts   (the whole library)
│  ├─ lib/               db · prompts · export · zip · generator · images
│  ├─ pages/             Dashboard · Sources · Generator · Gallery · Compare · Animation · Settings
│  ├─ components/        ui primitives, thumbs, project picker
│  └─ store/             React context over IndexedDB
└─ tests/                run.mjs (logic) · dom.mjs (jsdom + fake IndexedDB)
```

## Bundled example

`public/projects/warsaw-city-centre/` holds one aerial photograph of Warsaw and
**ten** independent interpretations of it — photorealistic, Japanese anime,
pencil & ink, stylized 3D, digital painting, comic book, watercolour, Unreal
Engine 5, semi-realistic animation and architectural concept art — in the real
folder structure with a `metadata/project.json`.
The app loads it into IndexedDB on first run so the gallery, comparison slider and
ZIP export can be tried without uploading anything. It deletes like any project.
