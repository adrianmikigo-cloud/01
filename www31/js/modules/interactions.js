/* =========================================================================
   INTERACTIVE CLUB FEATURES — REKSIO FIGHT TEAM (www31)
   Schedule filtering, slot -> signup transfer, Lightbox, Map tabs,
   Mobile drawer, Toast notifications & Form validation.
========================================================================= */

export function createToastDispatcher() {
  const stack = document.getElementById('toastStack');

  return function showToast(title, description = '') {
    if (!stack) return;
    stack.innerHTML = '';

    const el = document.createElement('div');
    el.className = 'toast-item';
    el.innerHTML = `
      <div class="toast-item__title"></div>
      ${description ? '<div class="toast-item__desc"></div>' : ''}
    `;
    el.querySelector('.toast-item__title').textContent = title;
    if (description) el.querySelector('.toast-item__desc').textContent = description;

    stack.appendChild(el);
    setTimeout(() => el.remove(), 3600);
  };
}

export function initClubInteractions(data, showToast) {
  /* ---------- 1. Header Scroll & Mobile Drawer ---------- */
  const header = document.getElementById('siteHeader');
  const hamburgerBtn = document.getElementById('hamburgerBtn');
  const mobileDrawer = document.getElementById('mobileDrawer');
  const drawerScrim = document.getElementById('drawerScrim');
  const closeDrawerBtn = document.getElementById('closeMobileDrawerBtn');

  function closeMobileDrawer() {
    if (!mobileDrawer) return;
    mobileDrawer.classList.remove('is-open');
    drawerScrim?.classList.remove('is-open');
    hamburgerBtn?.setAttribute('aria-expanded', 'false');
    mobileDrawer.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('lock-scroll');
  }

  function openMobileDrawer() {
    if (!mobileDrawer) return;
    mobileDrawer.classList.add('is-open');
    drawerScrim?.classList.add('is-open');
    hamburgerBtn?.setAttribute('aria-expanded', 'true');
    mobileDrawer.setAttribute('aria-hidden', 'false');
    document.body.classList.add('lock-scroll');
  }

  hamburgerBtn?.addEventListener('click', () => {
    if (mobileDrawer?.classList.contains('is-open')) closeMobileDrawer();
    else openMobileDrawer();
  });

  closeDrawerBtn?.addEventListener('click', closeMobileDrawer);
  drawerScrim?.addEventListener('click', closeMobileDrawer);

  mobileDrawer?.addEventListener('click', (e) => {
    const link = e.target.closest('a[href^="#"]');
    if (link) closeMobileDrawer();
  });

  window.addEventListener(
    'scroll',
    () => {
      header?.classList.toggle('is-scrolled', window.scrollY > 24);
    },
    { passive: true }
  );

  /* ---------- 2. Active Section Spy ---------- */
  const secObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const id = entry.target.id;
        document.querySelectorAll('[data-nav-target]').forEach((a) => {
          a.classList.toggle('is-active', a.dataset.navTarget === id);
        });
      });
    },
    { rootMargin: '-35% 0px -55% 0px' }
  );

  document.querySelectorAll('[data-section-id]').forEach((sec) => secObserver.observe(sec));

  /* ---------- 3. Weekly Schedule Filter & Slot Selection ---------- */
  const counterLabel = document.getElementById('scheduleCounterLabel');
  const chosenSlotBanner = document.getElementById('chosenSlotBanner');
  const chosenSlotLabel = document.getElementById('chosenSlotLabel');
  const clearChosenSlotBtn = document.getElementById('clearChosenSlotBtn');
  const disciplineSelect = document.getElementById('signupDiscipline');

  function formatSessionsPL(n) {
    if (n === 1) return '1 trening w tygodniu';
    if (n >= 2 && n <= 4) return `${n} treningi w tygodniu`;
    return `${n} treningów w tygodniu`;
  }

  function filterSchedule(cat) {
    document.querySelectorAll('[data-schedule-filter]').forEach((btn) => {
      const active = btn.dataset.scheduleFilter === cat;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-selected', String(active));
    });

    let visibleSlots = 0;
    document.querySelectorAll('[data-slot-category]').forEach((slot) => {
      const match = cat === 'all' || slot.dataset.slotCategory === cat;
      slot.classList.toggle('hidden', !match);
      if (match) visibleSlots++;
    });

    document.querySelectorAll('[data-day-col]').forEach((col) => {
      const hasAny = Boolean(col.querySelector('[data-slot-category]:not(.hidden)'));
      col.classList.toggle('is-empty', !hasAny);
    });

    if (counterLabel) counterLabel.textContent = formatSessionsPL(visibleSlots);
  }

  document.querySelectorAll('[data-schedule-filter]').forEach((btn) => {
    btn.addEventListener('click', () => filterSchedule(btn.dataset.scheduleFilter));
  });

  document.querySelectorAll('[data-jump-schedule]').forEach((btn) => {
    btn.addEventListener('click', () => {
      filterSchedule(btn.dataset.jumpSchedule);
      document.getElementById('grafik')?.scrollIntoView({ behavior: 'smooth' });
    });
  });

  document.querySelectorAll('[data-jump-signup]').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (disciplineSelect) disciplineSelect.value = btn.dataset.jumpSignup;
      document.getElementById('zapisy')?.scrollIntoView({ behavior: 'smooth' });
      document.getElementById('signupName')?.focus({ preventScroll: true });
    });
  });

  document.querySelectorAll('[data-slot-category]').forEach((slot) => {
    slot.addEventListener('click', () => {
      const { slotCategory, slotDay, slotTime, slotName } = slot.dataset;
      if (disciplineSelect) disciplineSelect.value = slotCategory;
      if (chosenSlotBanner && chosenSlotLabel) {
        chosenSlotLabel.textContent = `Wybrany termin: ${slotName} (${slotDay}, ${slotTime})`;
        chosenSlotBanner.classList.remove('hidden');
      }
      document.getElementById('zapisy')?.scrollIntoView({ behavior: 'smooth' });
      showToast(`Wybrano: ${slotName}`, `${slotDay} · ${slotTime}`);
    });
  });

  clearChosenSlotBtn?.addEventListener('click', () => {
    chosenSlotBanner?.classList.add('hidden');
    if (chosenSlotLabel) chosenSlotLabel.textContent = '';
  });

  /* ---------- 4. Lightbox Gallery ---------- */
  const photos = data.gallery.photos || [];
  const lbModal = document.getElementById('lightboxModal');
  const lbImg = document.getElementById('lightboxImg');
  const lbCaption = document.getElementById('lightboxCaption');
  const lbCounter = document.getElementById('lightboxCounter');
  const lbPrev = document.getElementById('lightboxPrev');
  const lbNext = document.getElementById('lightboxNext');
  const lbClose = document.getElementById('lightboxClose');
  let lbIdx = 0;
  let lastGalleryTrigger = null;

  function updateLightbox(index) {
    if (!photos.length || !lbImg) return;
    lbIdx = (index + photos.length) % photos.length;
    const ph = photos[lbIdx];
    lbImg.src = ph.jpg;
    lbImg.alt = ph.alt;
    if (lbCaption) lbCaption.textContent = `${ph.tag} — ${ph.title}`;
    if (lbCounter) lbCounter.textContent = `${lbIdx + 1} / ${photos.length}`;
  }

  function openLightbox(index, triggerEl) {
    if (!lbModal) return;
    lastGalleryTrigger = triggerEl || document.activeElement;
    updateLightbox(index);
    lbModal.classList.add('is-open');
    lbModal.setAttribute('aria-hidden', 'false');
    document.body.classList.add('lock-scroll');
    lbClose?.focus();
  }

  function closeLightbox() {
    if (!lbModal || !lbModal.classList.contains('is-open')) return;
    lbModal.classList.remove('is-open');
    lbModal.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('lock-scroll');
    if (lastGalleryTrigger && typeof lastGalleryTrigger.focus === 'function') {
      lastGalleryTrigger.focus({ preventScroll: true });
    }
  }

  document.querySelectorAll('[data-gallery-idx]').forEach((card) => {
    const idx = Number(card.dataset.galleryIdx);
    card.addEventListener('click', () => openLightbox(idx, card));
    card.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        openLightbox(idx, card);
      }
    });
  });

  lbClose?.addEventListener('click', closeLightbox);
  lbPrev?.addEventListener('click', () => updateLightbox(lbIdx - 1));
  lbNext?.addEventListener('click', () => updateLightbox(lbIdx + 1));
  lbModal?.addEventListener('click', (e) => {
    if (e.target === lbModal) closeLightbox();
  });

  /* ---------- 5. Location Map Switcher ---------- */
  const osmIframe = document.getElementById('clubOsmIframe');
  document.querySelectorAll('[data-map-src]').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('[data-map-src]').forEach((b) => {
        b.classList.toggle('is-active', b === btn);
        b.setAttribute('aria-selected', String(b === btn));
      });
      if (osmIframe) osmIframe.src = btn.dataset.mapSrc;
    });
  });

  /* ---------- 6. Trial Signup Form Validation ---------- */
  const form = document.getElementById('trialSignupForm');
  const successCard = document.getElementById('signupSuccessState');
  const successHeading = document.getElementById('signupSuccessHeading');
  const resetFormBtn = document.getElementById('resetSignupFormBtn');

  const rules = {
    name: (v) => {
      const s = v.trim();
      if (!s) return 'Podaj imię i nazwisko.';
      if (s.length < 3) return 'Imię powinno mieć co najmniej 3 znaki.';
      return '';
    },
    phone: (v) => {
      const clean = v.replace(/[\s-]/g, '');
      if (!clean) return 'Podaj numer telefonu.';
      if (!/^(\+48)?\d{9}$/.test(clean)) return 'Podaj poprawny 9-cyfrowy numer telefonu.';
      return '';
    },
    email: (v) => {
      const s = v.trim();
      if (!s) return '';
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(s)) return 'Podaj poprawny adres e-mail.';
      return '';
    },
    discipline: (v) => (v ? '' : 'Wybierz sekcję klubową.'),
    consent: (_v, el) => (el.checked ? '' : 'Zaznacz zgodę na kontakt telefoniczny lub SMS.'),
  };

  function validateField(el) {
    if (!el || !rules[el.name]) return true;
    const msg = rules[el.name](el.value, el);
    const wrap = el.closest('.field-wrap');
    const errEl = wrap?.querySelector('.field-error');
    wrap?.classList.toggle('is-invalid', Boolean(msg));
    if (errEl) errEl.textContent = msg;
    return !msg;
  }

  if (form) {
    ['name', 'phone', 'email', 'discipline', 'consent'].forEach((fieldName) => {
      const el = form.elements[fieldName];
      if (!el) return;
      el.addEventListener('blur', () => validateField(el));
      el.addEventListener('change', () => validateField(el));
      el.addEventListener('input', () => {
        if (el.closest('.field-wrap')?.classList.contains('is-invalid')) {
          validateField(el);
        }
      });
    });

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const fields = ['name', 'phone', 'email', 'discipline', 'consent'].map((n) => form.elements[n]);
      const valid = fields.map((f) => validateField(f));
      if (valid.includes(false)) {
        const firstErr = form.querySelector('.field-wrap.is-invalid input, .field-wrap.is-invalid select');
        firstErr?.focus();
        return;
      }

      const firstName = form.elements.name.value.trim().split(/\s+/)[0];
      if (successHeading) {
        successHeading.textContent = `Do zobaczenia na macie, ${firstName}!`;
      }
      form.classList.add('hidden');
      successCard?.classList.remove('hidden');
      showToast(`Zgłoszenie przyjęte, ${firstName}!`, 'Trener REKSIO Fight Team odezwie się wkrótce.');
    });
  }

  resetFormBtn?.addEventListener('click', () => {
    form?.reset();
    form?.querySelectorAll('.field-wrap').forEach((w) => w.classList.remove('is-invalid'));
    form?.querySelectorAll('.field-error').forEach((e) => (e.textContent = ''));
    chosenSlotBanner?.classList.add('hidden');
    successCard?.classList.add('hidden');
    form?.classList.remove('hidden');
    form?.elements.name?.focus();
  });

  /* ---------- 7. Global Keyboard Shortcuts ---------- */
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (lbModal?.classList.contains('is-open')) closeLightbox();
      if (mobileDrawer?.classList.contains('is-open')) closeMobileDrawer();
    } else if (lbModal?.classList.contains('is-open')) {
      if (e.key === 'ArrowLeft') updateLightbox(lbIdx - 1);
      if (e.key === 'ArrowRight') updateLightbox(lbIdx + 1);
    }
  });
}
