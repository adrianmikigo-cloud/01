import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { Icon } from '../ui/Icons.jsx';
import { usePortal } from '../../context/PortalContext.jsx';

const NAV = [
  { to: '/', label: 'Start', end: true },
  { to: '/aktualnosci', label: 'Aktualności' },
  { to: '/tiktok', label: 'TikTok' },
  { to: '/mma-prime', label: 'MMA / PRIME' },
  { to: '/live', label: 'LIVE', live: true },
  { to: '/galeria', label: 'Galeria' },
  { to: '/spolecznosc', label: 'Społeczność' },
  { to: '/narzedzia', label: 'Narzędzia' }
];
export default function Header() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { pathname } = useLocation();
  const { live } = usePortal();
  useEffect(() => { setOpen(false); document.body.classList.remove('menu-open'); }, [pathname]);
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 30);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);
  useEffect(() => {
    const onKey = (e) => { if (e.key === 'Escape') setOpen(false); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);
  const toggle = () => setOpen((v) => { document.body.classList.toggle('menu-open', !v); return !v; });
  return (
    <>
      <a className="skip-link" href="#main">Przejdź do treści</a>
      <header className={`site-header ${scrolled ? 'scrolled' : ''}`}>
        <div className="container site-header__inner">
          <Link to="/" className="brand" aria-label="Łukasz Bielon — strona główna">
            <span className="brand__mark">ŁB</span>
            <span className="brand__text">Łukasz Bielon<small>Creator Media Portal</small></span>
          </Link>
          <nav className="site-nav" aria-label="Główna nawigacja">
            {NAV.map((item) => <NavLink key={item.to} to={item.to} end={item.end} className={({ isActive }) => `${isActive ? 'active' : ''} ${item.live ? 'nav-live' : ''}`}>{item.label}</NavLink>)}
          </nav>
          <div className="header-actions">
            {live && <Link to="/live" className="live-badge">LIVE teraz</Link>}
            <Link to="/admin" className="btn btn--ghost btn--sm"><Icon name="Shield" size={15} /> Panel</Link>
            <button className="menu-toggle" aria-label={open ? 'Zamknij menu' : 'Otwórz menu'} aria-expanded={open} aria-controls="mobile-nav" onClick={toggle}><span /></button>
          </div>
        </div>
      </header>
      <nav id="mobile-nav" className={`mobile-nav ${open ? 'open' : ''}`} aria-label="Nawigacja mobilna" aria-hidden={!open}>
        {NAV.map((item) => <NavLink key={item.to} to={item.to} end={item.end} className={({ isActive }) => (isActive ? 'active' : '')}><span>{item.label}</span>{item.live ? <span className="live-badge">LIVE</span> : <Icon name="ChevronRight" size={18} />}</NavLink>)}
        <div className="mobile-nav__cta">
          <Link to="/narzedzia/memy" className="btn btn--primary"><Icon name="Image" size={17} /> Memy</Link>
          <Link to="/narzedzia/shorts" className="btn btn--ghost"><Icon name="Clapperboard" size={17} /> Shorts</Link>
        </div>
      </nav>
    </>
  );
}
