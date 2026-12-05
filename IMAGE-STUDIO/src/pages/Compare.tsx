import { useMemo, useState } from 'react';
import { useStudio } from '../store/studio';
import { categoryLabel } from '../data/styles';
import { Card, CopyButton, Empty } from '../components/ui';
import { useBlobUrl } from '../lib/useBlobUrl';
import type { SourceImage, Variant } from '../lib/types';

type Side = { kind: 'source' | 'variant'; id: string };

function sideLabel(side: Side | null, sources: SourceImage[], variants: Variant[]): string {
  if (!side) return '—';
  if (side.kind === 'source') return sources.find((s) => s.id === side.id)?.fileName ?? 'source';
  return variants.find((v) => v.id === side.id)?.styleName ?? 'variant';
}

function ImagePane({ side, sources, variants, label }: { side: Side | null; sources: SourceImage[]; variants: Variant[]; label: string }) {
  const blobId = side?.kind === 'source'
    ? sources.find((s) => s.id === side.id)?.blobId
    : variants.find((v) => v.id === side?.id)?.blobId;
  const url = useBlobUrl(blobId);
  return (
    <div style={{ minWidth: 0 }}>
      <div className="row" style={{ marginBottom: 6 }}>
        <span className="section-label">{label}</span>
        <span className="chip">{sideLabel(side, sources, variants)}</span>
      </div>
      <div style={{ borderRadius: 12, overflow: 'hidden', border: '1px solid var(--line)', background: '#05080c', aspectRatio: '16 / 10', display: 'grid', placeItems: 'center' }}>
        {url ? <img src={url} alt={label} style={{ width: '100%', height: '100%', objectFit: 'contain' }} /> : <span className="hint">Choose an image</span>}
      </div>
    </div>
  );
}

