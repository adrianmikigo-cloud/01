import { useRef, useState } from 'react';
import { useStudio } from '../store/studio';
import { useBlobUrl } from '../lib/useBlobUrl';
import { blobUrl } from '../lib/db';
import { Card, Empty, Modal, fmtDate } from '../components/ui';
import { downloadUrl, humanBytes } from '../lib/images';
import type { SourceImage } from '../lib/types';
import { ACCEPTED } from '../lib/images';

function SourceRow({ source, onOpen }: { source: SourceImage; onOpen: () => void }) {
  const { deleteSource, notify } = useStudio();
  const blobUrlFull = useBlobUrl(source.blobId);
  const url = source.thumb ?? blobUrlFull;
  return (
    <div className="list-row">
      <button
        style={{ width: 54, height: 40, borderRadius: 8, overflow: 'hidden', border: '1px solid var(--line)', padding: 0, cursor: 'pointer', flex: 'none', background: '#05080c' }}
        onClick={onOpen}
        aria-label={`Preview ${source.fileName}`}
      >
        {url ? <img src={url} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : null}
      </button>
      <div style={{ minWidth: 0 }}>
        <div className="name" style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{source.fileName}</div>
        <div className="sub">{source.width}×{source.height} · {humanBytes(source.bytes)} · {fmtDate(source.createdAt)}</div>
      </div>
      <div className="spacer" />
      <button
        className="btn small"
        onClick={async () => {
          const u = await blobUrl(source.blobId);
          if (u) await downloadUrl(u, source.fileName);
          else notify('Image data missing', 'err');
        }}
      >⤓</button>
      <button className="btn small danger" onClick={() => { void deleteSource(source.id); notify('Photo removed'); }} aria-label="Delete photo">✕</button>
    </div>
  );
}

export function Sources() {
  const { sources, projects, activeProjectId, addSources, createProject, notify } = useStudio();
  const [over, setOver] = useState(false);
  const [preview, setPreview] = useState<SourceImage | null>(null);
  const [busy, setBusy] = useState(false);
  const input = useRef<HTMLInputElement>(null);

  const projectSources = sources.filter((s) => s.projectId === activeProjectId);

  const handleFiles = async (files: FileList | File[]) => {
    let projectId = activeProjectId;
    if (!projectId) {
      const p = await createProject('My first project');
      projectId = p.id;
      notify('Created a project for your photo');
    }
    setBusy(true);
    try { await addSources(projectId, Array.from(files)); } finally { setBusy(false); }
  };

  return (
    <>
      <div className="row" style={{ justifyContent: 'space-between' }}>
        <div>
          <h1>Source images</h1>
          <p className="hint" style={{ marginTop: 4 }}>JPG, PNG or WEBP up to 40 MB. The original file is kept as-is — nothing is ever overwritten by a generated version.</p>
        </div>
        <button className="btn primary" onClick={() => input.current?.click()} disabled={busy}>{busy ? 'Reading…' : '＋ Add photos'}</button>
      </div>

      <input
        ref={input}
        type="file"
        accept={ACCEPTED.join(',')}
        multiple
        className="sr-only"
        onChange={(e) => { if (e.target.files?.length) void handleFiles(e.target.files); e.target.value = ''; }}
      />

      <div
        className={`dropzone ${over ? 'over' : ''}`}
        onClick={() => input.current?.click()}
        onDragOver={(e) => { e.preventDefault(); setOver(true); }}
        onDragLeave={() => setOver(false)}
        onDrop={(e) => { e.preventDefault(); setOver(false); if (e.dataTransfer.files.length) void handleFiles(e.dataTransfer.files); }}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') input.current?.click(); }}
      >
        <span className="big" aria-hidden>⬆</span>
        <b style={{ color: 'var(--text)' }}>Drop a photo here, or click to browse</b>
        <span>One photo is enough — the studio builds every variant from it.</span>
      </div>

      <div className="split">
        <Card title="Photo history" sub={`${projectSources.length} in ${projects.find((p) => p.id === activeProjectId)?.name ?? 'this project'}`}>
          {projectSources.length === 0
            ? <Empty icon="🖼" title="No photos in this project" text="Drop a photo above. Everything else in the studio is built on top of it." />
            : <div className="stack" style={{ gap: 2 }}>
              {projectSources.map((s) => <SourceRow key={s.id} source={s} onOpen={() => setPreview(s)} />)}
            </div>}
        </Card>

        <Card title="Source inspector" sub={preview ? preview.fileName : 'Select a photo'}>
          {preview
            ? <SourceDetails source={preview} />
            : <p className="hint">Pick a photo from the list to see its full resolution, file details and prompt-ready name.</p>}
        </Card>
      </div>

      {preview && (
        <Modal title={preview.fileName} sub={`${preview.width} × ${preview.height} · ${humanBytes(preview.bytes)}`} onClose={() => setPreview(null)}>
          <SourcePreview source={preview} />
        </Modal>
      )}
    </>
  );
}

function SourcePreview({ source }: { source: SourceImage }) {
  const url = useBlobUrl(source.blobId);
  const [h, setH] = useState({ w: source.width, h: source.height });
  return (
    <>
      {url
        ? <img className="modal-img" src={url} alt={source.fileName} onLoad={(e) => setH({ w: e.currentTarget.naturalWidth, h: e.currentTarget.naturalHeight })} />
        : <div className="empty">Loading preview…</div>}
      <dl className="kv">
        <dt>File name</dt><dd>{source.fileName}</dd>
        <dt>Resolution</dt><dd>{h.w} × {h.h}</dd>
        <dt>Aspect ratio</dt><dd>{(h.w / h.h).toFixed(3)} : 1</dd>
        <dt>Size</dt><dd>{humanBytes(source.bytes)}</dd>
        <dt>Type</dt><dd>{source.mime}</dd>
        <dt>Added</dt><dd>{fmtDate(source.createdAt)}</dd>
      </dl>
      <div className="row">
        <button className="btn" onClick={async () => { const u = await blobUrl(source.blobId); if (u) await downloadUrl(u, source.fileName); }}>⤓ Download original</button>
        <span className="hint">Downloaded untouched — useful as the reference input for any image model.</span>
      </div>
    </>
  );
}

function SourceDetails({ source }: { source: SourceImage }) {
  const url = useBlobUrl(source.blobId);
  return (
    <div className="stack">
      <div style={{ borderRadius: 10, overflow: 'hidden', border: '1px solid var(--line)', background: '#05080c' }}>
        {url ? <img src={url} alt={source.fileName} style={{ width: '100%', display: 'block' }} /> : <div style={{ height: 150 }} />}
      </div>
      <dl className="kv">
        <dt>Name</dt><dd>{source.fileName}</dd>
        <dt>Resolution</dt><dd>{source.width} × {source.height}</dd>
        <dt>Size</dt><dd>{humanBytes(source.bytes)}</dd>
        <dt>Added</dt><dd>{fmtDate(source.createdAt)}</dd>
      </dl>
    </div>
  );
}
