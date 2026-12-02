/* =========================================================================
   SHARED CONTENT SECTIONS RENDERER — REKSIO FIGHT TEAM (www31)
   Renders all club sections once from CLUB_DATA and dynamically reorders
   section hierarchy & navigation links per selected layout.
========================================================================= */

import { SECTION_LABELS } from '../config/design-config.js';

function posClass(pos = '') {
  if (pos.includes('18%')) return 'pos-top-18';
  if (pos.includes('20%')) return 'pos-top-20';
  if (pos.includes('22%')) return 'pos-top-22';
  if (pos.includes('24%') || pos.includes('25%')) return 'pos-top-25';
  if (pos.includes('30%')) return 'pos-top-30';
  if (pos.includes('32%')) return 'pos-top-32';
  return 'pos-center';
}

function pic(webp, jpg, alt, cls = '') {
  return `<picture>
    <source srcset="${webp}" type="image/webp" />
    <img src="${jpg}" alt="${alt}" class="${cls}" loading="lazy" decoding="async" />
  </picture>`;
}

export function renderSharedSections(container, data) {
  const { brand, about, whyUs, disciplines, trainers, schedule, stats, gallery, career, newsAndEvents, contact } = data;

  container.innerHTML = `
    <!-- MARQUEE COMBAT TICKER -->
    <div class="combat-marquee" aria-hidden="true">
      <div class="combat-marquee__track">
        ${[0, 1]
          .map(
            () => `
          <span class="combat-marquee__item"><span class="combat-marquee__dot"></span> BOKS KLASYCZNY</span>
          <span class="combat-marquee__item"><span class="combat-marquee__dot"></span> KICKBOXING PZKB</span>
          <span class="combat-marquee__item"><span class="combat-marquee__dot"></span> KETTLEBELL &amp; FITNESS</span>
          <span class="combat-marquee__item"><span class="combat-marquee__dot"></span> BRĄZ MŚ WAKO 2005</span>
          <span class="combat-marquee__item"><span class="combat-marquee__dot"></span> TURNIEJ GROMDA 9 · FIGHT MODE 2</span>
          <span class="combat-marquee__item"><span class="combat-marquee__dot"></span> SKARSZEWY &amp; STAROGARD GDAŃSKI</span>
        `
          )
          .join('')}
      </div>
    </div>

    <!-- SECTION: O KLUBIE -->
    <section class="site-section" id="o-klubie" data-section-id="o-klubie" data-reveal-section>
      <div class="container about-layout">
        <div class="about-media">
          <div class="about-media__primary">
            ${pic(about.mainPhoto.webp, about.mainPhoto.jpg, about.mainPhoto.alt, 'pos-top-22')}
            <div class="photo-badge-strip">
              <img src="${brand.pzkbLogo}" alt="Logo PZKb" loading="lazy" />
              <span>${about.mainPhoto.caption}</span>
            </div>
          </div>
          <div class="about-media__secondary">
            ${pic(about.secondaryPhoto.webp, about.secondaryPhoto.jpg, about.secondaryPhoto.alt, 'pos-top-22')}
            <div class="photo-badge-strip">
              <span>${about.secondaryPhoto.caption}</span>
            </div>
          </div>
        </div>

        <div class="about-copy">
          <div class="section-kicker-wrap">
            <span class="round-badge">${about.round}</span>
            <span class="section-kicker">${about.kicker}</span>
          </div>
          <h2 class="section-title">${about.title}</h2>
          <p class="about-copy__lead">${about.lead}</p>
          <p class="about-copy__body">${about.body}</p>

          <div class="values-pills" aria-label="Wartości klubu">
            ${about.values.map((v) => `<span class="value-pill">${v}</span>`).join('')}
          </div>

          <div class="hero-cta-row">
            <a href="#zapisy" class="btn btn--primary">Dołącz do drużyny</a>
            <a href="#trenerzy" class="btn btn--secondary">Poznaj kadrę trenerską</a>
          </div>
        </div>
      </div>
    </section>

    <!-- SECTION: DLACZEGO MY + STATYSTYKI -->
    <section class="site-section site-section--alt" id="dlaczego-my" data-section-id="dlaczego-my" data-reveal-section>
      <div class="container">
        <div class="section-header section-header--center">
          <div class="section-kicker-wrap">
            <span class="round-badge">${whyUs.round}</span>
            <span class="section-kicker">${whyUs.kicker}</span>
          </div>
          <h2 class="section-title">${whyUs.title}</h2>
          <p class="section-subtitle">${whyUs.subtitle}</p>
        </div>

        <div class="pillars-grid">
          ${whyUs.pillars
            .map(
              (p) => `<article class="pillar-card" data-reveal-card>
                <div class="pillar-card__top">
                  <span class="pillar-card__num">${p.num}</span>
                  <span class="pillar-card__metric">${p.metric}</span>
                </div>
                <h3 class="pillar-card__title">${p.title}</h3>
                <p class="pillar-card__desc">${p.description}</p>
              </article>`
            )
            .join('')}
        </div>

        <div class="stats-banner" id="clubStatsBanner" aria-label="REKSIO Fight Team w liczbach">
          ${stats
            .map(
              (st) => `<div class="stat-tile">
                <span class="stat-tile__value" data-stat-target="${st.target}" data-stat-suffix="${st.suffix}">0</span>
                <span class="stat-tile__label">${st.label}</span>
              </div>`
            )
            .join('')}
        </div>
      </div>
    </section>

    <!-- SECTION: DYSCYPLINY TRENINGOWE -->
    <section class="site-section" id="treningi" data-section-id="treningi" data-reveal-section>
      <div class="container">
        <div class="section-header section-header--center">
          <div class="section-kicker-wrap">
            <span class="round-badge">${disciplines.round}</span>
            <span class="section-kicker">${disciplines.kicker}</span>
          </div>
          <h2 class="section-title">${disciplines.title}</h2>
          <p class="section-subtitle">${disciplines.subtitle}</p>
        </div>

        <div class="disciplines-grid">
          ${disciplines.items
            .map(
              (d, idx) => `<article
                class="discipline-card ${d.featured ? 'discipline-card--featured' : ''} ${idx === 4 ? 'discipline-card--span-full' : ''}"
                data-reveal-card
              >
                <div class="discipline-card__media">
                  ${pic(d.webp, d.jpg, d.name, posClass(d.imgPos))}
                  <span class="discipline-card__num">${d.num}</span>
                  <span class="discipline-card__badge">${d.badge}</span>
                </div>
                <div class="discipline-card__body">
                  <h3 class="discipline-card__title">${d.name}</h3>
                  <p class="discipline-card__desc">${d.description}</p>
                  <ul class="discipline-card__bullets">
                    ${d.bullets
                      .map(
                        (b) => `<li class="discipline-card__bullet">
                          <span class="discipline-card__bullet-dot" aria-hidden="true">+</span>
                          <span>${b}</span>
                        </li>`
                      )
                      .join('')}
                  </ul>
                  <div class="discipline-card__footer">
                    <button
                      type="button"
                      class="btn btn--secondary btn--sm"
                      data-jump-schedule="${d.id}"
                    >Sprawdź godziny w grafiku</button>
                    <button
                      type="button"
                      class="btn btn--primary btn--sm"
                      data-jump-signup="${d.id}"
                    >Zapisz się</button>
                  </div>
                </div>
              </article>`
            )
            .join('')}
        </div>
      </div>
    </section>

    <!-- SECTION: TRENERZY I ZESPÓŁ -->
    <section class="site-section site-section--alt" id="trenerzy" data-section-id="trenerzy" data-reveal-section>
      <div class="container">
        <div class="section-header section-header--center">
          <div class="section-kicker-wrap">
            <span class="round-badge">${trainers.round}</span>
            <span class="section-kicker">${trainers.kicker}</span>
          </div>
          <h2 class="section-title">${trainers.title}</h2>
          <p class="section-subtitle">${trainers.subtitle}</p>
        </div>

        <div class="trainers-grid">
          ${trainers.members
            .map(
              (m) => `<article class="trainer-card" data-reveal-card>
                <div class="trainer-card__photo">
                  ${pic(m.portraitWebp, m.portraitJpg, m.name, posClass(m.imgPos))}
                </div>
                <div class="trainer-card__body">
                  <span class="trainer-card__role">${m.role}</span>
                  <h3 class="trainer-card__name">${m.name}</h3>
                  <p class="trainer-card__bio">${m.bio}</p>
                  <ul class="trainer-card__highlights">
                    ${m.highlights
                      .map(
                        (hl) => `<li>
                          <span class="discipline-card__bullet-dot" aria-hidden="true">▪</span>
                          <span>${hl}</span>
                        </li>`
                      )
                      .join('')}
                  </ul>
                  <a
                    href="${m.instagramUrl}"
                    target="_blank"
                    rel="noopener noreferrer"
                    class="trainer-card__ig"
                  >Instagram: ${m.instagramHandle} ↗</a>
                </div>
              </article>`
            )
            .join('')}
        </div>
      </div>
    </section>

    <!-- SECTION: GRAFIK TYGODNIOWY -->
    <section class="site-section" id="grafik" data-section-id="grafik" data-reveal-section>
      <div class="container">
        <div class="section-header section-header--center">
          <div class="section-kicker-wrap">
            <span class="round-badge">${schedule.round}</span>
            <span class="section-kicker">${schedule.kicker}</span>
          </div>
          <h2 class="section-title">${schedule.title}</h2>
          <p class="section-subtitle">${schedule.subtitle}</p>
        </div>

        <div class="venues-row">
          ${schedule.venues
            .map(
              (v) => `<div class="venue-banner">
                ${pic(v.webp, v.jpg, v.name, 'pos-center')}
                <div class="venue-banner__overlay">
                  <span class="venue-banner__badge">${v.badge}</span>
                  <h3 class="venue-banner__name">${v.name}</h3>
                  <p class="venue-banner__addr">${v.address}</p>
                </div>
              </div>`
            )
            .join('')}
        </div>

        <div class="schedule-controls">
          <div class="schedule-tabs" role="tablist" aria-label="Filtruj grafik według sekcji">
            ${schedule.filters
              .map(
                (f, idx) => `<button
                  type="button"
                  role="tab"
                  aria-selected="${idx === 0 ? 'true' : 'false'}"
                  class="schedule-tab ${idx === 0 ? 'is-active' : ''}"
                  data-schedule-filter="${f.id}"
                >${f.label}</button>`
              )
              .join('')}
          </div>
          <p class="schedule-counter" id="scheduleCounterLabel" aria-live="polite">17 treningów w tygodniu</p>
        </div>

        <div class="schedule-week-grid" id="scheduleWeekGrid">
          ${schedule.days
            .map(
              (d) => `<div class="day-card" data-day-col="${d.day}">
                <div class="day-card__head">
                  <span class="day-card__title">${d.day}</span>
                  <span class="day-card__loc">${d.locationHint}</span>
                </div>
                <div class="day-card__slots">
                  ${d.sessions
                    .map(
                      (s) => `<button
                        type="button"
                        class="slot-btn"
                        data-slot-category="${s.category}"
                        data-slot-day="${d.day}"
                        data-slot-time="${s.time}"
                        data-slot-name="${s.name}"
                      >
                        <span class="slot-btn__top">
                          <span class="slot-btn__time">${s.time}</span>
                          <span class="slot-btn__tag">${s.tag}</span>
                        </span>
                        <span class="slot-btn__name">${s.name}</span>
                      </button>`
                    )
                    .join('')}
                </div>
              </div>`
            )
            .join('')}
        </div>
      </div>
    </section>

    <!-- SECTION: GALERIA ZDJĘĆ -->
    <section class="site-section site-section--alt" id="galeria" data-section-id="galeria" data-reveal-section>
      <div class="container">
        <div class="section-header section-header--center">
          <div class="section-kicker-wrap">
            <span class="round-badge">${gallery.round}</span>
            <span class="section-kicker">${gallery.kicker}</span>
          </div>
          <h2 class="section-title">${gallery.title}</h2>
          <p class="section-subtitle">${gallery.subtitle}</p>
        </div>

        <div class="gallery-bento" id="galleryGrid">
          ${gallery.photos
            .map(
              (ph, idx) => `<figure
                class="gallery-card ${ph.span === 'wide' ? 'gallery-card--wide' : ph.span === 'medium' ? 'gallery-card--medium' : ''}"
                tabindex="0"
                role="button"
                data-gallery-idx="${idx}"
                aria-label="Powiększ zdjęcie: ${ph.title}"
              >
                ${pic(ph.webp, ph.jpg, ph.alt, posClass(ph.pos))}
                <figcaption class="gallery-card__caption">
                  <div>
                    <span class="gallery-card__tag">${ph.tag}</span>
                    <strong class="gallery-card__title">${ph.title}</strong>
                  </div>
                </figcaption>
              </figure>`
            )
            .join('')}
        </div>
      </div>
    </section>

    <!-- SECTION: KARIERA ZAWODOWA (FIGHT MODE → GROMDA) -->
    <section class="site-section" id="kariera" data-section-id="kariera" data-reveal-section>
      <div class="container">
        <div class="section-header section-header--center">
          <div class="section-kicker-wrap">
            <span class="round-badge">${career.round}</span>
            <span class="section-kicker">${career.kicker}</span>
          </div>
          <h2 class="section-title">${career.title}</h2>
          <p class="section-subtitle">${career.subtitle}</p>
        </div>

        <!-- FIGHT MODE — najważniejsza sekcja kariery zawodowej -->
        <div class="career-subhead">
          <span class="section-kicker">${career.fightMode.label}</span>
          <h3 class="career-subtitle">${career.fightMode.name}</h3>
          <p class="channel-banner__desc">${career.fightMode.intro}</p>
        </div>

        <div class="contact-cards-grid">
          ${career.fightMode.facts
            .map(
              (f) => `<div class="contact-box">
                <span class="contact-box__label">${f.label}</span>
                <div class="contact-box__val">${f.value}</div>
              </div>`
            )
            .join('')}
        </div>

        <div class="channels-strip">
          <div class="channel-banner">
            <div>
              <span class="section-kicker">${career.fightMode.result.tag}</span>
              <h3 class="channel-banner__title">${career.fightMode.result.title}</h3>
              <p class="channel-banner__desc">${career.fightMode.result.detail}</p>
              <p class="career-note">${career.fightMode.result.sources}</p>
            </div>
          </div>
          ${career.fightMode.links
            .map(
              (l) => `<div class="channel-banner">
                <div>
                  <h3 class="channel-banner__title">${l.label}</h3>
                  <p class="channel-banner__desc">${l.desc}</p>
                </div>
                <a href="${l.url}" target="_blank" rel="noopener noreferrer" class="btn btn--secondary">${l.cta} ↗</a>
              </div>`
            )
            .join('')}
        </div>

        <p class="career-note">${career.fightMode.note}</p>

        <!-- GROMDA — celowo niżej w hierarchii strony -->
        <div class="career-subhead career-subhead--gromda">
          <span class="section-kicker">${career.gromda.label} · archiwum</span>
          <h3 class="career-subtitle">${career.gromda.name}</h3>
          <p class="channel-banner__desc">${career.gromda.intro}</p>
        </div>

        <ul class="record-list" aria-label="Rekord walk Przemysława Rekowskiego w GROMDA">
          ${career.gromda.record
            .map(
              (r) => `<li class="record-item record-item--${r.tone}">
                <span class="record-item__step">${r.step}</span>
                <span class="record-item__date">${r.date}</span>
                <span class="record-item__result">${r.result}</span>
              </li>`
            )
            .join('')}
        </ul>

        <div class="channels-strip">
          <div class="channel-banner">
            <div>
              <h3 class="channel-banner__title">${career.gromda.link.label}</h3>
              <p class="channel-banner__desc">${career.gromda.link.desc}</p>
            </div>
            <a href="${career.gromda.link.url}" target="_blank" rel="noopener noreferrer" class="btn btn--secondary">${career.gromda.link.cta} ↗</a>
          </div>
        </div>

        <p class="career-note">${career.gromda.note}</p>

        <details class="sources-block">
          <summary>Źródła i informacje wymagające potwierdzenia</summary>
          <p class="career-note">Stan na 2 grudnia 2026 r. Informacje niepotwierdzone nie są prezentowane jako fakt.</p>
          <ul class="sources-list">
            ${career.sources
              .map(
                (src) =>
                  `<li><a href="${src.url}" target="_blank" rel="noopener noreferrer">${src.label}</a></li>`
              )
              .join('')}
          </ul>
          <ul class="verify-list">
            ${career.verification
              .map((v) => `<li><strong>${v.claim}</strong> — ${v.status}</li>`)
              .join('')}
          </ul>
        </details>
      </div>
    </section>

    <!-- SECTION: AKTUALNOŚCI, TURNIEJE & SOCIAL MEDIA -->
    <section class="site-section" id="aktualnosci" data-section-id="aktualnosci" data-reveal-section>
      <div class="container">
        <div class="section-header section-header--center">
          <div class="section-kicker-wrap">
            <span class="round-badge">${newsAndEvents.round}</span>
            <span class="section-kicker">${newsAndEvents.kicker}</span>
          </div>
          <h2 class="section-title">${newsAndEvents.title}</h2>
          <p class="section-subtitle">${newsAndEvents.subtitle}</p>
        </div>

        <div class="events-grid">
          ${newsAndEvents.events
            .map(
              (ev) => `<article class="event-article" data-reveal-card>
                <div class="event-article__media">
                  ${pic(ev.webp, ev.jpg, ev.title, posClass(ev.imgPos))}
                </div>
                <div class="event-article__body">
                  <span class="event-article__tag">${ev.tag}</span>
                  <h3 class="event-article__title">${ev.title}</h3>
                  <p class="event-article__desc">${ev.summary}</p>
                  <a
                    href="${ev.linkUrl}"
                    target="_blank"
                    rel="noopener noreferrer"
                    class="event-article__link"
                  >${ev.linkLabel} ↗</a>
                </div>
              </article>`
            )
            .join('')}
        </div>

        <div class="reels-row">
          ${newsAndEvents.reels
            .map(
              (r) => `<a
                href="${r.url}"
                target="_blank"
                rel="noopener noreferrer"
                class="reel-item"
              >
                <div class="reel-item__thumb">
                  ${pic(r.webp, r.jpg, r.title, 'pos-top-22')}
                  <span class="reel-item__badge">▶ ${r.badge}</span>
                </div>
                <div class="reel-item__body">
                  <span class="reel-item__meta">${r.meta}</span>
                  <h4 class="reel-item__title">${r.title}</h4>
                </div>
              </a>`
            )
            .join('')}
        </div>

        <div class="channels-strip">
          ${newsAndEvents.channels
            .map(
              (ch) => `<div class="channel-banner">
                <div>
                  <span class="section-kicker">${ch.handle}</span>
                  <h3 class="channel-banner__title">${ch.platform} — REKSIO Fight Team</h3>
                  <p class="channel-banner__desc">${ch.description}</p>
                </div>
                <a
                  href="${ch.url}"
                  target="_blank"
                  rel="noopener noreferrer"
                  class="btn btn--secondary"
                >${ch.cta} ↗</a>
              </div>`
            )
            .join('')}
        </div>
      </div>
    </section>

    <!-- SECTION: KONTAKT, LOKALIZACJA & ZAPISY -->
    <section class="site-section site-section--alt" id="zapisy" data-section-id="zapisy" data-reveal-section>
      <div class="container contact-layout">
        <div>
          <div class="section-kicker-wrap">
            <span class="round-badge">${contact.round}</span>
            <span class="section-kicker">${contact.kicker}</span>
          </div>
          <h2 class="section-title">${contact.title}</h2>
          <p class="about-copy__body">${contact.lead}</p>

          <div class="contact-cards-grid">
            <div class="contact-box">
              <span class="contact-box__label">Sale treningowe</span>
              <div class="contact-box__val">Skarszewy: ul. Kościerska 11D</div>
              <div class="contact-box__sub">Starogard Gd.: ul. Wodna 4</div>
            </div>

            <div class="contact-box">
              <span class="contact-box__label">Telefony kontaktowe</span>
              ${contact.phones
                .map(
                  (ph) => `<div class="contact-box__val"><a href="${ph.telHref}">${ph.number}</a></div>
                  <div class="contact-box__sub">${ph.label}</div>`
                )
                .join('')}
            </div>

            <div class="contact-box">
              <span class="contact-box__label">E-mail &amp; Instagram</span>
              <div class="contact-box__val"><a href="mailto:${contact.email}">${contact.email}</a></div>
              <div class="contact-box__sub">
                <a href="https://www.instagram.com/reksio_fight_team/" target="_blank" rel="noopener noreferrer">@reksio_fight_team</a>
              </div>
            </div>

            <div class="contact-box">
              <span class="contact-box__label">Status prawny</span>
              <div class="contact-box__val">${brand.legalName}</div>
              <div class="contact-box__sub">${brand.federation}</div>
              <div class="contact-box__sub">${contact.legalSeat || ''}</div>
            </div>
          </div>

          <div class="map-card">
            <div class="map-card__tabs" role="tablist" aria-label="Wybierz lokalizację sali na mapie">
              ${schedule.venues
                .map(
                  (v, idx) => `<button
                    type="button"
                    role="tab"
                    aria-selected="${idx === 0 ? 'true' : 'false'}"
                    class="map-tab-btn ${idx === 0 ? 'is-active' : ''}"
                    data-map-src="${v.osmEmbed}"
                  >${v.name}</button>`
                )
                .join('')}
            </div>
            <iframe
              id="clubOsmIframe"
              class="map-card__frame"
              title="Mapa dojazdu do sali REKSIO Fight Team"
              loading="lazy"
              referrerpolicy="no-referrer-when-downgrade"
              src="${schedule.venues[0].osmEmbed}"
            ></iframe>
          </div>
        </div>

        <div class="signup-panel">
          <h3 class="signup-panel__title">Zapisz się na trening</h3>
          <p class="signup-panel__sub">
            Zostaw numer telefonu — oddzwonimy lub napiszemy SMS, odpowiemy na pytania i potwierdzimy najbliższy termin zajęć.
          </p>

          <div class="chosen-slot-banner hidden" id="chosenSlotBanner">
            <span id="chosenSlotLabel"></span>
            <button type="button" class="btn btn--secondary btn--sm" id="clearChosenSlotBtn">Usuń</button>
          </div>

          <form id="trialSignupForm" novalidate>
            <div class="field-wrap">
              <label for="signupName">Imię i nazwisko *</label>
              <input
                type="text"
                id="signupName"
                name="name"
                class="field-input"
                placeholder="np. Michał Kowalski"
                autocomplete="name"
                required
              />
              <span class="field-error" aria-live="polite"></span>
            </div>

            <div class="form-grid-two">
              <div class="field-wrap">
                <label for="signupPhone">Numer telefonu *</label>
                <input
                  type="tel"
                  id="signupPhone"
                  name="phone"
                  class="field-input"
                  placeholder="np. 507 730 970"
                  autocomplete="tel"
                  inputmode="tel"
                  required
                />
                <span class="field-error" aria-live="polite"></span>
              </div>

              <div class="field-wrap">
                <label for="signupEmail">Adres e-mail (opcjonalnie)</label>
                <input
                  type="email"
                  id="signupEmail"
                  name="email"
                  class="field-input"
                  placeholder="np. michal@domena.pl"
                  autocomplete="email"
                />
                <span class="field-error" aria-live="polite"></span>
              </div>
            </div>

            <div class="field-wrap">
              <label for="signupDiscipline">Wybierz sekcję klubową *</label>
              <select id="signupDiscipline" name="discipline" class="field-select" required>
                <option value="" selected disabled>— Wybierz sekcję treningową —</option>
                ${contact.formOptions
                  .map((opt) => `<option value="${opt.value}">${opt.label}</option>`)
                  .join('')}
              </select>
              <span class="field-error" aria-live="polite"></span>
            </div>

            <div class="field-wrap">
              <label class="checkbox-row" for="signupConsent">
                <input type="checkbox" id="signupConsent" name="consent" required />
                <span>Wyrażam zgodę na kontakt telefoniczny lub SMS ze strony Stowarzyszenia REKSIO Fight Team w celu zapisu na zajęcia. *</span>
              </label>
              <span class="field-error" aria-live="polite"></span>
            </div>

            <button type="submit" class="btn btn--primary btn--lg btn--block">
              Wyślij zgłoszenie na trening
            </button>
          </form>

          <div class="form-success-card hidden" id="signupSuccessState" aria-live="polite">
            <span class="round-badge">ZGŁOSZENIE PRZYJĘTE</span>
            <h4 class="signup-panel__title" id="signupSuccessHeading">Do zobaczenia na macie!</h4>
            <p class="about-copy__body">
              Dziękujemy! Trener REKSIO Fight Team skontaktuje się z Tobą telefonicznie lub przez SMS i przekaże szczegóły najbliższych zajęć.
            </p>
            <button type="button" class="btn btn--secondary" id="resetSignupFormBtn">
              Wyślij kolejne zgłoszenie
            </button>
          </div>
        </div>
      </div>
    </section>
  `;
}

