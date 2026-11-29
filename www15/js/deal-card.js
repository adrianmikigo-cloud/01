/**
 * OKAZJA LOKALNIE (www15) — Wspólny system komponentów UI:
 * Karty promocji, Kafelki kategorii, Szczegóły promocji (Modal + Podstrona),
 * Wizytówki sklepów oraz Sonner-style Toasty z płynnymi przejściami CSS.
 */

import { isFavoriteDeal, isFollowedShop, isFavoriteCategory } from './favorites.js';
import { formatIsoDateLocal, addDaysIso } from './demo-deals.js';

export function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function formatPLN(value) {
  const num = Number(value) || 0;
  if (num <= 0) return '0,00 zł';
  return `${num.toFixed(2).replace('.', ',')} zł`;
}

export function formatShortPolishDate(isoStr) {
  if (!isoStr) return '';
  const todayIso = formatIsoDateLocal(new Date());
  const tomorrowIso = addDaysIso(1);
  if (isoStr === todayIso) return 'dzisiaj';
  if (isoStr === tomorrowIso) return 'jutro';
  const parts = String(isoStr).split('-');
  if (parts.length !== 3) return isoStr;
  const months = [
    'sty', 'lut', 'mar', 'kwi', 'maj', 'cze',
    'lip', 'sie', 'wrz', 'paź', 'lis', 'gru'
  ];
  const m = parseInt(parts[1], 10) - 1;
  return `${parseInt(parts[2], 10)} ${months[m] || parts[1]} ${parts[0]}`;
}

export function formatValidityRange(deal) {
  const todayIso = formatIsoDateLocal(new Date());
  const tomorrowIso = addDaysIso(1);
  if (deal.endDate === todayIso) {
    return 'Kończy się DZISIAJ';
  }
  if (deal.endDate === tomorrowIso) {
    return 'Ważna do JUTRA';
  }
  return `Ważna: ${formatShortPolishDate(deal.startDate)} – ${formatShortPolishDate(deal.endDate)}`;
}

/**
 * Renderuje pojedynczą kartę promocji (wariant wyróżniony lub standardowy).
 */
