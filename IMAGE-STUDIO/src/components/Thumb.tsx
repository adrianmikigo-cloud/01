import { useState } from 'react';
import { useBlobUrl } from '../lib/useBlobUrl';
import type { Variant } from '../lib/types';
import { categoryLabel } from '../data/styles';

export function VariantThumb({ variant, onOpen, actions }: {
  variant: Variant;
  onOpen?: () => void;
  actions?: React.ReactNode;
}) {
  const url = useBlobUrl(variant.blobId);
  const [broken, setBroken] = useState(false);
  const label = variant.kind === 'frame' ? 'Frame' : variant.kind === 'manual' ? 'Manual' : categoryLabel(variant.category as never);
  return (
    <figure
      className="thumb"
      style={{ margin: 0 }}
      onClick={onOpen}
      tabIndex={0}
      role={onOpen ? 'button' : undefined}
      onKeyDown={(e) => { if (e.key === 'Enter' && onOpen) onOpen(); }}
      aria-label={`${variant.name} — ${variant.styleName}`}
    >
      {url && !broken
        ? <img src={url} alt={`${variant.styleName} version of ${variant.sourceName}`} loading="lazy" onError={() => setBroken(true)} />
        : <div style={{ display: 'grid', placeItems: 'center', height: '100%', color: 'var(--text-3)', fontSize: 11 }}>preview…</div>}
      <span className="badge">{label}</span>
      {actions && <div className="acts" onClick={(e) => e.stopPropagation()}>{actions}</div>}
      <figcaption className="meta">
        <b>{variant.styleName}</b>
        <span>{variant.width}×{variant.height} · {variant.aspect}</span>
      </figcaption>
    </figure>
  );
}
