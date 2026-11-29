/* =============================================================
   REKSIO TEAM – script.js (Vanilla JS, bez frameworków)
   Moduły:
   1. Navbar: stan po scrollu + aktywny link
   2. Menu hamburger (mobile)
   3. Slider tła w Hero + kropki
   4. Animacje pojawiania (Intersection Observer)
   5. Filtr zajęć w grafiku
   6. Animowane liczniki statystyk
   7. Lightbox galerii
   8. Walidacja formularza zapisów
   9. Roczne prawo autorskie w stopce
============================================================== */

"use strict";

/* ---------- 1. Navbar: cień po przewinięciu + aktywna sekcja ---------- */
const navbar = document.getElementById("navbar");

const onScroll = () => {
  navbar.classList.toggle("scrolled", window.scrollY > 40);
};
window.addEventListener("scroll", onScroll, { passive: true });
onScroll(); // stan początkowy

// Podświetlanie linku odpowiadającego widocznej sekcji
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
  { rootMargin: "-40% 0px -55% 0px" } // sekcja "na środku" ekranu
);
sections.forEach((section) => sectionObserver.observe(section));

/* ---------- 2. Menu hamburger ---------- */
const hamburger = document.getElementById("hamburger");
const navMenu = document.getElementById("navLinks");

const closeMenu = () => {
  hamburger.classList.remove("open");
  navMenu.classList.remove("open");
  document.body.classList.remove("nav-open");
  hamburger.setAttribute("aria-expanded", "false");
  hamburger.setAttribute("aria-label", "Otwórz menu");
};

hamburger.addEventListener("click", () => {
  const isOpen = navMenu.classList.toggle("open");
  hamburger.classList.toggle("open", isOpen);
  document.body.classList.toggle("nav-open", isOpen);
  hamburger.setAttribute("aria-expanded", String(isOpen));
  hamburger.setAttribute("aria-label", isOpen ? "Zamknij menu" : "Otwórz menu");
});

// Zamknij menu po kliknięciu w link
navMenu.querySelectorAll("a").forEach((link) =>
  link.addEventListener("click", closeMenu)
);

// Zamknij po kliknięciu w tło (overlay)
document.body.addEventListener("click", (e) => {
  if (
    document.body.classList.contains("nav-open") &&
    !navMenu.contains(e.target) &&
    !hamburger.contains(e.target)
  ) {
    closeMenu();
  }
});

// Zamknij po ESC
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && document.body.classList.contains("nav-open")) {
    closeMenu();
  }
});

// Wróć do trybu desktopowego przy zmianie rozmiaru
window.addEventListener("resize", () => {
  if (window.innerWidth > 900) closeMenu();
});

/* ---------- 3. Slider tła w Hero (dynamiczne tło) ---------- */
const slides = document.querySelectorAll(".hero-slide");
const dotsWrap = document.getElementById("heroDots");
let currentSlide = 0;
let slideTimer;

// Budowa kropek sterujących
slides.forEach((_, i) => {
  const dot = document.createElement("button");
  dot.className = `hero-dot${i === 0 ? " active" : ""}`;
  dot.type = "button";
  dot.setAttribute("role", "tab");
  dot.setAttribute("aria-label", `Slajd ${i + 1}`);
  dot.addEventListener("click", () => goToSlide(i));
  dotsWrap.appendChild(dot);
});
const dots = dotsWrap.querySelectorAll(".hero-dot");

function goToSlide(index) {
  slides[currentSlide].classList.remove("active");
  dots[currentSlide].classList.remove("active");
  currentSlide = (index + slides.length) % slides.length;
  slides[currentSlide].classList.add("active");
  dots[currentSlide].classList.add("active");
  restartSlider();
}

function restartSlider() {
  clearInterval(slideTimer);
  slideTimer = setInterval(() => goToSlide(currentSlide + 1), 6000);
}

// Auto-rotacja tylko gdy użytkownik nie woli ograniczonego ruchu
if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
  restartSlider();
}

/* ---------- 4. Animacje pojawiania przy scrollu (IO) ---------- */
const revealElements = document.querySelectorAll(".reveal");

// Delikatne opóźnienie kaskadowe wewnątrz siatek
document
  .querySelectorAll(
    ".cards-grid, .schedule-grid, .stats-grid, .gallery-grid, .hero-content"
  )
  .forEach((group) => {
    [...group.querySelectorAll(":scope > .reveal, :scope > * > .reveal")].forEach(
      (el, i) => el.style.setProperty("--delay", `${i * 90}ms`)
    );
  });

