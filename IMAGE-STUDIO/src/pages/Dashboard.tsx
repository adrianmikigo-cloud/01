import { useMemo } from 'react';
import { useStudio } from '../store/studio';
import { CATEGORIES } from '../data/styles';
import type { RouteId } from '../lib/useHashRoute';
import { Card, Empty, fmtDate } from '../components/ui';
import { VariantThumb } from '../components/Thumb';
import { humanBytes } from '../lib/images';

export function Dashboard({ go }: { go: (r: RouteId) => void }) {
  const { projects, sources, variants, animations, activeProjectId, setActiveProject, settings } = useStudio();

  const stats = useMemo(() => ({
    projects: projects.length,
    sources: sources.length,
    variants: variants.length,
    animations: animations.length,
    bytes: sources.reduce((n, s) => n + s.bytes, 0),
  }), [projects, sources, variants, animations]);

  const recent = variants.slice(0, 8);
  const byCategory = useMemo(() => CATEGORIES.map((c) => ({
    ...c,
    count: variants.filter((v) => v.category === c.id).length,
  })), [variants]);

  return (
    <>
      <div className="row" style={{ justifyContent: 'space-between' }}>
        <div>
          <h1>Dashboard</h1>
          <p className="hint" style={{ marginTop: 4 }}>
            One photograph in, a whole style library out. Prompts, projects and images never leave this browser.
          </p>
        </div>
        <div className="row">
          <button className="btn" onClick={() => go('sources')}>🖼 Upload a photo</button>
          <button className="btn" onClick={() => go('cinema')}>🎬 10 cinematic shots</button>
          <button className="btn primary" onClick={() => go('generator')}>✦ Build a style set</button>
        </div>
      </div>

      <div className="meter">
        <div className="stat"><div className="k">Projects</div><div className="v">{stats.projects}</div><div className="d">each with its own folder structure</div></div>
        <div className="stat"><div className="k">Source photos</div><div className="v">{stats.sources}</div><div className="d">{humanBytes(stats.bytes)} stored locally</div></div>
        <div className="stat"><div className="k">Generated / imported</div><div className="v">{stats.variants}</div><div className="d">styled versions &amp; camera frames</div></div>
        <div className="stat"><div className="k">Animation prompts</div><div className="v">{stats.animations}</div><div className="d">ready for Google Flow</div></div>
      </div>

      <div className="grid-2">
        <Card
          title="Recent generations"
          sub={recent.length ? 'Newest first' : 'Nothing here yet'}
          actions={<button className="btn small" onClick={() => go('gallery')}>Open gallery →</button>}
        >
          {recent.length === 0
            ? <Empty icon="▦" title="No images yet" text="Upload a photo, pick styles and the results will appear here." action={<button className="btn small primary" onClick={() => go('generator')}>Open the generator</button>} />
            : <div className="thumb-grid">{recent.map((v) => <VariantThumb key={v.id} variant={v} onOpen={() => go('gallery')} />)}</div>}
        </Card>

        <div className="stack">
          <Card title="Projects" sub="Click to make a project active" actions={<button className="btn small" onClick={() => go('settings')}>Manage</button>}>
            {projects.length === 0
              ? <Empty icon="◈" title="No projects" text="Create a project to group one photo and all its style variants." />
              : (
                <div className="stack" style={{ gap: 4 }}>
                  {projects.slice(0, 6).map((p) => {
                    const srcCount = sources.filter((s) => s.projectId === p.id).length;
                    const varCount = variants.filter((v) => v.projectId === p.id).length;
                    return (
                      <button
                        key={p.id}
                        className="list-row"
                        style={{ background: p.id === activeProjectId ? 'var(--accent-soft)' : undefined, borderColor: p.id === activeProjectId ? 'rgba(110,168,254,.35)' : undefined, textAlign: 'left', width: '100%', cursor: 'pointer' }}
                        onClick={() => setActiveProject(p.id)}
                      >
                        <span aria-hidden>📁</span>
                        <span>
                          <span className="name">{p.name}</span>
                          <span className="sub" style={{ display: 'block' }}>{srcCount} photo{srcCount === 1 ? '' : 's'} · {varCount} image{varCount === 1 ? '' : 's'} · {fmtDate(p.updatedAt)}</span>
                        </span>
                        <span className="spacer" />
                        <span className="chip mono">projects/{p.slug}</span>
                      </button>
                    );
                  })}
                </div>
              )}
          </Card>

          <Card title="Style library" sub="40 styles across 5 categories">
            <div className="stack" style={{ gap: 6 }}>
              {byCategory.map((c) => (
                <button key={c.id} className="list-row" style={{ width: '100%', cursor: 'pointer', textAlign: 'left' }} onClick={() => go('generator')}>
                  <span aria-hidden>{c.icon}</span>
                  <span><span className="name">{c.label}</span><span className="sub" style={{ display: 'block' }}>{c.blurb}</span></span>
                  <span className="spacer" />
                  <span className="chip">{c.count}</span>
                </button>
              ))}
            </div>
          </Card>

          {settings.showPrompts && (
            <Card title="How it works" sub="Three honest steps">
              <ol className="hint" style={{ paddingLeft: 18, lineHeight: 1.7 }}>
                <li>Add a photo — it is stored in IndexedDB, untouched.</li>
                <li>Pick styles, mode, aspect and variants — the studio writes the exact prompt.</li>
                <li>Copy the prompt to your image model, then import the result back (or connect a model — see Settings).</li>
              </ol>
            </Card>
          )}
        </div>
      </div>
    </>
  );
}
