export function escapeHtml(str = '') {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function formatDatePL(isoStr) {
  if (!isoStr) return 'Brak daty';
  const d = new Date(isoStr);
  if (Number.isNaN(d.getTime())) return 'Brak daty';
  return d.toLocaleDateString('pl-PL', {
    year: 'numeric',
    month: 'short',
    day: '2-digit',
  });
}

export function animateCounters(summary) {
  const mappings = [
    { id: 'statTotalCount', target: summary.totalDetected || 0 },
    { id: 'statPublishedCount', target: summary.publishedCount || 0 },
    { id: 'statThumbnailsCount', target: summary.thumbnailsCount || 0 },
  ];

  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  mappings.forEach(({ id, target }) => {
    const el = document.getElementById(id);
    if (!el) return;
    if (reduced || target === 0) {
      el.textContent = String(target);
      return;
    }
    const start = performance.now();
    const duration = 680;
    function step(now) {
      const progress = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      el.textContent = String(Math.round(target * eased));
      if (progress < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  });
}

export function populateFilterControls(projects) {
  const folderSelect = document.getElementById('folderFilter');
  const techSelect = document.getElementById('techFilter');
  const featureSelect = document.getElementById('featureFilter');

  if (folderSelect) {
    const folders = projects.map((p) => p.folder);
    folderSelect.innerHTML = [
      '<option value="all">Wszystkie katalogi (' + projects.length + ')</option>',
      '<option value="www-series">Katalogi serii WWW</option>',
      '<option value="other-series">Pozostałe katalogi</option>',
      ...folders.map((f) => `<option value="${escapeHtml(f)}">${escapeHtml(f.toUpperCase())}</option>`),
    ].join('');
  }

  if (techSelect) {
    const techCounts = new Map();
    projects.forEach((p) => {
      (p.technologies || []).forEach((t) => techCounts.set(t, (techCounts.get(t) || 0) + 1));
    });
    const sortedTech = [...techCounts.entries()].sort((a, b) => b[1] - a[1]);
    techSelect.innerHTML = [
      '<option value="all">Wszystkie technologie</option>',
      ...sortedTech.map(
        ([t, count]) => `<option value="${escapeHtml(t)}">${escapeHtml(t)} (${count})</option>`
      ),
    ].join('');
  }

  if (featureSelect) {
    const featCounts = new Map();
    projects.forEach((p) => {
      (p.features || []).forEach((f) => featCounts.set(f, (featCounts.get(f) || 0) + 1));
    });
    const sortedFeat = [...featCounts.entries()].sort((a, b) => b[1] - a[1]);
    featureSelect.innerHTML = [
      '<option value="all">Wszystkie funkcjonalności</option>',
      ...sortedFeat.map(
        ([f, count]) => `<option value="${escapeHtml(f)}">${escapeHtml(f)} (${count})</option>`
      ),
    ].join('');
  }
}

export function renderProjectsGallery(projects, totalCount, callbacks) {
  const gallery = document.getElementById('projectsGallery');
  const emptyState = document.getElementById('emptyState');
  const visibleCountEl = document.getElementById('visibleProjectsCount');
  const totalCountEl = document.getElementById('totalProjectsInline');

  if (visibleCountEl) visibleCountEl.textContent = String(projects.length);
  if (totalCountEl) totalCountEl.textContent = String(totalCount);

  if (!gallery) return;

  if (projects.length === 0) {
    gallery.innerHTML = '';
    if (emptyState) emptyState.classList.remove('hidden');
    return;
  }

  if (emptyState) emptyState.classList.add('hidden');

  gallery.innerHTML = projects
    .map((proj, index) => {
      const isEager = index < 4;
      const loadingAttr = isEager ? 'eager' : 'lazy';
      const statusMod = escapeHtml(proj.status || 'published');
      const audit = callbacks.auditByFolder?.get(proj.folder);
      const auditStatus = escapeHtml(audit?.status || 'pending');
      const auditHtml = audit
        ? `<div class="project-card__audit" data-audit-status="${auditStatus}">
            <span class="audit-score audit-score--${auditStatus}">${Number(audit.score) || 0}<span>/100</span></span>
            <span class="audit-summary"><strong>${escapeHtml(audit.statusLabel || 'Audyt statyczny')}</strong><small>Kontrola kodu · ${escapeHtml(formatDatePL(audit.generatedAt))}</small></span>
            <a class="audit-report-link" href="./portfolio/audit-report.html?project=${encodeURIComponent(proj.folder)}">Raport</a>
          </div>`
        : `<div class="project-card__audit project-card__audit--pending"><span class="audit-summary"><strong>Audyt oczekuje</strong><small>Raport statyczny nie jest dostępny</small></span></div>`;
      const masonryMod =
        index % 3 === 0
          ? 'project-card--featured project-card--tall'
          : index % 2 === 1
          ? 'project-card--featured'
          : '';
      const showcaseMod = index === 0 ? 'project-card--hero-span' : '';

      const thumbHtml = proj.hasThumbnail && proj.thumbnail
        ? `<picture>
            <source srcset="${escapeHtml(proj.thumbnail)}" type="image/webp" />
            <img
              class="project-card__thumb"
              src="${escapeHtml(proj.thumbnailFallback || proj.thumbnail)}"
              alt="Rzeczywisty zrzut ekranu projektu ${escapeHtml(proj.displayCode)} — ${escapeHtml(proj.title)}"
              width="1280"
              height="720"
              loading="${loadingAttr}"
              decoding="async"
            />
          </picture>
          <div class="project-card__thumb-overlay">
            <span class="thumb-zoom-pill">Powiększ podgląd</span>
          </div>`
        : `<div class="thumb-unavailable" role="img" aria-label="Podgląd niedostępny">Preview unavailable</div>`;

      const openSiteBtn = proj.verifiedOnline
        ? `<a
            class="btn btn--primary"
            href="${escapeHtml(proj.url)}"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Otwórz stronę ${escapeHtml(proj.displayCode)} na GitHub Pages w nowej karcie"
          >OTWÓRZ STRONĘ
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" aria-hidden="true">
              <path d="M7 17L17 7M9 7h8v8"></path>
            </svg>
          </a>`
        : `<button
            type="button"
            class="btn btn--disabled"
            data-offline-folder="${escapeHtml(proj.folder)}"
            title="Projekt nie jest jeszcze opublikowany na gałęzi main GitHub Pages (${escapeHtml(proj.url)})"
            aria-disabled="true"
          >NIEDOSTĘPNY ONLINE</button>`;

      const techHtml = (proj.technologies || [])
        .slice(0, 6)
        .map((t) => `<span class="tech-tag">${escapeHtml(t)}</span>`)
        .join('');

      const featPreviewHtml = (proj.features || [])
        .slice(0, 4)
        .map((f) => `<span class="feature-pill">${escapeHtml(f)}</span>`)
        .join('');

      return `<article class="project-card ${masonryMod} ${showcaseMod}" data-folder="${escapeHtml(proj.folder)}">
        <div
          class="project-card__thumb-wrap"
          role="button"
          tabindex="0"
          data-action="preview-thumb"
          data-folder="${escapeHtml(proj.folder)}"
          aria-label="Otwórz duży podgląd projektu ${escapeHtml(proj.displayCode)}: ${escapeHtml(proj.title)}"
        >
          ${thumbHtml}
          <div class="project-card__badges">
            <span class="folder-badge">${escapeHtml(proj.displayCode)}</span>
            <span class="status-badge status-badge--${statusMod}">${escapeHtml(proj.statusLabel)}</span>
          </div>
        </div>

        <div class="project-card__body">
          <div class="project-card__meta-row">
            <span>/${escapeHtml(proj.folder)}/ · ${proj.features?.length || 0} wykrytych funkcji</span>
            <span>${escapeHtml(formatDatePL(proj.lastUpdated))}</span>
          </div>

          ${auditHtml}

          <h3 class="project-card__title">${escapeHtml(proj.title)}</h3>
          <p class="project-card__desc">${escapeHtml(proj.description)}</p>

          <div class="tech-tags" aria-label="Zastosowane technologie">
            ${techHtml}
          </div>

          <div class="project-card__features-preview" aria-label="Najważniejsze funkcje">
            ${featPreviewHtml}
          </div>

          <div class="project-card__actions">
            ${openSiteBtn}
            <button
              type="button"
              class="btn btn--secondary"
              data-action="quick-preview"
              data-folder="${escapeHtml(proj.folder)}"
            >SZYBKI PODGLĄD</button>
          </div>
        </div>
      </article>`;
    })
    .join('');

  // Delegacja kliknięć i klawiatury na galerii
  gallery.onclick = (e) => {
    const quickBtn = e.target.closest('[data-action="quick-preview"]');
    if (quickBtn) {
      callbacks.onQuickPreview(quickBtn.dataset.folder, quickBtn);
      return;
    }
    const offlineBtn = e.target.closest('[data-offline-folder]');
    if (offlineBtn) {
      callbacks.onQuickPreview(offlineBtn.dataset.offlineFolder, offlineBtn);
      return;
    }
    const thumbWrap = e.target.closest('[data-action="preview-thumb"]');
    if (thumbWrap) {
      callbacks.onThumbPreview(thumbWrap.dataset.folder, thumbWrap);
    }
  };

  gallery.onkeydown = (e) => {
    if (e.key !== 'Enter' && e.key !== ' ') return;
    const thumbWrap = e.target.closest('[data-action="preview-thumb"]');
    if (thumbWrap) {
      e.preventDefault();
      callbacks.onThumbPreview(thumbWrap.dataset.folder, thumbWrap);
    }
  };
}