const revealObserver = new IntersectionObserver(
  (entries, observer) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("visible");
        observer.unobserve(entry.target); // animacja jednorazowo
      }
    });
  },
  { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
);
revealElements.forEach((el) => revealObserver.observe(el));

/* ---------- 5. Filtr zajęć w grafiku ---------- */
const filterBar = document.getElementById("filterBar");
const classItems = document.querySelectorAll(".class-item");
const filterEmpty = document.getElementById("filterEmpty");

filterBar.addEventListener("click", (e) => {
  const btn = e.target.closest(".filter-btn");
  if (!btn) return;

  // Stan aktywnego przycisku
  filterBar.querySelectorAll(".filter-btn").forEach((b) =>
    b.classList.remove("active")
  );
  btn.classList.add("active");

  const filter = btn.dataset.filter;
  let visibleCount = 0;

  classItems.forEach((item) => {
    const match = filter === "all" || item.dataset.category === filter;
    item.classList.toggle("hidden", !match);
    if (match) visibleCount++;
  });

  // Komunikat "brak wyników" (gdyby wszystkie dni były puste)
  const visibleDays = [...document.querySelectorAll(".day-col")].filter(
    (col) => col.querySelector(".class-item:not(.hidden)")
  ).length;
  filterEmpty.hidden = visibleCount > 0 && visibleDays > 0;
});

/* ---------- 6. Animowane liczniki statystyk ---------- */
const statNumbers = document.querySelectorAll(".stat-number");

// Odliczanie od zera do wartości `data-target` przy wejściu w kadr
const animateCounter = (el) => {
  const target = Number(el.dataset.target);
  const suffix = el.dataset.suffix || "";
  const duration = 1800; // ms
  const start = performance.now();

  const tick = (now) => {
    const progress = Math.min((now - start) / duration, 1);
    // ease-out: szybki start, spokojne wyhamowanie
    const eased = 1 - Math.pow(1 - progress, 3);
    el.textContent = Math.round(target * eased).toLocaleString("pl-PL") + suffix;
    if (progress < 1) requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
};

const statsObserver = new IntersectionObserver(
  (entries, observer) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        animateCounter(entry.target);
        observer.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.5 }
);
statNumbers.forEach((num) => statsObserver.observe(num));

/* ---------- 7. Lightbox galerii ---------- */
const galleryItems = document.querySelectorAll(".gallery-item");
const lightbox = document.getElementById("lightbox");
const lbImage = document.getElementById("lbImage");
const lbCaption = document.getElementById("lbCaption");
const lbCounter = document.getElementById("lbCounter");
const lbClose = document.getElementById("lbClose");
const lbPrev = document.getElementById("lbPrev");
const lbNext = document.getElementById("lbNext");

let lbIndex = 0;
let lastFocused = null; // element do przywrócenia fokusu

// Dane galerii z DOM (src + alt + podpis)
const galleryData = [...galleryItems].map((item) => ({
  src: item.querySelector("img").src,
  alt: item.querySelector("img").alt,
  caption: item.querySelector("figcaption").textContent,
}));

function showLightbox(index) {
  lbIndex = (index + galleryData.length) % galleryData.length;
  const data = galleryData[lbIndex];
  lbImage.src = data.src;
  lbImage.alt = data.alt;
  lbCaption.textContent = data.caption;
  lbCounter.textContent = `${lbIndex + 1} / ${galleryData.length}`;
}

function openLightbox(index) {
  lastFocused = document.activeElement;
  showLightbox(index);
  lightbox.hidden = false;
  // wymuszenie reflow, aby zadziałała animacja opacity
  void lightbox.offsetWidth;
  lightbox.classList.add("open");
  document.body.style.overflow = "hidden"; // blokada scrolla
  lbClose.focus();
}

function closeLightbox() {
  lightbox.classList.remove("open");
  document.body.style.overflow = "";
  setTimeout(() => {
    lightbox.hidden = true;
    if (lastFocused) lastFocused.focus();
  }, 300);
}

galleryItems.forEach((item, i) =>
  item.addEventListener("click", () => openLightbox(i))
);
lbClose.addEventListener("click", closeLightbox);
lbPrev.addEventListener("click", () => showLightbox(lbIndex - 1));
lbNext.addEventListener("click", () => showLightbox(lbIndex + 1));

