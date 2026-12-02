import { escapeHtml, formatDateShort, formatDuration } from './utils.js';

function matchesSearch(targetStrings, query) {
  if (!query) return true;
  const tokens = query.toLowerCase().split(/\s+/).filter(Boolean);
  const hay = targetStrings.join(' ').toLowerCase();
  return tokens.every((tok) => hay.includes(tok));
}

export function filterAndSortEntries(indexData, filterState) {
  const { viewMode, query, typeFilter, category, sortBy } = filterState;

  if (viewMode === 'projects') {
    const filtered = (indexData.projects || []).filter((proj) => {
      if (typeFilter !== 'all' && !(proj.filterGroups || []).includes(typeFilter)) {
        return false;
      }
      if (category !== 'ALL' && !(proj.categories || []).includes(category)) {
        return false;
      }
      if (query) {
        const projectAssets = (indexData.items || []).filter((i) => i.projectId === proj.id);
        const searchFields = [
          proj.title,
          proj.sourceDir,
          proj.description,
          ...(proj.categories || []),
          ...(proj.extensions || []),
          ...(proj.mediaTypes || []),
          ...projectAssets.map((a) => `${a.fileName} ${a.title}`),
        ];
        if (!matchesSearch(searchFields, query)) return false;
      }
      return true;
    });

    return sortEntries(filtered, sortBy, true);
  }

  const filteredItems = (indexData.items || []).filter((item) => {
    if (typeFilter !== 'all' && !(item.filterGroups || []).includes(typeFilter)) {
      return false;
    }
    if (category !== 'ALL' && item.category !== category) {
      return false;
    }
    if (query) {
      const searchFields = [
        item.title,
        item.fileName,
        item.relPath,
        item.dirPath,
        item.projectTitle,
        item.ext,
        item.category,
        item.mediaType,
      ];
      if (!matchesSearch(searchFields, query)) return false;
    }
    return true;
  });

  return sortEntries(filteredItems, sortBy, false);
}

function sortEntries(list, sortBy, isProject) {
  const arr = [...list];
  arr.sort((a, b) => {
    const sizeA = isProject ? a.totalBytes : a.sizeBytes;
    const sizeB = isProject ? b.totalBytes : b.sizeBytes;
    const dateA = String(a.lastModified || '');
    const dateB = String(b.lastModified || '');
    const nameA = String(a.title || '');
    const nameB = String(b.title || '');

    switch (sortBy) {
      case 'oldest':
        return dateA.localeCompare(dateB) || nameA.localeCompare(nameB);
      case 'alpha':
        return nameA.localeCompare(nameB, 'pl');
      case 'largest':
        return sizeB - sizeA || nameA.localeCompare(nameB);
      case 'smallest':
        return sizeA - sizeB || nameA.localeCompare(nameB);
      case 'newest':
      default:
        return dateB.localeCompare(dateA) || nameA.localeCompare(nameB);
    }
  });
  return arr;
}

function renderPlayOverlay(mediaType) {
  if (mediaType !== 'video' && mediaType !== 'audio') return '';
  const icon =
    mediaType === 'video'
      ? '<polygon points="10,7 20,12 10,17" fill="currentColor"></polygon>'
      : '<path d="M9 18V6l10-2v12" stroke="currentColor" stroke-width="2" fill="none"/><circle cx="6" cy="18" r="3" fill="currentColor"/><circle cx="16" cy="16" r="3" fill="currentColor"/>';
  return `
    <div class="media-card__play-indicator" aria-hidden="true">
      <div class="media-card__play-circle">
        <svg width="22" height="22" viewBox="0 0 24 24">${icon}</svg>
      </div>
    </div>
  `;
}

