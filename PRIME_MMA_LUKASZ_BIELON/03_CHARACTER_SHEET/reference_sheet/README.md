# Character reference package — Łukasz “Lukas” Bielon

## One-file AI character sheet

- `CHARACTER_REFERENCE_SHEET.png` — 4096 × 4096 px, RGB, single A–G composite.
- A front face, B side profile, C three-quarter face, D full body, E six facial expressions,
  F six staged MMA action poses, G training/casual/fight clothing.
- Each source panel is contained without cropping. Panel G has three separate clothing cards.
- `../animated_reference/CHARACTER_REFERENCE_SHEET_ANIMATED.mp4` — 2048 × 2048, 24 fps,
  16 s, H.264, 384 frames; slow digital camera drift and sequential gold A–G highlights.
- `../animated_reference/CHARACTER_REFERENCE_SHEET_ANIMATED.webp` — 1536 × 1536, 12 fps,
  192 frames, looping animated WebP version of the same camera move.
- The animation is **2.5D motion of a still sheet**, not newly generated body or facial motion.
  It does not create verified expressions or action footage.

## Original photos, not generated

`../original_references/` contains:

- `ORIGINAL_PHOTOS_REFERENCE_SHEET.png` and `.jpg` — 4096 × 3200 px research board with the
  four original files R01–R04, their dimensions, source pages, notes and SHA-256 hashes.
- `ORIGINAL_PHOTOS_ANIMATED.mp4` — 2048 × 1600, 24 fps, 12 s, 288 frames, with sequential
  R01–R04 highlights. `ORIGINAL_PHOTOS_ANIMATED.webp` is the 1280 × 1000, 12 fps loop.
- `ORIGINAL_SOURCE_FILES.zip` — the four original source thumbnails, copied byte-for-byte,
  plus a warning note. `origin_manifest.json` records sizes and hashes.
- These animations move the camera over the unchanged board; they do not alter the source photos.
- The original source JPGs remain untouched in `02_REFERENCE_IMAGES/`.

R01 and R02 are small Tapology headshots (447 × 400 and 261 × 261). R03 is a 1920 × 1080
fight photo from Fansportu/PRIME 17. R04 is a 1200 × 675 SportoweFakty/YouTube thumbnail.
No face was identified or cropped from R03/R04 for this delivery.

## Status and limitations

The A–G character sheets are **AI-assisted visual references**, generated from unverified research
candidates. They are **not verified likenesses**, documentary evidence, licensed production assets,
or identity/production clearances. No human identity approval has been given. The original R01–R04
files are also unverified research thumbnails with unknown rights. Confirm identity, authorship,
image rights and consent before any generation or publication. Do not add real opponents, PRIME
logos, sponsor marks, scars, tattoos or other unsupported identifying features.

The attached 347 × 241 example was used only as a broad layout cue; its detailed contents were
not visually readable in this environment. Automated QC checked dimensions, frame counts and
panel image content; visual approval of the generated imagery was not available.

## Construction and QC

Seven generated 1024 × 1024 panels were composited by `work/build_character_sheet.py`:
`master_front.png`, `side_profile.png`, `three_quarter.png`, `full_body.png`,
`expressions.png`, `action_poses.png`, `clothing_refs.png`. The front portrait was generated
first from research candidates and used as the identity reference for the other views. This
improves consistency but does not establish identity.

The original-board compositor is `work/build_original_sheet.py`; it uses contain-only placement,
no crop, no generative upscale and no retouching. The source ZIP was integrity-tested and its
SHA-256 values match `origin_manifest.json`. Both MP4s decode successfully; all A–G source
panels were checked for substantial non-background content. An initial compositor paste-target
bug was corrected before delivery.
