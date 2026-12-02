import { Link } from 'react-router-dom';
import { Icon } from '../ui/Icons.jsx';
import { SectionHead, ArticleCard, VideoCard, DemoBadge } from '../ui/index.jsx';
import PollWidget from '../community/PollWidget.jsx';
import { formatDate, formatDateTime } from '../../lib/api.js';

export function LatestNews({ articles }) {
  return (
    <section className="section">
      <div className="container">
        <SectionHead eyebrow="Na czasie" title="Najnowsze <em>newsy</em>" lead="Sprawdzone informacje, zapowiedzi i materiały z życia twórcy. Każdy wpis DEMO jest wyraźnie oznaczony." action={<Link to="/aktualnosci" className="btn btn--ghost btn--sm">Wszystkie <Icon name="ArrowRight" size={16} /></Link>} />
        <div className="grid grid--3">{articles.slice(0, 6).map((a, i) => <ArticleCard key={a.id} article={a} delay={i * 70} />)}</div>
      </div>
    </section>
  );
}
export function TikTokSection({ videos }) {
  return (
    <section className="section section--soft">
      <div className="container">
        <SectionHead eyebrow="Strefa TikToka" title="Świeże <em>materiały</em>" lead="Pionowe formaty, kulisy i najlepsze momenty. Kliknięcie otwiera legalny link do platformy." action={<Link to="/tiktok" className="btn btn--ghost btn--sm">Strefa TikTok <Icon name="ArrowRight" size={16} /></Link>} />
        <div className="grid grid--4">{videos.slice(0, 4).map((v, i) => <VideoCard key={v.id} video={v} delay={i * 70} />)}</div>
      </div>
    </section>
  );
}
export function MmaPrimeSection({ events, archive }) {
  return (
    <section className="section">
      <div className="container">
        <SectionHead eyebrow="MMA / PRIME" title="Karty walk i <em>wydarzenia</em>" lead="Zapowiedzi, zawodnicy, wyniki i archiwum. Fikcyjne dane DEMO nigdy nie są przedstawiane jako prawdziwe fakty." action={<Link to="/mma-prime" className="btn btn--ghost btn--sm">Centrum MMA <Icon name="ArrowRight" size={16} /></Link>} />
        <div className="grid grid--2">
          {events.slice(0, 2).map((e, i) => (
            <Link to={`/mma-prime/${e.slug}`} key={e.id} className="card reveal" style={{ '--delay': `${i * 80}ms`, display: 'grid', gridTemplateColumns: '160px 1fr' }}>
              <img src={e.poster} alt="" loading="lazy" style={{ width: 160, height: '100%', objectFit: 'cover', minHeight: 210 }} />
              <div className="card__body"><div className="card__meta">{e.is_demo ? <DemoBadge /> : null}<span>{e.organization}</span></div><h3 className="card__title">{e.name}</h3><p className="card__excerpt"><Icon name="Calendar" size={14} /> {formatDate(e.date)}<br /><Icon name="MapPin" size={14} /> {e.location}</p><span className="card__link">Zobacz kartę <Icon name="ArrowRight" size={15} /></span></div>
            </Link>
          ))}
        </div>
        {archive?.length > 0 && <div style={{ marginTop: 24 }} className="chip-row">{archive.map((e) => <Link key={e.id} className="chip" to={`/mma-prime/${e.slug}`}>Archiwum: {e.name}</Link>)}</div>}
      </div>
    </section>
  );
}
export function LiveSection({ lives }) {
  return (
    <section className="section section--soft">
      <div className="container">
        <SectionHead eyebrow="Na żywo" title="Transmisje <em>LIVE</em>" lead="Status, harmonogram i legalne osadzenia. Bez restreamingu treści, do których nie ma praw." action={<Link to="/live" className="btn btn--primary btn--sm"><Icon name="Radio" size={16} /> Centrum LIVE</Link>} />
        <div className="grid" style={{ gap: 14 }}>
          {lives.slice(0, 3).map((l, i) => (
            <div className="live-card reveal" key={l.id} style={{ '--delay': `${i * 70}ms` }}>
              <img src={l.thumbnail || '/media/live-1.svg'} alt="" loading="lazy" />
              <div><span className={`live-badge ${l.status !== 'live' ? 'live-badge--scheduled' : ''}`}>{l.status === 'live' ? 'Na antenie' : l.status === 'scheduled' ? 'Zaplanowane' : 'Offline'}</span><h3 style={{ marginTop: 10 }}>{l.title}</h3><div className="live-card__meta"><span>{l.platform}</span><span><Icon name="Clock" size={13} /> {formatDateTime(l.starts_at)}</span>{l.is_demo ? <DemoBadge /> : null}</div></div>
              <a href={l.url} target="_blank" rel="noreferrer" className="btn btn--ghost btn--sm">Przejdź <Icon name="ArrowUpRight" size={15} /></a>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
export function MemesSection({ polls }) {
  return (
    <section className="section">
      <div className="container">
        <div className="split-feature">
          <div>
            <SectionHead eyebrow="Społeczność" title="Memy i <em>ankiety</em>" lead="Głosuj, twórz i udostępniaj. Wyniki ankiet zapisują się w bazie portalu." />
            <div className="grid" style={{ gap: 14 }}>
              {polls.slice(0, 2).map((p) => <PollWidget key={p.id} poll={p} />)}
            </div>
          </div>
          <div className="card reveal" style={{ padding: 28, background: 'linear-gradient(145deg, color-mix(in srgb, var(--accent) 15%, var(--bg-elevated)), var(--bg-elevated))' }}>
            <span className="eyebrow">Generator memów</span>
            <h3 style={{ fontSize: '2.4rem' }}>Twój pomysł.<br /><em>Twój mem.</em></h3>
            <p className="text-soft" style={{ margin: '14px 0 22px' }}>Wgraj zdjęcie albo wybierz szablon MMA, PRIME lub LIVE. Dodaj napisy, logo i naklejki. Eksport PNG/JPG działa lokalnie.</p>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginBottom: 22 }}>
              {['meme-mma.svg', 'meme-prime.svg', 'meme-live.svg', 'meme-tiktok.svg'].map((f) => <img key={f} src={`/media/${f}`} alt="" loading="lazy" style={{ borderRadius: 10, aspectRatio: '1', objectFit: 'cover', border: '1px solid var(--border)' }} />)}
            </div>
            <Link to="/narzedzia/memy" className="btn btn--primary btn--block"><Icon name="Image" size={18} /> Otwórz generator</Link>
          </div>
        </div>
      </div>
    </section>
  );
}
export function GallerySection({ items }) {
  return (
    <section className="section section--soft">
      <div className="container">
        <SectionHead eyebrow="Kadr" title="Galeria <em>zdjęć i wideo</em>" lead="Backstage, treningi, LIVE i wydarzenia. Wszystkie grafiki w tej wersji są oznaczone jako DEMO." action={<Link to="/galeria" className="btn btn--ghost btn--sm">Pełna galeria <Icon name="ArrowRight" size={16} /></Link>} />
        <div className="gallery-grid">
          {items.slice(0, 8).map((g) => (
            <Link to="/galeria" key={g.id} className="gallery-item reveal"><img src={g.thumbnail || g.url} alt={g.title} loading="lazy" /><figcaption>{g.title} {g.is_demo ? '• DEMO' : ''}</figcaption></Link>
          ))}
        </div>
      </div>
    </section>
  );
}
export function ToolsCta() {
  return (
    <section className="section">
      <div className="container">
        <div className="card reveal cta-split" style={{ padding: 'clamp(28px, 5vw, 60px)', background: 'linear-gradient(120deg, color-mix(in srgb, var(--accent) 20%, var(--bg-elevated)), var(--bg-elevated) 65%)' }}>
          <div><span className="eyebrow">12 narzędzi kreatywnych</span><h2 className="section-title">Mniej klikania.<br /><em>Więcej tworzenia.</em></h2><p className="section-lead">Tytuły, opisy, hashtagi, posty, cytaty, ankiety, quizy, newsy, scenariusze i pomysły na LIVE. Zapisz wynik w bibliotece.</p></div>
          <div className="grid" style={{ gap: 10 }}><Link to="/narzedzia/memy" className="btn btn--primary btn--lg"><Icon name="Image" size={19} /> Generator memów</Link><Link to="/narzedzia/shorts" className="btn btn--ghost btn--lg"><Icon name="Clapperboard" size={19} /> Generator Shorts</Link><Link to="/narzedzia/generatory" className="btn btn--ghost btn--lg"><Icon name="Sparkles" size={19} /> Wszystkie generatory</Link></div>
        </div>
      </div>
    </section>
  );
}
export function SocialStrip() {
  const social = [
    ['TikTok', 'Music', 'https://www.tiktok.com/'], ['Instagram', 'Image', 'https://www.instagram.com/'],
    ['YouTube', 'Play', 'https://www.youtube.com/'], ['Facebook', 'ThumbsUp', 'https://www.facebook.com/']
  ];
  return <section className="section--tight" aria-label="Social media"><div className="container chip-row" style={{ justifyContent: 'center' }}>{social.map(([name, icon, url]) => <a key={name} href={url} target="_blank" rel="noreferrer" className="btn btn--dark"><Icon name={icon} size={18} /> {name}</a>)}</div></section>;
}
