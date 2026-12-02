import { Link } from 'react-router-dom';
import { Icon } from '../ui/Icons.jsx';
import { usePortal } from '../../context/PortalContext.jsx';

export default function Hero({ stats }) {
  const { live } = usePortal();
  return (
    <section className="hero">
      <div className="container hero__grid">
        <div className="hero__content">
          <span className="hero__kicker"><Icon name="Sparkles" size={14} /> Oficjalny hub twórcy • sezon 2026</span>
          <h1>
            <span className="stroke">Łukasz</span><br />
            <span className="accent">Bielon</span>
          </h1>
          <p className="hero__lead">Newsy, TikTok, MMA, PRIME i transmisje LIVE — w jednym miejscu. Do tego generatory memów i shortów, ankiety oraz quizy dla społeczności.</p>
          <div className="hero__cta">
            <Link to="/narzedzia/shorts" className="btn btn--primary btn--lg"><Icon name="Clapperboard" size={20} /> Stwórz shorta</Link>
            <Link to={live ? '/live' : '/aktualnosci'} className="btn btn--ghost btn--lg">{live ? <><span className="live-badge">LIVE</span> Wejdź na transmisję</> : <>Zobacz aktualności <Icon name="ArrowRight" size={19} /></>}</Link>
          </div>
          <div className="hero__stats">
            <div className="hero__stat"><strong>{stats?.articles ?? 12}+</strong><span>Newsów DEMO</span></div>
            <div className="hero__stat"><strong>{stats?.videos ?? 8}</strong><span>Materiałów TikTok</span></div>
            <div className="hero__stat"><strong>12</strong><span>Generatorów</span></div>
            <div className="hero__stat"><strong>7</strong><span>Motywów</span></div>
          </div>
        </div>
        <div className="hero__visual">
          <div className="hero__frame">
            <img src="/media/cover-hero.svg" alt="Łukasz Bielon — grafika demonstracyjna portalu" width="800" height="1000" fetchPriority="high" />
          </div>
          <div className="hero__tag"><strong>Nowa era</strong><span>Creator • Media • Community</span></div>
        </div>
      </div>
      <div className="hero__scroll" aria-hidden="true">Scroll</div>
    </section>
  );
}
