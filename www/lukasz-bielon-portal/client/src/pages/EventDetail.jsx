import { Link, useParams } from 'react-router-dom';
import { useApi } from '../hooks/useApi.js';
import { useSEO } from '../lib/seo.js';
import { Breadcrumbs, DemoBadge, ShareRow, Spinner, ErrorState } from '../components/ui/index.jsx';
import { Icon } from '../components/ui/Icons.jsx';
import { formatDate } from '../lib/api.js';

export default function EventDetail() {
  const { slug } = useParams();
  const { data, loading, error, reload } = useApi(`/events/${slug}`);
  useSEO({ title: data?.event?.name, description: data?.event?.description, image: data?.event?.poster });
  if (loading) return <section className="section"><div className="container"><Spinner /></div></section>;
  if (error) return <section className="section"><div className="container"><ErrorState message={error.message} onRetry={reload} /></div></section>;
  const { event, fights, gallery } = data;
  return (
    <article className="section"><div className="container">
      <Breadcrumbs items={[{ label: 'MMA / PRIME', to: '/mma-prime' }, { label: event.name }]} />
      <div className="grid grid--2" style={{ alignItems: 'start', marginBottom: 40 }}>
        <img src={event.poster} alt="" style={{ width: '100%', borderRadius: 'var(--radius-lg)', border: '1px solid var(--border)', aspectRatio: '4/4.6', objectFit: 'cover' }} />
        <div>
          <div className="card__meta">{event.is_demo ? <DemoBadge /> : null}<span>{event.organization}</span><span className={`status status--${event.status === 'finished' ? 'offline' : 'scheduled'}`}>{event.status === 'finished' ? 'Zakończone' : event.status === 'live' ? 'LIVE' : 'Nadchodzące'}</span></div>
          <h1 style={{ fontSize: 'clamp(2.8rem, 6vw, 5rem)', marginTop: 14 }}>{event.name}</h1>
          <p className="section-lead">{event.description}</p>
          <div className="grid" style={{ gap: 10, marginTop: 24 }}>
            <span><Icon name="Calendar" size={17} /> {formatDate(event.date)}</span>
            <span><Icon name="MapPin" size={17} /> {event.location}</span>
          </div>
          <div style={{ marginTop: 26 }}><ShareRow title={event.name} /></div>
          {event.archive_url && <a href={event.archive_url} target="_blank" rel="noreferrer" className="btn btn--primary" style={{ marginTop: 20 }}><Icon name="Play" size={17} /> Legalne archiwum wideo</a>}
        </div>
      </div>
      <h2 className="section-title" style={{ fontSize: '2.4rem', marginBottom: 20 }}>Karta <em>walk</em></h2>
      {fights.length === 0 ? <div className="empty-state">Karta walk nie została jeszcze opublikowana.</div> : <div className="grid" style={{ gap: 12 }}>
        {fights.map((f, i) => (
          <div key={f.id} className="card reveal" style={{ '--delay': `${i * 60}ms`, padding: '20px 24px', display: 'grid', gridTemplateColumns: '1fr auto 1fr', gap: 16, alignItems: 'center', textAlign: 'center' }}>
            <strong style={{ fontFamily: 'var(--font-display)', fontSize: '1.4rem', textTransform: 'uppercase' }}>{f.fighter_a}</strong>
            <div><span className="chip" style={{ minHeight: 30, fontSize: '.66rem' }}>{f.weight_class}</span><div style={{ fontFamily: 'var(--font-display)', fontWeight: 900, color: 'var(--accent)', fontSize: '1.4rem', fontStyle: 'italic' }}>VS</div></div>
            <strong style={{ fontFamily: 'var(--font-display)', fontSize: '1.4rem', textTransform: 'uppercase' }}>{f.fighter_b}</strong>
            {(f.result || f.winner) && <div style={{ gridColumn: '1 / -1', borderTop: '1px solid var(--border)', paddingTop: 12, fontSize: '.82rem', color: 'var(--muted)' }}>{f.is_demo ? <DemoBadge /> : null} {f.winner && <>Zwycięzca: <strong style={{ color: 'var(--text)' }}>{f.winner}</strong> • </>}{f.result} {f.round && `• ${f.round}`}</div>}
          </div>
        ))}
      </div>}
      {gallery.length > 0 && <><h2 className="section-title" style={{ fontSize: '2.2rem', margin: '48px 0 20px' }}>Galeria <em>DEMO</em></h2><div className="grid grid--4">{gallery.map((g) => <img key={g.id} src={g.url} alt={g.title} loading="lazy" style={{ borderRadius: 12, aspectRatio: '1', objectFit: 'cover', border: '1px solid var(--border)' }} />)}</div></>}
      <div style={{ marginTop: 36 }}><Link to="/mma-prime" className="btn btn--ghost"><Icon name="ChevronLeft" size={17} /> Wszystkie wydarzenia</Link></div>
    </div></article>
  );
}
