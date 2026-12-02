import { useApi } from '../hooks/useApi.js';
import { useSEO } from '../lib/seo.js';
import { usePortal } from '../context/PortalContext.jsx';
import { PageHero, Breadcrumbs, DemoBadge, Spinner, ErrorState } from '../components/ui/index.jsx';
import { Icon } from '../components/ui/Icons.jsx';
import { formatDateTime } from '../lib/api.js';

export default function Live() {
  useSEO({ title: 'Transmisje LIVE', description: 'Aktualne transmisje, harmonogram i archiwum LIVE Łukasza Bielona. Legalne osadzenia TikTok LIVE, YouTube i innych platform.' });
  const { data, loading, error, reload } = useApi('/lives');
  const { settings } = usePortal();
  const live = data?.find((l) => l.status === 'live');
  const scheduled = data?.filter((l) => l.status === 'scheduled') || [];
  const archive = data?.filter((l) => l.status === 'offline') || [];
  return (
    <>
      <PageHero eyebrow="Na żywo" title="Centrum <span>LIVE</span>" lead="Sprawdź status, harmonogram i archiwum. Osadzamy tylko transmisje legalnie udostępnione przez twórcę lub platformę.">
        {live && <div style={{ marginTop: 22 }}><span className="live-badge">Teraz na antenie</span></div>}
      </PageHero>
      <section className="section"><div className="container">
        <Breadcrumbs items={[{ label: 'LIVE' }]} />
        {loading ? <Spinner /> : error ? <ErrorState message={error.message} onRetry={reload} /> : (
          <>
            {live ? (
              <div className="card" style={{ marginBottom: 40, overflow: 'hidden' }}>
                {live.embed_url ? <div style={{ aspectRatio: '16/9' }}><iframe src={live.embed_url} title={live.title} allow="autoplay; encrypted-media; picture-in-picture" allowFullScreen style={{ width: '100%', height: '100%', border: 0 }} /></div> : <img src={live.thumbnail} alt="" style={{ width: '100%', aspectRatio: '16/7', objectFit: 'cover' }} />}
                <div style={{ padding: 24, display: 'flex', justifyContent: 'space-between', gap: 18, alignItems: 'center', flexWrap: 'wrap' }}><div><span className="live-badge">LIVE</span><h2 style={{ fontSize: '2rem', marginTop: 10 }}>{live.title}</h2><p className="muted">{live.platform}</p></div><a className="btn btn--primary" href={live.url || settings.social?.tiktok} target="_blank" rel="noreferrer"><Icon name="Radio" size={17} /> Oglądaj na {live.platform}</a></div>
              </div>
            ) : <div className="empty-state" style={{ marginBottom: 40 }}><h3>Teraz jesteśmy offline</h3><p>Sprawdź harmonogram poniżej albo wróć podczas najbliższej transmisji.</p></div>}
            <h2 className="section-title" style={{ fontSize: '2.3rem', marginBottom: 20 }}>Harmonogram</h2>
            <div className="grid" style={{ gap: 14, marginBottom: 48 }}>
              {scheduled.map((l) => <div className="live-card" key={l.id}><img src={l.thumbnail || '/media/live-1.svg'} alt="" /><div><span className="live-badge live-badge--scheduled">Zaplanowane</span><h3 style={{ marginTop: 10 }}>{l.title}</h3><div className="live-card__meta"><span>{l.platform}</span><span><Icon name="Clock" size={13} /> {formatDateTime(l.starts_at)}</span>{l.is_demo ? <DemoBadge /> : null}</div></div><a className="btn btn--ghost btn--sm" href={l.url} target="_blank" rel="noreferrer">Przypomnij mi <Icon name="ArrowUpRight" size={15} /></a></div>)}
              {scheduled.length === 0 && <div className="empty-state">Brak zaplanowanych transmisji.</div>}
            </div>
            <h2 className="section-title" style={{ fontSize: '2.3rem', marginBottom: 20 }}>Archiwum <em>LIVE</em></h2>
            <div className="grid grid--3">{archive.map((l) => <a key={l.id} href={l.url} target="_blank" rel="noreferrer" className="video-card"><div className="video-card__thumb" style={{ aspectRatio: '16/10' }}><img src={l.thumbnail || '/media/live-1.svg'} alt="" loading="lazy" /><div className="video-card__play"><span><Icon name="Play" size={22} /></span></div><div className="video-card__info"><h3>{l.title}</h3><div className="video-card__stats"><span>{l.platform}</span><span>{formatDateTime(l.starts_at)}</span></div></div></div></a>)}</div>
          </>
        )}
      </div></section>
    </>
  );
}
