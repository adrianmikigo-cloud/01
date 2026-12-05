import { useEffect, useState } from 'react';
import { blobUrl } from './db';

/** Resolves a stored blob key to an object URL, and cleans up on unmount. */
export function useBlobUrl(key: string | undefined): string | null {
  const [url, setUrl] = useState<string | null>(null);
  useEffect(() => {
    let alive = true;
    if (!key) { setUrl(null); return; }
    blobUrl(key).then((u) => { if (alive) setUrl(u); }).catch(() => { if (alive) setUrl(null); });
    return () => { alive = false; };
  }, [key]);
  return url;
}
