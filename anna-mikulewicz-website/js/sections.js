/**
 * SECTIONS — alle Bausteine der Seite als reine Render-Funktionen.
 * Keine globalen Seiteneffekte: rein HTML-String rein/raus, Interaktion
 * (Lightbox, Formular, Reveal) wird in eigenen Modulen verdrahtet.
 */
import { ICONS, icon } from './icons.js';
import { SECTION_LABELS } from '../config/layouts.js';

/* --------------------------------------------------------------- Helpers */
const esc = (value = '') =>
  String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

const WEEK = ['Sonntag', 'Montag', 'Dienstag', 'Mittwoch', 'Donnerstag', 'Freitag', 'Samstag'];

const todayEntry = (company) => {
  const name = WEEK[new Date().getDay()];
  return company.hours.days.find((d) => d.day === name) || null;
};

const openState = (company) => {
  const entry = todayEntry(company);
  if (!entry || entry.closed) return { open: false, label: 'Heute geschlossen' };
  const match = /(\d{1,2}):(\d{2})\s*–\s*(\d{1,2}):(\d{2})/.exec(entry.value);
  if (!match) return { open: false, label: entry.value };
  const now = new Date();
  const minutes = now.getHours() * 60 + now.getMinutes();
  const start = Number(match[1]) * 60 + Number(match[2]);
  const end = Number(match[3]) * 60 + Number(match[4]);
  const isOpen = minutes >= start && minutes <= end;
  return {
    open: isOpen,
    label: isOpen ? `Jetzt geöffnet · bis ${match[3]}:${match[4]}` : `Heute ${entry.value}`
  };
};

const stars = (value = 5, max = 5) => {
  const full = Math.max(0, Math.min(max, Math.round(value)));
  return Array.from({ length: max }, (_, i) => (i < full ? ICONS.star : ICONS.star)).join('');
};

/* ------------------------------------------------------------------ HEADER */
export const renderHeader = (layout, company) => {
  const navItems = layout.sections
    .filter((id) => id !== 'features')
    .slice(0, 6)
    .map((id) => ({ id, label: SECTION_LABELS[id] || id }));
  const status = openState(company);
  const phone = company.contact.phoneHref;

  const topbar = layout.topbar
    ? `
    <div class="topbar">
      <div class="container topbar__inner">
        <div class="topbar__group">
          <span class="dot ${status.open ? '' : 'dot--closed'}"></span>
          <span>${esc(status.label)}</span>
          <span class="mono">${esc(company.contact.street)}, ${esc(company.contact.postalCode)} ${esc(company.contact.city)}</span>
        </div>
        <div class="topbar__group">
          <a href="${company.contact.mapsUrl}" target="_blank" rel="noopener">Route planen</a>
          <a href="${phone}">${esc(company.contact.phone)}</a>
        </div>
      </div>
    </div>`
    : '';

  return `
  ${topbar}
  <header class="site-header" id="site-header">
    <div class="container site-header__inner">
      <a class="brand" href="#top" aria-label="${esc(company.brand.name)} – zur Startseite">
        <span class="brand__mark" aria-hidden="true">L</span>
        <span>
          <span class="brand__name">${esc(company.brand.name)}</span>
          <span class="brand__sub">Irakisch · Heimfeld</span>
        </span>
      </a>

      <nav class="nav" id="main-nav" aria-label="Hauptnavigation">
        ${navItems.map((item) => `<a class="nav__link" href="#${item.id}">${esc(item.label)}</a>`).join('')}
      </nav>

      <div class="header-actions">
        <a class="btn btn--small" href="${phone}">${icon('phone', 16)}<span>Anrufen</span></a>
        <button class="nav-toggle" type="button" id="nav-toggle" aria-expanded="false" aria-controls="main-nav" aria-label="Menü öffnen">
          <span></span>
        </button>
      </div>
    </div>
  </header>`;
};

/* -------------------------------------------------------------------- HERO */
const heroMedia = (src, alt) => `
  <div class="hero__media" aria-hidden="true">
    <img src="${src}" alt="${esc(alt)}" fetchpriority="high" decoding="async">
  </div>`;

