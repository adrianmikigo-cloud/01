import { LAYOUTS } from '../config/design-config.js';
import { escapeHtml, formatDuration } from './utils.js';

export function renderHero(container, indexData, activeLayoutId) {
  if (!container || !indexData) return;

  const summary = indexData.summary || {};
  const layoutMeta = LAYOUTS.find((l) => l.id === activeLayoutId) || LAYOUTS[0];

  // Wybierz prawdziwe wyróżnione materiały z indeksu (wideo, audio, prezentacja/grafika)
  const items = indexData.items || [];
  const featuredVideo =
    items.find((i) => i.mediaType === 'video' && i.rootFolder === 'w01') ||
    items.find((i) => i.mediaType === 'video');
  const featuredAudio = items.find((i) => i.mediaType === 'audio');
  const featuredPresentation =
    items.find((i) => i.category === 'PRESENTATIONS' && i.thumbnail) ||
    items.find((i) => i.ext === 'pdf' && i.thumbnail);
  const featuredDesign =
    items.find((i) => i.category === 'GRAPHIC DESIGN' && i.ext === 'jpg' && i.thumbnail) ||
    items.find((i) => i.mediaType === 'image' && i.thumbnail);

  const spotlightCards = [featuredDesign, featuredVideo, featuredPresentation, featuredAudio].filter(Boolean);

  const reelHtml = spotlightCards.slice(0, 3).map((item, idx) => {
    const wideClass = idx === 0 ? 'hero-reel-card--wide' : '';
    const durBadge = item.metadata?.duration ? ` · ${formatDuration(item.metadata.duration)}` : '';
    const thumbImg = item.thumbnail
      ? `<img src="${escapeHtml(item.thumbnail)}" alt="${escapeHtml(item.title)}" loading="${idx === 0 ? 'eager' : 'lazy'}" />`
      : '';
    return `
      <button type="button" class="hero-reel-card ${wideClass}" data-open-asset="${escapeHtml(item.id)}" aria-label="Otwórz podgląd: ${escapeHtml(item.title)}">
        ${thumbImg}
        <div class="hero-reel-card__caption">
          <div class="hero-reel-card__tag">${escapeHtml(item.category)} · ${escapeHtml(item.ext.toUpperCase())}${escapeHtml(durBadge)}</div>
          <div class="hero-reel-card__name">${escapeHtml(item.title)}</div>
        </div>
      </button>
    `;
  }).join('');

  const showReel = activeLayoutId !== 'minimal-grid';

  container.innerHTML = `
    <div class="container">
      <div class="hero-grid">
        <div>
          <div class="hero-eyebrow">
            <span>AUTOMATIC REPOSITORY DISCOVERY</span>
            <span>·</span>
            <span>UKŁAD ${escapeHtml(layoutMeta.code)}: ${escapeHtml(layoutMeta.name)}</span>
          </div>
          <h1 class="hero-title">
            MULTIMEDIA <span class="hero-title__serif">Portfolio</span> &amp; Creative Archive
          </h1>
          <p class="hero-lead">
            Automatycznie indeksowane archiwum projektów kreatywnych, wideo, utworów muzycznych,
            identyfikacji wizualnej i dokumentacji z repozytorium <strong>${escapeHtml(indexData.repository)}</strong>
            — z automatycznym wykluczeniem wszystkich <strong>${Number(summary.excludedWwwCount || 0)}</strong> katalogów <code>www*</code>.
          </p>
          <div class="hero-actions">
            <a href="#explorer" class="btn btn--primary">Przeglądaj projekty (${Number(summary.totalProjects || 0)})</a>
            <button type="button" class="btn btn--secondary" data-switch-view="assets">
              Wszystkie pliki (${Number(summary.totalFiles || 0)})
            </button>
            <button type="button" class="btn btn--ghost" data-open-customizer="true">
              Personalizuj widok (8×7)
            </button>
          </div>
          <div class="hero-kpis" aria-label="Statystyki repozytorium multimediów">
            <div class="hero-kpi">
              <div class="hero-kpi__val">${Number(summary.totalFiles || 0)}</div>
              <div class="hero-kpi__label">PLIKÓW MULTIMEDIALNYCH</div>
            </div>
            <div class="hero-kpi">
              <div class="hero-kpi__val">${Number(summary.totalProjects || 0)}</div>
              <div class="hero-kpi__label">PROJEKTÓW KATALOGOWYCH</div>
            </div>
            <div class="hero-kpi">
              <div class="hero-kpi__val">${Number((summary.supportedFormatsDetected || []).length)}</div>
              <div class="hero-kpi__label">WYKRYTYCH FORMATÓW</div>
            </div>
            <div class="hero-kpi">
              <div class="hero-kpi__val">${Number(summary.excludedWwwCount || 0)}</div>
              <div class="hero-kpi__label">POMINIĘTYCH WWW*</div>
            </div>
          </div>
        </div>
        ${showReel ? `<div class="hero-reel" aria-label="Wyróżnione multimedia">${reelHtml}</div>` : ''}
      </div>
    </div>
  `;
}
