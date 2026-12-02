import { useState } from 'react';
import { Icon } from './Icons.jsx';
import { LAYOUTS, THEMES } from '../../lib/constants.js';
import { usePortal } from '../../context/PortalContext.jsx';

export default function AppearanceSwitcher() {
  const [open, setOpen] = useState(false);
  const { settings, setAppearance, toast } = usePortal();
  const current = settings.appearance || {};
  return (
    <>
      <div className="appearance-fab">
        <button className="btn btn--primary btn--sm" onClick={() => setOpen((v) => !v)} aria-expanded={open} aria-controls="appearance-panel"><Icon name="Settings" size={16} /> Wygląd</button>
      </div>
      {open && (
        <section className="appearance-panel" id="appearance-panel" aria-label="Personalizacja wyglądu">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
            <strong style={{ fontFamily: 'var(--font-display)', fontSize: '1.2rem', textTransform: 'uppercase' }}>7 motywów kolorystycznych</strong>
            <button className="icon-btn" style={{ width: 34, height: 34 }} onClick={() => setOpen(false)} aria-label="Zamknij"><Icon name="X" size={16} /></button>
          </div>
          <div className="theme-swatches">
            {THEMES.map((t) => (
              <button key={t.id} className={`theme-swatch ${current.theme === t.id ? 'active' : ''}`} title={t.name} aria-label={t.name} onClick={() => { setAppearance({ theme: t.id }); toast(`Motyw: ${t.name}`, 'success'); }}>
                <span style={{ background: `linear-gradient(135deg, ${t.colors[0]} 50%, ${t.colors[1]} 50%)` }} />
              </button>
            ))}
          </div>
          <strong style={{ display: 'block', fontFamily: 'var(--font-display)', fontSize: '1.2rem', textTransform: 'uppercase', margin: '20px 0 4px' }}>8 układów strony głównej</strong>
          <p className="muted" style={{ fontSize: '.74rem' }}>Zmiana działa od razu i zapisuje się w tej przeglądarce. Admin może ustawić domyślny wygląd dla wszystkich.</p>
          <div className="layout-options">
            {LAYOUTS.map((l) => <button key={l.id} className={current.layout === l.id ? 'active' : ''} title={l.desc} onClick={() => { setAppearance({ layout: l.id }); toast(`Układ: ${l.name}`, 'success'); }}>{l.name}</button>)}
          </div>
        </section>
      )}
    </>
  );
}
