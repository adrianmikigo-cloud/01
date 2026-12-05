/** Camera frame presets. Each one describes a real framing change, never a stretch. */
export type AspectId = '16:9' | '9:16' | '1:1' | '4:5' | '3:2' | '21:9';

export interface AspectDef { id: AspectId; w: number; h: number; label: string }
export const ASPECTS: AspectDef[] = [
  { id: '16:9', w: 16, h: 9, label: '16:9 Cinematic' },
  { id: '9:16', w: 9, h: 16, label: '9:16 Vertical' },
  { id: '1:1', w: 1, h: 1, label: '1:1 Square' },
  { id: '4:5', w: 4, h: 5, label: '4:5 Portrait' },
  { id: '3:2', w: 3, h: 2, label: '3:2 Photo' },
  { id: '21:9', w: 21, h: 9, label: '21:9 Ultrawide' },
];
export const aspectRatio = (id: AspectId): number => {
  const a = ASPECTS.find((x) => x.id === id) ?? ASPECTS[0];
  return a.w / a.h;
};

export interface FrameDef {
  id: string;
  name: string;
  shotSize: string;
  /** how the subject sits in the frame, in the prompt's words */
  framing: string;
  aspect: AspectId;
  /** reframe the image by cropping (true) or by moving the virtual camera (false) */
  crop: boolean;
}

export const FRAMES: FrameDef[] = [
  { id: 'wide-shot', name: 'Wide Shot', shotSize: 'wide shot', aspect: '16:9', crop: false,
    framing: 'the subject fills roughly half of the frame width with generous environment on all sides, whole buildings visible head to base, wide establishing view' },
  { id: 'extreme-wide', name: 'Extreme Wide Shot', shotSize: 'extreme wide shot', aspect: '21:9', crop: false,
    framing: 'the subject is small inside a very large landscape, horizon visible, vast sky and foreground, epic establishing scale' },
  { id: 'medium-wide', name: 'Medium Wide Shot', shotSize: 'medium wide shot', aspect: '16:9', crop: false,
    framing: 'the subject occupies about two thirds of the frame, cropped just above roof line and below the base, clear context around it' },
  { id: 'medium-shot', name: 'Medium Shot', shotSize: 'medium shot', aspect: '3:2', crop: true,
    framing: 'the subject fills the frame edge to edge with a little breathing room at the top and sides, mid-distance view of its main façade' },
  { id: 'close-up', name: 'Close-Up', shotSize: 'close-up', aspect: '4:5', crop: true,
    framing: 'a close crop on the most characteristic element of the subject, textures and materials become the star, background softly out of focus' },
  { id: 'extreme-close-up', name: 'Extreme Close-Up', shotSize: 'extreme close-up', aspect: '1:1', crop: true,
    framing: 'an extreme detail crop showing surface texture, joints, edges and craft, background barely readable' },
  { id: 'detail-shot', name: 'Detail Shot', shotSize: 'detail shot', aspect: '1:1', crop: true,
    framing: 'a chosen architectural or natural detail isolated cleanly, sharp focus, shallow depth of field' },
  { id: 'low-angle', name: 'Low Angle', shotSize: 'low-angle shot', aspect: '16:9', crop: false,
    framing: 'the camera sits low and looks upward, converging verticals, sky as backdrop, heroic proportions' },
  { id: 'high-angle', name: 'High Angle', shotSize: 'high-angle shot', aspect: '16:9', crop: false,
    framing: 'the camera looks down from above at an angle, ground plane visible, readable layout of the scene' },
  { id: 'birds-eye', name: "Bird's Eye View", shotSize: "bird's eye view", aspect: '16:9', crop: false,
    framing: 'a top-down aerial view looking straight down, streets and roofs read as a map, no horizon' },
  { id: 'panoramic', name: 'Panoramic', shotSize: 'panoramic shot', aspect: '21:9', crop: false,
    framing: 'a very wide panorama with the full skyline laid out, generous negative space, cinematic sweep' },
  { id: 'vertical', name: 'Vertical 9:16', shotSize: 'vertical composition', aspect: '9:16', crop: true,
    framing: 'a tall vertical composition built around vertical lines, the subject stacked top to bottom, mobile-first framing' },
  { id: 'cinematic-169', name: 'Cinematic 16:9', shotSize: 'cinematic widescreen', aspect: '16:9', crop: false,
    framing: 'a balanced cinematic widescreen composition, subject on a third, foreground framing elements, film still feel' },
  { id: 'square', name: 'Square 1:1', shotSize: 'square composition', aspect: '1:1', crop: true,
    framing: 'a balanced square composition centred on the subject, even margins, social-ready framing' },
];

export const frameById = (id: string): FrameDef | undefined => FRAMES.find((f) => f.id === id);
