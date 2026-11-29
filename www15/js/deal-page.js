/**
 * OKAZJA LOKALNIE (www15) — Kontroler samodzielnej podstrony szczegółów oferty (deal.html?id=...).
 */

import {
  ensureInitialized,
  getDealById,
  getActivePublicDeals,
  incrementDealViews,
  getSavedTheme,
  saveTheme,
  VALID_THEMES
} from './storage-service.js';
import { toggleFavoriteDeal, toggleFollowShop } from './favorites.js';
import { renderDealDetailMarkup, renderDealCard, showToast } from './deal-card.js';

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
  const dealId = params.get('id') || 'deal-01';
  incrementDealViews(dealId);

  const mount = document.getElementById('standalone-deal-mount');
  const relatedMount = document.getElementById('standalone-related-deals');

  function renderPage() {
    const deal = getDealById(dealId) || getActivePublicDeals()[0];
    if (!deal || !mount) return;
    document.title = `${deal.title} (-${deal.discountPercent}%) — OKAZJA LOKALNIE`;
    mount.innerHTML = renderDealDetailMarkup(deal);

    mount.querySelectorAll('[data-detail-thumb]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const src = btn.getAttribute('data-detail-thumb');
        const mainImg = mount.querySelector('#deal-detail-active-img');
        if (mainImg && src) mainImg.src = src;
        mount.querySelectorAll('[data-detail-thumb]').forEach((b) => b.classList.remove('is-active'));
        btn.classList.add('is-active');
      });
    });

    mount.querySelector('[data-focus-shop-map]')?.addEventListener('click', () => {
      window.location.href = `index.html#mapa-okazji`;
    });

    if (relatedMount) {
      const related = getActivePublicDeals()
        .filter((d) => d.id !== deal.id && (d.city === deal.city || d.categoryId === deal.categoryId))
        .slice(0, 3);
      relatedMount.innerHTML = related.map((d) => renderDealCard(d)).join('');
    }
  }

  renderPage();

  document.addEventListener('click', (e) => {
    const th = e.target.closest('[data-theme-set]');
    if (th) {
      applyTheme(th.getAttribute('data-theme-set'));
      return;
    }
    const fav = e.target.closest('[data-fav-deal]');
    if (fav) {
      e.preventDefault();
      const added = toggleFavoriteDeal(fav.getAttribute('data-fav-deal'));
      showToast(added ? 'Zapisano okazję w ulubionych ♥' : 'Usunięto okazję z ulubionych');
      renderPage();
      return;
    }
    const fol = e.target.closest('[data-follow-shop]');
    if (fol) {
      e.preventDefault();
      const added = toggleFollowShop(fol.getAttribute('data-follow-shop'));
      showToast(added ? 'Obserwujesz ten sklep!' : 'Przestałeś obserwować sklep');
      renderPage();
    }
  });
});
