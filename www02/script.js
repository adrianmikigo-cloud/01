/* =============================================================
   REKSIO TEAM — script.js (www02 · Emil Kowalski Design Engineering)
   Moduły:
   1. Sonner-style Toast (pauza przy ukrytej karcie/hoverze + swipe-to-dismiss)
   2. Navbar (stan po scrollu + aktywna sekcja)
   3. Mobilny drawer z gestem drag-to-dismiss, rubber-bandingiem i velocity > 0.11
   4. Slider Hero (pauza gdy karta nieaktywna + kropki na GPU scaleX)
   5. Choreografia wejścia (clip-path reveal + niejednorodny stagger)
   6. Zakładki grafiku z clip-path: inset(...) + blur-masking + wybór terminu
   7. Liczniki osiągnięć (tabular-nums, ease-out, szacunek dla reduced-motion)
   8. Lightbox (0ms dla klawiatury ←/→, asymetryczne wyjście, drag-to-dismiss)
   9. Walidacja formularza + blur-masked button transition
============================================================== */

"use strict";

const prefersReducedMotion = () =>
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/* Funkcja tłumienia przy krawędziach (Apple rubber-banding z apple-design §9) */
function rubberband(overshoot, dimension, constant = 0.55) {
  return (
    (overshoot * dimension * constant) /
    (dimension + constant * Math.abs(overshoot))
  );
}

/* ---------- 1. Sonner-style Toast ---------- */
const toastViewport = document.getElementById("toastViewport");

function showToast({ title, description = "", duration = 3800 }) {
  if (!toastViewport) return;

  // Utrzymuj maksymalnie 2 widoczne powiadomienia naraz
  const existing = toastViewport.querySelectorAll(".toast:not([data-closing])");
  if (existing.length >= 2) {
    dismissToast(existing[0]);
  }

  const toast = document.createElement("div");
  toast.className = "toast";
  toast.innerHTML = `
    <span class="toast-dot" aria-hidden="true"><i class="fa-solid fa-check"></i></span>
    <span class="toast-body">
      <span class="toast-title"></span>
      ${description ? '<span class="toast-desc"></span>' : ""}
    </span>
  `;
  toast.querySelector(".toast-title").textContent = title;
  if (description) {
    toast.querySelector(".toast-desc").textContent = description;
  }

  toastViewport.appendChild(toast);

  // Wymuś klatkę przed ustawieniem data-mounted (płynne wejście z translateY(100%))
  requestAnimationFrame(() => {
    requestAnimationFrame(() => {
      toast.dataset.mounted = "true";
    });
  });

  // Zarządzanie timerem — pauza na hover oraz gdy karta przeglądarki jest ukryta (Sonner rule #4)
  let remaining = duration;
  let startedAt = performance.now();
  let timerId = null;

  const startTimer = () => {
    clearTimeout(timerId);
    startedAt = performance.now();
    timerId = setTimeout(() => dismissToast(toast), remaining);
  };

  const pauseTimer = () => {
    if (!timerId) return;
    clearTimeout(timerId);
    timerId = null;
    remaining = Math.max(400, remaining - (performance.now() - startedAt));
  };

  const onVisibility = () => {
    if (document.hidden) pauseTimer();
    else startTimer();
  };

  toast.addEventListener("pointerenter", pauseTimer);
  toast.addEventListener("pointerleave", startTimer);
  document.addEventListener("visibilitychange", onVisibility);

  toast._cleanup = () => {
    clearTimeout(timerId);
    document.removeEventListener("visibilitychange", onVisibility);
  };

  // Gest swipe-down-to-dismiss z pomiarem prędkości (velocity > 0.11 px/ms)
  let drag = null;
  toast.addEventListener("pointerdown", (e) => {
    if (drag || e.button > 0) return;
    pauseTimer();
    drag = {
      id: e.pointerId,
      startY: e.clientY,
      startTime: performance.now(),
      dy: 0,
    };
    toast.setPointerCapture(e.pointerId);
    toast.classList.add("dragging");
  });

  toast.addEventListener("pointermove", (e) => {
    if (!drag || e.pointerId !== drag.id) return;
    const raw = e.clientY - drag.startY;
    // W dół podąża 1:1, w górę stawia opór (rubberband)
    drag.dy = raw >= 0 ? raw : -rubberband(Math.abs(raw), 80);
    toast.style.transform = `translateY(${drag.dy}px)`;
  });

  const endToastDrag = (e) => {
    if (!drag || e.pointerId !== drag.id) return;
    const elapsed = Math.max(1, performance.now() - drag.startTime);
    const velocity = drag.dy / elapsed;
    const shouldDismiss = drag.dy > 36 || velocity > 0.11;
    toast.classList.remove("dragging");
    toast.style.transform = "";
    drag = null;

    if (shouldDismiss) {
      dismissToast(toast);
    } else {
      startTimer();
    }
  };

  toast.addEventListener("pointerup", endToastDrag);
  toast.addEventListener("pointercancel", endToastDrag);

  startTimer();
}

