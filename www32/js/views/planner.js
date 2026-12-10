/** Weekendowy plan zapisany lokalnie i eksportowalny jako kalendarz ICS. */

import { icon } from '../core/icons.js';
import { esc } from '../core/dom.js';
import { link, setDocumentMeta } from '../core/router.js';
import { allEvents, getSiteUrl } from '../core/data.js';
import { addDays, formatDate, parseISO, todayISO } from '../core/format.js';
import { clearWeekendPlan, getWeekendPlan } from '../core/store.js';
import { eventCard } from '../components/cards.js';
import { pageHead } from '../components/pagehead.js';
import { downloadEventsICS } from '../core/calendar-export.js';
import { refreshReveals } from '../core/motion.js';

function nextFriday(from = todayISO()) {
  const date = parseISO(from);
  const shift = (5 - date.getUTCDay() + 7) % 7;
  return addDays(from, shift);
}

function fridayFor(date) {
  const parsed = parseISO(date);
  if (!parsed) return nextFriday();
  return addDays(date, -((parsed.getUTCDay() - 5 + 7) % 7));
}

export function render(root, ctx) {
  const requestedStart = ctx.params instanceof URLSearchParams ? ctx.params.get('od') : ctx.params?.od;
  let start = fridayFor(requestedStart || nextFriday());
  const page = document.createElement('div');
  page.className = 'view view--planner';
  root.replaceChildren(page);

  const paint = () => {
    const end = addDays(start, 2);
    const all = allEvents()
      .filter((event) => event.status !== 'cancelled' && event.startDate <= end && (event.endDate || event.startDate) >= start)
      .sort((a, b) => `${a.startDate}T${a.startTime || '23:59'}`.localeCompare(`${b.startDate}T${b.startTime || '23:59'}`));
    const selectedIds = new Set(getWeekendPlan());
    const selected = all.filter((event) => selectedIds.has(event.slug));
    page.innerHTML = `
      ${pageHead({
        eyebrow: 'Twój plan · piątek–niedziela',
        title: 'Ułóż weekend na Kociewiu',
        lead: 'Zapisz ciekawe wydarzenia na tym urządzeniu, porównaj godziny i pobierz cały plan do kalendarza. Możesz zmienić weekend bez utraty zapisanych pozycji.',
        breadcrumbs: [{ label: 'Start', route: '/' }, { label: 'Planer weekendowy', route: '/planer' }],
        actions: `<a class="btn btn--outline btn--sm" href="${link('/kalendarz')}">${icon('calendar')} Kalendarz</a>`,
      })}
      <div class="container feature-page">
        <section class="feature-toolbar detail-card" aria-label="Wybór weekendu">
          <label class="field feature-toolbar__date"><span class="field__label">Piątek — początek weekendu</span><input class="input" type="date" value="${esc(start)}" data-weekend-date></label>
          <button class="btn btn--outline" type="button" data-weekend-shift="-7">${icon('arrow-left')} Poprzedni</button>
          <button class="btn btn--outline" type="button" data-weekend-shift="7">Następny ${icon('arrow-right')}</button>
          <span class="feature-toolbar__range">${formatDate(start, 'short')} – ${formatDate(end, 'short')}</span>
        </section>
        <section class="feature-panel" aria-labelledby="planTitle">
          <div class="section-head section-head--compact">
            <div class="section-head__text"><span class="eyebrow">${selected.length} zapisanych</span><h2 id="planTitle">Mój plan</h2><p>Wydarzenia zapisują się wyłącznie lokalnie w tej przeglądarce.</p></div>
            <div class="section-head__actions">
              <button class="btn btn--primary btn--sm" type="button" data-export-plan ${selected.length ? '' : 'disabled'}>${icon('download')} Pobierz .ics</button>
              <button class="btn btn--ghost btn--sm" type="button" data-clear-plan ${selected.length ? '' : 'disabled'}>${icon('trash')} Wyczyść</button>
            </div>
          </div>
          ${selected.length
            ? `<div class="planner-schedule">${selected.map((event) => `<div class="planner-schedule__item"><span>${esc(event.startDate === start ? 'Pt' : event.startDate === addDays(start, 1) ? 'Sob' : 'Niedz')} · ${esc(event.startTime || 'godz. niepodana')}</span><strong>${esc(event.title)}</strong><span>${esc(event.city)} · ${esc(event.venue || '')}</span></div>`).join('')}</div>`
            : `<div class="empty-state"><span class="empty-state__icon">${icon('calendar-plus')}</span><h3>Plan jest pusty</h3><p>Dodaj wydarzenia przyciskiem „Do planu” na kartach poniżej.</p></div>`}
        </section>
        <section class="feature-panel" aria-labelledby="availableTitle">
          <div class="section-head section-head--compact"><div class="section-head__text"><span class="eyebrow">${all.length} wydarzeń</span><h2 id="availableTitle">Co dzieje się w ten weekend?</h2><p>Dodaj lub usuń wydarzenie przyciskiem na karcie.</p></div></div>
          ${all.length ? `<div class="card-grid card-grid--3">${all.map((event) => eventCard(event)).join('')}</div>` : `<div class="empty-state"><h3>Brak potwierdzonych wydarzeń w tym terminie</h3><p>Wybierz inny weekend albo sprawdź ponownie później.</p><a class="btn btn--outline" href="${link('/wydarzenia')}">Zobacz wszystkie wydarzenia</a></div>`}
        </section>
        <p class="feature-disclaimer">Plan nie rezerwuje biletów ani dojazdu. Przed wyjściem sprawdź aktualny termin i szczegóły u organizatora.</p>
      </div>`;

    page.querySelector('[data-export-plan]')?.addEventListener('click', () => {
      if (!downloadEventsICS(selected, `kociewie-weekend-${start}.ics`)) return;
    });
    page.querySelector('[data-clear-plan]')?.addEventListener('click', () => clearWeekendPlan());
    page.querySelector('[data-weekend-date]')?.addEventListener('change', (event) => {
      start = fridayFor(event.target.value);
      window.location.hash = `#/planer?od=${start}`;
    });
    page.querySelectorAll('[data-weekend-shift]').forEach((button) => button.addEventListener('click', () => {
      start = addDays(start, Number(button.dataset.weekendShift));
      window.location.hash = `#/planer?od=${start}`;
    }));
    setDocumentMeta({
      title: `Planer weekendowy ${formatDate(start, 'short')} | KOCIEWIE LIVE`,
      description: 'Wybierz wydarzenia na weekend na Kociewiu i pobierz plan jako plik ICS.',
      canonical: `${getSiteUrl()}index.html#/planer`,
    });
    refreshReveals(page);
  };

  const onPlanChange = () => paint();
  window.addEventListener('kl:weekend-plan', onPlanChange);
  paint();
  return () => window.removeEventListener('kl:weekend-plan', onPlanChange);
}
