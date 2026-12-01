import { escapeHtml, formatDatePL } from './renderer.js';

export function createModalController(getProjectByFolder) {
  const quickBackdrop = document.getElementById('quickPreviewModal');
  const quickContent = document.getElementById('quickPreviewBody');
  const quickTitle = document.getElementById('quickPreviewTitle');
  const quickMeta = document.getElementById('quickPreviewMeta');
  const quickFooter = document.getElementById('quickPreviewFooter');

  const thumbBackdrop = document.getElementById('sitePreviewModal');
  const thumbTitle = document.getElementById('sitePreviewTitle');
  const thumbMeta = document.getElementById('sitePreviewMeta');
  const thumbBody = document.getElementById('sitePreviewBody');
  const thumbFooter = document.getElementById('sitePreviewFooter');

  let lastTriggerEl = null;

  function closeAllModals() {
    if (quickBackdrop) quickBackdrop.classList.remove('is-open');
    if (thumbBackdrop) {
      thumbBackdrop.classList.remove('is-open');
      // Zatrzymaj ewentualny iframe po zamknięciu
      const iframe = thumbBackdrop.querySelector('iframe');
      if (iframe) iframe.src = 'about:blank';
    }
    document.body.classList.remove('modal-open');
    if (lastTriggerEl && typeof lastTriggerEl.focus === 'function') {
      lastTriggerEl.focus();
      lastTriggerEl = null;
    }
  }

  function buildOpenSiteAction(proj) {
    if (proj.verifiedOnline) {
      return `<a
        class="btn btn--primary"
        href="${escapeHtml(proj.url)}"
        target="_blank"
        rel="noopener noreferrer"
      >OTWÓRZ STRONĘ
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" aria-hidden="true">
          <path d="M7 17L17 7M9 7h8v8"></path>
        </svg>
      </a>`;
    }
    return `<span class="btn btn--disabled" aria-disabled="true">Niedostępny online (404 na Pages)</span>`;
  }

  function buildRepoAction(proj) {
    if (proj.repoUrl) {
      return `<a
        class="btn btn--secondary"
        href="${escapeHtml(proj.repoUrl)}"
        target="_blank"
        rel="noopener noreferrer"
      >Otwórz repozytorium
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true">
          <path d="M7 17L17 7M9 7h8v8"></path>
        </svg>
      </a>`;
    }
    return '';
  }

  function openQuickPreview(folder, triggerEl = null) {
    const proj = getProjectByFolder(folder);
    if (!proj || !quickBackdrop) return;
    if (triggerEl) lastTriggerEl = triggerEl;

    if (thumbBackdrop) thumbBackdrop.classList.remove('is-open');

    quickMeta.innerHTML = `
      <span class="folder-badge">${escapeHtml(proj.displayCode)}</span>
      <span class="status-badge status-badge--${escapeHtml(proj.status)}">${escapeHtml(proj.statusLabel)}</span>
      <span class="tech-tag">${proj.stats?.totalFiles || 0} plików · ${proj.stats?.totalSizeKB || 0} KB</span>
    `;
    quickTitle.textContent = proj.title;

    const thumbHtml = proj.hasThumbnail && proj.thumbnail
      ? `<picture>
          <source srcset="${escapeHtml(proj.thumbnail)}" type="image/webp" />
          <img src="${escapeHtml(proj.thumbnailFallback || proj.thumbnail)}" alt="Podgląd ${escapeHtml(proj.title)}" width="1280" height="720" />
        </picture>`
      : `<div class="thumb-unavailable">Preview unavailable</div>`;

    const techPills = (proj.technologies || [])
      .map((t) => `<span class="tech-tag">${escapeHtml(t)}</span>`)
      .join('');

    const featureItems = (proj.featureDetails?.length ? proj.featureDetails : (proj.features || []).map((n) => ({ name: n, evidence: 'Wykryto w kodzie projektu' })))
      .map(
        (f) => `<div class="feature-item">
          <div class="feature-item__name">
            <svg class="feature-item__check" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" aria-hidden="true">
              <polyline points="20 6 9 17 4 12"></polyline>
            </svg>
            ${escapeHtml(f.name)}
          </div>
          <div class="feature-item__evidence">${escapeHtml(f.evidence)}</div>
        </div>`
      )
      .join('');

    const structureNodes = (proj.structure || [])
      .map((node) => {
        const icon = node.type === 'dir'
          ? `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"></path></svg>`
          : `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><polyline points="14 2 14 8 20 8"></polyline></svg>`;
        const meta =
          node.type === 'dir'
            ? `${node.fileCount} plików · ${node.sizeKB} KB`
            : `${node.sizeKB} KB`;
        const children =
          node.children && node.children.length
            ? `<div class="tree-node__children">${node.children.map((c) => escapeHtml(c)).join(', ')}</div>`
            : '';
        return `<div class="tree-node">
          <div class="tree-node__head">
            <span>${icon} ${escapeHtml(node.name)}</span>
            <span class="tree-node__meta">${escapeHtml(meta)}</span>
          </div>
          ${children}
        </div>`;
      })
      .join('');

    const onlineNote = proj.verifiedOnline
      ? `<a class="info-row__link" href="${escapeHtml(proj.url)}" target="_blank" rel="noopener noreferrer">${escapeHtml(proj.url)}</a>`
      : `<span>${escapeHtml(proj.url)} — <strong>projekt nieopublikowany online na gałęzi main</strong></span>`;

    quickContent.innerHTML = `
      <div class="modal-top-grid">
        <div class="modal-thumb-frame">
          ${thumbHtml}
        </div>
        <div class="info-list">
          <div class="info-row">
            <span class="info-row__label">1. Katalog i status publikacji</span>
            <div class="info-row__value"><strong>${escapeHtml(proj.folder)}</strong> — ${escapeHtml(proj.statusLabel)} (weryfikacja: ${escapeHtml(proj.verificationMethod)} · aktualizacja: ${escapeHtml(formatDatePL(proj.lastUpdated))})</div>
          </div>
          <div class="info-row">
            <span class="info-row__label">Opis projektu</span>
            <div class="info-row__value">${escapeHtml(proj.description)}</div>
          </div>
          <div class="info-row">
            <span class="info-row__label">Adres GitHub Pages</span>
            <div class="info-row__value">${onlineNote}</div>
          </div>
          <div class="info-row">
            <span class="info-row__label">Zastosowane technologie (${proj.technologies?.length || 0})</span>
            <div class="tech-tags">${techPills}</div>
          </div>
        </div>
      </div>

      <section aria-labelledby="secFeaturesHeading">
        <h4 id="secFeaturesHeading" class="modal-section-title">
          <span>2. Wykonane i zweryfikowane funkcje w kodzie (${proj.features?.length || 0})</span>
        </h4>
        <div class="features-grid">
          ${featureItems || '<p class="preview-note">Brak dodatkowych modułów interaktywnych w kodzie.</p>'}
        </div>
      </section>

      <section id="quickStructureSection" aria-labelledby="secStructureHeading">
        <h4 id="secStructureHeading" class="modal-section-title">
          <span>3. Struktura plików i katalogów projektu (/${escapeHtml(proj.folder)}/)</span>
          <span class="tech-tag">HTML: ${proj.stats?.htmlFiles || 0} · CSS: ${proj.stats?.cssFiles || 0} · JS/TS: ${proj.stats?.jsFiles || 0} · JSON: ${proj.stats?.jsonFiles || 0}</span>
        </h4>
        <div class="structure-tree">
          ${structureNodes}
        </div>
      </section>
    `;

    quickFooter.innerHTML = `
      <div class="modal-footer__group">
        ${buildOpenSiteAction(proj)}
        ${buildRepoAction(proj)}
        <button type="button" class="btn btn--ghost" id="btnScrollStructure">Zobacz strukturę plików</button>
        <button type="button" class="btn btn--ghost" id="btnSwitchToLargePreview">Duży podgląd / Iframe</button>
      </div>
      <button type="button" class="btn btn--secondary" data-close-modal>Zamknij</button>
    `;

    const btnScroll = document.getElementById('btnScrollStructure');
    if (btnScroll) {
      btnScroll.onclick = () => {
        const sec = document.getElementById('quickStructureSection');
        if (sec) sec.scrollIntoView({ behavior: 'smooth', block: 'start' });
      };
    }

    const btnLarge = document.getElementById('btnSwitchToLargePreview');
    if (btnLarge) {
      btnLarge.onclick = () => openThumbPreview(proj.folder);
    }

    quickBackdrop.classList.add('is-open');
    document.body.classList.add('modal-open');
    const closeBtn = quickBackdrop.querySelector('.modal-close');
    if (closeBtn) closeBtn.focus();
  }

  function openThumbPreview(folder, triggerEl = null) {
    const proj = getProjectByFolder(folder);
    if (!proj || !thumbBackdrop) return;
    if (triggerEl) lastTriggerEl = triggerEl;

    if (quickBackdrop) quickBackdrop.classList.remove('is-open');

    thumbMeta.innerHTML = `
      <span class="folder-badge">${escapeHtml(proj.displayCode)}</span>
      <span class="status-badge status-badge--${escapeHtml(proj.status)}">${escapeHtml(proj.statusLabel)}</span>
    `;
    thumbTitle.textContent = proj.title;

    // Dla projektów na tym samym hoście lub opublikowanych na GitHub Pages umożliwiamy przełączenie między zrzutem 16:9 a żywym iframe
    const relativeIframeSrc = `./${encodeURIComponent(proj.folder)}/`;
    const liveIframeUrl = proj.verifiedOnline ? proj.url : relativeIframeSrc;

    const renderImageStage = () => {
      const stage = document.getElementById('previewStageContainer');
      if (!stage) return;
      stage.innerHTML =
        proj.hasThumbnail && proj.thumbnail
          ? `<picture>
              <source srcset="${escapeHtml(proj.thumbnail)}" type="image/webp" />
              <img class="preview-stage__img" src="${escapeHtml(proj.thumbnailFallback || proj.thumbnail)}" alt="Duży podgląd strony ${escapeHtml(proj.title)}" width="1280" height="720" />
            </picture>`
          : `<div class="thumb-unavailable">Preview unavailable</div>`;
    };

    const renderIframeStage = () => {
      const stage = document.getElementById('previewStageContainer');
      if (!stage) return;
      const srcToLoad = window.location.hostname.endsWith('github.io') ? liveIframeUrl : relativeIframeSrc;
      stage.innerHTML = `<iframe
        class="preview-stage__iframe"
        src="${escapeHtml(srcToLoad)}"
        title="Podgląd na żywo projektu ${escapeHtml(proj.title)}"
        loading="lazy"
        referrerpolicy="no-referrer-when-downgrade"
      ></iframe>`;
    };

    thumbBody.innerHTML = `
      <div class="preview-toolbar">
        <div class="filter-chips" role="tablist" aria-label="Tryb podglądu">
          <button type="button" class="chip is-active" id="tabViewScreenshot">Duża miniaturka 16:9</button>
          <button type="button" class="chip" id="tabViewIframe">Interaktywny podgląd (iframe)</button>
        </div>
        <p class="preview-note">${escapeHtml(proj.description)}</p>
      </div>
      <div class="preview-stage" id="previewStageContainer"></div>
    `;

    renderImageStage();

    const btnImg = document.getElementById('tabViewScreenshot');
    const btnIframe = document.getElementById('tabViewIframe');
    if (btnImg && btnIframe) {
      btnImg.onclick = () => {
        btnImg.classList.add('is-active');
        btnIframe.classList.remove('is-active');
        renderImageStage();
      };
      btnIframe.onclick = () => {
        btnIframe.classList.add('is-active');
        btnImg.classList.remove('is-active');
        renderIframeStage();
      };
    }

    thumbFooter.innerHTML = `
      <div class="modal-footer__group">
        ${buildOpenSiteAction(proj)}
        <button type="button" class="btn btn--secondary" id="btnJumpQuickFeatures">Szybki podgląd funkcji (${proj.features?.length || 0})</button>
        ${buildRepoAction(proj)}
      </div>
      <button type="button" class="btn btn--ghost" data-close-modal>Zamknij</button>
    `;

    const btnJump = document.getElementById('btnJumpQuickFeatures');
    if (btnJump) {
      btnJump.onclick = () => openQuickPreview(proj.folder);
    }

    thumbBackdrop.classList.add('is-open');
    document.body.classList.add('modal-open');
    const closeBtn = thumbBackdrop.querySelector('.modal-close');
    if (closeBtn) closeBtn.focus();
  }

  // Zamykanie kliknięciem w tło, przycisk zamykania lub klawisz Escape
  [quickBackdrop, thumbBackdrop].forEach((backdrop) => {
    if (!backdrop) return;
    backdrop.addEventListener('click', (e) => {
      if (e.target === backdrop || e.target.closest('[data-close-modal]')) {
        closeAllModals();
      }
    });
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && document.body.classList.contains('modal-open')) {
      closeAllModals();
    }
  });

  return {
    openQuickPreview,
    openThumbPreview,
    closeAllModals,
  };
}
