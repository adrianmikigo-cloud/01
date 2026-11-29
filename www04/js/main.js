/* ==========================================================================
   ANNA MIKULEWICZ — GŁÓWNA LOGIKA APLIKACJI (js/main.js)
   Moduły:
   1. Sonner-style Toast (pauza na hover / ukrytej karcie)
   2. Renderowanie sekcji z centralnego pliku js/data.js
   3. Filtr umiejętności z warstwą clip-path: inset(...)
   4. Mobilny Drawer (#mobileDrawer) z gestem przeciągania + ScrollSpy
   5. Modal projektów + Lightbox fotografii (0ms klawiatura ←/→ + drag-to-dismiss)
   6. Walidacja formularza kontaktowego (bez udawania backendu + wsparcie endpointu)
   ========================================================================== */

"use strict";

(function () {
  const DATA = window.AM_DATA;
  const ANIM = window.AM_ANIM;
  if (!DATA || !ANIM) return;

  const DRAWER_BREAKPOINT = 980;

  function escapeHtml(str) {
    return String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  /* ---------- 1. Sonner-Style Toast ---------- */
  const toastViewport = document.getElementById("toastViewport");

  function showPortfolioToast({ title, description = "", duration = 3400 }) {
    if (!toastViewport) return;

    const activeToasts = toastViewport.querySelectorAll(".toast:not([data-closing])");
    if (activeToasts.length >= 2) {
      dismissToast(activeToasts[0]);
    }

    const toast = document.createElement("div");
    toast.className = "toast";
    toast.innerHTML = `
      <span class="toast-dot" aria-hidden="true"><i class="fa-solid fa-check"></i></span>
      <div>
        <span class="toast-title">${escapeHtml(title)}</span>
        ${description ? `<span class="toast-desc">${escapeHtml(description)}</span>` : ""}
      </div>
    `;
    toastViewport.appendChild(toast);

    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        toast.dataset.mounted = "true";
      });
    });

    let remaining = duration;
    let startedAt = performance.now();
    let timer = null;

    const start = () => {
      clearTimeout(timer);
      startedAt = performance.now();
      timer = setTimeout(() => dismissToast(toast), remaining);
    };

    const pause = () => {
      if (!timer) return;
      clearTimeout(timer);
      timer = null;
      remaining = Math.max(400, remaining - (performance.now() - startedAt));
    };

    const onVis = () => {
      if (document.hidden) pause();
      else start();
    };

    toast.addEventListener("pointerenter", pause);
    toast.addEventListener("pointerleave", start);
    document.addEventListener("visibilitychange", onVis);

    toast._cleanup = () => {
      clearTimeout(timer);
      document.removeEventListener("visibilitychange", onVis);
    };

    start();
  }

  function dismissToast(toast) {
    if (!toast || toast.dataset.closing === "true") return;
    if (toast._cleanup) toast._cleanup();
    toast.dataset.closing = "true";
    setTimeout(() => toast.remove(), 260);
  }

  window.showPortfolioToast = showPortfolioToast;

  async function copyToClipboard(text, successTitle, successDesc) {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(text);
      } else {
        const area = document.createElement("textarea");
        area.value = text;
        area.style.position = "fixed";
        area.style.opacity = "0";
        document.body.appendChild(area);
        area.select();
        document.execCommand("copy");
        area.remove();
      }
      showPortfolioToast({ title: successTitle, description: successDesc });
    } catch (_) {
      showPortfolioToast({
        title: "Skopiuj ręcznie",
        description: text,
      });
    }
  }

  /* ---------- 2. Renderowanie sekcji z js/data.js ---------- */
  function renderHeroAndAbout() {
    const statusEl = document.getElementById("heroStatusText");
    if (statusEl && DATA.meta.statusText) {
      statusEl.textContent = DATA.meta.statusText;
    }

    const statsBox = document.getElementById("heroStats");
    if (statsBox && Array.isArray(DATA.stats)) {
      statsBox.innerHTML = DATA.stats
        .map(
          (s) => `
          <div class="stat-item">
            <span class="stat-value" data-target="${Number(s.value)}" data-suffix="${escapeHtml(s.suffix)}">0${escapeHtml(s.suffix)}</span>
            <span class="stat-label">${escapeHtml(s.label)}</span>
          </div>
        `
        )
        .join("");
    }

    const aboutLead = document.getElementById("aboutLead");
    if (aboutLead) aboutLead.textContent = DATA.about.lead;

    const aboutParagraphs = document.getElementById("aboutParagraphs");
    if (aboutParagraphs) {
      aboutParagraphs.innerHTML = DATA.about.paragraphs
        .map((p) => `<p>${escapeHtml(p)}</p>`)
        .join("");
    }

    const aboutPillars = document.getElementById("aboutPillars");
    if (aboutPillars) {
      aboutPillars.innerHTML = DATA.about.pillars
        .map(
          (item) => `
          <article class="pillar-card" data-spotlight>
            <span class="pillar-icon" aria-hidden="true"><i class="${escapeHtml(item.icon)}"></i></span>
            <h3>${escapeHtml(item.title)}</h3>
            <p>${escapeHtml(item.text)}</p>
          </article>
        `
        )
        .join("");
    }

    const aboutInterests = document.getElementById("aboutInterests");
    if (aboutInterests) {
      aboutInterests.innerHTML = DATA.about.interests
        .map((tag) => `<span class="interest-chip">${escapeHtml(tag)}</span>`)
        .join("");
    }
  }

  function renderSkills() {
    const filterBar = document.getElementById("skillsFilterBar");
    const filterOverlay = document.getElementById("skillsFilterOverlay");
    const tabsShell = document.getElementById("skillsTabsShell");
    const skillsGrid = document.getElementById("skillsGrid");
    if (!filterBar || !skillsGrid) return;

    filterBar.innerHTML = DATA.skillCategories
      .map(
        (cat, idx) => `
        <button
          type="button"
          class="filter-btn${idx === 0 ? " active" : ""}"
          role="tab"
          aria-selected="${idx === 0 ? "true" : "false"}"
          data-category="${escapeHtml(cat.id)}"
        >
          ${escapeHtml(cat.label)}
        </button>
      `
      )
      .join("");

    if (filterOverlay) {
      filterOverlay.innerHTML = DATA.skillCategories
        .map(
          (cat) => `
          <span class="filter-btn" data-category="${escapeHtml(cat.id)}">
            ${escapeHtml(cat.label)}
          </span>
        `
        )
        .join("");
    }

    skillsGrid.innerHTML = DATA.skills
      .map(
        (skill) => `
        <article class="skill-card" data-skill-cat="${escapeHtml(skill.category)}" data-spotlight>
          <div>
            <div class="skill-card-top">
              <span class="skill-icon" aria-hidden="true"><i class="${escapeHtml(skill.icon)}"></i></span>
              <span class="skill-cat-tag">${escapeHtml(skill.categoryLabel)}</span>
            </div>
            <h3 style="margin-top: 1rem">${escapeHtml(skill.name)}</h3>
            <p>${escapeHtml(skill.description)}</p>
          </div>
          <div class="skill-meter">
            <div class="skill-meter-meta">
              <span class="skill-meter-label">Poziom · ${escapeHtml(skill.note)}</span>
              <span class="skill-meter-val">${Number(skill.level)}%</span>
            </div>
            <div class="skill-bar-track" role="progressbar" aria-valuenow="${Number(skill.level)}" aria-valuemin="0" aria-valuemax="100" aria-label="${escapeHtml(skill.name)}">
              <span class="skill-bar-fill" data-level="${Number(skill.level)}"></span>
            </div>
          </div>
        </article>
      `
      )
      .join("");

    const syncClipPath = (activeBtn, immediate = false) => {
      if (!activeBtn || !filterOverlay || !tabsShell) return;
      const totalW = filterBar.offsetWidth;
      if (!totalW) return;

      const left = activeBtn.offsetLeft;
      const right = Math.max(0, totalW - (left + activeBtn.offsetWidth));
      const leftPct = ((left / totalW) * 100).toFixed(3);
      const rightPct = ((right / totalW) * 100).toFixed(3);

      if (immediate) filterOverlay.style.transition = "none";
      filterOverlay.style.clipPath = `inset(0 ${rightPct}% 0 ${leftPct}% round 999px)`;
      tabsShell.classList.add("clip-ready");
      if (immediate) {
        void filterOverlay.offsetWidth;
        filterOverlay.style.transition = "";
      }
    };

    let filterTimer = null;

    const applyFilter = (categoryId, { animate = true } = {}) => {
      const btns = [...filterBar.querySelectorAll(".filter-btn")];
      let activeBtn = null;

      btns.forEach((btn) => {
        const match = btn.dataset.category === categoryId;
        btn.classList.toggle("active", match);
        btn.setAttribute("aria-selected", String(match));
        if (match) activeBtn = btn;
      });

      if (activeBtn) {
        syncClipPath(activeBtn, !animate || ANIM.prefersReducedMotion());
      }

      const updateCards = () => {
        skillsGrid.querySelectorAll(".skill-card").forEach((card) => {
          const visible =
            categoryId === "all" || card.dataset.skillCat === categoryId;
          card.hidden = !visible;
        });
      };

      if (animate && !ANIM.prefersReducedMotion()) {
        clearTimeout(filterTimer);
        skillsGrid.classList.add("filtering");
        filterTimer = setTimeout(() => {
          updateCards();
          requestAnimationFrame(() => skillsGrid.classList.remove("filtering"));
        }, 90);
      } else {
        updateCards();
      }
    };

    filterBar.addEventListener("click", (e) => {
      const btn = e.target.closest(".filter-btn");
      if (!btn || btn.classList.contains("active")) return;
      applyFilter(btn.dataset.category, { animate: true });
    });

    filterBar.addEventListener("keydown", (e) => {
      if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
      e.preventDefault();
      const tabs = [...filterBar.querySelectorAll(".filter-btn")];
      const idx = tabs.indexOf(document.activeElement);
      if (idx === -1) return;
      const next =
        tabs[(idx + (e.key === "ArrowRight" ? 1 : -1) + tabs.length) % tabs.length];
      next.focus();
      /* 0ms dla nawigacji klawiaturą */
      applyFilter(next.dataset.category, { animate: false });
    });

    const refreshInitialTab = () => {
      const current = filterBar.querySelector(".filter-btn.active");
      if (current) syncClipPath(current, true);
    };

    window.addEventListener("resize", refreshInitialTab);
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(refreshInitialTab);
    }
    requestAnimationFrame(refreshInitialTab);
  }

  function renderResume() {
    const expBox = document.getElementById("experienceTimeline");
    const eduBox = document.getElementById("educationTimeline");

    if (expBox) {
      expBox.innerHTML = DATA.experience
        .map(
          (item) => `
          <article class="timeline-item reveal-up" data-spotlight>
            <div class="timeline-meta">
              <span class="timeline-period">${escapeHtml(item.period)}</span>
              <span class="timeline-loc">${escapeHtml(item.location)}</span>
            </div>
            <h4 class="timeline-role">${escapeHtml(item.role)}</h4>
            <p class="timeline-company">${escapeHtml(item.company)}</p>
            <p class="timeline-summary">${escapeHtml(item.summary)}</p>

            <span class="timeline-subhead">ZAKRES OBOWIĄZKÓW</span>
            <ul class="timeline-list">
              ${item.responsibilities.map((r) => `<li>${escapeHtml(r)}</li>`).join("")}
            </ul>

            <span class="timeline-subhead">NAJWAŻNIEJSZE OSIĄGNIĘCIA</span>
            <ul class="timeline-list">
              ${item.achievements.map((a) => `<li>${escapeHtml(a)}</li>`).join("")}
            </ul>
          </article>
        `
        )
        .join("");
    }

    if (eduBox) {
      eduBox.innerHTML = DATA.education
        .map(
          (edu) => `
          <article class="timeline-item reveal-up" data-spotlight>
            <div class="timeline-meta">
              <span class="timeline-period">${escapeHtml(edu.period)}</span>
              <span class="demo-pill">${escapeHtml(edu.type)}</span>
            </div>
            <h4 class="timeline-role">${escapeHtml(edu.title)}</h4>
            <p class="timeline-company">${escapeHtml(edu.institution)}</p>
            <p class="timeline-summary">${escapeHtml(edu.details)}</p>
          </article>
        `
        )
        .join("");
    }
  }

  function renderProjectsAndLookbook() {
    const projectsGrid = document.getElementById("projectsGrid");
    const lookbookGrid = document.getElementById("lookbookGrid");

    if (projectsGrid) {
      projectsGrid.innerHTML = DATA.projects
        .map(
          (proj, idx) => `
          <article
            class="project-card reveal-up"
            tabindex="0"
            role="button"
            aria-label="Otwórz szczegóły projektu: ${escapeHtml(proj.title)}"
            data-project-index="${idx}"
          >
            <div class="project-media">
              <img
                src="${escapeHtml(proj.image)}"
                alt="${escapeHtml(proj.imageAlt)}"
                loading="lazy"
              />
              <span class="project-index-badge">${escapeHtml(proj.number)} · DEMO</span>
            </div>
            <div class="project-body">
              <div>
                <p class="project-cat">${escapeHtml(proj.category)}</p>
                <h3 class="project-title">${escapeHtml(proj.title)}</h3>
                <p class="project-desc">${escapeHtml(proj.description)}</p>
              </div>
              <div class="project-footer">
                <div class="scope-tags">
                  ${proj.scope
                    .slice(0, 3)
                    .map((s) => `<span class="scope-tag">${escapeHtml(s)}</span>`)
                    .join("")}
                </div>
                <span class="project-cta">
                  <span>${escapeHtml(proj.linkLabel)}</span>
                  <i class="fa-solid fa-arrow-right" aria-hidden="true"></i>
                </span>
              </div>
            </div>
          </article>
        `
        )
        .join("");
    }

    if (lookbookGrid) {
      lookbookGrid.innerHTML = DATA.lookbook
        .map(
          (photo, idx) => `
          <figure
            class="lookbook-item ${escapeHtml(photo.span)} reveal-up"
            tabindex="0"
            role="button"
            aria-label="Powiększ zdjęcie: ${escapeHtml(photo.caption)}"
            data-lb-index="${idx}"
          >
            <img
              src="${escapeHtml(photo.src)}"
              alt="${escapeHtml(photo.alt)}"
              loading="lazy"
            />
            <figcaption class="lookbook-caption">
              <span>${escapeHtml(photo.caption)}</span>
              <span class="lookbook-zoom-icon" aria-hidden="true">
                <i class="fa-solid fa-up-right-and-down-left-from-center"></i>
              </span>
            </figcaption>
          </figure>
        `
        )
        .join("");
    }
  }

  function renderSocialAndContact() {
    const socialGrid = document.getElementById("socialGrid");
    if (socialGrid) {
      socialGrid.innerHTML = DATA.socialLinks
        .map((item) => {
          const isMail = item.url.startsWith("mailto:");
          const attrs = isMail
            ? ""
            : 'target="_blank" rel="noopener noreferrer"';
          return `
            <a
              href="${escapeHtml(item.url)}"
              class="social-card"
              ${attrs}
              data-spotlight
            >
              <div>
                <div class="social-card-head">
                  <span class="social-icon" aria-hidden="true"><i class="${escapeHtml(item.icon)}"></i></span>
                  <span class="social-badge">${escapeHtml(item.badge)}</span>
                </div>
                <h3 class="social-title" style="margin-top: 1rem">${escapeHtml(item.platform)}</h3>
                <span class="social-handle">${escapeHtml(item.handle)}</span>
                <p class="social-desc">${escapeHtml(item.description)}</p>
              </div>
              <div class="social-foot">
                <span>Otwórz profil</span>
                <i class="fa-solid fa-arrow-up-right-from-square social-arrow" aria-hidden="true"></i>
              </div>
            </a>
          `;
        })
        .join("");
    }

    const emailLink = document.getElementById("contactEmailLink");
    const phoneLink = document.getElementById("contactPhoneLink");
    const locText = document.getElementById("contactLocationText");
    const respNote = document.getElementById("contactResponseNote");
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
    if (respNote) respNote.textContent = DATA.contact.responseNote;

    if (copyBtn) {
      copyBtn.addEventListener("click", () => {
        copyToClipboard(
          DATA.contact.email,
          "Skopiowano adres e-mail",
          DATA.contact.email
        );
      });
    }
  }

  /* ---------- 3. Mobilny Drawer + ScrollSpy ---------- */
  function initNavigation() {
    const hamburger = document.getElementById("hamburger");
    const drawer = document.getElementById("mobileDrawer");
    const drawerClose = document.getElementById("drawerClose");
    const scrim = document.getElementById("drawerScrim");
    let closeTimer = null;

    const isOpen = () => drawer && drawer.classList.contains("open");

    const openDrawer = () => {
      if (!drawer || isOpen()) return;
      clearTimeout(closeTimer);
      scrim.hidden = false;
      void scrim.offsetWidth;
      scrim.classList.add("open");
      drawer.classList.add("open");
      drawer.setAttribute("aria-hidden", "false");
      hamburger.classList.add("open");
      hamburger.setAttribute("aria-expanded", "true");
      hamburger.setAttribute("aria-label", "Zamknij menu nawigacji");
      document.body.style.overflow = "hidden";
    };

    const closeDrawer = ({ instant = false } = {}) => {
      if (!drawer || !isOpen()) return;
      drawer.classList.remove("open");
      drawer.setAttribute("aria-hidden", "true");
      scrim.classList.remove("open");
      hamburger.classList.remove("open");
      hamburger.setAttribute("aria-expanded", "false");
      hamburger.setAttribute("aria-label", "Otwórz menu nawigacji");
      document.body.style.overflow = "";

      clearTimeout(closeTimer);
      if (instant) {
        scrim.hidden = true;
      } else {
        closeTimer = setTimeout(() => {
          scrim.hidden = true;
        }, 280);
      }
    };

    if (hamburger) {
      hamburger.addEventListener("click", () => {
        if (isOpen()) closeDrawer();
        else openDrawer();
      });
    }

    if (drawerClose) drawerClose.addEventListener("click", () => closeDrawer());
    if (scrim) scrim.addEventListener("click", () => closeDrawer());

    if (drawer) {
      drawer.querySelectorAll('a[href^="#"]').forEach((link) => {
        link.addEventListener("click", (e) => {
          const href = link.getAttribute("href");
          const target = href && href.length > 1 ? document.querySelector(href) : null;
          closeDrawer();
          if (target) {
            e.preventDefault();
            requestAnimationFrame(() => {
              target.scrollIntoView({
                behavior: ANIM.prefersReducedMotion() ? "auto" : "smooth",
              });
              if (history.replaceState) history.replaceState(null, "", href);
            });
          }
        });
      });

      /* Gest swipe-right z rubber-bandingiem do zamykania drawera */
      let drag = null;
      drawer.addEventListener("pointerdown", (e) => {
        if (!isOpen() || drag || e.button > 0) return;
        drag = {
          id: e.pointerId,
          startX: e.clientX,
          startY: e.clientY,
          startTime: performance.now(),
          dx: 0,
          locked: false,
        };
      });

      drawer.addEventListener("pointermove", (e) => {
        if (!drag || e.pointerId !== drag.id) return;
        const rawX = e.clientX - drag.startX;
        const rawY = e.clientY - drag.startY;

        if (!drag.locked) {
          if (Math.hypot(rawX, rawY) < 20) return;
          if (Math.abs(rawY) * 1.2 >= Math.abs(rawX) || rawX < 0) {
            drag = null;
            return;
          }
          drag.locked = true;
          drawer.setPointerCapture(e.pointerId);
          drawer.classList.add("dragging");
        }

        drag.dx = rawX >= 0 ? rawX : -ANIM.rubberband(Math.abs(rawX), 70);
        drawer.style.transform = `translate3d(${drag.dx}px, 0, 0)`;
      });

      const finishDrag = (e) => {
        if (!drag || e.pointerId !== drag.id) return;
        const { locked, dx, startTime } = drag;
        const velocity = dx / Math.max(1, performance.now() - startTime);
        drawer.classList.remove("dragging");
        drawer.style.transform = "";
        drag = null;

        if (locked && (dx > 75 || velocity > 0.12)) {
          closeDrawer();
        }
      };

      drawer.addEventListener("pointerup", finishDrag);
      drawer.addEventListener("pointercancel", finishDrag);
    }

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && isOpen()) {
        closeDrawer({ instant: true });
        hamburger.focus();
      }
    });

    window.addEventListener("resize", () => {
      if (window.innerWidth > DRAWER_BREAKPOINT && isOpen()) {
        closeDrawer({ instant: true });
      }
    });

    /* ScrollSpy dla aktywnej sekcji w navbarze */
    const navLinks = [...document.querySelectorAll(".nav-link")];
    const observedSections = navLinks
      .map((a) => document.querySelector(a.getAttribute("href")))
      .filter(Boolean);

    const spy = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          navLinks.forEach((link) => {
            link.classList.toggle(
              "active",
              link.getAttribute("href") === `#${entry.target.id}`
            );
          });
        });
      },
      { rootMargin: "-36% 0px -55% 0px" }
    );

    observedSections.forEach((sec) => spy.observe(sec));
  }

  /* ---------- 4. Modal Projektu ---------- */
  function initProjectModal() {
    const modal = document.getElementById("projectModal");
    const backdrop = document.getElementById("modalBackdrop");
    const closeBtn = document.getElementById("modalClose");
    const contactCta = document.getElementById("modalContactCta");
    const projectsGrid = document.getElementById("projectsGrid");
    if (!modal || !projectsGrid) return;

    const modalImage = document.getElementById("modalImage");
    const modalNumber = document.getElementById("modalNumber");
    const modalCategory = document.getElementById("modalCategory");
    const modalTitle = document.getElementById("modalTitle");
    const modalDesc = document.getElementById("modalDescription");
    const modalScope = document.getElementById("modalScope");
    const modalDeliverables = document.getElementById("modalDeliverables");

    let lastTrigger = null;
    let hideTimer = null;

    const openProject = (idx) => {
      const proj = DATA.projects[idx];
      if (!proj) return;

      clearTimeout(hideTimer);
      lastTrigger = document.activeElement;

      modalImage.src = proj.image;
      modalImage.alt = proj.imageAlt;
      modalNumber.textContent = proj.number;
      modalCategory.textContent = proj.category;
      modalTitle.textContent = proj.title;
      modalDesc.textContent = proj.description;
      modalScope.innerHTML = proj.scope
        .map((s) => `<span class="scope-tag">${escapeHtml(s)}</span>`)
        .join("");
      modalDeliverables.textContent = proj.deliverables;

      modal.hidden = false;
      void modal.offsetWidth;
      modal.classList.add("open");
      document.body.style.overflow = "hidden";
      closeBtn.focus();
    };

    const closeProject = ({ instant = false } = {}) => {
      if (modal.hidden) return;
      modal.classList.remove("open");
      document.body.style.overflow = "";

      if (lastTrigger && typeof lastTrigger.focus === "function") {
        lastTrigger.focus({ preventScroll: true });
      }

      clearTimeout(hideTimer);
      if (instant || ANIM.prefersReducedMotion()) {
        modal.hidden = true;
      } else {
        hideTimer = setTimeout(() => {
          modal.hidden = true;
        }, 230);
      }
    };

    projectsGrid.addEventListener("click", (e) => {
      const card = e.target.closest("[data-project-index]");
      if (!card) return;
      openProject(Number(card.dataset.projectIndex));
    });

    projectsGrid.addEventListener("keydown", (e) => {
      if (e.key !== "Enter" && e.key !== " ") return;
      const card = e.target.closest("[data-project-index]");
      if (!card) return;
      e.preventDefault();
      openProject(Number(card.dataset.projectIndex));
    });

    closeBtn.addEventListener("click", () => closeProject());
    backdrop.addEventListener("click", () => closeProject());
    contactCta.addEventListener("click", () => closeProject());

    document.addEventListener("keydown", (e) => {
      if (!modal.hidden && e.key === "Escape") {
        closeProject({ instant: true });
      }
    });
  }

  /* ---------- 5. Lightbox Fotografii (0ms klawiatura + drag-to-dismiss) ---------- */
  function initLightbox() {
    const lookbookGrid = document.getElementById("lookbookGrid");
    const lightbox = document.getElementById("lightbox");
    const lbBackdrop = document.getElementById("lbBackdrop");
    const lbFigure = document.getElementById("lbFigure");
    const lbImage = document.getElementById("lbImage");
    const lbCaption = document.getElementById("lbCaption");
    const lbCounter = document.getElementById("lbCounter");
    const lbClose = document.getElementById("lbClose");
    const lbPrev = document.getElementById("lbPrev");
    const lbNext = document.getElementById("lbNext");
    if (!lookbookGrid || !lightbox) return;

    const items = DATA.lookbook || [];
    let current = 0;
    let lastFocus = null;
    let closeTimer = null;

    const showSlide = (idx, { instant = false } = {}) => {
      if (!items.length) return;
      current = (idx + items.length) % items.length;
      const item = items[current];

      if (instant || ANIM.prefersReducedMotion()) {
        lightbox.classList.add("keyboard-step");
        lbImage.src = item.src;
        lbImage.alt = item.alt;
        lbCaption.textContent = item.caption;
        lbCounter.textContent = `${current + 1} / ${items.length}`;
        requestAnimationFrame(() => lightbox.classList.remove("keyboard-step"));
      } else {
        lbImage.style.opacity = "0.4";
        setTimeout(() => {
          lbImage.src = item.src;
          lbImage.alt = item.alt;
          lbCaption.textContent = item.caption;
          lbCounter.textContent = `${current + 1} / ${items.length}`;
          lbImage.style.opacity = "1";
        }, 80);
      }
    };

    const openLb = (idx) => {
      clearTimeout(closeTimer);
      lastFocus = document.activeElement;
      showSlide(idx, { instant: true });
      lightbox.hidden = false;
      void lightbox.offsetWidth;
      lightbox.classList.add("open");
      document.body.style.overflow = "hidden";
      lbClose.focus();
    };

    const closeLb = ({ instant = false } = {}) => {
      if (lightbox.hidden) return;
      lightbox.classList.remove("open");
      document.body.style.overflow = "";

      if (lastFocus && typeof lastFocus.focus === "function") {
        lastFocus.focus({ preventScroll: true });
      }

      const resetStyles = () => {
        lbFigure.style.transform = "";
        lbBackdrop.style.opacity = "";
      };

      clearTimeout(closeTimer);
      if (instant || ANIM.prefersReducedMotion()) {
        lightbox.hidden = true;
        resetStyles();
      } else {
        closeTimer = setTimeout(() => {
          lightbox.hidden = true;
          resetStyles();
        }, 200);
      }
    };

    lookbookGrid.addEventListener("click", (e) => {
      const fig = e.target.closest("[data-lb-index]");
      if (!fig) return;
      openLb(Number(fig.dataset.lbIndex));
    });

    lookbookGrid.addEventListener("keydown", (e) => {
      if (e.key !== "Enter" && e.key !== " ") return;
      const fig = e.target.closest("[data-lb-index]");
      if (!fig) return;
      e.preventDefault();
      openLb(Number(fig.dataset.lbIndex));
    });

    lbClose.addEventListener("click", () => closeLb());
    lbPrev.addEventListener("click", () => showSlide(current - 1));
    lbNext.addEventListener("click", () => showSlide(current + 1));
    lightbox.addEventListener("click", (e) => {
      if (e.target === lightbox || e.target === lbBackdrop) closeLb();
    });

    document.addEventListener("keydown", (e) => {
      if (lightbox.hidden) return;
      if (e.key === "Escape") closeLb({ instant: true });
      if (e.key === "ArrowLeft") showSlide(current - 1, { instant: true });
      if (e.key === "ArrowRight") showSlide(current + 1, { instant: true });
    });

    /* Drag-to-dismiss / swipe na figurze Lightboxa */
    let lbDrag = null;
    lbFigure.addEventListener("pointerdown", (e) => {
      if (lbDrag || e.button > 0) return;
      lbDrag = {
        id: e.pointerId,
        startX: e.clientX,
        startY: e.clientY,
        startTime: performance.now(),
        dx: 0,
        dy: 0,
        axis: null,
      };
    });

    lbFigure.addEventListener("pointermove", (e) => {
      if (!lbDrag || e.pointerId !== lbDrag.id) return;
      const rawX = e.clientX - lbDrag.startX;
      const rawY = e.clientY - lbDrag.startY;

      if (!lbDrag.axis) {
        if (Math.hypot(rawX, rawY) < 10) return;
        lbDrag.axis = Math.abs(rawY) >= Math.abs(rawX) ? "y" : "x";
        lbFigure.setPointerCapture(e.pointerId);
        lbFigure.classList.add("dragging");
      }

      lbDrag.dx = rawX;
      lbDrag.dy = rawY;

      if (lbDrag.axis === "y") {
        const y = ANIM.rubberband(rawY, 240);
        const scale = Math.max(0.9, 1 - Math.abs(rawY) / 1400);
        const alpha = Math.max(0.25, 1 - Math.abs(rawY) / 360);
        lbFigure.style.transform = `translate3d(0, ${y.toFixed(1)}px, 0) scale(${scale.toFixed(3)})`;
        lbBackdrop.style.opacity = String(alpha.toFixed(2));
      } else {
        const x = ANIM.rubberband(rawX, 170);
        lbFigure.style.transform = `translate3d(${x.toFixed(1)}px, 0, 0)`;
      }
    });

    const endLbDrag = (e) => {
      if (!lbDrag || e.pointerId !== lbDrag.id) return;
      const { axis, dx, dy, startTime } = lbDrag;
      const elapsed = Math.max(1, performance.now() - startTime);
      lbFigure.classList.remove("dragging");
      lbDrag = null;

      if (!axis) return;

      if (axis === "y" && (Math.abs(dy) > 85 || Math.abs(dy) / elapsed > 0.11)) {
        closeLb();
        return;
      }
      if (axis === "x" && (Math.abs(dx) > 65 || Math.abs(dx) / elapsed > 0.11)) {
        lbFigure.style.transform = "";
        showSlide(dx < 0 ? current + 1 : current - 1);
        return;
      }

      lbFigure.style.transform = "";
      lbBackdrop.style.opacity = "";
    };

    lbFigure.addEventListener("pointerup", endLbDrag);
    lbFigure.addEventListener("pointercancel", endLbDrag);
  }

  /* ---------- 6. Walidacja Formularza Kontaktowego (bez udawania backendu) ---------- */
  function initContactForm() {
    const form = document.getElementById("contactForm");
    const submitContent = document.getElementById("contactSubmitContent");
    const readyPanel = document.getElementById("formReadyPanel");
    const readyStatus = document.getElementById("formReadyStatus");
    const readyTitle = document.getElementById("formReadyTitle");
    const readyDesc = document.getElementById("formReadyDesc");
    const mailtoBtn = document.getElementById("mailtoActionBtn");
    const copyMsgBtn = document.getElementById("copyMessageActionBtn");
    const resetBtn = document.getElementById("resetFormBtn");
    if (!form) return;

    let preparedClipboardMessage = "";

    const rules = {
      name(val) {
        const v = val.trim();
        if (!v) return "Podaj swoje imię i nazwisko.";
        if (v.length < 2) return "Imię powinno zawierać co najmniej 2 znaki.";
        return null;
      },
      email(val) {
        const v = val.trim();
        if (!v) return "Podaj swój adres e-mail.";
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v))
          return "Wpisz poprawny adres e-mail (np. imie@domena.pl).";
        return null;
      },
      subject(val) {
        const v = val.trim();
        if (v && v.length > 120) return "Temat może mieć maksymalnie 120 znaków.";
        return null;
      },
      message(val) {
        const v = val.trim();
        if (!v) return "Wpisz treść wiadomości.";
        if (v.length < 10) return "Wiadomość powinna mieć co najmniej 10 znaków.";
        return null;
      },
    };

    const validateField = (input) => {
      const check = rules[input.name];
      if (!check) return true;
      const err = check(input.value);
      const wrap = input.closest(".form-field");
      const errNode = wrap ? wrap.querySelector(".field-error") : null;

      if (wrap) {
        wrap.classList.toggle("invalid", Boolean(err));
        wrap.classList.toggle("valid", !err && input.value.trim().length > 0);
      }
      if (errNode) errNode.textContent = err || "";
      return !err;
    };

    const fields = ["name", "email", "subject", "message"]
      .map((n) => form.elements[n])
      .filter(Boolean);

    fields.forEach((field) => {
      field.addEventListener("blur", () => validateField(field));
      field.addEventListener("input", () => {
        if (field.closest(".form-field").classList.contains("invalid")) {
          validateField(field);
        }
      });
    });

    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      const results = fields.map(validateField);
      if (results.includes(false)) {
        const firstInvalid = form.querySelector(".form-field.invalid input, .form-field.invalid textarea");
        if (firstInvalid) firstInvalid.focus();
        return;
      }

      const payload = {
        name: form.elements.name.value.trim(),
        email: form.elements.email.value.trim(),
        subject:
          form.elements.subject.value.trim() ||
          `Kontakt z portfolio — ${form.elements.name.value.trim()}`,
        message: form.elements.message.value.trim(),
      };

      preparedClipboardMessage =
        `Od: ${payload.name} <${payload.email}>\n` +
        `Temat: ${payload.subject}\n\n` +
        `${payload.message}`;

      const endpoint = (DATA.contact.formEndpoint || "").trim();
      submitContent.classList.add("transitioning");

      if (endpoint) {
        try {
          const resp = await fetch(endpoint, {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Accept: "application/json",
            },
            body: JSON.stringify(payload),
          });
          submitContent.classList.remove("transitioning");

          if (!resp.ok) throw new Error(`HTTP ${resp.status}`);

          form.hidden = true;
          readyPanel.hidden = false;
          readyStatus.textContent = "Wiadomość wysłana";
          readyTitle.textContent = `Dziękuję za kontakt, ${payload.name.split(" ")[0]}!`;
          readyDesc.textContent =
            "Twoja wiadomość została pomyślnie przekazana przez skonfigurowaną usługę formularzy.";
          mailtoBtn.hidden = true;
          showPortfolioToast({
            title: "Wiadomość wysłana",
            description: "Dziękuję za kontakt — odezwę się wkrótce.",
          });
        } catch (_) {
          submitContent.classList.remove("transitioning");
          showPortfolioToast({
            title: "Błąd połączenia z usługą formularzy",
            description: "Możesz otworzyć wiadomość bezpośrednio w programie pocztowym.",
          });
        }
        return;
      }

      /* Tryb statyczny bez skonfigurowanego backendu — uczciwy komunikat + gotowy mailto i schowek */
      setTimeout(() => {
        submitContent.classList.remove("transitioning");
        const mailtoUrl =
          `mailto:${encodeURIComponent(DATA.contact.email)}` +
          `?subject=${encodeURIComponent(payload.subject)}` +
          `&body=${encodeURIComponent(
            `Cześć Anna,\n\n${payload.message}\n\nPozdrawiam,\n${payload.name}\n${payload.email}`
          )}`;

        mailtoBtn.href = mailtoUrl;
        mailtoBtn.hidden = false;
        form.hidden = true;
        readyPanel.hidden = false;

        showPortfolioToast({
          title: "Formularz zweryfikowany",
          description: "Wybierz otwarcie w poczcie lub skopiowanie treści.",
        });
      }, 150);
    });

    if (copyMsgBtn) {
      copyMsgBtn.addEventListener("click", () => {
        if (!preparedClipboardMessage) return;
        copyToClipboard(
          preparedClipboardMessage,
          "Skopiowano treść wiadomości",
          `Możesz wkleić ją bezpośrednio w wiadomości do ${DATA.contact.email}`
        );
      });
    }

    if (resetBtn) {
      resetBtn.addEventListener("click", () => {
        form.reset();
        form.querySelectorAll(".form-field").forEach((f) => {
          f.classList.remove("invalid", "valid");
        });
        form.querySelectorAll(".field-error").forEach((el) => {
          el.textContent = "";
        });
        readyPanel.hidden = true;
        form.hidden = false;
        form.elements.name.focus();
      });
    }
  }

  /* ---------- 7. Inicjalizacja całości ---------- */
  renderHeroAndAbout();
  renderSkills();
  renderResume();
  renderProjectsAndLookbook();
  renderSocialAndContact();

  ANIM.prepareSplitHeadings();
  ANIM.applyNonUniformStagger();
  ANIM.observeReveals();
  ANIM.initScrollLoop();
  ANIM.initPointerPolish();

  initNavigation();
  initProjectModal();
  initLightbox();
  initContactForm();

  const yearEl = document.getElementById("currentYear");
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());
})();
