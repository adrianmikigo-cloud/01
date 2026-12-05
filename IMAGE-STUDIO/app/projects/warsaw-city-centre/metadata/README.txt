Warsaw · City Centre — bundled example project (10 styles)
===========================================================

source/            the original aerial photograph (untouched)
realistic/         01_ORIGINAL_PHOTOREALISTIC_4K.png
anime/             02_JAPANESE_ANIME_4K.png
drawn/             03_HAND_DRAWN_PENCIL_INK_4K.png
                   05_REALISTIC_DIGITAL_PAINTING_4K.png
                   06_COMIC_BOOK_GRAPHIC_NOVEL_4K.png
                   07_WATERCOLOR_ARCHITECTURAL_4K.png
                   10_ARCHITECTURAL_CONCEPT_ART_4K.png
3d-animation/      04_STYLIZED_3D_ANIMATION_4K.png
                   08_UNREAL_ENGINE_5_ENVIRONMENT_4K.png
                   09_SEMI_REALISTIC_ANIMATED_MOVIE_4K.png
metadata/          project.json — prompt, mode, aspect, resolution for every file

HOW THESE WERE MADE
Ten separate images, each generated image-to-image from the one source photo
(no collage, no grid, no comparison sheet). Every prompt used the same recipe:

   the style direction  (e.g. "traditional architectural watercolour:
   transparent layered washes, granulating pigment, reserved white paper …")
 + MODE A — exact location preservation: the Palace of Culture and Science with
   its clock tower and spire, the twisted glass tower, the cream rounded office
   block, the shopping complex, the flat station hall, the avenues, roundabout,
   car parks, tram tracks, lawn squares, winter trees and distant skyline stay in
   exactly their original positions with their original proportions
 + same camera position and perspective, 16:9, no added or removed structures.

Only the rendering changes; the location never does.

RESOLUTION — HONEST NOTE
The file names keep the requested "_4K" labels, but the model delivered
1264 x 842 px (the anime version 1376 x 768 px) for each image, and nothing was
upscaled. The true pixel size is recorded on every variant in project.json
("resolutionNote"). Re-render at a higher resolution with your own model and
import the results to replace them.

The studio loads this project into IndexedDB on first run so the gallery,
comparison slider, animation prompts and ZIP export can be tried immediately.
It deletes like any other project.
