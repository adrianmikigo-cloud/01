/**
 * The style library: five categories, 40 looks. Every style carries its own
 * prompt text describing look, light, texture, materials and rendering, so the
 * generator never has to guess what "Retro Poster" means.
 */

export type StyleCategory = 'realistic' | '3d' | 'anime' | 'drawn' | 'graphic';

export interface StyleDef {
  id: string;
  name: string;
  category: StyleCategory;
  /** folder name inside a project, mirrors the workflow structure */
  folder: string;
  prompt: string;
  tags: string[];
}

export const CATEGORIES: Array<{ id: StyleCategory; label: string; blurb: string; icon: string; folder: string }> = [
  { id: 'realistic', label: 'Realistic', blurb: 'Photography, light and weather studies', icon: '📷', folder: 'realistic' },
  { id: '3d', label: '3D Animation', blurb: 'Feature-film and game worlds', icon: '🎬', folder: '3d-animation' },
  { id: 'anime', label: 'Anime', blurb: 'Japanese animation backgrounds', icon: '🌤️', folder: 'anime' },
  { id: 'drawn', label: 'Drawn / Illustrated', blurb: 'Pencil, ink, paint and storybook', icon: '✏️', folder: 'drawn' },
  { id: 'graphic', label: 'Graphic styles', blurb: 'Pixel, vector, poster and paper', icon: '🎨', folder: 'graphic-styles' },
];

const S = (id: string, name: string, category: StyleCategory, tags: string[], prompt: string): StyleDef => ({
  id, name, category, tags, prompt,
  folder: CATEGORIES.find((c) => c.id === category)!.folder,
});