export function renderDealCard(deal, options = {}) {
  const { featured = false, showDistance = false } = options;
  const fav = isFavoriteDeal(deal.id);
  const isFree = deal.promoPrice <= 0 || deal.promoType === 'darmowe';
  const primaryImg = deal.images?.[0] || 'assets/images/grocery-olive-oils.jpg';
  const extraPhotos = (deal.images?.length || 1) - 1;
  const validityLabel = formatValidityRange(deal);
  const urgentClass = deal.isEndingToday
    ? 'is-urgent-today'
    : deal.isEndingTomorrow
      ? 'is-urgent-soon'
      : '';

  const distBadge =
    showDistance && typeof deal.distanceKm === 'number' && Number.isFinite(deal.distanceKm)
      ? `<span class="deal-card__distance" title="Odległość w linii prostej">${deal.distanceKm < 1 ? '< 1 km' : `${deal.distanceKm.toFixed(1).replace('.', ',')} km`}</span>`
      : '';

  return `
    <article class="deal-card ${featured ? 'deal-card--featured' : ''} ${urgentClass}" data-deal-id="${escapeHtml(deal.id)}">
      <div class="deal-card__media">
        <a href="deal.html?id=${encodeURIComponent(deal.id)}" class="deal-card__img-link" data-open-deal="${escapeHtml(deal.id)}" aria-label="Zobacz szczegóły: ${escapeHtml(deal.title)}">
          <img
            src="${escapeHtml(primaryImg)}"
            alt="${escapeHtml(deal.title)}"
            loading="lazy"
            width="600"
            height="450"
          />
        </a>

        <div class="deal-card__badges-top">
          <span class="promo-pill promo-pill--${escapeHtml(deal.promoTone)}">${escapeHtml(deal.promoLabel)}</span>
          ${deal.isDemo ? '<span class="demo-tag" title="Oferta demonstracyjna">DEMO</span>' : '<span class="demo-tag demo-tag--live" title="Dodana w tej sesji">TWÓJ WPIS</span>'}
        </div>

        <div class="deal-card__discount-badge ${isFree ? 'is-free' : ''}">
          ${isFree ? 'ZA DARMO' : `-${deal.discountPercent}%`}
        </div>

        <button
          type="button"
          class="fav-btn ${fav ? 'is-active' : ''}"
          data-fav-deal="${escapeHtml(deal.id)}"
          aria-pressed="${fav ? 'true' : 'false'}"
          aria-label="${fav ? 'Usuń z ulubionych promocji' : 'Zapisz promocję do ulubionych'}"
        >
          <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
            <path d="M12 20.5s-7.5-4.65-9.5-9.1C1.1 8.2 3.1 4.5 6.8 4.5c2.1 0 3.7 1.15 5.2 2.95 1.5-1.8 3.1-2.95 5.2-2.95 3.7 0 5.7 3.7 4.3 6.9-2 4.45-9.5 9.1-9.5 9.1z" fill="currentColor"/>
          </svg>
        </button>

        ${extraPhotos > 0 ? `<span class="deal-card__photo-count">+${extraPhotos} zdj.</span>` : ''}
      </div>

      <div class="deal-card__body">
        <div class="deal-card__shop-row">
          <button type="button" class="deal-card__shop-link" data-open-shop="${escapeHtml(deal.shop.id)}">
            <span class="shop-avatar-mini">${escapeHtml(deal.shop.logoText)}</span>
            <span class="deal-card__shop-name">${escapeHtml(deal.shop.name)}</span>
          </button>
          <span class="deal-card__city">
            <svg viewBox="0 0 20 20" width="13" height="13" aria-hidden="true"><path d="M10 2a6 6 0 0 0-6 6c0 4.4 6 10 6 10s6-5.6 6-10a6 6 0 0 0-6-6zm0 8.2a2.2 2.2 0 1 1 0-4.4 2.2 2.2 0 0 1 0 4.4z" fill="currentColor"/></svg>
            ${escapeHtml(deal.city)}${deal.district ? ` · ${escapeHtml(deal.district)}` : ''}
          </span>
          ${distBadge}
        </div>

        <h3 class="deal-card__title">
          <a href="deal.html?id=${encodeURIComponent(deal.id)}" data-open-deal="${escapeHtml(deal.id)}">
            ${escapeHtml(deal.title)}
          </a>
        </h3>

        <div class="deal-card__meta-pills">
          <span class="meta-chip ${deal.isEndingToday ? 'meta-chip--urgent' : ''}">
            ⏱ ${escapeHtml(validityLabel)}
          </span>
          ${
            deal.stockQty !== null && deal.stockQty !== undefined
              ? `<span class="meta-chip ${deal.stockQty <= 5 ? 'meta-chip--low' : ''}">📦 Dostępne: <strong>${deal.stockQty} szt.</strong></span>`
              : ''
          }
          ${
            deal.expiryDate
              ? `<span class="meta-chip meta-chip--expiry">🗓 Spożyć do: ${escapeHtml(formatShortPolishDate(deal.expiryDate))}</span>`
              : ''
          }
        </div>

        <div class="deal-card__footer">
          <div class="deal-card__prices">
            ${
              deal.regularPrice > 0
                ? `<span class="price-old">${escapeHtml(formatPLN(deal.regularPrice))}</span>`
                : ''
            }
            <strong class="price-current ${isFree ? 'price-current--free' : ''}">
              ${isFree ? '0,00 zł · Gratis' : escapeHtml(formatPLN(deal.promoPrice))}
            </strong>
          </div>

          <a
            href="deal.html?id=${encodeURIComponent(deal.id)}"
            class="btn btn--primary btn--sm"
            data-open-deal="${escapeHtml(deal.id)}"
          >
            <span>Zobacz okazję</span>
          </a>
        </div>
      </div>
    </article>
  `;
}

/**
 * Renderuje kafelek kategorii ze zdjęciem i opcją obserwowania kategorii.
 */
export function renderCategoryTile(cat, count, isSelected = false) {
  const favCat = isFavoriteCategory(cat.id);
  return `
    <div class="cat-tile ${isSelected ? 'is-selected' : ''}" data-category-card="${escapeHtml(cat.id)}">
      <button
        type="button"
        class="cat-tile__select"
        data-select-category="${escapeHtml(cat.id)}"
        aria-pressed="${isSelected ? 'true' : 'false'}"
      >
        <div class="cat-tile__img-wrap">
          <img src="${escapeHtml(cat.image)}" alt="${escapeHtml(cat.name)}" loading="lazy" width="420" height="300" />
          <span class="cat-tile__count">${count} ${count === 1 ? 'okazja' : count >= 2 && count <= 4 ? 'okazje' : 'okazji'}</span>
        </div>
        <div class="cat-tile__content">
          <span class="cat-tile__name">${cat.icon} ${escapeHtml(cat.name)}</span>
          <span class="cat-tile__desc">${escapeHtml(cat.shortDesc)}</span>
        </div>
      </button>
      <button
        type="button"
        class="cat-tile__fav ${favCat ? 'is-active' : ''}"
        data-fav-category="${escapeHtml(cat.id)}"
        title="${favCat ? 'Przestań obserwować kategorię' : 'Zapisz kategorię w ulubionych'}"
        aria-label="${favCat ? 'Usuń kategorię z ulubionych' : 'Dodaj kategorię do ulubionych'}"
        aria-pressed="${favCat ? 'true' : 'false'}"
      >
        ★
      </button>
    </div>
  `;
}

