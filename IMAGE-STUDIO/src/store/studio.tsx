import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { clearStore, del, delBlob, forgetBlobUrl, getAll, get, put, putBlob, saveSettings, loadSettings, uid, type StoreName } from '../lib/db';
import { decodeImage, ACCEPTED, MAX_BYTES } from '../lib/images';
import { seedSampleProject } from '../lib/seed';
import { DEFAULT_SETTINGS, type AnimationPrompt, type CinemaSession, type Project, type Settings, type SourceImage, type Variant } from '../lib/types';

export interface Toast { id: string; text: string; kind: 'ok' | 'warn' | 'err' }

interface StudioState {
  ready: boolean;
  projects: Project[];
  sources: SourceImage[];
  variants: Variant[];
  animations: AnimationPrompt[];
  cinemas: CinemaSession[];
  settings: Settings;
  activeProjectId: string | null;
  toasts: Toast[];
}

interface StudioApi extends StudioState {
  notify: (text: string, kind?: Toast['kind']) => void;
  dismiss: (id: string) => void;
  setSettings: (patch: Partial<Settings>) => void;
  setActiveProject: (id: string | null) => void;
  createProject: (name: string) => Promise<Project>;
  renameProject: (id: string, name: string) => Promise<void>;
  deleteProject: (id: string) => Promise<void>;
  addSources: (projectId: string, files: File[]) => Promise<SourceImage[]>;
  addVariant: (v: Omit<Variant, 'id' | 'createdAt' | 'blobId'>, file: Blob) => Promise<Variant>;
  addAnimation: (a: Omit<AnimationPrompt, 'id' | 'createdAt'>) => Promise<AnimationPrompt>;
  saveCinema: (c: Omit<CinemaSession, 'id' | 'createdAt' | 'updatedAt'> & { id?: string }) => Promise<CinemaSession>;
  deleteCinema: (id: string) => Promise<void>;
  deleteVariant: (id: string) => Promise<void>;
  deleteSource: (id: string) => Promise<void>;
  deleteAnimation: (id: string) => Promise<void>;
  resetAll: () => Promise<void>;
  exportBundle: () => Promise<Blob>;
}

const Ctx = createContext<StudioApi | null>(null);

const slugify = (s: string): string =>
  s.toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 60) || 'project';

const sortNewest = <T extends { createdAt: number }>(rows: T[]): T[] => [...rows].sort((a, b) => b.createdAt - a.createdAt);