export function Compare() {
  const { sources, variants, activeProjectId } = useStudio();
  const projectSources = sources.filter((s) => s.projectId === activeProjectId);
  const projectVariants = variants.filter((v) => v.projectId === activeProjectId);

  const firstVariant = (cat: string) => projectVariants.find((v) => v.category === cat);

  const [left, setLeft] = useState<Side | null>(projectSources[0] ? { kind: 'source', id: projectSources[0].id } : null);
  const [right, setRight] = useState<Side | null>(projectVariants[0] ? { kind: 'variant', id: projectVariants[0].id } : null);
  const [mode, setMode] = useState<'side' | 'slider'>('side');
  const [split, setSplit] = useState(50);

  const options = useMemo(() => [
    ...projectSources.map((s) => ({ value: `source:${s.id}`, label: `Original — ${s.fileName}` })),
    ...projectVariants.map((v) => ({ value: `variant:${v.id}`, label: `${v.styleName} — ${v.name}` })),
  ], [projectSources, projectVariants]);

  const parse = (v: string): Side => {
    const [kind, id] = v.split(':');
    return { kind: kind as 'source' | 'variant', id };
  };

  const leftBlob = left?.kind === 'source' ? projectSources.find((s) => s.id === left.id)?.blobId : projectVariants.find((v) => v.id === left?.id)?.blobId;
  const rightBlob = right?.kind === 'source' ? projectSources.find((s) => s.id === right.id)?.blobId : projectVariants.find((v) => v.id === right?.id)?.blobId;
  const leftUrl = useBlobUrl(leftBlob);
  const rightUrl = useBlobUrl(rightBlob);

  const presets: Array<{ label: string; l: Side | null; r: Side | null }> = [
    { label: 'Original vs realistic', l: projectSources[0] ? { kind: 'source', id: projectSources[0].id } : null, r: firstVariant('realistic') ? { kind: 'variant', id: firstVariant('realistic')!.id } : null },
    { label: 'Original vs anime', l: projectSources[0] ? { kind: 'source', id: projectSources[0].id } : null, r: firstVariant('anime') ? { kind: 'variant', id: firstVariant('anime')!.id } : null },
    { label: 'Realistic vs 3D', l: firstVariant('realistic') ? { kind: 'variant', id: firstVariant('realistic')!.id } : null, r: firstVariant('3d') ? { kind: 'variant', id: firstVariant('3d')!.id } : null },
    { label: 'Anime vs drawn', l: firstVariant('anime') ? { kind: 'variant', id: firstVariant('anime')!.id } : null, r: firstVariant('drawn') ? { kind: 'variant', id: firstVariant('drawn')!.id } : null },
  ];

  if (projectVariants.length === 0) {
    return (
      <>
        <h1>Compare</h1>
        <Empty icon="⇄" title="Nothing to compare yet" text="Once a project has two images — an original and at least one styled version — you can view them side by side or with a before/after slider." />
      </>
    );
  }

  return (
    <>
      <div className="row" style={{ justifyContent: 'space-between' }}>
        <div>
          <h1>Compare</h1>
          <p className="hint" style={{ marginTop: 4 }}>Two images side by side, or a draggable before/after slider.</p>
        </div>
        <div className="seg">
          <button className={mode === 'side' ? 'on' : ''} onClick={() => setMode('side')}>Side by side</button>
          <button className={mode === 'slider' ? 'on' : ''} onClick={() => setMode('slider')}>Before / After</button>
        </div>
      </div>

      <Card tight>
        <div className="row" style={{ gap: 8 }}>
          <span className="section-label">Presets</span>
          {presets.map((p) => (
            <button key={p.label} className="btn small" disabled={!p.l || !p.r} onClick={() => { setLeft(p.l); setRight(p.r); }}>{p.label}</button>
          ))}
        </div>
      </Card>

      <Card tight>
        <div className="row" style={{ gap: 10 }}>
          <label className="field" style={{ flex: 1, minWidth: 180 }}>
            <span className="sr-only">Left image</span>
            <select className="select" value={left ? `${left.kind}:${left.id}` : ''} onChange={(e) => setLeft(e.target.value ? parse(e.target.value) : null)}>
              <option value="">— none —</option>
              {options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
            </select>
          </label>
          <label className="field" style={{ flex: 1, minWidth: 180 }}>
            <span className="sr-only">Right image</span>
            <select className="select" value={right ? `${right.kind}:${right.id}` : ''} onChange={(e) => setRight(e.target.value ? parse(e.target.value) : null)}>
              <option value="">— none —</option>
              {options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
            </select>
          </label>
        </div>
      </Card>

      {mode === 'side' ? (
        <div className="grid-2">
          <ImagePane side={left} sources={projectSources} variants={projectVariants} label="Left" />
          <ImagePane side={right} sources={projectSources} variants={projectVariants} label="Right" />
        </div>
      ) : (
        <div className="stack">
          <div className="compare-stage">
            {leftUrl && <img className="cmp-img" src={leftUrl} alt="Before" />}
            {rightUrl && (
              <img
                className="cmp-img cmp-after"
                src={rightUrl}
                alt="After"
                style={{ clipPath: `inset(0 0 0 ${split}%)` }}
              />
            )}
            <div className="compare-handle" style={{ left: `${split}%` }} aria-hidden />
          </div>
          <input
            className="compare-range"
            type="range"
            min={0}
            max={100}
            value={split}
            onChange={(e) => setSplit(Number(e.target.value))}
            aria-label="Comparison split"
          />
          <p className="hint">Left: {sideLabel(left, projectSources, projectVariants)} · Right: {sideLabel(right, projectSources, projectVariants)}</p>
        </div>
      )}

      <Card title="Details" sub="Every image keeps its own metadata">
        <div className="grid-2">
          {[left, right].map((side, i) => {
            const v = side?.kind === 'variant' ? projectVariants.find((x) => x.id === side.id) : undefined;
            const s = side?.kind === 'source' ? projectSources.find((x) => x.id === side.id) : undefined;
            return (
              <div key={i} className="stack" style={{ gap: 6 }}>
                <span className="section-label">{i === 0 ? 'Left' : 'Right'}</span>
                {v && (
                  <>
                    <dl className="kv">
                      <dt>Style</dt><dd>{v.styleName} ({categoryLabel(v.category as never)})</dd>
                      <dt>Name</dt><dd>{v.name}</dd>
                      <dt>Size</dt><dd>{v.width}×{v.height}</dd>
                      <dt>Mode</dt><dd>{v.mode === 'exact' ? 'A — exact' : 'B — creative'}</dd>
                    </dl>
                    <CopyButton text={v.prompt} small />
                  </>
                )}
                {s && (
                  <dl className="kv">
                    <dt>Original</dt><dd>{s.fileName}</dd>
                    <dt>Size</dt><dd>{s.width}×{s.height}</dd>
                  </dl>
                )}
                {!v && !s && <p className="hint">Nothing selected.</p>}
              </div>
            );
          })}
        </div>
      </Card>
    </>
  );
}
