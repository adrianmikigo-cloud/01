import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useStudio } from '../store/studio';
import { useBlobUrl } from '../lib/useBlobUrl';
import {
  CINEMA_ASPECTS, EASINGS, caf, cameraAt, clamp, clampCamera, raf as rafNum, retargetCamera,
  shotSizeWords, visibleRect, type CameraState, type CinemaAspect, type EasingId,
} from '../lib/cinema';
import { FPS, planShot, type PlanContext } from '../lib/cinemaPlan';
import { CINEMA_EFFECTS, DURATION_PRESETS, SHOTS } from '../data/cinema';
import { buildCinemaPrompt } from '../lib/cinemaPrompt';
import {
  DEFAULT_SUBJECT, allConfigs, aspectRatioNum, contextOfSession, factorsFor, settingsOf,
  unique, type Override, type ShotConfig,
} from '../lib/cinemaSession';
import { buildParallaxLayers, paintFrame, paintParallaxFrame, pickDetailPoint, type ParallaxLayer } from '../lib/cinemaRender';
import {
  canvasToBlob, imageForSession, loadImageElement, persistFrames, projectJson,
  promptsTxt, renderShotFrame,
} from '../lib/cinemaExport';
import { blobToBytes, buildZip } from '../lib/zip';
import { DEFAULT_SETTINGS } from '../lib/types';
import { copyText, downloadUrl, humanBytes } from '../lib/images';
import { Card, Empty, Field, Modal, PromptBox } from '../components/ui';
import { CinemaStage, type StageTool } from '../components/CinemaStage';
import { ShotCard } from '../components/ShotCard';
import { EffectPanel } from '../components/EffectPanel';
import type { CinemaSession } from '../lib/types';

type Tab = 'frame' | 'starter' | 'effects' | 'export';

const STORE_OVERRIDES = 'image-studio.cinema.overrides.v1';
const STORE_LOOKS = 'image-studio.cinema.looks.v1';

const loadObj = <T,>(key: string): T | null => {
  try { const raw = localStorage.getItem(key); return raw ? (JSON.parse(raw) as T) : null; } catch { return null; }
};
const saveObj = (key: string, value: unknown) => {
  try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* private mode */ }
};

const pad = (n: number) => String(n).padStart(2, '0');
const safeName = (s: string) => s.replace(/\.[a-z0-9]+$/i, '').replace(/[^\w.-]+/g, '-');