export const STYLES: StyleDef[] = [
  /* ------------------------------------------------------------- realistic */
  S('original-photography', 'Original Photography', 'realistic', ['neutral', 'reference'],
    'faithful photographic reproduction of the reference frame: natural daylight white balance, true-to-life colours, moderate contrast, clean optics, no filters, no colour grading, sharp but natural detail, the original point of view and framing kept exactly as shot.'),
  S('photorealistic', 'Photorealistic', 'realistic', ['photo', 'detail'],
    'ultra photorealistic professional photograph: physically accurate materials, micro-textured stone, glass, asphalt and metal, natural skin-tone-safe colour science, realistic depth of field, subtle lens vignetting, high dynamic range, razor-sharp architectural detail, 35mm full-frame quality.'),
  S('ultra-realistic', 'Ultra Realistic', 'realistic', ['photo', 'hdr'],
    'extremely high fidelity ultra-realistic rendering: hyper-detailed surfaces with visible weathering, precise shadow contact, accurate reflections in glass and wet ground, wide dynamic range from deep shade to bright sky, forensic architectural clarity, medium-format camera sharpness.'),
  S('cinematic-photography', 'Cinematic Photography', 'realistic', ['film', 'mood'],
    'cinematic still frame: anamorphic 2.39:1 feel, teal-and-amber grade, soft highlight roll-off, gentle halation around bright windows, shallow depth of field with creamy bokeh, motivated practical light, film grain, movie-poster composition.'),
  S('architectural-photography', 'Architectural Photography', 'realistic', ['building', 'lines'],
    'professional architectural photography: perfectly corrected verticals, crisp geometry, clean leading lines, balanced exposure between sky and facade, meticulous detail in windows, cornices and cladding, calm neutral colour, tilt-shift clarity.'),
  S('golden-hour', 'Golden Hour', 'realistic', ['warm', 'sunset'],
    'golden hour photography: low warm sun raking across the scene from the side, long soft shadows, glowing rim light on edges, honey and amber highlights with cool violet shadows, hazy warm atmosphere, gentle lens flare, buildings lit from within.'),
  S('night-photography', 'Night Photography', 'realistic', ['night', 'lights'],
    'night photography: deep blue hour sky, windows glowing warm, street lamps with soft bloom, wet reflective surfaces, long-exposure light trails, controlled noise, rich blacks with preserved shadow detail, city lights twinkling into the distance.'),
  S('rainy-atmosphere', 'Rainy Atmosphere', 'realistic', ['weather', 'wet'],
    'rainy atmosphere: overcast diffused light, fine streaks of rain, wet asphalt and pavement with mirror-like reflections, droplets on surfaces, misty distance, muted cool palette with occasional warm light spilling from windows, puddles catching reflections.'),
  S('foggy-morning', 'Foggy Morning', 'realistic', ['weather', 'fog'],
    'foggy morning: layered volumetric mist, silhouettes fading with depth, soft pearlescent light, desaturated cool palette, tiny highlights where the sun breaks through, quiet atmosphere, objects progressively losing contrast with distance.'),
  S('dramatic-lighting', 'Dramatic Lighting', 'realistic', ['light', 'contrast'],
    'dramatic lighting: strong directional key light, deep sculpted shadows, high contrast chiaroscuro, a single dominant light source, glowing edge highlights, dark negative space, theatrical mood, cinematic colour separation.'),

  /* --------------------------------------------------------------- 3d ---- */
  S('high-end-3d', 'High-End 3D', '3d', ['render', 'film'],
    'high-end 3D render, feature animation quality: physically based materials, ray-traced global illumination, subtle screen-space reflections, clean bevels and chamfers, detailed set dressing, soft area-light shadows, ACES tone mapping, 4K render clarity.'),
  S('stylized-3d', 'Stylized 3D', '3d', ['stylized', 'cute'],
    'stylized 3D look: appealing exaggerated proportions, smoothed silhouettes, hand-sculpted surface detail, complementary colour palette, soft studio lighting with warm bounce, playful readable shapes, cinematic depth of field.'),
  S('cartoon-3d', 'Cartoon 3D', '3d', ['cartoon', 'family'],
    'cartoon 3D animation style: bold rounded shapes, expressive simplified forms, saturated friendly colours, glossy materials with soft specular highlights, big soft light, no harsh micro-detail, family-film charm.'),
  S('family-animation', 'Family Animation', '3d', ['family', 'warm'],
    'warm family animation film look: inviting colour palette, gentle warm key light, soft ambient bounce, rounded stylised architecture, storybook set dressing, cosy atmosphere, clean readable staging, cinematic camera depth.'),
  S('game-environment', 'Game Environment', '3d', ['game', 'realtime'],
    'AAA game environment art: real-time PBR materials, modular detailed geometry, baked ambient occlusion with crisp contact shadows, atmospheric depth fog, readable silhouettes for gameplay, hero lighting on key structures, Unreal Engine 5 quality.'),
  S('miniature-world', 'Miniature World', '3d', ['diorama', 'tilt-shift'],
    'miniature diorama look: the scene rendered as a handcrafted model, tilt-shift shallow focus, tiny scale cues, painted resin and balsa textures, warm table-top studio lighting, soft shadows on a subtle ground plane, toy-like charm with real detail.'),
  S('realistic-3d-environment', 'Realistic 3D Environment', '3d', ['archviz', 'realism'],
    'photorealistic 3D environment: architectural visualisation quality, accurate materials scanned from real references, correct scale and spacing, sun-and-sky lighting with soft global illumination, subtle imperfections, ultra clean 4K render.'),

  /* -------------------------------------------------------------- anime -- */
  S('japanese-anime', 'Japanese Anime', 'anime', ['anime', 'cel'],
    'Japanese anime style: clean cel shading with crisp line art, two-tone shadows, bright saturated sky, painted background detail, expressive architectural linework, warm sunlight and long shadows, classic TV anime colour design.'),
  S('cinematic-anime', 'Cinematic Anime', 'anime', ['anime', 'film'],
    'cinematic anime film frame: hand-painted background art, luminous atmosphere, layered clouds, sun rays and bloom, rich colour grading with warm highlights and cool shadows, detailed city geometry, widescreen film composition, Shinkai-level light.'),
  S('anime-movie-background', 'Anime Movie Background', 'anime', ['ghibli', 'painted'],
    'anime movie background painting: gouache and watercolour brushwork, soft natural light, delicate painted foliage, detailed but hand-crafted architecture, gentle atmospheric perspective, nostalgic palette, wide establishing shot.'),
  S('modern-anime', 'Modern Anime', 'anime', ['anime', 'clean'],
    'modern anime illustration: sharp digital lineart, clean gradients, contemporary colour design, glossy highlights, detailed urban props, crisp sky with stylised clouds, light chromatic aberration, current-season production quality.'),
  S('detailed-anime-environment', 'Detailed Anime Environment', 'anime', ['anime', 'detail'],
    'highly detailed anime environment concept: dense architectural linework, layered rooftops and signage, careful perspective, painted atmospheric haze, controlled palette with a few accent colours, matte-painting depth.'),
  S('anime-concept-art', 'Anime Concept Art', 'anime', ['concept', 'anime'],
    'anime concept art: loose confident brush strokes over precise construction lines, strong value blocking, dramatic light shapes, simplified but readable detail, colour script feel, production-art energy.'),

  /* -------------------------------------------------------------- drawn -- */
  S('hand-drawn', 'Hand Drawn', 'drawn', ['ink', 'sketch'],
    'hand-drawn illustration: visible pen and ink contours, cross-hatching for shade, graphite tonal washes, slightly imperfect human line quality, warm paper tone, careful architectural detail, sketchbook authenticity.'),
  S('pencil-drawing', 'Pencil Drawing', 'drawn', ['pencil', 'mono'],
    'graphite pencil drawing: soft tonal range from 2H to 6B, directional hatching, smudged shading, crisp construction lines, textured paper grain, subtle eraser highlights, monochrome, fine detail in architecture.'),
  S('ink-drawing', 'Ink Drawing', 'drawn', ['ink', 'contrast'],
    'black ink drawing: confident varied line weights, dense stippling and hatching, solid black accents, high contrast, clean white paper, precise architectural perspective, engraving-like discipline.'),
  S('digital-painting', 'Digital Painting', 'drawn', ['paint', 'speed'],
    'digital painting: painterly brushwork, visible strokes and canvas texture, strong value composition, expressive colour temperature shifts, detailed focal area with looser edges, concept-art finish.'),
  S('watercolor', 'Watercolor', 'drawn', ['watercolor', 'soft'],
    'watercolour painting: transparent layered washes, soft bleeding edges, granulating pigment, white paper reserved for highlights, wet-in-wet skies, delicate ink accents, gentle luminous colour.'),
  S('comic-book', 'Comic Book', 'drawn', ['comic', 'bold'],
    'comic book illustration: bold black outlines, flat colour fills with hard cel shadows, halftone dot textures, dynamic perspective, punchy complementary palette, inked panel clarity.'),
  S('storybook', 'Storybook', 'drawn', ['story', 'cosy'],
    'classic storybook illustration: soft pencil underdrawing with gentle watercolour, warm nostalgic palette, decorative detail, rounded friendly shapes, hand-lettered charm, quiet magic in the light.'),
  S('childrens-illustration', "Children's Illustration", 'drawn', ['kids', 'bright'],
    'children’s picture-book illustration: simple bold shapes, bright cheerful colours, thick soft outlines, playful pattern detail, flat warm lighting, friendly and uncluttered composition.'),
  S('concept-art', 'Concept Art', 'drawn', ['concept', 'blocking'],
    'professional concept art: bold value blocking, controlled palette with focal accent, expressive brushwork, atmospheric depth, dramatic light shapes, production-ready design language.'),
  S('pastel-illustration', 'Pastel Illustration', 'drawn', ['pastel', 'soft'],
    'pastel illustration: soft chalky texture, blended dusty colours, gentle gradients, luminous pale light, visible pastel strokes on toned paper, dreamy quiet atmosphere.'),

  /* ------------------------------------------------------------ graphic -- */
  S('pixel-art', 'Pixel Art', 'graphic', ['pixel', 'retro'],
    'pixel art: crisp hand-placed pixels, limited 32-colour palette, ordered dithering for gradients, strong readable silhouettes, 1px highlights, no anti-aliasing blur, 16-bit era charm at high resolution.'),
  S('isometric-illustration', 'Isometric Illustration', 'graphic', ['isometric', 'vector'],
    'isometric illustration: strict 30-degree projection, clean geometric volumes, flat colour with soft ambient occlusion, tidy vector edges, balanced pastel palette, miniature city readability.'),
  S('low-poly', 'Low Poly', 'graphic', ['3d', 'faceted'],
    'low poly render: visible triangular facets, flat-shaded planes, restrained colour ramp, simplified geometry that still reads as the real place, crisp edges, subtle gradient sky, stylised depth.'),
  S('paper-cutout', 'Paper Cutout', 'graphic', ['paper', 'layered'],
    'layered paper cutout art: individual paper shapes with soft drop shadows, visible card edges and fibre texture, depth stack, limited craft palette, hand-cut imperfections, warm gallery lighting.'),
  S('vector-art', 'Vector Art', 'graphic', ['vector', 'flat'],
    'flat vector illustration: clean bezier shapes, solid fills, minimal gradients, geometric light and shadow shapes, confident flat geometry, restrained modern palette, crisp scalable edges, subtle grain overlay.'),
  S('vintage-illustration', 'Vintage Illustration', 'graphic', ['vintage', 'print'],
    'vintage illustration: muted aged palette, lithograph texture, fine engraving lines, slight paper yellowing, off-register colour, mid-century print character, elegant detail.'),
  S('retro-poster', 'Retro Poster', 'graphic', ['poster', 'print'],
    'retro travel poster: bold simplified shapes, limited screen-print palette, strong diagonal composition, halftone and grain texture, confident typographic framing space, 1960s tourism poster mood.'),
];

export const styleById = (id: string): StyleDef | undefined => STYLES.find((s) => s.id === id);
export const stylesByCategory = (c: StyleCategory): StyleDef[] => STYLES.filter((s) => s.category === c);
export const categoryLabel = (id: StyleCategory): string => CATEGORIES.find((c) => c.id === id)?.label ?? id;