function dismissToast(toast) {
  if (!toast || toast.dataset.closing === "true") return;
  if (toast._cleanup) toast._cleanup();
  toast.dataset.closing = "true";
  setTimeout(() => {
    toast.remove();
  }, 250);
}

/* ---------- 2. Navbar: stan po scrollu + aktywna sekcja ---------- */
const navbar = document.getElementById("navbar");

const onScroll = () => {
  navbar.classList.toggle("scrolled", window.scrollY > 28);
};
window.addEventListener("scroll", onScroll, { passive: true });
onScroll();

const navLinks = document.querySelectorAll(".nav-link");
const sections = [...navLinks]
  .map((link) => document.querySelector(link.getAttribute("href")))
  .filter(Boolean);

const sectionObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      navLinks.forEach((link) =>
        link.classList.toggle(
          "active",
          link.getAttribute("href") === `#${entry.target.id}`
        )
      );
    });
  },
  { rootMargin: "-40% 0px -55% 0px" }
);
sections.forEach((section) => sectionObserver.observe(section));

/* ---------- 3. Mobilny drawer z gestem przeciągania ---------- */
const hamburger = document.getElementById("hamburger");
const navMenu = document.getElementById("navLinks");
const navScrim = document.getElementById("navScrim");
let menuCloseTimer = null;

function openMenu() {
  clearTimeout(menuCloseTimer);
  navMenu.classList.remove("closing");
  navScrim.hidden = false;
  void navScrim.offsetWidth;
  navScrim.classList.add("open");
  navMenu.classList.add("open");
  hamburger.classList.add("open");
  document.body.style.overflow = "hidden";
  hamburger.setAttribute("aria-expanded", "true");
  hamburger.setAttribute("aria-label", "Zamknij menu");
}

function closeMenu() {
  if (!navMenu.classList.contains("open")) return;
  navMenu.classList.add("closing");
  navMenu.classList.remove("open");
  navScrim.classList.remove("open");
  hamburger.classList.remove("open");
  document.body.style.overflow = "";
  hamburger.setAttribute("aria-expanded", "false");
  hamburger.setAttribute("aria-label", "Otwórz menu");

  clearTimeout(menuCloseTimer);
  menuCloseTimer = setTimeout(() => {
    navScrim.hidden = true;
    navMenu.classList.remove("closing");
  }, 260);
}

hamburger.addEventListener("click", () => {
  if (navMenu.classList.contains("open")) closeMenu();
  else openMenu();
});

navScrim.addEventListener("click", closeMenu);
navMenu.querySelectorAll("a").forEach((link) =>
  link.addEventListener("click", closeMenu)
);

document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && navMenu.classList.contains("open")) {
    closeMenu();
    hamburger.focus();
  }
});

window.addEventListener("resize", () => {
  if (window.innerWidth > 900) closeMenu();
});

// Przeciągnięcie mobilnego drawera w prawo z tłumieniem i progiem prędkości 0.11
let drawerDrag = null;
navMenu.addEventListener("pointerdown", (e) => {
  if (window.innerWidth > 900 || !navMenu.classList.contains("open")) return;
  if (drawerDrag || e.button > 0) return;
  drawerDrag = {
    id: e.pointerId,
    startX: e.clientX,
    startY: e.clientY,
    startTime: performance.now(),
    dx: 0,
    locked: false,
  };
});

