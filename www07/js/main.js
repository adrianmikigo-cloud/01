/* ==========================================================================
   ANNA MIKULEWICZ — GŁÓWNA LOGIKA EKSPOZYCJI (www07/js/main.js)
   - Pełnoekranowa scena Hero 100svh (5 panoram 3-kadrowych + filmstrip zdjęć)
   - Wstęga 7 wielkoformatowych fotografii (#visualAccordion)
   - Plakaty 3:4, modal spotkań i praktyk, czytnik 8 esejów i 16-zdjęciowy Lightbox
   ========================================================================== */

"use strict";

(function () {
  const DATA = window.AM_SPACE_DATA;
  const ANIM = window.AM_SPACE_ANIM;
  if (!DATA || !ANIM) return;

  const DRAWER_BP = 1160;

  function escapeHtml(str) {
    return String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  /* ---------- 1. Sonner Toast ---------- */
  const toastViewport = document.getElementById("toastViewport");

  function showSpaceToast({ title, description = "", duration = 3300 }) {
    if (!toastViewport) return;
    const existing = toastViewport.querySelectorAll(".toast:not([data-closing])");
    if (existing.length >= 2) closeToast(existing[0]);

    const node = document.createElement("div");
    node.className = "toast";
    node.innerHTML = `
      <span class="toast-dot" aria-hidden="true"><i class="fa-solid fa-check"></i></span>
      <div>
        <span class="toast-title">${escapeHtml(title)}</span>
        ${description ? `<span class="toast-desc">${escapeHtml(description)}</span>` : ""}
      </div>
    `;
    toastViewport.appendChild(node);
    requestAnimationFrame(() => requestAnimationFrame(() => (node.dataset.mounted = "true")));

    let remaining = duration;
    let started = performance.now();
    let timer = setTimeout(() => closeToast(node), remaining);

    node.addEventListener("pointerenter", () => {
      clearTimeout(timer);
      remaining = Math.max(400, remaining - (performance.now() - started));
    });
    node.addEventListener("pointerleave", () => {
      started = performance.now();
      timer = setTimeout(() => closeToast(node), remaining);
    });
  }

  function closeToast(node) {
    if (!node || node.dataset.closing === "true") return;
    node.dataset.closing = "true";
    setTimeout(() => node.remove(), 240);
  }

  window.showSpaceToast = showSpaceToast;

  async function copyText(text, okTitle, okDesc) {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(text);
      } else {
        const t = document.createElement("textarea");
        t.value = text;
        t.style.position = "fixed";
        t.style.opacity = "0";
        document.body.appendChild(t);
        t.select();
        document.execCommand("copy");
        t.remove();
      }
      showSpaceToast({ title: okTitle, description: okDesc });
    } catch (_) {
      showSpaceToast({ title: "Skopiuj ręcznie", description: text });
    }
  }

  /* ---------- 2. Pełnoekranowa Scena Fotograficzna Hero (5 Panoram 3-Kadrowych) ---------- */
  let openLightboxBySrc = null;

  function initHeroCinema() {
    const scenes = DATA.heroScenes || [];
    if (!scenes.length) return;

    const heroEl = document.getElementById("hero");
    const leftImg = document.getElementById("heroLeftImg");
    const mainImg = document.getElementById("heroMainImg");
    const rightImg = document.getElementById("heroRightImg");
    const counterEl = document.getElementById("heroSceneCounter");
    const badgeEl = document.getElementById("heroBadgeText");
    const titleMainEl = document.getElementById("heroTitleMain");
    const titleItalicEl = document.getElementById("heroTitleItalic");
    const leadEl = document.getElementById("heroLead");
    const filmstrip = document.getElementById("heroFilmstrip");
    const prevBtn = document.getElementById("heroPrevScene");
    const nextBtn = document.getElementById("heroNextScene");
    const zoomBtn = document.getElementById("heroZoomBtn");

    if (!heroEl || !filmstrip || !mainImg) return;

    const variantMap = { psychologia: 0, natura: 1, cialo: 2 };
    const startVariant = window.AM_STUDIO ? window.AM_STUDIO.getVariant() : "psychologia";
    let current = variantMap[startVariant] ?? 0;
    let swapTimer = null;
    let autoTimer = null;
    let paused = false;

    filmstrip.innerHTML = scenes
      .map(
        (sc, idx) => `
        <button
          type="button"
          class="film-thumb"
          role="tab"
          data-scene-idx="${idx}"
          aria-selected="${idx === current ? "true" : "false"}"
          aria-label="Scena ${sc.index}: ${escapeHtml(sc.thumbLabel)}"
        >
          <img src="${escapeHtml(sc.thumb)}" alt="${escapeHtml(sc.centerAlt)}" />
          <span class="film-thumb-label">${escapeHtml(sc.thumbLabel)}</span>
        </button>
      `
      )
      .join("");

    const applyDom = (sc, idx) => {
      leftImg.src = sc.leftPhoto;
      leftImg.alt = sc.leftAlt;
      mainImg.src = sc.centerPhoto;
      mainImg.alt = sc.centerAlt;
      rightImg.src = sc.rightPhoto;
      rightImg.alt = sc.rightAlt;

      if (counterEl) counterEl.textContent = `KADR ${sc.index} / 0${scenes.length}`;
      if (badgeEl) badgeEl.textContent = sc.tag;
      if (titleMainEl) titleMainEl.textContent = sc.titleMain;
      if (titleItalicEl) titleItalicEl.textContent = sc.titleItalic;
      if (leadEl) leadEl.textContent = sc.subtitle;

      filmstrip.querySelectorAll(".film-thumb").forEach((btn, i) => {
        btn.setAttribute("aria-selected", String(i === idx));
      });
    };

    const setScene = (nextIdx, { userInitiated = false } = {}) => {
      current = (nextIdx + scenes.length) % scenes.length;
      const sc = scenes[current];

      if (!userInitiated || ANIM.prefersReducedMotion()) {
        applyDom(sc, current);
      } else {
        clearTimeout(swapTimer);
        heroEl.classList.add("scene-switching");
        swapTimer = setTimeout(() => {
          applyDom(sc, current);
          requestAnimationFrame(() => heroEl.classList.remove("scene-switching"));
        }, 140);
      }
      resetAuto();
    };

    const resetAuto = () => {
      clearInterval(autoTimer);
      if (ANIM.prefersReducedMotion()) return;
      autoTimer = setInterval(() => {
        if (!paused && document.visibilityState === "visible") {
          setScene(current + 1, { userInitiated: true });
        }
      }, 7500);
    };

    filmstrip.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-scene-idx]");
      if (!btn) return;
      setScene(Number(btn.dataset.sceneIdx), { userInitiated: true });
    });

    if (prevBtn) prevBtn.addEventListener("click", () => setScene(current - 1, { userInitiated: true }));
    if (nextBtn) nextBtn.addEventListener("click", () => setScene(current + 1, { userInitiated: true }));

    heroEl.addEventListener("pointerenter", () => (paused = true));
    heroEl.addEventListener("pointerleave", () => (paused = false));
    heroEl.addEventListener("focusin", () => (paused = true));
    heroEl.addEventListener("focusout", () => (paused = false));

    if (zoomBtn) {
      zoomBtn.addEventListener("click", () => {
        if (typeof openLightboxBySrc === "function") {
          openLightboxBySrc(scenes[current].centerPhoto);
        }
      });
    }

    applyDom(scenes[current], current);
    resetAuto();

    window.AM_HERO_CINEMA = { setScene };
  }

  /* ---------- 3. Wstęga 7 Wielkoformatowych Fotografii (#visualAccordion) ---------- */
  function initVisualShowcase() {
    const strip = document.getElementById("visualAccordion");
    if (!strip || !Array.isArray(DATA.visualStrip)) return;

    strip.innerHTML = DATA.visualStrip
      .map(
        (item, idx) => `
        <a
          href="${escapeHtml(item.target)}"
          class="visual-card${idx === 0 ? " active" : ""}"
          data-visual-idx="${idx}"
        >
          <img src="${escapeHtml(item.photo)}" alt="${escapeHtml(item.alt)}" loading="lazy" />
          <div class="visual-card-scrim" aria-hidden="true"></div>
          <div class="visual-card-body">
            <span class="visual-card-kicker">${escapeHtml(item.kicker)}</span>
            <h3 class="visual-card-title">${escapeHtml(item.title)}</h3>
            <p class="visual-card-desc">${escapeHtml(item.caption)}</p>
          </div>
        </a>
      `
      )
      .join("");

    strip.addEventListener("pointerover", (e) => {
      const card = e.target.closest(".visual-card");
      if (!card) return;
      strip.querySelectorAll(".visual-card").forEach((c) => c.classList.toggle("active", c === card));
    });
  }

  /* ---------- 4. Zakładki Clip-Path ---------- */
  function setupClipTabs({ shellId, barId, overlayId, categories, onSelect }) {
    const shell = document.getElementById(shellId);
    const bar = document.getElementById(barId);
    const overlay = document.getElementById(overlayId);
    if (!shell || !bar) return;

    bar.innerHTML = categories
      .map(
        (c, idx) => `
        <button
          type="button"
          class="tab-btn${idx === 0 ? " active" : ""}"
          role="tab"
          aria-selected="${idx === 0 ? "true" : "false"}"
          data-cat="${escapeHtml(c.id)}"
        >
          ${escapeHtml(c.label)}
        </button>
      `
      )
      .join("");

    if (overlay) {
      overlay.innerHTML = categories
        .map((c) => `<span class="tab-btn" data-cat="${escapeHtml(c.id)}">${escapeHtml(c.label)}</span>`)
        .join("");
    }

    const syncClip = (activeBtn, immediate = false) => {
      if (!activeBtn || !overlay) return;
      const total = bar.offsetWidth;
      if (!total) return;

      const left = activeBtn.offsetLeft;
      const right = Math.max(0, total - (left + activeBtn.offsetWidth));
      const lp = ((left / total) * 100).toFixed(3);
      const rp = ((right / total) * 100).toFixed(3);

      if (immediate) overlay.style.transition = "none";
      overlay.style.clipPath = `inset(0 ${rp}% 0 ${lp}% round 6px)`;
      shell.classList.add("clip-ready");
      if (immediate) {
        void overlay.offsetWidth;
        overlay.style.transition = "";
      }
    };

    const activate = (catId, { animate = true } = {}) => {
      let currentBtn = null;
      bar.querySelectorAll(".tab-btn").forEach((btn) => {
        const match = btn.dataset.cat === catId;
        btn.classList.toggle("active", match);
        btn.setAttribute("aria-selected", String(match));
        if (match) currentBtn = btn;
      });
      if (currentBtn) syncClip(currentBtn, !animate || ANIM.prefersReducedMotion());
      onSelect(catId, { animate });
    };

    bar.addEventListener("click", (e) => {
      const btn = e.target.closest(".tab-btn");
      if (!btn || btn.classList.contains("active")) return;
      activate(btn.dataset.cat, { animate: true });
    });

    bar.addEventListener("keydown", (e) => {
      if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
      e.preventDefault();
      const tabs = [...bar.querySelectorAll(".tab-btn")];
      const idx = tabs.indexOf(document.activeElement);
      if (idx === -1) return;
      const next = tabs[(idx + (e.key === "ArrowRight" ? 1 : -1) + tabs.length) % tabs.length];
      next.focus();
      activate(next.dataset.cat, { animate: false });
    });

    const refresh = () => {
      const cur = bar.querySelector(".tab-btn.active");
      if (cur) syncClip(cur, true);
    };

    window.addEventListener("resize", refresh);
    window.addEventListener("am:layoutchange", () => setTimeout(refresh, 140));
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(refresh);
    requestAnimationFrame(refresh);
  }

  /* ---------- 5. Renderowanie Sekcji Wizualnych ---------- */
  function renderStatsAndJourney() {
    const statsEl = document.getElementById("heroStats");
    if (statsEl) {
      statsEl.innerHTML = DATA.stats
        .map(
          (s) => `
          <div class="stat-card">
            <span class="stat-num" data-target="${Number(s.value)}" data-suffix="${escapeHtml(s.suffix)}">0${escapeHtml(s.suffix)}</span>
            <span class="stat-txt">${escapeHtml(s.label)}</span>
          </div>
        `
        )
        .join("");
    }

    const journeyEl = document.getElementById("journeyGrid");
    if (journeyEl) {
      journeyEl.innerHTML = DATA.journeySteps
        .map(
          (j) => `
          <article class="journey-card">
            <div class="journey-media photo-frame">
              <img src="${escapeHtml(j.image)}" alt="${escapeHtml(j.imageAlt)}" loading="lazy" />
            </div>
            <div class="journey-body">
              <span class="journey-step">KROK ${escapeHtml(j.step)}</span>
              <h4>${escapeHtml(j.title)}</h4>
              <p>${escapeHtml(j.text)}</p>
            </div>
          </article>
        `
        )
        .join("");
    }
  }

  function renderPillarsAndSessions() {
    const pillarsGrid = document.getElementById("pillarsGrid");
    if (pillarsGrid) {
      pillarsGrid.innerHTML = DATA.pillars
        .map(
          (p) => `
          <article class="pillar-card">
            <div class="pillar-media">
              <img src="${escapeHtml(p.image)}" alt="${escapeHtml(p.imageAlt)}" loading="lazy" />
            </div>
            <span class="pillar-num">${escapeHtml(p.number)}</span>
            <div class="pillar-body">
              <span class="pillar-tag">${escapeHtml(p.tag)}</span>
              <h3>${escapeHtml(p.title)}</h3>
              <p>${escapeHtml(p.description)}</p>
              <div class="pillar-chips">
                ${p.bullets.map((b) => `<span>${escapeHtml(b)}</span>`).join("")}
              </div>
            </div>
          </article>
        `
        )
        .join("");
    }

    const sessionsGrid = document.getElementById("sessionsGrid");
    if (sessionsGrid) {
      sessionsGrid.innerHTML = DATA.sessions
        .map(
          (s, idx) => `
          <article
            class="session-card reveal-up"
            tabindex="0"
            role="button"
            aria-label="Zobacz szczegóły spotkania: ${escapeHtml(s.title)}"
            data-session-index="${idx}"
          >
            <div class="session-media photo-frame">
              <img src="${escapeHtml(s.image)}" alt="${escapeHtml(s.imageAlt)}" loading="lazy" />
              <span class="session-duration">${escapeHtml(s.duration)}</span>
            </div>
            <div class="session-body">
              <div>
                <div class="session-meta">
                  <span>${escapeHtml(s.format)}</span>
                  <span>·</span>
                  <span>${escapeHtml(s.category)}</span>
                </div>
                <h3 class="session-title">${escapeHtml(s.title)}</h3>
                <p class="session-desc">${escapeHtml(s.description)}</p>
              </div>
              <div class="session-foot">
                <span class="session-schedule">${escapeHtml(s.scheduleNote)}</span>
                <span class="session-link">
                  <span>Szczegóły</span>
                  <i class="fa-solid fa-arrow-right" aria-hidden="true"></i>
                </span>
              </div>
            </div>
          </article>
        `
        )
        .join("");
    }
  }

  function renderPractices() {
    const grid = document.getElementById("practicesGrid");
    if (!grid) return;

    grid.innerHTML = DATA.practices
      .map(
        (pr, idx) => `
        <article
          class="practice-card reveal-up"
          tabindex="0"
          role="button"
          aria-label="Otwórz instrukcję ćwiczenia: ${escapeHtml(pr.title)}"
          data-practice-index="${idx}"
          data-practice-cat="${escapeHtml(pr.category)}"
        >
          <div class="practice-media photo-frame">
            <img src="${escapeHtml(pr.image)}" alt="${escapeHtml(pr.imageAlt)}" loading="lazy" />
            <span class="practice-time"><i class="fa-regular fa-clock" aria-hidden="true"></i> ${escapeHtml(pr.time)}</span>
          </div>
          <div class="practice-body">
            <span class="practice-cat">${escapeHtml(pr.categoryLabel)} · ${escapeHtml(pr.intensity)}</span>
            <h3 class="practice-title">${escapeHtml(pr.title)}</h3>
            <p class="practice-summary">${escapeHtml(pr.summary)}</p>
            <div class="practice-foot">
              <span>Instrukcja krok po kroku</span>
              <i class="fa-solid fa-plus" aria-hidden="true"></i>
            </div>
          </div>
        </article>
      `
      )
      .join("");

    let timer = null;
    setupClipTabs({
      shellId: "practiceTabsShell",
      barId: "practiceFilterBar",
      overlayId: "practiceFilterOverlay",
      categories: DATA.practiceCategories,
      onSelect(catId, { animate }) {
        const apply = () => {
          grid.querySelectorAll(".practice-card").forEach((card) => {
            card.hidden = !(catId === "all" || card.dataset.practiceCat === catId);
          });
        };
        if (animate && !ANIM.prefersReducedMotion()) {
          clearTimeout(timer);
          grid.classList.add("filtering");
          timer = setTimeout(() => {
            apply();
            requestAnimationFrame(() => grid.classList.remove("filtering"));
          }, 90);
        } else {
          apply();
        }
      },
    });
  }

  function renderJournal() {
    const grid = document.getElementById("journalGrid");
    if (!grid) return;

    grid.innerHTML = DATA.journal
      .map(
        (post, idx) => `
        <article
          class="journal-card${idx === 0 ? " featured-visible" : ""} reveal-up"
          tabindex="0"
          role="button"
          aria-label="Czytaj artykuł: ${escapeHtml(post.title)}"
          data-journal-index="${idx}"
          data-journal-cat="${escapeHtml(post.category)}"
        >
          <div class="journal-media photo-frame">
            <img src="${escapeHtml(post.image)}" alt="${escapeHtml(post.imageAlt)}" loading="lazy" />
            <span class="journal-season">${escapeHtml(post.season)}</span>
          </div>
          <div class="journal-body">
            <div class="journal-meta">
              <span>${escapeHtml(post.categoryLabel)}</span>
              <span>${escapeHtml(post.readTime)}</span>
            </div>
            <h3 class="journal-title">${escapeHtml(post.title)}</h3>
            <p class="journal-excerpt">${escapeHtml(post.excerpt)}</p>
            <span class="journal-read-cta">
              <span>Czytaj pełny esej i praktykę</span>
              <i class="fa-solid fa-arrow-right" aria-hidden="true"></i>
            </span>
          </div>
        </article>
      `
      )
      .join("");

    const markFirstFeatured = () => {
      let marked = false;
      grid.querySelectorAll(".journal-card").forEach((c) => {
        if (!c.hidden && !marked) {
          c.classList.add("featured-visible");
          marked = true;
        } else {
          c.classList.remove("featured-visible");
        }
      });
    };

    let timer = null;
    setupClipTabs({
      shellId: "journalTabsShell",
      barId: "journalFilterBar",
      overlayId: "journalFilterOverlay",
      categories: DATA.journalCategories,
      onSelect(catId, { animate }) {
        const apply = () => {
          grid.querySelectorAll(".journal-card").forEach((card) => {
            card.hidden = !(catId === "all" || card.dataset.journalCat === catId);
          });
          markFirstFeatured();
        };
        if (animate && !ANIM.prefersReducedMotion()) {
          clearTimeout(timer);
          grid.classList.add("filtering");
          timer = setTimeout(() => {
            apply();
            requestAnimationFrame(() => grid.classList.remove("filtering"));
          }, 90);
        } else {
          apply();
        }
      },
    });
  }

  function renderGalleryFaqSocialContact() {
    const galleryGrid = document.getElementById("galleryGrid");
    if (galleryGrid) {
      galleryGrid.innerHTML = DATA.gallery
        .map(
          (g, idx) => `
          <figure
            class="gallery-item ${escapeHtml(g.span)} photo-frame"
            data-photo-reveal
            tabindex="0"
            role="button"
            aria-label="Powiększ fotografię: ${escapeHtml(g.caption)}"
            data-lb-index="${idx}"
          >
            <img src="${escapeHtml(g.src)}" alt="${escapeHtml(g.alt)}" loading="lazy" />
            <figcaption class="gallery-overlay">
              <div class="gallery-overlay-text">
                <span>${escapeHtml(g.tag)}</span>
                <strong>${escapeHtml(g.caption)}</strong>
              </div>
              <i class="fa-solid fa-expand" aria-hidden="true"></i>
            </figcaption>
          </figure>
        `
        )
        .join("");
    }

    const faqList = document.getElementById("faqList");
    if (faqList) {
      faqList.innerHTML = DATA.faqs
        .map(
          (f, idx) => `
          <div class="faq-item${idx === 0 ? " open" : ""} reveal-up">
            <button
              type="button"
              class="faq-trigger"
              aria-expanded="${idx === 0 ? "true" : "false"}"
            >
              <span class="faq-thumb">
                <img src="${escapeHtml(f.image)}" alt="${escapeHtml(f.imageAlt)}" loading="lazy" />
              </span>
              <span class="faq-q">${escapeHtml(f.q)}</span>
              <span class="faq-chevron" aria-hidden="true"><i class="fa-solid fa-chevron-down"></i></span>
            </button>
            <div class="faq-panel"${idx === 0 ? "" : " hidden"}>
              <p>${escapeHtml(f.a)}</p>
            </div>
          </div>
        `
        )
        .join("");

      faqList.addEventListener("click", (e) => {
        const trigger = e.target.closest(".faq-trigger");
        if (!trigger) return;
        const item = trigger.closest(".faq-item");
        const panel = item.querySelector(".faq-panel");
        const willOpen = !item.classList.contains("open");
        item.classList.toggle("open", willOpen);
        trigger.setAttribute("aria-expanded", String(willOpen));
        panel.hidden = !willOpen;
      });
    }

    const socialGrid = document.getElementById("socialGrid");
    if (socialGrid) {
      socialGrid.innerHTML = DATA.socialLinks
        .map(
          (s) => `
          <a
            href="${escapeHtml(s.url)}"
            target="_blank"
            rel="noopener noreferrer"
            class="social-photo-card"
          >
            <div class="social-photo-media photo-frame">
              <img src="${escapeHtml(s.image)}" alt="${escapeHtml(s.imageAlt)}" loading="lazy" />
            </div>
            <div class="social-photo-body">
              <div class="social-photo-head">
                <i class="${escapeHtml(s.icon)}" aria-hidden="true"></i>
                <strong>${escapeHtml(s.platform)}</strong>
              </div>
              <span class="social-handle">${escapeHtml(s.handle)}</span>
              <p>${escapeHtml(s.desc)}</p>
            </div>
          </a>
        `
        )
        .join("");
    }

    const emailLink = document.getElementById("contactEmailLink");
    const phoneLink = document.getElementById("contactPhoneLink");
    const locText = document.getElementById("contactLocationText");
    const hoursText = document.getElementById("contactHoursText");
    const copyBtn = document.getElementById("copyEmailBtn");

    if (emailLink) {
      emailLink.textContent = DATA.contact.email;
      emailLink.href = `mailto:${DATA.contact.email}`;
    }
    if (phoneLink) {
      phoneLink.textContent = DATA.contact.phone;
      phoneLink.href = `tel:${DATA.contact.phoneHref}`;
    }
    if (locText) locText.textContent = DATA.contact.location;
    if (hoursText) hoursText.textContent = DATA.contact.hours;

    if (copyBtn) {
      copyBtn.addEventListener("click", () => {
        copyText(DATA.contact.email, "Skopiowano adres e-mail", DATA.contact.email);
      });
    }
  }

  /* ---------- 6. Modal Spotkań i Praktyk (#detailModal) ---------- */
  function initDetailModal() {
    const modal = document.getElementById("detailModal");
    const backdrop = document.getElementById("detailModalBackdrop");
    const closeBtn = document.getElementById("detailModalClose");
    const img = document.getElementById("detailModalImg");
    const badge = document.getElementById("detailModalBadge");
    const meta = document.getElementById("detailModalMeta");
    const title = document.getElementById("detailModalTitle");
    const lead = document.getElementById("detailModalLead");
    const boxTitle = document.getElementById("detailModalBoxTitle");
    const boxText = document.getElementById("detailModalBoxText");
    const listTitle = document.getElementById("detailModalListTitle");
    const list = document.getElementById("detailModalList");
    const cta = document.getElementById("detailModalCta");

    if (!modal) return;
    let lastFocus = null;
    let hideTimer = null;
    let selectedTopicLabel = "";

    const showModal = () => {
      clearTimeout(hideTimer);
      lastFocus = document.activeElement;
      modal.hidden = false;
      void modal.offsetWidth;
      modal.classList.add("open");
      document.body.style.overflow = "hidden";
      closeBtn.focus();
    };

    const closeModal = ({ instant = false } = {}) => {
      if (modal.hidden) return;
      modal.classList.remove("open");
      document.body.style.overflow = "";
      if (lastFocus && typeof lastFocus.focus === "function") lastFocus.focus({ preventScroll: true });
      clearTimeout(hideTimer);
      if (instant || ANIM.prefersReducedMotion()) modal.hidden = true;
      else hideTimer = setTimeout(() => (modal.hidden = true), 220);
    };

    const openSession = (idx) => {
      const s = DATA.sessions[idx];
      if (!s) return;
      img.src = s.image;
      img.alt = s.imageAlt;
      badge.textContent = `${s.format} · ${s.duration}`;
      meta.textContent = s.category;
      title.textContent = s.title;
      lead.textContent = s.description;
      boxTitle.textContent = "Dla kogo jest to spotkanie";
      boxText.textContent = s.forWhom;
      listTitle.textContent = "Co obejmuje spotkanie";
      list.innerHTML = s.includes.map((i) => `<li>${escapeHtml(i)}</li>`).join("");
      selectedTopicLabel = s.title;
      showModal();
    };

    const openPractice = (idx) => {
      const p = DATA.practices[idx];
      if (!p) return;
      img.src = p.image;
      img.alt = p.imageAlt;
      badge.textContent = `${p.time} · ${p.intensity}`;
      meta.textContent = p.categoryLabel;
      title.textContent = p.title;
      lead.textContent = p.summary;
      boxTitle.textContent = "Dlaczego ta praktyka działa";
      boxText.textContent = p.mechanism;
      listTitle.textContent = "Jak wykonać krok po kroku";
      list.innerHTML = p.steps.map((st) => `<li>${escapeHtml(st)}</li>`).join("");
      selectedTopicLabel = "Łagodna Joga Powięziowa i Oddech";
      showModal();
    };

    document.addEventListener("click", (e) => {
      const sCard = e.target.closest("[data-session-index]");
      if (sCard) {
        openSession(Number(sCard.dataset.sessionIndex));
        return;
      }
      const pCard = e.target.closest("[data-practice-index]");
      if (pCard) openPractice(Number(pCard.dataset.practiceIndex));
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && !modal.hidden) {
        closeModal({ instant: true });
        return;
      }
      if (e.key === "Enter" || e.key === " ") {
        const sCard = e.target.closest("[data-session-index]");
        if (sCard) {
          e.preventDefault();
          openSession(Number(sCard.dataset.sessionIndex));
          return;
        }
        const pCard = e.target.closest("[data-practice-index]");
        if (pCard) {
          e.preventDefault();
          openPractice(Number(pCard.dataset.practiceIndex));
        }
      }
    });

    closeBtn.addEventListener("click", () => closeModal());
    backdrop.addEventListener("click", () => closeModal());
    cta.addEventListener("click", () => {
      const topicSelect = document.getElementById("senderTopic");
      if (topicSelect && selectedTopicLabel) {
        const opt = [...topicSelect.options].find((o) =>
          o.value.toLowerCase().includes(selectedTopicLabel.toLowerCase().slice(0, 14))
        );
        if (opt) topicSelect.value = opt.value;
      }
      closeModal();
    });
  }

  /* ---------- 7. Czytnik Artykułów (#readerModal) ---------- */
  function initReaderModal() {
    const modal = document.getElementById("readerModal");
    const backdrop = document.getElementById("readerBackdrop");
    const closeBtn = document.getElementById("readerClose");
    const img = document.getElementById("readerImg");
    const cat = document.getElementById("readerCategory");
    const time = document.getElementById("readerTime");
    const title = document.getElementById("readerTitle");
    const quote = document.getElementById("readerQuote");
    const prose = document.getElementById("readerProse");
    const tip = document.getElementById("readerTip");
    const prevBtn = document.getElementById("readerPrevBtn");
    const nextBtn = document.getElementById("readerNextBtn");

    if (!modal) return;
    let currentIdx = 0;
    let lastFocus = null;
    let hideTimer = null;

    const fillArticle = (idx) => {
      currentIdx = (idx + DATA.journal.length) % DATA.journal.length;
      const post = DATA.journal[currentIdx];
      img.src = post.image;
      img.alt = post.imageAlt;
      cat.textContent = post.categoryLabel;
      time.textContent = `${post.season} · ${post.readTime}`;
      title.textContent = post.title;
      quote.textContent = post.quote;
      prose.innerHTML = post.paragraphs.map((p) => `<p>${escapeHtml(p)}</p>`).join("");
      tip.textContent = post.practiceTip;
      modal.querySelector(".reader-card").scrollTop = 0;
    };

    const openReader = (idx) => {
      clearTimeout(hideTimer);
      lastFocus = document.activeElement;
      fillArticle(idx);
      modal.hidden = false;
      void modal.offsetWidth;
      modal.classList.add("open");
      document.body.style.overflow = "hidden";
      closeBtn.focus();
    };

    const closeReader = ({ instant = false } = {}) => {
      if (modal.hidden) return;
      modal.classList.remove("open");
      document.body.style.overflow = "";
      if (lastFocus && typeof lastFocus.focus === "function") lastFocus.focus({ preventScroll: true });
      clearTimeout(hideTimer);
      if (instant || ANIM.prefersReducedMotion()) modal.hidden = true;
      else hideTimer = setTimeout(() => (modal.hidden = true), 220);
    };

    document.addEventListener("click", (e) => {
      const card = e.target.closest("[data-journal-index]");
      if (card) openReader(Number(card.dataset.journalIndex));
    });

    document.addEventListener("keydown", (e) => {
      if (!modal.hidden) {
        if (e.key === "Escape") closeReader({ instant: true });
        if (e.key === "ArrowLeft") fillArticle(currentIdx - 1);
        if (e.key === "ArrowRight") fillArticle(currentIdx + 1);
        return;
      }
      if (e.key === "Enter" || e.key === " ") {
        const card = e.target.closest("[data-journal-index]");
        if (card) {
          e.preventDefault();
          openReader(Number(card.dataset.journalIndex));
        }
      }
    });

    prevBtn.addEventListener("click", () => fillArticle(currentIdx - 1));
    nextBtn.addEventListener("click", () => fillArticle(currentIdx + 1));
    closeBtn.addEventListener("click", () => closeReader());
    backdrop.addEventListener("click", () => closeReader());
  }

  /* ---------- 8. Lightbox 16 Zdjęć (0ms klawiatura + drag-to-dismiss) ---------- */
  function initLightbox() {
    const grid = document.getElementById("galleryGrid");
    const lb = document.getElementById("lightbox");
    const backdrop = document.getElementById("lbBackdrop");
    const figure = document.getElementById("lbFigure");
    const image = document.getElementById("lbImage");
    const caption = document.getElementById("lbCaption");
    const counter = document.getElementById("lbCounter");
    const closeBtn = document.getElementById("lbClose");
    const prevBtn = document.getElementById("lbPrev");
    const nextBtn = document.getElementById("lbNext");
    if (!grid || !lb) return;

    const photos = DATA.gallery || [];
    let idx = 0;
    let lastFocus = null;
    let closeTimer = null;

    const show = (nextIdx, { instant = false } = {}) => {
      if (!photos.length) return;
      idx = (nextIdx + photos.length) % photos.length;
      const p = photos[idx];

      if (instant || ANIM.prefersReducedMotion()) {
        lb.classList.add("keyboard-step");
        image.src = p.src;
        image.alt = p.alt;
        caption.textContent = p.caption;
        counter.textContent = `${idx + 1} / ${photos.length}`;
        requestAnimationFrame(() => lb.classList.remove("keyboard-step"));
      } else {
        image.style.opacity = "0.4";
        setTimeout(() => {
          image.src = p.src;
          image.alt = p.alt;
          caption.textContent = p.caption;
          counter.textContent = `${idx + 1} / ${photos.length}`;
          image.style.opacity = "1";
        }, 75);
      }
    };

    const open = (startIdx) => {
      clearTimeout(closeTimer);
      lastFocus = document.activeElement;
      show(startIdx, { instant: true });
      lb.hidden = false;
      void lb.offsetWidth;
      lb.classList.add("open");
      document.body.style.overflow = "hidden";
      closeBtn.focus();
    };

    openLightboxBySrc = (src) => {
      const found = photos.findIndex((p) => p.src === src);
      open(found !== -1 ? found : 0);
    };

    const close = ({ instant = false } = {}) => {
      if (lb.hidden) return;
      lb.classList.remove("open");
      document.body.style.overflow = "";
      if (lastFocus && typeof lastFocus.focus === "function") lastFocus.focus({ preventScroll: true });
      const clean = () => {
        figure.style.transform = "";
        backdrop.style.opacity = "";
      };
      clearTimeout(closeTimer);
      if (instant || ANIM.prefersReducedMotion()) {
        lb.hidden = true;
        clean();
      } else {
        closeTimer = setTimeout(() => {
          lb.hidden = true;
          clean();
        }, 200);
      }
    };

    grid.addEventListener("click", (e) => {
      const fig = e.target.closest("[data-lb-index]");
      if (fig) open(Number(fig.dataset.lbIndex));
    });

    grid.addEventListener("keydown", (e) => {
      if (e.key !== "Enter" && e.key !== " ") return;
      const fig = e.target.closest("[data-lb-index]");
      if (fig) {
        e.preventDefault();
        open(Number(fig.dataset.lbIndex));
      }
    });

    closeBtn.addEventListener("click", () => close());
    prevBtn.addEventListener("click", () => show(idx - 1));
    nextBtn.addEventListener("click", () => show(idx + 1));
    lb.addEventListener("click", (e) => {
      if (e.target === lb || e.target === backdrop) close();
    });

    document.addEventListener("keydown", (e) => {
      if (lb.hidden) return;
      if (e.key === "Escape") close({ instant: true });
      if (e.key === "ArrowLeft") show(idx - 1, { instant: true });
      if (e.key === "ArrowRight") show(idx + 1, { instant: true });
    });

    let drag = null;
    figure.addEventListener("pointerdown", (e) => {
      if (drag || e.button > 0) return;
      drag = { id: e.pointerId, sx: e.clientX, sy: e.clientY, st: performance.now(), dx: 0, dy: 0, axis: null };
    });

    figure.addEventListener("pointermove", (e) => {
      if (!drag || e.pointerId !== drag.id) return;
      const rx = e.clientX - drag.sx;
      const ry = e.clientY - drag.sy;
      if (!drag.axis) {
        if (Math.hypot(rx, ry) < 10) return;
        drag.axis = Math.abs(ry) >= Math.abs(rx) ? "y" : "x";
        figure.setPointerCapture(e.pointerId);
        figure.classList.add("dragging");
      }
      drag.dx = rx;
      drag.dy = ry;
      if (drag.axis === "y") {
        const y = ANIM.rubberband(ry, 240);
        const sc = Math.max(0.9, 1 - Math.abs(ry) / 1400);
        figure.style.transform = `translate3d(0, ${y.toFixed(1)}px, 0) scale(${sc.toFixed(3)})`;
        backdrop.style.opacity = String(Math.max(0.25, 1 - Math.abs(ry) / 360).toFixed(2));
      } else {
        figure.style.transform = `translate3d(${ANIM.rubberband(rx, 170).toFixed(1)}px, 0, 0)`;
      }
    });

    const endDrag = (e) => {
      if (!drag || e.pointerId !== drag.id) return;
      const { axis, dx, dy, st } = drag;
      const dt = Math.max(1, performance.now() - st);
      figure.classList.remove("dragging");
      drag = null;
      if (!axis) return;
      if (axis === "y" && (Math.abs(dy) > 80 || Math.abs(dy) / dt > 0.11)) {
        close();
        return;
      }
      if (axis === "x" && (Math.abs(dx) > 65 || Math.abs(dx) / dt > 0.11)) {
        figure.style.transform = "";
        show(dx < 0 ? idx + 1 : idx - 1);
        return;
      }
      figure.style.transform = "";
      backdrop.style.opacity = "";
    };

    figure.addEventListener("pointerup", endDrag);
    figure.addEventListener("pointercancel", endDrag);
  }

  /* ---------- 9. Nawigacja Mobilna + ScrollSpy ---------- */
  function initNavigation() {
    const hamburger = document.getElementById("hamburger");
    const drawer = document.getElementById("mobileDrawer");
    const closeBtn = document.getElementById("drawerClose");
    const scrim = document.getElementById("drawerScrim");
    let timer = null;

    const isOpen = () => drawer && drawer.classList.contains("open");

    const open = () => {
      if (!drawer || isOpen()) return;
      clearTimeout(timer);
      scrim.hidden = false;
      void scrim.offsetWidth;
      scrim.classList.add("open");
      drawer.classList.add("open");
      drawer.setAttribute("aria-hidden", "false");
      hamburger.classList.add("open");
      hamburger.setAttribute("aria-expanded", "true");
      document.body.style.overflow = "hidden";
    };

    const close = ({ instant = false } = {}) => {
      if (!drawer || !isOpen()) return;
      drawer.classList.remove("open");
      drawer.setAttribute("aria-hidden", "true");
      scrim.classList.remove("open");
      hamburger.classList.remove("open");
      hamburger.setAttribute("aria-expanded", "false");
      document.body.style.overflow = "";
      clearTimeout(timer);
      if (instant) scrim.hidden = true;
      else timer = setTimeout(() => (scrim.hidden = true), 280);
    };

    if (hamburger) hamburger.addEventListener("click", () => (isOpen() ? close() : open()));
    if (closeBtn) closeBtn.addEventListener("click", () => close());
    if (scrim) scrim.addEventListener("click", () => close());

    if (drawer) {
      drawer.querySelectorAll('a[href^="#"]').forEach((a) => {
        a.addEventListener("click", () => close());
      });
    }

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && isOpen()) {
        close({ instant: true });
        hamburger.focus();
      }
    });

    window.addEventListener("resize", () => {
      if (window.innerWidth > DRAWER_BP && isOpen()) close({ instant: true });
    });

    const navLinks = [...document.querySelectorAll(".nav-link")];
    const sections = navLinks
      .map((l) => document.querySelector(l.getAttribute("href")))
      .filter(Boolean);

    const spy = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          navLinks.forEach((l) => {
            l.classList.toggle("active", l.getAttribute("href") === `#${entry.target.id}`);
          });
        });
      },
      { rootMargin: "-35% 0px -55% 0px" }
    );
    sections.forEach((sec) => spy.observe(sec));
  }

  /* ---------- 10. Walidowany Formularz Kontaktowy ---------- */
  function initContactForm() {
    const form = document.getElementById("contactForm");
    const submitInner = document.getElementById("contactSubmitContent");
    const readyPanel = document.getElementById("formReadyPanel");
    const readyStatus = document.getElementById("formReadyStatus");
    const readyTitle = document.getElementById("formReadyTitle");
    const readyDesc = document.getElementById("formReadyDesc");
    const mailtoBtn = document.getElementById("mailtoActionBtn");
    const copyMsgBtn = document.getElementById("copyMessageActionBtn");
    const resetBtn = document.getElementById("resetFormBtn");
    if (!form) return;

    let formattedText = "";

    const validators = {
      name(v) {
        const s = v.trim();
        if (!s) return "Podaj swoje imię i nazwisko.";
        if (s.length < 2) return "Imię powinno mieć minimum 2 znaki.";
        return null;
      },
      email(v) {
        const s = v.trim();
        if (!s) return "Podaj swój adres e-mail.";
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(s))
          return "Wpisz poprawny adres e-mail (np. imie@domena.pl).";
        return null;
      },
      message(v) {
        const s = v.trim();
        if (!s) return "Wpisz krótką wiadomość.";
        if (s.length < 10) return "Wiadomość powinna zawierać co najmniej 10 znaków.";
        return null;
      },
    };

    const checkField = (input) => {
      const fn = validators[input.name];
      if (!fn) return true;
      const err = fn(input.value);
      const wrap = input.closest(".form-field");
      const errEl = wrap ? wrap.querySelector(".field-error") : null;
      if (wrap) {
        wrap.classList.toggle("invalid", Boolean(err));
        wrap.classList.toggle("valid", !err && input.value.trim().length > 0);
      }
      if (errEl) errEl.textContent = err || "";
      return !err;
    };

    const fields = ["name", "email", "message"].map((n) => form.elements[n]).filter(Boolean);
    fields.forEach((f) => {
      f.addEventListener("blur", () => checkField(f));
      f.addEventListener("input", () => {
        if (f.closest(".form-field").classList.contains("invalid")) checkField(f);
      });
    });

    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      const ok = fields.map(checkField);
      if (ok.includes(false)) {
        const bad = form.querySelector(".form-field.invalid input, .form-field.invalid textarea");
        if (bad) bad.focus();
        return;
      }

      const payload = {
        name: form.elements.name.value.trim(),
        email: form.elements.email.value.trim(),
        topic: form.elements.topic ? form.elements.topic.value : "Spotkanie",
        message: form.elements.message.value.trim(),
      };

      formattedText =
        `Od: ${payload.name} <${payload.email}>\n` +
        `Obszar: ${payload.topic}\n\n` +
        `${payload.message}`;

      const endpoint = (DATA.contact.formEndpoint || "").trim();
      submitInner.classList.add("transitioning");

      if (endpoint) {
        try {
          const r = await fetch(endpoint, {
            method: "POST",
            headers: { "Content-Type": "application/json", Accept: "application/json" },
            body: JSON.stringify(payload),
          });
          submitInner.classList.remove("transitioning");
          if (!r.ok) throw new Error(`HTTP ${r.status}`);
          form.hidden = true;
          readyPanel.hidden = false;
          readyStatus.textContent = "Wiadomość wysłana";
          readyTitle.textContent = `Dziękuję za wiadomość, ${payload.name.split(" ")[0]}!`;
          readyDesc.textContent = "Twoja wiadomość została przekazana — odezwę się wkrótce.";
          mailtoBtn.hidden = true;
        } catch (_) {
          submitInner.classList.remove("transitioning");
          showSpaceToast({
            title: "Nie udało się połączyć z usługą formularzy",
            description: "Możesz wysłać wiadomość bezpośrednio przez e-mail.",
          });
        }
        return;
      }

      setTimeout(() => {
        submitInner.classList.remove("transitioning");
        mailtoBtn.href =
          `mailto:${encodeURIComponent(DATA.contact.email)}` +
          `?subject=${encodeURIComponent(`${payload.topic} — ${payload.name}`)}` +
          `&body=${encodeURIComponent(
            `Dzień dobry Anna,\n\nObszar: ${payload.topic}\n\n${payload.message}\n\nPozdrawiam,\n${payload.name}\n${payload.email}`
          )}`;
        mailtoBtn.hidden = false;
        form.hidden = true;
        readyPanel.hidden = false;

        showSpaceToast({
          title: "Wiadomość zweryfikowana",
          description: "Otwórz gotowy e-mail lub skopiuj treść wiadomości.",
        });
      }, 140);
    });

    if (copyMsgBtn) {
      copyMsgBtn.addEventListener("click", () => {
        if (formattedText) copyText(formattedText, "Skopiowano treść wiadomości", DATA.contact.email);
      });
    }

    if (resetBtn) {
      resetBtn.addEventListener("click", () => {
        form.reset();
        form.querySelectorAll(".form-field").forEach((w) => w.classList.remove("invalid", "valid"));
        form.querySelectorAll(".field-error").forEach((el) => (el.textContent = ""));
        readyPanel.hidden = true;
        form.hidden = false;
        form.elements.name.focus();
      });
    }
  }

  /* ---------- Start ---------- */
  initHeroCinema();
  initVisualShowcase();
  renderStatsAndJourney();
  renderPillarsAndSessions();
  renderPractices();
  renderJournal();
  renderGalleryFaqSocialContact();

  ANIM.prepareSplitHeadings();
  ANIM.applyNonUniformStagger();
  ANIM.observeReveals();
  ANIM.initScrollLoop();
  ANIM.initMagneticButtons();
  ANIM.initBreathSanctuary();

  initDetailModal();
  initReaderModal();
  initLightbox();
  initNavigation();
  initContactForm();

  const yearEl = document.getElementById("currentYear");
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());
})();
