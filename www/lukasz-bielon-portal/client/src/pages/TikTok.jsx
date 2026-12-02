import { useState } from 'react';
import { useApi } from '../hooks/useApi.js';
import { useSEO } from '../lib/seo.js';
import { PageHero, Breadcrumbs, VideoCard, Spinner, ErrorState, DemoBadge } from '../components/ui/index.jsx';
import { Icon } from '../components/ui/Icons.jsx';
import { usePortal } from '../context/PortalContext.jsx';

export default function TikTok() {
  const { settings } = usePortal();
  const [filter, setFilter] = useState('latest');
  const { data, loading, error, reload } = useApi(`/tiktok?filter=${filter}`);
  useSEO({ title: 'Strefa TikTok', description: 'Najnowsze, najlepsze i najpopularniejsze materiały TikTok Łukasza Bielona. Linki do filmów i profilu.' });
  const url = settings.social?.tiktok || 'https://www.tiktok.com/';
  return (
    <>
      <PageHero eyebrow="Social video" title="Strefa <span>TikTok</span>" lead="Najnowsze filmy, najlepsze materiały i popularne nagrania. Osadzanie i publikacja linków wyłącznie z legalnych źródeł.">
        <div style={{ marginTop: 24 }} className="chip-row"><a className="btn btn--primary" href={url} target="_blank" rel="noreferrer"><Icon name="Music" size={18} /> Otwórz TikToka</a><a className="btn btn--ghost" href="/narzedzia/shorts"><Icon name="Clapperboard" size={18} /> Stwórz własny short</a></div>
      </PageHero>
      <section className="section"><div className="container">
        <Breadcrumbs items={[{ label: 'TikTok' }]} />
        <div className="card" style={{ padding: 'clamp(20px,4vw,36px)', marginBottom: 32, display: 'flex', gap: 24, alignItems: 'center', flexWrap: 'wrap', background: 'linear-gradient(120deg, color-mix(in srgb, var(--accent) 13%, var(--bg-elevated)), var(--bg-elevated))' }}>
          <div style={{ width: 86, height: 86, borderRadius: '50%', background: 'var(--accent)', display: 'grid', placeItems: 'center', color: 'var(--accent-contrast)', fontFamily: 'var(--font-display)', fontWeight: 900, fontSize: '2rem', fontStyle: 'italic' }}>ŁB</div>
          <div style={{ flex: 1, minWidth: 220 }}><h2 style={{ fontSize: '2rem' }}>@lukaszbielon <DemoBadge /></h2><p className="text-soft" style={{ marginTop: 6 }}>Profil demonstracyjny — podmień adres w panelu administracyjnym (Ustawienia → Social media).</p></div>
          <a href={url} target="_blank" rel="noreferrer" className="btn btn--primary"><Icon name="ArrowUpRight" size={17} /> Profil</a>
        </div>
        <div className="toolbar">
          <div className="chip-row">{[['latest', 'Najnowsze'], ['best', 'Najlepsze'], ['popular', 'Popularne']].map(([id, label]) => <button key={id} className={`chip ${filter === id ? 'active' : ''}`} onClick={() => setFilter(id)}>{label}</button>)}</div>
          <span className="muted" style={{ fontSize: '.8rem' }}>Linki DEMO prowadzą do strony głównej TikToka.</span>
        </div>
        {loading ? <Spinner /> : error ? <ErrorState message={error.message} onRetry={reload} /> : <div className="grid grid--4">{data.map((v, i) => <VideoCard key={v.id} video={v} delay={i * 50} />)}</div>}
      </div></section>
    </>
  );
}