navMenu.addEventListener("pointermove", (e) => {
  if (!drawerDrag || e.pointerId !== drawerDrag.id) return;
  const rawX = e.clientX - drawerDrag.startX;
  const rawY = e.clientY - drawerDrag.startY;

  if (!drawerDrag.locked) {
    if (Math.hypot(rawX, rawY) < 10) return;
    if (Math.abs(rawY) > Math.abs(rawX)) {
      drawerDrag = null;
      return;
    }
    drawerDrag.locked = true;
    navMenu.setPointerCapture(e.pointerId);
    navMenu.classList.add("dragging");
  }

  drawerDrag.dx = rawX >= 0 ? rawX : -rubberband(Math.abs(rawX), 90);
  navMenu.style.transform = `translateX(${drawerDrag.dx}px)`;
});

const finishDrawerDrag = (e) => {
  if (!drawerDrag || e.pointerId !== drawerDrag.id) return;
  const wasLocked = drawerDrag.locked;
  const dx = drawerDrag.dx;
  const elapsed = Math.max(1, performance.now() - drawerDrag.startTime);
  const velocity = dx / elapsed;

  navMenu.classList.remove("dragging");
  navMenu.style.transform = "";
  drawerDrag = null;

  if (wasLocked && (dx > 80 || velocity > 0.11)) {
    closeMenu();
  }
};

navMenu.addEventListener("pointerup", finishDrawerDrag);
navMenu.addEventListener("pointercancel", finishDrawerDrag);

/* ---------- 4. Slider tła w Hero ---------- */
const slides = document.querySelectorAll(".hero-slide");
const dotsWrap = document.getElementById("heroDots");
let currentSlide = 0;
let slideTimer = null;

slides.forEach((_, i) => {
  const dot = document.createElement("button");
  dot.className = `hero-dot${i === 0 ? " active" : ""}`;
  dot.type = "button";
  dot.setAttribute("role", "tab");
  dot.setAttribute("aria-selected", String(i === 0));
  dot.setAttribute("aria-label", `Kadr tła ${i + 1}`);
  dot.addEventListener("click", () => goToSlide(i));
  dotsWrap.appendChild(dot);
});
const dots = dotsWrap.querySelectorAll(".hero-dot");

function goToSlide(index) {
  slides[currentSlide].classList.remove("active");
  dots[currentSlide].classList.remove("active");
  dots[currentSlide].setAttribute("aria-selected", "false");

  currentSlide = (index + slides.length) % slides.length;

  slides[currentSlide].classList.add("active");
  dots[currentSlide].classList.add("active");
  dots[currentSlide].setAttribute("aria-selected", "true");
  restartSlider();
}

function restartSlider() {
  clearInterval(slideTimer);
  if (prefersReducedMotion() || document.hidden) return;
  slideTimer = setInterval(() => goToSlide(currentSlide + 1), 6200);
}

document.addEventListener("visibilitychange", () => {
  if (document.hidden) clearInterval(slideTimer);
  else restartSlider();
});

restartSlider();

/* ---------- 5. Choreografia wejścia (niejednorodny stagger + clip-path) ---------- */
// Malejące odstępy (55 -> 40 -> 30 -> 20 -> 15ms) zamiast mechanicznego i * 90ms (choreograph rule #3)
const NON_UNIFORM_DELAYS = [0, 55, 95, 125, 145, 160];

document.querySelectorAll("[data-stagger]").forEach((group) => {
  [...group.children].forEach((child, idx) => {
    const delay =
      NON_UNIFORM_DELAYS[Math.min(idx, NON_UNIFORM_DELAYS.length - 1)];
    child.style.setProperty("--stagger-delay", `${delay}ms`);
  });
});

const ioTargets = document.querySelectorAll(
  ".reveal-group, .stagger-group, [data-clip-reveal]"
);

const entranceObserver = new IntersectionObserver(
  (entries, observer) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add("visible");
      observer.unobserve(entry.target);
    });
  },
  { threshold: 0.14, rootMargin: "0px 0px -48px 0px" }
);

ioTargets.forEach((el) => entranceObserver.observe(el));

/* ---------- 6. Zakładki grafiku z clip-path: inset(...) + interakcja z ofertą ---------- */
const filterTabsWrap = document.getElementById("filterTabsWrap");
const filterBar = document.getElementById("filterBar");
const filterOverlay = document.getElementById("filterOverlay");
const scheduleGrid = document.getElementById("scheduleGrid");
const scheduleCount = document.getElementById("scheduleCount");
const classItems = document.querySelectorAll(".class-item");
const dayCols = document.querySelectorAll(".day-col");
const filterEmpty = document.getElementById("filterEmpty");

