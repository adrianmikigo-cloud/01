/* ŁUKAS BIELON — interactive reference package */
(() => {
  'use strict';

  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => Array.from(root.querySelectorAll(selector));
  const escapeHtml = (value = '') => String(value)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  const formatBytes = (bytes) => {
    if (!Number.isFinite(bytes) || bytes <= 0) return '0 B';
    const units = ['B', 'KB', 'MB', 'GB'];
    let value = bytes; let index = 0;
    while (value >= 1024 && index < units.length - 1) { value /= 1024; index += 1; }
    return `${value >= 10 || index === 0 ? Math.round(value) : value.toFixed(1)} ${units[index]}`;
  };

  const topbar = $('.topbar');
  const onScroll = () => topbar?.classList.toggle('is-scrolled', window.scrollY > 24);
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  const menuToggle = $('#menu-toggle');
  const nav = $('#main-nav');
  menuToggle?.addEventListener('click', () => {
    const open = nav.classList.toggle('is-open');
    menuToggle.setAttribute('aria-expanded', String(open));
    menuToggle.textContent = open ? 'Zamknij' : 'Menu';
  });
  nav?.addEventListener('click', (event) => {
    if (event.target.closest('a')) {
      nav.classList.remove('is-open');
      menuToggle?.setAttribute('aria-expanded', 'false');
      if (menuToggle) menuToggle.textContent = 'Menu';
    }
  });

  const toast = document.createElement('div');
  toast.className = 'toast';
  toast.setAttribute('role', 'status');
  toast.setAttribute('aria-live', 'polite');
  document.body.appendChild(toast);
  let toastTimer;
  function showToast(message) {
    clearTimeout(toastTimer);
    toast.textContent = message;
    toast.classList.add('is-visible');
    toastTimer = setTimeout(() => toast.classList.remove('is-visible'), 2200);
  }

  async function copyText(text) {
    try {
      await navigator.clipboard.writeText(text);
      showToast('Skopiowano prompt do schowka');
    } catch {
      const area = document.createElement('textarea');
      area.value = text; area.style.position = 'fixed'; area.style.opacity = '0';
      document.body.appendChild(area); area.select();
      const ok = document.execCommand('copy'); area.remove();
      showToast(ok ? 'Skopiowano prompt do schowka' : 'Zaznacz i skopiuj prompt ręcznie');
    }
  }

  // A-G section cards
  const sectionData = [
    ['A', 'Front view', 'Twarz na wprost, neutralna mimika i studyjne światło.', 'master_front.png'],
    ['B', 'Side profile', 'Profil 90° z zachowaniem tej samej roboczej tożsamości.', 'side_profile.png'],
    ['C', 'Three-quarter', 'Widok 45° do kontroli proporcji i linii żuchwy.', 'three_quarter.png'],
    ['D', 'Full body', 'Cała sylwetka, ciężka atletyczna postura bez dodatków.', 'full_body.png'],
    ['E', 'Facial expressions', 'Neutral, half-smile, anger, exhaustion, joy, reflection.', 'expressions.png'],
    ['F', 'Action poses', 'Guard, jab-cross, footwork, clinch, ground defense, victory.', 'action_poses.png'],
    ['G', 'Clothing references', 'Training, casual i fight w neutralnych ubraniach bez logo.', 'clothing_refs.png'],
  ];
  const sectionGrid = $('#section-grid');
  if (sectionGrid) {
    sectionGrid.innerHTML = sectionData.map(([letter, title, desc, file]) => `
      <article class="section-card">
        <a class="section-card__media" href="03_CHARACTER_SHEET/reference_sheet/${file}" target="_blank" rel="noopener" data-lightbox data-title="${letter}. ${escapeHtml(title)}" data-caption="AI-assisted panel · identity not verified · source: ${file}" aria-label="Powiększ sekcję ${letter}: ${escapeHtml(title)}">
          <img src="assets/site/sections/${letter}.webp" alt="Sekcja ${letter}: ${escapeHtml(title)}" width="1000" height="1000" loading="lazy">
          <span class="section-card__letter" aria-hidden="true">${letter}</span>
        </a>
        <div class="section-card__body"><h3>${letter}. ${escapeHtml(title)}</h3><p>${escapeHtml(desc)}</p></div>
      </article>`).join('');
  }

  // Original sources with provenance from origin_manifest.json
  const originalsGrid = $('#originals-grid');
  if (originalsGrid) {
    const originalMeta = {
      R01: ['Tapology · fighter profile', 'Headshot 447 × 400 px. Kąt i aktualność niepotwierdzone.', 'https://www.tapology.com/fightcenter/fighters/497200-lukasz-bielon'],
      R02: ['Tapology · PRIME 12 bout', 'Bardzo mała miniatura 261 × 261 px. Tylko pomocniczo.', 'https://www.tapology.com/fightcenter/bouts/996708-prime-show-mma-12-damian-wazkag21-kubiszewski-vs-lukasz-bielon'],
      R03: ['Fansportu · PRIME 17', 'Zdjęcie walki 1920 × 1080 px z 13.06.2026. Identyfikacja osób wymagana.', 'https://fansportu.pl/2026/06/13/prime-17-jozwiak-przegral-pierwsza-walke-lukas-znokautowal-prezesa'],
      R04: ['SportoweFakty · YouTube', 'Miniatura 1200 × 675 px. Opis źródła wskazuje akcję Bielon–Jóźwiak.', 'https://sportowefakty.wp.pl/mma/1253924/wideo-z-polski-niesie-sie-po-calym-swiecie-miliony-wyswietlen'],
    };
    fetch('03_CHARACTER_SHEET/original_references/origin_manifest.json')
      .then((res) => { if (!res.ok) throw new Error(`HTTP ${res.status}`); return res.json(); })
      .then((manifest) => {
        originalsGrid.innerHTML = manifest.assets.map((asset) => {
          const meta = originalMeta[asset.id];
          if (!meta) return '';
          const [source, note, url] = meta;
          return `<article class="original-card">
            <a class="original-card__media" href="assets/site/originals/${asset.id}.jpg" target="_blank" rel="noopener" data-lightbox data-title="${asset.id} · ${escapeHtml(source)}" data-caption="Oryginalny plik źródłowy · bez modyfikacji · identity i prawa niepotwierdzone">
              <img src="assets/site/originals/${asset.id}.jpg" alt="Oryginalne zdjęcie ${asset.id}: ${escapeHtml(source)}" loading="lazy">
            </a>
            <div class="original-card__body">
              <span class="original-card__id">${asset.id} / ORIGINAL</span>
              <h3>${escapeHtml(source)}</h3>
              <p>${escapeHtml(note)}</p>
              <div class="original-card__meta"><span class="tag">${asset.pixel_size[0]}×${asset.pixel_size[1]}</span><span class="tag">${formatBytes(asset.bytes)}</span><span class="tag">UNVERIFIED</span></div>
              <div class="original-card__links"><a href="assets/site/originals/${asset.id}.jpg" download>Pobierz JPG</a><a href="${escapeHtml(url)}" target="_blank" rel="noopener">Źródło ↗</a></div>
            </div>
          </article>`;
        }).join('');
      })
      .catch(() => {
        originalsGrid.innerHTML = '<p class="empty">Nie udało się wczytać manifestu. Oryginały są dostępne w ORIGINAL_SOURCE_FILES.zip.</p>';
      });
  }

  // Image lightbox using native dialog
  const lightbox = $('#lightbox');
  const lightboxImage = $('#lightbox-image');
  const lightboxTitle = $('#lightbox-title');
  const lightboxCaption = $('#lightbox-caption');
  document.addEventListener('click', (event) => {
    const trigger = event.target.closest('[data-lightbox]');
    if (!trigger || !lightbox) return;
    event.preventDefault();
    lightboxImage.src = trigger.getAttribute('href');
    lightboxImage.alt = trigger.dataset.title || 'Powiększony obraz';
    lightboxTitle.textContent = trigger.dataset.title || '';
    lightboxCaption.textContent = trigger.dataset.caption || '';
    lightbox.showModal();
    document.body.classList.add('is-locked');
  });
  function closeLightbox() {
    if (!lightbox?.open) return;
    lightbox.close(); lightboxImage.src = ''; document.body.classList.remove('is-locked');
  }
  $('[data-close-lightbox]')?.addEventListener('click', closeLightbox);
  lightbox?.addEventListener('click', (event) => { if (event.target === lightbox) closeLightbox(); });
  lightbox?.addEventListener('close', () => { document.body.classList.remove('is-locked'); lightboxImage.src = ''; });

  // 30 Flow scenes
  const scenes = Array.isArray(window.BIELON_SCENES) ? window.BIELON_SCENES : [];
  const sceneGrid = $('#scene-grid');
  const sceneCount = $('#scene-count');
  const sceneEmpty = $('#scene-empty');
  const sceneSearch = $('#scene-search');
  const sceneFilters = $('#scene-filters');
  const sceneDialog = $('#scene-dialog');
  let activeSceneCategory = 'all';
  let activeScene = null;

  const categories = [];
  scenes.forEach((scene) => { if (!categories.includes(scene.category)) categories.push(scene.category); });
  if (sceneFilters) {
    sceneFilters.innerHTML = [
      `<button class="chip is-active" type="button" data-scene-category="all" aria-pressed="true">Wszystkie <span>${scenes.length}</span></button>`,
      ...categories.map((category) => {
        const count = scenes.filter((scene) => scene.category === category).length;
        return `<button class="chip" type="button" data-scene-category="${escapeHtml(category)}" aria-pressed="false">${escapeHtml(category.replace(/^[A-Z] — /, ''))} <span>${count}</span></button>`;
      }),
    ].join('');
  }

  function sceneMatches(scene, query) {
    if (activeSceneCategory !== 'all' && scene.category !== activeSceneCategory) return false;
    if (!query) return true;
    const haystack = [scene.title, scene.category, scene.environment, scene.camera, scene.expression, scene.movement, scene.wardrobe, scene.duration, scene.lens].join(' ').toLowerCase();
    return haystack.includes(query.toLowerCase());
  }

  function renderScenes() {
    if (!sceneGrid) return;
    const query = sceneSearch?.value.trim() || '';
    const filtered = scenes.filter((scene) => sceneMatches(scene, query));
    if (sceneCount) sceneCount.textContent = `${filtered.length} / ${scenes.length} scen · prompty i storyboardi`;
    if (sceneEmpty) sceneEmpty.hidden = filtered.length > 0;
    sceneGrid.innerHTML = filtered.map((scene) => `
      <article class="scene-card">
        <div class="scene-card__top"><span>SCENE ${String(scene.id).padStart(2, '0')}</span><span>${escapeHtml(scene.duration)} · ${escapeHtml(scene.aspect)}</span></div>
        <h3>${escapeHtml(scene.title)}</h3>
        <p>${escapeHtml(scene.category)} · ${escapeHtml(scene.lens)}<br>${escapeHtml(scene.camera)}</p>
        <div class="scene-card__meta"><span class="tag">${escapeHtml(scene.expression)}</span><span class="tag">${escapeHtml(scene.wardrobe.split(',')[0])}</span></div>
        <div class="scene-card__actions"><button class="button button--primary" type="button" data-open-scene="${scene.id}">Zobacz prompt</button><a class="button button--ghost" href="06_STORYBOARD/storyboard/scene_${String(scene.id).padStart(2, '0')}.txt" target="_blank" rel="noopener">Storyboard ↗</a></div>
      </article>`).join('');
  }

  function openScene(id) {
    const scene = scenes.find((item) => item.id === Number(id));
    if (!scene || !sceneDialog) return;
    activeScene = scene;
    $('#scene-dialog-category').textContent = `SCENE ${String(scene.id).padStart(2, '0')} · ${scene.category}`;
    $('#scene-dialog-title').textContent = scene.title;
    $('#scene-dialog-meta').innerHTML = [scene.duration, scene.aspect, scene.lens, scene.environment, scene.expression].map((value) => `<span class="tag">${escapeHtml(value)}</span>`).join('');
    $('#scene-dialog-prompt').textContent = scene.prompt;
    $('#storyboard-link').href = `06_STORYBOARD/storyboard/scene_${String(scene.id).padStart(2, '0')}.txt`;
    sceneDialog.showModal();
    document.body.classList.add('is-locked');
  }

  function closeScene() {
    if (!sceneDialog?.open) return;
    sceneDialog.close(); document.body.classList.remove('is-locked'); activeScene = null;
  }

  sceneGrid?.addEventListener('click', (event) => {
    const button = event.target.closest('[data-open-scene]');
    if (button) openScene(button.dataset.openScene);
  });
  sceneFilters?.addEventListener('click', (event) => {
    const button = event.target.closest('[data-scene-category]');
    if (!button) return;
    activeSceneCategory = button.dataset.sceneCategory;
    $$('[data-scene-category]', sceneFilters).forEach((chip) => {
      const active = chip === button;
      chip.classList.toggle('is-active', active);
      chip.setAttribute('aria-pressed', String(active));
    });
    renderScenes();
  });
  sceneSearch?.addEventListener('input', renderScenes);
  $('[data-close-scene]')?.addEventListener('click', closeScene);
  sceneDialog?.addEventListener('click', (event) => { if (event.target === sceneDialog) closeScene(); });
  sceneDialog?.addEventListener('close', () => { document.body.classList.remove('is-locked'); });
  $('#copy-prompt')?.addEventListener('click', () => { if (activeScene) copyText(activeScene.prompt); });
  $('#download-prompt')?.addEventListener('click', () => {
    if (!activeScene) return;
    const blob = new Blob([activeScene.prompt], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `scene_${String(activeScene.id).padStart(2, '0')}_prompt.txt`;
    document.body.appendChild(link); link.click(); link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    showToast('Pobrano prompt sceny');
  });
  renderScenes();

  // Complete file browser
  const fileList = $('#file-list');
  const fileCount = $('#file-count');
  const fileSearch = $('#file-search');
  let files = [];
  function renderFiles() {
    if (!fileList) return;
    const query = fileSearch?.value.trim().toLowerCase() || '';
    const filtered = files.filter((file) => !query || file.path.toLowerCase().includes(query));
    const totalBytes = filtered.reduce((sum, file) => sum + file.size, 0);
    if (fileCount) fileCount.textContent = `${filtered.length} / ${files.length} plików · ${formatBytes(totalBytes)}`;
    fileList.innerHTML = filtered.length ? filtered.map((file) => `
      <div class="file-row">
        <span class="file-row__path"><a href="${escapeHtml(file.path)}" target="_blank" rel="noopener" title="${escapeHtml(file.path)}">${escapeHtml(file.path)}</a></span>
        <span class="file-row__size">${formatBytes(file.size)}</span>
        <a class="file-row__download" href="${escapeHtml(file.path)}" download>Pobierz ↓</a>
      </div>`).join('') : '<p class="empty">Brak plików pasujących do wyszukiwania.</p>';
  }
  if (fileList) {
    fetch('assets/site/files.json')
      .then((res) => { if (!res.ok) throw new Error(`HTTP ${res.status}`); return res.json(); })
      .then((payload) => { files = payload; renderFiles(); })
      .catch(() => { fileList.innerHTML = '<p class="empty">Nie udało się wczytać indeksu. Pobierz kompletny pakiet ZIP powyżej.</p>'; });
  }
  fileSearch?.addEventListener('input', renderFiles);

  // Show package size when browser supports HEAD
  fetch('PRIME_MMA_LUKASZ_BIELON_COMPLETE.zip', { method: 'HEAD' })
    .then((res) => {
      const bytes = Number(res.headers.get('content-length'));
      if (res.ok && bytes > 0) $$('[data-package-size]').forEach((el) => { el.textContent = formatBytes(bytes); });
    })
    .catch(() => {});
})();
