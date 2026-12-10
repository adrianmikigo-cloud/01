/** Lokalny panel przypomnień dla wydarzeń zapisanych w ulubionych. */

import { icon } from '../core/icons.js';
import { esc } from '../core/dom.js';
import { link, setDocumentMeta } from '../core/router.js';
import { allEvents, getSiteUrl } from '../core/data.js';
import { eventPhase } from '../core/format.js';
import { getFavorites, getReminders, removeReminder } from '../core/store.js';
import { scheduleReminder } from '../core/notifications.js';
import { eventCard } from '../components/cards.js';
import { pageHead } from '../components/pagehead.js';
import { toast } from '../components/toast.js';
import { refreshReveals } from '../core/motion.js';

const LEADS = [
  { minutes: 1440, label: '1 dzień przed' },
  { minutes: 180, label: '3 godziny przed' },
  { minutes: 60, label: '1 godzinę przed' },
];

export function render(root) {
  const page = document.createElement('div');
  page.className = 'view view--notifications';
  root.replaceChildren(page);

  const paint = () => {
    const favorites = new Set(getFavorites());
    const reminders = getReminders();
    const events = allEvents()
      .filter((event) => favorites.has(event.slug) && eventPhase(event) !== 'past' && event.status !== 'cancelled')
      .sort((a, b) => `${a.startDate}T${a.startTime || '23:59'}`.localeCompare(`${b.startDate}T${b.startTime || '23:59'}`));
    page.innerHTML = `
      ${pageHead({
        eyebrow: 'Twoje ulubione',
        title: 'Przypomnienia o wydarzeniach',
        lead: 'Wybierz ulubione wydarzenia i ustaw lokalne powiadomienie przed rozpoczęciem.',
        breadcrumbs: [{ label: 'Start', route: '/' }, { label: 'Przypomnienia', route: '/powiadomienia' }],
      })}
      <div class="container feature-page">
        <div class="notification-notice detail-card">
          ${icon('info')}<p><strong>Uczciwie o ograniczeniach:</strong> GitHub Pages nie ma serwera powiadomień. Przypomnienia są przechowywane na tym urządzeniu; zadziałają, gdy strona jest otwarta, a po przerwie zostaną pokazane przy kolejnym wejściu. Przeglądarka musi zezwalać na powiadomienia.</p>
        </div>
        ${events.length
          ? `<div class="notification-list">${events.map((event) => {
              const reminder = reminders[event.slug];
              const due = reminder && !reminder.sent;
              return `<article class="notification-row detail-card" data-reminder-row="${esc(event.slug)}">
                <div class="notification-row__event">${eventCard(event, { showExcerpt: false })}</div>
                <div class="notification-row__controls">
                  <label class="field"><span class="field__label">Przypomnienie</span><select class="select" data-reminder-lead="${esc(event.slug)}">${LEADS.map((lead) => `<option value="${lead.minutes}" ${Number(reminder?.leadMinutes || 1440) === lead.minutes ? 'selected' : ''}>${lead.label}</option>`).join('')}</select></label>
                  ${due
                    ? `<p class="notification-status">${icon('check')} Ustawione na ${new Intl.DateTimeFormat('pl-PL', { dateStyle: 'short', timeStyle: 'short' }).format(new Date(reminder.triggerAt))}</p>`
                    : reminder?.sent
                      ? `<p class="notification-status">${icon('check')} Przypomnienie już wyświetlono.</p>`
                      : ''}
                  <button class="btn btn--primary btn--sm" type="button" data-reminder-save="${esc(event.slug)}">${icon('bell')} ${reminder ? 'Zmień przypomnienie' : 'Włącz przypomnienie'}</button>
                  ${reminder ? `<button class="btn btn--ghost btn--sm" type="button" data-reminder-remove="${esc(event.slug)}">Usuń przypomnienie</button>` : ''}
                </div>
              </article>`;
            }).join('')}</div>`
          : `<div class="empty-state"><span class="empty-state__icon">${icon('heart')}</span><h2>Nie masz jeszcze ulubionych nadchodzących wydarzeń</h2><p>Oznacz wydarzenie serduszkiem, a potem wróć tu, by włączyć przypomnienie.</p><a class="btn btn--primary" href="${link('/wydarzenia')}">${icon('search')} Przeglądaj wydarzenia</a></div>`}
      </div>`;

    page.querySelectorAll('[data-reminder-save]').forEach((button) => button.addEventListener('click', async () => {
      const event = events.find((item) => item.slug === button.dataset.reminderSave);
      const lead = button.closest('[data-reminder-row]')?.querySelector('[data-reminder-lead]');
      const result = await scheduleReminder(event, lead?.value || 1440);
      if (result.ok) toast('Przypomnienie zapisane w tej przeglądarce.');
      else if (result.reason === 'denied') toast('Zmień uprawnienie do powiadomień w ustawieniach przeglądarki.', { type: 'error' });
      else if (result.reason === 'unsupported') toast('Ta przeglądarka nie obsługuje powiadomień.', { type: 'error' });
      else if (result.reason === 'past') toast('Wybrany termin przypomnienia już minął. Wybierz krótsze wyprzedzenie.', { type: 'error' });
      else if (result.reason === 'storage') toast('Przeglądarka zablokowała zapis lokalny. Sprawdź ustawienia pamięci.', { type: 'error' });
      else toast('Nie udało się zapisać przypomnienia.', { type: 'error' });
      paint();
    }));
    page.querySelectorAll('[data-reminder-remove]').forEach((button) => button.addEventListener('click', () => {
      removeReminder(button.dataset.reminderRemove);
      toast('Usunięto przypomnienie.');
      paint();
    }));
  };

  paint();
  window.addEventListener('kl:favorites', paint);
  window.addEventListener('kl:reminders', paint);
  setDocumentMeta({ title: 'Przypomnienia | KOCIEWIE LIVE', description: 'Ustaw lokalne przypomnienia o ulubionych wydarzeniach.', canonical: `${getSiteUrl()}index.html#/powiadomienia` });
  refreshReveals(page);
  return () => {
    window.removeEventListener('kl:favorites', paint);
    window.removeEventListener('kl:reminders', paint);
  };
}