const heroMeta = (company) => {
  const google = company.ratings.google;
  return `
  <div class="hero__meta">
    <div><strong>${google.value.toString().replace('.', ',')} / 5</strong><span>${google.count} Google-Bewertungen</span></div>
    <div><strong>Di–So 12–21 Uhr</strong><span>Montag Ruhetag</span></div>
    <div><strong>ca. 6 €</strong><span>pro Person</span></div>
  </div>`;
};

const heroCta = (company) => `
  <div class="hero__cta">
    <a class="btn" href="${company.contact.phoneHref}">${icon('phone', 17)}<span>Jetzt anrufen</span></a>
    <a class="btn btn--ghost" href="#menu">Speisen ansehen ${icon('arrow', 16)}</a>
  </div>`;

export const renderHero = (layout, company) => {
  const kicker = `${company.brand.category}`;
  const title = `Kebab, Falafel<br>&amp; <em>Tashreeb</em>`;
  const lead = company.brand.shortDescription;
  const base = `
    <p class="eyebrow">${esc(company.contact.street)} · ${esc(company.contact.district)}</p>
    <h1 class="hero__title">${title}</h1>
    <p class="hero__lead">${esc(lead)}</p>
    ${heroCta(company)}`;

  switch (layout.hero) {
    case 'split':
      return `
      <section class="hero hero--split hero--light" id="top">
        ${heroMedia('assets/img/hero-kebab.jpg', 'Kass-Kebab im Fladenbrot')}
        <div class="container hero__inner">
          <div class="stack hero__stack">
            <span class="hero__kicker">${esc(kicker)}</span>
            ${base}
          </div>
          <div></div>
        </div>
      </section>`;

    case 'centered':
      return `
      <section class="hero hero--full hero--light hero--centered" id="top">
        ${heroMedia('assets/img/interior.jpg', 'Gastraum von LAZZA')}
        <div class="container hero__inner">
          <div class="stack hero__stack hero__stack--wide">
            <span class="hero__kicker">${esc(kicker)}</span>
            ${base}
            ${heroMeta(company)}
          </div>
        </div>
      </section>`;

    case 'collage':
      return `
      <section class="hero hero--collage hero--light" id="top">
        ${heroMedia('assets/img/cook-firespit.jpg', 'Fleisch am Drehspieß')}
        <div class="container hero__inner">
          <div class="stack hero__stack">
            <span class="hero__kicker">${esc(kicker)}</span>
            ${base}
          </div>
          <div></div>
        </div>
      </section>`;

    case 'bold':
      return `
      <section class="hero hero--bold hero--light" id="top">
        ${heroMedia('assets/img/sandwich-hands.jpg', 'Kebab-Sandwich zum Mitnehmen')}
        <div class="container hero__inner">
          <div class="stack hero__stack hero__stack--wide">
            <span class="hero__kicker">${esc(kicker)}</span>
            ${base}
            ${heroMeta(company)}
          </div>
        </div>
      </section>`;

    case 'stacked':
      return `
      <section class="hero hero--stacked" id="top">
        <div class="container hero__inner">
          <p class="eyebrow">${esc(kicker)}</p>
          <h1 class="hero__title hero__title--ink">Kebab, Falafel<br>&amp; <em class="hero__accent">Tashreeb</em></h1>
          <p class="hero__lead hero__lead--ink">${esc(lead)}</p>
          ${heroCta(company)}
          ${heroMeta(company)}
          <div class="hero__media hero__media--stacked">
            <img src="assets/img/hero-kebab.jpg" alt="Kass-Kebab im Fladenbrot" loading="eager" decoding="async">
          </div>
        </div>
      </section>`;

    case 'ticket':
    default:
      return `
      <section class="hero hero--ticket hero--light" id="top">
        ${heroMedia('assets/img/hero-kebab.jpg', 'Kass-Kebab im Fladenbrot')}
        <div class="container hero__inner">
          <div class="stack hero__stack">
            <span class="hero__kicker">${esc(kicker)}</span>
            ${base}
          </div>
          <aside class="hero__ticket" aria-label="Auf einen Blick">
            <h3>${esc(company.brand.name)} · Heimfeld</h3>
            <div class="ticket-row"><span>Bewertung</span><span>${company.ratings.google.value.toString().replace('.', ',')} / 5 · ${company.ratings.google.count} Stimmen</span></div>
            <div class="ticket-row"><span>Heute</span><span>${esc(openState(company).label)}</span></div>
            <div class="ticket-row"><span>Adresse</span><span>${esc(company.contact.street)}</span></div>
            <div class="ticket-row"><span>Telefon</span><span><a href="${company.contact.phoneHref}">${esc(company.contact.phone)}</a></span></div>
            <div class="ticket-row"><span>Küche</span><span>Halal · Irakisch</span></div>
            <a class="btn btn--block" href="#menu">Speisen ansehen</a>
          </aside>
        </div>
      </section>`;
  }
};

