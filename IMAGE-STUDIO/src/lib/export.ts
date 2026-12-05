import { getBlob } from './db';
import { buildZip, blobToBytes, type ZipEntry } from './zip';
import type { AnimationPrompt, Project, SourceImage, Variant } from './types';

interface Data {
  sources: SourceImage[];
  variants: Variant[];
  animations: AnimationPrompt[];
}

const extFor = (mime: string, fallback = 'png'): string =>
  mime === 'image/jpeg' ? 'jpg' : mime === 'image/png' ? 'png' : mime === 'image/webp' ? 'webp' : fallback;

const safe = (s: string): string => s.replace(/[\\/:*?"<>|]+/g, '-').replace(/\s+/g, ' ').trim();

/**
 * Builds a ZIP that mirrors the documented project layout:
 *   project-name/source, realistic, 3d-animation, anime, drawn,
 *   graphic-styles, camera-frames, animation-prompts, metadata
 * Originating photos are never overwritten by generated variants.
 */
export async function buildProjectZip(project: Project, data: Data): Promise<Blob> {
  const folder = project.slug || 'project';
  const sources = data.sources.filter((s) => s.projectId === project.id);
  const variants = data.variants.filter((v) => v.projectId === project.id);
  const animations = data.animations.filter((a) => a.projectId === project.id);
  const entries: ZipEntry[] = [];

  for (const s of sources) {
    const blob = await getBlob(s.blobId);
    if (!blob) continue;
    entries.push({ path: `${folder}/source/${safe(s.fileName)}`, data: await blobToBytes(blob) });
  }

  const used = new Map<string, number>();
  for (const v of variants) {
    const blob = await getBlob(v.blobId);
    if (!blob) continue;
    const dir = v.kind === 'frame'
      ? 'camera-frames'
      : v.category === 'realistic' ? 'realistic'
        : v.category === '3d' ? '3d-animation'
          : v.category === 'anime' ? 'anime'
            : v.category === 'drawn' ? 'drawn'
              : v.category === 'graphic' ? 'graphic-styles'
                : 'camera-frames';
    const base = safe(v.name || v.styleName);
    const key = `${dir}/${base}`;
    const n = (used.get(key) ?? 0) + 1;
    used.set(key, n);
    const fileName = `${base}${n > 1 ? `-${n}` : ''}.${extFor(blob.type)}`;
    entries.push({ path: `${folder}/${dir}/${fileName}`, data: await blobToBytes(blob) });
  }

  for (const a of animations) {
    entries.push({ path: `${folder}/animation-prompts/${safe(a.imageName)}-${a.cameraId}.txt`, data: a.prompt });
  }

  const meta = {
    project,
    exportedAt: new Date().toISOString(),
    app: 'IMAGE-STUDIO',
    version: 1,
    source: sources.map((s) => ({ id: s.id, fileName: s.fileName, width: s.width, height: s.height, bytes: s.bytes, added: new Date(s.createdAt).toISOString() })),
    images: variants.map((v) => ({
      id: v.id,
      name: v.name,
      style: v.styleName,
      styleId: v.styleId,
      category: v.category,
      kind: v.kind,
      sourceImage: v.sourceName,
      createdAt: new Date(v.createdAt).toISOString(),
      prompt: v.prompt,
      aspect: v.aspect,
      resolution: `${v.width} × ${v.height}`,
      mode: v.mode === 'exact' ? 'A — exact location preservation' : 'B — creative interpretation',
      origin: v.origin,
      extraPrompt: v.extraPrompt,
    })),
    animations: animations.map((a) => ({ ...a, createdAt: new Date(a.createdAt).toISOString() })),
  };
  entries.push({ path: `${folder}/metadata/project.json`, data: JSON.stringify(meta, null, 2) });
  entries.push({ path: `${folder}/metadata/README.txt`, data: README_TXT(folder) });

  return buildZip(entries);
}

const README_TXT = (folder: string): string => `IMAGE-STUDIO export — ${folder}
============================================================

source/            the original photograph(s), untouched
realistic/         photographic restyles
3d-animation/      3D / animated-feature looks
anime/             Japanese animation backgrounds
drawn/             pencil, ink, paint and storybook looks
graphic-styles/    pixel, vector, poster and paper looks
camera-frames/     separate framings of the same photo
animation-prompts/ ready-to-paste Google Flow prompts (.txt)
metadata/          project.json with every prompt, mode and resolution

Every image in metadata/project.json records: id, name, style, source
image name, creation date, prompt, format, resolution and the
preservation mode (A = exact location, B = creative interpretation).

Generated on ${new Date().toISOString()}
`;
