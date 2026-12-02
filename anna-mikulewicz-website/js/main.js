/**
 * MAIN — Bootstrapping der Seite.
 * 1. Daten laden (data/*.json)
 * 2. Layout + Theme aus dem Store anwenden
 * 3. Sektionen rendern und Interaktionen verdrahten
 * 4. Auf Layout-Wechsel reagieren (Theme-Wechsel = nur CSS-Variablen)
 */
import { loadData } from './data.js';
import { store } from './store.js';
import { renderHeader, renderHero, renderFooter, renderSection } from './sections.js';
import { initStudio } from './studio.js';
import { initGallery } from './gallery.js';
import { initForm } from './form.js';
import { initReveal, initNav, initSmoothAnchors } from './animations.js';

const app = document.getElementById('app');

const buildMarkup = (data) => {
  const layout = store.getLayout();
  const ctx = { ...data, layout };

  const sectionsHtml = layout.sections.map((id) => renderSection(id, ctx)).join('');

  app.innerHTML = `
    ${renderHeader(layout, data.company)}
    <main id="main">
      ${renderHero(layout, data.company)}
      ${sectionsHtml}
    </main>
    ${renderFooter(data.company)}
  `;
};

const wireInteractions = (data) => {
  initReveal();
  initNav();
  initGallery(data.gallery?.items || []);
  initForm();
};

const boot = async () => {
  store.applyToDom();

  let data;
  try {
    data = await loadData();
  } catch (error) {
    console.error(error);
    app.innerHTML = `
      <div style="padding:4rem 1.5rem;max-width:640px;margin:0 auto;font-family:system-ui">
        <h1 style="font-size:1.4rem;margin-bottom:.6rem">Inhalte konnten nicht geladen werden</h1>
        <p style="color:#8b8b93;line-height:1.6">Bitte die Seite über einen Webserver öffnen
        (<code>python3 -m http.server</code>), damit <code>data/*.json</code> geladen werden können.</p>
      </div>`;
    return;
  }

  buildMarkup(data);
  wireInteractions(data);
  initSmoothAnchors();
  initStudio(store);

  /* Layout-Wechsel → neu rendern (Inhalte/Reihenfolge ändern sich) */
  let previousLayout = store.getState().layout;
  store.subscribe((state, reason) => {
    if (reason === 'layout' || reason === 'reset') {
      if (state.layout === previousLayout && reason !== 'reset') return;
      previousLayout = state.layout;
      const scrollY = window.scrollY;
      buildMarkup(data);
      wireInteractions(data);
      window.scrollTo({ top: scrollY, behavior: 'auto' });
    }
  });

  document.documentElement.classList.add('is-ready');
};

boot();