function renderVisualContent(thumbUrl, ext, title, mediaType, extraExcerpt = '') {
  if (thumbUrl) {
    const containClass = ext === 'svg' ? 'media-card__thumb--contain' : '';
    return `<img class="media-card__thumb ${containClass}" src="${escapeHtml(thumbUrl)}" alt="${escapeHtml(title)}" loading="lazy" decoding="async" />`;
  }
  return `
    <div class="media-card__fallback">
      <span class="media-card__fallback-ext">.${escapeHtml(String(ext || mediaType).toUpperCase())}</span>
      ${extraExcerpt ? `<span class="media-card__fallback-excerpt">${escapeHtml(extraExcerpt)}</span>` : ''}
    </div>
  `;
}

export function renderGallery({
  stageEl,
  emptyEl,
  counterEl,
  clearBtnEl,
  indexData,
  filterState,
  activeLayoutId,
}) {
  const entries = filterAndSortEntries(indexData, filterState);
  const isDefaultFilters =
    !filterState.query &&
    filterState.typeFilter === 'all' &&
    filterState.category === 'ALL' &&
    filterState.sortBy === 'newest';

  if (clearBtnEl) {
    clearBtnEl.hidden = isDefaultFilters;
  }

  const totalPool =
    filterState.viewMode === 'projects'
      ? (indexData.projects || []).length
      : (indexData.items || []).length;
  const noun = filterState.viewMode === 'projects' ? 'projektów' : 'plików multimedialnych';

  if (counterEl) {
    counterEl.innerHTML = `Wyświetlono <strong>${entries.length}</strong> z ${totalPool} ${noun}`;
  }

  if (!entries.length) {
    stageEl.innerHTML = '';
    if (emptyEl) emptyEl.hidden = false;
    return [];
  }

  if (emptyEl) emptyEl.hidden = true;
  const itemsById = new Map((indexData.items || []).map((i) => [i.id, i]));

  if (filterState.viewMode === 'projects') {
    stageEl.innerHTML = entries
      .map((proj, idx) => {
        const editorialIdx =
          activeLayoutId === 'editorial-magazine'
            ? `<span>#${String(idx + 1).padStart(2, '0')} · ${escapeHtml(proj.primaryCategory)}</span>`
            : `<span>${escapeHtml(proj.primaryCategory)}</span>`;

        let inlineStripHtml = '';
        if (activeLayoutId === 'large-showcase') {
          const sampleAssets = (proj.assetIds || [])
            .slice(0, 6)
            .map((id) => itemsById.get(id))
            .filter(Boolean);
          inlineStripHtml = `
            <div class="inline-asset-strip" aria-label="Podgląd plików projektu">
              ${sampleAssets
                .map((asset) =>
                  asset.thumbnail
                    ? `<button type="button" class="inline-asset-thumb" data-open-asset="${escapeHtml(asset.id)}" title="${escapeHtml(asset.fileName)}"><img src="${escapeHtml(asset.thumbnail)}" alt="${escapeHtml(asset.title)}" loading="lazy" /></button>`
                    : `<button type="button" class="inline-asset-thumb" data-open-asset="${escapeHtml(asset.id)}" title="${escapeHtml(asset.fileName)}">.${escapeHtml(asset.ext.toUpperCase())}</button>`
                )
                .join('')}
            </div>
          `;
        }

        return `
          <article class="media-card" data-reveal-card="true" data-project-card="${escapeHtml(proj.id)}">
            <div class="media-card__visual" role="button" tabindex="0" data-open-project="${escapeHtml(proj.id)}" aria-label="Otwórz projekt ${escapeHtml(proj.title)}">
              ${renderVisualContent(proj.coverThumbnail, proj.coverExt, proj.title, proj.coverMediaType)}
              <div class="media-card__badges">
                <span class="badge">${proj.fileCount} ${proj.fileCount === 1 ? 'PLIK' : 'PLIKÓW'}</span>
                <span class="badge">${escapeHtml((proj.extensions || []).slice(0, 3).join(' · '))}</span>
              </div>
              ${renderPlayOverlay(proj.coverMediaType)}
            </div>
            <div class="media-card__body">
              <div class="media-card__meta-top">
                ${editorialIdx}
                <span class="media-card__dir" title="${escapeHtml(proj.sourceDir)}">${escapeHtml(proj.sourceDir)}</span>
              </div>
              <h2 class="media-card__title">
                <a href="#project-${escapeHtml(proj.id)}" data-open-project="${escapeHtml(proj.id)}">${escapeHtml(proj.title)}</a>
              </h2>
              <p class="media-card__desc">${escapeHtml(proj.description)}</p>
              <div class="media-card__tags">
                ${(proj.categories || [])
                  .map((c) => `<span class="tag-pill">${escapeHtml(c)}</span>`)
                  .join('')}
              </div>
              ${inlineStripHtml}
              <div class="media-card__footer">
                <span class="media-card__stats">${escapeHtml(proj.totalSizeFormatted)} · ${escapeHtml(formatDateShort(proj.lastModified))}</span>
                <button type="button" class="card-action-btn" data-open-project="${escapeHtml(proj.id)}">
                  Szczegóły projektu
                </button>
              </div>
            </div>
          </article>
        `;
      })
      .join('');
    return entries;
  }

  // Individual Assets View
  stageEl.innerHTML = entries
    .map((item, idx) => {
      const dur = item.metadata?.duration ? formatDuration(item.metadata.duration) : '';
      const dims =
        item.metadata?.width && item.metadata?.height
          ? `${item.metadata.width}×${item.metadata.height}`
          : item.metadata?.pageCount
          ? `${item.metadata.pageCount} str.`
          : '';
      const rightBadge = dur || dims || item.sizeFormatted;
      const excerpt = item.metadata?.documentHeading || item.metadata?.excerpt || '';
      const editorialPrefix =
        activeLayoutId === 'editorial-magazine' ? `#${String(idx + 1).padStart(2, '0')} · ` : '';

      return `
        <article class="media-card" data-reveal-card="true" data-asset-card="${escapeHtml(item.id)}">
          <div class="media-card__visual" role="button" tabindex="0" data-open-asset="${escapeHtml(item.id)}" aria-label="Podgląd pliku ${escapeHtml(item.fileName)}">
            ${renderVisualContent(item.thumbnail, item.ext, item.title, item.mediaType, excerpt)}
            <div class="media-card__badges">
              <span class="badge">${escapeHtml(item.ext.toUpperCase())}</span>
              <span class="badge">${escapeHtml(rightBadge)}</span>
            </div>
            ${renderPlayOverlay(item.mediaType)}
          </div>
          <div class="media-card__body">
            <div class="media-card__meta-top">
              <span>${escapeHtml(editorialPrefix + item.category)}</span>
              <span class="media-card__dir" title="${escapeHtml(item.dirPath)}">${escapeHtml(item.dirPath)}</span>
            </div>
            <h2 class="media-card__title">
              <a href="${escapeHtml(item.url)}" data-open-asset="${escapeHtml(item.id)}">${escapeHtml(item.title)}</a>
            </h2>
            <p class="media-card__desc">${escapeHtml(excerpt || `Plik ${item.fileName} w projekcie ${item.projectTitle}.`)}</p>
            <div class="media-card__tags">
              <span class="tag-pill">${escapeHtml(item.mediaType.toUpperCase())}</span>
              <span class="tag-pill">${escapeHtml(item.sizeFormatted)}</span>
              ${dims ? `<span class="tag-pill">${escapeHtml(dims)}</span>` : ''}
            </div>
            <div class="media-card__footer">
              <span class="media-card__stats">${escapeHtml(formatDateShort(item.lastModified))}</span>
              <div class="sort-wrap">
                <button type="button" class="card-action-btn" data-open-project="${escapeHtml(item.projectId)}" title="Otwórz projekt macierzysty">
                  Projekt
                </button>
                <button type="button" class="card-action-btn" data-open-asset="${escapeHtml(item.id)}">
                  Otwórz
                </button>
              </div>
            </div>
          </div>
        </article>
      `;
    })
    .join('');

  return entries;
}
