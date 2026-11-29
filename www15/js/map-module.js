/**
 * OKAZJA LOKALNIE (www15) — Moduł interaktywnej Mapy Promocji (#mapa-okazji).
 * Prezentuje lokalne sklepy i aktywne okazje na interaktywnej mapie Polski / regionu,
 * wizualizuje wybrany promień wyszukiwania (5 / 10 / 20 / 50 km), a po kliknięciu punktu
 * wyświetla: Nazwę sklepu, Adres, Liczbę aktualnych promocji, Najciekawszą ofertę
 * oraz Link do profilu sklepu (+ podgląd na OpenStreetMap).
 */

import { projectPolandCoords, getCityMeta, haversineKm } from './locations-data.js';
import { escapeHtml, formatPLN } from './deal-card.js';

export function createMapController({
  canvasEl,
  cardEl,
  shopListEl,
  getShops,
  getActiveDeals,
  getLocationState,
  onOpenDeal,
  onOpenShop
}) {
  let selectedShopId = null;
  let showOsmEmbed = false;

  function buildShopSummaries() {
    const shops = getShops();
    const activeDeals = getActiveDeals();
    const loc = getLocationState();
    const originCity = loc.city ? getCityMeta(loc.city) : null;

    return shops.map((shop) => {
      const shopDeals = activeDeals
        .filter((d) => d.shopId === shop.id)
        .sort((a, b) => b.discountPercent - a.discountPercent);
      const bestDeal = shopDeals[0] || null;
      const coords = projectPolandCoords(shop.lat, shop.lng);
      const distKm = originCity
        ? haversineKm(originCity.lat, originCity.lng, shop.lat, shop.lng)
        : null;
      const inRadius = !originCity || (distKm !== null && distKm <= (loc.radiusKm || 20)) || shop.city === originCity.name;

      return {
        shop,
        dealsCount: shopDeals.length,
        bestDeal,
        x: coords.x,
        y: coords.y,
        distKm,
        inRadius
      };
    });
  }

  function renderSelectedCard(summary) {
    if (!cardEl) return;
    if (!summary) {
      cardEl.innerHTML = `
        <div class="map-inspector__empty">
          <p>Kliknij wybrany znacznik sklepu na mapie, aby zobaczyć aktualne promocje, adres i najciekawszą ofertę.</p>
        </div>
      `;
      return;
    }

    const { shop, dealsCount, bestDeal, distKm } = summary;
    const osmBbox = `${(shop.lng - 0.012).toFixed(4)}%2C${(shop.lat - 0.008).toFixed(4)}%2C${(shop.lng + 0.012).toFixed(4)}%2C${(shop.lat + 0.008).toFixed(4)}`;
    const osmEmbedSrc = `https://www.openstreetmap.org/export/embed.html?bbox=${osmBbox}&layer=mapnik&marker=${encodeURIComponent(shop.lat)}%2C${encodeURIComponent(shop.lng)}`;
    const cleanPhone = String(shop.phone || '').replace(/[^\d+]/g, '');

    cardEl.innerHTML = `
      <div class="map-inspector__card">
        <div class="map-inspector__head">
          <div class="shop-avatar-lg">${escapeHtml(shop.logoText)}</div>
          <div>
            <span class="map-inspector__branch">${escapeHtml(shop.branch)} · ${shop.isDemo ? 'DEMO' : 'TWÓJ SKLEP'}</span>
            <h3 class="map-inspector__title">${escapeHtml(shop.name)}</h3>
            <p class="map-inspector__addr">
              📍 ${escapeHtml(shop.address)}, ${escapeHtml(shop.city)}${shop.district ? ` (${escapeHtml(shop.district)})` : ''}, woj. ${escapeHtml(shop.voivodeship)}
              ${distKm !== null ? ` · <strong>${distKm.toFixed(1).replace('.', ',')} km</strong>` : ''}
            </p>
          </div>
        </div>

        <div class="map-inspector__stats">
          <div class="map-stat-pill">
            <strong>${dealsCount}</strong>
            <span>${dealsCount === 1 ? 'aktualna promocja' : dealsCount >= 2 && dealsCount <= 4 ? 'aktualne promocje' : 'aktualnych promocji'}</span>
          </div>
          <div class="map-stat-pill">
            <strong>${escapeHtml(shop.openingHours.split(',')[0])}</strong>
            <span>godziny otwarcia</span>
          </div>
        </div>

        ${
          bestDeal
            ? `
            <div class="map-best-deal">
              <span class="map-best-deal__kicker">🔥 Najciekawsza oferta sklepu (-${bestDeal.discountPercent}%)</span>
              <div class="map-best-deal__row">
                <img src="${escapeHtml(bestDeal.images[0])}" alt="${escapeHtml(bestDeal.title)}" width="72" height="56" />
                <div class="map-best-deal__copy">
                  <strong>${escapeHtml(bestDeal.title)}</strong>
                  <span>
                    <s>${escapeHtml(formatPLN(bestDeal.regularPrice))}</s>
                    <strong>${bestDeal.promoPrice <= 0 ? 'ZA DARMO' : escapeHtml(formatPLN(bestDeal.promoPrice))}</strong>
                  </span>
                </div>
              </div>
              <button type="button" class="btn btn--outline btn--xs" data-map-open-deal="${escapeHtml(bestDeal.id)}">
                <span>Zobacz tę okazję</span>
              </button>
            </div>
          `
            : `<p class="map-no-deals">Brak aktywnych ofert w tej chwili.</p>`
        }

        ${
          showOsmEmbed
            ? `
            <div class="map-osm-frame">
              <iframe
                title="Mapa ulicy — ${escapeHtml(shop.name)}"
                src="${osmEmbedSrc}"
                loading="lazy"
              ></iframe>
            </div>
          `
            : ''
        }

        <div class="map-inspector__actions">
          <a
            href="shop.html?shop=${encodeURIComponent(shop.id)}"
            class="btn btn--primary btn--sm"
            data-map-open-shop="${escapeHtml(shop.id)}"
          >
            <span>Przejdź do profilu sklepu</span>
          </a>
          <button type="button" class="btn btn--ghost btn--sm" data-toggle-osm>
            <span>${showOsmEmbed ? 'Ukryj plan ulic' : 'Plan ulic (OSM)'}</span>
          </button>
          <a href="tel:${escapeHtml(cleanPhone)}" class="btn btn--ghost btn--sm">
            <span>📞 Zadzwoń</span>
          </a>
        </div>
      </div>
    `;

    cardEl.querySelector('[data-map-open-deal]')?.addEventListener('click', (e) => {
      const id = e.currentTarget.getAttribute('data-map-open-deal');
      if (id && onOpenDeal) onOpenDeal(id);
    });

    cardEl.querySelector('[data-map-open-shop]')?.addEventListener('click', (e) => {
      e.preventDefault();
      const id = e.currentTarget.getAttribute('data-map-open-shop');
      if (id && onOpenShop) onOpenShop(id);
    });

    cardEl.querySelector('[data-toggle-osm]')?.addEventListener('click', () => {
      showOsmEmbed = !showOsmEmbed;
      renderSelectedCard(summary);
    });
  }

  function render() {
    if (!canvasEl) return;
    const summaries = buildShopSummaries();
    const loc = getLocationState();
    const originCity = loc.city ? getCityMeta(loc.city) : null;
    const originProj = originCity ? projectPolandCoords(originCity.lat, originCity.lng) : null;

    if (!selectedShopId || !summaries.some((s) => s.shop.id === selectedShopId)) {
      const preferred = summaries.find((s) => s.inRadius && s.dealsCount > 0) || summaries[0];
      selectedShopId = preferred ? preferred.shop.id : null;
    }

    // Przelicz promień km na przybliżony promień okręgu na mapie (1° ~ 75-111 km; szer. Polski ~650 km)
    const radiusPct = originProj ? Math.max(4, Math.min(28, ((loc.radiusKm || 20) / 650) * 84)) : 0;

    canvasEl.innerHTML = `
      <svg class="poland-map-svg" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
        <defs>
          <radialGradient id="plGlow" cx="50%" cy="48%" r="52%">
            <stop offset="0%" stop-color="currentColor" stop-opacity="0.14"/>
            <stop offset="100%" stop-color="currentColor" stop-opacity="0.02"/>
          </radialGradient>
        </defs>
        <!-- Stylizowany obrys Polski z siatką współrzędnych -->
        <path
          d="M14,22 L28,16 L41,11 L52,12 L60,17 L79,16 L88,24 L90,41 L86,56 L92,70 L84,86 L70,90 L57,87 L47,89 L36,80 L23,73 L16,58 L11,42 Z"
          fill="url(#plGlow)"
          stroke="currentColor"
          stroke-opacity="0.26"
          stroke-width="0.6"
        />
        <!-- Główne rzeki orientacyjne (Wisła i Odra) -->
        <path d="M46,85 Q58,72 62,52 Q55,36 49,13" fill="none" stroke="currentColor" stroke-opacity="0.14" stroke-width="0.45" stroke-dasharray="1.2 1.2"/>
        <path d="M35,79 Q26,64 19,47 Q15,34 15,23" fill="none" stroke="currentColor" stroke-opacity="0.14" stroke-width="0.45" stroke-dasharray="1.2 1.2"/>
        ${
          originProj
            ? `<circle cx="${originProj.x}" cy="${originProj.y}" r="${radiusPct}" class="map-radius-circle" />`
            : ''
        }
      </svg>

      <div class="map-pins-layer">
        ${summaries
          .map((item) => {
            const isSelected = item.shop.id === selectedShopId;
            const dimmed = originCity && !item.inRadius ? 'is-outside-radius' : '';
            return `
              <button
                type="button"
                class="map-pin ${isSelected ? 'is-selected' : ''} ${dimmed}"
                style="left: ${item.x}%; top: ${item.y}%;"
                data-map-pin="${escapeHtml(item.shop.id)}"
                aria-label="${escapeHtml(item.shop.name)} (${ escapeHtml(item.shop.city) }) — ${item.dealsCount} promocji"
                aria-pressed="${isSelected ? 'true' : 'false'}"
              >
                <span class="map-pin__count">${item.dealsCount}</span>
                <span class="map-pin__city">${escapeHtml(item.shop.city)}</span>
              </button>
            `;
          })
          .join('')}
      </div>

      <div class="map-legend">
        <span><i class="legend-dot legend-dot--active"></i> Sklep z aktywnymi promocjami (liczba ofert)</span>
        ${
          originCity
            ? `<span><i class="legend-dot legend-dot--radius"></i> Strefa ${escapeHtml(originCity.name)} + ${loc.radiusKm || 20} km</span>`
            : '<span>Widok: Cała Polska (16 województw)</span>'
        }
      </div>
    `;

    canvasEl.querySelectorAll('[data-map-pin]').forEach((btn) => {
      btn.addEventListener('click', () => {
        selectedShopId = btn.getAttribute('data-map-pin');
        showOsmEmbed = false;
        render();
      });
    });

    if (shopListEl) {
      const sortedList = [...summaries].sort((a, b) => {
        if (a.inRadius !== b.inRadius) return a.inRadius ? -1 : 1;
        if ((a.distKm ?? 999) !== (b.distKm ?? 999)) return (a.distKm ?? 999) - (b.distKm ?? 999);
        return b.dealsCount - a.dealsCount;
      });
      shopListEl.innerHTML = sortedList
        .slice(0, 8)
        .map(
          (item) => `
          <button
            type="button"
            class="map-shop-row ${item.shop.id === selectedShopId ? 'is-active' : ''}"
            data-map-list-shop="${escapeHtml(item.shop.id)}"
          >
            <span class="shop-avatar-mini">${escapeHtml(item.shop.logoText)}</span>
            <span class="map-shop-row__meta">
              <strong>${escapeHtml(item.shop.name)}</strong>
              <small>${escapeHtml(item.shop.city)} · ${item.dealsCount} ${item.dealsCount === 1 ? 'okazja' : 'okazje/i'}${item.distKm !== null ? ` · ${item.distKm.toFixed(1).replace('.', ',')} km` : ''}</small>
            </span>
          </button>
        `
        )
        .join('');

      shopListEl.querySelectorAll('[data-map-list-shop]').forEach((btn) => {
        btn.addEventListener('click', () => {
          selectedShopId = btn.getAttribute('data-map-list-shop');
          showOsmEmbed = false;
          render();
        });
      });
    }

    const activeSummary = summaries.find((s) => s.shop.id === selectedShopId) || null;
    renderSelectedCard(activeSummary);
  }

  function focusShop(shopId) {
    selectedShopId = shopId;
    showOsmEmbed = true;
    render();
    document.getElementById('mapa-okazji')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  return {
    render,
    focusShop
  };
}
