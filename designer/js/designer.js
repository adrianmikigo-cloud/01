(() => {
  'use strict';

  const DATA_URL = 'data/projects.json';
  const grid = document.getElementById('workGrid');
  const chips = document.getElementById('chips');
  const empty = document.getElementById('workEmpty');
  const dialog = document.getElementById('projectDialog');
  const dialogArt = document.getElementById('dialogArt');
  const dialogMeta = document.getElementById('dialogMeta');
  const dialogTitle = document.getElementById('dialogTitle');
  const dialogSummary = document.getElementById('dialogSummary');
  const dialogDescription = document.getElementById('dialogDescription');
  const dialogTags = document.getElementById('dialogTags');
  const dialogClose = document.getElementById('dialogClose');
  const themeToggle = document.getElementById('themeToggle');
  const navToggle = document.getElementById('navToggle');
  const nav = document.getElementById('siteNav');
  const header = document.querySelector('.site-header');

  const esc = (value) => String(value ?? '').replace(/[&<>"']/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));

  let projects = [];
  let active = 'Wszystkie';
  let revealed = new WeakSet();

  function syncThemeButton() {
    const light = document.documentElement.dataset.theme === 'light';
    themeToggle.setAttribute('aria-pressed', String(light));
    themeToggle.setAttribute('aria-label', light ? 'Przełącz na ciemny motyw' : 'Przełącz na jasny motyw');
  }
  syncThemeButton();

  function disciplines() {
    return ['Wszystkie', ...new Set(projects.map((project) => project.discipline))];
  }

  function visibleProjects() {
    return active === 'Wszystkie' ? projects : projects.filter((project) => project.discipline === active);
  }

  function renderChips() {
    chips.innerHTML = disciplines().map((name) => (
      `<button class="chip" type="button" data-discipline="${esc(name)}" aria-pressed="${name === active}">${esc(name)}</button>`
    )).join('');
  }

  function cardMarkup(project) {
    const [p1, p2, p3] = project.palette;
    return `<li>
      <article class="work-card">
        <div class="work-card__art" style="--p1:${esc(p1)};--p2:${esc(p2)};--p3:${esc(p3)}" aria-hidden="true">
          ${project.image ? `<img class="work-card__img" src="${esc(project.image)}" alt="" loading="lazy" decoding="async">` : ''}
        </div>
        <span class="work-card__num">${esc(project.number)}</span>
        <div class="work-card__body">
          <h3>${esc(project.title)}</h3>
          <div class="work-card__meta"><span>${esc(project.discipline)}</span><span>${esc(project.year)}</span></div>
          <span class="work-card__tag">${esc(project.client)}</span>
        </div>
        <button class="work-card__link" type="button" data-project="${esc(project.id)}" aria-label="Otwórz projekt: ${esc(project.title)}"></button>
      </article>
    </li>`;
  }

  function render() {
    const list = visibleProjects();
    grid.innerHTML = list.map(cardMarkup).join('');
    grid.hidden = list.length === 0;
    empty.hidden = list.length > 0;
    list.forEach((project) => {
      const link = grid.querySelector(`[data-project="${project.id}"]`);
      const card = link ? link.closest('.work-card') : null;
      if (card) reveal(card);
    });
  }

  function reveal(node) {
    if (revealed.has(node) || !('IntersectionObserver' in window)) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    node.classList.add('reveal');
    revealed.add(node);
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.disconnect();
        }
      });
    }, { threshold: 0.12 });
    observer.observe(node);
  }

  function openProject(project) {
    const [p1, p2, p3] = project.palette;
    dialogArt.style.setProperty('--p1', p1);
    dialogArt.style.setProperty('--p2', p2);
    dialogArt.style.setProperty('--p3', p3);
    dialogArt.innerHTML = `${project.image ? `<img class="project-dialog__img" src="${esc(project.image)}" alt="" decoding="async">` : ''}<span>${esc(project.number)}</span>`;
    dialogMeta.textContent = `${project.discipline} · ${project.year} · ${project.client}`;
    dialogTitle.textContent = project.title;
    dialogSummary.textContent = project.summary;
    dialogDescription.textContent = project.description;
    dialogTags.innerHTML = project.tags.map((tag) => `<li>${esc(tag)}</li>`).join('');
    if (typeof dialog.showModal === 'function') dialog.showModal();
    else dialog.setAttribute('open', '');
  }

  function closeProject() {
    if (typeof dialog.close === 'function') dialog.close();
    else dialog.removeAttribute('open');
  }

  async function load() {
    try {
      const response = await fetch(DATA_URL);
      if (!response.ok) throw new Error('projects.json');
      projects = await response.json();
      renderChips();
      render();
    } catch {
      grid.innerHTML = '';
      grid.hidden = true;
      empty.textContent = 'Nie udało się wczytać projektów.';
      empty.hidden = false;
    }
  }

  chips.addEventListener('click', (event) => {
    const button = event.target.closest('[data-discipline]');
    if (!button) return;
    active = button.dataset.discipline;
    [...chips.children].forEach((chip) => chip.setAttribute('aria-pressed', String(chip === button)));
    render();
  });

  grid.addEventListener('error', (event) => {
    if (event.target.matches('.work-card__img')) event.target.remove();
  }, true);

  dialogArt.addEventListener('error', (event) => {
    if (event.target.matches('.project-dialog__img')) event.target.remove();
  }, true);

  grid.addEventListener('click', (event) => {
    const card = event.target.closest('[data-project]');
    if (!card) return;
    const project = projects.find((item) => item.id === card.dataset.project);
    if (project) openProject(project);
  });

  dialogClose.addEventListener('click', closeProject);
  dialog.addEventListener('click', (event) => {
    if (event.target === dialog) closeProject();
  });

  themeToggle.addEventListener('click', () => {
    const root = document.documentElement;
    const next = root.dataset.theme === 'dark' ? 'light' : 'dark';
    root.dataset.theme = next;
    syncThemeButton();
    try { localStorage.setItem('designer-theme', next); } catch { /* prywatny tryb */ }
  });

  navToggle.addEventListener('click', () => {
    const open = nav.classList.toggle('is-open');
    navToggle.setAttribute('aria-expanded', String(open));
  });

  nav.addEventListener('click', (event) => {
    if (event.target.closest('a')) {
      nav.classList.remove('is-open');
      navToggle.setAttribute('aria-expanded', 'false');
    }
  });

  const closeNav = () => {
    nav.classList.remove('is-open');
    navToggle.setAttribute('aria-expanded', 'false');
  };

  document.addEventListener('click', (event) => {
    if (!nav.classList.contains('is-open')) return;
    if (!nav.contains(event.target) && !navToggle.contains(event.target)) closeNav();
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && nav.classList.contains('is-open')) closeNav();
  });

  if ('IntersectionObserver' in window) {
    const headerObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => header.classList.toggle('is-stuck', !entry.isIntersecting));
    }, { threshold: 0 });
    headerObserver.observe(document.body);
  }

  document.getElementById('year').textContent = String(new Date().getFullYear());
  load();
})();