/**
 * Renderuje kompletny widok szczegółowy promocji (do modalu lub samodzielnej podstrony deal.html).
 * Zgodnie ze specyfikacją: BRAK koszyka i płatności online — klient dzwoni lub odwiedza sklep.
 */
export function renderDealDetailMarkup(deal) {
  const fav = isFavoriteDeal(deal.id);
  const followed = isFollowedShop(deal.shop.id);
  const isFree = deal.promoPrice <= 0 || deal.promoType === 'darmowe';
  const images = Array.isArray(deal.images) && deal.images.length > 0
    ? deal.images
    : ['assets/images/grocery-olive-oils.jpg'];
  const cleanPhone = String(deal.shop.phone || '').replace(/[^\d+]/g, '');
  const osmUrl = `https://www.openstreetmap.org/?mlat=${encodeURIComponent(deal.lat)}&mlon=${encodeURIComponent(deal.lng)}#map=16/${encodeURIComponent(deal.lat)}/${encodeURIComponent(deal.lng)}`;

  return `
    <div class="deal-detail" data-detail-deal-id="${escapeHtml(deal.id)}">
      <div class="deal-detail__gallery">
        <div class="deal-detail__main-photo">
          <img
            id="deal-detail-active-img"
            src="${escapeHtml(images[0])}"
            alt="${escapeHtml(deal.title)}"
            width="900"
            height="675"
          />
          <div class="deal-card__badges-top">
            <span class="promo-pill promo-pill--${escapeHtml(deal.promoTone)}">${escapeHtml(deal.promoLabel)}</span>
            ${deal.isDemo ? '<span class="demo-tag">DANE DEMONSTRACYJNE (DEMO)</span>' : '<span class="demo-tag demo-tag--live">OFERTA DODANA W PORTALU</span>'}
          </div>
          <div class="deal-card__discount-badge ${isFree ? 'is-free' : ''}">
            ${isFree ? 'ZA DARMO' : `-${deal.discountPercent}%`}
          </div>
        </div>

        ${
          images.length > 1
            ? `
            <div class="deal-detail__thumbs" role="group" aria-label="Zdjęcia produktu">
              ${images
                .map(
                  (imgSrc, idx) => `
                <button
                  type="button"
                  class="deal-detail__thumb ${idx === 0 ? 'is-active' : ''}"
                  data-detail-thumb="${escapeHtml(imgSrc)}"
                  aria-label="Zdjęcie ${idx + 1}"
                >
                  <img src="${escapeHtml(imgSrc)}" alt="" width="120" height="90" />
                </button>
              `
                )
                .join('')}
            </div>
          `
            : ''
        }

        <div class="local-visit-notice">
          <strong>📍 Oferta stacjonarna — bez koszyka i pośredników online</strong>
          <p>
            Portal <strong>OKAZJA LOKALNIE</strong> łączy Cię bezpośrednio z osiedlowym sklepem.
            Sprawdź godziny otwarcia poniżej, zadzwoń by potwierdzić dostępność i odbierz produkt na miejscu.
          </p>
        </div>
      </div>

      <div class="deal-detail__info">
        <div class="deal-detail__top-bar">
          <span class="section-eyebrow">${escapeHtml(deal.categoryName)} · ${escapeHtml(deal.city)}</span>
          <button
            type="button"
            class="btn btn--ghost btn--xs ${fav ? 'is-active-fav' : ''}"
            data-fav-deal="${escapeHtml(deal.id)}"
            aria-pressed="${fav ? 'true' : 'false'}"
          >
            <span>${fav ? '♥ Zapisano w ulubionych' : '♡ Zapisz okazję'}</span>
          </button>
        </div>

        <h2 class="deal-detail__title">${escapeHtml(deal.title)}</h2>

        <div class="deal-detail__price-box">
          <div>
            <span class="deal-detail__price-label">Cena w promocji</span>
            <div class="deal-detail__price-row">
              <strong class="deal-detail__price-now ${isFree ? 'is-free' : ''}">
                ${isFree ? '0,00 zł (Bezpłatnie)' : escapeHtml(formatPLN(deal.promoPrice))}
              </strong>
              ${
                deal.regularPrice > 0
                  ? `<span class="deal-detail__price-old">Cena regularna: <s>${escapeHtml(formatPLN(deal.regularPrice))}</s></span>`
                  : ''
              }
            </div>
          </div>
          <div class="deal-detail__savings">
            <span class="savings-pill">Rabat ${isFree ? '100%' : `-${deal.discountPercent}%`}</span>
            ${
              deal.savingsAmount > 0
                ? `<span class="savings-sub">W kieszeni zostaje ${escapeHtml(formatPLN(deal.savingsAmount))}</span>`
                : ''
            }
          </div>
        </div>

        <dl class="deal-detail__specs">
          <div>
            <dt>Rodzaj okazji</dt>
            <dd><strong>${escapeHtml(deal.promoLabel)}</strong></dd>
          </div>
          <div>
            <dt>Termin ważności oferty</dt>
            <dd>${escapeHtml(formatShortPolishDate(deal.startDate))} – ${escapeHtml(formatShortPolishDate(deal.endDate))} ${deal.isEndingToday ? '<strong class="text-urgent">(kończy się dzisiaj!)</strong>' : ''}</dd>
          </div>
          <div>
            <dt>Dostępna ilość</dt>
            <dd>${deal.stockQty !== null && deal.stockQty !== undefined ? `<strong>${deal.stockQty} szt.</strong> w sklepie` : 'Do wyczerpania zapasów'}</dd>
          </div>
          ${
            deal.expiryDate
              ? `
              <div>
                <dt>Termin przydatności produktu</dt>
                <dd><strong class="text-expiry">Najlepiej spożyć do: ${escapeHtml(formatShortPolishDate(deal.expiryDate))}</strong></dd>
              </div>
            `
              : ''
          }
        </dl>

        <div class="deal-detail__desc">
          <h3>Opis oferty</h3>
          <p>${escapeHtml(deal.description || 'Oferta specjalna przygotowana dla klientów lokalnego sklepu.')}</p>
        </div>

        <!-- Profil lokalnego sklepu -->
        <div class="shop-box">
          <div class="shop-box__head">
            <div class="shop-box__identity">
              <div class="shop-avatar-lg">${escapeHtml(deal.shop.logoText)}</div>
              <div>
                <span class="shop-box__branch">${escapeHtml(deal.shop.branch)}</span>
                <h3 class="shop-box__name">
                  <a href="shop.html?shop=${encodeURIComponent(deal.shop.id)}" data-open-shop="${escapeHtml(deal.shop.id)}">
                    ${escapeHtml(deal.shop.name)}
                  </a>
                </h3>
              </div>
            </div>

            <button
              type="button"
              class="btn btn--outline btn--xs ${followed ? 'is-active' : ''}"
              data-follow-shop="${escapeHtml(deal.shop.id)}"
              aria-pressed="${followed ? 'true' : 'false'}"
            >
              <span>${followed ? '✓ Obserwujesz sklep' : '+ Obserwuj sklep'}</span>
            </button>
          </div>

          <ul class="shop-box__details">
            <li><strong>Adres:</strong> ${escapeHtml(deal.shop.address)}, ${escapeHtml(deal.shop.city)}${deal.shop.district ? ` (${escapeHtml(deal.shop.district)})` : ''}, woj. ${escapeHtml(deal.shop.voivodeship)}</li>
            <li><strong>Godziny otwarcia:</strong> ${escapeHtml(deal.shop.openingHours)}</li>
            <li><strong>Telefon:</strong> <a href="tel:${escapeHtml(cleanPhone)}">${escapeHtml(deal.shop.phone)}</a></li>
          </ul>

          <div class="deal-detail__actions">
            <a href="tel:${escapeHtml(cleanPhone)}" class="btn btn--primary">
              <span>📞 Zadzwoń do sklepu</span>
            </a>
            <button
              type="button"
              class="btn btn--outline"
              data-focus-shop-map="${escapeHtml(deal.shop.id)}"
            >
              <span>🗺️ Pokaż lokalizację</span>
            </button>
            <a
              href="shop.html?shop=${encodeURIComponent(deal.shop.id)}"
              class="btn btn--ghost"
              data-open-shop="${escapeHtml(deal.shop.id)}"
            >
              <span>Profil sklepu →</span>
            </a>
            <a
              href="${escapeHtml(osmUrl)}"
              target="_blank"
              rel="noopener noreferrer"
              class="btn btn--ghost btn--xs"
            >
              <span>OpenStreetMap ↗</span>
            </a>
          </div>
        </div>
      </div>
    </div>
  `;
}

/**
 * Lekki system powiadomień Toast (Sonner-inspired: CSS transitions, interruptible, aria-live).
 */
export function showToast(message, tone = 'default') {
  let stack = document.getElementById('toast-stack');
  if (!stack) {
    stack = document.createElement('div');
    stack.id = 'toast-stack';
    stack.className = 'toast-stack';
    stack.setAttribute('aria-live', 'polite');
    document.body.appendChild(stack);
  }

  const toast = document.createElement('div');
  toast.className = `toast-item toast-item--${tone}`;
  toast.textContent = message;
  stack.appendChild(toast);

  requestAnimationFrame(() => {
    toast.setAttribute('data-mounted', 'true');
  });

  const dismiss = () => {
    toast.removeAttribute('data-mounted');
    toast.classList.add('is-leaving');
    setTimeout(() => toast.remove(), 260);
  };

  toast.addEventListener('click', dismiss);
  setTimeout(dismiss, 3400);
}
