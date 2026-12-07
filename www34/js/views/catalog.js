/* ==========================================================================
   www34 — Widok: Katalog SKU, Koszyk & Kreator Ofert PDF (#/katalog)
   ========================================================================== */

import {
  addToCart, checkoutCartAsDeal, checkoutCartAsOrder, clearCart,
  computeCartTotals, getActiveDomain, getCart, getClient, getState,
  removeCartItem, setCartMeta, updateCartItem,
} from '../store.js';
import {
  addDays, debounce, escapeHtml, formatDec, formatPLN, formatPct, icon,
  normalizeSearch, todayISO,
} from '../utils.js';
import {
  clientOptionsHTML, openProductForm, openQuotePreviewModal,
} from '../forms.js';
import { showToast } from '../modals.js';

const ui = {
  q: '',
  category: 'all',
  tag: 'all', // all | top | promo | posm
};

function filteredProducts() {
  const { products } = getState();
  const nq = normalizeSearch(ui.q);
  return products.filter((p) => {
    if (ui.category !== 'all' && p.category !== ui.category) return false;
    if (ui.tag === 'top' && !p.isTop) return false;
    if (ui.tag === 'promo' && !p.isPromo) return false;
    if (ui.tag === 'posm' && !p.isPosm) return false;
    if (nq) {
      const hay = normalizeSearch([p.name, p.sku, p.category, p.description, p.promoText].join(' '));
      if (!hay.includes(nq)) return false;
    }
    return true;
  });
}

function renderProductGrid(root) {
  const wrap = root.querySelector('#catalog-grid');
  if (!wrap) return;
  const list = filteredProducts();
  const cart = getCart();
  const qtyInCart = new Map(cart.items.map((i) => [i.productId, i.qty]));

  const countEl = root.querySelector('#catalog-count');
  if (countEl) countEl.textContent = `${list.length} pozycji`;

  if (!list.length) {
    wrap.innerHTML = `
      <div class="card empty-state" style="padding:40px 20px">
        <div class="empty-state__icon">${icon('catalog')}</div>
        <strong>Brak produktów w tym filtrze</strong>
        <p>Zmień kryteria wyszukiwania albo dodaj własny produkt SKU do katalogu tej dziedziny.</p>
        <div class="btn-row" style="justify-content:center">
          <button type="button" class="btn btn--secondary btn--sm" data-act="reset-filter">Wyczyść filtry</button>
          <button type="button" class="btn btn--primary btn--sm" data-act="new-product">${icon('plus')} Dodaj SKU</button>
        </div>
      </div>`;
    return;
  }

  wrap.innerHTML = `
    <div class="product-grid">
      ${list.map((p) => {
        const inCart = qtyInCart.get(p.id) || 0;
        const gross = p.priceNet * (1 + (Number(p.vatRate ?? 23) / 100));
        return `
          <article class="card product-card ${inCart ? 'is-in-cart' : ''}">
            <div class="product-card__head">
              <div class="btn-row" style="gap:5px">
                <span class="mono tiny muted">${escapeHtml(p.sku)}</span>
                <span class="badge" style="min-height:19px;font-size:10px">${escapeHtml(p.category)}</span>
                ${p.isTop ? '<span class="badge badge--accent" style="min-height:19px;font-size:10px">TOP SKU</span>' : ''}
                ${p.isPromo ? '<span class="badge badge--success" style="min-height:19px;font-size:10px">PROMO</span>' : ''}
                ${p.isPosm ? '<span class="badge badge--violet" style="min-height:19px;font-size:10px">POSM</span>' : ''}
              </div>
              <button type="button" class="icon-btn" style="width:28px;height:28px" data-act="edit-product" data-id="${p.id}" aria-label="Edytuj ${escapeHtml(p.name)}">${icon('edit', 'icon icon--sm')}</button>
            </div>

            <h3 class="product-card__name">${escapeHtml(p.name)}</h3>
            ${p.promoText ? `<p class="product-card__promo">${icon('award', 'icon icon--sm')} ${escapeHtml(p.promoText)}</p>` : ''}
            ${p.description ? `<p class="small muted clamp-2">${escapeHtml(p.description)}</p>` : ''}

            <div class="product-card__pricing">
              <div>
                <div class="product-card__price num">${p.priceNet > 0 ? escapeHtml(formatPLN(p.priceNet, p.priceNet < 50)) : 'Bezpłatnie'}</div>
                <small class="tiny muted">${p.priceNet > 0 ? `netto / ${escapeHtml(p.unit)} · VAT ${p.vatRate}% (${escapeHtml(formatPLN(gross, gross < 50))} br.)` : `wydanie / ${escapeHtml(p.unit)}`}</small>
              </div>
              <div style="text-align:right">
                ${p.retailPrice > 0 ? `<div class="tiny muted">Detal: <strong class="num">${escapeHtml(formatPLN(p.retailPrice, p.retailPrice < 50))}</strong></div>` : ''}
                ${p.marginPct > 0 ? `<div class="tiny text-success">Marża ~${formatDec(p.marginPct)}%</div>` : ''}
                ${p.bonusPln > 0 ? `<div class="tiny text-accent">+${escapeHtml(formatPLN(p.bonusPln, p.bonusPln < 10))} bonus/${escapeHtml(p.unit)}</div>` : ''}
              </div>
            </div>

            <div class="product-card__foot">
              <span class="tiny muted">Suger.: <strong>${p.suggestedQty || 1} ${escapeHtml(p.unit)}</strong></span>
              ${inCart ? `
                <div class="qty-stepper" aria-label="Ilość w koszyku">
                  <button type="button" data-act="qty-dec" data-id="${p.id}" aria-label="Zmniejsz ilość">−</button>
                  <span class="num strong">${inCart}</span>
                  <button type="button" data-act="qty-inc" data-id="${p.id}" aria-label="Zwiększ ilość">+</button>
                </div>` : `
                <button type="button" class="btn btn--sm btn--primary" data-act="add" data-id="${p.id}">
                  ${icon('plus')} Dodaj (${p.suggestedQty || 1})
                </button>`}
            </div>
          </article>`;
      }).join('')}
    </div>`;
}

