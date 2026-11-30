/* ==========================================================================
   WYDARZENIA KOCIEWIE – Integracja Social Media, Web Share API, Schowek i iCal
   Facebook | WhatsApp | Messenger | Telegram | Kopiuj link | Web Share API
   ========================================================================== */
(function () {
  'use strict';

  function showToast(message) {
    let stack = document.getElementById('wk-toast-stack');
    if (!stack) {
      stack = document.createElement('div');
      stack.id = 'wk-toast-stack';
      stack.className = 'toast-stack';
      stack.setAttribute('aria-live', 'polite');
      document.body.appendChild(stack);
    }

    const item = document.createElement('div');
    item.className = 'toast';
    item.innerHTML = `${window.WKIcons.svg('check', 16)} <span>${window.WKUtils.esc(message)}</span>`;
    stack.appendChild(item);

    requestAnimationFrame(() => item.classList.add('is-visible'));
    setTimeout(() => {
      item.classList.remove('is-visible');
      setTimeout(() => item.remove(), 260);
    }, 2800);
  }

  async function copyToClipboard(text, successMsg = 'Skopiowano link do schowka!') {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(text);
        showToast(successMsg);
        return true;
      }
    } catch {
      // fallback poniżej
    }
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    try {
      document.execCommand('copy');
      showToast(successMsg);
    } catch {
      showToast('Link gotowy w pasku adresu przeglądarki');
    }
    ta.remove();
    return true;
  }

  function getCanonicalShareUrl(ev) {
    // Na hostingu produkcyjnym (np. GitHub Pages) wskazuje statyczną stronę z pełnymi tagami Open Graph dla danego wydarzenia
    try {
      const prefix = window.WKEvents.getRootPrefix();
      const staticRel = `${prefix}wydarzenia/${encodeURIComponent(ev.id)}.html`;
      return new URL(staticRel, window.location.href).toString();
    } catch {
      return window.location.href;
    }
  }

  function renderShareButtonsHtml(ev) {
    const shareUrl = getCanonicalShareUrl(ev);
    const shareText = `${ev.title.toUpperCase()} – ${ev.city} (${window.WKEvents.formatDateHuman(ev.startDate, ev.endDate)})`;
    const encUrl = encodeURIComponent(shareUrl);
    const encText = encodeURIComponent(`${shareText} | WYDARZENIA KOCIEWIE`);

    const fbHref = `https://www.facebook.com/sharer/sharer.php?u=${encUrl}`;
    const waHref = `https://api.whatsapp.com/send?text=${encText}%20${encUrl}`;
    const tgHref = `https://t.me/share/url?url=${encUrl}&text=${encText}`;
    const messengerMobileHref = `fb-messenger://share/?link=${encUrl}`;

    return `
      <div class="share-bar">
        <div class="share-bar__title">UDOSTĘPNIJ WYDARZENIE ZNAJOMYM</div>
        <div class="share-bar__buttons">
          <a class="share-btn" href="${fbHref}" target="_blank" rel="noopener noreferrer" aria-label="Udostępnij na Facebooku">
            ${window.WKIcons.svg('share-2', 15)} Facebook
          </a>
          <a class="share-btn" href="${waHref}" target="_blank" rel="noopener noreferrer" aria-label="Wyślij przez WhatsApp">
            ${window.WKIcons.svg('share-2', 15)} WhatsApp
          </a>
          <button type="button" class="share-btn" data-share-messenger="${ window.WKUtils.esc(shareUrl) }" data-messenger-deep="${ window.WKUtils.esc(messengerMobileHref) }">
            ${window.WKIcons.svg('share-2', 15)} Messenger
          </button>
          <a class="share-btn" href="${tgHref}" target="_blank" rel="noopener noreferrer" aria-label="Udostępnij na Telegramie">
            ${window.WKIcons.svg('share-2', 15)} Telegram
          </a>
          <button type="button" class="share-btn" data-share-copy="${window.WKUtils.esc(shareUrl)}">
            ${window.WKIcons.svg('copy', 15)} Kopiuj link
          </button>
          <button type="button" class="share-btn" data-share-native="${window.WKUtils.esc(shareUrl)}" data-share-title="${window.WKUtils.esc(ev.title.toUpperCase())}" data-share-text="${window.WKUtils.esc(shareText)}">
            ${window.WKIcons.svg('external-link', 15)} Udostępnij…
          </button>
          <button type="button" class="share-btn" data-download-ics="${window.WKUtils.esc(ev.id)}">
            ${window.WKIcons.svg('calendar', 15)} Dodaj do kalendarza (.ics)
          </button>
        </div>
      </div>
    `;
  }

  function downloadEventIcs(ev) {
    const dtStamp = '20261129T120000Z';
    const dStartClean = ev.startDate.replace(/-/g, '');
    const dEndClean = (ev.endDate || ev.startDate).replace(/-/g, '');
    const dtStart = ev.startTime
      ? `DTSTART:${dStartClean}T${ev.startTime.replace(':', '')}00`
      : `DTSTART;VALUE=DATE:${dStartClean}`;
    const dtEnd = ev.endTime
      ? `DTEND:${dEndClean}T${ev.endTime.replace(':', '')}00`
      : `DTEND;VALUE=DATE:${dEndClean}`;

    const ics = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//Wydarzenia Kociewie//www23//PL',
      'BEGIN:VEVENT',
      `UID:${ev.id}@wydarzenia-kociewie.pl`,
      `DTSTAMP:${dtStamp}`,
      dtStart,
      dtEnd,
      `SUMMARY:${(ev.title || '').replace(/[,;]/g, ' ')}`,
      `LOCATION:${[ev.venue, ev.address, ev.city].filter(Boolean).join(' - ').replace(/[,;]/g, ' ')}`,
      `DESCRIPTION:${(ev.shortDescription || '').replace(/\r?\n/g, ' ')} Źródło: ${ev.sourceUrl || ''}`,
      'END:VEVENT',
      'END:VCALENDAR'
    ].join('\r\n');

    const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${ev.id}.ics`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1500);
    showToast('Pobrano plik kalendarza (.ics)');
  }

  document.addEventListener('click', async (e) => {
    const copyBtn = e.target.closest('[data-share-copy]');
    if (copyBtn) {
      await copyToClipboard(copyBtn.dataset.shareCopy, 'Skopiowano link do wydarzenia!');
      return;
    }

    const msgBtn = e.target.closest('[data-share-messenger]');
    if (msgBtn) {
      const shareUrl = msgBtn.dataset.shareMessenger;
      if (window.WKDevice.getState().isMobile) {
        window.location.href = msgBtn.dataset.messengerDeep;
      } else {
        await copyToClipboard(shareUrl, 'Skopiowano link do wklejenia w Messengerze!');
        window.open(`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shareUrl)}`, '_blank', 'noopener,noreferrer');
      }
      return;
    }

    const nativeBtn = e.target.closest('[data-share-native]');
    if (nativeBtn) {
      const shareData = {
        title: nativeBtn.dataset.shareTitle,
        text: nativeBtn.dataset.shareText,
        url: nativeBtn.dataset.shareNative
      };
      if (navigator.share) {
        try {
          await navigator.share(shareData);
          return;
        } catch {
          // anulowano okno systemowe
          return;
        }
      }
      await copyToClipboard(shareData.url, 'Skopiowano link do udostępnienia!');
      return;
    }

    const icsBtn = e.target.closest('[data-download-ics]');
    if (icsBtn) {
      const store = window.WKEvents.getStore();
      const ev = store && store.events.find((item) => item.id === icsBtn.dataset.downloadIcs);
      if (ev) downloadEventIcs(ev);
    }
  });

  window.WKSocial = {
    showToast,
    copyToClipboard,
    renderShareButtonsHtml,
    downloadEventIcs
  };
})();
