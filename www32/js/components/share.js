/** KOCIEWIE LIVE — udostępnianie wydarzeń i pliki kalendarza (.ics). */

import { icon } from '../core/icons.js';
import { buildICS, downloadFile } from '../core/format.js';
import { eventBySlug, getConfig } from '../core/data.js';
import { toast } from './toast.js';

function eventUrl(event) {
  const { origin, pathname } = window.location;
  const index = pathname.replace(/wydarzenia\/[^/]+\.html$/, 'index.html');
  return `${origin}${index}#/wydarzenie/${event.slug}`;
}

export function shareButtons(event) {
  return `<div class="share" aria-label="Udostępnij wydarzenie">
    <button type="button" class="share__btn" data-share="native" title="Udostępnij">${icon('share')}<span>Udostępnij</span></button>
    <a class="share__btn" data-share="facebook" href="#" target="_blank" rel="noopener noreferrer" aria-label="Udostępnij na Facebooku">${icon('facebook')}</a>
    <a class="share__btn" data-share="whatsapp" href="#" target="_blank" rel="noopener noreferrer" aria-label="Udostępnij w WhatsApp">${icon('whatsapp')}</a>
    <a class="share__btn" data-share="telegram" href="#" target="_blank" rel="noopener noreferrer" aria-label="Udostępnij w Telegramie">${icon('telegram')}</a>
    <button type="button" class="share__btn" data-share="copy" title="Skopiuj link">${icon('link')}<span>Kopiuj link</span></button>
    <button type="button" class="share__btn" data-share="ics" title="Dodaj do kalendarza">${icon('calendar-plus')}<span>Dodaj do kalendarza</span></button>
    <span class="sr-only" aria-live="polite" data-share-status></span>
  </div>`;
}

export function initShare(root) {
  const handler = async (clickEvent) => {
    const target = clickEvent.target.closest('[data-share]');
    if (!target || !root.contains(target)) return;

    const slug = target.closest('[data-share-slug]')?.dataset.shareSlug || target.dataset.shareSlug;
    const event = slug ? eventBySlug(slug) : null;
    if (!event) return;

    const kind = target.dataset.share;
    const url = eventUrl(event);
    const text = `${event.title} — ${event.city}${event.startTime ? `, ${event.startTime}` : ''}`;

    if (kind === 'ics') {
      clickEvent.preventDefault();
      downloadFile(`${event.slug}.ics`, buildICS(event, getConfig().name), 'text/calendar;charset=utf-8');
      toast('Pobrano plik .ics — otwórz go w kalendarzu (Google, Apple, Outlook).');
      return;
    }

    if (kind === 'copy') {
      clickEvent.preventDefault();
      try {
        await navigator.clipboard.writeText(url);
        toast('Link skopiowany do schowka.');
      } catch {
        toast('Nie udało się skopiować automatycznie. Skopiuj adres z paska przeglądarki.', { type: 'error' });
      }
      return;
    }

    if (kind === 'native') {
      clickEvent.preventDefault();
      if (navigator.share) {
        try {
          await navigator.share({ title: event.title, text, url });
        } catch {
          /* użytkownik anulował — bez komunikatu */
        }
      } else {
        await navigator.clipboard.writeText(url).then(
          () => toast('Link skopiowany do schowka.'),
          () => toast('Ta przeglądarka nie wspiera natywnego udostępniania.', { type: 'error' }),
        );
      }
      return;
    }

    const shareTargets = {
      facebook: `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`,
      whatsapp: `https://wa.me/?text=${encodeURIComponent(`${text} ${url}`)}`,
      telegram: `https://t.me/share/url?url=${encodeURIComponent(url)}&text=${encodeURIComponent(text)}`,
    };
    if (shareTargets[kind]) {
      clickEvent.preventDefault();
      window.open(shareTargets[kind], '_blank', 'noopener,noreferrer,width=640,height=560');
    }
  };

  root.addEventListener('click', handler);
  return () => root.removeEventListener('click', handler);
}
