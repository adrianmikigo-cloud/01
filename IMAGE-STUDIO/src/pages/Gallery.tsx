import { useMemo, useState } from 'react';
import { useStudio } from '../store/studio';
import { CATEGORIES, categoryLabel, styleById } from '../data/styles';
import { Card, CopyButton, Empty, Modal, fmtDate } from '../components/ui';
import { VariantThumb } from '../components/Thumb';
import { useBlobUrl } from '../lib/useBlobUrl';
import { blobUrl } from '../lib/db';
import { downloadUrl } from '../lib/images';
import type { Variant } from '../lib/types';

type Sort = 'newest' | 'oldest' | 'style' | 'name';

export function Gallery({ onCompare }: { onCompare: () => void }) {
  const { variants, projects, activeProjectId, deleteVariant, notify } = useStudio();
  const [q, setQ] = useState('');
  const [cat, setCat] = useState<string>('all');
  const [projectFilter, setProjectFilter] = useState<string>(activeProjectId ?? 'all');
  const [sort, setSort] = useState<Sort>('newest');
  const [open, setOpen] = useState<Variant | null>(null);

  const rows = useMemo(() => {
    const needle = q.trim().toLowerCase();
    const filtered = variants.filter((v) => {
      if (projectFilter !== 'all' && v.projectId !== projectFilter) return false;
      if (cat !== 'all' && v.category !== cat) return false;
      if (!needle) return true;
      return [v.name, v.styleName, v.sourceName, v.prompt, v.aspect].join(' ').toLowerCase().includes(needle);
    });
    const by: Record<Sort, (a: Variant, b: Variant) => number> = {
      newest: (a, b) => b.createdAt - a.createdAt,
      oldest: (a, b) => a.createdAt - b.createdAt,
      style: (a, b) => a.styleName.localeCompare(b.styleName),
      name: (a, b) => a.name.localeCompare(b.name),
    };
    return [...filtered].sort(by[sort]);
  }, [variants, q, cat, projectFilter, sort]);

  const download = async (v: Variant) => {
    const url = await blobUrl(v.blobId);
    if (!url) { notify('Image data missing', 'err'); return; }
    const ext = 'png';
    await downloadUrl(url, `${v.name || v.styleName}.${ext}`);
  };

  return (
    <>
      <div className="row" style={{ justifyContent: 'space-between' }}>
        <div>
          <h1>Gallery</h1>
          <p className="hint" style={{ marginTop: 4 }}>{variants.length} images · filter, compare, download, copy prompts</p>
        </div>
        <button className="btn" onClick={onCompare}>⇄ Compare versions</button>
      </div>

      <Card tight>
        <div className="row" style={{ gap: 10 }}>
          <input className="input" style={{ flex: '1 1 220px', minWidth: 160 }} placeholder="Search style, prompt, file name…" value={q} onChange={(e) => setQ(e.target.value)} />
          <select className="select" style={{ width: 'auto' }} value={projectFilter} onChange={(e) => setProjectFilter(e.target.value)} aria-label="Filter by project">
            <option value="all">All projects</option>
            {projects.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
          </select>
          <select className="select" style={{ width: 'auto' }} value={cat} onChange={(e) => setCat(e.target.value)} aria-label="Filter by style">
            <option value="all">All styles</option>
            {CATEGORIES.map((c) => <option key={c.id} value={c.id}>{c.label}</option>)}
            <option value="frame">Camera frames</option>
          </select>
          <select className="select" style={{ width: 'auto' }} value={sort} onChange={(e) => setSort(e.target.value as Sort)} aria-label="Sort">
            <option value="newest">Newest first</option>
            <option value="oldest">Oldest first</option>
            <option value="style">By style</option>
            <option value="name">By name</option>
          </select>
        </div>
      </Card>

      {rows.length === 0
        ? <Empty icon="▦" title="No images match" text="Try clearing the filters, or generate a new set from the Style generator." />
        : (
          <div className="thumb-grid">
            {rows.map((v) => (
              <VariantThumb
                key={v.id}
                variant={v}
                onOpen={() => setOpen(v)}
                actions={<>
                  <button title="Download" onClick={() => void download(v)}>⤓</button>
                  <button title="Copy prompt" onClick={async () => { await navigator.clipboard?.writeText(v.prompt).catch(() => {}); notify('Prompt copied'); }}>⧉</button>
                </>}
              />
            ))}
          </div>
        )}

      {open && <VariantModal variant={open} onClose={() => setOpen(null)} onDelete={() => { void deleteVariant(open.id); setOpen(null); notify('Image deleted'); }} />}
    </>
  );
}

export function VariantModal({ variant, onClose, onDelete }: { variant: Variant; onClose: () => void; onDelete?: () => void }) {
  const url = useBlobUrl(variant.blobId);
  const style = variant.styleId ? styleById(variant.styleId) : undefined;
  const project = useStudio().projects.find((p) => p.id === variant.projectId);
  return (
    <Modal
      title={variant.styleName}
      sub={`${variant.name} · ${variant.width}×${variant.height} · ${variant.aspect}`}
      onClose={onClose}
    >
      {url ? <img className="modal-img" src={url} alt={variant.name} /> : <div className="empty">Loading…</div>}
      <div className="row">
        <button className="btn" onClick={async () => { if (url) await downloadUrl(url, `${variant.name || variant.styleName}.png`); }}>⤓ Download</button>
        <CopyButton text={variant.prompt} />
        {onDelete && <button className="btn danger" onClick={onDelete}>🗑 Delete</button>}
      </div>
      <dl className="kv">
        <dt>Style</dt><dd>{variant.styleName}{style ? ` (${categoryLabel(style.category)})` : ''}</dd>
        <dt>Source photo</dt><dd>{variant.sourceName}</dd>
        <dt>Project</dt><dd>{project ? `projects/${project.slug}` : variant.projectId}</dd>
        <dt>Mode</dt><dd>{variant.mode === 'exact' ? 'A — exact location preserved' : 'B — creative interpretation'}</dd>
        <dt>Aspect</dt><dd>{variant.aspect}</dd>
        <dt>Resolution</dt><dd>{variant.width} × {variant.height}</dd>
        <dt>Origin</dt><dd>{variant.origin === 'bundled' ? 'bundled example' : 'imported / generated'}</dd>
        <dt>Created</dt><dd>{fmtDate(variant.createdAt)}</dd>
        <dt>ID</dt><dd>{variant.id}</dd>
      </dl>
      <div>
        <div className="row" style={{ marginBottom: 6 }}>
          <span className="section-label">Prompt</span>
          <div className="spacer" style={{ flex: 1 }} />
          <CopyButton text={variant.prompt} small />
        </div>
        <pre className="prompt-box">{variant.prompt}</pre>
      </div>
    </Modal>
  );
}
