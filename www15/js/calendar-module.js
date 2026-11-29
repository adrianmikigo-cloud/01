/**
 * OKAZJA LOKALNIE (www15) — Kalendarz Promocji (#kalendarz)
 * Widoki: Dzisiaj, Jutro, Weekend, Ten tydzień, Ten miesiąc.
 * Filtrowanie wg: Województwa, Miasta, Kategorii, Typu promocji.
 * Dedykowana obsługa ofert kończących się dzisiaj lub jutro („Ostatnia szansa”).
 */

import { formatIsoDateLocal, addDaysIso } from './demo-deals.js';
import { renderDealCard, escapeHtml } from './deal-card.js';

export const CALENDAR_RANGES = [
  { id: 'today', label: 'Dzisiaj' },
  { id: 'tomorrow', label: 'Jutro' },
  { id: 'weekend', label: 'Weekend' },
  { id: 'week', label: 'Ten tydzień' },
  { id: 'month', label: 'Ten miesiąc' }
];

export function getCalendarWindow(rangeId, now = new Date()) {
  const base = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const todayIso = formatIsoDateLocal(base);

  if (rangeId === 'today') {
    return { from: todayIso, to: todayIso, label: 'Aktywne dzisiaj' };
  }

  if (rangeId === 'tomorrow') {
    const tom = addDaysIso(1, base);
    return { from: tom, to: tom, label: 'Aktywne jutro' };
  }

  if (rangeId === 'weekend') {
    const dayOfWeek = base.getDay(); // 0 = Nd, 6 = Sob
    let satOffset = (6 - dayOfWeek + 7) % 7;
    if (dayOfWeek === 0) {
      // Niedziela — bieżący weekend to dzisiaj!
      return { from: todayIso, to: todayIso, label: 'Bieżący weekend' };
    }
    const satIso = addDaysIso(satOffset, base);
    const sunIso = addDaysIso(satOffset + 1, base);
    return { from: satIso, to: sunIso, label: 'Najbliższy weekend (Sob–Nd)' };
  }

  if (rangeId === 'week') {
    return { from: todayIso, to: addDaysIso(6, base), label: 'Najbliższe 7 dni' };
  }

  // 'month'
  return { from: todayIso, to: addDaysIso(30, base), label: 'Najbliższe 30 dni' };
}

export function dealOverlapsWindow(deal, fromIso, toIso) {
  return deal.startDate <= toIso && deal.endDate >= fromIso;
}

export function filterCalendarDeals(deals, calState) {
  const win = getCalendarWindow(calState.range || 'today');
  return deals
    .filter((deal) => {
      if (!dealOverlapsWindow(deal, win.from, win.to)) return false;
      if (calState.voivodeship && deal.voivodeship !== calState.voivodeship) return false;
      if (calState.city && deal.city !== calState.city) return false;
      if (calState.categoryId && deal.categoryId !== calState.categoryId) return false;
      if (calState.promoType && deal.promoType !== calState.promoType) return false;
      return true;
    })
    .sort((a, b) => {
      if (a.endDate !== b.endDate) return a.endDate.localeCompare(b.endDate);
      return b.discountPercent - a.discountPercent;
    });
}

export function renderCalendarResults(mountEl, countEl, deals, rangeId) {
  if (!mountEl) return;
  const win = getCalendarWindow(rangeId);
  if (countEl) {
    countEl.textContent = `${deals.length} ${deals.length === 1 ? 'promocja' : deals.length >= 2 && deals.length <= 4 ? 'promocje' : 'promocji'} (${win.label})`;
  }

  if (deals.length === 0) {
    mountEl.innerHTML = `
      <div class="empty-state">
        <h3>Brak promocji w wybranym terminie i filtrach</h3>
        <p>Zmień zakładkę daty (np. na „Ten tydzień” lub „Ten miesiąc”) albo rozszerz lokalizację.</p>
      </div>
    `;
    return;
  }

  mountEl.innerHTML = deals
    .slice(0, 9)
    .map((deal) => renderDealCard(deal))
    .join('');
}

export function renderLastChanceSection(mountEl, badgeEl, activeDeals) {
  if (!mountEl) return;
  const urgent = activeDeals
    .filter((d) => d.isEndingToday || d.isEndingTomorrow)
    .sort((a, b) => {
      if (a.endDate !== b.endDate) return a.endDate.localeCompare(b.endDate);
      return b.discountPercent - a.discountPercent;
    });

  if (badgeEl) {
    badgeEl.textContent = `${urgent.length} kończy się dziś lub jutro`;
  }

  if (urgent.length === 0) {
    mountEl.innerHTML = `<p class="muted-note">Wszystkie bieżące oferty mają dłuższy termin ważności.</p>`;
    return;
  }

  mountEl.innerHTML = urgent
    .slice(0, 6)
    .map((deal) => renderDealCard(deal))
    .join('');
}