/* ---------------------------------------------------------------- FEATURES */
const renderFeatures = ({ company }) => `
  <div class="feature-strip">
    <div class="container feature-strip__inner">
      ${company.features
        .map(
          (f) => `
        <div class="feature reveal">
          <span class="feature__icon">${icon(f.icon, 26)}</span>
          <h3>${esc(f.title)}</h3>
          <p>${esc(f.text)}</p>
        </div>`
        )
        .join('')}
    </div>
  </div>`;

/* ------------------------------------------------------------------- ABOUT */
const renderAbout = ({ company }) => {
  const google = company.ratings.google;
  return `
  <section class="section" id="about">
    <div class="container about about--split">
      <div class="about__media reveal">
        <img src="assets/img/interior.jpg" alt="Gastraum von LAZZA in Hamburg-Heimfeld" loading="lazy" decoding="async">
        <div class="about__badge">
          <strong>${google.value.toString().replace('.', ',')}</strong>
          <span>Google · ${google.count}</span>
        </div>
      </div>
      <div class="reveal" data-delay="1">
        <p class="eyebrow">Über LAZZA</p>
        <h2 class="h2">${esc(company.story[0].title)}</h2>
        <p class="lead mt-sm">${esc(company.story[0].text)}</p>
        <p class="lead mt-xs">${esc(company.story[1].text)}</p>
        <ul class="usp-list">
          ${company.usps.slice(0, 4).map((u) => `<li>${icon('check', 16)}<span>${esc(u)}</span></li>`).join('')}
        </ul>
        <div class="stat-row">
          <div class="stat"><strong>${google.value.toString().replace('.', ',')}</strong><span>Google-Score</span></div>
          <div class="stat"><strong>${google.count}</strong><span>Bewertungen</span></div>
          <div class="stat"><strong>8,8</strong><span>coolibri / 10</span></div>
          <div class="stat"><strong>≈ 6 €</strong><span>pro Person</span></div>
        </div>
      </div>
    </div>
  </section>`;
};

/* ------------------------------------------------------------------- STORY */
const renderStory = ({ company, gallery }) => {
  const images = (gallery?.items || []).slice(0, 3);
  return `
  <section class="section" id="story">
    <div class="container">
      <div class="section-head">
        <div class="section-head__text">
          <p class="eyebrow">Geschichte</p>
          <h2 class="h2">Ein Familienbetrieb an der Haakestraße</h2>
        </div>
        <p class="small text-muted w-34">Alle Angaben stammen aus öffentlichen Quellen – Bewertungen, Verzeichnissen und dem eigenen TikTok-Kanal.</p>
      </div>
      <div class="story">
        ${company.story
          .map(
            (item, index) => `
          <article class="story__item reveal">
            <div class="story__media">
              <img src="${images[index % images.length]?.src || 'assets/img/interior.jpg'}"
                   alt="${esc(images[index % images.length]?.alt || 'LAZZA')}" loading="lazy" decoding="async">
            </div>
            <div class="story__body">
              <span class="story__index">0${index + 1}</span>
              <h3 class="h3">${esc(item.title)}</h3>
              <p>${esc(item.text)}</p>
            </div>
          </article>`
          )
          .join('')}
      </div>
    </div>
  </section>`;
};

