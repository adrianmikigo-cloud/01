# MULTIMEDIA PORTFOLIO — Automatic Repository Media Discovery (`multimedia/`)

Nowoczesne portfolio multimedialne automatycznie odkrywające, kategoryzujące i grupujące zasoby kreatywne z całego repozytorium **z całkowitym wykluczeniem katalogów projektów stron WWW (`www*`)** na każdym poziomie zagnieżdżenia.

## Główne funkcje

- **Automatyczny skaner (`multimedia/scripts/scan-media.js` + `generate-previews.py`):**
  - Rekurencyjnie skanuje repozytorium i pomija wszystkie katalogi zaczynające się od `www` (`www01`…`www31` itd.) oraz katalogi techniczne (`node_modules`, `.git`, `dist`, `build`, `vendor`, `cache`, `skills`, `portfolio`, `multimedia`).
  - Wykrywa duplikaty binarne po skrócie **SHA-1** zawartości pliku.
  - Obsługuje obrazy (`JPG`, `JPEG`, `PNG`, `WEBP`, `GIF`, `SVG`, `AVIF`, `BMP`), wideo (`MP4`, `WEBM`, `MOV`, `M4V`), audio (`MP3`, `WAV`, `OGG`, `M4A`, `FLAC`), dokumenty (`PDF`, `DOCX`, `PPTX`, `TXT`, `MD`) oraz pliki 3D i produkcyjne (`PSD`, `AI`, `GLB`, `GLTF`, `OBJ`, `STL`, `BLEND`).
  - Generuje lekkie miniatury `.webp`, klatki z plików wideo (`ffmpeg`), 64-punktowe przebiegi fali dźwiękowej (`waveformPeaks`), miniatury 1. strony dokumentów `PDF` (`pypdfium2`) oraz kompozytowe podglądy warstwowych plików `PSD` (`ImageMagick`).
- **11 automatycznych kategorii + ręczne nadpisania (`multimedia/config/category-overrides.json`):**
  - `PHOTOGRAPHY`, `GRAPHIC DESIGN`, `DIGITAL ART`, `VIDEO`, `MUSIC & AUDIO`, `ANIMATION`, `LOGOS & BRANDING`, `3D PROJECTS`, `DOCUMENTS`, `PRESENTATIONS`, `OTHER CREATIVE WORK`.
- **8 funkcjonalnych układów × 7 motywów kolorystycznych (56 kombinacji):**
  - Układy: `CREATIVE PREMIUM` *(domyślny)*, `DARK STUDIO`, `MASONRY GALLERY`, `MINIMAL GRID`, `CINEMATIC SHOWCASE`, `EDITORIAL MAGAZINE`, `MEDIA WALL`, `LARGE SHOWCASE`.
  - Motywy: `DARK` *(domyślny)*, `LIGHT`, `MIDNIGHT`, `CREATIVE`, `STUDIO`, `NEON`, `LUXURY` (zapisywane w `localStorage`).
- **Profesjonalny Multimedia Viewer i widok szczegółów projektu:**
  - Przybliżanie obrazów (`1×` / `2×` / `3×`) i tryb pełnoekranowy, natywny odtwarzacz wideo, odtwarzacz audio z interaktywnym przebiegiem fali na `<canvas>`, wbudowany podgląd `PDF` i czytnik `MD`/`TXT`.

## Aktualizacja indeksu lokalnie i w CI

```bash
node multimedia/scripts/scan-media.js
```

Workflow GitHub Actions [`.github/workflows/update-multimedia.yml`](../.github/workflows/update-multimedia.yml) automatycznie odświeża `multimedia/data/media-index.json` oraz miniatury przy dodaniu nowych multimediów do gałęzi `main`.
