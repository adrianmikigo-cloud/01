/**
 * EVENTO — Kontroler dedykowanej podstrony szczegółów wydarzenia (event.html?id=...)
 */

import { EVENTS_DATA, getEventById, getSimilarEvents } from './events-data.js';
import { favoritesStore } from './favorites.js';
import {
  initThemeSystem,
  initStickyHeaderAndMobileMenu,
  initLocationSelectorModal
} from './navigation.js';
import {
  renderEventDetailMarkup,
  formatPolishDateLong,
  escapeHtml,
  icon,
  showToast
} from './ui-components.js';

function initEventDetailPage() {
  initThemeSystem();
  initStickyHeaderAndMobileMenu();
  initLocationSelectorModal();

  const params = new URLSearchParams(window.location.search);
  const requestedId = params.get('id') || 'ev-01';
  const ev = getEventById(requestedId) || EVENTS_DATA[0];

  document.title = `${ev.title} — ${ev.city} | EVENTO`;

  const mountEl = document.getElementById('standalone-event-mount');
  const renderPage = () => {
    if (!mountEl) return;
    const similar = getSimilarEvents(ev, 3);
    mountEl.innerHTML = renderEventDetailMarkup(ev, similar, favoritesStore.has(ev.id), {
      standalone: true
    });

    // Zsynchronizuj serduszka w podobnych wydarzeniach
    mountEl.querySelectorAll('[data-similar-grid] [data-fav-toggle]').forEach((btn) => {
      const simId = btn.getAttribute('data-fav-toggle');
      if (favoritesStore.has(simId)) {
        btn.classList.add('is-fav');
        btn.setAttribute('aria-pressed', 'true');
        btn.innerHTML = icon('heartSolid');
      }
    });
  };

  renderPage();

  const syncHeaderFavCount = () => {
    const count = favoritesStore.count();
    document.querySelectorAll('[data-fav-count]').forEach((el) => {
      el.textContent = String(count);
      el.classList.toggle('has-items', count > 0);
    });
  };
  syncHeaderFavCount();

  favoritesStore.subscribe(() => {
    syncHeaderFavCount();
    renderPage();
  });

  document.addEventListener('click', (e) => {
    const favBtn = e.target.closest('[data-fav-toggle]');
    if (favBtn) {
      e.preventDefault();
      const targetId = favBtn.getAttribute('data-fav-toggle');
      const added = favoritesStore.toggle(targetId);
      showToast(added ? 'Dodano wydarzenie do ulubionych' : 'Usunięto wydarzenie z ulubionych');
      return;
    }

    const ticketBtn = e.target.closest('[data-demo-ticket]');
    if (ticketBtn) {
      openTicketModal(ev);
      return;
    }

    if (
      e.target.closest('[data-close-ticket-modal]') ||
      e.target.id === 'ticket-demo-modal'
    ) {
      closeTicketModal();
    }
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeTicketModal();
  });

  const yearEl = document.querySelector('[data-current-year]');
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());
}

function openTicketModal(ev) {
  const modal = document.getElementById('ticket-demo-modal');
  const content = document.getElementById('ticket-demo-body');
  if (!modal || !content) return;

  const basePrice = ev.price || 0;
  const premiumPrice = ev.priceMax && ev.priceMax > ev.price ? ev.priceMax : basePrice + 40;

  content.innerHTML = `
    <div class="ticket-sim">
      <span class="ev-badge ev-badge--demo">Tryb demonstracyjny (DEMO)</span>
      <h3 class="ticket-sim__title">${escapeHtml(ev.title)}</h3>
      <p class="ticket-sim__meta">${escapeHtml(formatPolishDateLong(ev.date, ev.endDate))} · ${escapeHtml(ev.time)} · ${escapeHtml(ev.city)}</p>

      <form id="ticket-sim-form" class="ticket-sim__form">
        <div class="form-field">
          <label for="sim-tier">Rodzaj wejściówki</label>
          <select id="sim-tier" class="ev-input">
            ${
              ev.isFree && (!ev.priceMax || ev.priceMax === 0)
                ? `<option value="0">Bezpłatna wejściówka (0 zł)</option>`
                : `<option value="${basePrice}">Bilet standardowy — ${basePrice} zł</option>
                   <option value="${premiumPrice}">Strefa Komfort / Golden Circle — ${premiumPrice} zł</option>`
            }
          </select>
        </div>

        <div class="form-field">
          <label for="sim-qty">Liczba biletów</label>
          <select id="sim-qty" class="ev-input">
            <option value="1">1 bilet</option>
            <option value="2" selected>2 bilety</option>
            <option value="3">3 bilety</option>
            <option value="4">4 bilety</option>
          </select>
        </div>

        <div class="ticket-sim__summary">
          <span>Podsumowanie symulacji:</span>
          <strong id="sim-total">${basePrice * 2} zł</strong>
        </div>

        <p class="ticket-sim__disclaimer">
          To interaktywna makieta procesu biletowego portalu EVENTO — nie pobiera płatności i nie generuje rzeczywistych biletów wstępu.
        </p>

        <button type="submit" class="btn btn--primary btn--block">
          ${icon('check')}
          <span>Potwierdź symulację rezerwacji</span>
        </button>
      </form>
    </div>
  `;

  const tierEl = content.querySelector('#sim-tier');
  const qtyEl = content.querySelector('#sim-qty');
  const totalEl = content.querySelector('#sim-total');
  const updateSum = () => {
    const sum = Number(tierEl.value) * Number(qtyEl.value);
    totalEl.textContent = sum === 0 ? '0 zł (bezpłatnie)' : `${sum} zł`;
  };
  tierEl?.addEventListener('change', updateSum);
  qtyEl?.addEventListener('change', updateSum);
  updateSum();

  content.querySelector('#ticket-sim-form')?.addEventListener('submit', (evSubmit) => {
    evSubmit.preventDefault();
    closeTicketModal();
    showToast('Symulacja rezerwacji DEMO zakończona pomyślnie!');
  });

  modal.classList.add('is-open');
  modal.setAttribute('aria-hidden', 'false');
}

function closeTicketModal() {
  const modal = document.getElementById('ticket-demo-modal');
  if (!modal) return;
  modal.classList.remove('is-open');
  modal.setAttribute('aria-hidden', 'true');
}

document.addEventListener('DOMContentLoaded', initEventDetailPage);