function updateFilterClipPath(activeBtn, immediate = false) {
  if (!activeBtn || !filterOverlay || !filterBar) return;
  const barWidth = filterBar.offsetWidth;
  if (!barWidth) return;

  const left = activeBtn.offsetLeft;
  const right = barWidth - (left + activeBtn.offsetWidth);
  const leftPct = ((left / barWidth) * 100).toFixed(3);
  const rightPct = ((Math.max(0, right) / barWidth) * 100).toFixed(3);

  if (immediate) {
    filterOverlay.style.transition = "none";
  }
  filterOverlay.style.clipPath = `inset(0 ${rightPct}% 0 ${leftPct}% round 999px)`;
  filterTabsWrap.classList.add("clip-ready");

  if (immediate) {
    void filterOverlay.offsetWidth;
    filterOverlay.style.transition = "";
  }
}

function formatTrainingCount(n) {
  if (n === 1) return "1 trening w tygodniu";
  if (n >= 2 && n <= 4) return `${n} treningi w tygodniu`;
  return `${n} treningów w tygodniu`;
}

let filterBlurTimer = null;

function applyScheduleFilter(filter, { animate = true } = {}) {
  const buttons = filterBar.querySelectorAll(".filter-btn");
  let activeBtn = null;

  buttons.forEach((btn) => {
    const isMatch = btn.dataset.filter === filter;
    btn.classList.toggle("active", isMatch);
    btn.setAttribute("aria-selected", String(isMatch));
    if (isMatch) activeBtn = btn;
  });

  if (activeBtn) {
    updateFilterClipPath(activeBtn, !animate || prefersReducedMotion());
  }

  const updateDOM = () => {
    let visibleCount = 0;

    classItems.forEach((item) => {
      const match = filter === "all" || item.dataset.category === filter;
      item.classList.toggle("hidden", !match);
      if (match) visibleCount++;
    });

    let activeDays = 0;
    dayCols.forEach((col) => {
      const hasVisible = Boolean(
        col.querySelector(".class-item:not(.hidden)")
      );
      col.classList.toggle("day-empty", !hasVisible);
      if (hasVisible) activeDays++;
    });

    if (scheduleCount) {
      scheduleCount.textContent = formatTrainingCount(visibleCount);
    }
    filterEmpty.hidden = visibleCount > 0 && activeDays > 0;
  };

  if (animate && !prefersReducedMotion()) {
    clearTimeout(filterBlurTimer);
    scheduleGrid.classList.add("filtering");
    filterBlurTimer = setTimeout(() => {
      updateDOM();
      requestAnimationFrame(() => {
        scheduleGrid.classList.remove("filtering");
      });
    }, 95);
  } else {
    updateDOM();
  }
}

filterBar.addEventListener("click", (e) => {
  const btn = e.target.closest(".filter-btn");
  if (!btn || btn.classList.contains("active")) return;
  applyScheduleFilter(btn.dataset.filter);
});

// Nawigacja klawiaturą po zakładkach (0ms animacji wg reguły Emila #1)
filterBar.addEventListener("keydown", (e) => {
  if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
  e.preventDefault();
  const tabs = [...filterBar.querySelectorAll(".filter-btn")];
  const idx = tabs.indexOf(document.activeElement);
  if (idx === -1) return;
  const next =
    tabs[(idx + (e.key === "ArrowRight" ? 1 : -1) + tabs.length) % tabs.length];
  next.focus();
  applyScheduleFilter(next.dataset.filter, { animate: false });
});

// Przeliczenie clip-path po załadowaniu fontów i zmianie rozmiaru okna
const syncActiveTab = () => {
  const active = filterBar.querySelector(".filter-btn.active");
  if (active) updateFilterClipPath(active, true);
};
window.addEventListener("resize", syncActiveTab);
if (document.fonts && document.fonts.ready) {
  document.fonts.ready.then(syncActiveTab);
}
requestAnimationFrame(syncActiveTab);

// Kliknięcie karty w sekcji Oferta filtruje grafik i płynnie przewija
document.querySelectorAll("[data-select-filter]").forEach((card) => {
  const trigger = () => {
    const filter = card.dataset.selectFilter;
    applyScheduleFilter(filter);
    document.getElementById("grafik").scrollIntoView({
      behavior: prefersReducedMotion() ? "auto" : "smooth",
    });
  };

  card.addEventListener("click", trigger);
  card.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      trigger();
    }
  });
});

