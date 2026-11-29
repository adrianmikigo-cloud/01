import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';

const NAV_LINKS = [
  { id: 'hero', label: 'Start', href: '#hero' },
  { id: 'manifesto', label: 'Filozofia', href: '#manifesto' },
  { id: 'works', label: 'Realizacje', href: '#works' },
  { id: 'story', label: 'Storytelling', href: '#story' },
  { id: 'systems', label: 'Magic Bento', href: '#systems' },
  { id: 'lab', label: 'Flip & Gesty', href: '#lab' }
];

export function Navbar({
  theme,
  setTheme,
  variants,
  onNavigate,
  fpsNodeRef
}) {
  const [activeNav, setActiveNav] = useState('hero');
  const [menuOpen, setMenuOpen] = useState(false);

  // Track active section cleanly via IntersectionObserver (zero scroll listeners)
  useEffect(() => {
    const sections = NAV_LINKS.map((item) => document.getElementById(item.id)).filter(Boolean);
    if (!sections.length) return undefined;

    const io = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible[0]?.target?.id) {
          setActiveNav(visible[0].target.id);
        }
      },
      { rootMargin: '-28% 0px -52% 0px', threshold: [0.1, 0.35, 0.6] }
    );

    sections.forEach((sec) => io.observe(sec));
    return () => io.disconnect();
  }, []);

  // 0ms Escape close for mobile/dynamic menu
  useEffect(() => {
    if (!menuOpen) return undefined;
    const onKey = (e) => {
      if (e.key === 'Escape') setMenuOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [menuOpen]);

  const handleNavClick = (e, item) => {
    e.preventDefault();
    setActiveNav(item.id);
    setMenuOpen(false);
    onNavigate?.(item.href);
  };

  return (
    <header className="site-header">
      <div className="site-header__bar container">
        <a
          href="#hero"
          className="brand-mark"
          onClick={(e) => handleNavClick(e, NAV_LINKS[0])}
          aria-label="AETHER / 16 — Powrót na górę"
        >
          <svg viewBox="0 0 40 40" className="brand-mark__svg" aria-hidden="true">
            <circle cx="20" cy="20" r="16" stroke="var(--accent)" strokeWidth="1.8" fill="none" />
            <ellipse
              cx="20"
              cy="20"
              rx="15"
              ry="6.5"
              transform="rotate(-28 20 20)"
              stroke="currentColor"
              strokeWidth="1.4"
              fill="none"
            />
            <circle cx="20" cy="20" r="2.8" fill="var(--accent)" />
          </svg>
          <span className="brand-mark__name">
            AETHER<em>/16</em>
          </span>
        </a>

        <nav className="desktop-nav" aria-label="Nawigacja główna">
          {NAV_LINKS.map((item) => {
            const isActive = activeNav === item.id;
            return (
              <a
                key={item.id}
                href={item.href}
                className={`desktop-nav__link ${isActive ? 'is-active' : ''}`}
                onClick={(e) => handleNavClick(e, item)}
              >
                {isActive && (
                  <motion.span
                    layoutId="nav-active-pill"
                    className="desktop-nav__pill"
                    transition={{ type: 'spring', duration: 0.42, bounce: 0.14 }}
                  />
                )}
                <span className="desktop-nav__label">{item.label}</span>
              </a>
            );
          })}
        </nav>

        <div className="header-controls">
          <div className="variant-switcher" role="group" aria-label="Warianty stylistyczne (klawisze 1-3)">
            {variants.map((v) => {
              const active = v.id === theme;
              return (
                <button
                  key={v.id}
                  type="button"
                  className={`variant-chip ${active ? 'is-active' : ''}`}
                  onClick={() => setTheme(v.id)}
                  title={`${v.name} — skrót klawiszowy [${v.keyHint}]`}
                >
                  {active && (
                    <motion.span
                      layoutId="theme-active-pill"
                      className="variant-chip__bg"
                      transition={{ type: 'spring', duration: 0.38, bounce: 0.12 }}
                    />
                  )}
                  <span className="variant-chip__text">
                    <b>{v.keyHint}</b>
                    <span className="variant-chip__name">{v.name}</span>
                  </span>
                </button>
              );
            })}
          </div>

          <span ref={fpsNodeRef} className="fps-pill" aria-label="Licznik płynności">
            60 FPS
          </span>

          <button
            type="button"
            className="menu-toggle"
            aria-expanded={menuOpen}
            aria-label={menuOpen ? 'Zamknij menu' : 'Otwórz menu'}
            onClick={() => setMenuOpen((prev) => !prev)}
          >
            <span className={`menu-toggle__bars ${menuOpen ? 'is-open' : ''}`} />
          </button>
        </div>
      </div>

      <AnimatePresence>
        {menuOpen && (
          <motion.div
            key="mobile-menu"
            className="dynamic-drawer"
            initial={{ opacity: 0, y: -12, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.98 }}
            transition={{ duration: 0.22, ease: [0.23, 1, 0.32, 1] }}
          >
            <div className="dynamic-drawer__inner container">
              <div className="dynamic-drawer__links">
                {NAV_LINKS.map((item) => (
                  <a
                    key={item.id}
                    href={item.href}
                    className={`dynamic-drawer__link ${activeNav === item.id ? 'is-active' : ''}`}
                    onClick={(e) => handleNavClick(e, item)}
                  >
                    <span>{item.label}</span>
                    <span aria-hidden="true">↗</span>
                  </a>
                ))}
              </div>

              <div className="dynamic-drawer__variants">
                <p className="mono-tag">WYBIERZ ŚWIAT PROJEKTU (LUB KLAWISZE 1–3):</p>
                <div className="dynamic-drawer__variant-grid">
                  {variants.map((v) => (
                    <button
                      key={v.id}
                      type="button"
                      className={`drawer-variant-btn ${theme === v.id ? 'is-active' : ''}`}
                      onClick={() => {
                        setTheme(v.id);
                        setMenuOpen(false);
                      }}
                    >
                      <span className="mono-tag">{v.index}</span>
                      <strong>{v.name}</strong>
                      <small>{v.subtitle}</small>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