export function Cinema() {
  const studio = useStudio();
  const { sources, activeProjectId, notify, saveCinema, cinemas, settings = DEFAULT_SETTINGS } = studio;

  /* ------------------------------------------------------------- source -- */
  const projectSources = useMemo(
    () => sources.filter((s) => s.projectId === activeProjectId),
    [sources, activeProjectId],
  );
  const [sourceId, setSourceId] = useState<string | null>(null);
  const source = projectSources.find((s) => s.id === sourceId) ?? projectSources[0];
  const thumbUrl = useBlobUrl(source?.blobId);

  const [image, setImage] = useState<HTMLImageElement | null>(null);
  const [imageBytes, setImageBytes] = useState(0);
  const [imgError, setImgError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!source) { setImage(null); return; }
    let alive = true;
    setLoading(true);
    setImgError(null);
    (async () => {
      try {
        const { blob, url } = await imageForSession(source.blobId);
        const img = await loadImageElement(url);
        if (!alive) { URL.revokeObjectURL(url); return; }
        setImage(img);
        setImageBytes(blob.size);
      } catch (err) {
        if (alive) setImgError(err instanceof Error ? err.message : String(err));
      } finally {
        if (alive) setLoading(false);
      }
    })();
    return () => { alive = false; };
  }, [source]);

  /* ------------------------------------------------------------ session -- */
  const [subject, setSubject] = useState(DEFAULT_SUBJECT);
  const [focus, setFocus] = useState({ x: 0.72, y: 0.3 });
  const [foreground, setForeground] = useState<Array<{ x: number; y: number }> | null>(null);
  const [aspect, setAspect] = useState<CinemaAspect>('16:9');
  const [cam, setCam] = useState<CameraState>({ cx: 0.63, cy: 0.45, zoom: 1 });
  const [tool, setTool] = useState<StageTool>('select');
  const [showThirds, setShowThirds] = useState(true);
  const [tab, setTab] = useState<Tab>('frame');
  const [overrides, setOverrides] = useState<Record<string, Override>>(() => loadObj<Record<string, Override>>(STORE_OVERRIDES) ?? {});
  const [looks, setLooks] = useState<string[]>(() => loadObj<string[]>(STORE_LOOKS) ?? []);
  const [note, setNote] = useState('');

  /* ------------------------------------------------------------- player -- */
  const [playing, setPlaying] = useState<string | null>(null);
  const [progress, setProgress] = useState(0);
  const [modal, setModal] = useState<null | { kind: 'flow'; shotId: string }>(null);
  const [editing, setEditing] = useState<string | null>(null);
  const [exporting, setExporting] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);

  const imageW = image?.naturalWidth ?? source?.width ?? 1;
  const imageH = image?.naturalHeight ?? source?.height ?? 1;
  const imageKey = `${image?.src ?? ''}|${imageW}x${imageH}`;
  const imageRatio = imageW / Math.max(1, imageH);
  const frameRatio = aspectRatioNum(aspect);
  const ctx: PlanContext = useMemo(() => ({ imageRatio, subject, focus }), [imageRatio, subject, focus]);

  const configs = useMemo(() => allConfigs(aspect, looks, overrides), [aspect, looks, overrides]);
  const activePreset = editing ? SHOTS.find((s) => s.id === editing) ?? null : null;
  const activeConfig: ShotConfig | null = activePreset ? configs[activePreset.id] : null;

  useEffect(() => { saveObj(STORE_OVERRIDES, overrides); }, [overrides]);
  useEffect(() => { saveObj(STORE_LOOKS, looks); }, [looks]);

  /* keep the camera inside the photograph */
  useEffect(() => {
    setCam((c) => {
      const fixed = clampCamera(c, imageRatio, frameRatio);
      return Math.abs(fixed.cx - c.cx) < 1e-6 && Math.abs(fixed.cy - c.cy) < 1e-6 && Math.abs(fixed.zoom - c.zoom) < 1e-6 ? c : fixed;
    });
  }, [imageRatio, frameRatio]);

  const setAspectKeep = (next: CinemaAspect) => {
    setCam((c) => retargetCamera(c, imageRatio, frameRatio, aspectRatioNum(next)));
    setAspect(next);
  };

  /* ---------------------------------------------------------- selection -- */
  const applySubject = useCallback((rect: { x: number; y: number; w: number; h: number }) => {
    const w = clamp(rect.w, 0.02, 1);
    const h = clamp(rect.h, 0.02, 1);
    const x = clamp(rect.x, 0, 1 - w);
    const y = clamp(rect.y, 0, 1 - h);
    setSubject({ x, y, w, h });
  }, []);

  /** keep the detail point on real architecture unless the user moved it */
  const focusTouched = useRef(false);
  const subjectKey = `${subject.x.toFixed(3)},${subject.y.toFixed(3)},${subject.w.toFixed(3)},${subject.h.toFixed(3)}`;
  useEffect(() => {
    if (!image) return;
    if (focusTouched.current) return;
    const id = window.setTimeout(() => {
      setFocus(pickDetailPoint(image, imageW, imageH, subject, { w: subject.w * 0.14, h: subject.h * 0.14 }));
    }, 90);
    return () => window.clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [subjectKey, imageKey]);

  const [presets, setPresets] = useState<Array<{ name: string; note?: string; rect: { x: number; y: number; w: number; h: number } }>>([]);
  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        const res = await fetch(`${import.meta.env.BASE_URL}projects/warsaw-city-centre/metadata/buildings.json`, { cache: 'no-cache' });
        if (!res.ok) return;
        const data = (await res.json()) as { buildings?: typeof presets };
        if (alive && Array.isArray(data.buildings)) setPresets(data.buildings);
      } catch { /* optional helper data */ }
    })();
    return () => { alive = false; };
  }, []);

  /* ----------------------------------------------------------- parallax -- */
  const [layers, setLayers] = useState<ParallaxLayer[] | null>(null);
  const fgKey = foreground ? foreground.map((p) => `${p.x.toFixed(3)},${p.y.toFixed(3)}`).join(';') : 'auto';
  useEffect(() => {
    if (!image) { setLayers(null); return; }
    const id = window.setTimeout(() => setLayers(buildParallaxLayers(image, imageW, imageH, foreground)), 200);
    return () => window.clearTimeout(id);
  }, [imageKey, image, imageW, imageH, foreground, fgKey]);

  /* ------------------------------------------------------------ preview -- */
  const renderStage = useCallback((c: CanvasRenderingContext2D, w: number, h: number, camNow: CameraState) => {
    if (!image) return;
    const effects = editing ? configs[editing]?.effects ?? [] : unique(looks);
    if (editing === 'parallax-2.5d' && layers && layers.length > 1) {
      paintParallaxFrame(c, layers, camNow, imageRatio, frameRatio, w, h);
    } else {
      paintFrame(c, {
        img: image, imageW, imageH, cam: camNow, frameRatio, width: w, height: h,
        effects, fxStrength: 0.55, chrome: false, grainSeed: 9,
      });
    }
  }, [image, imageW, imageH, imageRatio, frameRatio, configs, editing, looks, layers]);

  useEffect(() => {
    if (!playing) return;
    const preset = SHOTS.find((s) => s.id === playing);
    const cfg = configs[playing];
    if (!preset || !cfg) { setPlaying(null); return; }
    const plan = planShot(preset, ctx, settingsOf(cfg));
    const duration = Math.max(900, cfg.duration * 1000);
    let frame = 0;
    let t0 = 0;
    const tick = (now: number) => {
      if (!t0) t0 = now;
      const t = Math.min(1, (now - t0) / duration);
      setCam(cameraAt(plan.start, plan.end, t, cfg.easing));
      setProgress(t);
      if (t < 1) frame = rafNum(tick);
      else { setPlaying(null); setProgress(0); }
    };
    frame = rafNum(tick);
    return () => caf(frame);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [playing]);

  const previewShot = (id: string) => {
    setEditing(id);
    setProgress(0);
    setPlaying(id);
  };

  const resetCam = () => { setPlaying(null); setCam({ cx: 0.5, cy: 0.5, zoom: 1 }); };

  /* ------------------------------------------------------------ prompts -- */
  const prompts = useMemo(() => Object.fromEntries(SHOTS.map((preset) => {
    const cfg = configs[preset.id];
    return [preset.id, buildCinemaPrompt({
      shot: preset, presetName: preset.name,
      imageName: source?.fileName ?? 'source photograph',
      context: ctx, settings: settingsOf(cfg),
      effects: cfg.effects, imageSize: { w: imageW, h: imageH },
      userNote: note, longEdge: 3840,
    })];
  })), [configs, source?.fileName, ctx, imageW, imageH, note]);

  const buildSession = useCallback((id = ''): CinemaSession | null => {
    if (!source) return null;
    return {
      id,
      projectId: source.projectId,
      sourceId: source.id,
      sourceName: source.fileName,
      sourceBlobId: source.blobId,
      imageWidth: imageW,
      imageHeight: imageH,
      aspect, subject, focus, foreground, looks, fxStrength: 0.55, note,
      shots: SHOTS.map((preset) => {
        const cfg = configs[preset.id];
        return {
          shotId: preset.id, name: preset.name,
          framePrompt: prompts[preset.id].frame,
          videoPrompt: prompts[preset.id].video,
          effects: cfg.effects, duration: cfg.duration, aspect: cfg.aspect,
          easing: cfg.easing, zoomStart: cfg.zoomStart, zoomEnd: cfg.zoomEnd,
        };
      }),
      createdAt: Date.now(),
      updatedAt: Date.now(),
    };
  }, [source, imageW, imageH, aspect, subject, focus, foreground, looks, note, configs, prompts]);

  const saveSession = async () => {
    const session = buildSession();
    if (!session) return;
    await saveCinema(session);
    setSaved(true);
    notify('Zapisano 10 ujęć w projekcie');
    window.setTimeout(() => setSaved(false), 2000);
  };

  const promptRows = (session: CinemaSession) =>
    SHOTS.map((p) => ({ shot: session.shots.find((s) => s.shotId === p.id)!, ...prompts[p.id] }));

  /* ------------------------------------------------------------- export -- */
  const exportAll = async () => {
    if (!image || !source) return;
    setExporting('all');
    try {
      const session = buildSession();
      if (!session) return;
      const files: Array<{ path: string; data: Uint8Array | string }> = [];
      const pngs: Array<{ name: string; blob: Blob }> = [];
      const folder = `${safeName(session.sourceName)}-cinema`;

      for (const preset of SHOTS) {
        const shot = session.shots.find((s) => s.shotId === preset.id)!;
        const endCanvas = renderShotFrame({ image, imageW, imageH, session, layers }, shot, 'end');
        const startCanvas = renderShotFrame({ image, imageW, imageH, session, layers }, shot, 'start',
          { w: Math.max(320, Math.round(endCanvas.width / 2)), h: Math.max(180, Math.round(endCanvas.height / 2)) });
        const endBlob = await canvasToBlob(endCanvas);
        const startBlob = await canvasToBlob(startCanvas);
        const base = `${pad(preset.index)}_${preset.name.toUpperCase().replace(/[^A-Z0-9]+/g, '_')}`;
        files.push({ path: `${folder}/cinema-shots/${base}_END_${endCanvas.width}x${endCanvas.height}.png`, data: await blobToBytes(endBlob) });
        files.push({ path: `${folder}/cinema-shots/${base}_START.png`, data: await blobToBytes(startBlob) });
        pngs.push({ name: base, blob: endBlob });
      }

      const src = await imageForSession(session.sourceBlobId);
      files.push({ path: `${folder}/source/${session.sourceName}`, data: await blobToBytes(src.blob) });
      URL.revokeObjectURL(src.url);

      files.push({ path: `${folder}/cinema-prompts/GOOGLE-FLOW-PROMPTS.txt`, data: promptsTxt(session, promptRows(session)) });
      files.push({ path: `${folder}/metadata/cinema.json`, data: projectJson(session, promptRows(session)) });
      await downloadUrl(URL.createObjectURL(buildZip(files)), `${folder}.zip`);
      await persistFrames(pngs);
      notify('Eksport gotowy: 10 klatek PNG + prompty + JSON');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Eksport nie powiódł się', 'err');
    } finally {
      setExporting(null);
    }
  };

  const exportOne = async (shotId: string) => {
    if (!image || !source) return;
    setExporting(shotId);
    try {
      const session = buildSession();
      if (!session) return;
      const shot = session.shots.find((s) => s.shotId === shotId)!;
      const canvas = renderShotFrame({ image, imageW, imageH, session, layers }, shot, 'end');
      const blob = await canvasToBlob(canvas);
      const preset = SHOTS.find((s) => s.id === shotId)!;
      await downloadUrl(URL.createObjectURL(blob), `${pad(preset.index)}_${preset.id}.png`);
      notify(`Klatka ${pad(preset.index)} — ${canvas.width} × ${canvas.height} px`);
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Eksport nie powiódł się', 'err');
    } finally {
      setExporting(null);
    }
  };

  const downloadPrompts = async () => {
    const session = buildSession();
    if (!session) return;
    const txt = promptsTxt(session, promptRows(session));
    await downloadUrl(URL.createObjectURL(new Blob([txt], { type: 'text/plain' })), 'cinema-prompts.txt');
    notify('Prompty zapisane jako TXT');
  };

  const downloadJson = async () => {
    const session = buildSession();
    if (!session) return;
    const json = projectJson(session, promptRows(session));
    await downloadUrl(URL.createObjectURL(new Blob([json], { type: 'application/json' })), 'cinema-project.json');
    notify('Ustawienia projektu zapisane jako JSON');
  };

  const resumeSession = (s: CinemaSession) => {
    setSourceId(s.sourceId);
    setSubject(s.subject);
    setFocus(s.focus);
    setForeground(s.foreground);
    setAspect(s.aspect);
    setLooks(s.looks);
    setNote(s.note);
    setOverrides(Object.fromEntries(s.shots.map((sh) => [sh.shotId, {
      duration: sh.duration, aspect: sh.aspect, easing: sh.easing,
      zoomStart: sh.zoomStart, zoomEnd: sh.zoomEnd, effects: sh.effects,
    }])));
    notify('Wczytano zapisane ujęcia');
  };

  const editOverride = (patch: Override) => {
    if (!editing) return;
    setOverrides((o) => ({ ...o, [editing]: { ...o[editing], ...patch } }));
  };

  /* ------------------------------------------------------------------ ui -- */
  if (projectSources.length === 0) {
    return (
      <>
        <h1>Cinema studio</h1>
        <Empty
          icon="🎬"
          title="Najpierw wgraj zdjęcie"
          text="Cinema studio tnie kadry z jednego zdjęcia źródłowego. Dodaj fotografię miasta, ulicy lub budynku w zakładce „Source images”, a potem wróć tutaj."
        />
      </>
    );
  }

  const projectCinemas = cinemas.filter((c) => c.projectId === activeProjectId);
  const activeShotName = activePreset ? activePreset.name : 'Całe zdjęcie';
  const sessionNote = contextOfSession({ imageWidth: imageW, imageHeight: imageH, subject, focus });

  return (
    <>
      <div className="row cinema-head">
        <div style={{ minWidth: 0 }}>
          <h1>Cinema studio <span className="chip accent">10 ujęć z jednego zdjęcia</span></h1>
          <p className="hint" style={{ marginTop: 4 }}>
            Kamera najjeżdża na wybrany budynek, kadr się zawęża, detal rośnie. Każda klatka jest wycięta
            z jednej fotografii — nic nie jest generowane ani podmieniane.
          </p>
        </div>
        <div className="spacer" />
        <button className="btn" onClick={() => void downloadPrompts()}>⧉ Prompty TXT</button>
        <button className="btn primary" onClick={() => void exportAll()} disabled={exporting === 'all' || !image}>
          {exporting === 'all' ? 'Eksport…' : '⤓ Eksportuj 10 klatek'}
        </button>
      </div>

      <div className="cinema-layout">
        <aside className="cinema-col">
          <Card tight title="Zdjęcie źródłowe" sub={`${imageW} × ${imageH} px · ${imageBytes ? humanBytes(imageBytes) : '—'}`}>
            <select className="select" aria-label="Wybierz zdjęcie źródłowe" value={source?.id ?? ''}
              onChange={(e) => setSourceId(e.target.value)} style={{ width: '100%', marginBottom: 8 }}>
              {projectSources.map((s) => <option key={s.id} value={s.id}>{s.fileName}</option>)}
            </select>
            {thumbUrl && <div className="source-strip" style={{ backgroundImage: `url("${thumbUrl}")`, height: 92 }} role="img" aria-label="Zdjęcie źródłowe" />}
            <p className="hint" style={{ marginTop: 8 }}>Oryginał zostaje nietknięty — ujęcia tylko go kadrują.</p>
          </Card>

          <Card tight title="Biblioteka efektów" sub="Opcjonalne, nie wszystkie naraz">
            <EffectPanel active={looks} onToggle={(id) => setLooks((l) => (l.includes(id) ? l.filter((x) => x !== id) : [...l, id]))} />
          </Card>

          <Card tight title="Zapisane sesje" sub={`${projectCinemas.length} w projekcie`}>
            {projectCinemas.length === 0
              ? <p className="hint">Zapisz sesję, żeby wrócić do tych ujęć później.</p>
              : <div className="stack" style={{ gap: 4 }}>
                {projectCinemas.map((s) => (
                  <button key={s.id} className="list-row" style={{ width: '100%', textAlign: 'left' }} onClick={() => resumeSession(s)}>
                    <span aria-hidden>🎬</span>
                    <span style={{ minWidth: 0, display: 'block' }}>
                      <span className="name" style={{ display: 'block', overflow: 'hidden', textOverflow: 'ellipsis' }}>{s.sourceName}</span>
                      <span className="sub">{s.shots.length} ujęć · {new Date(s.updatedAt).toLocaleDateString()}</span>
                    </span>
                    <span className="spacer" />
                    <span className="chip mono">{s.aspect}</span>
                  </button>
                ))}
              </div>}
          </Card>
        </aside>

        <section className="cinema-col cinema-center">
          <div className="cinema-stage-card">
            <div className="cinema-stage-bar">
              {(['move', 'select', 'focus', 'foreground'] as StageTool[]).map((t) => (
                <button key={t} className={`btn small ${tool === t ? 'primary' : 'ghost'}`} onClick={() => setTool(t)}
                  title={t === 'move' ? 'Przesuwanie kadru' : t === 'select' ? 'Zaznaczenie budynku' : t === 'focus' ? 'Punkt, na który najeżdża kamera' : 'Odręczna maska pierwszego planu'}>
                  {t === 'move' ? '✋ Przesuń' : t === 'select' ? '▭ Budynek' : t === 'focus' ? '◎ Ostrość' : '◌ Maska'}
                </button>
              ))}
              <span className="spacer" />
              <button className="btn small ghost" onClick={() => setShowThirds((v) => !v)} aria-pressed={showThirds}>⌗ Trójpodział</button>
              <button className="btn small ghost" onClick={resetCam}>⤢ Całe zdjęcie</button>
            </div>

            <CinemaStage
              imageW={imageW}
              imageH={imageH}
              aspect={aspect}
              frameRatio={frameRatio}
              cam={cam}
              tool={tool}
              subject={subject}
              focus={focus}
              foreground={foreground}
              render={renderStage}
              version={`${imageKey}|${editing}|${looks.join(',')}|${fgKey}`}
              showFrame
              showThirds={showThirds}
              onCamera={setCam}
              onSubject={applySubject}
              onFocus={(p) => { focusTouched.current = true; setFocus(p); }}
              onForeground={setForeground}
            />

            {imgError && <p className="hint" style={{ color: 'var(--err)' }}>{imgError}</p>}
            {loading && <p className="hint">Wczytywanie zdjęcia…</p>}

            <div className="cinema-player-bar">
              <button className="btn small primary" disabled={!editing}
                onClick={() => editing && previewShot(editing)}>
                ▶ Odtwórz{activePreset ? ` · ${activePreset.name}` : ''}
              </button>
              <button className="btn small ghost" onClick={() => { setPlaying(null); setProgress(0); }}>■ Stop</button>
              <div className="cine-progress" aria-hidden><i style={{ width: `${Math.round(progress * 100)}%` }} /></div>
              <span className="chip mono">{playing ? `${Math.round(progress * 100)} %` : activeShotName}</span>
            </div>
          </div>

          <div className="cinema-tabs" role="tablist">
            {([['frame', 'Kadr'], ['starter', 'Ustawienia'], ['effects', 'Efekty'], ['export', 'Eksport']] as Array<[Tab, string]>).map(([id, label]) => (
              <button key={id} role="tab" aria-selected={tab === id} className={tab === id ? 'on' : ''} onClick={() => setTab(id)}>{label}</button>
            ))}
          </div>

          {tab === 'frame' && (
            <Card tight title="Wybór budynku" sub="Zaznacz budynek myszką na zdjęciu albo wpisz wartości">
              {presets.length > 0 && (
                <div className="row" style={{ marginBottom: 10 }}>
                  {presets.map((b) => (
                    <button key={b.name} className="btn small" title={b.note}
                      onClick={() => {
                        focusTouched.current = false;
                        applySubject(b.rect);
                        setCam({ cx: b.rect.x + b.rect.w / 2, cy: b.rect.y + b.rect.h / 2, zoom: 1 });
                        notify(`Wybrano: ${b.name}`);
                      }}>{b.name}</button>
                  ))}
                </div>
              )}
              <div className="grid-form">
                <Field label="Lewa (%)">
                  <input className="input" type="number" min={0} max={99} value={Math.round(subject.x * 100)}
                    onChange={(e) => applySubject({ ...subject, x: Number(e.target.value) / 100 })} />
                </Field>
                <Field label="Góra (%)">
                  <input className="input" type="number" min={0} max={99} value={Math.round(subject.y * 100)}
                    onChange={(e) => applySubject({ ...subject, y: Number(e.target.value) / 100 })} />
                </Field>
                <Field label="Szerokość (%)">
                  <input className="input" type="number" min={1} max={100} value={Math.round(subject.w * 100)}
                    onChange={(e) => applySubject({ ...subject, w: Number(e.target.value) / 100 })} />
                </Field>
                <Field label="Wysokość (%)">
                  <input className="input" type="number" min={1} max={100} value={Math.round(subject.h * 100)}
                    onChange={(e) => applySubject({ ...subject, h: Number(e.target.value) / 100 })} />
                </Field>
                <Field label="Ostrość X (%)">
                  <input className="input" type="number" min={0} max={100} value={Math.round(focus.x * 100)}
                    onChange={(e) => { focusTouched.current = true; setFocus({ ...focus, x: Number(e.target.value) / 100 }); }} />
                </Field>
                <Field label="Ostrość Y (%)">
                  <input className="input" type="number" min={0} max={100} value={Math.round(focus.y * 100)}
                    onChange={(e) => { focusTouched.current = true; setFocus({ ...focus, y: Number(e.target.value) / 100 }); }} />
                </Field>
              </div>
              <p className="hint" style={{ marginTop: 8 }}>
                Zaznaczenie opisuje budynek, nie kadr. Wszystkie 10 ujęć liczy się z tego prostokąta,
                więc żadne nie „ucieka” na inny obiekt.
              </p>
            </Card>
          )}

          {tab === 'starter' && (
            <div className="grid-2">
              <Card tight title="Kamera bazowa" sub="Wspólna dla wszystkich ujęć">
                <Field label="Proporcje kadru">
                  <div className="seg">
                    {CINEMA_ASPECTS.map((a) => (
                      <button key={a.id} className={aspect === a.id ? 'on' : ''} onClick={() => setAspectKeep(a.id)}>{a.id}</button>
                    ))}
                  </div>
                </Field>
                <Field label={`Zoom — ${(cam.zoom * 100).toFixed(0)} %`}>
                  <input type="range" min={100} max={1400} value={Math.round(cam.zoom * 100)}
                    onChange={(e) => setCam({ ...cam, zoom: Number(e.target.value) / 100 })} aria-label="Zoom" />
                </Field>
                <p className="hint">
                  {shotSizeWords(cam.zoom)} · widoczne {Math.round(visibleRect(cam, imageRatio, frameRatio).w * 100)} % szerokości zdjęcia
                </p>
                <Field label="Dodatkowe wskazówki do promptów">
                  <textarea className="textarea" value={note} onChange={(e) => setNote(e.target.value)}
                    placeholder="np. zachowaj tramwaje u dołu kadru, bez ludzi" />
                </Field>
              </Card>

              <Card tight title="Ustawienia wybranego ujęcia" sub={activePreset?.name ?? 'wybierz ujęcie przyciskiem Edytuj'}>
                {!activePreset || !activeConfig ? (
                  <p className="hint">Kliknij <b>Edytuj</b> na dowolnej karcie ujęcia, żeby zmienić jego początek, koniec, czas i proporcje.</p>
                ) : (
                  <div className="stack" style={{ gap: 10 }}>
                    <Field label={`Początek — ${Math.round(activeConfig.zoomStart * 100)} %`}>
                      <input type="range" min={0} max={100} value={Math.round(activeConfig.zoomStart * 100)}
                        onChange={(e) => editOverride({ zoomStart: Number(e.target.value) / 100 })} />
                    </Field>
                    <Field label={`Koniec — ${Math.round(activeConfig.zoomEnd * 100)} %`}>
                      <input type="range" min={35} max={1200} value={Math.round(activeConfig.zoomEnd * 100)}
                        onChange={(e) => editOverride({ zoomEnd: Number(e.target.value) / 100 })} />
                    </Field>
                    <Field label="Długość ujęcia">
                      <div className="seg">
                        {DURATION_PRESETS.map((d) => (
                          <button key={d} className={activeConfig.duration === d ? 'on' : ''} onClick={() => editOverride({ duration: d })}>{d}s</button>
                        ))}
                      </div>
                    </Field>
                    <Field label="Szybkość zbliżenia (easing)">
                      <div className="seg">
                        {EASINGS.map((e) => (
                          <button key={e.id} className={activeConfig.easing === e.id ? 'on' : ''}
                            onClick={() => editOverride({ easing: e.id as EasingId })}>{e.label}</button>
                        ))}
                      </div>
                    </Field>
                    <Field label="Proporcje tego ujęcia">
                      <div className="seg">
                        {CINEMA_ASPECTS.map((a) => (
                          <button key={a.id} className={activeConfig.aspect === a.id ? 'on' : ''} onClick={() => editOverride({ aspect: a.id })}>{a.id}</button>
                        ))}
                      </div>
                    </Field>
                    <div className="row">
                      <button className="btn small" onClick={() => editOverride(factorsFor(cam, ctx, activeConfig.aspect))}>KONIEC = obecny kadr</button>
                      <button className="btn small ghost" onClick={() => setOverrides((o) => {
                        const next = { ...o }; delete next[activePreset.id]; return next;
                      })}>Reset</button>
                    </div>
                  </div>
                )}
              </Card>
            </div>
          )}

          {tab === 'effects' && (
            <Card tight title="Efekty i atmosfera" sub="Zaznaczone efekty trafiają do promptów jako opcjonalne wykończenie">
              <EffectPanel active={looks} onToggle={(id) => setLooks((l) => (l.includes(id) ? l.filter((x) => x !== id) : [...l, id]))} />
              <Field label="Wskazówki do wszystkich promptów">
                <textarea className="textarea" value={note} onChange={(e) => setNote(e.target.value)}
                  placeholder="np. zachowaj tramwaje, delikatne chmury, bez nowych obiektów" />
              </Field>
              <p className="hint">
                {layers && layers.length > 1
                  ? `2.5D parallax gotowy: ${layers.length} warstwy (${foreground ? 'maska użytkownika' : 'automatyczna dolna wstęga'}).`
                  : 'Warstwy parallaksy budują się po wczytaniu zdjęcia.'}
                {' '}Efekty takie jak Day to Night czy Rain są tylko podglądem i opisem w promptach — filmu tu nie generujemy.
              </p>
            </Card>
          )}

          {tab === 'export' && (
            <div className="grid-2">
              <Card tight title="Eksport" sub="Prawdziwe klatki PNG wycięte ze zdjęcia">
                <div className="stack" style={{ gap: 8 }}>
                  <button className="btn primary" onClick={() => void exportAll()} disabled={exporting === 'all'}>⤓ 10 klatek + prompty + JSON (ZIP)</button>
                  <button className="btn" onClick={() => void downloadPrompts()}>⧉ Prompty Google Flow (.txt)</button>
                  <button className="btn" onClick={() => void downloadJson()}>⤓ Ustawienia projektu (.json)</button>
                  <button className="btn" onClick={() => void saveSession()}>{saved ? '✓ Zapisano' : '💾 Zapisz 10 ujęć w projekcie'}</button>
                </div>
                <p className="hint" style={{ marginTop: 8 }}>Klatka ma rozmiar wynikający z realnego kadru — małe kadry nie są sztucznie rozdymane do 4K.</p>
              </Card>
              <Card tight title="Zawartość paczki">
                <ul className="hint" style={{ lineHeight: 1.9, paddingLeft: 18 }}>
                  <li><b>cinema-shots/</b> — 10 klatek końcowych + 10 startowych PNG</li>
                  <li><b>cinema-prompts/GOOGLE-FLOW-PROMPTS.txt</b> — 10 promptów wideo i 10 promptów klatek</li>
                  <li><b>metadata/cinema.json</b> — kamery, kadry w pikselach, efekty, czasy</li>
                  <li><b>source/</b> — oryginalne zdjęcie, nietknięte</li>
                </ul>
                <p className="hint">Film nie jest generowany — to materiał do animacji w Google Flow.</p>
              </Card>
            </div>
          )}
        </section>

        <aside className="cinema-col">
          <Card tight title="Ustawienia kamery" sub={activeShotName}>
            <dl className="kv">
              <dt>Kadr</dt><dd>{aspect} · {CINEMA_ASPECTS.find((a) => a.id === aspect)?.label}</dd>
              <dt>Zoom</dt><dd>{(cam.zoom * 100).toFixed(0)} %</dd>
              <dt>Centrum</dt><dd>{(cam.cx * 100).toFixed(0)} / {(cam.cy * 100).toFixed(0)} %</dd>
              <dt>FPS podglądu</dt><dd>{FPS}</dd>
              <dt>Budynek</dt><dd>{(subject.w * 100).toFixed(0)} × {(subject.h * 100).toFixed(0)} % kadru</dd>
              <dt>Ostrość</dt><dd>{(focus.x * 100).toFixed(0)} / {(focus.y * 100).toFixed(0)} %</dd>
            </dl>
            <Field label={`Pozycja X — ${(cam.cx * 100).toFixed(0)} %`}>
              <input type="range" min={0} max={100} value={Math.round(cam.cx * 100)}
                onChange={(e) => setCam({ ...cam, cx: Number(e.target.value) / 100 })} />
            </Field>
            <Field label={`Pozycja Y — ${(cam.cy * 100).toFixed(0)} %`}>
              <input type="range" min={0} max={100} value={Math.round(cam.cy * 100)}
                onChange={(e) => setCam({ ...cam, cy: Number(e.target.value) / 100 })} />
            </Field>
            <button className="btn small" style={{ width: '100%' }}
              onClick={() => setCam({ cx: subject.x + subject.w / 2, cy: subject.y + subject.h / 2, zoom: Math.max(1, 1 / Math.max(subject.w, subject.h) * 0.92) })}>
              ◎ Dopasuj kadr do budynku
            </button>
          </Card>

          <Card tight title="Prompt wybranego ujęcia" sub={editing ? 'Google Flow / image-to-video' : 'wybierz ujęcie'}>
            {editing ? (
              <>
                <PromptBox text={prompts[editing].video} />
                <div className="row" style={{ marginTop: 8 }}>
                  <button className="btn small" onClick={async () => {
                    const ok = await copyText(prompts[editing].video);
                    notify(ok ? 'Prompt skopiowany' : 'Nie udało się skopiować', ok ? 'ok' : 'err');
                  }}>⧉ Kopiuj</button>
                  {editing && <button className="btn small ghost" onClick={() => setModal({ kind: 'flow', shotId: editing })}>▶ Google Flow</button>}
                </div>
              </>
            ) : <p className="hint">Kliknij <b>Edytuj</b> na karcie ujęcia, żeby zobaczyć jego pełny prompt.</p>}
          </Card>

          <Card tight title="Jak to działa">
            <ol className="hint" style={{ lineHeight: 1.8, paddingLeft: 16 }}>
              <li>Zaznacz budynek na zdjęciu.</li>
              <li>Ustaw proporcje i kadr bazowy.</li>
              <li>Odtwórz 10 ruchów kamery.</li>
              <li>Kopiuj prompty do Flow, eksportuj klatki.</li>
            </ol>
          </Card>
        </aside>
      </div>

      <div className="row" style={{ justifyContent: 'space-between' }}>
        <h2>10 ujęć kamery <span className="hint" style={{ fontWeight: 400 }}>— źródło: {source?.fileName}</span></h2>
        {settings.showPrompts ? null : <span className="chip warn">prompty ukryte w widoku</span>}
      </div>

      <div className="shot-grid">
        {SHOTS.map((preset) => (
          <ShotCard
            key={preset.id}
            preset={preset}
            image={image}
            imageW={imageW}
            imageH={imageH}
            context={ctx}
            config={configs[preset.id]}
            framePrompt={prompts[preset.id].frame}
            videoPrompt={prompts[preset.id].video}
            active={editing === preset.id}
            onPreview={() => previewShot(preset.id)}
            onEdit={() => { setEditing(preset.id); setPlaying(null); setTab('starter'); }}
            onFlow={() => setModal({ kind: 'flow', shotId: preset.id })}
            onCopyVideo={async () => {
              const ok = await copyText(prompts[preset.id].video);
              notify(ok ? `${preset.name} — prompt wideo skopiowany` : 'Nie udało się skopiować', ok ? 'ok' : 'err');
            }}
            onCopyFrame={async () => {
              const ok = await copyText(prompts[preset.id].frame);
              notify(ok ? `${preset.name} — prompt klatki skopiowany` : 'Nie udało się skopiować', ok ? 'ok' : 'err');
            }}
          />
        ))}
      </div>

      <p className="hint" style={{ marginTop: 6 }}>
        Sesja dla <b>{source?.fileName}</b>: budynek {(sessionNote.subject.w * 100).toFixed(0)} % szerokości,
        lewa krawędź {(sessionNote.subject.x * 100).toFixed(0)} %, górna {(sessionNote.subject.y * 100).toFixed(0)} %.
        CINEMA_EFFECTS: {CINEMA_EFFECTS.length} w bibliotece.
      </p>

      {modal?.kind === 'flow' && (
        <Modal
          title={`Google Flow — ${SHOTS.find((s) => s.id === modal.shotId)?.name}`}
          sub="Skopiuj prompt, wklej w Flow i dołącz to samo zdjęcie źródłowe"
          onClose={() => setModal(null)}
        >
          <PromptBox text={prompts[modal.shotId].video} />
          <div className="row">
            <button className="btn primary" onClick={async () => {
              const ok = await copyText(prompts[modal.shotId].video);
              notify(ok ? 'Prompt wideo skopiowany' : 'Nie udało się skopiować', ok ? 'ok' : 'err');
            }}>⧉ Kopiuj prompt wideo</button>
            <button className="btn" onClick={async () => {
              const ok = await copyText(prompts[modal.shotId].frame);
              notify(ok ? 'Prompt klatki skopiowany' : 'Nie udało się skopiować', ok ? 'ok' : 'err');
            }}>⧉ Kopiuj prompt klatki</button>
            <button className="btn" onClick={() => void exportOne(modal.shotId)} disabled={exporting === modal.shotId}>
              {exporting === modal.shotId ? 'Render…' : '⤓ Pobierz klatkę PNG'}
            </button>
          </div>
          <div className="flow-steps">
            <b>Jak użyć w Google Flow</b>
            <ol>
              <li>Wybierz tryb „Frames to video”.</li>
              <li>Wgraj zdjęcie źródłowe <code>{source?.fileName}</code>.</li>
              <li>Wklej prompt, ustaw {configs[modal.shotId].duration}s i format {configs[modal.shotId].aspect}.</li>
              <li>Jeśli Flow prosi o klatkę końcową — pobierz ją przyciskiem powyżej i wgraj.</li>
            </ol>
          </div>
        </Modal>
      )}
    </>
  );
}
