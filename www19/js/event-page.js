/**
 * KociewieTeraz.pl LIVE (www19) — Podstrona szczegółów wydarzenia (event.html)
 */

(function () {
  document.addEventListener('DOMContentLoaded', () => {
    const root = document.getElementById('standaloneEventRoot');
    if (!root) return;

    const events = window.KOCIEWIE_EVENTS || [];
    const refDate = (window.KOCIEWIE_PORTAL_META && window.KOCIEWIE_PORTAL_META.referenceDate) || '2026-11-30';
    const params = new URLSearchParams(window.location.search);
    const ev = events.find((e) => e.id === params.get('id')) || events[0];
    if (!ev) return;

    document.title = `${ev.title.toUpperCase()} — ${ev.townName.toUpperCase()} | KociewieTeraz.pl`;

    const badge = window.KociewieDateUtils
      ? window.KociewieDateUtils.computeCountdownBadge(ev, refDate)
      : { text: ev.displayDate };
    const inst = window.resolveEventInstitution ? window.resolveEventInstitution(ev) : null;
    const isSaved = window.KociewieFavorites ? window.KociewieFavorites.has(ev.id) : false;
    const goingInfo = window.KociewieGoing ? window.KociewieGoing.info(ev) : { count: 90, going: false };
    const gallery = ev.gallery && ev.gallery.length ? ev.gallery : [{ remote: ev.remotePoster, local: ev.localPoster, caption: ev.title }];

    const related = events
      .filter((x) => x.id !== ev.id && !x.isFlagshipArchive && (x.townSlug === ev.townSlug || x.category === ev.category))
      .slice(0, 3);

    root.innerHTML = `
      <nav style="display:flex;align-items:center;gap:0.5rem;font-family:var(--font-mono);font-size:0.76rem;font-weight:700;text-transform:uppercase;color:var(--text-muted);margin:1.35rem 0;">
        <a href="index.html">← STRONA GŁÓWNA</a>
        <span>/</span>
        <a href="index.html?town=${encodeURIComponent(ev.townSlug)}">${ev.townName}</a>
        <span>/</span>
        <span style="color:var(--accent-primary);">${ev.title}</span>
      </nav>

      <article class="slider-shell" style="margin-bottom:2rem;">
        <div class="slider-ambient" id="detailAmbient" style="background-image:url('${ev.localPoster}')"></div>
        <div class="slider-grid-mesh"></div>
        <div class="event-modal__hero" style="background:transparent;padding:2rem;">
          <div class="event-modal__poster-box" id="detailMainPoster" style="height:420px;">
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
            <div style="display:flex;gap:0.55rem;flex-wrap:wrap;align-items:center;">
              <span class="slider-live-pill tabular-nums">${badge.text}</span>
              ${
                inst
                  ? `<span class="inst-badge"><span class="inst-badge__icon" style="color:${inst.color}">${inst.svg}</span><span>${inst.name}</span></span>`
                  : ''
              }
            </div>

            <h1 class="slider-title">${ev.title}</h1>

            <div class="slider-monument-meta tabular-nums">
              <div class="monument-box monument-box--date">
                <span class="monument-box__label">📅 DATA I GODZINA</span>
                <span class="monument-box__value">${ev.displayDate}</span>
                <span class="monument-box__sub">GODZ. ${ev.time} · ${ev.priceText}</span>
              </div>
              <div class="monument-box monument-box--place">
                <span class="monument-box__label">📍 MIEJSCE NA KOCIEWIU</span>
                <span class="monument-box__value">${ev.townName}</span>
                <span class="monument-box__sub">${ev.venue} · ${ev.address}</span>
              </div>
            </div>

            <div class="slider-cta-row">
              ${ev.ticketUrl ? `<a class="btn btn--hot" href="${ev.ticketUrl}" target="_blank" rel="noopener noreferrer">KUP BILET / REZERWUJ ↗</a>` : ''}
              <a class="btn btn--accent" href="${ev.sourceUrl}" target="_blank" rel="noopener noreferrer">PORTAL ŹRÓDŁOWY (${ev.sourceName}) ↗</a>
              <button type="button" class="btn btn--glass" id="detailGoingBtn">🔥 WYBIERAM SIĘ (${goingInfo.count})</button>
              <button type="button" class="btn btn--glass" id="detailFavBtn">${isSaved ? '♥ W TWOJEJ TRASIE' : '♡ DO TRASY'}</button>
              <button type="button" class="btn btn--glass" id="detailCopyBtn">🔗 KOPIUJ LINK</button>
            </div>
          </div>
        </div>
      </article>

      <div class="event-modal__content" style="background:var(--bg-surface);border:1px solid var(--border-subtle);border-radius:var(--radius-lg);padding:2rem;box-shadow:var(--shadow-card);margin-bottom:2.75rem;">
        <div>
          <div class="section-eyebrow">PEŁNY OPIS Z PORTALU REGIONALNEGO</div>
          <h2 style="margin:0.2rem 0 1rem;font-family:var(--font-display);font-size:1.65rem;text-transform:uppercase;">SZCZEGÓŁY I PROGRAM WYDARZENIA</h2>
          ${(ev.description || [ev.excerpt]).map((p) => `<p style="margin:0 0 1rem;color:var(--text-secondary);line-height:1.72;">${p}</p>`).join('')}

          ${
            ev.highlights && ev.highlights.length
              ? `
                <h3 style="margin:1.5rem 0 0.7rem;font-family:var(--font-display);font-size:1.15rem;text-transform:uppercase;">W PROGRAMIE:</h3>
                <ul style="margin:0;padding-left:1.25rem;color:var(--text-secondary);display:flex;flex-direction:column;gap:0.45rem;">
                  ${ev.highlights.map((h) => `<li>${h}</li>`).join('')}
                </ul>
              `
              : ''
          }

          <h3 style="margin:1.75rem 0 0.75rem;font-family:var(--font-display);font-size:1.15rem;text-transform:uppercase;">POBRANE PLAKATY I ZDJĘCIA (${gallery.length})</h3>
          <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(190px,1fr));gap:0.75rem;">
            ${gallery
              .map(
                (g, idx) => `
                  <button type="button" data-detail-gal="${idx}" style="height:145px;border-radius:var(--radius-xs);overflow:hidden;border:1px solid var(--border-subtle);cursor:zoom-in;">
                    <img
                      style="width:100%;height:100%;object-fit:cover;"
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
            <div class="section-eyebrow">KALENDARZ</div>
            <div style="display:flex;flex-direction:column;gap:0.55rem;margin-top:0.65rem;">
              <button type="button" class="btn btn--accent" id="detailIcsBtn" style="width:100%;">📅 POBIERZ .ICS</button>
              <a class="btn btn--surface" href="${window.KociewieICS.googleUrl(ev)}" target="_blank" rel="noopener noreferrer" style="width:100%;">KALENDARZ GOOGLE ↗</a>
            </div>
          </div>

          <div style="padding:1.2rem;border-radius:var(--radius-md);background:var(--bg-subtle);border:1px solid var(--border-subtle);">
            <div class="section-eyebrow">MULTIMEDIA I LINKI</div>
            <div style="display:flex;flex-direction:column;gap:0.5rem;margin-top:0.65rem;">
              ${(ev.multimedia || [])
                .map(
                  (m) => `
                    <a href="${m.url}" target="_blank" rel="noopener noreferrer" style="padding:0.6rem 0.8rem;border-radius:var(--radius-xs);background:var(--bg-surface);border:1px solid var(--border-subtle);font-size:0.82rem;font-weight:700;display:flex;justify-content:space-between;align-items:center;">
                      <span>${m.type === 'video' ? '🎬 ' : m.type === 'ticket' ? '🎟️ ' : '🔗 '}${m.label}</span>
                      <span>↗</span>
                    </a>
                  `
                )
                .join('')}
            </div>
          </div>
        </aside>
      </div>

      ${
        related.length
          ? `
            <section>
              <div class="section-header">
                <div>
                  <div class="section-eyebrow">W TEJ SAMEJ GMINIE LUB KATEGORII</div>
                  <h2 class="section-title">KOLEJNE WYDARZENIA NA KOCIEWIU</h2>
                </div>
                <a class="btn btn--surface" href="index.html#wydarzenia">PEŁNY REPERTUAR →</a>
              </div>
              <div class="events-grid">
                ${related
                  .map(
                    (r) => `
                      <article class="event-card">
                        <a class="event-card__media" href="event.html?id=${encodeURIComponent(r.id)}">
                          <div class="event-card__blur" style="background-image:url('${r.localPoster}')"></div>
                          <img
                            class="event-card__img ${r.posterOrientation === 'portrait' ? 'is-portrait' : ''}"
                            src="${r.remotePoster || r.localPoster}"
                            data-fallback="${r.localPoster}"
                            alt="${r.title}"
                            onerror="if(this.dataset.fallback && !this.src.endsWith(this.dataset.fallback)){this.src=this.dataset.fallback;}"
                          />
                        </a>
                        <div class="event-card__date-banner tabular-nums">
                          <div class="event-card__date-text">📅 ${r.displayDate} · GODZ. ${r.time}</div>
                          <div class="event-card__place-text">📍 ${r.townName} — ${r.venue}</div>
                        </div>
                        <div class="event-card__body">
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
      window.KociewieLightbox.open((img && (img.currentSrc || img.src)) || ev.localPoster, `${ev.title.toUpperCase()} (${ev.sourceName})`, ev.localPoster);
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
      e.currentTarget.textContent = saved ? '♥ W TWOJEJ TRASIE' : '♡ DO TRASY';
    });
    document.getElementById('detailGoingBtn')?.addEventListener('click', (e) => {
      const res = window.KociewieGoing.toggle(ev);
      e.currentTarget.textContent = `🔥 WYBIERAM SIĘ (${res.count})`;
    });
    document.getElementById('detailCopyBtn')?.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(window.location.href);
        window.KociewieToast.show('SKOPIOWANO LINK DO WYDARZENIA', '🔗');
      } catch (_) {}
    });
  });
})();