// Linki stopki do ścieżek treningowych
document.querySelectorAll("[data-footer-filter]").forEach((link) => {
  link.addEventListener("click", (e) => {
    e.preventDefault();
    applyScheduleFilter(link.dataset.footerFilter);
    document.getElementById("grafik").scrollIntoView({
      behavior: prefersReducedMotion() ? "auto" : "smooth",
    });
  });
});

/* Kliknięcie konkretnych zajęć w grafiku -> ustawienie w formularzu + toast */
const form = document.getElementById("signupForm");
const selectedSlotBox = document.getElementById("selectedSlot");
const selectedSlotText = document.getElementById("selectedSlotText");
const selectedSlotClear = document.getElementById("selectedSlotClear");

classItems.forEach((item) => {
  item.addEventListener("click", () => {
    const category = item.dataset.category;
    const day = item.dataset.day;
    const time = item.querySelector(".class-time").textContent.trim();
    const name = item.querySelector(".class-name").textContent.trim();

    if (form && form.elements.training) {
      form.elements.training.value = category;
      validateField(form.elements.training);
    }

    if (selectedSlotBox && selectedSlotText) {
      selectedSlotText.textContent = `Wybrany termin: ${name} (${day}, ${time})`;
      selectedSlotBox.hidden = false;
    }

    document.getElementById("zapisy").scrollIntoView({
      behavior: prefersReducedMotion() ? "auto" : "smooth",
      block: "center",
    });

    setTimeout(() => {
      if (form && form.elements.name && !form.elements.name.value) {
        form.elements.name.focus({ preventScroll: true });
      }
    }, 350);

    showToast({
      title: `Wybrano: ${name}`,
      description: `${day}, ${time} — uzupełnij imię i telefon, aby zarezerwować wejście.`,
    });
  });
});

if (selectedSlotClear) {
  selectedSlotClear.addEventListener("click", () => {
    selectedSlotBox.hidden = true;
    selectedSlotText.textContent = "";
  });
}

/* ---------- 7. Liczniki osiągnięć (tabular-nums) ---------- */
const statNumbers = document.querySelectorAll(".stat-number");

const animateCounter = (el) => {
  const target = Number(el.dataset.target);
  const suffix = el.dataset.suffix || "";
  if (prefersReducedMotion()) {
    el.textContent = target.toLocaleString("pl-PL") + suffix;
    return;
  }

  const duration = 1200;
  const start = performance.now();

  const tick = (now) => {
    const progress = Math.min((now - start) / duration, 1);
    const eased = 1 - Math.pow(1 - progress, 3);
    el.textContent =
      Math.round(target * eased).toLocaleString("pl-PL") + suffix;
    if (progress < 1) requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
};

const statsObserver = new IntersectionObserver(
  (entries, observer) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      animateCounter(entry.target);
      observer.unobserve(entry.target);
    });
  },
  { threshold: 0.45 }
);
statNumbers.forEach((num) => statsObserver.observe(num));

/* ---------- 8. Lightbox galerii (0ms klawiatura, drag-to-dismiss) ---------- */
const galleryItems = document.querySelectorAll(".gallery-item");
const lightbox = document.getElementById("lightbox");
const lbBackdrop = document.getElementById("lbBackdrop");
const lbFigure = document.getElementById("lbFigure");
const lbImage = document.getElementById("lbImage");
const lbCaption = document.getElementById("lbCaption");
const lbCounter = document.getElementById("lbCounter");
const lbClose = document.getElementById("lbClose");
const lbPrev = document.getElementById("lbPrev");
const lbNext = document.getElementById("lbNext");

let lbIndex = 0;
let lastFocused = null;
let lbCloseTimer = null;

const galleryData = [...galleryItems].map((item) => ({
  src: item.querySelector("img").src,
  alt: item.querySelector("img").alt,
  caption: item.querySelector("figcaption span").textContent.trim(),
}));

