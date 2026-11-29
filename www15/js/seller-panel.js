/**
 * OKAZJA LOKALNIE (www15) — Panel Lokalnego Sklepu (#panel-sprzedawcy).
 * 1. Dashboard (aktywne promocje, wyświetlenia, najpopularniejsze, kończące się dziś, oczekujące + auto-wygasłe)
 * 2. Zarządzanie promocjami (Dodaj, Edytuj, Usuń, Zakończ, Wznów, Duplikuj)
 * 3. Profil sklepu (edycja pełnych danych sklepu oraz dodawanie nowego lokalnego sklepu)
 */

import {
  getShops,
  getShopById,
  getAllDealsEnriched,
  getActiveSellerShopId,
  setActiveSellerShopId,
  saveShopProfile,
  duplicateDeal,
  endDealNow,
  resumeDeal,
  deleteDeal
} from './storage-service.js';
import { CATEGORIES } from './demo-shops.js';
import { getAllVoivodeships, getCitiesByVoivodeship, getDistrictsForCity } from './locations-data.js';
import { createPromoFormController, compressImageFile } from './promo-form.js';
import { escapeHtml, formatPLN, formatShortPolishDate, showToast } from './deal-card.js';

export function createSellerPanelController({
  rootEl,
  onDataMutated,
  onOpenDeal,
  onOpenPublicShop
}) {
  let activeTab = 'dashboard'; // 'dashboard' | 'add-promo' | 'manage' | 'profile' | 'new-shop'
  let promoFormCtrl = null;
  let pendingEditDeal = null;

  function getActiveShop() {
    const id = getActiveSellerShopId();
    return getShopById(id) || getShops()[0];
  }

  function switchTab(tabId, editDeal = null) {
    activeTab = tabId;
    pendingEditDeal = editDeal;
    render();
  }

  function render() {
    if (!rootEl) return;
    const shops = getShops();
    const shop = getActiveShop();
    const shopDeals = getAllDealsEnriched().filter((d) => d.shopId === shop.id);

    const activeDeals = shopDeals.filter((d) => d.lifecycle === 'active');
    const endingTodayDeals = activeDeals.filter((d) => d.isEndingToday);
    const scheduledDeals = shopDeals.filter((d) => d.lifecycle === 'scheduled');
    const inactiveDeals = shopDeals.filter((d) => d.lifecycle === 'expired' || d.lifecycle === 'ended');
    const totalViews = shopDeals.reduce((sum, d) => sum + (Number(d.views) || 0), 0);
    const mostPopular = [...shopDeals].sort((a, b) => (b.views || 0) - (a.views || 0)).slice(0, 4);

    rootEl.innerHTML = `
      <div class="seller-shell">
        <div class="seller-topbar">
          <div class="seller-topbar__shop">
            <div class="shop-avatar-lg">${escapeHtml(shop.logoText)}</div>
            <div>
              <span class="seller-topbar__label">Aktywny panel właściciela sklepu:</span>
              <div class="seller-topbar__select-wrap">
                <select id="seller-shop-switcher" class="ol-input ol-input--sm" aria-label="Wybierz sklep do zarządzania">
                  ${shops
                    .map(
                      (s) => `<option value="${escapeHtml(s.id)}" ${s.id === shop.id ? 'selected' : ''}>${escapeHtml(s.name)} (${escapeHtml(s.city)})</option>`
                    )
                    .join('')}
                </select>
                <button type="button" class="btn btn--outline btn--xs" data-seller-tab="new-shop">
                  <span>+ Dodaj nowy sklep</span>
                </button>
                <a href="shop.html?shop=${encodeURIComponent(shop.id)}" class="btn btn--ghost btn--xs" data-public-shop="${escapeHtml(shop.id)}">
                  <span>Wizytówka klienta ↗</span>
                </a>
              </div>
            </div>
          </div>

          <div class="seller-nav" role="tablist" aria-label="Sekcje panelu sprzedawcy">
            <button type="button" role="tab" class="seller-nav__btn ${activeTab === 'dashboard' ? 'is-active' : ''}" aria-selected="${activeTab === 'dashboard'}" data-seller-tab="dashboard">
              📊 Dashboard
            </button>
            <button type="button" role="tab" class="seller-nav__btn ${activeTab === 'add-promo' ? 'is-active' : ''}" aria-selected="${activeTab === 'add-promo'}" data-seller-tab="add-promo">
              ➕ Dodaj promocję
            </button>
            <button type="button" role="tab" class="seller-nav__btn ${activeTab === 'manage' ? 'is-active' : ''}" aria-selected="${activeTab === 'manage'}" data-seller-tab="manage">
              🏷️ Zarządzaj (${shopDeals.length})
            </button>
            <button type="button" role="tab" class="seller-nav__btn ${activeTab === 'profile' ? 'is-active' : ''}" aria-selected="${activeTab === 'profile'}" data-seller-tab="profile">
              🏪 Profil sklepu
            </button>
          </div>
        </div>

        <div class="seller-body" id="seller-tab-mount"></div>
      </div>
    `;

    rootEl.querySelector('#seller-shop-switcher')?.addEventListener('change', (e) => {
      setActiveSellerShopId(e.target.value);
      pendingEditDeal = null;
      render();
    });

    rootEl.querySelectorAll('[data-seller-tab]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const nextTab = btn.getAttribute('data-seller-tab');
        pendingEditDeal = null;
        switchTab(nextTab);
      });
    });

    rootEl.querySelector('[data-public-shop]')?.addEventListener('click', (e) => {
      if (onOpenPublicShop) {
        e.preventDefault();
        onOpenPublicShop(shop.id);
      }
    });

    const mount = rootEl.querySelector('#seller-tab-mount');
    if (activeTab === 'dashboard') {
      renderDashboardTab(mount, {
        shop,
        activeDeals,
        endingTodayDeals,
        scheduledDeals,
        inactiveDeals,
        totalViews,
        mostPopular
      });
    } else if (activeTab === 'add-promo') {
      promoFormCtrl = createPromoFormController({
        mountEl: mount,
        getActiveShopId: () => shop.id,
        onSaved: (savedDeal) => {
          setActiveSellerShopId(savedDeal.shopId);
          pendingEditDeal = null;
          if (onDataMutated) onDataMutated();
          switchTab('manage');
        }
      });
      promoFormCtrl.render(pendingEditDeal);
    } else if (activeTab === 'manage') {
      renderManageTab(mount, shopDeals);
    } else if (activeTab === 'profile') {
      renderShopProfileForm(mount, shop, false);
    } else if (activeTab === 'new-shop') {
      renderShopProfileForm(mount, null, true);
    }
  }

  function renderDashboardTab(mount, stats) {
    const {
      shop,
      activeDeals,
      endingTodayDeals,
      scheduledDeals,
      inactiveDeals,
      totalViews,
      mostPopular
    } = stats;

    mount.innerHTML = `
      <div class="seller-kpis">
        <div class="kpi-card">
          <span class="kpi-card__label">Aktywne promocje</span>
          <strong class="kpi-card__val">${activeDeals.length}</strong>
          <small>Widoczne teraz dla klientów w ${escapeHtml(shop.city)}</small>
        </div>
        <div class="kpi-card">
          <span class="kpi-card__label">Wyświetlenia ofert</span>
          <strong class="kpi-card__val">${totalViews.toLocaleString('pl-PL')}</strong>
          <small>Łączne zainteresowanie ofertami sklepu</small>
        </div>
        <div class="kpi-card kpi-card--urgent">
          <span class="kpi-card__label">Kończące się dzisiaj</span>
          <strong class="kpi-card__val">${endingTodayDeals.length}</strong>
          <small>Eksponowane w sekcji „Ostatnia szansa”</small>
        </div>
        <div class="kpi-card">
          <span class="kpi-card__label">Oczekujące na publikację</span>
          <strong class="kpi-card__val">${scheduledDeals.length}</strong>
          <small>Zaplanowane na kolejne dni (${inactiveDeals.length} wygasłych)</small>
        </div>
      </div>

      <div class="seller-dash-columns">
        <div class="seller-panel-card">
          <div class="seller-panel-card__head">
            <h3>🔥 Najpopularniejsze promocje sklepu</h3>
            <button type="button" class="btn btn--primary btn--xs" data-dash-go="add-promo">+ Dodaj promocję w 30 s</button>
          </div>
          ${
            mostPopular.length > 0
              ? `
              <div class="seller-mini-list">
                ${mostPopular
                  .map(
                    (d) => `
                  <div class="seller-mini-row">
                    <img src="${escapeHtml(d.images[0])}" alt="" width="56" height="44" />
                    <div class="seller-mini-row__info">
                      <strong>${escapeHtml(d.title)}</strong>
                      <span>${d.promoPrice <= 0 ? 'ZA DARMO' : formatPLN(d.promoPrice)} (-${d.discountPercent}%) · 👁 ${d.views || 0} wyśw.</span>
                    </div>
                    <button type="button" class="btn btn--ghost btn--xs" data-dash-dup="${escapeHtml(d.id)}">Duplikuj</button>
                  </div>
                `
                  )
                  .join('')}
              </div>
            `
              : '<p class="muted-note">Ten sklep nie ma jeszcze żadnych ofert. Dodaj pierwszą promocję powyżej!</p>'
          }
        </div>

        <div class="seller-panel-card">
          <div class="seller-panel-card__head">
            <h3>⏱ Kończące się dzisiaj i oczekujące</h3>
            <button type="button" class="btn btn--ghost btn--xs" data-dash-go="manage">Wszystkie oferty →</button>
          </div>
          <div class="seller-mini-list">
            ${
              endingTodayDeals.map(
                (d) => `
                <div class="seller-mini-row">
                  <span class="status-dot status-dot--urgent"></span>
                  <div class="seller-mini-row__info">
                    <strong>${escapeHtml(d.title)}</strong>
                    <span>Kończy się DZISIAJ · pozostało ${d.stockQty ?? '—'} szt.</span>
                  </div>
                  <button type="button" class="btn btn--outline btn--xs" data-dash-edit="${escapeHtml(d.id)}">Edytuj</button>
                </div>
              `
              ).join('')
            }
            ${
              scheduledDeals.map(
                (d) => `
                <div class="seller-mini-row">
                  <span class="status-dot status-dot--scheduled"></span>
                  <div class="seller-mini-row__info">
                    <strong>${escapeHtml(d.title)}</strong>
                    <span>Oczekuje na publikację: od ${escapeHtml(formatShortPolishDate(d.startDate))}</span>
                  </div>
                  <button type="button" class="btn btn--outline btn--xs" data-dash-resume="${escapeHtml(d.id)}">Opublikuj dziś</button>
                </div>
              `
              ).join('')
            }
            ${
              inactiveDeals.slice(0, 2).map(
                (d) => `
                <div class="seller-mini-row">
                  <span class="status-dot status-dot--expired"></span>
                  <div class="seller-mini-row__info">
                    <strong>${escapeHtml(d.title)}</strong>
                    <span>${d.lifecycle === 'expired' ? 'Automatycznie wygasła po terminie' : 'Zakończona ręcznie'}</span>
                  </div>
                  <button type="button" class="btn btn--outline btn--xs" data-dash-resume="${escapeHtml(d.id)}">Wznów</button>
                </div>
              `
              ).join('')
            }
            ${
              endingTodayDeals.length === 0 && scheduledDeals.length === 0 && inactiveDeals.length === 0
                ? '<p class="muted-note">Brak ofert wymagających pilnej uwagi dzisiaj.</p>'
                : ''
            }
          </div>
        </div>
      </div>
    `;

    mount.querySelectorAll('[data-dash-go]').forEach((btn) => {
      btn.addEventListener('click', () => switchTab(btn.getAttribute('data-dash-go')));
    });

    mount.querySelectorAll('[data-dash-dup]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const copy = duplicateDeal(btn.getAttribute('data-dash-dup'));
        if (copy) {
          showToast(`Zduplikowano ofertę: „${copy.title}”`, 'success');
          if (onDataMutated) onDataMutated();
          render();
        }
      });
    });

    mount.querySelectorAll('[data-dash-edit]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const found = getAllDealsEnriched().find((d) => d.id === btn.getAttribute('data-dash-edit'));
        if (found) switchTab('add-promo', found);
      });
    });

    mount.querySelectorAll('[data-dash-resume]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const resumed = resumeDeal(btn.getAttribute('data-dash-resume'));
        if (resumed) {
          showToast(`Oferta „${resumed.title}” jest już aktywna!`, 'success');
          if (onDataMutated) onDataMutated();
          render();
        }
      });
    });
  }

  function renderManageTab(mount, shopDeals) {
    const lifecycleBadge = (lc) => {
      if (lc === 'active') return '<span class="lc-badge lc-badge--active">Aktywna</span>';
      if (lc === 'scheduled') return '<span class="lc-badge lc-badge--scheduled">Oczekująca</span>';
      if (lc === 'expired') return '<span class="lc-badge lc-badge--expired">Wygasła po terminie</span>';
      return '<span class="lc-badge lc-badge--ended">Zakończona</span>';
    };

    mount.innerHTML = `
      <div class="manage-head">
        <div>
          <h3>Zarządzanie promocjami sklepu</h3>
          <p class="muted-note">Edytuj ceny, kończ wyprzedane serie jednym kliknięciem, wznawiaj wygasłe oferty lub duplikuj sprawdzone promocje.</p>
        </div>
        <button type="button" class="btn btn--primary btn--sm" data-manage-new>+ Dodaj nową promocję</button>
      </div>

      ${
        shopDeals.length === 0
          ? '<div class="empty-state"><h3>Brak promocji w tym sklepie</h3><p>Kliknij „+ Dodaj nową promocję”, aby opublikować pierwszą ofertę w mniej niż minutę.</p></div>'
          : `
          <div class="manage-table">
            ${shopDeals
              .map(
                (d) => `
              <div class="manage-row ${d.lifecycle !== 'active' ? 'is-muted' : ''}">
                <img src="${escapeHtml(d.images[0])}" alt="" class="manage-row__img" width="76" height="58" />
                <div class="manage-row__main">
                  <div class="manage-row__badges">
                    ${lifecycleBadge(d.lifecycle)}
                    <span class="promo-pill promo-pill--${escapeHtml(d.promoTone)}">${escapeHtml(d.promoLabel)}</span>
                    <span class="muted-note">👁 ${d.views || 0} wyśw.</span>
                  </div>
                  <strong class="manage-row__title">${escapeHtml(d.title)}</strong>
                  <span class="manage-row__meta">
                    Cena: <strong>${d.promoPrice <= 0 ? '0,00 zł (Darmowe)' : formatPLN(d.promoPrice)}</strong>
                    (regularna ${formatPLN(d.regularPrice)}, -${d.discountPercent}%)
                    · Termin: ${escapeHtml(formatShortPolishDate(d.startDate))} – ${escapeHtml(formatShortPolishDate(d.endDate))}
                    ${d.stockQty !== null ? ` · Sztuk: ${d.stockQty}` : ''}
                  </span>
                </div>
                <div class="manage-row__actions">
                  <button type="button" class="btn btn--ghost btn--xs" data-m-preview="${escapeHtml(d.id)}">Podgląd</button>
                  <button type="button" class="btn btn--outline btn--xs" data-m-edit="${escapeHtml(d.id)}">Edytuj</button>
                  <button type="button" class="btn btn--outline btn--xs" data-m-dup="${escapeHtml(d.id)}">Duplikuj</button>
                  ${
                    d.lifecycle === 'active'
                      ? `<button type="button" class="btn btn--ghost btn--xs" data-m-end="${escapeHtml(d.id)}">Zakończ</button>`
                      : `<button type="button" class="btn btn--primary btn--xs" data-m-resume="${escapeHtml(d.id)}">Wznów</button>`
                  }
                  <button type="button" class="btn btn--danger-ghost btn--xs" data-m-del="${escapeHtml(d.id)}">Usuń</button>
                </div>
              </div>
            `
              )
              .join('')}
          </div>
        `
      }
    `;

    mount.querySelector('[data-manage-new]')?.addEventListener('click', () => switchTab('add-promo'));

    mount.querySelectorAll('[data-m-preview]').forEach((b) => {
      b.addEventListener('click', () => onOpenDeal && onOpenDeal(b.getAttribute('data-m-preview')));
    });

    mount.querySelectorAll('[data-m-edit]').forEach((b) => {
      b.addEventListener('click', () => {
        const deal = shopDeals.find((x) => x.id === b.getAttribute('data-m-edit'));
        if (deal) switchTab('add-promo', deal);
      });
    });

    mount.querySelectorAll('[data-m-dup]').forEach((b) => {
      b.addEventListener('click', () => {
        const copy = duplicateDeal(b.getAttribute('data-m-dup'));
        if (copy) {
          showToast(`Utworzono duplikat: „${copy.title}”`, 'success');
          if (onDataMutated) onDataMutated();
          render();
        }
      });
    });

    mount.querySelectorAll('[data-m-end]').forEach((b) => {
      b.addEventListener('click', () => {
        const ended = endDealNow(b.getAttribute('data-m-end'));
        if (ended) {
          showToast('Promocja została zakończona i ukryta z listy aktywnych.');
          if (onDataMutated) onDataMutated();
          render();
        }
      });
    });

    mount.querySelectorAll('[data-m-resume]').forEach((b) => {
      b.addEventListener('click', () => {
        const resumed = resumeDeal(b.getAttribute('data-m-resume'));
        if (resumed) {
          showToast('Promocja została wznowiona na kolejne dni!', 'success');
          if (onDataMutated) onDataMutated();
          render();
        }
      });
    });

    mount.querySelectorAll('[data-m-del]').forEach((b) => {
      b.addEventListener('click', () => {
        deleteDeal(b.getAttribute('data-m-del'));
        showToast('Promocja została usunięta.');
        if (onDataMutated) onDataMutated();
        render();
      });
    });
  }

  function renderShopProfileForm(mount, existingShop, isCreatingNew) {
    const voivodeships = getAllVoivodeships();
    const s = existingShop || {
      id: '',
      name: '',
      branch: 'Sklep spożywczy',
      categoryId: 'spozywcze',
      logoText: '',
      image: 'assets/images/shop-front-street.jpg',
      address: '',
      voivodeship: 'Mazowieckie',
      city: 'Warszawa',
      district: '',
      openingHours: 'Pon–Pt 08:00–18:00, Sob 09:00–14:00',
      phone: '',
      website: '',
      shortDesc: ''
    };

    let currentShopImg = s.image || 'assets/images/shop-front-street.jpg';
    const cities = getCitiesByVoivodeship(s.voivodeship);

    mount.innerHTML = `
      <form id="shop-profile-form" class="promo-form" novalidate>
        <div class="promo-form__header">
          <div>
            <span class="section-eyebrow">${isCreatingNew ? 'Rejestracja lokalnego punktu' : 'Dane publiczne wizytówki sklepu'}</span>
            <h3 class="promo-form__title">${isCreatingNew ? 'Dodaj nowy lokalny sklep' : `Edytuj profil: ${escapeHtml(s.name)}`}</h3>
          </div>
          ${
            isCreatingNew
              ? `<button type="button" class="btn btn--ghost btn--xs" id="sp-cancel-new">Wróć do Dashboardu</button>`
              : ''
          }
        </div>

        <div class="promo-form__grid">
          <div class="form-field">
            <label for="sp-name">Nazwa sklepu *</label>
            <input type="text" id="sp-name" class="ol-input" required placeholder="np. Piekarnia Rodzinna Pod Lipą" value="${escapeHtml(s.name)}" />
            <span class="field-error" id="sp-err-name" aria-live="polite"></span>
          </div>

          <div class="form-field">
            <label for="sp-branch">Branża / rodzaj sklepu *</label>
            <input type="text" id="sp-branch" class="ol-input" required placeholder="np. Piekarnia i cukiernia, Warzywniak, Kwiaciarnia" value="${escapeHtml(s.branch)}" />
          </div>

          <div class="form-field">
            <label for="sp-logo">Skrót logo (2–3 znaki na sygnecie)</label>
            <input type="text" id="sp-logo" class="ol-input" maxlength="3" placeholder="np. PL" value="${escapeHtml(s.logoText)}" />
          </div>

          <div class="form-field">
            <label for="sp-cat">Główna kategoria</label>
            <select id="sp-cat" class="ol-input">
              ${CATEGORIES.map(
                (c) => `<option value="${escapeHtml(c.id)}" ${c.id === s.categoryId ? 'selected' : ''}>${c.icon} ${escapeHtml(c.name)}</option>`
              ).join('')}
            </select>
          </div>

          <div class="form-field">
            <label for="sp-voiv">Województwo *</label>
            <select id="sp-voiv" class="ol-input">
              ${voivodeships
                .map(
                  (v) => `<option value="${escapeHtml(v)}" ${v === s.voivodeship ? 'selected' : ''}>${escapeHtml(v)}</option>`
                )
                .join('')}
            </select>
          </div>

          <div class="form-field">
            <label for="sp-city">Miasto *</label>
            <select id="sp-city" class="ol-input">
              ${cities
                .map(
                  (c) => `<option value="${escapeHtml(c.name)}" ${c.name === s.city ? 'selected' : ''}>${escapeHtml(c.name)}</option>`
                )
                .join('')}
            </select>
          </div>

          <div class="form-field">
            <label for="sp-district">Dzielnica / okolica</label>
            <input type="text" id="sp-district" class="ol-input" placeholder="np. Śródmieście, Wrzeszcz, Jeżyce" value="${escapeHtml(s.district || '')}" />
          </div>

          <div class="form-field">
            <label for="sp-address">Ulica i numer *</label>
            <input type="text" id="sp-address" class="ol-input" required placeholder="np. ul. Długa 18" value="${escapeHtml(s.address)}" />
            <span class="field-error" id="sp-err-address" aria-live="polite"></span>
          </div>

          <div class="form-field">
            <label for="sp-hours">Godziny otwarcia *</label>
            <input type="text" id="sp-hours" class="ol-input" placeholder="Pon–Pt 07:00–18:00, Sob 08:00–14:00" value="${escapeHtml(s.openingHours)}" />
          </div>

          <div class="form-field">
            <label for="sp-phone">Telefon kontaktowy dla klientów *</label>
            <input type="tel" id="sp-phone" class="ol-input" required placeholder="+48 500 100 200" value="${escapeHtml(s.phone)}" />
            <span class="field-error" id="sp-err-phone" aria-live="polite"></span>
          </div>

          <div class="form-field form-field--span-2">
            <label for="sp-web">Strona internetowa / profil społecznościowy (opcjonalnie)</label>
            <input type="url" id="sp-web" class="ol-input" placeholder="https://twojsklep.pl" value="${escapeHtml(s.website || '')}" />
          </div>

          <div class="form-field form-field--span-2">
            <label>Zdjęcie witryny / wnętrza sklepu</label>
            <div class="shop-photo-picker">
              <img id="sp-img-preview" src="${escapeHtml(currentShopImg)}" alt="Podgląd sklepu" width="140" height="104" />
              <label class="btn btn--outline btn--sm photo-upload-label">
                <span>📷 Wgraj zdjęcie sklepu</span>
                <input type="file" id="sp-img-input" accept="image/*" hidden />
              </label>
            </div>
          </div>

          <div class="form-field form-field--span-2">
            <label for="sp-desc">Krótki opis sklepu</label>
            <textarea id="sp-desc" class="ol-input" rows="3" placeholder="Opowiedz w 2 zdaniach z czego słynie Twój sklep...">${escapeHtml(s.shortDesc || '')}</textarea>
          </div>
        </div>

        <div class="promo-form__actions">
          <button type="submit" class="btn btn--primary btn--lg">
            <span>${isCreatingNew ? '🏪 Utwórz profil sklepu i przejdź do promocji' : '💾 Zapisz profil sklepu'}</span>
          </button>
        </div>
      </form>
    `;

    const voivEl = mount.querySelector('#sp-voiv');
    const cityEl = mount.querySelector('#sp-city');
    const distEl = mount.querySelector('#sp-district');

    voivEl?.addEventListener('change', () => {
      const list = getCitiesByVoivodeship(voivEl.value);
      cityEl.innerHTML = list
        .map((c) => `<option value="${escapeHtml(c.name)}">${escapeHtml(c.name)}</option>`)
        .join('');
      const firstDist = getDistrictsForCity(list[0]?.name || '')[0] || '';
      if (distEl && !distEl.value) distEl.value = firstDist;
    });

    mount.querySelector('#sp-img-input')?.addEventListener('change', async (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      try {
        currentShopImg = await compressImageFile(file);
        const prev = mount.querySelector('#sp-img-preview');
        if (prev) prev.src = currentShopImg;
        showToast('Wgrano zdjęcie sklepu!', 'success');
      } catch {
        showToast('Nie udało się wczytać zdjęcia.', 'error');
      }
    });

    mount.querySelector('#sp-cancel-new')?.addEventListener('click', () => switchTab('dashboard'));

    mount.querySelector('#shop-profile-form')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = mount.querySelector('#sp-name')?.value.trim() || '';
      const address = mount.querySelector('#sp-address')?.value.trim() || '';
      const phone = mount.querySelector('#sp-phone')?.value.trim() || '';

      const errName = mount.querySelector('#sp-err-name');
      const errAddr = mount.querySelector('#sp-err-address');
      const errPhone = mount.querySelector('#sp-err-phone');
      [errName, errAddr, errPhone].forEach((el) => {
        if (el) el.textContent = '';
      });

      let bad = false;
      if (name.length < 3) {
        if (errName) errName.textContent = 'Podaj nazwę sklepu (min. 3 znaki).';
        bad = true;
      }
      if (address.length < 3) {
        if (errAddr) errAddr.textContent = 'Podaj ulicę i numer lokalu.';
        bad = true;
      }
      if (phone.length < 6) {
        if (errPhone) errPhone.textContent = 'Podaj numer telefonu kontaktowego.';
        bad = true;
      }
      if (bad) return;

      const savedShop = saveShopProfile({
        id: isCreatingNew ? undefined : s.id,
        name,
        branch: mount.querySelector('#sp-branch')?.value || 'Sklep lokalny',
        logoText: mount.querySelector('#sp-logo')?.value || '',
        categoryId: mount.querySelector('#sp-cat')?.value || 'spozywcze',
        voivodeship: voivEl?.value || 'Mazowieckie',
        city: cityEl?.value || 'Warszawa',
        district: distEl?.value || '',
        address,
        openingHours: mount.querySelector('#sp-hours')?.value || 'Pon–Pt 08:00–18:00',
        phone,
        website: mount.querySelector('#sp-web')?.value || '',
        image: currentShopImg,
        shortDesc: mount.querySelector('#sp-desc')?.value || '',
        isDemo: isCreatingNew ? false : s.isDemo
      });

      showToast(
        isCreatingNew
          ? `Sklep „${savedShop.name}” został dodany! Możesz teraz dodać pierwszą promocję.`
          : `Zapisano profil sklepu „${savedShop.name}”.`,
        'success'
      );
      if (onDataMutated) onDataMutated();
      switchTab(isCreatingNew ? 'add-promo' : 'dashboard');
    });
  }

  return {
    render,
    switchTab
  };
}
