import { escapeHtml, formatDateShort, formatDuration } from './utils.js';

export function createProjectModal(indexData, onOpenInMediaViewer) {
  const modal = document.getElementById('projectDetailModal');
  const eyebrowEl = document.getElementById('projectModalEyebrow');
  const titleEl = document.getElementById('projectModalTitle');
  const bodyEl = document.getElementById('projectModalBody');
  const closeBtn = document.getElementById('projectModalCloseBtn');

  let currentProject = null;
  let projectAssets = [];
  let activeAssetIdx = 0;

  function stopStageMedia() {
    if (!bodyEl) return;
    bodyEl.querySelectorAll('video, audio').forEach((m) => {
      try {
        m.pause();
      } catch {}
    });
  }

  function renderStageAsset(asset) {
    if (!asset) return '';
    if (asset.mediaType === 'video') {
      const poster = asset.thumbnail ? `poster="${escapeHtml(asset.thumbnail)}"` : '';
      return `<video src="${escapeHtml(asset.url)}" ${poster} controls playsinline preload="metadata"></video>`;
    }
    if (asset.mediaType === 'audio') {
      return `
        ${asset.thumbnail ? `<img src="${escapeHtml(asset.thumbnail)}" alt="${escapeHtml(asset.title)}" />` : ''}
        <audio src="${escapeHtml(asset.url)}" controls preload="metadata"></audio>
      `;
    }
    if (asset.thumbnail) {
      return `<img src="${escapeHtml(asset.thumbnail)}" alt="${escapeHtml(asset.title)}" />`;
    }
    return `<div class="media-card__fallback-ext">.${escapeHtml(asset.ext.toUpperCase())}</div>`;
  }

  function render() {
    if (!currentProject || !bodyEl) return;
    stopStageMedia();

    const activeAsset = projectAssets[activeAssetIdx] || projectAssets[0];
    eyebrowEl.textContent = `${currentProject.sourceDir} · ${currentProject.fileCount} plików · ${currentProject.totalSizeFormatted}`;
    titleEl.textContent = currentProject.title;

    const fileRowsHtml = projectAssets
      .map((asset, idx) => {
        const isCurrent = idx === activeAssetIdx ? 'is-current' : '';
        const dur = asset.metadata?.duration ? ` · ${formatDuration(asset.metadata.duration)}` : '';
        const dims =
          asset.metadata?.width && asset.metadata?.height
            ? ` · ${asset.metadata.width}×${asset.metadata.height}`
            : asset.metadata?.pageCount
            ? ` · ${asset.metadata.pageCount} str.`
            : '';
        const thumbCell = asset.thumbnail
          ? `<img src="${escapeHtml(asset.thumbnail)}" alt="${escapeHtml(asset.title)}" loading="lazy" />`
          : `.${escapeHtml(asset.ext.toUpperCase())}`;

        return `
          <div class="project-file-row ${isCurrent}">
            <div class="project-file-row__thumb">${thumbCell}</div>
            <div class="project-file-row__info">
              <div class="project-file-row__name">${escapeHtml(asset.fileName)}</div>
              <div class="project-file-row__sub">${escapeHtml(asset.category)} · .${escapeHtml(asset.ext.toUpperCase())} · ${escapeHtml(asset.sizeFormatted)}${escapeHtml(dims)}${escapeHtml(dur)}</div>
            </div>
            <button type="button" class="card-action-btn" data-select-proj-asset="${idx}">Podgląd</button>
            <button type="button" class="card-action-btn project-file-row__hide-sm" data-fullscreen-proj-asset="${escapeHtml(asset.id)}">Pełny ekran</button>
          </div>
        `;
      })
      .join('');

    bodyEl.innerHTML = `
      <div class="project-summary-grid">
        <div class="project-active-stage">
          ${renderStageAsset(activeAsset)}
          ${
            activeAsset
              ? `
            <div class="controls-status">
              <span class="results-counter">
                Aktywny plik (${activeAssetIdx + 1}/${projectAssets.length}): <strong>${escapeHtml(activeAsset.fileName)}</strong>
              </span>
              <div class="sort-wrap">
                ${
                  projectAssets.length > 1
                    ? `<button type="button" class="icon-btn" data-proj-step="-1" aria-label="Poprzedni plik projektu">‹ Poprzedni</button>
                       <button type="button" class="icon-btn" data-proj-step="1" aria-label="Następny plik projektu">Następny ›</button>`
                    : ''
                }
                <button type="button" class="btn btn--primary" data-fullscreen-proj-asset="${escapeHtml(activeAsset.id)}">
                  Otwórz w Media Viewer
                </button>
              </div>
            </div>
          `
              : ''
          }
        </div>
        <div class="meta-table">
          <p class="hero-lead">${escapeHtml(currentProject.description)}</p>
          <div class="meta-row">
            <span class="meta-row__key">Katalog źródłowy</span>
            <span class="meta-row__val">${escapeHtml(currentProject.sourceDir)}</span>
          </div>
          <div class="meta-row">
            <span class="meta-row__key">Liczba zasobów</span>
            <span class="meta-row__val">${currentProject.fileCount}</span>
          </div>
          <div class="meta-row">
            <span class="meta-row__key">Łączny rozmiar</span>
            <span class="meta-row__val">${escapeHtml(currentProject.totalSizeFormatted)}</span>
          </div>
          <div class="meta-row">
            <span class="meta-row__key">Wykryte formaty</span>
            <span class="meta-row__val">${escapeHtml((currentProject.extensions || []).join(', '))}</span>
          </div>
          <div class="meta-row">
            <span class="meta-row__key">Kategorie</span>
            <span class="meta-row__val">${escapeHtml((currentProject.categories || []).join(', '))}</span>
          </div>
          <div class="meta-row">
            <span class="meta-row__key">Ostatnia modyfikacja</span>
            <span class="meta-row__val">${escapeHtml(formatDateShort(currentProject.lastModified))}</span>
          </div>
          <div class="hero-actions">
            <a class="btn btn--secondary" href="${escapeHtml(currentProject.repoDirUrl)}" target="_blank" rel="noopener noreferrer">
              Katalog w GitHub ↗
            </a>
            ${
              activeAsset
                ? `<a class="btn btn--ghost" href="${escapeHtml(activeAsset.url)}" download="${escapeHtml(activeAsset.fileName)}">Pobierz bieżący plik</a>`
                : ''
            }
          </div>
        </div>
      </div>

      <div>
        <h3 class="customizer-group__title">WSZYSTKIE PLIKI W PROJEKCIE (${projectAssets.length})</h3>
        <div class="project-file-list">
          ${fileRowsHtml}
        </div>
      </div>
    `;
  }

  function openById(projectId) {
    const proj = (indexData.projects || []).find((p) => p.id === projectId);
    if (!proj) return;
    currentProject = proj;
    const itemMap = new Map((indexData.items || []).map((i) => [i.id, i]));
    projectAssets = (proj.assetIds || []).map((id) => itemMap.get(id)).filter(Boolean);
    activeAssetIdx = 0;

    modal.classList.add('is-open');
    modal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    render();
  }

  function close() {
    if (!modal.classList.contains('is-open')) return;
    stopStageMedia();
    modal.classList.remove('is-open');
    modal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  }

  if (closeBtn) {
    closeBtn.addEventListener('click', close);
  }

  if (modal) {
    modal.addEventListener('click', (e) => {
      if (e.target === modal) close();

      const selBtn = e.target.closest('[data-select-proj-asset]');
      if (selBtn) {
        activeAssetIdx = Number(selBtn.getAttribute('data-select-proj-asset')) || 0;
        render();
        return;
      }

      const stepBtn = e.target.closest('[data-proj-step]');
      if (stepBtn && projectAssets.length) {
        const delta = Number(stepBtn.getAttribute('data-proj-step')) || 0;
        activeAssetIdx = (activeAssetIdx + delta + projectAssets.length) % projectAssets.length;
        render();
        return;
      }

      const fsAssetBtn = e.target.closest('[data-fullscreen-proj-asset]');
      if (fsAssetBtn) {
        const assetId = fsAssetBtn.getAttribute('data-fullscreen-proj-asset');
        close();
        onOpenInMediaViewer(assetId, projectAssets);
      }
    });
  }

  window.addEventListener('keydown', (e) => {
    if (!modal?.classList.contains('is-open')) return;
    if (e.key === 'Escape') close();
  });

  return {
    openById,
    close,
  };
}
