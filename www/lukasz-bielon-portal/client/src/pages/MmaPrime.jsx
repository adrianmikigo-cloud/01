import { Link } from 'react-router-dom';
import { useApi } from '../hooks/useApi.js';
import { useSEO } from '../lib/seo.js';
import { PageHero, Breadcrumbs, DemoBadge, Spinner, ErrorState } from '../components/ui/index.jsx';
import { Icon } from '../components/ui/Icons.jsx';
import { formatDate } from '../lib/api.js';

export default function MmaPrime() {
  useSEO({ title: 'MMA / PRIME', description: 'Wydarzenia PRIME i MMA: karty walk, zawodnicy, zapowiedzi, wyniki i archiwum. Dane demonstracyjne oznaczone DEMO.' });
  const events = useApi('/events');
  const fighters = useApi('/fighters');
  return (
    <>
      <PageHero eyebrow="Fight center" title="MMA <span>/ PRIME</span>" lead="Centrum wydarzeń, kart walk i zawodników. Nie publikujemy niepotwierdzonych informacji jako faktów — każdy wynik DEMO jest fikcyjny." />
      <section className="section"><div className="container">
        <Breadcrumbs items={[{ label: 'MMA / PRIME' }]} />
        <div className="card reveal" style={{ padding: 20, marginBottom: 34, borderColor: 'color-mix(in srgb, var(--warning) 45%, var(--border))', display: 'flex', gap: 14, alignItems: 'flex-start' }}>
          <Icon name="Shield" size={24} style={{ color: 'var(--warning)', flexShrink: 0 }} />
          <div><strong style={{ fontFamily: 'var(--font-display)', textTransform: 'uppercase', letterSpacing: '.05em' }}>Zasada fact-checkingu</strong><p className="text-soft" style={{ fontSize: '.9rem', marginTop: 5 }}>Karta walk i wyniki w tej wersji są demonstracyjne. Przed publikacją prawdziwych danych redakcja musi zweryfikować oficjalne komunikaty organizacji i zawodników.</p></div>
        </div>
        <h2 className="section-title" style={{ fontSize: '2.4rem', marginBottom: 22 }}>Wydarzenia i <em>archiwum</em></h2>
        {events.loading ? <Spinner /> : events.error ? <ErrorState message={events.error.message} onRetry={events.reload} /> : (
          <div className="grid grid--4">
            {events.data.map((e, i) => (
              <Link to={`/mma-prime/${e.slug}`} key={e.id} className="card reveal" style={{ '--delay': `${i * 60}ms` }}>
                <div className="card__media" style={{ aspectRatio: '4/5' }}><img src={e.poster} alt="" loading="lazy" />{e.is_demo ? <DemoBadge /> : null}</div>
                <div className="card__body"><div className="card__meta"><span>{e.organization}</span><span className={`status status--${e.status === 'finished' ? 'offline' : e.status === 'live' ? 'live' : 'scheduled'}`}>{e.status === 'finished' ? 'Archiwum' : e.status === 'live' ? 'LIVE' : 'Zapowiedź'}</span></div><h3 className="card__title">{e.name}</h3><p className="card__excerpt"><Icon name="Calendar" size={13} /> {formatDate(e.date)}<br /><Icon name="MapPin" size={13} /> {e.location}</p></div>
              </Link>
            ))}
          </div>
        )}
        <h2 className="section-title" style={{ fontSize: '2.4rem', margin: '56px 0 22px' }}>Karty <em>zawodników</em> <DemoBadge /></h2>
        {fighters.loading ? <Spinner /> : (
          <div className="grid grid--3">
            {fighters.data?.map((f, i) => (
              <article className="card reveal" key={f.id} style={{ '--delay': `${i * 50}ms`, display: 'grid', gridTemplateColumns: '120px 1fr' }}>
                <img src={f.photo} alt="" loading="lazy" style={{ width: 120, height: '100%', minHeight: 170, objectFit: 'cover' }} />
                <div className="card__body"><div className="card__meta">{f.weight_class}<DemoBadge /></div><h3 className="card__title">{f.name}</h3><p style={{ fontFamily: 'var(--font-display)', fontSize: '1.5rem', color: 'var(--accent)', marginTop: 8 }}>{f.record}</p><p className="card__excerpt">{f.bio}</p></div>
              </article>
            ))}
          </div>
        )}
      </div></section>
    </>
  );
}