// Klik w ciemne tło zamyka podgląd
lightbox.addEventListener("click", (e) => {
  if (e.target === lightbox) closeLightbox();
});

// Sterowanie klawiaturą
document.addEventListener("keydown", (e) => {
  if (lightbox.hidden) return;
  if (e.key === "Escape") closeLightbox();
  if (e.key === "ArrowLeft") showLightbox(lbIndex - 1);
  if (e.key === "ArrowRight") showLightbox(lbIndex + 1);
});

/* ---------- 8. Walidacja formularza zapisów ---------- */
const form = document.getElementById("signupForm");
const successBox = document.getElementById("formSuccess");
const resetBtn = document.getElementById("formReset");

// Reguły walidacji: [test wartości] -> komunikat błędu (null = ok)
const validators = {
  name(value) {
    const v = value.trim();
    if (!v) return "Podaj imię i nazwisko.";
    if (v.length < 3) return "Imię powinno mieć co najmniej 3 znaki.";
    if (!/^[\p{L}][\p{L}\s.'-]+$/u.test(v)) return "Dozwolone są tylko litery, spacje i myślniki.";
    return null;
  },
  phone(value) {
    const v = value.replace(/[\s-]/g, "");
    if (!v) return "Podaj numer telefonu.";
    if (!/^(\+48)?\d{9}$/.test(v)) return "Numer powinien mieć 9 cyfr (np. 500100200).";
    return null;
  },
  email(value) {
    const v = value.trim();
    if (!v) return null; // pole opcjonalne
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)) return "Podaj poprawny adres e-mail.";
    return null;
  },
  training(value) {
    return value ? null : "Wybierz rodzaj treningu.";
  },
  consent(_, field) {
    return field.checked ? null : "Zaznacz zgodę, aby wysłać zgłoszenie.";
  },
};

// Walidacja jednego pola: na blur / na bieżąco po pierwszym błędzie
function validateField(field) {
  const validator = validators[field.name];
  if (!validator) return true;

  const error = validator(field.value, field);
  const group = field.closest(".form-group");
  const errorEl = group.querySelector(".field-error");

  group.classList.toggle("invalid", Boolean(error));
  group.classList.toggle("valid", !error && field.value.trim() !== "");
  if (errorEl) errorEl.textContent = error || "";
  return !error;
}

// Pola walidowane na bieżąco
const validatedFields = ["name", "phone", "email", "training"].map((n) =>
  form.elements[n]
);
validatedFields.forEach((field) => {
  field.addEventListener("blur", () => validateField(field));
  field.addEventListener("input", () => {
    // poprawka na bieżąco tylko gdy pole było już oznaczone jako błędne
    if (field.closest(".form-group").classList.contains("invalid")) {
      validateField(field);
    }
  });
  field.addEventListener("change", () => validateField(field));
});
form.elements.consent.addEventListener("change", () =>
  validateField(form.elements.consent)
);

// Submit: pełna walidacja -> komunikat potwierdzenia
form.addEventListener("submit", (e) => {
  e.preventDefault();

  const fieldsToCheck = [...validatedFields, form.elements.consent];
  const results = fieldsToCheck.map((f) => validateField(f));

  if (results.includes(false)) {
    // przeskocz do pierwszego błędnego pola
    const firstInvalid = form.querySelector(".form-group.invalid input, .form-group.invalid select");
    if (firstInvalid) {
      firstInvalid.focus({ preventScroll: true });
      firstInvalid.scrollIntoView({ behavior: "smooth", block: "center" });
    }
    return;
  }

  // Sukces: pokaż potwierdzenie (bez backendu – symulacja wysyłki)
  successBox.hidden = false;
  form.setAttribute("aria-hidden", "true");
  form.style.visibility = "hidden";
});

// Reset po potwierdzeniu
resetBtn.addEventListener("click", () => {
  form.reset();
  form.querySelectorAll(".form-group").forEach((g) =>
    g.classList.remove("invalid", "valid")
  );
  form.querySelectorAll(".field-error").forEach((el) => (el.textContent = ""));
  successBox.hidden = true;
  form.removeAttribute("aria-hidden");
  form.style.visibility = "";
  form.elements.name.focus();
});

/* ---------- 9. Rok w stopce ---------- */
document.getElementById("currentYear").textContent = new Date().getFullYear();
