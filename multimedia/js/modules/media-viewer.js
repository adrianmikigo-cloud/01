import {
  escapeHtml,
  formatDateShort,
  formatDuration,
  renderMarkdownToSafeHtml,
} from './utils.js';

const BROWSER_IMAGE_EXTS = new Set(['jpg', 'jpeg', 'png', 'webp', 'gif', 'svg', 'avif', 'bmp']);
const BROWSER_VIDEO_EXTS = new Set(['mp4', 'webm', 'm4v', 'mov']);
const BROWSER_AUDIO_EXTS = new Set(['mp3', 'wav', 'ogg', 'm4a', 'flac']);

export function createMediaViewer(getContextItems) {
  const modal = document.getElementById('mediaViewerModal');
  const stageEl = document.getElementById('viewerStage');
  const sidebarEl = document.getElementById('viewerSidebar');
  const eyebrowEl = document.getElementById('viewerEyebrow');
  const titleEl = document.getElementById('viewerTitle');
  const zoomBtn = document.getElementById('viewerZoomBtn');
  const fsBtn = document.getElementById('viewerFullscreenBtn');
  const closeBtn = document.getElementById('viewerCloseBtn');

  let currentList = [];
  let currentIndex = 0;
  let zoomLevel = 1;
  let activeAudioCleanup = null;

  function cleanupStageMedia() {
    if (activeAudioCleanup) {
      activeAudioCleanup();
      activeAudioCleanup = null;
    }
    if (stageEl) {
      stageEl.querySelectorAll('video, audio').forEach((el) => {
        try {
          el.pause();
          el.removeAttribute('src');
          el.load();
        } catch {}
      });
    }
  }

  function drawAudioWaveform(canvas, peaks, progressRatio = 0) {
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const dpr = window.devicePixelRatio || 1;
    const rect = canvas.getBoundingClientRect();
    const w = Math.max(260, Math.floor(rect.width || 520));
    const h = Math.max(90, Math.floor(rect.height || 120));
    if (canvas.width !== w * dpr || canvas.height !== h * dpr) {
      canvas.width = w * dpr;
      canvas.height = h * dpr;
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);

    const styles = getComputedStyle(document.documentElement);
    const accent = styles.getPropertyValue('--accent').trim() || '#6366f1';
    const muted = styles.getPropertyValue('--border-strong').trim() || 'rgba(148,163,184,0.35)';

    const pts = Array.isArray(peaks) && peaks.length ? peaks : Array.from({ length: 48 }, (_, i) => 0.25 + 0.5 * Math.abs(Math.sin(i * 0.35)));
    const n = pts.length;
    const padX = 16;
    const availW = w - padX * 2;
    const step = availW / n;
    const barW = Math.max(2.5, step * 0.62);
    const midY = h / 2;
    const maxHalf = h * 0.4;

    for (let i = 0; i < n; i += 1) {
      const ratio = i / n;
      const amp = Math.max(0.08, Math.min(1, Number(pts[i]) || 0.2));
      const bh = Math.max(3, amp * maxHalf);
      const x = padX + i * step;
      ctx.fillStyle = ratio <= progressRatio ? accent : muted;
      ctx.beginPath();
      ctx.roundRect(x, midY - bh, barW, bh * 2, 2);
      ctx.fill();
    }
  }

  async function renderCurrentItem() {
    cleanupStageMedia();
    zoomLevel = 1;
    const item = currentList[currentIndex];
    if (!item || !stageEl || !sidebarEl) return;

    const ext = item.ext.toLowerCase();
    eyebrowEl.textContent = `${item.category} · ${item.ext.toUpperCase()} · ${currentIndex + 1} / ${currentList.length}`;
    titleEl.textContent = item.fileName;

    const isImage = item.mediaType === 'image' && BROWSER_IMAGE_EXTS.has(ext);
    const isVideo = item.mediaType === 'video' && BROWSER_VIDEO_EXTS.has(ext);
    const isAudio = item.mediaType === 'audio' && BROWSER_AUDIO_EXTS.has(ext);
    const isPdf = ext === 'pdf';
    const isTextDoc = ext === 'md' || ext === 'txt';

    if (zoomBtn) {
      zoomBtn.hidden = !isImage;
      zoomBtn.textContent = '1×';
    }

    const navArrowsHtml =
      currentList.length > 1
        ? `
          <button type="button" class="viewer-nav-prev" data-viewer-nav="-1" aria-label="Poprzedni plik">‹</button>
          <button type="button" class="viewer-nav-next" data-viewer-nav="1" aria-label="Następny plik">›</button>
        `
        : '';

    if (isImage) {
      stageEl.innerHTML = `
        ${navArrowsHtml}
        <img id="viewerMainImage" class="viewer-stage__img" src="${escapeHtml(item.url)}" alt="${escapeHtml(item.title)}" />
      `;
      const imgEl = document.getElementById('viewerMainImage');
      if (imgEl) {
        imgEl.addEventListener('click', () => cycleZoom());
      }
    } else if (isVideo) {
      const posterAttr = item.thumbnail ? `poster="${escapeHtml(item.thumbnail)}"` : '';
      stageEl.innerHTML = `
        ${navArrowsHtml}
        <video id="viewerMainVideo" class="viewer-stage__video" src="${escapeHtml(item.url)}" ${posterAttr} controls playsinline preload="metadata"></video>
      `;
    } else if (isAudio) {
      const totalDur = item.metadata?.duration ? formatDuration(item.metadata.duration) : '0:00';
      stageEl.innerHTML = `
        ${navArrowsHtml}
        <div class="audio-deck">
          <div>
            <h3 class="audio-deck__title">${escapeHtml(item.title)}</h3>
            <p class="audio-deck__sub">${escapeHtml(item.relPath)} · ${escapeHtml(item.sizeFormatted)}</p>
          </div>
          <canvas id="audioWaveformCanvas" class="audio-waveform-canvas" aria-label="Wizualizacja fali dźwiękowej — kliknij, aby przewinąć"></canvas>
          <audio id="viewerMainAudio" src="${escapeHtml(item.url)}" preload="metadata"></audio>
          <div class="audio-controls-row">
            <button type="button" class="btn btn--primary" id="audioPlayPauseBtn">Odtwórz</button>
            <span class="audio-time" id="audioCurrentTime">0:00</span>
            <input type="range" class="audio-timeline" id="audioTimeline" min="0" max="1000" value="0" aria-label="Oś czasu utworu" />
            <span class="audio-time" id="audioTotalTime">${escapeHtml(totalDur)}</span>
            <div class="audio-volume-wrap">
              <label for="audioVolume" class="audio-time">Głośność</label>
              <input type="range" class="audio-volume" id="audioVolume" min="0" max="1" step="0.02" value="0.9" />
            </div>
          </div>
        </div>
      `;
      setupAudioDeck(item);
    } else if (isPdf) {
      stageEl.innerHTML = `
        ${navArrowsHtml}
        <iframe class="doc-pdf-frame" src="${escapeHtml(item.url)}" title="${escapeHtml(item.fileName)}"></iframe>
      `;
    } else if (isTextDoc) {
      stageEl.innerHTML = `
        ${navArrowsHtml}
        <div class="doc-markdown-reader" id="docMarkdownReader">Wczytywanie dokumentu…</div>
      `;
      try {
        const res = await fetch(item.url);
        const text = res.ok ? await res.text() : 'Nie udało się pobrać treści dokumentu.';
        const readerEl = document.getElementById('docMarkdownReader');
        if (readerEl) {
          readerEl.innerHTML = renderMarkdownToSafeHtml(text);
        }
      } catch {
        const readerEl = document.getElementById('docMarkdownReader');
        if (readerEl) {
          readerEl.textContent = 'Podgląd niedostępny w trybie offline — otwórz oryginalny plik poniżej.';
        }
      }
    } else {
      // PSD, AI, 3D (GLB/GLTF/OBJ/STL/BLEND), DOCX, PPTX i inne formaty — uczciwy panel informacyjny + kompozytowy podgląd jeśli wygenerowano
      const previewHtml = item.thumbnail
        ? `<img class="unsupported-panel__preview" src="${escapeHtml(item.thumbnail)}" alt="Wygenerowany podgląd ${escapeHtml(item.title)}" />`
        : '';
      stageEl.innerHTML = `
        ${navArrowsHtml}
        <div class="unsupported-panel">
          <span class="media-card__fallback-ext">.${escapeHtml(item.ext.toUpperCase())}</span>
          ${previewHtml}
          <h3 class="empty-state__title">${escapeHtml(item.fileName)}</h3>
          <p class="empty-state__desc">
            ${
              item.thumbnail
                ? 'Wyświetlono wygenerowany kompozytowy podgląd pliku produkcyjnego. Pobierz oryginał, aby otworzyć wszystkie warstwy w aplikacji natywnej.'
                : 'Ten format pliku nie jest natywnie odtwarzany bezpośrednio w przeglądarce. Skorzystaj z przycisków w panelu bocznym, aby otworzyć lub pobrać oryginalny plik z repozytorium.'
            }
          </p>
        </div>
      `;
    }

    renderSidebar(item);
  }

  function setupAudioDeck(item) {
    const audio = document.getElementById('viewerMainAudio');
    const playBtn = document.getElementById('audioPlayPauseBtn');
    const timeline = document.getElementById('audioTimeline');
    const curTimeEl = document.getElementById('audioCurrentTime');
    const totTimeEl = document.getElementById('audioTotalTime');
    const volEl = document.getElementById('audioVolume');
    const canvas = document.getElementById('audioWaveformCanvas');
    if (!audio || !playBtn || !timeline || !canvas) return;

    const peaks = item.metadata?.waveformPeaks || [];
    drawAudioWaveform(canvas, peaks, 0);

    const onResize = () => {
      const ratio = audio.duration ? audio.currentTime / audio.duration : 0;
      drawAudioWaveform(canvas, peaks, ratio);
    };
    window.addEventListener('resize', onResize);

    playBtn.addEventListener('click', async () => {
      if (audio.paused) {
        try {
          await audio.play();
          playBtn.textContent = 'Pauza';
        } catch {
          playBtn.textContent = 'Odtwórz';
        }
      } else {
        audio.pause();
        playBtn.textContent = 'Odtwórz';
      }
    });

    audio.addEventListener('loadedmetadata', () => {
      if (Number.isFinite(audio.duration) && totTimeEl) {
        totTimeEl.textContent = formatDuration(audio.duration);
      }
    });

    audio.addEventListener('timeupdate', () => {
      if (!Number.isFinite(audio.duration) || audio.duration <= 0) return;
      const ratio = audio.currentTime / audio.duration;
      timeline.value = String(Math.round(ratio * 1000));
      if (curTimeEl) curTimeEl.textContent = formatDuration(audio.currentTime);
      drawAudioWaveform(canvas, peaks, ratio);
    });

    audio.addEventListener('ended', () => {
      playBtn.textContent = 'Odtwórz';
      drawAudioWaveform(canvas, peaks, 1);
    });

    timeline.addEventListener('input', () => {
      if (!Number.isFinite(audio.duration) || audio.duration <= 0) return;
      const ratio = Number(timeline.value) / 1000;
      audio.currentTime = ratio * audio.duration;
      drawAudioWaveform(canvas, peaks, ratio);
    });

    canvas.addEventListener('click', (e) => {
      if (!Number.isFinite(audio.duration) || audio.duration <= 0) return;
      const rect = canvas.getBoundingClientRect();
      const ratio = Math.max(0, Math.min(1, (e.clientX - rect.left) / Math.max(1, rect.width)));
      audio.currentTime = ratio * audio.duration;
      drawAudioWaveform(canvas, peaks, ratio);
    });

    if (volEl) {
      audio.volume = Number(volEl.value);
      volEl.addEventListener('input', () => {
        audio.volume = Number(volEl.value);
      });
    }

    activeAudioCleanup = () => {
      window.removeEventListener('resize', onResize);
    };
  }

  function renderSidebar(item) {
    const meta = item.metadata || {};
    const rows = [
      ['Nazwa pliku', item.fileName],
      ['Projekt', item.projectTitle],
      ['Kategoria', item.category],
      ['Typ mediów', item.mediaType.toUpperCase()],
      ['Format', `.${item.ext.toUpperCase()}`],
      ['Rozmiar', item.sizeFormatted],
      ['Katalog źródłowy', item.dirPath],
      ['Ostatnia zmiana', formatDateShort(item.lastModified)],
    ];

    if (meta.width && meta.height) {
      rows.push(['Wymiary', `${meta.width} × ${meta.height} px`]);
    }
    if (meta.duration) {
      rows.push(['Czas trwania', formatDuration(meta.duration)]);
    }
    if (meta.pageCount) {
      rows.push(['Liczba stron', String(meta.pageCount)]);
    }
    if (meta.fps) {
      rows.push(['Klatkaż', `${meta.fps} fps`]);
    }
    if (meta.bitrateKbps) {
      rows.push(['Bitrate', `${meta.bitrateKbps} kb/s`]);
    }
    if (meta.sampleRate) {
      rows.push(['Próbkowanie', `${meta.sampleRate} Hz`]);
    }
    if (meta.wordCount) {
      rows.push(['Liczba słów', String(meta.wordCount)]);
    }
    rows.push(['Skrót SHA-1', item.sha1]);

    sidebarEl.innerHTML = `
      <div class="meta-table">
        ${rows
          .map(
            ([k, v]) => `
          <div class="meta-row">
            <span class="meta-row__key">${escapeHtml(k)}</span>
            <span class="meta-row__val">${escapeHtml(v)}</span>
          </div>
        `
          )
          .join('')}
      </div>
      <div class="viewer-sidebar__actions">
        <a class="btn btn--primary" href="${escapeHtml(item.url)}" download="${escapeHtml(item.fileName)}">
          Pobierz plik (${escapeHtml(item.sizeFormatted)})
        </a>
        <a class="btn btn--secondary" href="${escapeHtml(item.url)}" target="_blank" rel="noopener noreferrer">
          Otwórz oryginalny plik ↗
        </a>
        <button type="button" class="btn btn--ghost" data-open-project="${escapeHtml(item.projectId)}">
          Przejdź do projektu (${escapeHtml(item.projectTitle)})
        </button>
      </div>
    `;
  }

  function cycleZoom() {
    const imgEl = document.getElementById('viewerMainImage');
    if (!imgEl) return;
    zoomLevel = zoomLevel === 1 ? 2 : zoomLevel === 2 ? 3 : 1;
    imgEl.classList.remove('zoom-2x', 'zoom-3x');
    if (zoomLevel === 2) imgEl.classList.add('zoom-2x');
    if (zoomLevel === 3) imgEl.classList.add('zoom-3x');
    if (zoomBtn) zoomBtn.textContent = `${zoomLevel}×`;
  }

  function step(delta) {
    if (!currentList.length) return;
    currentIndex = (currentIndex + delta + currentList.length) % currentList.length;
    renderCurrentItem();
  }

  function openById(assetId, explicitList = null) {
    const pool = explicitList && explicitList.length ? explicitList : getContextItems();
    const idx = pool.findIndex((i) => i.id === assetId);
    if (idx === -1) return;
    currentList = pool;
    currentIndex = idx;
    modal.classList.add('is-open');
    modal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    renderCurrentItem();
  }

  function close() {
    if (!modal.classList.contains('is-open')) return;
    cleanupStageMedia();
    modal.classList.remove('is-open');
    modal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  }

  if (zoomBtn) {
    zoomBtn.addEventListener('click', cycleZoom);
  }

  if (fsBtn) {
    fsBtn.addEventListener('click', () => {
      const dialog = modal.querySelector('.viewer-dialog');
      if (!document.fullscreenElement && dialog?.requestFullscreen) {
        dialog.requestFullscreen().catch(() => {});
      } else if (document.fullscreenElement && document.exitFullscreen) {
        document.exitFullscreen().catch(() => {});
      }
    });
  }

  if (closeBtn) {
    closeBtn.addEventListener('click', close);
  }

  if (modal) {
    modal.addEventListener('click', (e) => {
      if (e.target === modal) close();
      const navBtn = e.target.closest('[data-viewer-nav]');
      if (navBtn) {
        step(Number(navBtn.getAttribute('data-viewer-nav')));
      }
    });
  }

  window.addEventListener('keydown', (e) => {
    if (!modal?.classList.contains('is-open')) return;
    if (e.key === 'Escape') close();
    if (e.key === 'ArrowLeft') step(-1);
    if (e.key === 'ArrowRight') step(1);
  });

  return {
    openById,
    close,
    isOpen: () => modal?.classList.contains('is-open'),
  };
}
