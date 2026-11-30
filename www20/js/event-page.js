/**
 * KociewieTeraz.pl (www20) — Kontroler podstrony szczegółów wydarzenia (event.html)
 */

(function () {
  document.addEventListener('DOMContentLoaded', () => {
    const root = document.getElementById('standaloneEventRoot');
    if (!root) return;

    const events = window.KOCIEWIE_EVENTS || [];
    const refDate = (window.KOCIEWIE_PORTAL_META && window.KOCIEWIE_PORTAL_META.referenceDate) || '2026-11-30';
    const params = new URLSearchParams(window.location.search);
    const eventId = params.get('id');

    const ev = events.find((e) => e.id === eventId) || events[0];
    if (!ev) return;

    document.title = `${ev.title} — ${ev.townName} | KociewieTeraz.pl`;

    const badge = window.KociewieDateUtils
      ? window.KociewieDateUtils.computeCountdownBadge(ev, refDate)
      : { text: ev.displayDate, isToday: false };
    const isSaved = window.KociewieFavorites ? window.KociewieFavorites.has(ev.id) : false;
    const gallery = ev.gallery && ev.gallery.length ? ev.gallery : [{ remote: ev.remotePoster, local: ev.localPoster, caption: ev.title }];

    const related = events
      .filter((x) => x.id !== ev.id && !x.isFlagshipArchive && (x.townSlug === ev.townSlug || x.category === ev.category))
      .slice(0, 3);

    root.innerHTML = `
      <nav class="breadcrumb" aria-label="Ścieżka nawigacji">
        <a href="index.html">← Strona główna</a>
        <span>/</span>
        <a href="index.html?town=${encodeURIComponent(ev.townSlug)}">${ev.townName}</a>
        <span>/</span>
        <span style="color:var(--text-primary);font-weight:700;">${ev.title}</span>
      </nav>

      <article class="slider-shell" style="margin-bottom:2rem;">
        <div class="slider-ambient" id="detailAmbient" style="background-image:url('${ev.localPoster}')"></div>
        <div class="event-modal__hero" style="background:transparent;position:relative;z-index:2;padding:2rem;">
          <div class="event-modal__poster-box" id="detailMainPoster" style="height:415px;">
            <img
              id="detailPosterImg"
              src="${ev.remotePoster || ev.localPoster}"
              data-fallback="${ev.localPoster}"
              alt="${ev.title}"
              onload="document.getElementById('detailAmbient').style.backgroundImage='url(&quot;'+(this.currentSrc||this.src)+'&quot;)';"
              onerror="if(this.dataset.fallback && !this.src.endsWith(this.dataset.fallback)){this.src=this.dataset.fallback;}"
            />
          </div>

          <div style="display:flex;flex-direction:column;gap:1rem;justify-content:center;">
            <div class="slider-badges">
              <span class="badge badge--countdown tabular-nums ${badge.isToday ? 'is-today' : ''}">${badge.text}</span>
              <span class="badge badge--town">📍 ${ev.townName} · ${ev.subregion}</span>
              <span class="badge badge--source">Źródło: ${ev.sourceName}</span>
            </div>

            <h1 class="slider-title">${ev.title}</h1>
            <p class="slider-excerpt">${ev.subtitle || ev.excerpt}</p>

            <div class="slider-meta-grid tabular-nums">
              <div class="slider-meta-item">
                <span class="slider-meta-item__label">Termin i godzina</span>
                <span class="slider-meta-item__val">${ev.displayDate} · ${ev.time}</span>
              </div>
              <div class="slider-meta-item">
                <span class="slider-meta-item__label">Obiekt / Miejsce</span>
                <span class="slider-meta-item__val">${ev.venue}</span>
              </div>
              <div class="slider-meta-item">
                <span class="slider-meta-item__label">Adres</span>
                <span class="slider-meta-item__val">${ev.address}</span>
              </div>
              <div class="slider-meta-item">
                <span class="slider-meta-item__label">Bilety / Wstęp</span>
                <span class="slider-meta-item__val">${ev.priceText}</span>
              </div>
            </div>

            <div class="slider-cta-row">
              ${
                ev.ticketUrl
                  ? `<a class="btn btn--primary" href="${ev.ticketUrl}" target="_blank" rel="noopener noreferrer">Kup bilet / Zarezerwuj ↗</a>`
                  : ''
              }
              <a class="btn btn--glass" href="${ev.sourceUrl}" target="_blank" rel="noopener noreferrer">Oficjalna strona (${ev.sourceName}) ↗</a>
              <button type="button" class="btn btn--glass" id="detailFavBtn">${isSaved ? '♥ Zapisano w ulubionych' : '♡ Zapisz wydarzenie'}</button>
              <button type="button" class="btn btn--glass" id="detailCopyLinkBtn">🔗 Kopiuj link</button>
            </div>
          </div>
        </div>
      </article>

      <div class="event-modal__content" style="background:var(--bg-surface);border:1px solid var(--border-subtle);border-radius:var(--radius-lg);padding:2rem;box-shadow:var(--shadow-sm);margin-bottom:2.75rem;">
        <div>
          <span class="section-eyebrow">Autentyczny opis z portalu regionalnego</span>
          <h2 style="margin:0.2rem 0 1rem;font-family:var(--font-display);font-weight:800;font-size:1.65rem;">Szegóły i program wydarzenia</h2>
          ${(ev.description || [ev.excerpt])
            .map((p) => `<p style="margin:0 0 1rem;color:var(--text-secondary);font-size:1rem;line-height:1.72;">${p}</p>`)
            .join('')}

          ${
            ev.highlights && ev.highlights.length
              ? `
                <h3 style="margin:1.5rem 0 0.75rem;font-family:var(--font-display);font-weight:800;font-size:1.22rem;">W programie i najważniejsze atuty</h3>
                <ul style="margin:0;padding-left:1.25rem;color:var(--text-secondary);font-size:0.96rem;display:flex;flex-direction:column;gap:0.45rem;">
                  ${ev.highlights.map((h) => `<li>${h}</li>`).join('')}
                </ul>
              `
              : ''
          }

          <h3 style="margin:1.75rem 0 0.75rem;font-family:var(--font-display);font-weight:800;font-size:1.22rem;">Galeria plakatów, grafik i zdjęć obiektu (${gallery.length})</h3>
          <div class="modal-gallery-strip" style="grid-template-columns:repeat(auto-fill,minmax(190px,1fr));">
            ${gallery
              .map(
                (g, idx) => `
                  <button type="button" class="modal-gallery-thumb" style="height:145px;" data-detail-gal="${idx}" title="${g.caption || ev.title}">
                    <img
                      src="${g.remote || g.local}"
                      data-fallback="${g.local}"
                      alt="${g.caption || ev.title}"
                      onerror="if(this.dataset.fallback && !this.src.endsWith(this.dataset.fallback)){this.src=this.dataset.fallback;}"
                    />
                  </button>
                `
              )
              .join('')}
          </div>
        </div>

        <aside style="display:flex;flex-direction:column;gap:1.1rem;">
          <div style="padding:1.2rem;border-radius:var(--radius-md);background:var(--bg-subtle);border:1px solid var(--border-subtle);">
            <span class="section-eyebrow">Twój kalendarz</span>
            <p style="margin:0.25rem 0 0.9rem;font-size:0.88rem;color:var(--text-secondary);">Dodaj przypomnienie jednym kliknięciem:</p>
            <div style="display:flex;flex-direction:column;gap:0.55rem;">
              <button type="button" class="btn btn--forest" id="detailIcsBtn" style="width:100%;">📅 Pobierz plik .ICS</button>
              <a class="btn btn--outline" href="${window.KociewieICS.googleUrl(ev)}" target="_blank" rel="noopener noreferrer" style="width:100%;">Dodaj do Kalendarza Google ↗</a>
            </div>
          </div>

          <div style="padding:1.2rem;border-radius:var(--radius-md);background:var(--bg-page);border:1px solid var(--border-subtle);">
            <span class="section-eyebrow">Multimedia i odnośniki</span>
            <div style="display:flex;flex-direction:column;gap:0.5rem;margin-top:0.6rem;">
              ${(ev.multimedia || [])
                .map(
                  (m) => `
                    <a
                      href="${m.url}"
                      target="_blank"
                      rel="noopener noreferrer"
                      style="padding:0.6rem 0.8rem;border-radius:10px;background:var(--bg-surface);border:1px solid var(--border-subtle);font-size:0.86rem;font-weight:700;display:flex;justify-content:space-between;align-items:center;"
                    >
                      <span>${m.type === 'video' ? '🎬 ' : m.type === 'ticket' ? '🎟️ ' : '🔗 '}${m.label}</span>
                      <span>↗</span>
                    </a>
                  `
                )
                .join('')}
            </div>
          </div>

          <div style="padding:1.15rem;border-radius:var(--radius-md);border:1px solid var(--border-subtle);font-size:0.86rem;color:var(--text-secondary);">
            <strong style="color:var(--text-primary);">Organizator:</strong><br/>${ev.organizer}<br/><br/>
            <strong style="color:var(--text-primary);">Miejscowość / Gmina:</strong><br/>
            <a href="index.html?town=${encodeURIComponent(ev.townSlug)}" style="color:var(--accent-forest);font-weight:700;">${ev.townName} — zobacz inne wydarzenia →</a>
          </div>
        </aside>
      </div>

      ${
        related.length
          ? `
            <section>
              <div class="section-header">
                <div>
                  <span class="section-eyebrow">W tej samej okolicy lub kategorii</span>
                  <h2 class="section-title">Podobne wydarzenia na Kociewiu</h2>
                </div>
                <a class="btn btn--outline" href="index.html#kalendarz">Pełny kalendarz →</a>
              </div>
              <div class="events-grid">
                ${related
                  .map(
                    (r) => `
                      <article class="event-card">
                        <a class="event-card__media" href="event.html?id=${encodeURIComponent(r.id)}">
                          <div class="event-card__media-blur" style="background-image:url('${r.localPoster}')"></div>
                          <img
                            class="event-card__img ${r.posterOrientation === 'portrait' ? 'is-portrait' : ''}"
                            src="${r.remotePoster || r.localPoster}"
                            data-fallback="${r.localPoster}"
                            alt="${r.title}"
                            onerror="if(this.dataset.fallback && !this.src.endsWith(this.dataset.fallback)){this.src=this.dataset.fallback;}"
                          />
                        </a>
                        <div class="event-card__body">
                          <div class="event-card__kicker">
                            <span class="event-card__town">📍 ${r.townName}</span>
                            <span class="event-card__cat tabular-nums">${r.displayDate}</span>
                          </div>
                          <h3 class="event-card__title"><a href="event.html?id=${encodeURIComponent(r.id)}">${r.title}</a></h3>
                          <p class="event-card__excerpt">${r.excerpt}</p>
                        </div>
                      </article>
                    `
                  )
                  .join('')}
              </div>
            </section>
          `
          : ''
      }
    `;

    document.getElementById('detailMainPoster')?.addEventListener('click', () => {
      const img = document.getElementById('detailPosterImg');
      window.KociewieLightbox.open((img && (img.currentSrc || img.src)) || ev.localPoster, `${ev.title} (${ev.sourceName})`, ev.localPoster);
    });

    root.querySelectorAll('[data-detail-gal]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const g = gallery[Number(btn.dataset.detailGal)];
        const img = btn.querySelector('img');
        window.KociewieLightbox.open((img && (img.currentSrc || img.src)) || g.local, g.caption || ev.title, g.local);
      });
    });

    document.getElementById('detailIcsBtn')?.addEventListener('click', () => window.KociewieICS.download(ev));

    document.getElementById('detailFavBtn')?.addEventListener('click', (e) => {
      const saved = window.KociewieFavorites.toggle(ev.id);
      e.currentTarget.textContent = saved ? '♥ Zapisano w ulubionych' : '♡ Zapisz wydarzenie';
    });

    document.getElementById('detailCopyLinkBtn')?.addEventListener('click', async (e) => {
      const btn = e.currentTarget;
      try {
        await navigator.clipboard.writeText(window.location.href);
        btn.textContent = '✓ Skopiowano link!';
        if (window.KociewieToast) window.KociewieToast.show('Skopiowano link do schowka', '🔗');
        setTimeout(() => {
          btn.textContent = '🔗 Kopiuj link';
        }, 2000);
      } catch (_) {}
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') window.KociewieLightbox.close();
    });
  });
})();
