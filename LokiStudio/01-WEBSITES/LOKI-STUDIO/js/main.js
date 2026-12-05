/* ==========================================================================
   LOKI STUDIO — Main Bootstrap, Data Loader, Reveal, Parallax,
                 Interactive Material Board, FAQ Accordion & Contact Form
   ========================================================================== */
(function () {
  "use strict";

  const NS = (window.LokiStudio = window.LokiStudio || {});
  const BOARD_KEY = "loki_studio_material_board_v1";

  NS.esc = function (value) {
    return String(value ?? "").replace(
      /[&<>"']/g,
      (c) =>
        ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
          c
        ],
    );
  };

  function getBase() {
    return document.documentElement.dataset.base || "./";
  }

  async function loadJson(relPath) {
    try {
      const res = await fetch(getBase() + relPath);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return await res.json();
    } catch {
      return null;
    }
  }

  /* --- 1. Scroll Reveal Observer --- */
  function initReveal() {
    document.documentElement.classList.add("js-enabled");
    const els = document.querySelectorAll("[data-reveal]");
    if (!els.length) return;

    const reduced =
      window.matchMedia &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced || !("IntersectionObserver" in window)) {
      els.forEach((el) => el.classList.add("is-visible"));
      return;
    }

    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" },
    );

    els.forEach((el) => io.observe(el));
  }

  /* --- 2. Subtle Parallax on Panoramic Photos --- */
  function initParallax() {
    const frames = [...document.querySelectorAll("[data-parallax]")];
    if (!frames.length) return;
    const reduced =
      window.matchMedia &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) return;

    let ticking = false;
    function update() {
      ticking = false;
      const vh = window.innerHeight || 800;
      frames.forEach((img) => {
        const parent = img.parentElement;
        if (!parent) return;
        const rect = parent.getBoundingClientRect();
        if (rect.bottom < 0 || rect.top > vh) return;
        const progress = (rect.top + rect.height) / (vh + rect.height);
        const shift = (progress - 0.5) * 12; // subtle -6% .. +6%
        img.style.transform = `translate3d(0, ${shift.toFixed(2)}%, 0)`;
      });
    }

    window.addEventListener(
      "scroll",
      () => {
        if (!ticking) {
          ticking = true;
          window.requestAnimationFrame(update);
        }
      },
      { passive: true },
    );
    update();
  }

  /* --- 3. FAQ Accordion --- */
  function initFaq(faqData) {
    const lists = document.querySelectorAll("[data-faq-list]");
    lists.forEach((list) => {
      const limit = Number(list.dataset.faqLimit || 0);
      if (Array.isArray(faqData) && faqData.length && list.dataset.faqDynamic === "1") {
        const items = limit > 0 ? faqData.slice(0, limit) : faqData;
        list.innerHTML = items
          .map(
            (item, i) => `
            <div class="faq-item${i === 0 ? " is-open" : ""}">
              <h3>
                <button type="button" class="faq-trigger" aria-expanded="${i === 0}" aria-controls="faq-panel-${i}-${list.id || "main"}">
                  <span>${NS.esc(item.q)}</span>
                  <span class="faq-icon" aria-hidden="true"></span>
                </button>
              </h3>
              <div class="faq-panel" id="faq-panel-${i}-${list.id || "main"}">
                <div class="faq-panel__inner">
                  <p>${NS.esc(item.a)}</p>
                </div>
              </div>
            </div>`,
          )
          .join("");
      }

      list.addEventListener("click", (e) => {
        const btn = e.target.closest(".faq-trigger");
        if (!btn) return;
        const item = btn.closest(".faq-item");
        const willOpen = !item.classList.contains("is-open");
        list.querySelectorAll(".faq-item.is-open").forEach((other) => {
          if (other !== item) {
            other.classList.remove("is-open");
            other.querySelector(".faq-trigger")?.setAttribute("aria-expanded", "false");
          }
        });
        item.classList.toggle("is-open", willOpen);
        btn.setAttribute("aria-expanded", String(willOpen));
      });
    });
  }

  /* --- 4. Interactive MATERIAL BOARD --- */
  function readBoard() {
    try {
      const parsed = JSON.parse(window.localStorage.getItem(BOARD_KEY) || "null");
      if (parsed && Array.isArray(parsed.materials) && Array.isArray(parsed.colors)) {
        return parsed;
      }
    } catch {}
    return {
      materials: ["wood", "stone", "textiles"],
      colors: ["ivory", "sand", "charcoal"],
    };
  }

  function saveBoard(state) {
    try {
      window.localStorage.setItem(BOARD_KEY, JSON.stringify(state));
    } catch {}
  }

  function formatBoardSummary(state, materials, colors) {
    const matNames = state.materials
      .map((id) => materials.find((m) => m.id === id))
      .filter(Boolean)
      .map((m) => `${m.name} (${m.latin})`);
    const colNames = state.colors
      .map((id) => colors.find((c) => c.id === id))
      .filter(Boolean)
      .map((c) => `${c.name} ${c.hex}`);
    if (!matNames.length && !colNames.length) return "";
    const parts = [];
    if (matNames.length) parts.push(`Materiały: ${matNames.join(", ")}`);
    if (colNames.length) parts.push(`Kolorystyka: ${colNames.join(", ")}`);
    return parts.join(" | ");
  }

  function initMaterialBoard(content) {
    const grid = document.getElementById("materials-grid");
    const paletteWrap = document.getElementById("palette-picker");
    const canvas = document.getElementById("board-canvas");
    const countEl = document.getElementById("board-count");
    const statusEl = document.getElementById("board-status");
    const clearBtn = document.getElementById("board-clear");
    const copyBtn = document.getElementById("board-copy");
    if (!grid || !content?.materials) return;

    const base = getBase();
    const materials = content.materials;
    const colors = content.colorSwatches || [];
    let state = readBoard();

    const PRESETS = {
      "natural-elegance": {
        materials: ["wood", "stone", "textiles", "ceramics"],
        colors: ["ivory", "sand", "taupe"],
      },
      "walnut-olive": {
        materials: ["wood", "marble", "metals"],
        colors: ["dark-brown", "olive", "ivory", "sand"],
      },
      "charcoal-stone": {
        materials: ["concrete", "wood", "stone", "metals"],
        colors: ["charcoal", "dark-brown", "ivory"],
      },
      "terracotta-warmth": {
        materials: ["stone", "wood", "textiles", "colors"],
        colors: ["ivory", "sand", "terracotta", "taupe"],
      },
    };

    function render() {
      grid.innerHTML = materials
        .map((m, idx) => {
          const selected = state.materials.includes(m.id);
          return `
          <article class="material-card${selected ? " is-selected" : ""}">
            <div class="material-card__media">
              <img src="${NS.esc(base + m.image)}" alt="${NS.esc(`${m.name} — ${m.latin}`)}" loading="lazy" />
              <span class="material-card__dot" style="background:${NS.esc(m.swatch)}" aria-hidden="true"></span>
            </div>
            <div class="material-card__body">
              <span class="material-card__group">${NS.esc(m.group)}</span>
              <h3>${NS.esc(m.name)}</h3>
              <span class="material-card__latin">${NS.esc(m.latin)}</span>
              <p>${NS.esc(m.description)}</p>
              <div class="material-card__actions">
                <button type="button" class="board-toggle" data-toggle-mat="${NS.esc(m.id)}" aria-pressed="${selected}">
                  ${selected ? "✓ Na tablicy" : "+ Do tablicy"}
                </button>
                <button type="button" class="zoom-btn" data-zoom-mat="${idx}" aria-label="Powiększ próbkę: ${NS.esc(m.name)}">Powiększ ↗</button>
              </div>
            </div>
          </article>`;
        })
        .join("");

      if (paletteWrap) {
        paletteWrap.innerHTML = colors
          .map((c) => {
            const selected = state.colors.includes(c.id);
            return `
            <button type="button" class="color-tile${selected ? " is-selected" : ""}" data-toggle-col="${NS.esc(c.id)}" aria-pressed="${selected}" title="${NS.esc(c.role)}">
              <span class="color-tile__swatch" style="background:${NS.esc(c.hex)}"></span>
              <span class="color-tile__name">${NS.esc(c.name)}</span>
              <span class="color-tile__hex">${NS.esc(c.hex)}</span>
            </button>`;
          })
          .join("");
      }

      if (canvas) {
        const chosenMats = state.materials
          .map((id) => materials.find((m) => m.id === id))
          .filter(Boolean);
        const chosenCols = state.colors
          .map((id) => colors.find((c) => c.id === id))
          .filter(Boolean);
        const total = chosenMats.length + chosenCols.length;
        if (countEl) countEl.textContent = `${chosenMats.length} mat. · ${chosenCols.length} kol.`;

        if (!total) {
          canvas.innerHTML = `<div class="board-empty">Kliknij „+ Do tablicy” na dowolnym materiale lub próbce koloru, aby skomponować własny Material Board LOKI STUDIO.</div>`;
        } else {
          canvas.innerHTML =
            chosenMats
              .map(
                (m) => `
              <div class="board-chip">
                <img class="board-chip__vis" src="${NS.esc(base + m.image)}" alt="${NS.esc(m.name)}" />
                <div class="board-chip__info">
                  <span><strong>${NS.esc(m.name)}</strong></span>
                  <button type="button" class="board-chip__remove" data-remove-mat="${NS.esc(m.id)}" aria-label="Usuń ${NS.esc(m.name)} z tablicy">×</button>
                </div>
              </div>`,
              )
              .join("") +
            chosenCols
              .map(
                (c) => `
              <div class="board-chip">
                <div class="board-chip__vis" style="background:${NS.esc(c.hex)}"></div>
                <div class="board-chip__info">
                  <span><strong>${NS.esc(c.name)}</strong> <small style="color:var(--sand)">${NS.esc(c.hex)}</small></span>
                  <button type="button" class="board-chip__remove" data-remove-col="${NS.esc(c.id)}" aria-label="Usuń kolor ${NS.esc(c.name)} z tablicy">×</button>
                </div>
              </div>`,
              )
              .join("");
        }
      }

      saveBoard(state);
    }

    grid.addEventListener("click", (e) => {
      const tgl = e.target.closest("[data-toggle-mat]");
      if (tgl) {
        const id = tgl.dataset.toggleMat;
        state.materials = state.materials.includes(id)
          ? state.materials.filter((x) => x !== id)
          : [...state.materials, id];
        if (statusEl) statusEl.textContent = "Zaktualizowano Twoją tablicę materiałową.";
        render();
        return;
      }
      const zoom = e.target.closest("[data-zoom-mat]");
      if (zoom && NS.lightbox) {
        const lbList = materials.map((m) => ({
          src: base + m.image,
          caption: `${m.name} (${m.latin}) — ${m.finish}`,
          alt: m.name,
        }));
        NS.lightbox.open(lbList, Number(zoom.dataset.zoomMat));
      }
    });

    paletteWrap?.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-toggle-col]");
      if (!btn) return;
      const id = btn.dataset.toggleCol;
      state.colors = state.colors.includes(id)
        ? state.colors.filter((x) => x !== id)
        : [...state.colors, id];
      if (statusEl) statusEl.textContent = "Zaktualizowano paletę kolorów.";
      render();
    });

    canvas?.addEventListener("click", (e) => {
      const rm = e.target.closest("[data-remove-mat]");
      if (rm) {
        state.materials = state.materials.filter((x) => x !== rm.dataset.removeMat);
        render();
        return;
      }
      const rc = e.target.closest("[data-remove-col]");
      if (rc) {
        state.colors = state.colors.filter((x) => x !== rc.dataset.removeCol);
        render();
      }
    });

    document.querySelectorAll("[data-board-preset]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const p = PRESETS[btn.dataset.boardPreset];
        if (!p) return;
        state = { materials: [...p.materials], colors: [...p.colors] };
        if (statusEl) statusEl.textContent = `Wczytano zestaw: ${btn.textContent.trim()}.`;
        render();
      });
    });

    clearBtn?.addEventListener("click", () => {
      state = { materials: [], colors: [] };
      if (statusEl) statusEl.textContent = "Wyczyszczono tablicę.";
      render();
    });

    copyBtn?.addEventListener("click", async () => {
      const summary = formatBoardSummary(state, materials, colors);
      if (!summary) {
        if (statusEl) statusEl.textContent = "Dodaj najpierw przynajmniej jeden materiał lub kolor.";
        return;
      }
      try {
        await navigator.clipboard.writeText(`LOKI STUDIO — mój Material Board:\n${summary}`);
        if (statusEl) statusEl.textContent = "Skopiowano zestawienie do schowka.";
      } catch {
        if (statusEl) statusEl.textContent = `Zestawienie: ${summary}`;
      }
    });

    render();
  }

  /* --- 5. Hydrate Editable Contact Details (zero invented phone/address) --- */
  function hydrateContact(content) {
    const c = content?.contact;
    if (!c) return;
    document.querySelectorAll("[data-contact-field]").forEach((el) => {
      const key = el.dataset.contactField;
      if (key === "email") {
        if (c.email) {
          el.innerHTML = `<a href="mailto:${NS.esc(c.email)}">${NS.esc(c.email)}</a>`;
          el.classList.remove("contact-card__val--placeholder");
        } else {
          el.textContent = c.emailPlaceholder;
          el.classList.add("contact-card__val--placeholder");
        }
      } else if (key === "phone") {
        if (c.phone) {
          el.innerHTML = `<a href="tel:${NS.esc(c.phone.replace(/\s+/g, ""))}">${NS.esc(c.phone)}</a>`;
          el.classList.remove("contact-card__val--placeholder");
        } else {
          el.textContent = c.phonePlaceholder;
          el.classList.add("contact-card__val--placeholder");
        }
      } else if (c[key]) {
        el.textContent = c[key];
      }
    });
  }

  /* --- 6. Contact Form (pages/kontakt.html) --- */
  function initContactForm(content) {
    const form = document.getElementById("contact-form");
    if (!form) return;

    const statusBox = document.getElementById("form-status");
    const typeSelect = document.getElementById("field-type");
    const boardAttach = document.getElementById("board-attachment");
    const boardText = document.getElementById("board-attachment-text");
    const boardCheck = document.getElementById("include-board");

    // Pre-select service from ?usluga=...
    const params = new URLSearchParams(window.location.search);
    const usluga = params.get("usluga");
    if (usluga && typeSelect) {
      const match = [...typeSelect.options].find(
        (o) => o.value.toLowerCase() === usluga.toLowerCase() || o.textContent.toLowerCase().includes(usluga.toLowerCase()),
      );
      if (match) typeSelect.value = match.value;
    }

    // Attach Material Board summary if available
    let boardSummary = "";
    if (content?.materials) {
      boardSummary = formatBoardSummary(readBoard(), content.materials, content.colorSwatches || []);
      if (boardSummary && boardAttach && boardText) {
        boardText.textContent = boardSummary;
        boardAttach.classList.add("is-visible");
      }
    }

    function setError(name, msg) {
      const input = form.elements[name];
      const field = input?.closest(".form-field");
      const err = field?.querySelector(".form-error");
      if (field) field.classList.toggle("has-error", Boolean(msg));
      if (err) err.textContent = msg || "";
    }

    form.querySelectorAll("input, select, textarea").forEach((inp) => {
      inp.addEventListener("input", () => setError(inp.name, ""));
    });

    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const name = form.elements.name.value.trim();
      const email = form.elements.email.value.trim();
      const phone = form.elements.phone.value.trim();
      const type = form.elements.type.value.trim();
      const message = form.elements.message.value.trim();

      let valid = true;
      if (name.length < 2) {
        setError("name", "Podaj swoje imię (minimum 2 znaki).");
        valid = false;
      }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
        setError("email", "Podaj poprawny adres e-mail.");
        valid = false;
      }
      if (phone && !/^[+\d\s()\-]{6,22}$/.test(phone)) {
        setError("phone", "Sprawdź format numeru telefonu (lub pozostaw pole puste).");
        valid = false;
      }
      if (!type) {
        setError("type", "Wybierz rodzaj projektu.");
        valid = false;
      }
      if (message.length < 10) {
        setError("message", "Opisz krótko swoją przestrzeń (minimum 10 znaków).");
        valid = false;
      }

      if (!valid) {
        form.querySelector(".has-error input, .has-error select, .has-error textarea")?.focus();
        return;
      }

      const includeBoard = boardSummary && (!boardCheck || boardCheck.checked);
      const formatted = [
        "Zapytanie projektowe — LOKI STUDIO",
        `Imię: ${name}`,
        `E-mail: ${email}`,
        `Telefon: ${phone || "nie podano"}`,
        `Rodzaj projektu: ${type}`,
        includeBoard ? `Material Board: ${boardSummary}` : null,
        "",
        "Wiadomość:",
        message,
      ]
        .filter((x) => x !== null)
        .join("\n");

      const studioEmail = content?.contact?.email || "";
      const mailtoHref = studioEmail
        ? `mailto:${encodeURIComponent(studioEmail)}?subject=${encodeURIComponent(`Zapytanie: ${type} — ${name}`)}&body=${encodeURIComponent(formatted)}`
        : "";

      if (statusBox) {
        statusBox.innerHTML = `
          <span class="eyebrow">Zapytanie przygotowane</span>
          <h3 class="display-sm" style="margin-bottom:0.5rem;">Dziękujemy, ${NS.esc(name)}.</h3>
          <p class="muted" style="margin:0;font-size:0.88rem;">
            Ta strona działa jako statyczny serwis GitHub Pages (bez podłączonego serwera pocztowego).
            Poniżej znajduje się gotowa treść Twojego zapytania — skopiuj ją lub podepnij własny adres e-mail / Formspree w <code>data/content.json</code>.
          </p>
          <pre id="prepared-inquiry">${NS.esc(formatted)}</pre>
          <div style="display:flex;flex-wrap:wrap;gap:0.75rem;align-items:center;">
            <button type="button" class="btn btn--primary btn--sm" id="copy-inquiry-btn">Kopiuj treść zapytania</button>
            ${mailtoHref ? `<a class="btn btn--outline btn--sm" href="${NS.esc(mailtoHref)}">Otwórz w programie pocztowym ↗</a>` : ""}
            <span id="copy-inquiry-msg" style="font-size:0.76rem;color:var(--taupe-ink);" role="status"></span>
          </div>
        `;
        statusBox.classList.add("is-visible");
        statusBox.scrollIntoView({ behavior: "smooth", block: "nearest" });

        document.getElementById("copy-inquiry-btn")?.addEventListener("click", async () => {
          const msgEl = document.getElementById("copy-inquiry-msg");
          try {
            await navigator.clipboard.writeText(formatted);
            if (msgEl) msgEl.textContent = "Skopiowano do schowka.";
          } catch {
            if (msgEl) msgEl.textContent = "Zaznacz tekst powyżej i skopiuj ręcznie.";
          }
        });
      }
    });
  }

  /* --- 7. Dynamic Footer Year & Bootstrap --- */
  async function boot() {
    document.querySelectorAll("[data-year]").forEach((el) => {
      el.textContent = String(new Date().getFullYear());
    });

    NS.initNavigation?.();
    NS.initGallerySuite?.();
    initReveal();
    initParallax();

    const page = document.body.dataset.page || "";
    const content = await loadJson("data/content.json");
    hydrateContact(content);
    initFaq(content?.faq);

    if (page === "home") {
      NS.initHeroSlider?.(content?.heroSlides);
      initMaterialBoard(content);
    } else if (page === "projekty") {
      const pData = await loadJson("data/projects.json");
      NS.initPortfolio?.(pData, getBase());
    } else if (page === "oferta") {
      const sData = await loadJson("data/services.json");
      NS.initServices?.(sData, getBase());
    } else if (page === "inspiracje") {
      const aData = await loadJson("data/articles.json");
      NS.initInspiration?.(aData, getBase());
    } else if (page === "proces") {
      initMaterialBoard(content);
    } else if (page === "kontakt") {
      initContactForm(content);
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();