/* -------------------------------------------------------------------- MENU */
const dishCard = (dish) => `
  <article class="dish reveal">
    ${
      dish.image
        ? `<div class="dish__media"><img src="${dish.image}" alt="${esc(dish.name)}" loading="lazy" decoding="async"></div>`
        : `<div class="dish__media dish__media--empty" aria-hidden="true">${icon('flame', 34)}</div>`
    }
    <div class="dish__body">
      <div class="dish__top">
        <h3 class="dish__name">${esc(dish.name)}</h3>
        ${dish.price ? `<span class="dish__price">${esc(dish.price)}</span>` : ''}
      </div>
      <p>${esc(dish.de)}</p>
      ${dish.priceNote ? `<span class="price-note">${esc(dish.priceNote)}</span>` : ''}
      <div class="dish__tags">${(dish.tags || []).map((t) => `<span class="tag">${esc(t)}</span>`).join('')}</div>
    </div>
  </article>`;

const renderMenu = ({ menu, layout }) => {
  const all = menu.categories.flatMap((c) => c.items);
  const withImage = all.filter((d) => d.image);
  const rest = all.filter((d) => !d.image);

  const cards = `
    <div class="menu-grid">
      ${[...withImage, ...rest].slice(0, 6).map(dishCard).join('')}
    </div>`;

  const list = menu.categories
    .map(
      (cat) => `
      <div class="reveal menu-category">
        <h3 class="h3 mb-sm">${esc(cat.title)}</h3>
        <div class="menu-list">
          ${cat.items
            .map(
              (item) => `
            <div class="menu-list__item">
              <div>
                <h4>${esc(item.name)}</h4>
                <p>${esc(item.de)}</p>
              </div>
              <span class="dish__price">${item.price ? esc(item.price) : ''}</span>
            </div>`
            )
            .join('')}
        </div>
      </div>`
    )
    .join('');

  return `
  <section class="section ${layout.id === 'bold-dynamic' ? 'section--alt' : ''}" id="menu">
    <div class="container">
      <div class="section-head">
        <div class="section-head__text">
          <p class="eyebrow">Speisen</p>
          <h2 class="h2">Was bei LAZZA auf den Tisch kommt</h2>
        </div>
        <a class="btn btn--ghost btn--small" href="#contact">Tagesangebote erfragen ${icon('arrow', 15)}</a>
      </div>
      ${layout.menuView === 'list' ? list : cards}
      <p class="menu-note">${esc(menu.note)}</p>
    </div>
  </section>`;
};

/* ----------------------------------------------------------------- GALLERY */
const galleryClass = (view) =>
  view === 'bento' ? 'gallery gallery--bento' : view === 'grid' ? 'gallery gallery--grid' : 'gallery gallery--masonry';

const renderGallery = ({ gallery, layout }) => `
  <section class="section section--alt" id="gallery">
    <div class="container">
      <div class="section-head">
        <div class="section-head__text">
          <p class="eyebrow">Galerie</p>
          <h2 class="h2">Aus dem Laden</h2>
        </div>
        <p class="small text-muted w-36">Klick auf ein Bild öffnet die Großansicht. Bildmaterial: siehe Hinweis im Footer.</p>
      </div>
      <div class="${galleryClass(layout.galleryView)}" id="gallery-grid">
        ${(gallery?.items || [])
          .map(
            (item, index) => `
          <button class="gallery__item gallery__item--${item.span || 'normal'} reveal" type="button"
                  data-index="${index}" aria-label="Großansicht: ${esc(item.caption)}">
            <img src="${item.src}" alt="${esc(item.alt)}" loading="lazy" decoding="async">
            <span class="gallery__cap">${esc(item.caption)}</span>
          </button>`
          )
          .join('')}
      </div>
    </div>
  </section>`;

