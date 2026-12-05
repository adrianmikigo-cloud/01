# Warsaw City Centre — 4K Style Transformation

Source photo: `warsaw-city-centre_drone-in-warsaw-2.jpg` (1780 × 1186, 3:2)
Subject: aerial drone view of Warsaw — Palace of Culture and Science, Złota 44,
Złote Tarasy, Plac Defilad, the Sienkiewicza round towers and the WTT skyline.

## Deliverables (3840 × 2160, 16:9 UHD)

| # | File | Style |
|---|------|-------|
| 01 | `01_ORIGINAL_PHOTOREALISTIC_4K.png` | Ultra photorealistic / cinematic aerial photography |
| 02 | `02_JAPANESE_ANIME_4K.png` | High-end Japanese anime movie background art |
| 03 | `03_HAND_DRAWN_ILLUSTRATION_4K.png` | Pen-and-ink + graphite/watercolor hand-drawn illustration |
| 04 | `04_STYLIZED_3D_ANIMATION_4K.png` | Stylized 3D animated feature-film environment |

Each PNG is the full-quality master (11–14 MB, ~4:4:4 detail, no JPEG artifacts).
`web_jpg/` holds JPEG q95 copies of the same 3840 × 2160 frames for lightweight use.

## Consistency

All four frames keep the exact same camera position, left-to-right building order,
skyline height relationships and plaza geometry as the original photograph:

- Palace of Culture and Science + tiered wings + clock tower and needle spire (right)
- Złota 44 "sail" glass tower (centre-left)
- Blue/teal glass office cluster: InterContinental-adjacent towers, Warsaw Unit,
  Skyliner, Warsaw Spire-adjacent blocks (centre)
- Złote Tarasy wave-shaped glass roof (lower left)
- Two cylindrical hotel towers (mid-left)
- Neoclassical colonnade building in front of the palace
- Plac Defilad plaza: diagonal paths, lawns, bare winter trees, cars, buses, tram, pedestrians
- Hazy winter horizon; low winter sun from the right

Only the rendering style changes between files — no buildings added, removed or moved.

## Processing notes

Original 3:2 photograph → 16:9 framing (the style renders were composed as 16:9 UHD).
Masters were produced at 1408 × 768 in-engine, then reconstructed to 3840 × 2160 with
Lanczos upscaling plus LAB-space local-contrast and edge-acutance passes (no stretching,
no synthetic content). The illustrated frame had its paper-white border and rounded-corner
residue trimmed/inpainted before scaling.

`_upscale_4k.py` is the reproducible pipeline; `_qa/` holds small review previews.
