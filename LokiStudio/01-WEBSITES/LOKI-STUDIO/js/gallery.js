/* ==========================================================================
   LOKI STUDIO — Lightbox, Portfolio Filtering/Search, Oferta & Inspiracje
   ========================================================================== */
(function () {
  "use strict";

  const NS = (window.LokiStudio = window.LokiStudio || {});

  /* --- 1. Fullscreen Accessible Lightbox --- */
  function createLightbox() {
    let el = document.getElementById("loki-lightbox");
    if (!el) {
      el = document.createElement("div");
      el.id = "loki-lightbox";
      el.className = "lightbox";
      el.setAttribute("role", "dialog");
      el.setAttribute("aria-modal", "true");
      el.setAttribute("aria-label", "Podgląd fotografii");
      el.innerHTML = `
        <div class="lightbox__top">
          <span id="lb-counter">01 / 01</span>
          <button type="button" class="lightbox__btn" id="lb-close" aria-label="Zamknij podgląd">×</button>
        </div>
        <div class="lightbox__stage">
          <button type="button" class="lightbox__btn lightbox__nav lightbox__nav--prev" id="lb-prev" aria-label="Poprzednie zdjęcie">←</button>
          <img id="lb-img" src="" alt="" />
          <button type="button" class="lightbox__btn lightbox__nav lightbox__nav--next" id="lb-next" aria-label="Następne zdjęcie">→</button>
        </div>
        <div class="lightbox__cap" id="lb-cap"></div>
      `;
      document.body.appendChild(el);
    }

    const imgEl = el.querySelector("#lb-img");
    const capEl = el.querySelector("#lb-cap");
    const cntEl = el.querySelector("#lb-counter");
    const closeBtn = el.querySelector("#lb-close");
    const prevBtn = el.querySelector("#lb-prev");
    const nextBtn = el.querySelector("#lb-next");

    let items = [];
    let index = 0;
    let lastFocus = null;

    function render() {
      const item = items[index];
      if (!item) return;
      imgEl.src = item.src;
      imgEl.alt = item.alt || item.caption || "Fotografia wnętrza LOKI STUDIO";
      capEl.textContent = item.caption || "";
      cntEl.textContent = `${String(index + 1).padStart(2, "0")} / ${String(items.length).padStart(2, "0")}`;
      const multi = items.length > 1;
      prevBtn.style.display = multi ? "grid" : "none";
      nextBtn.style.display = multi ? "grid" : "none";
    }

    function open(list, start = 0) {
      if (!Array.isArray(list) || !list.length) return;
      items = list;
      index = Math.max(0, Math.min(start, list.length - 1));
      lastFocus = document.activeElement;
      render();
      el.classList.add("is-open");
      document.body.classList.add("modal-open");
      closeBtn.focus();
    }

    function close() {
      if (!el.classList.contains("is-open")) return;
      el.classList.remove("is-open");
      document.body.classList.remove("modal-open");
      imgEl.src = "";
      if (lastFocus && typeof lastFocus.focus === "function") lastFocus.focus();
    }

    function step(delta) {
      if (items.length <= 1) return;
      index = (index + delta + items.length) % items.length;
      render();
    }

    closeBtn.addEventListener("click", close);
    prevBtn.addEventListener("click", () => step(-1));
    nextBtn.addEventListener("click", () => step(1));

    el.addEventListener("click", (e) => {
      if (e.target === el || e.target.classList.contains("lightbox__stage")) {
        close();
      }
    });

    document.addEventListener("keydown", (e) => {
      if (!el.classList.contains("is-open")) return;
      if (e.key === "Escape") close();
      else if (e.key === "ArrowLeft") step(-1);
      else if (e.key === "ArrowRight") step(1);
    });

    let sx = 0;
    el.addEventListener(
      "touchstart",
      (e) => {
        if (e.touches.length === 1) sx = e.touches[0].clientX;
      },
      { passive: true },
    );
    el.addEventListener(
      "touchend",
      (e) => {
        if (!e.changedTouches.length) return;
        const dx = e.changedTouches[0].clientX - sx;
        if (Math.abs(dx) > 45) step(dx < 0 ? 1 : -1);
      },
      { passive: true },
    );

    return { open, close };
  }

  function bindStaticLightboxes() {
    const groups = new Map();
    document.querySelectorAll("[data-lightbox]").forEach((node) => {
      const key = node.getAttribute("data-lightbox") || "default";
      if (!groups.has(key)) groups.set(key, []);
      groups.get(key).push(node);
    });

    groups.forEach((nodes) => {
      const list = nodes.map((n) => {
        const img = n.tagName === "IMG" ? n : n.querySelector("img");
        return {
          src: n.dataset.src || img?.getAttribute("src") || "",
          caption: n.dataset.caption || img?.getAttribute("alt") || "",
          alt: img?.getAttribute("alt") || "",
        };
      });
      nodes.forEach((node, i) => {
        if (node.dataset.lbBound) return;
        node.dataset.lbBound = "1";
        node.addEventListener("click", (e) => {
          e.preventDefault();
          NS.lightbox.open(list, i);
        });
        if (node.tagName !== "BUTTON" && node.tagName !== "A") {
          node.setAttribute("tabindex", "0");
          node.setAttribute("role", "button");
          node.addEventListener("keydown", (e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              NS.lightbox.open(list, i);
            }
          });
        }
      });
    });
  }

  /* --- 2. Portfolio Page (pages/projekty.html) --- */
  function initPortfolio(data, base) {
    const grid = document.getElementById("portfolio-grid");
    const pillsWrap = document.getElementById("portfolio-filters");
    const searchInput = document.getElementById("portfolio-search");
    const countEl = document.getElementById("portfolio-count");
    const detailsSection = document.getElementById("details-gallery-section");
    const detailsGrid = document.getElementById("details-gallery-grid");
    if (!grid || !data) return;

    const projects = data.projects || [];
    const details = data.detailsGallery || [];
    const categories = data.categories || [];

    const params = new URLSearchParams(window.location.search);
    let activeCat = params.get("kategoria") || "wszystkie";
    if (!categories.some((c) => c.id === activeCat)) activeCat = "wszystkie";
    let query = (params.get("szukaj") || "").trim();
    if (searchInput && query) searchInput.value = query;

    if (pillsWrap && categories.length) {
      pillsWrap.innerHTML = categories
        .map(
          (c) => `
          <button type="button" class="filter-btn${c.id === activeCat ? " is-active" : ""}" data-cat="${NS.esc(c.id)}" aria-pressed="${c.id === activeCat}">
            ${NS.esc(c.label)}
          </button>`,
        )
        .join("");

      pillsWrap.addEventListener("click", (e) => {
        const btn = e.target.closest(".filter-btn");
        if (!btn) return;
        activeCat = btn.dataset.cat;
        pillsWrap.querySelectorAll(".filter-btn").forEach((b) => {
          const on = b.dataset.cat === activeCat;
          b.classList.toggle("is-active", on);
          b.setAttribute("aria-pressed", String(on));
        });
        updateUrl();
        render();
      });
    }

    function updateUrl() {
      try {
        const u = new URL(window.location.href);
        if (activeCat && activeCat !== "wszystkie") u.searchParams.set("kategoria", activeCat);
        else u.searchParams.delete("kategoria");
        if (query) u.searchParams.set("szukaj", query);
        else u.searchParams.delete("szukaj");
        window.history.replaceState({}, "", u.toString());
      } catch {
        // Ignore under restricted protocols
      }
    }

    function pluralPl(n) {
      if (n === 1) return "1 projekt koncepcyjny";
      const m10 = n % 10;
      const m100 = n % 100;
      if (m10 >= 2 && m10 <= 4 && !(m100 >= 12 && m100 <= 14)) {
        return `${n} projekty koncepcyjne`;
      }
      return `${n} projektów koncepcyjnych`;
    }

    function renderDetails(list) {
      if (!detailsGrid) return;
      detailsGrid.innerHTML = list
        .map(
          (d, i) => `
          <article class="detail-card is-filtering-in" style="animation-delay:${i * 45}ms" data-det-idx="${i}" tabindex="0" role="button" aria-label="Powiększ zdjęcie: ${NS.esc(d.title)}">
            <div class="detail-card__frame">
              <img src="${NS.esc(base + d.src)}" alt="${NS.esc(d.caption)}" loading="lazy" />
            </div>
            <h3 class="detail-card__title">${NS.esc(d.title)}</h3>
            <p class="detail-card__cap">${NS.esc(d.caption)}</p>
          </article>`,
        )
        .join("");

      const lbList = list.map((d) => ({
        src: base + d.src,
        caption: `${d.title} — ${d.caption}`,
        alt: d.caption,
      }));
      detailsGrid.querySelectorAll(".detail-card").forEach((card, i) => {
        card.addEventListener("click", () => NS.lightbox.open(lbList, i));
        card.addEventListener("keydown", (e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            NS.lightbox.open(lbList, i);
          }
        });
      });
    }

    function render() {
      const q = query.toLowerCase();
      const filtered = projects.filter((p) => {
        const matchCat = activeCat === "wszystkie" || p.categories.includes(activeCat);
        const hay = [
          p.code,
          p.title,
          p.subtitle,
          p.style,
          p.primaryCategory,
          p.summary,
          ...(p.materials || []),
          ...(p.palette || []).map((c) => c.name),
        ]
          .join(" ")
          .toLowerCase();
        const matchQ = !q || hay.includes(q);
        return matchCat && matchQ;
      });

      const filteredDetails = details.filter(
        (d) => !q || `${d.title} ${d.caption}`.toLowerCase().includes(q),
      );

      // Asymmetric grid shines with >= 4 items
      grid.classList.toggle("editorial-grid--asymmetric", filtered.length >= 4 && activeCat === "wszystkie" && !q);

      if (countEl) {
        if (activeCat === "detale") {
          countEl.textContent = `${pluralPl(filtered.length)} · ${filteredDetails.length} kadrów detali`;
        } else {
          countEl.textContent = `Wyświetlono: ${pluralPl(filtered.length)}`;
        }
      }

      if (filtered.length) {
        grid.innerHTML = filtered
          .map(
            (p, idx) => `
            <article class="project-tile is-filtering-in" style="animation-delay:${Math.min(idx * 55, 330)}ms">
              <a class="project-tile__media" href="${NS.esc(`${base}projects/${p.slug}.html`)}">
                <span class="project-tile__tag">${NS.esc(p.status)}</span>
                <img src="${NS.esc(base + p.heroImage)}" alt="${NS.esc(p.alt)}" loading="${idx < 2 ? "eager" : "lazy"}" />
                <div class="project-tile__overlay">
                  <span>${NS.esc(p.style)}</span>
                  <span class="project-tile__cta">Zobacz projekt →</span>
                </div>
              </a>
              <div class="project-tile__info">
                <div class="project-tile__meta">
                  <span>${NS.esc(p.code)}</span>
                  <span>${NS.esc(p.primaryCategory)}</span>
                </div>
                <h2 class="project-tile__title">
                  <a href="${NS.esc(`${base}projects/${p.slug}.html`)}">${NS.esc(p.title)}</a>
                </h2>
                <p class="project-tile__sub">${NS.esc(p.subtitle)}</p>
              </div>
            </article>`,
          )
          .join("");
      } else {
        grid.innerHTML = `
          <div class="empty-state">
            <h3 class="display-sm">Brak projektów dla wybranych kryteriów</h3>
            <p class="muted" style="margin:0.75rem auto 1.5rem;max-width:48ch;">Spróbuj wpisać inne słowo kluczowe (np. trawertyn, orzech, kuchnia, poddasze) lub przywróć wszystkie kategorie.</p>
            <button type="button" class="btn btn--outline" id="reset-portfolio-filters">Pokaż wszystkie projekty</button>
          </div>`;
        const resetBtn = document.getElementById("reset-portfolio-filters");
        if (resetBtn) {
          resetBtn.addEventListener("click", () => {
            activeCat = "wszystkie";
            query = "";
            if (searchInput) searchInput.value = "";
            pillsWrap?.querySelectorAll(".filter-btn").forEach((b) => {
              const on = b.dataset.cat === "wszystkie";
              b.classList.toggle("is-active", on);
              b.setAttribute("aria-pressed", String(on));
            });
            updateUrl();
            render();
          });
        }
      }

      if (detailsSection) {
        const showDetails = activeCat === "wszystkie" || activeCat === "detale";
        detailsSection.style.display = showDetails && filteredDetails.length ? "" : "none";
        if (showDetails && filteredDetails.length) {
          renderDetails(filteredDetails);
        }
      }
    }

    if (searchInput) {
      searchInput.addEventListener("input", () => {
        query = searchInput.value.trim();
        updateUrl();
        render();
      });
    }

    render();
  }

  /* --- 3. Services / Oferta Page (pages/oferta.html) --- */
  function initServices(services, base) {
    const container = document.getElementById("services-list");
    if (!container || !Array.isArray(services)) return;

    const hashId = window.location.hash.replace(/^#/, "");

    container.innerHTML = services
      .map((s) => {
        const open = hashId === s.id;
        return `
        <article class="service-row${open ? " is-open" : ""}" id="${NS.esc(s.id)}">
          <div class="service-row__top">
            <div class="service-row__media">
              <img src="${NS.esc(base + s.image)}" alt="${NS.esc(s.alt)}" loading="lazy" />
            </div>
            <div class="service-row__body">
              <span class="service-row__num">${NS.esc(s.num)}.</span>
              <h2 class="display-md">${NS.esc(s.title)}</h2>
              <p>${NS.esc(s.short)}</p>
              <div style="display:flex;flex-wrap:wrap;gap:0.85rem;align-items:center;">
                <button type="button" class="btn btn--outline service-toggle" aria-expanded="${open}" aria-controls="panel-${NS.esc(s.id)}">
                  <span class="toggle-label">${open ? "ZWIŃ SZCZEGÓŁY" : "ZOBACZ SZCZEGÓŁY"}</span>
                  <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4" aria-hidden="true"><path d="M3 8h10M9 4l4 4-4 4"/></svg>
                </button>
                <a class="link-arrow" href="kontakt.html?usluga=${encodeURIComponent(s.title)}">Zapytaj o wycenę →</a>
              </div>
            </div>
          </div>
          <div class="service-row__panel" id="panel-${NS.esc(s.id)}">
            <div class="service-row__panel-inner">
              <div class="service-row__detail-box">
                <div class="service-detail-cols">
                  <div>
                    <span class="eyebrow">Zakres i podejście</span>
                    <h3 class="display-sm" style="margin-bottom:0.85rem;">${NS.esc(s.lead)}</h3>
                    <p class="muted" style="margin:0 0 1.25rem;">${NS.esc(s.details)}</p>
                    <p style="font-size:0.86rem;margin:0;padding-top:1rem;border-top:1px solid var(--line);">
                      <strong>Dla kogo:</strong> <span class="muted">${NS.esc(s.idealFor)}</span>
                    </p>
                  </div>
                  <div>
                    <span class="eyebrow">Co obejmuje opracowanie</span>
                    <ul class="check-list">
                      ${s.includes.map((inc) => `<li><span>${NS.esc(inc)}</span></li>`).join("")}
                    </ul>
                  </div>
                </div>
                <div>
                  <span class="eyebrow">Powiązana galeria inspiracji (kliknij, aby powiększyć)</span>
                  <div class="service-mini-gallery">
                    ${s.gallery
                      .map(
                        (g, gi) => `
                        <button type="button" data-svc-id="${NS.esc(s.id)}" data-svc-img="${gi}">
                          <img src="${NS.esc(base + g.src)}" alt="${NS.esc(g.caption)}" loading="lazy" />
                          <span>${NS.esc(g.caption)}</span>
                        </button>`,
                      )
                      .join("")}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </article>`;
      })
      .join("");

    container.addEventListener("click", (e) => {
      const btn = e.target.closest(".service-toggle");
      if (btn) {
        const row = btn.closest(".service-row");
        const isOpen = row.classList.toggle("is-open");
        btn.setAttribute("aria-expanded", String(isOpen));
        btn.querySelector(".toggle-label").textContent = isOpen
          ? "ZWIŃ SZCZEGÓŁY"
          : "ZOBACZ SZCZEGÓŁY";
        return;
      }

      const galBtn = e.target.closest("[data-svc-img]");
      if (galBtn) {
        const svc = services.find((x) => x.id === galBtn.dataset.svcId);
        if (!svc) return;
        const list = svc.gallery.map((g) => ({
          src: base + g.src,
          caption: `${svc.title} — ${g.caption}`,
          alt: g.caption,
        }));
        NS.lightbox.open(list, Number(galBtn.dataset.svcImg));
      }
    });

    if (hashId) {
      const target = document.getElementById(hashId);
      if (target) {
        window.setTimeout(() => target.scrollIntoView({ behavior: "smooth", block: "start" }), 120);
      }
    }
  }

  /* --- 4. Inspiration Magazine Page (pages/inspiracje.html) --- */
  function initInspiration(data, base) {
    const featureWrap = document.getElementById("article-feature");
    const grid = document.getElementById("articles-grid");
    const pillsWrap = document.getElementById("article-filters");
    const modal = document.getElementById("article-modal");
    const sheet = document.getElementById("article-modal-sheet");
    if (!grid || !data) return;

    const articles = data.articles || [];
    const categories = data.categories || [];
    let activeCat = "wszystkie";
    let lastFocus = null;

    function matchesCategory(article, cat) {
      if (cat === "wszystkie") return true;
      if (article.category === cat) return true;
      const lbl = article.categoryLabel.toLowerCase();
      if (cat === "meble-i-dodatki" && lbl.includes("meble")) return true;
      if (cat === "trendy-wnetrzarskie" && lbl.includes("trendy")) return true;
      return false;
    }

    if (pillsWrap) {
      pillsWrap.innerHTML = categories
        .map(
          (c) => `
          <button type="button" class="filter-btn${c.id === "wszystkie" ? " is-active" : ""}" data-acat="${NS.esc(c.id)}" aria-pressed="${c.id === "wszystkie"}">
            ${NS.esc(c.label)}
          </button>`,
        )
        .join("");
      pillsWrap.addEventListener("click", (e) => {
        const btn = e.target.closest(".filter-btn");
        if (!btn) return;
        activeCat = btn.dataset.acat;
        pillsWrap.querySelectorAll(".filter-btn").forEach((b) => {
          const on = b.dataset.acat === activeCat;
          b.classList.toggle("is-active", on);
          b.setAttribute("aria-pressed", String(on));
        });
        render();
      });
    }

    function openArticle(id) {
      const a = articles.find((x) => x.id === id);
      if (!a || !modal || !sheet) return;
      lastFocus = document.activeElement;
      const rel = (a.related || [])
        .map((rid) => articles.find((x) => x.id === rid))
        .filter(Boolean);

      sheet.innerHTML = `
        <button type="button" class="article-modal__close" id="close-article-modal" aria-label="Zamknij artykuł">×</button>
        <span class="eyebrow">${NS.esc(a.categoryLabel)} · ${NS.esc(a.readTime)}</span>
        <h2 class="display-lg">${NS.esc(a.title)}</h2>
        <p class="lead" style="margin-top:1.1rem;">${NS.esc(a.excerpt)}</p>
        <img class="article-modal__hero" src="${NS.esc(base + a.image)}" alt="${NS.esc(a.alt)}" />
        <div class="article-modal__body">
          ${a.body.map((p) => `<p>${NS.esc(p)}</p>`).join("")}
        </div>
        <blockquote class="editorial-quote">„${NS.esc(a.quote)}”</blockquote>
        <div class="article-modal__tips">
          <span class="eyebrow">Wskazówki LOKI STUDIO</span>
          <ul class="check-list">
            ${a.tips.map((t) => `<li><span>${NS.esc(t)}</span></li>`).join("")}
          </ul>
        </div>
        <div>
          <span class="eyebrow">Galeria do artykułu (kliknij, aby powiększyć)</span>
          <div class="article-modal__gallery">
            ${a.gallery
              .map(
                (g, gi) => `
                <figure>
                  <img src="${NS.esc(base + g.src)}" alt="${NS.esc(g.caption)}" data-art-img="${gi}" tabindex="0" role="button" loading="lazy" />
                  <figcaption style="font-size:0.74rem;color:var(--taupe-ink);margin-top:0.4rem;">${NS.esc(g.caption)}</figcaption>
                </figure>`,
              )
              .join("")}
          </div>
        </div>
        ${
          rel.length
            ? `<div class="article-modal__related">
                <span class="eyebrow">Powiązane artykuły</span>
                <div class="article-modal__related-grid">
                  ${rel
                    .map(
                      (r) => `
                      <button type="button" class="article-modal__rel-btn" data-open-article="${NS.esc(r.id)}">
                        <img src="${NS.esc(base + r.image)}" alt="${NS.esc(r.alt)}" loading="lazy" />
                        <span style="font-size:0.62rem;letter-spacing:0.16em;text-transform:uppercase;color:var(--taupe-ink);">${NS.esc(r.categoryLabel)}</span>
                        <strong>${NS.esc(r.title)}</strong>
                      </button>`,
                    )
                    .join("")}
                </div>
              </div>`
            : ""
        }
      `;

      modal.classList.add("is-open");
      modal.scrollTop = 0;
      document.body.classList.add("modal-open");

      const closeBtn = sheet.querySelector("#close-article-modal");
      if (closeBtn) {
        closeBtn.focus();
        closeBtn.addEventListener("click", closeArticle);
      }

      const lbList = a.gallery.map((g) => ({
        src: base + g.src,
        caption: g.caption,
        alt: g.caption,
      }));
      sheet.querySelectorAll("[data-art-img]").forEach((img) => {
        const idx = Number(img.dataset.artImg);
        img.addEventListener("click", () => NS.lightbox.open(lbList, idx));
        img.addEventListener("keydown", (e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            NS.lightbox.open(lbList, idx);
          }
        });
      });

      sheet.querySelectorAll("[data-open-article]").forEach((btn) => {
        btn.addEventListener("click", () => openArticle(btn.dataset.openArticle));
      });

      try {
        const u = new URL(window.location.href);
        u.searchParams.set("artykul", a.id);
        window.history.replaceState({}, "", u.toString());
      } catch {}
    }

    function closeArticle() {
      if (!modal || !modal.classList.contains("is-open")) return;
      modal.classList.remove("is-open");
      document.body.classList.remove("modal-open");
      try {
        const u = new URL(window.location.href);
        u.searchParams.delete("artykul");
        window.history.replaceState({}, "", u.toString());
      } catch {}
      if (lastFocus && typeof lastFocus.focus === "function") lastFocus.focus();
    }

    if (modal) {
      modal.addEventListener("click", (e) => {
        if (e.target === modal) closeArticle();
      });
      document.addEventListener("keydown", (e) => {
        const lb = document.getElementById("loki-lightbox");
        if (e.key === "Escape" && modal.classList.contains("is-open") && !lb?.classList.contains("is-open")) {
          closeArticle();
        }
      });
    }

    function render() {
      const list = articles.filter((a) => matchesCategory(a, activeCat));
      const cover = activeCat === "wszystkie" ? list[0] : null;
      const rest = cover ? list.slice(1) : list;

      if (featureWrap) {
        if (cover) {
          featureWrap.style.display = "";
          featureWrap.innerHTML = `
            <article class="article-feature">
              <div class="article-feature__media">
                <img src="${NS.esc(base + cover.image)}" alt="${NS.esc(cover.alt)}" />
              </div>
              <div>
                <span class="eyebrow">Artykuł okładkowy · ${NS.esc(cover.categoryLabel)}</span>
                <h2 class="display-lg" style="margin-bottom:1.1rem;">${NS.esc(cover.title)}</h2>
                <p class="lead" style="margin-bottom:1.75rem;">${NS.esc(cover.excerpt)}</p>
                <div style="display:flex;align-items:center;gap:1.5rem;flex-wrap:wrap;">
                  <button type="button" class="btn btn--primary" data-open-article="${NS.esc(cover.id)}">Czytaj artykuł →</button>
                  <span style="font-size:0.72rem;letter-spacing:0.16em;text-transform:uppercase;color:var(--taupe-ink);">${NS.esc(cover.readTime)}</span>
                </div>
              </div>
            </article>`;
        } else {
          featureWrap.style.display = "none";
          featureWrap.innerHTML = "";
        }
      }

      grid.innerHTML = rest
        .map(
          (a, i) => `
          <article class="article-card is-filtering-in" style="animation-delay:${i * 50}ms">
            <button type="button" class="article-card__media" data-open-article="${NS.esc(a.id)}" aria-label="Czytaj artykuł: ${NS.esc(a.title)}">
              <img src="${NS.esc(base + a.image)}" alt="${NS.esc(a.alt)}" loading="lazy" />
            </button>
            <div class="article-card__meta">
              <span>${NS.esc(a.num)} · ${NS.esc(a.categoryLabel)}</span>
              <span>${NS.esc(a.readTime)}</span>
            </div>
            <h3 class="article-card__title">
              <button type="button" style="text-align:left;" data-open-article="${NS.esc(a.id)}">${NS.esc(a.title)}</button>
            </h3>
            <p class="article-card__excerpt">${NS.esc(a.excerpt)}</p>
            <div>
              <button type="button" class="link-arrow" data-open-article="${NS.esc(a.id)}">Czytaj więcej →</button>
            </div>
          </article>`,
        )
        .join("");

      document.querySelectorAll("#article-feature [data-open-article], #articles-grid [data-open-article]").forEach((btn) => {
        btn.addEventListener("click", () => openArticle(btn.dataset.openArticle));
      });
    }

    render();

    const initial = new URLSearchParams(window.location.search).get("artykul");
    if (initial && articles.some((x) => x.id === initial)) {
      openArticle(initial);
    }
  }

  NS.initGallerySuite = function () {
    NS.lightbox = createLightbox();
    bindStaticLightboxes();
  };
  NS.initPortfolio = initPortfolio;
  NS.initServices = initServices;
  NS.initInspiration = initInspiration;
})();
