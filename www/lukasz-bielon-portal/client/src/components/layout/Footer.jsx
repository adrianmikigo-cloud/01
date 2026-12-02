import { Link } from 'react-router-dom';
import { Icon } from '../ui/Icons.jsx';
import { usePortal } from '../../context/PortalContext.jsx';

export default function Footer() {
  const { settings } = usePortal();
  const social = settings.social || {};
  const links = [
    ['TikTok', social.tiktok || 'https://www.tiktok.com/'],
    ['Instagram', social.instagram || 'https://www.instagram.com/'],
    ['YouTube', social.youtube || 'https://www.youtube.com/'],
    ['Facebook', social.facebook || 'https://www.facebook.com/']
  ];
  return (
    <footer className="site-footer">
      <div className="container">
        <div className="footer-grid">
          <div>
            <Link to="/" className="brand" style={{ marginBottom: 18 }}><span className="brand__mark">ŁB</span><span className="brand__text">Łukasz Bielon<small>Creator Media Portal</small></span></Link>
            <p className="text-soft" style={{ fontSize: '.9rem', maxWidth: 340 }}>Centrum newsów, TikToka, MMA, PRIME, transmisji LIVE i narzędzi kreatywnych. Treści przykładowe są oznaczone jako DEMO.</p>
            <div className="social-row" style={{ marginTop: 20 }}>
              {links.map(([name, url]) => <a key={name} href={url} target="_blank" rel="noreferrer" aria-label={name} title={name}><Icon name={name === 'TikTok' ? 'Music' : name === 'YouTube' ? 'Play' : name === 'Facebook' ? 'ThumbsUp' : 'Image'} size={19} /></a>)}
            </div>
          </div>
          <div><h3 className="footer-title">Portal</h3><ul className="footer-links"><li><Link to="/aktualnosci">Aktualności</Link></li><li><Link to="/tiktok">Strefa TikTok</Link></li><li><Link to="/mma-prime">MMA / PRIME</Link></li><li><Link to="/live">Transmisje LIVE</Link></li><li><Link to="/galeria">Galeria</Link></li></ul></div>
          <div><h3 className="footer-title">Narzędzia</h3><ul className="footer-links"><li><Link to="/narzedzia/memy">Generator memów</Link></li><li><Link to="/narzedzia/shorts">Generator Shorts</Link></li><li><Link to="/narzedzia/generatory">12 generatorów AI</Link></li><li><Link to="/spolecznosc">Ankiety i quizy</Link></li><li><Link to="/admin">Panel administracyjny</Link></li></ul></div>
          <div><h3 className="footer-title">Zasady</h3><ul className="footer-links"><li><span className="text-soft">Publikujemy tylko zweryfikowane informacje.</span></li><li><span className="text-soft">Szanuj prawa autorskie i wizerunek.</span></li><li><span className="text-soft">Komentarze są moderowane.</span></li><li><Link to="/aktualnosci?kategoria=ciekawostki">Jak czytać oznaczenia DEMO?</Link></li></ul></div>
        </div>
        <div className="footer-bottom"><span>© {new Date().getFullYear()} Łukasz Bielon Portal. Projekt demonstracyjny.</span><span>React • Express • SQLite • Canvas API</span></div>
      </div>
    </footer>
  );
}
