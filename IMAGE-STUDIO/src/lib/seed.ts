import { getAll, put, putBlob } from './db';
import type { Project, SourceImage, Variant } from './types';

interface Manifest {
  project: Project;
  source: { id: string; fileName: string; file: string; width: number; height: number; mime: string; bytes: number; createdAt: number };
  variants: Array<{
    id: string; file: string; name: string; styleId: string; styleName: string;
    category: Variant['category']; kind: Variant['kind']; mode: Variant['mode'];
    aspect: Variant['aspect']; width: number; height: number;
  }>;
}

const MANIFEST_URL = `${import.meta.env.BASE_URL}projects/warsaw-city-centre/metadata/project.json`;
const fileUrl = (rel: string) => `${import.meta.env.BASE_URL}projects/warsaw-city-centre/${rel}`;

/**
 * Loads the shipped example project into IndexedDB once, using the real files in
 * public/projects/warsaw-city-centre. It is ordinary data afterwards: it can be
 * deleted, exported or re-imported like anything the user creates.
 */
export async function seedSampleProject(): Promise<boolean> {
  const existing = await getAll<Project>('projects');
  if (existing.some((p) => p.id === 'prj_warsaw_sample')) return false;

  const res = await fetch(MANIFEST_URL, { cache: 'no-cache' });
  if (!res.ok) throw new Error(`sample manifest missing (${res.status})`);
  const manifest = (await res.json()) as Manifest;

  await put('projects', manifest.project);

  const srcRes = await fetch(fileUrl(manifest.source.file));
  const srcBlob = await srcRes.blob();
  await putBlob(`blob_${manifest.source.id}`, srcBlob);
  const source: SourceImage = {
    id: manifest.source.id,
    projectId: manifest.project.id,
    fileName: manifest.source.fileName,
    blobId: `blob_${manifest.source.id}`,
    width: manifest.source.width,
    height: manifest.source.height,
    mime: manifest.source.mime,
    bytes: manifest.source.bytes,
    createdAt: manifest.source.createdAt,
  };
  await put('sources', source);

  for (const v of manifest.variants) {
    const blob = await (await fetch(fileUrl(v.file))).blob();
    const blobId = `blob_${v.id}`;
    await putBlob(blobId, blob);
    const variant: Variant = {
      id: v.id,
      projectId: manifest.project.id,
      sourceId: source.id,
      sourceName: source.fileName,
      blobId,
      styleId: v.styleId,
      styleName: v.styleName,
      category: v.category,
      kind: v.kind,
      name: v.name,
      prompt: `Bundled example: "${v.styleName}" interpretation of ${source.fileName}. See the generator to build the same prompt for your own photo.`,
      mode: v.mode,
      aspect: v.aspect,
      width: v.width,
      height: v.height,
      createdAt: manifest.project.updatedAt,
      origin: 'bundled',
    };
    await put('variants', variant);
  }
  return true;
}