export function reorderSectionsForLayout(sectionsContainer, layoutConfig) {
  const order = layoutConfig.sectionOrder || [];
  order.forEach((secId, index) => {
    const el = sectionsContainer.querySelector(`[data-section-id="${secId}"]`);
    if (el) {
      el.classList.toggle('site-section--alt', index % 2 === 1);
      sectionsContainer.appendChild(el);
    }
  });
}

export function renderNavigationLinks(desktopNavEl, mobileNavEl, footerNavEl, layoutConfig) {
  const order = layoutConfig.sectionOrder || [];

  if (desktopNavEl) {
    desktopNavEl.innerHTML = order
      .map(
        (id) => `<a href="#${id}" class="desktop-nav__link" data-nav-target="${id}">${SECTION_LABELS[id] || id}</a>`
      )
      .join('');
  }

  if (mobileNavEl) {
    mobileNavEl.innerHTML = order
      .map(
        (id, i) => `<a href="#${id}" class="mobile-drawer__link" data-mobile-link="${id}">
          <span>0${i + 1} · ${SECTION_LABELS[id] || id}</span>
          <span aria-hidden="true">→</span>
        </a>`
      )
      .join('');
  }

  if (footerNavEl) {
    footerNavEl.innerHTML = order
      .map((id) => `<a href="#${id}">${SECTION_LABELS[id] || id}</a>`)
      .join('');
  }
}
