Warsaw · City Centre — bundled example project
==============================================

source/          the original aerial photograph (untouched)
realistic/       01_ORIGINAL_PHOTOREALISTIC_4K.png
anime/           02_JAPANESE_ANIME_4K.png
drawn/           03_HAND_DRAWN_ILLUSTRATION_4K.png
3d-animation/    04_STYLIZED_3D_ANIMATION_4K.png
metadata/        project.json — prompt, mode, aspect, resolution for each file

HOW THESE WERE MADE
Four separate images were produced from the one source photo with the studio's
image model, using the same prompt structure the app generates:

   style direction (e.g. "anime movie background painting: gouache and
   watercolour brushwork, soft natural light …")
 + MODE A — exact location preservation (architecture, layout, proportions and
   landmarks locked; only the rendering style changes)
 + 16:9 aspect and the requested resolution

RESOLUTION — HONEST NOTE
The file names keep the requested "_4K" labels, but the model delivered
1376 × 768 px for each image and nothing was upscaled. The true pixel size is
recorded on every variant in project.json ("resolutionNote"). Re-render at a
higher resolution with your own model and import the results to replace them.

The studio loads this project into IndexedDB on first run so the gallery,
comparison slider and ZIP export can be tried immediately. It deletes like
any other project.