export function StudioProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<StudioState>({
    ready: false, projects: [], sources: [], variants: [], animations: [], cinemas: [],
    settings: loadSettings(DEFAULT_SETTINGS), activeProjectId: null, toasts: [],
  });
  const booted = useRef(false);

  const notify = useCallback((text: string, kind: Toast['kind'] = 'ok') => {
    const id = uid('toast');
    setState((s) => ({ ...s, toasts: [...s.toasts, { id, text, kind }] }));
    window.setTimeout(() => setState((s) => ({ ...s, toasts: s.toasts.filter((t) => t.id !== id) })), 4200);
  }, []);

  const reload = useCallback(async () => {
    const [projects, sources, variants, animations, cinemas] = await Promise.all([
      getAll<Project>('projects'), getAll<SourceImage>('sources'),
      getAll<Variant>('variants'), getAll<AnimationPrompt>('animations'),
      getAll<CinemaSession>('cinema'),
    ]);
    setState((s) => ({
      ...s,
      projects: sortNewest(projects),
      sources: sortNewest(sources),
      variants: sortNewest(variants),
      animations: sortNewest(animations),
      cinemas: sortNewest(cinemas),
      activeProjectId: s.activeProjectId && projects.some((p) => p.id === s.activeProjectId)
        ? s.activeProjectId
        : sortNewest(projects)[0]?.id ?? null,
    }));
  }, []);

  useEffect(() => {
    if (booted.current) return;
    booted.current = true;
    (async () => {
      try { await seedSampleProject(); } catch { /* first run without the shipped files */ }
      await reload();
      setState((s) => ({ ...s, ready: true }));
    })().catch((err) => {
      console.error('[studio] boot failed', err);
      setState((s) => ({ ...s, ready: true }));
    });
  }, [reload]);

  useEffect(() => {
    if (state.ready) saveSettings(state.settings);
    document.documentElement.dataset.theme = state.settings.theme;
    document.documentElement.dataset.grid = state.settings.gridSize;
  }, [state.settings, state.ready]);

  const api = useMemo<StudioApi>(() => {
    const createProject = async (name: string): Promise<Project> => {
      const now = Date.now();
      const project: Project = { id: uid('prj'), name: name.trim() || 'Untitled project', slug: slugify(name), createdAt: now, updatedAt: now };
      await put('projects', project);
      setState((s) => ({ ...s, projects: [project, ...s.projects], activeProjectId: project.id }));
      return project;
    };

    const renameProject = async (id: string, name: string) => {
      const p = await get<Project>('projects', id);
      if (!p) return;
      const next: Project = { ...p, name: name.trim() || p.name, slug: slugify(name || p.name), updatedAt: Date.now() };
      await put('projects', next);
      setState((s) => ({ ...s, projects: s.projects.map((x) => (x.id === id ? next : x)) }));
    };

    const deleteProject = async (id: string) => {
      const sources = (await getAll<SourceImage>('sources')).filter((s) => s.projectId === id);
      const variants = (await getAll<Variant>('variants')).filter((v) => v.projectId === id);
      const anims = (await getAll<AnimationPrompt>('animations')).filter((a) => a.projectId === id);
      const cinemas = (await getAll<CinemaSession>('cinema')).filter((c) => c.projectId === id);
      for (const s of sources) { await delBlob(s.blobId); forgetBlobUrl(s.blobId); await del('sources', s.id); }
      for (const v of variants) { await delBlob(v.blobId); forgetBlobUrl(v.blobId); await del('variants', v.id); }
      for (const a of anims) await del('animations', a.id);
      for (const c of cinemas) await del('cinema', c.id);
      await del('projects', id);
      await reload();
      notify('Project deleted');
    };

    const addSources = async (projectId: string, files: File[]): Promise<SourceImage[]> => {
      const accepted = files.filter((f) => ACCEPTED.includes(f.type) && f.size <= MAX_BYTES);
      const rejected = files.length - accepted.length;
      const created: SourceImage[] = [];
      for (const file of accepted) {
        try {
          const decoded = await decodeImage(file);
          const id = uid('src');
          const blobId = uid('blob');
          await putBlob(blobId, file);
          const source: SourceImage = {
            id, projectId, fileName: file.name, blobId,
            width: decoded.width, height: decoded.height,
            mime: file.type, bytes: file.size, createdAt: Date.now(), thumb: decoded.thumb,
          };
          await put('sources', source);
          created.push(source);
        } catch {
          notify(`Could not read ${file.name}`, 'err');
        }
      }
      if (created.length) {
        setState((s) => ({ ...s, sources: [...created, ...s.sources] }));
        notify(`${created.length} photo${created.length > 1 ? 's' : ''} added`);
      }
      if (rejected) notify(`${rejected} file(s) skipped — use JPG, PNG or WEBP under 40 MB`, 'warn');
      return created;
    };

    const addVariant = async (v: Omit<Variant, 'id' | 'createdAt' | 'blobId'>, file: Blob): Promise<Variant> => {
      const id = uid('var');
      const blobId = uid('blob');
      await putBlob(blobId, file);
      const thumb = await decodeImage(file).then((d) => d.thumb).catch(() => undefined);
      const variant: Variant = { ...v, id, blobId, createdAt: Date.now() };
      if (thumb) variant.thumb = thumb;
      await put('variants', variant);
      setState((s) => ({ ...s, variants: [variant, ...s.variants] }));
      return variant;
    };

    const addAnimation = async (a: Omit<AnimationPrompt, 'id' | 'createdAt'>): Promise<AnimationPrompt> => {
      const anim: AnimationPrompt = { ...a, id: uid('anim'), createdAt: Date.now() };
      await put('animations', anim);
      setState((s) => ({ ...s, animations: [anim, ...s.animations] }));
      return anim;
    };

    const saveCinema = async (c: Omit<CinemaSession, 'id' | 'createdAt' | 'updatedAt'> & { id?: string }): Promise<CinemaSession> => {
      const existing = c.id ? await get<CinemaSession>('cinema', c.id) : undefined;
      const now = Date.now();
      const session: CinemaSession = {
        ...c,
        id: existing?.id ?? uid('cinema'),
        createdAt: existing?.createdAt ?? now,
        updatedAt: now,
      };
      await put('cinema', session);
      setState((st) => ({
        ...st,
        cinemas: [session, ...st.cinemas.filter((x) => x.id !== session.id)],
      }));
      return session;
    };

    const deleteCinema = async (id: string) => {
      await del('cinema', id);
      setState((st) => ({ ...st, cinemas: st.cinemas.filter((x) => x.id !== id) }));
    };

    const deleteVariant = async (id: string) => {
      const v = await get<Variant>('variants', id);
      if (v) { await delBlob(v.blobId); forgetBlobUrl(v.blobId); }
      await del('variants', id);
      setState((s) => ({ ...s, variants: s.variants.filter((x) => x.id !== id) }));
    };

    const deleteSource = async (id: string) => {
      const src = await get<SourceImage>('sources', id);
      if (src) { await delBlob(src.blobId); forgetBlobUrl(src.blobId); }
      await del('sources', id);
      setState((s) => ({ ...s, sources: s.sources.filter((x) => x.id !== id) }));
    };

    const deleteAnimation = async (id: string) => {
      await del('animations', id);
      setState((s) => ({ ...s, animations: s.animations.filter((x) => x.id !== id) }));
    };

    const resetAll = async () => {
      const stores: StoreName[] = ['projects', 'sources', 'variants', 'animations', 'cinema', 'blobs', 'meta'];
      await Promise.all(stores.map((st) => clearStore(st)));
      setState((s) => ({ ...s, projects: [], sources: [], variants: [], animations: [], cinemas: [], activeProjectId: null }));
      notify('All local data cleared');
    };

    const exportBundle = async (): Promise<Blob> => {
      const payload = {
        exportedAt: new Date().toISOString(),
        app: 'IMAGE-STUDIO',
        version: 1,
        projects: state.projects,
        sources: state.sources.map((s) => ({ ...s, thumb: undefined })),
        variants: state.variants.map((v) => ({ ...v, thumb: undefined })),
        animations: state.animations,
        cinemaSessions: state.cinemas,
        settings: state.settings,
      };
      return new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    };

    return {
      ...state, notify,
      dismiss: (id: string) => setState((s) => ({ ...s, toasts: s.toasts.filter((t) => t.id !== id) })),
      setSettings: (patch: Partial<Settings>) => setState((s) => ({ ...s, settings: { ...s.settings, ...patch } })),
      setActiveProject: (id: string | null) => setState((s) => ({ ...s, activeProjectId: id })),
      createProject, renameProject, deleteProject, addSources, addVariant, addAnimation,
      saveCinema, deleteCinema,
      deleteVariant, deleteSource, deleteAnimation, resetAll, exportBundle,
    };
  }, [state, notify, reload]);

  return <Ctx.Provider value={api}>{children}</Ctx.Provider>;
}

export function useStudio(): StudioApi {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error('useStudio must be used inside <StudioProvider>');
  return ctx;
}

export const projectById = (projects: Project[], id: string | null): Project | undefined => projects.find((p) => p.id === id);