function showLightbox(index, { instant = false } = {}) {
  lbIndex = (index + galleryData.length) % galleryData.length;
  const data = galleryData[lbIndex];

  if (instant || prefersReducedMotion()) {
    // Nawigacja klawiaturą — natychmiastowa, bez opóźniającej animacji
    lightbox.classList.add("keyboard-step");
    lbImage.src = data.src;
    lbImage.alt = data.alt;
    lbCaption.textContent = data.caption;
    lbCounter.textContent = `${lbIndex + 1} / ${galleryData.length}`;
    requestAnimationFrame(() => lightbox.classList.remove("keyboard-step"));
  } else {
    lbImage.style.opacity = "0.4";
    setTimeout(() => {
      lbImage.src = data.src;
      lbImage.alt = data.alt;
      lbCaption.textContent = data.caption;
      lbCounter.textContent = `${lbIndex + 1} / ${galleryData.length}`;
      lbImage.style.opacity = "1";
    }, 80);
  }
}

function openLightbox(index) {
  clearTimeout(lbCloseTimer);
  lastFocused = document.activeElement;
  showLightbox(index, { instant: true });
  lightbox.classList.remove("closing");
  lightbox.hidden = false;
  void lightbox.offsetWidth;
  lightbox.classList.add("open");
  document.body.style.overflow = "hidden";
  lbClose.focus();
}

function closeLightbox({ instant = false } = {}) {
  if (lightbox.hidden || lightbox.classList.contains("closing")) return;
  document.body.style.overflow = "";

  // Fokus wraca od razu przy zamknięciu — nigdy nie czeka na koniec animacji
  if (lastFocused && typeof lastFocused.focus === "function") {
    lastFocused.focus({ preventScroll: true });
  }

  if (instant || prefersReducedMotion()) {
    lightbox.classList.remove("open", "closing");
    lightbox.hidden = true;
    lbFigure.style.transform = "";
    lbBackdrop.style.opacity = "";
    return;
  }

  lightbox.classList.add("closing");
  lightbox.classList.remove("open");

  clearTimeout(lbCloseTimer);
  lbCloseTimer = setTimeout(() => {
    lightbox.hidden = true;
    lightbox.classList.remove("closing");
    lbFigure.style.transform = "";
    lbBackdrop.style.opacity = "";
  }, 175);
}

galleryItems.forEach((item, i) => {
  item.addEventListener("click", () => openLightbox(i));
  item.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      openLightbox(i);
    }
  });
});

lbClose.addEventListener("click", () => closeLightbox());
lbPrev.addEventListener("click", () => showLightbox(lbIndex - 1));
lbNext.addEventListener("click", () => showLightbox(lbIndex + 1));

lightbox.addEventListener("click", (e) => {
  if (e.target === lightbox || e.target === lbBackdrop) closeLightbox();
});

// Nawigacja klawiaturą — 0ms animacji (Emil Kowalski Hard Rule #1)
document.addEventListener("keydown", (e) => {
  if (lightbox.hidden) return;
  if (e.key === "Escape") closeLightbox({ instant: true });
  if (e.key === "ArrowLeft") showLightbox(lbIndex - 1, { instant: true });
  if (e.key === "ArrowRight") showLightbox(lbIndex + 1, { instant: true });
});

// Gest przeciągania zdjęcia w pionie (flick-to-dismiss) oraz w poziomie (kolejne zdjęcie)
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
    const dampedY = rubberband(rawY, 260);
    const scale = Math.max(0.9, 1 - Math.abs(rawY) / 1400);
    const backdropAlpha = Math.max(0.25, 1 - Math.abs(rawY) / 360);
    lbFigure.style.transform = `translateY(${dampedY}px) scale(${scale})`;
    lbBackdrop.style.opacity = String(backdropAlpha);
  } else {
    const dampedX = rubberband(rawX, 180);
    lbFigure.style.transform = `translateX(${dampedX}px)`;
  }
});

const endLbDrag = (e) => {
  if (!lbDrag || e.pointerId !== lbDrag.id) return;
  const { axis, dx, dy, startTime } = lbDrag;
  const elapsed = Math.max(1, performance.now() - startTime);
  lbFigure.classList.remove("dragging");
  lbDrag = null;

  if (!axis) return;

  if (axis === "y") {
    const velocityY = Math.abs(dy) / elapsed;
    if (Math.abs(dy) > 90 || velocityY > 0.11) {
      closeLightbox();
      return;
    }
  } else if (axis === "x") {
    const velocityX = Math.abs(dx) / elapsed;
    if (Math.abs(dx) > 65 || velocityX > 0.11) {
      lbFigure.style.transform = "";
      showLightbox(dx < 0 ? lbIndex + 1 : lbIndex - 1);
      return;
    }
  }

  lbFigure.style.transform = "";
  lbBackdrop.style.opacity = "";
};

