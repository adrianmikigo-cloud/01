import { useRef, useState } from 'react';
import { useStudio } from '../store/studio';
import { Card, Field, Modal } from '../components/ui';
import { downloadUrl } from '../lib/images';
import { buildProjectZip } from '../lib/export';
import { getProvider, generationAvailable } from '../lib/generator';
import { ASPECTS, type AspectId } from '../data/frames';

export function SettingsPage() {
  const studio = useStudio();
  const { settings, setSettings, projects, activeProjectId, renameProject, deleteProject, resetAll, notify, exportBundle } = studio;
  const [name, setName] = useState(projects.find((p) => p.id === activeProjectId)?.name ?? '');
  const [confirmReset, setConfirmReset] = useState(false);
  const [exporting, setExporting] = useState(false);
  const folderInput = useRef<HTMLInputElement>(null);

  const active = projects.find((p) => p.id === activeProjectId);

  const exportJson = async () => {
    const blob = await exportBundle();
    await downloadUrl(URL.createObjectURL(blob), `image-studio-export-${new Date().toISOString().slice(0, 10)}.json`);
    notify('Metadata exported as JSON');
  };

  const exportProject = async () => {
    if (!active) return;
    setExporting(true);
    try {
      const zip = await buildProjectZip(active, studio);
      await downloadUrl(URL.createObjectURL(zip), `${active.slug}.zip`);
      notify(`Exported ${active.slug}.zip`);
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Export failed', 'err');
    } finally {
      setExporting(false);
    }
  };

  return (
    <>
      <h1>Settings</h1>

      <div className="grid-2">
        <div className="stack">
          <Card title="Appearance" sub="Saved in localStorage, restored on refresh">
            <div className="stack">
              <Field label="Theme">
                <div className="seg">
                  <button className={settings.theme === 'dark' ? 'on' : ''} onClick={() => setSettings({ theme: 'dark' })}>Dark studio</button>
                  <button className={settings.theme === 'light' ? 'on' : ''} onClick={() => setSettings({ theme: 'light' })}>Light studio</button>
                </div>
              </Field>
              <Field label="Thumbnail size" hint="Also controls grid density in the gallery and libraries">
                <div className="seg">
                  {(['sm', 'md', 'lg'] as const).map((g) => (
                    <button key={g} className={settings.gridSize === g ? 'on' : ''} onClick={() => setSettings({ gridSize: g })}>{g === 'sm' ? 'Small' : g === 'md' ? 'Medium' : 'Large'}</button>
                  ))}
                </div>
              </Field>
              <Field label="Show full prompts inline">
                <div className="seg">
                  <button className={settings.showPrompts ? 'on' : ''} onClick={() => setSettings({ showPrompts: true })}>Show</button>
                  <button className={!settings.showPrompts ? 'on' : ''} onClick={() => setSettings({ showPrompts: false })}>Hide</button>
                </div>
              </Field>
            </div>
          </Card>

          <Card title="Generator defaults">
            <div className="stack">
              <Field label="Preservation mode">
                <div className="seg">
                  <button className={settings.defaultMode === 'exact' ? 'on' : ''} onClick={() => setSettings({ defaultMode: 'exact' })}>A — exact location</button>
                  <button className={settings.defaultMode === 'creative' ? 'on' : ''} onClick={() => setSettings({ defaultMode: 'creative' })}>B — creative</button>
                </div>
              </Field>
              <Field label="Aspect ratio">
                <select className="select" value={settings.defaultAspect} onChange={(e) => setSettings({ defaultAspect: e.target.value as AspectId })}>
                  {ASPECTS.map((a) => <option key={a.id} value={a.id}>{a.label}</option>)}
                </select>
              </Field>
              <Field label="Variants per style">
                <select className="select" value={settings.defaultVariants} onChange={(e) => setSettings({ defaultVariants: Number(e.target.value) })}>
                  {[1, 2, 3, 4].map((n) => <option key={n} value={n}>{n}</option>)}
                </select>
              </Field>
            </div>
          </Card>

          <Card title="Image model" sub="What is actually connected in this build">
            {generationAvailable()
              ? <p className="hint">A provider is registered: <b>{getProvider()?.label}</b>. The Generate button in the Style generator will call it directly.</p>
              : (
                <div className="stack">
                  <p className="hint">
                    <span className="chip warn">Not connected</span> No image model is wired into this static build, so the studio never pretends to generate images.
                    It writes the prompts, stores imported results and labels their origin honestly.
                  </p>
                  <p className="hint">
                    To connect one, register a provider before the app boots:
                  </p>
                  <pre className="prompt-box">{`window.IMAGE_STUDIO_PROVIDER = {
  id: 'my-model',
  label: 'My image model',
  async generate({ prompt, image, width, height }) {
    const res = await fetch('/api/generate', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ prompt, width, height }),
    });
    return await res.blob();
  },
};`}</pre>
                  <p className="hint">See <code>src/lib/generator.ts</code> — the whole integration surface is that one function.</p>
                </div>
              )}
          </Card>
        </div>

        <div className="stack">
          <Card title="Active project" sub={active ? `projects/${active.slug}` : 'No project selected'}>
            {active ? (
              <div className="stack">
                <Field label="Project name">
                  <div className="row">
                    <input className="input" value={name} onChange={(e) => setName(e.target.value)} />
                    <button className="btn" onClick={async () => { await renameProject(active.id, name); notify('Project renamed'); }}>Save</button>
                  </div>
                </Field>
                <div className="row">
                  <button className="btn" onClick={() => void exportProject()} disabled={exporting}>{exporting ? 'Packing…' : '⤓ Export project folder (.zip)'}</button>
                  <button className="btn danger" onClick={async () => { if (confirm(`Delete “${active.name}” and all its images?`)) await deleteProject(active.id); }}>Delete project</button>
                </div>
                <p className="hint">
                  The ZIP mirrors the workflow structure: <code>source/</code>, <code>realistic/</code>, <code>3d-animation/</code>, <code>anime/</code>,
                  <code> drawn/</code>, <code>graphic-styles/</code>, <code>camera-frames/</code>, <code>animation-prompts/</code>, <code>metadata/</code>.
                </p>
              </div>
            ) : <p className="hint">Create a project from the top bar.</p>}
          </Card>

          <Card title="Data" sub="Everything lives in this browser's IndexedDB">
            <div className="stack">
              <div className="row">
                <button className="btn" onClick={() => void exportJson()}>⤓ Export metadata (JSON)</button>
                <button className="btn" onClick={() => folderInput.current?.click()}>⤒ Import metadata</button>
                <input ref={folderInput} type="file" accept="application/json" className="sr-only" onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) notify('Import of a full backup ZIP is done by restoring the exported folder — the JSON is for reference.', 'warn');
                  e.target.value = '';
                }} />
              </div>
              <dl className="kv">
                <dt>Projects</dt><dd>{studio.projects.length}</dd>
                <dt>Source photos</dt><dd>{studio.sources.length}</dd>
                <dt>Images</dt><dd>{studio.variants.length}</dd>
                <dt>Animation prompts</dt><dd>{studio.animations.length}</dd>
                <dt>Storage</dt><dd>IndexedDB · image-studio</dd>
              </dl>
              <button className="btn danger" onClick={() => setConfirmReset(true)}>Clear all local data</button>
            </div>
          </Card>

          <Card title="About" sub="IMAGE-STUDIO · v1.0">
            <p className="hint" style={{ lineHeight: 1.7 }}>
              One photo → many styles → camera frames → animation prompts. Built with React, TypeScript and Vite.
              No tracking, no backend, no uploads: files stay on this device until you export them.
            </p>
          </Card>
        </div>
      </div>

      {confirmReset && (
        <Modal title="Clear all local data?" sub="This cannot be undone" onClose={() => setConfirmReset(false)}>
          <p className="hint">All projects, photos, generated images and prompts will be removed from this browser. Export first if you want to keep anything.</p>
          <div className="row">
            <button className="btn danger" onClick={async () => { await resetAll(); setConfirmReset(false); }}>Yes, delete everything</button>
            <button className="btn" onClick={() => setConfirmReset(false)}>Cancel</button>
          </div>
        </Modal>
      )}
    </>
  );
}