function renderCartPanel(root) {
  const panel = root.querySelector('#catalog-cart');
  if (!panel) return;
  const dom = getActiveDomain();
  const cart = getCart();
  const totals = computeCartTotals();
  const countBadge = root.querySelector('#cart-badge-count');
  if (countBadge) countBadge.textContent = String(totals.lines.length);

  panel.innerHTML = `
    <div class="card__head">
      <div>
        <h2 class="card__title">${icon('cart')} Koszyk i kalkulator oferty</h2>
        <p class="card__subtitle">${totals.lines.length ? `${totals.lines.length} poz. · ${totals.itemCount} jedn.` : 'Dodaj pozycje z katalogu obok'}</p>
      </div>
      ${totals.lines.length ? `<button type="button" class="btn btn--ghost btn--sm" data-act="clear-cart" aria-label="Wyczyść koszyk">${icon('trash')}</button>` : ''}
    </div>

    <div class="card__body stack" style="gap:14px">
      <div class="field">
        <label for="cart-client">${escapeHtml(dom.terminology.clientLabel)} <span class="req">*</span></label>
        <select class="select" id="cart-client" data-cart-meta="clientId">
          ${clientOptionsHTML(cart.clientId, { allowEmpty: true, emptyLabel: `— Wybierz: ${dom.terminology.clientSingular} —` })}
        </select>
      </div>

      ${totals.lines.length ? `
        <div class="cart-lines">
          ${totals.lines.map((l) => `
            <div class="cart-line">
              <div style="min-width:0;flex:1">
                <div class="strong small truncate" title="${escapeHtml(l.name)}">${escapeHtml(l.name)}</div>
                <div class="tiny muted mono">${escapeHtml(l.sku)} · ${escapeHtml(formatPLN(l.unitPrice, l.unitPrice < 50))} / ${escapeHtml(l.unit)} · VAT ${l.vatRate}%</div>
              </div>
              <div class="cart-line__controls">
                <input type="number" class="input num" data-cart-qty="${l.productId}" min="1" max="9999" value="${l.qty}" aria-label="Ilość ${escapeHtml(l.name)}" style="width:64px;min-height:30px;padding:3px 6px;font-size:12px">
                <div style="text-align:right;min-width:74px">
                  <div class="num strong small">${escapeHtml(formatPLN(l.lineNet, l.lineNet < 100))}</div>
                  ${l.discountPct ? `<div class="tiny text-success">−${l.discountPct}%</div>` : ''}
                </div>
                <button type="button" class="icon-btn" style="width:26px;height:26px" data-act="remove-line" data-id="${l.productId}" aria-label="Usuń ${escapeHtml(l.name)}">${icon('x', 'icon icon--sm')}</button>
              </div>
            </div>`).join('')}
        </div>

        <div class="form-grid" style="gap:10px">
          <div class="field">
            <label for="cart-disc">Rabat globalny (%)</label>
            <input type="number" class="input num" id="cart-disc" data-cart-meta="discountPct" min="0" max="50" step="1" value="${Number(cart.discountPct) || 0}">
          </div>
          <div class="field">
            <label for="cart-pay">Termin płatności</label>
            <select class="select" id="cart-pay" data-cart-meta="paymentDays">
              ${[0, 7, 14, 21, 30, 45].map((d) => `<option value="${d}" ${Number(cart.paymentDays) === d ? 'selected' : ''}>${d === 0 ? 'Gotówka / od razu' : `${d} dni`}</option>`).join('')}
            </select>
          </div>
          <div class="field span-2">
            <label for="cart-note">Uwagi na ofercie / zamówieniu</label>
            <input class="input" id="cart-note" data-cart-meta="note" maxlength="180" value="${escapeHtml(cart.note || '')}" placeholder="Np. dostawa w poniedziałek, montaż stojaka gratis…">
          </div>
        </div>

        <div class="cart-summary">
          ${totals.discountAmount > 0 ? `<div class="cart-summary__row"><span>Wartość przed rabatem</span><span class="num">${escapeHtml(formatPLN(totals.subtotalNet, true))}</span></div>` : ''}
          ${totals.discountAmount > 0 ? `<div class="cart-summary__row text-success"><span>Rabat (${totals.globalDisc}%)</span><span class="num">−${escapeHtml(formatPLN(totals.discountAmount, true))}</span></div>` : ''}
          <div class="cart-summary__row"><span>Suma netto</span><strong class="num">${escapeHtml(formatPLN(totals.totalNet, true))}</strong></div>
          <div class="cart-summary__row"><span>Podatek VAT</span><span class="num muted">${escapeHtml(formatPLN(totals.totalVat, true))}</span></div>
          <div class="cart-summary__row cart-summary__row--total"><span>Razem brutto</span><strong class="num">${escapeHtml(formatPLN(totals.totalGross, true))}</strong></div>
        </div>

        <div class="cart-rep-box">
          <div>
            <small class="tiny muted">Twoja prowizja (${escapeHtml(String(getState().settings.commissionRate))}%)</small>
            <strong class="num text-success">${escapeHtml(formatPLN(totals.commission, true))}</strong>
          </div>
          <div>
            <small class="tiny muted">Bonusy za SKU</small>
            <strong class="num text-accent">+${escapeHtml(formatPLN(totals.totalBonus, true))}</strong>
          </div>
          <div>
            <small class="tiny muted">${escapeHtml(dom.unitMetric.shortLabel)}</small>
            <strong class="num">${totals.simUnits} ${escapeHtml(dom.unitMetric.unit)}</strong>
          </div>
        </div>

        <div class="stack" style="gap:8px">
          <button type="button" class="btn btn--primary" data-act="checkout-order">${icon('check')} Zaksięguj zamówienie</button>
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">
            <button type="button" class="btn btn--soft btn--sm" data-act="checkout-deal">${icon('pipeline')} Do lejka</button>
            <button type="button" class="btn btn--secondary btn--sm" data-act="preview-pdf">${icon('printer')} Oferta PDF</button>
          </div>
        </div>
      ` : `
        <div class="empty-state" style="padding:26px 12px">
          <div class="empty-state__icon">${icon('cart')}</div>
          <strong>Koszyk jest pusty</strong>
          <p class="small">Kliknij „Dodaj” przy produktach lub wygeneruj zamówienie sugerowane podczas <a href="#/audyt" class="text-accent strong">audytu POSM</a>.</p>
        </div>`}
    </div>`;
}