/* ----------------------------------------------------------------- REVIEWS */
const renderReviews = ({ reviews }) => {
  if (!reviews) return '';
  const s = reviews.summary;
  return `
  <section class="section" id="reviews">
    <div class="container">
      <div class="section-head">
        <div class="section-head__text">
          <p class="eyebrow">Bewertungen</p>
          <h2 class="h2">Was Gäste über LAZZA sagen</h2>
        </div>
        <p class="small text-muted w-34">${esc(reviews.source)}</p>
      </div>

      <div class="review-summary reveal">
        <div class="review-summary__score">
          <span class="review-summary__value">${s.value.toString().replace('.', ',')}</span>
          <span>
            <span class="stars" aria-hidden="true">${stars(s.value)}</span>
            <span class="review-summary__meta">${s.count} Bewertungen · Google Maps</span>
          </span>
        </div>
        <div class="cluster">
          ${s.keywords.map((k) => `<span class="tag">${esc(k)}</span>`).join('')}
        </div>
      </div>

      <div class="reviews-grid">
        ${reviews.reviews
          .slice(0, 6)
          .map(
            (r) => `
          <article class="review reveal">
            <span class="stars" aria-label="${r.rating} von 5 Sternen">${stars(r.rating)}</span>
            <p>${esc(r.text)}</p>
            <span class="review__author">${esc(r.author)} · ${esc(r.date)}</span>
            <span class="review__source">Quelle: Google Maps</span>
          </article>`
          )
          .join('')}
      </div>

      <div class="third-party">
        ${reviews.thirdParty
          .map(
            (t) => `
          <div class="third-party__item">
            <strong>${esc(t.value)}</strong>
            <span>${esc(t.source)} · ${esc(t.detail)}</span>
          </div>`
          )
          .join('')}
      </div>
    </div>
  </section>`;
};

/* --------------------------------------------------------------------- FAQ */
const renderFaq = ({ faq }) => `
  <section class="section section--alt" id="faq">
    <div class="container">
      <div class="section-head">
        <div class="section-head__text">
          <p class="eyebrow">FAQ</p>
          <h2 class="h2">Häufige Fragen</h2>
        </div>
      </div>
      <div class="faq">
        ${faq.items
          .map(
            (item, index) => `
          <details class="faq__item reveal" ${index === 0 ? 'open' : ''}>
            <summary class="faq__q">${esc(item.q)}</summary>
            <div class="faq__a">${esc(item.a)}</div>
          </details>`
          )
          .join('')}
      </div>
    </div>
  </section>`;

