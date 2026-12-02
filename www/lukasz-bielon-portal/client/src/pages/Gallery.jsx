import { useMemo, useState } from 'react';
import { useApi } from '../hooks/useApi.js';
import { useSEO } from '../lib/seo.js';
import { PageHero, Breadcrumbs, DemoBadge, Spinner, ErrorState } from '../components/ui/index.jsx';
import { Icon } from '../components/ui/Icons.jsx';

export default function Gallery() {
  useSEO({ title: 'Galeria', description: 'Galeria zdjęć i filmów Łukasza Bielona: backstage, treningi, LIVE, MMA i PRIME.' });
  const [filter, setFilter] = useState('all');
  const { data, loading, error, reload } = useApi(`/gallery${filter === 'all' ? '' : `?type=${filter}`}`);
  const [active, setActive] = useState(null);
  const items = useMemo(() => data || [], [data]);
  return (
    <>
      <PageHero eyebrow="Foto / Wideo" title="<span>Galeria</span>" lead="Zdjęcia i materiały wideo z wydarzeń, treningów i kulis. Wersja demonstracyjna zawiera grafiki oznaczone DEMO." />
      <section className="section"><div className="container">
        <Breadcrumbs items={[{ label: 'Galeria' }]} />
        <div className="toolbar"><div className="chip-row">{[['all', 'Wszystko'], ['image', 'Zdjęcia'], ['video', 'Wideo']].map(([id, label]) => <button key={id} className={`chip ${filter === id ? 'active' : ''}`} onClick={() => setFilter(id)}>{label}</button>)}</div><span className="muted" style={{ fontSize: '.82rem' }}>{items.length} materiałów</span></div>
        {loading ? <Spinner /> : error ? <ErrorState message={error.message} onRetry={reload} /> : items.length === 0 ? <div className="empty-state">Brak materiałów w tej kategorii.</div> : (
          <div className="gallery-grid">
            {items.map((g) => <button key={g.id} className="gallery-item" onClick={() => setActive(g)} aria-label={`Powiększ: ${g.title}`} style={{ padding: 0, textAlign: 'left' }}><img src={g.thumbnail || g.url} alt={g.title} loading="lazy" /><figcaption>{g.title} {g.is_demo ? '• DEMO' : ''} {g.type === 'video' && <Icon name="Play" size={14} />}</figcaption></button>)}
          </div>
        )}
      </div></section>
      {active && <div className="modal-backdrop" role="dialog" aria-modal="true" aria-label={active.title} onClick={() => setActive(null)} onKeyDown={(e) => e.key === 'Escape' && setActive(null)}><button className="icon-btn modal__close" onClick={() => setActive(null)} aria-label="Zamknij" autoFocus><Icon name="X" /></button><div className="lightbox" onClick={(e) => e.stopPropagation()}>{active.type === 'video' ? <video src={active.url} controls autoPlay style={{ width: '100%', maxHeight: '82vh', borderRadius: 12 }} /> : <img src={active.url} alt={active.title} />}<p style={{ color: '#fff', marginTop: 12 }}>{active.title} {active.is_demo ? <DemoBadge /> : null}</p></div></div>}
    </>
  );
}
