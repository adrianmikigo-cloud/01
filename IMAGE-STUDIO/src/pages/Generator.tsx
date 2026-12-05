import { useMemo, useRef, useState } from 'react';
import { useStudio } from '../store/studio';
import { CATEGORIES, STYLES, stylesByCategory, type StyleCategory } from '../data/styles';
import { ASPECTS, FRAMES, aspectRatio, type AspectId } from '../data/frames';
import { buildFramePrompt, buildStylePrompt, variantName } from '../lib/prompts';
import { RESOLUTIONS, resolutionFor } from '../lib/images';
import type { PreservationMode } from '../lib/types';
import { useBlobUrl } from '../lib/useBlobUrl';
import { getBlob } from '../lib/db';
import { Card, CopyButton, Empty, Field, PromptBox } from '../components/ui';
import { generateImage, generationAvailable, getProvider } from '../lib/generator';
import { decodeImage } from '../lib/images';

type Tab = 'styles' | 'frames';

export function Generator({ onDone }: { onDone: () => void }) {
  const studio = useStudio();
  const { sources, activeProjectId, settings, addVariant, notify, addSources, createProject } = studio;
  const [tab, setTab] = useState<Tab>('styles');
  const [sourceId, setSourceId] = useState<string | null>(null);
  const [category, setCategory] = useState<StyleCategory>('realistic');
  const [picked, setPicked] = useState<string[]>(['photorealistic']);
  const [variants, setVariants] = useState(settings.defaultVariants);
  const [aspect, setAspect] = useState<AspectId>(settings.defaultAspect);
  const [res, setRes] = useState('4k');
  const [mode, setMode] = useState<PreservationMode>(settings.defaultMode);
  const [extra, setExtra] = useState('');
  const [frameId, setFrameId] = useState('wide-shot');
  const [busy, setBusy] = useState(false);
  const importRef = useRef<HTMLInputElement>(null);

  const projectSources = sources.filter((s) => s.projectId === activeProjectId);
  const source = projectSources.find((s) => s.id === sourceId) ?? projectSources[0];
  const sourceUrl = useBlobUrl(source?.blobId);

  const resolution = resolutionFor(res, aspectRatio(aspect));
  const styleDefs = useMemo(() => STYLES.filter((s) => picked.includes(s.id)), [picked]);
  const frame = FRAMES.find((f) => f.id === frameId) ?? FRAMES[0];

  const prompts = useMemo(() => {
    if (tab === 'frames') {
      return [{ id: frame.id, title: frame.name, text: buildFramePrompt({ frame, mode, resolution: resolution.label, extra, imageName: source?.fileName }) }];
    }
    return styleDefs.map((s) => ({
      id: s.id,
      title: s.name,
      text: buildStylePrompt({ style: s, mode, aspect, resolution: resolution.label, extra, variants, imageName: source?.fileName }),
    }));
  }, [tab, frame, styleDefs, mode, resolution.label, extra, aspect, variants, source?.fileName]);

  const combinedPrompt = prompts.map((p) => (prompts.length > 1 ? `### ${p.title}\n${p.text}` : p.text)).join('\n\n');

  const toggleStyle = (id: string) => {
    setPicked((p) => (p.includes(id) ? p.filter((x) => x !== id) : [...p, id]));
  };

  /** Switching category only changes what is on screen — selections are kept. */
  const pickCategory = (c: StyleCategory) => setCategory(c);

  /** Real generation only happens when a model provider is attached. */
  const runGenerate = async () => {
    if (!generationAvailable() || !source) return;
    setBusy(true);
    try {
      const blob = await getBlob(source.blobId);
      if (!blob) throw new Error('Source image data missing');
      for (const p of prompts) {
        for (let i = 0; i < (tab === 'frames' ? 1 : Math.max(1, variants)); i++) {
          const def = styleDefs.find((s) => s.id === p.id);
          const out = await generateImage({ prompt: p.text, image: blob, width: resolution.w, height: resolution.h });
          const dims = await decodeImage(out).catch(() => ({ width: resolution.w, height: resolution.h, thumb: '' }));
          await addVariant({
            projectId: source.projectId,
            sourceId: source.id,
            sourceName: source.fileName,
            styleId: def?.id,
            styleName: def?.name ?? frame.name,
            category: def ? def.category : 'frame',
            kind: def ? 'styled' : 'frame',
            name: def ? variantName(def, i, variants) : frame.id,
            prompt: p.text,
            mode,
            aspect: def ? aspect : frame.aspect,
            width: dims.width,
            height: dims.height,
            origin: 'imported',
            extraPrompt: extra,
            frameId: def ? undefined : frame.id,
          }, out);
        }
      }
      notify(`Generated ${prompts.length * (tab === 'frames' ? 1 : variants)} image(s)`);
      onDone();
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Generation failed', 'err');
    } finally {
      setBusy(false);
    }
  };

  /** Import finished images produced elsewhere (the honest default path). */
  const importResults = async (files: FileList) => {
    if (!source) return;
    const list = Array.from(files);
    setBusy(true);
    try {
      for (const file of list) {
        const dims = await decodeImage(file);
        const head = tab === 'frames' ? frame : styleDefs[0];
        if (!head) break;
        await addVariant({
          projectId: source.projectId,
          sourceId: source.id,
          sourceName: source.fileName,
          styleId: tab === 'frames' ? undefined : (head as typeof styleDefs[number]).id,
          styleName: tab === 'frames' ? frame.name : (head as typeof styleDefs[number]).name,
          category: tab === 'frames' ? 'frame' : (head as typeof styleDefs[number]).category,
          kind: tab === 'frames' ? 'frame' : 'styled',
          name: file.name.replace(/\.[^.]+$/, ''),
          prompt: prompts[0]?.text ?? '',
          mode,
          aspect: aspect,
          width: dims.width,
          height: dims.height,
          origin: 'imported',
          extraPrompt: extra,
        }, file);
      }
      notify(`Imported ${list.length} image(s) into the gallery`);
    } catch {
      notify('Could not import those files', 'err');
    } finally {
      setBusy(false);
    }
  };

  if (!activeProjectId || projectSources.length === 0) {
    return (
      <>
        <h1>Style generator</h1>
        <Card title="Start with a photo" sub="The generator needs one source image to work from">
          <Empty
            icon="🖼"
            title="No source photo yet"
            text="Add a photo to this project first — then every style, frame and animation prompt is built from it."
            action={<label className="btn primary">＋ Add a photo
              <input type="file" accept="image/jpeg,image/png,image/webp" className="sr-only" onChange={async (e) => {
                if (!e.target.files?.length) return;
                const pid = activeProjectId ?? (await createProject('My first project')).id;
                const [first] = await addSources(pid, Array.from(e.target.files));
                if (first) setSourceId(first.id);
                e.target.value = '';
              }} />
            </label>}
          />
        </Card>
      </>
    );
  }

  const provider = getProvider();

  return (
    <>
      <div className="row" style={{ justifyContent: 'space-between' }}>
        <div>
          <h1>Style generator</h1>
          <p className="hint" style={{ marginTop: 4 }}>Pick a look, choose how strictly the place must be preserved, copy the prompt — or generate directly if a model is connected.</p>
        </div>
        <div className="seg" role="tablist">
          <button className={tab === 'styles' ? 'on' : ''} onClick={() => setTab('styles')} role="tab" aria-selected={tab === 'styles'}>Styles</button>
          <button className={tab === 'frames' ? 'on' : ''} onClick={() => setTab('frames')} role="tab" aria-selected={tab === 'frames'}>Camera frames</button>
        </div>
      </div>

      <div className="split">
        <div className="stack">
          {tab === 'styles' ? (
            <>
              <Card tight>
                <div className="row" style={{ gap: 8 }}>
                  {CATEGORIES.map((c) => (
                    <button key={c.id} className={`chip ${category === c.id ? 'accent' : ''}`} style={{ cursor: 'pointer', padding: '7px 12px' }} onClick={() => pickCategory(c.id)}>
                      <span aria-hidden>{c.icon}</span> {c.label}
                    </button>
                  ))}
                </div>
              </Card>
              <Card title={`${CATEGORIES.find((c) => c.id === category)?.label} styles`} sub="Select one or several — each becomes its own image and its own prompt">
                <div className="grid-3">
                  {stylesByCategory(category).map((s) => (
                    <button key={s.id} className={`style-card ${picked.includes(s.id) ? 'on' : ''}`} onClick={() => toggleStyle(s.id)} aria-pressed={picked.includes(s.id)}>
                      <span className="pick" aria-hidden>✓</span>
                      <b>{s.name}</b>
                      <small>{s.prompt}</small>
                    </button>
                  ))}
                </div>
                <div className="row" style={{ marginTop: 12 }}>
                  <span className="hint">{picked.length} selected</span>
                  <div className="spacer" style={{ flex: 1 }} />
                  <button className="btn small ghost" onClick={() => setPicked([])}>Clear</button>
                  <button className="btn small ghost" onClick={() => setPicked(stylesByCategory(category).map((s) => s.id))}>Select all in {CATEGORIES.find((c) => c.id === category)?.label}</button>
                </div>
              </Card>
            </>
          ) : (
            <Card title="Camera frame generator" sub="Reframe the same photo — crop or move the camera, never stretch it">
              <div className="grid-3">
                {FRAMES.map((f) => (
                  <button key={f.id} className={`style-card ${frameId === f.id ? 'on' : ''}`} onClick={() => { setFrameId(f.id); setAspect(f.aspect); }} aria-pressed={frameId === f.id}>
                    <span className="pick" aria-hidden>✓</span>
                    <b>{f.name}</b>
                    <small>{f.framing}</small>
                    <span className="chip mono" style={{ alignSelf: 'flex-start' }}>{f.aspect}</span>
                  </button>
                ))}
              </div>
            </Card>
          )}

          <Card title="Output prompt" sub={prompts.length > 1 ? `${prompts.length} prompts — copy them one by one below` : 'Ready to paste into an image model'}>
            {prompts.length === 0
              ? <Empty icon="✦" title="Pick at least one style" text="Choose a style above and its prompt appears here." />
              : (
                <div className="stack">
                  {prompts.map((p) => (
                    <div key={p.id} className="stack" style={{ gap: 6 }}>
                      <div className="row">
                        <span className="chip accent">{p.title}</span>
                        <div className="spacer" style={{ flex: 1 }} />
                        <CopyButton text={p.text} small />
                      </div>
                      {settings.showPrompts && <PromptBox text={p.text} />}
                    </div>
                  ))}
                  {prompts.length > 1 && <CopyButton text={combinedPrompt} label="Copy all prompts" />}
                </div>
              )}
          </Card>
        </div>

        <div className="stack">
          <Card tight title="Reference photo" sub={source?.fileName}>
            <div style={{ borderRadius: 10, overflow: 'hidden', border: '1px solid var(--line)', background: '#05080c', marginBottom: 8 }}>
              {sourceUrl ? <img src={sourceUrl} alt={source?.fileName} style={{ width: '100%', display: 'block' }} /> : null}
            </div>
            <select className="select" value={source?.id ?? ''} onChange={(e) => setSourceId(e.target.value)} aria-label="Reference photo">
              {projectSources.map((s) => <option key={s.id} value={s.id}>{s.fileName}</option>)}
            </select>
          </Card>

          <Card tight title="Preservation mode" sub="How strictly must the place survive the restyle?">
            <div className="stack" style={{ gap: 7 }}>
              <button className={`check ${mode === 'exact' ? 'on' : ''}`} onClick={() => setMode('exact')} style={{ textAlign: 'left', cursor: 'pointer' }}>
                <input type="radio" readOnly checked={mode === 'exact'} tabIndex={-1} />
                <span><b>Mode A — Exact location</b><br /><span className="hint">Architecture, layout, proportions and landmarks locked. Only the style changes.</span></span>
              </button>
              <button className={`check ${mode === 'creative' ? 'on' : ''}`} onClick={() => setMode('creative')} style={{ textAlign: 'left', cursor: 'pointer' }}>
                <input type="radio" readOnly checked={mode === 'creative'} tabIndex={-1} />
                <span><b>Mode B — Creative</b><br /><span className="hint">Same subject and place identity, freer interpretation of detail and mood.</span></span>
              </button>
            </div>
          </Card>

          <Card tight title="Format">
            <div className="stack">
              <Field label="Aspect ratio">
                <select className="select" value={aspect} onChange={(e) => setAspect(e.target.value as AspectId)}>
                  {ASPECTS.map((a) => <option key={a.id} value={a.id}>{a.label}</option>)}
                </select>
              </Field>
              <Field label="Resolution" hint={`Output target: ${resolution.label} px`}>
                <select className="select" value={res} onChange={(e) => setRes(e.target.value)}>
                  {RESOLUTIONS.map((r) => <option key={r.id} value={r.id}>{r.label}</option>)}
                </select>
              </Field>
              {tab === 'styles' && (
                <Field label="Variants per style" hint="Each variant is written into the prompt as a separate image">
                  <select className="select" value={variants} onChange={(e) => setVariants(Number(e.target.value))}>
                    {[1, 2, 3, 4].map((n) => <option key={n} value={n}>{n}</option>)}
                  </select>
                </Field>
              )}
              <Field label="Extra direction (optional)">
                <textarea className="textarea" placeholder="e.g. warmer late-afternoon light, no people, keep the tram" value={extra} onChange={(e) => setExtra(e.target.value)} />
              </Field>
            </div>
          </Card>

          <Card tight title="Generate" sub={provider ? `Model connected: ${provider.label}` : 'No model connected in this build'}>
            <div className="stack">
              {provider ? (
                <button className="btn primary" onClick={() => void runGenerate()} disabled={busy || prompts.length === 0}>
                  {busy ? 'Generating…' : `✦ Generate ${prompts.length * (tab === 'frames' ? 1 : variants)} image(s)`}
                </button>
              ) : (
                <>
                  <p className="hint">
                    This static build ships without an image API key, so nothing is generated locally and no fake results are shown.
                    Copy a prompt, render it in your image model, then import the results below.
                  </p>
                  <CopyButton text={combinedPrompt} label="Copy prompt to clipboard" />
                  <label className="btn">
                    ⤒ Import finished images
                    <input ref={importRef} type="file" accept="image/*" multiple className="sr-only" onChange={(e) => { if (e.target.files?.length) void importResults(e.target.files); e.target.value = ''; }} />
                  </label>
                  <p className="hint">To connect a model, register a provider — see <code>src/lib/generator.ts</code> and the Settings page.</p>
                </>
              )}
            </div>
          </Card>
        </div>
      </div>
    </>
  );
}
