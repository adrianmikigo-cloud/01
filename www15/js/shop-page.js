/**
 * OKAZJA LOKALNIE (www15) — Kontroler podstrony profilu sklepu i panelu sprzedawcy (shop.html?shop=...).
 */

import {
  ensureInitialized,
  getShopById,
  getShops,
  getActivePublicDeals,
  setActiveSellerShopId,
  getSavedTheme,
  saveTheme,
  VALID_THEMES
} from './storage-service.js';
import { isFollowedShop, toggleFollowShop, toggleFavoriteDeal } from './favorites.js';
import { renderDealCard, escapeHtml, showToast } from './deal-card.js';
import { createSellerPanelController } from './seller-panel.js';

document.addEventListener('DOMContentLoaded', () => {
  ensureInitialized();

  const applyTheme = (themeId) => {
    if (!VALID_THEMES.includes(themeId)) return;
    document.documentElement.setAttribute('data-theme', themeId);
    saveTheme(themeId);
    document.querySelectorAll('[data-theme-set]').forEach((b) => {
      const active = b.getAttribute('data-theme-set') === themeId;
      b.classList.toggle('is-active', active);
      b.setAttribute('aria-pressed', String(active));
    });
  };
  applyTheme(getSavedTheme());

  const params = new URLSearchParams(window.location.search);
  const shopId = params.get('shop') || getShops()[0]?.id || 'shop-01';
  setActiveSellerShopId(shopId);

  const profileMount = document.getElementById('standalone-shop-profile');
  const sellerMount = document.getElementById('standalone-seller-mount');

  function renderPublicHeader() {
    const shop = getShopById(shopId) || getShops()[0];
    if (!shop || !profileMount) return;
    document.title = `${shop.name} (${shop.city}) — OKAZJA LOKALNIE`;
    const deals = getActivePublicDeals().filter((d) => d.shopId === shop.id);
    const followed = isFollowedShop(shop.id);
    const cleanPhone = String(shop.phone || '').replace(/[^\d+]/g, '');

    profileMount.innerHTML = `
      <div class="public-shop-view">
        <div class="public-shop-view__hero">
          <img src="${escapeHtml(shop.image)}" alt="${escapeHtml(shop.name)}" class="public-shop-view__photo" width="520" height="360" />
          <div class="public-shop-view__info">
            <div class="public-shop-view__badges">
              <span class="promo-pill promo-pill--emerald">${escapeHtml(shop.branch)}</span>
              ${shop.isDemo ? '<span class="demo-tag">SKLEP DEMONSTRACYJNY (DEMO)</span>' : '<span class="demo-tag demo-tag--live">SKLEP LOKALNY</span>'}
            </div>
            <h1>${escapeHtml(shop.name)}</h1>
            <p class="public-shop-view__desc">${escapeHtml(shop.shortDesc)}</p>
            <ul class="shop-box__details">
              <li><strong>📍 Adres:</strong> ${escapeHtml(shop.address)}, ${escapeHtml(shop.city)}${shop.district ? ` (${escapeHtml(shop.district)})` : ''}, woj. ${escapeHtml(shop.voivodeship)}</li>
              <li><strong>🕒 Godziny otwarcia:</strong> ${escapeHtml(shop.openingHours)}</li>
              <li><strong>📞 Telefon:</strong> <a href="tel:${escapeHtml(cleanPhone)}">${escapeHtml(shop.phone)}</a></li>
            </ul>
            <div class="deal-detail__actions">
              <a href="tel:${escapeHtml(cleanPhone)}" class="btn btn--primary">📞 Zadzwoń do sklepu</a>
              <button type="button" class="btn btn--outline ${followed ? 'is-active' : ''}" data-follow-shop="${escapeHtml(shop.id)}">
                ${followed ? '✓ Obserwujesz ten sklep' : '+ Obserwuj sklep'}
              </button>
              <a href="index.html#mapa-okazji" class="btn btn--ghost">🗺️ Mapa okazji</a>
            </div>
          </div>
        </div>

        <div class="public-shop-view__deals">
          <h2>Aktualne promocje w tym sklepie (${deals.length})</h2>
          ${
            deals.length === 0
              ? '<p class="muted-note">Ten sklep nie ma w tej chwili aktywnych ofert — możesz dodać nową promocję w panelu poniżej.</p>'
              : `<div class="deals-grid">${deals.map((d) => renderDealCard(d)).join('')}</div>`
          }
        </div>
      </div>
    `;
  }

  const sellerCtrl = createSellerPanelController({
    rootEl: sellerMount,
    onDataMutated: () => renderPublicHeader(),
    onOpenDeal: (dealId) => {
      window.location.href = `deal.html?id=${encodeURIComponent(dealId)}`;
    }
  });

  renderPublicHeader();
  sellerCtrl.render();

  document.addEventListener('click', (e) => {
    const th = e.target.closest('[data-theme-set]');
    if (th) {
      applyTheme(th.getAttribute('data-theme-set'));
      return;
    }
    const fol = e.target.closest('[data-follow-shop]');
    if (fol) {
      const added = toggleFollowShop(fol.getAttribute('data-follow-shop'));
      showToast(added ? 'Obserwujesz ten sklep!' : 'Przestałeś obserwować sklep');
      renderPublicHeader();
      return;
    }
    const fav = e.target.closest('[data-fav-deal]');
    if (fav) {
      e.preventDefault();
      toggleFavoriteDeal(fav.getAttribute('data-fav-deal'));
      renderPublicHeader();
    }
  });
});
