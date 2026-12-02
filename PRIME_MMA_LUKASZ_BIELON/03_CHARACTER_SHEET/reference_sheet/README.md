# One-file character reference sheet — Łukasz “Lukas” Bielon

## Deliverable

- `CHARACTER_REFERENCE_SHEET.png` — 4096 × 4096 px, RGB, single composite image.
- Layout: A front face, B side profile, C three-quarter face, D full body, E six facial expressions, F six staged MMA action poses, G training/casual/fight clothing.
- Polish panel labels and English status/usage footer are embedded in the image.

## Status and limitations

This is an **AI-assisted visual reference** generated from unverified research-image candidates.
It is **not a verified likeness**, a scan, documentary evidence, a licensed production asset, or
an identity/production clearance. No human identity approval has been given. Confirm likeness,
image rights and consent before any generation or publication. Do not add real opponents, PRIME
logos, sponsor marks, scars, tattoos or other unsupported identifying features.

The source candidates were research thumbnails and were not rights-cleared. All fight scenes are
staged cinematic action, not reconstructions of real bouts. The attached 347 × 241 example was used
only as a broad layout cue; its detailed contents were not visually readable in this workspace.

## Construction

Seven generated 1024 × 1024 panels are composited by `work/build_character_sheet.py`:
`master_front.png`, `side_profile.png`, `three_quarter.png`, `full_body.png`,
`expressions.png`, `action_poses.png`, `clothing_refs.png`.
The front portrait was generated first from research candidates; it was then used as the identity
reference for the other views. This improves consistency but does not establish identity.

Automated QC on 2026-12-02 confirmed a 4096 × 4096 RGB canvas, a 10,697,986-byte PNG,
and non-background image content in every A–G panel. The initial compositor had a paste-target bug
that produced a mostly empty canvas; it was corrected before this final file was saved.
Visual approval of the generated imagery was not available in this environment.
