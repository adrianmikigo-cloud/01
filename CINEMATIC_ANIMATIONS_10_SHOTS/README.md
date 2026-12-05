# CINEMATIC_ANIMATIONS_10_SHOTS

10 separate Full HD (1920 × 1080, 16:9, 24 fps, 7.0 s) cinematic camera movement clips generated from the repository's Warsaw City Centre aerial photograph (`WARSAW_4K_STYLES/00_SOURCE_original.jpg` and its 4K 16:9 master `WARSAW_4K_STYLES/01_ORIGINAL_PHOTOREALISTIC_4K.png`).

## Capability Note
No external AI image-to-video generation model (e.g., Veo, Runway, Kling, Sora) is installed in this environment. All 10 clips were rendered deterministically using Python (`Pillow`, `numpy`, `imageio-ffmpeg` / `libx264`) with Lanczos sub-pixel resampling and cubic ease-in-out camera curves, preserving the original Warsaw architecture pixel-accurately without morphing or hallucinated buildings.

## Generated Clips

| # | File | Camera Movement |
|---|------|-----------------|
| 01 | `01_SLOW_CINEMATIC_ZOOM_IN.mp4` | Wide Warsaw skyline → slow zoom in toward Palace of Culture and Science (PKiN) |
| 02 | `02_EXTREME_DETAIL_ZOOM.mp4` | Full PKiN → extreme zoom into the clock tower and spire |
| 03 | `03_CINEMATIC_CROP_IN.mp4` | Progressive framing crop in until PKiN dominates the frame |
| 04 | `04_DOLLY_IN_CAMERA.mp4` | Smooth forward dolly-in toward Złota 44 & PKiN across Plac Defilad |
| 05 | `05_CINEMATIC_PAN.mp4` | Horizontal pan from Złote Tarasy across Złota 44, settling on PKiN |
| 06 | `06_TILT_UP.mp4` | Lower neoclassical colonnade → smooth tilt up to the clock tower and spire |
| 07 | `07_WINDOW_FOCUS.mp4` | Wide architectural view → close-up of PKiN upper facade windows and clock faces |
| 08 | `08_2_5D_PARALLAX.mp4` | Multi-layer 2.5D depth parallax (foreground plaza, midground buildings, background sky) |
| 09 | `09_CINEMATIC_REVEAL.mp4` | Lateral camera reveal across foreground trees and plaza to PKiN |
| 10 | `10_FINAL_HERO_SHOT.mp4` | Premium push-in toward PKiN with subtle vignette and cinematic color grading |

## Supporting Files
- `00_SOURCE_original.jpg` — Original source photograph
- `frames/` — Start and end frames (`*_start.jpg`, `*_end.jpg`) for all 10 clips
- `CONTACT_SHEET.jpg` — 5×2 grid of representative mid-frames
- `prompts.json` — Camera movement descriptions
- `settings.json` — Render settings (1920×1080, 24 fps, 7.0 s, H.264 `yuv420p`, CRF 18)
- `render_10_shots.py` — Reproducible render script
