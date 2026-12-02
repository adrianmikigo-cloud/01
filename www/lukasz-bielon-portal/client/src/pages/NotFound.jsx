import { Link } from 'react-router-dom';
import { Icon } from '../components/ui/Icons.jsx';
import { useSEO } from '../lib/seo.js';
export default function NotFound() {
  useSEO({ title: 'Nie znaleziono strony' });
  return <section className="section" style={{ minHeight: '70vh', display: 'grid', placeItems: 'center' }}><div className="container" style={{ textAlign: 'center' }}><strong style={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(6rem, 20vw, 12rem)', fontWeight: 900, fontStyle: 'italic', color: 'var(--accent)', lineHeight: 1 }}>404</strong><h1 style={{ fontSize: '2.6rem', marginTop: 10 }}>Ten róg ringu jest pusty</h1><p className="text-soft" style={{ margin: '16px auto 26px', maxWidth: 480 }}>Strona nie istnieje albo została przeniesiona. Wróć do newsów, narzędzi lub strony głównej.</p><div className="chip-row" style={{ justifyContent: 'center' }}><Link to="/" className="btn btn--primary"><Icon name="ChevronLeft" size={17} /> Strona główna</Link><Link to="/narzedzia" className="btn btn--ghost">Narzędzia</Link></div></div></section>;
}
