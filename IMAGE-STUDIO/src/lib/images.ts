/** Image helpers: decode dimensions, build thumbnails, download, clipboard. */

export interface Decoded { width: number; height: number; thumb: string }

export async function decodeImage(blob: Blob): Promise<Decoded> {
  const url = URL.createObjectURL(blob);
  try {
    const img = await loadImage(url);
    const width = img.naturalWidth || img.width;
    const height = img.naturalHeight || img.height;
    const thumb = await renderThumb(img, 420);
    return { width, height, thumb };
  } finally {
    URL.revokeObjectURL(url);
  }
}

export function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Could not decode this image'));
    img.src = src;
  });
}

export function renderThumb(img: HTMLImageElement, maxEdge: number): Promise<string> {
  const scale = Math.min(1, maxEdge / Math.max(img.naturalWidth, img.naturalHeight));
  const w = Math.max(1, Math.round(img.naturalWidth * scale));
  const h = Math.max(1, Math.round(img.naturalHeight * scale));
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  if (!ctx) return Promise.resolve('');
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(img, 0, 0, w, h);
  return Promise.resolve(canvas.toDataURL('image/jpeg', 0.72));
}

export const ACCEPTED = ['image/jpeg', 'image/png', 'image/webp'];
export const MAX_BYTES = 40 * 1024 * 1024;

export function humanBytes(n: number): string {
  if (n < 1024) return `${n} B`;
  if (n < 1024 * 1024) return `${(n / 1024).toFixed(0)} KB`;
  return `${(n / 1024 / 1024).toFixed(n < 10 * 1024 * 1024 ? 1 : 0)} MB`;
}

export async function downloadUrl(url: string, fileName: string): Promise<void> {
  const a = document.createElement('a');
  a.href = url;
  a.download = fileName;
  a.rel = 'noopener';
  document.body.appendChild(a);
  a.click();
  a.remove();
}

export async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    // fallback for browsers without the async clipboard API
    try {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      const ok = document.execCommand('copy');
      ta.remove();
      return ok;
    } catch {
      return false;
    }
  }
}

/** Resolution presets used by the style generator. */
export interface Resolution { id: string; label: string; w: number; h: number }
export const RESOLUTIONS: Resolution[] = [
  { id: '4k', label: '4K UHD (3840 px long edge)', w: 3840, h: 2160 },
  { id: '2k', label: '2K (2560 px long edge)', w: 2560, h: 1440 },
  { id: 'hd', label: 'Full HD (1920 px long edge)', w: 1920, h: 1080 },
  { id: 'web', label: 'Web (1280 px long edge)', w: 1280, h: 720 },
];

export function resolutionFor(id: string, aspect: number): { label: string; w: number; h: number } {
  const r = RESOLUTIONS.find((x) => x.id === id) ?? RESOLUTIONS[0];
  const w = r.w;
  const h = Math.round(w / aspect);
  return { label: `${w} × ${h}`, w, h };
}