lbFigure.addEventListener("pointerup", endLbDrag);
lbFigure.addEventListener("pointercancel", endLbDrag);

/* ---------- 9. Walidacja formularza zapisów ---------- */
const successBox = document.getElementById("formSuccess");
const resetBtn = document.getElementById("formReset");
const submitBtnContent = document.getElementById("submitBtnContent");

const validators = {
  name(value) {
    const v = value.trim();
    if (!v) return "Podaj imię i nazwisko.";
    if (v.length < 3) return "Imię powinno mieć co najmniej 3 znaki.";
    if (!/^[\p{L}][\p{L}\s.'-]+$/u.test(v))
      return "Dozwolone są tylko litery, spacje i myślniki.";
    return null;
  },
  phone(value) {
    const v = value.replace(/[\s-]/g, "");
    if (!v) return "Podaj numer telefonu.";
    if (!/^(\+48)?\d{9}$/.test(v))
      return "Numer powinien mieć 9 cyfr (np. 500 100 200).";
    return null;
  },
  email(value) {
    const v = value.trim();
    if (!v) return null;
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v))
      return "Podaj poprawny adres e-mail.";
    return null;
  },
  training(value) {
    return value ? null : "Wybierz ścieżkę treningową.";
  },
  consent(_, field) {
    return field.checked ? null : "Zaznacz zgodę na kontakt telefoniczny.";
  },
};

function validateField(field) {
  const validator = validators[field.name];
  if (!validator) return true;

  const error = validator(field.value, field);
  const group = field.closest(".form-group");
  const errorEl = group.querySelector(".field-error");

  group.classList.toggle("invalid", Boolean(error));
  group.classList.toggle(
    "valid",
    !error && field.type !== "checkbox" && field.value.trim() !== ""
  );
  if (errorEl) errorEl.textContent = error || "";
  return !error;
}

const validatedFields = ["name", "phone", "email", "training"].map(
  (n) => form.elements[n]
);

validatedFields.forEach((field) => {
  field.addEventListener("blur", () => validateField(field));
  field.addEventListener("input", () => {
    if (field.closest(".form-group").classList.contains("invalid")) {
      validateField(field);
    }
  });
  field.addEventListener("change", () => validateField(field));
});

form.elements.consent.addEventListener("change", () =>
  validateField(form.elements.consent)
);

form.addEventListener("submit", (e) => {
  e.preventDefault();

  const fieldsToCheck = [...validatedFields, form.elements.consent];
  const results = fieldsToCheck.map((f) => validateField(f));

  if (results.includes(false)) {
    const firstInvalid = form.querySelector(
      ".form-group.invalid input, .form-group.invalid select, .form-group.invalid input[type='checkbox']"
    );
    if (firstInvalid) {
      firstInvalid.focus({ preventScroll: true });
      firstInvalid.scrollIntoView({
        behavior: prefersReducedMotion() ? "auto" : "smooth",
        block: "center",
      });
    }
    return;
  }

  // Subtelny blur-masking na przycisku podczas zmiany stanu (Emil recipe)
  const userName = form.elements.name.value.trim().split(" ")[0];
  submitBtnContent.classList.add("transitioning");

  setTimeout(() => {
    submitBtnContent.classList.remove("transitioning");
    successBox.hidden = false;
    form.setAttribute("aria-hidden", "true");
    form.style.visibility = "hidden";

    showToast({
      title: `Do zobaczenia na sali, ${userName}!`,
      description: "Zgłoszenie zostało zapisane. Oddzwonimy w ciągu 24 h.",
    });
  }, 160);
});

resetBtn.addEventListener("click", () => {
  form.reset();
  form
    .querySelectorAll(".form-group")
    .forEach((g) => g.classList.remove("invalid", "valid"));
  form.querySelectorAll(".field-error").forEach((el) => (el.textContent = ""));
  if (selectedSlotBox) {
    selectedSlotBox.hidden = true;
    selectedSlotText.textContent = "";
  }
  successBox.hidden = true;
  form.removeAttribute("aria-hidden");
  form.style.visibility = "";
  form.elements.name.focus();
});

/* ---------- 10. Aktualny rok w stopce ---------- */
document.getElementById("currentYear").textContent = new Date().getFullYear();
