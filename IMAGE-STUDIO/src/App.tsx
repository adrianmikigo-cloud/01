import { useEffect, useMemo, useState } from 'react';
import { useHashRoute, type RouteId } from './lib/useHashRoute';
import { useStudio } from './store/studio';
import { Dashboard } from './pages/Dashboard';
import { Sources } from './pages/Sources';
import { Generator } from './pages/Generator';
import { Gallery } from './pages/Gallery';
import { Animation } from './pages/Animation';
import { Cinema } from './pages/Cinema';
import { Compare } from './pages/Compare';
import { SettingsPage } from './pages/Settings';
import { ProjectPicker } from './components/ProjectPicker';

const NAV: Array<{ id: RouteId; label: string; icon: string }> = [
  { id: 'dashboard', label: 'Dashboard', icon: '◎' },
  { id: 'sources', label: 'Source images', icon: '🖼' },
  { id: 'generator', label: 'Style generator', icon: '✦' },
  { id: 'gallery', label: 'Gallery', icon: '▦' },
  { id: 'compare', label: 'Compare', icon: '⇄' },
  { id: 'animation', label: 'Animation', icon: '🎞' },
  { id: 'cinema', label: 'Cinema studio', icon: '🎬' },
  { id: 'settings', label: 'Settings', icon: '⚙' },
];

export function App() {
  const [route, go] = useHashRoute();
  const studio = useStudio();
  const [bootError, setBootError] = useState<string | null>(null);

  useEffect(() => {
    // surface storage problems (private mode, quota) instead of failing silently
    (async () => {
      try {
        const dbs = await indexedDB.databases?.();
        if (dbs && !dbs.some((d) => d.name === 'image-studio')) return;
      } catch { /* databases() not supported everywhere */ }
    })().catch((e) => setBootError(String(e)));
  }, []);

  const counts = useMemo(() => ({
    dashboard: null as number | null,
    sources: studio.sources.length,
    generator: null,
    gallery: studio.variants.length,
    compare: null,
    animation: studio.animations.length,
    cinema: null,
    settings: null,
  }), [studio.sources.length, studio.variants.length, studio.animations.length]);

  const page = (() => {
    switch (route) {
      case 'sources': return <Sources />;
      case 'generator': return <Generator onDone={() => go('gallery')} />;
      case 'gallery': return <Gallery onCompare={() => go('compare')} />;
      case 'animation': return <Animation />;
      case 'cinema': return <Cinema />;
      case 'compare': return <Compare />;
      case 'settings': return <SettingsPage />;
      default: return <Dashboard go={go} />;
    }
  })();

  return (
    <div className="shell">
      <aside className="sidebar">
        <div className="brand">
          <span className="brand-mark" aria-hidden>◈</span>
          <div className="brand-txt">
            <b>IMAGE STUDIO</b>
            <span>one photo → many styles</span>
          </div>
        </div>
        <nav className="nav" aria-label="Main">
          {NAV.map((n) => (
            <button
              key={n.id}
              className={`nav-item ${route === n.id ? 'active' : ''}`}
              onClick={() => go(n.id)}
              aria-current={route === n.id ? 'page' : undefined}
            >
              <span className="ico" aria-hidden>{n.icon}</span>
              <span>{n.label}</span>
              {counts[n.id] != null && counts[n.id]! > 0 && <span className="count">{counts[n.id]}</span>}
            </button>
          ))}
        </nav>
        <div className="side-foot">
          <div className="side-card">
            <b>Local-first</b><br />
            Photos, prompts and metadata stay in this browser (IndexedDB). Nothing is uploaded anywhere.
          </div>
        </div>
      </aside>

      <main className="main">
        <header className="topbar">
          <ProjectPicker />
          <div className="spacer" />
          <button className="btn small ghost" onClick={() => go('generator')}>✦ New style set</button>
        </header>
        {bootError && <div className="page"><div className="empty">Storage unavailable: {bootError}</div></div>}
        {!studio.ready
          ? <div className="page"><div className="empty"><span className="big">◈</span>Opening your studio…</div></div>
          : <div className="page">{page}</div>}
      </main>

      <div className="toasts" role="status" aria-live="polite">
        {studio.toasts.map((t) => (
          <div key={t.id} className={`toast ${t.kind}`} onClick={() => studio.dismiss(t.id)}>{t.text}</div>
        ))}
      </div>
    </div>
  );
}