export function renderCatalog(root, params = {}) {
  const dom = getActiveDomain();
  if (params.clientId) setCartMeta({ clientId: params.clientId });
  const categories = [...new Set(getState().products.map((p) => p.category).filter(Boolean))];

  root.innerHTML = `
    <div class="view-enter view-stack">
      <div class="view-toolbar no-print">
        <div class="view-toolbar__group" style="flex:1;min-width:min(100%,300px)">
          <div class="search-input-wrap">
            ${icon('search')}
            <input type="search" class="input" id="cat-search" placeholder="Szukaj SKU, nazwy, promocji…" value="${escapeHtml(ui.q)}" aria-label="Szukaj w katalogu">
          </div>
          <select class="select" id="cat-category" aria-label="Filtruj kategorię" style="width:auto;min-height:38px">
            <option value="all">Wszystkie kategorie</option>
            ${categories.map((cat) => `<option value="${escapeHtml(cat)}" ${ui.category === cat ? 'selected' : ''}>${escapeHtml(cat)}</option>`).join('')}
          </select>
        </div>
        <div class="view-toolbar__group">
          <span class="small muted" id="catalog-count"></span>
          <a href="#catalog-cart" class="btn btn--soft btn--sm catalog-jump-cart">${icon('cart')} Koszyk (<span id="cart-badge-count">0</span>)</a>
          <button type="button" class="btn btn--primary" data-act="new-product">${icon('plus')} Nowy SKU</button>
        </div>
      </div>

      <div class="view-toolbar__group no-print" style="overflow-x:auto;flex-wrap:nowrap">
        ${[
          { id: 'all', label: 'Wszystkie' },
          { id: 'top', label: 'TOP SKU' },
          { id: 'promo', label: 'Aktywne promocje' },
          { id: 'posm', label: 'Materiały POSM (0 zł)' },
        ].map((t) => `<button type="button" class="chip" data-tag="${t.id}" aria-pressed="${ui.tag === t.id}">${t.label}</button>`).join('')}
      </div>

      <div class="catalog-layout">
        <div id="catalog-grid"></div>
        <aside class="card catalog-cart" id="catalog-cart" aria-label="Koszyk i kalkulator oferty ${escapeHtml(dom.shortName)}"></aside>
      </div>
    </div>`;

  renderProductGrid(root);
  renderCartPanel(root);

  const search = root.querySelector('#cat-search');
  search.addEventListener('input', debounce(() => {
    ui.q = search.value;
    renderProductGrid(root);
  }, 120));

  root.querySelector('#cat-category').addEventListener('change', (e) => {
    ui.category = e.target.value;
    renderProductGrid(root);
  });

  root.onclick = (e) => {
    const tagBtn = e.target.closest('[data-tag]');
    if (tagBtn) {
      ui.tag = tagBtn.dataset.tag;
      root.querySelectorAll('[data-tag]').forEach((b) => b.setAttribute('aria-pressed', String(b === tagBtn)));
      renderProductGrid(root);
      return;
    }
    const actBtn = e.target.closest('[data-act]');
    if (!actBtn) return;
    const { act, id } = actBtn.dataset;

    if (act === 'add') {
      addToCart(id);
      renderProductGrid(root);
      renderCartPanel(root);
    } else if (act === 'qty-inc') {
      const it = getCart().items.find((x) => x.productId === id);
      if (it) updateCartItem(id, { qty: Number(it.qty) + 1 });
      renderProductGrid(root);
      renderCartPanel(root);
    } else if (act === 'qty-dec') {
      const it = getCart().items.find((x) => x.productId === id);
      if (it) updateCartItem(id, { qty: Number(it.qty) - 1 });
      renderProductGrid(root);
      renderCartPanel(root);
    } else if (act === 'remove-line') {
      removeCartItem(id);
      renderProductGrid(root);
      renderCartPanel(root);
    } else if (act === 'clear-cart') {
      clearCart();
      renderProductGrid(root);
      renderCartPanel(root);
      showToast('Wyczyszczono koszyk.', 'info');
    } else if (act === 'new-product') {
      openProductForm();
    } else if (act === 'edit-product') {
      openProductForm(id);
    } else if (act === 'reset-filter') {
      ui.q = '';
      ui.category = 'all';
      ui.tag = 'all';
      renderCatalog(root);
    } else if (act === 'checkout-order') {
      const c = getCart();
      if (!c.clientId) {
        showToast(`Wybierz: ${dom.terminology.clientSingular} w koszyku.`, 'error');
        root.querySelector('#cart-client')?.focus();
        return;
      }
      const order = checkoutCartAsOrder();
      if (order) {
        showToast(`Zaksięgowano zamówienie ${order.number} (${formatPLN(order.valueNet)} netto)!`);
        renderProductGrid(root);
        renderCartPanel(root);
      }
    } else if (act === 'checkout-deal') {
      const c = getCart();
      if (!c.clientId) {
        showToast(`Wybierz: ${dom.terminology.clientSingular} w koszyku.`, 'error');
        root.querySelector('#cart-client')?.focus();
        return;
      }
      const deal = checkoutCartAsDeal();
      if (deal) {
        showToast(`Dodano ofertę do lejka (${formatPLN(deal.value)} netto).`);
        renderProductGrid(root);
        renderCartPanel(root);
      }
    } else if (act === 'preview-pdf') {
      const c = getCart();
      const totals = computeCartTotals();
      if (!totals.lines.length) return;
      openQuotePreviewModal({
        type: 'OFERTA HANDLOWA',
        number: `OFE/${todayISO().slice(0, 7).replace('-', '/')}/${String(Math.floor(100 + Math.random() * 899))}`,
        date: todayISO(),
        validUntil: addDays(todayISO(), Number(c.validDays) || 14),
        paymentDays: Number(c.paymentDays) || 14,
        client: getClient(c.clientId),
        note: c.note,
        discountPct: totals.globalDisc,
        lines: totals.lines,
        totalNet: totals.totalNet,
        totalVat: totals.totalVat,
        totalGross: totals.totalGross,
      });
    }
  };

  root.onchange = (e) => {
    const metaEl = e.target.closest('[data-cart-meta]');
    if (metaEl) {
      const key = metaEl.dataset.cartMeta;
      const val = ['discountPct', 'paymentDays', 'validDays'].includes(key) ? Number(metaEl.value) : metaEl.value;
      setCartMeta({ [key]: val });
      renderCartPanel(root);
      return;
    }
    const qtyEl = e.target.closest('[data-cart-qty]');
    if (qtyEl) {
      updateCartItem(qtyEl.dataset.cartQty, { qty: Math.max(1, Number(qtyEl.value) || 1) });
      renderProductGrid(root);
      renderCartPanel(root);
    }
  };
}

export function refreshCatalog(root) {
  if (!root?.querySelector('#catalog-grid')) return;
  renderProductGrid(root);
  renderCartPanel(root);
}