/* ----------------------------------------------------------------- CONTACT */
const renderContact = ({ company }) => `
  <section class="section" id="contact">
    <div class="container contact">
      <div class="reveal">
        <p class="eyebrow">Kontakt</p>
        <h2 class="h2">Vorbestellen, abholen, anrufen</h2>
        <p class="lead mt-sm">Für größere Bestellungen oder Fragen zur Tageskarte einfach kurz anrufen – während der Öffnungszeiten geht meist sofort jemand ans Telefon.</p>

        <div class="contact__info mt-lg">
          <div class="info-row">
            <span class="info-row__icon">${icon('phone', 18)}</span>
            <span>
              <span class="info-row__label">Telefon</span>
              <span class="info-row__value"><a href="${company.contact.phoneHref}">${esc(company.contact.phone)}</a></span>
            </span>
          </div>
          <div class="info-row">
            <span class="info-row__icon">${icon('pin', 18)}</span>
            <span>
              <span class="info-row__label">Adresse</span>
              <span class="info-row__value">${esc(company.contact.street)}, ${esc(company.contact.postalCode)} ${esc(company.contact.city)}</span>
            </span>
          </div>
          <div class="info-row">
            <span class="info-row__icon">${icon('clock', 18)}</span>
            <span class="info-row__block">
              <span class="info-row__label">Öffnungszeiten</span>
              <table class="hours-table">
                ${company.hours.days
                  .map(
                    (d) => `
                  <tr class="${d.closed ? 'is-closed' : ''} ${d.day === WEEK[new Date().getDay()] ? 'is-today' : ''}">
                    <td>${esc(d.day)}</td><td>${esc(d.value)}</td>
                  </tr>`
                  )
                  .join('')}
              </table>
              <span class="small text-muted hours-note">${esc(company.hours.note)}</span>
            </span>
          </div>
          <div class="info-row">
            <span class="info-row__icon">${icon('delivery', 18)}</span>
            <span>
              <span class="info-row__label">Lieferung</span>
              <span class="info-row__value">
                <a href="${company.links.lieferando}" target="_blank" rel="noopener">Lieferando</a> ·
                <a href="${company.links.ubereats}" target="_blank" rel="noopener">Uber Eats</a>
              </span>
            </span>
          </div>
        </div>
      </div>

      <form class="contact__form reveal" id="contact-form" novalidate>
        <span class="demo-badge">${icon('sparkle', 14)} Demo-Modus – kein echter Versand</span>
        <h3 class="h3">Nachricht schreiben</h3>
        <p class="small text-muted">Dieses Formular ist eine Vorführung: Es prüft alle Felder, versendet aber keine E-Mail. Für echte Anfragen bitte anrufen.</p>

        <div class="field--row">
          <div class="field">
            <label for="cf-name">Name *</label>
            <input id="cf-name" name="name" type="text" autocomplete="name" required minlength="2" placeholder="Vor- und Nachname">
            <span class="field__error" data-error-for="name"></span>
          </div>
          <div class="field">
            <label for="cf-phone">Telefon</label>
            <input id="cf-phone" name="phone" type="tel" autocomplete="tel" placeholder="Optional">
            <span class="field__error" data-error-for="phone"></span>
          </div>
        </div>

        <div class="field">
          <label for="cf-email">E-Mail *</label>
          <input id="cf-email" name="email" type="email" autocomplete="email" required placeholder="name@beispiel.de">
          <span class="field__error" data-error-for="email"></span>
        </div>

        <div class="field">
          <label for="cf-topic">Anliegen</label>
          <select id="cf-topic" name="topic">
            <option>Allgemeine Frage</option>
            <option>Vorbestellung / Abholung</option>
            <option>Größere Bestellung</option>
            <option>Kooperation</option>
          </select>
        </div>

        <div class="field">
          <label for="cf-message">Nachricht *</label>
          <textarea id="cf-message" name="message" required minlength="10" placeholder="Worum geht es?"></textarea>
          <span class="field__error" data-error-for="message"></span>
        </div>

        <label class="form-consent">
          <input type="checkbox" id="cf-consent" name="consent" required>
          <span>Ich bin damit einverstanden, dass meine Angaben zur Bearbeitung der Anfrage verwendet werden. (Demo: es werden keine Daten gespeichert oder gesendet.)</span>
        </label>

        <div class="form-status" id="form-status" role="status" aria-live="polite"></div>

        <button class="btn btn--block" type="submit">Nachricht senden (Demo)</button>
        <span class="small text-muted text-center">
          Direkt erreichbar: <a href="${company.contact.phoneHref}">${esc(company.contact.phone)}</a>
        </span>
      </form>
    </div>
  </section>`;

/* --------------------------------------------------------------------- MAP */
const renderMap = ({ company }) => `
  <section class="section section--alt" id="map">
    <div class="container">
      <div class="section-head">
        <div class="section-head__text">
          <p class="eyebrow">Anfahrt</p>
          <h2 class="h2">Mitten in Heimfeld, nahe TU Hamburg</h2>
        </div>
      </div>
      <div class="map">
        <div class="map__card reveal">
          <h3>${esc(company.brand.name)}</h3>
          <p class="text-muted">${esc(company.contact.street)}<br>${esc(company.contact.postalCode)} ${esc(company.contact.city)} · ${esc(company.contact.district)}</p>
          <p class="small text-muted">${esc(openState(company).label)}</p>
          <div class="cluster">
            <a class="btn btn--small" href="${company.contact.mapsUrl}" target="_blank" rel="noopener">${icon('map', 16)} Route planen</a>
            <a class="btn btn--ghost btn--small" href="${company.contact.phoneHref}">${icon('phone', 16)} ${esc(company.contact.phone)}</a>
          </div>
          <p class="small text-muted">Erreichbar aus: ${esc(company.areas.join(', '))}</p>
        </div>
        <div class="map__frame reveal" data-delay="1">
          <iframe title="Karte: ${esc(company.brand.name)}, ${esc(company.contact.street)}"
                  src="${company.contact.mapsEmbed}" loading="lazy" referrerpolicy="no-referrer-when-downgrade"
                  allowfullscreen></iframe>
        </div>
      </div>
    </div>
  </section>`;

