/**
 * Image-generation integration point.
 *
 * The studio ships WITHOUT a connected image model: there is no image API key
 * in this static build, and it would be dishonest to fake results. Everything
 * else is real — prompts, projects, metadata, storage, export, comparison.
 *
 * To plug a model in, register a provider on `window.IMAGE_STUDIO_PROVIDER`
 * before the app boots (or import this module and call `registerProvider`):
 *
 *   window.IMAGE_STUDIO_PROVIDER = {
 *     id: 'my-model',
 *     label: 'My image model',
 *     async generate({ prompt, image, width, height, signal }) {
 *       const res = await fetch('/api/generate', {
 *         method: 'POST',
 *         headers: { 'content-type': 'application/json' },
 *         body: JSON.stringify({ prompt, width, height,
 *           image: await toBase64(image) }),
 *         signal,
 *       });
 *       if (!res.ok) throw new Error(`model error ${res.status}`);
 *       return await res.blob();       // any Blob the browser can display
 *     },
 *   };
 *
 * The studio then enables the "Generate" button, stores each returned blob in
 * IndexedDB next to its prompt and metadata, and the gallery/comparison views
 * work exactly as they do with imported images.
 */
export interface GenerateArgs {
  prompt: string;
  /** the reference photograph, when the model supports image input */
  image?: Blob;
  width: number;
  height: number;
  signal?: AbortSignal;
}

export interface ImageProvider {
  id: string;
  label: string;
  supportsReference?: boolean;
  generate: (args: GenerateArgs) => Promise<Blob>;
}

declare global {
  interface Window { IMAGE_STUDIO_PROVIDER?: ImageProvider }
}

let provider: ImageProvider | null = null;

export function registerProvider(p: ImageProvider | null): void {
  provider = p;
}

export function getProvider(): ImageProvider | null {
  if (provider) return provider;
  if (typeof window !== 'undefined' && window.IMAGE_STUDIO_PROVIDER) return window.IMAGE_STUDIO_PROVIDER;
  return null;
}

export const generationAvailable = (): boolean => getProvider() !== null;

export async function generateImage(args: GenerateArgs): Promise<Blob> {
  const p = getProvider();
  if (!p) throw new Error('No image model is connected to this build.');
  return p.generate(args);
}