/* ------------------------------------------------------------------ FOOTER */
export const renderFooter = (company) => `
  <footer class="site-footer">
    <div class="container">
      <div class="footer-grid">
        <div class="footer-brand">
          <a class="brand" href="#top">
            <span class="brand__mark" aria-hidden="true">L</span>
            <span><span class="brand__name">${esc(company.brand.name)}</span><span class="brand__sub">Irakisch · Heimfeld</span></span>
          </a>
          <p>${esc(company.brand.tagline)}. Halal, frisch zubereitet, zum Mitnehmen oder zur Lieferung.</p>
          <div class="social-links">
            <a href="${company.links.tiktok}" target="_blank" rel="noopener" aria-label="TikTok von LAZZA">${ICONS.tiktok}</a>
            <a href="${company.links.google}" target="_blank" rel="noopener" aria-label="Google-Maps-Eintrag">${ICONS.google}</a>
            <a href="${company.contact.phoneHref}" aria-label="Anrufen">${icon('phone', 18)}</a>
          </div>
        </div>

        <div class="footer-col">
          <h4>Kontakt</h4>
          <ul>
            <li><a href="${company.contact.phoneHref}">${esc(company.contact.phone)}</a></li>
            <li>${esc(company.contact.street)}</li>
            <li>${esc(company.contact.postalCode)} ${esc(company.contact.city)}</li>
            <li><a href="${company.contact.mapsUrl}" target="_blank" rel="noopener">Route planen</a></li>
          </ul>
        </div>

        <div class="footer-col">
          <h4>Öffnungszeiten</h4>
          <ul>
            <li>Mo: geschlossen</li>
            <li>Di–So: 12:00 – 21:00</li>
          </ul>
        </div>

        <div class="footer-col">
          <h4>Bestellen</h4>
          <ul>
            <li><a href="${company.links.lieferando}" target="_blank" rel="noopener">Lieferando</a></li>
            <li><a href="${company.links.ubereats}" target="_blank" rel="noopener">Uber Eats</a></li>
            <li><a href="${company.links.tiktok}" target="_blank" rel="noopener">TikTok @lazze.food</a></li>
          </ul>
        </div>
      </div>

      <div class="footer-bottom">
        <span>© ${new Date().getFullYear()} ${esc(company.brand.name)} · ${esc(company.contact.street)}, ${esc(company.contact.postalCode)} ${esc(company.contact.city)}</span>
        <span>Bildmaterial: eigens erstellte Illustrationsfotos (Platzhalter) · Angaben laut öffentlichen Quellen, Stand 02.12.2026</span>
      </div>
    </div>
  </footer>

  <div class="sticky-cta" role="group" aria-label="Schnellkontakt">
    <a class="btn" href="${company.contact.phoneHref}">${icon('phone', 16)} Anrufen</a>
    <a class="btn btn--ghost" href="${company.contact.mapsUrl}" target="_blank" rel="noopener">${icon('map', 16)} Route</a>
  </div>`;

/* ------------------------------------------------------------- DISPATCHER */
const RENDERERS = {
  features: renderFeatures,
  about: renderAbout,
  story: renderStory,
  menu: renderMenu,
  gallery: renderGallery,
  reviews: renderReviews,
  faq: renderFaq,
  contact: renderContact,
  map: renderMap
};

export const renderSection = (id, ctx) => {
  const fn = RENDERERS[id];
  return fn ? fn(ctx) : '';
};
