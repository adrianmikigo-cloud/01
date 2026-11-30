/**
 * KOCIEWIE ARENA & EVENTS MAGAZINE (www21) — Social Media Share Engine
 * Modern Social Share System:
 * FACEBOOK · WHATSAPP · MESSENGER · TELEGRAM · SKOPIUJ LINK · WEB SHARE API
 * Automatic Canonical Event URL generation + Quick Share Sheet Modal
 */

(function () {
  const ShareIcons = {
    facebook: '<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M13.5 21v-8.2h2.8l.4-3.2h-3.2V7.5c0-.9.3-1.6 1.6-1.6h1.7V3.1c-.3 0-1.3-.1-2.5-.1-2.5 0-4.2 1.5-4.2 4.3v2.3H7.3v3.2h2.8V21h3.4z"/></svg>',
    whatsapp: '<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm5.5 14.2c-.2.6-1.3 1.2-1.8 1.3-.5.1-1.1.1-1.8-.1a16.4 16.4 0 0 1-6.2-5.4c-.8-1.1-1.4-2.4-1.4-3.6 0-1.2.6-2 1-2.3.3-.3.6-.3.9-.3h.6c.2 0 .5 0 .7.5.3.6.9 2.2 1 2.4.1.2.1.4 0 .6l-.5.7c-.2.2-.3.4-.1.7.2.4 1 1.6 2.1 2.6 1.4 1.2 2.5 1.6 2.9 1.8.3.2.6.1.8-.1l.8-1c.2-.3.5-.2.8-.1l2.1 1c.3.2.5.3.6.4.1.2.1.8-.1 1.4z"/></svg>',
    messenger: '<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2C6.5 2 2 6.1 2 11.3c0 2.9 1.4 5.5 3.7 7.2V22l3.4-1.9c.9.3 1.9.4 2.9.4 5.5 0 10-4.1 10-9.2S17.5 2 12 2zm1 12.4l-2.6-2.8-5 2.8 5.5-5.8 2.6 2.8 4.9-2.8-5.4 5.8z"/></svg>',
    telegram: '<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M21.5 3.5L2.7 10.8c-1.3.5-1.3 1.2-.2 1.6l4.8 1.5 11.1-7c.5-.3 1-.1.6.2l-9 8.1-.3 4.9c.5 0 .7-.2 1-.5l2.3-2.2 4.8 3.5c.9.5 1.5.2 1.7-.8l3.1-14.8c.3-1.3-.5-1.9-1.1-1.8z"/></svg>',
    copy: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" aria-hidden="true"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>',
    native: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" aria-hidden="true"><path d="M4 12v7a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-7"/><polyline points="16 6 12 2 8 6"/><line x1="12" y1="2" x2="12" y2="15"/></svg>'
  };

  function getSharePayload(ev) {
    const U = window.PortalUtils;
    const gd = U.parseGraphicDate(ev.startDate);
    const url = U.getCanonicalEventUrl(ev.id);
    const title = `${ev.title.toUpperCase()} — ${gd.fullCaps}`;
    const text = `${ev.title.toUpperCase()} | ${gd.fullCaps} | ${ev.townName.toUpperCase()} (${ev.venue})`;
    return { url, title, text };
  }

  function renderShareSuiteMarkup(ev) {
    const U = window.PortalUtils;
    const { url, text } = getSharePayload(ev);
    const encUrl = encodeURIComponent(url);
    const encText = encodeURIComponent(`${text}\n${url}`);
    const encTgText = encodeURIComponent(text);

    const fbHref = `https://www.facebook.com/sharer/sharer.php?u=${encUrl}`;
    const waHref = `https://api.whatsapp.com/send?text=${encText}`;
    const tgHref = `https://t.me/share/url?url=${encUrl}&text=${encTgText}`;

    return `
      <div class="share-suite" data-share-suite="${U.escapeHtml(ev.id)}">
        <a
          class="share-btn share-btn--fb"
          href="${fbHref}"
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Udostępnij wydarzenie na Facebooku"
        >
          ${ShareIcons.facebook}
          <span>FACEBOOK</span>
        </a>

        <a
          class="share-btn share-btn--wa"
          href="${waHref}"
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Wyślij wydarzenie przez WhatsApp"
        >
          ${ShareIcons.whatsapp}
          <span>WHATSAPP</span>
        </a>

        <button
          type="button"
          class="share-btn share-btn--ms"
          data-share-messenger="${U.escapeHtml(ev.id)}"
          aria-label="Udostępnij przez Messenger"
        >
          ${ShareIcons.messenger}
          <span>MESSENGER</span>
        </button>

        <a
          class="share-btn share-btn--tg"
          href="${tgHref}"
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Udostępnij na Telegramie"
        >
          ${ShareIcons.telegram}
          <span>TELEGRAM</span>
        </a>

        <button
          type="button"
          class="share-btn share-btn--copy"
          data-share-copy="${U.escapeHtml(ev.id)}"
          aria-label="Skopiuj adres wydarzenia"
        >
          ${ShareIcons.copy}
          <span data-copy-label>SKOPIUJ LINK</span>
        </button>

        <button
          type="button"
          class="share-btn share-btn--native"
          data-share-native="${U.escapeHtml(ev.id)}"
          aria-label="Udostępnij systemowo w telefonie lub przeglądarce"
        >
          ${ShareIcons.native}
          <span>UDOSTĘPNIJ WYDARZENIE (TELEFON / SYSTEM)</span>
        </button>
      </div>
    `;
  }

  async function copyEventLink(ev, btnEl) {
    const U = window.PortalUtils;
    const { url } = getSharePayload(ev);
    let ok = false;
    try {
      await navigator.clipboard.writeText(url);
      ok = true;
    } catch (_) {
      const ta = document.createElement('textarea');
      ta.value = url;
      ta.className = 'sr-only';
      document.body.appendChild(ta);
      ta.select();
      try { ok = document.execCommand('copy'); } catch (_) {}
      ta.remove();
    }
    if (ok) {
      U.PortalToast.show('SKOPIOWANO LINK DO WYDARZENIA!');
      if (btnEl) {
        btnEl.classList.add('is-copied');
        const lbl = btnEl.querySelector('[data-copy-label]');
        if (lbl) lbl.textContent = 'SKOPIOWANO ✓';
        setTimeout(() => {
          btnEl.classList.remove('is-copied');
          if (lbl) lbl.textContent = 'SKOPIUJ LINK';
        }, 2400);
      }
    }
  }

  async function shareViaMessenger(ev) {
    const { url } = getSharePayload(ev);
    const isMobile = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent || '');
    if (isMobile) {
      window.location.href = `fb-messenger://share/?link=${encodeURIComponent(url)}`;
      return;
    }
    await copyEventLink(ev, null);
    window.open(`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`, '_blank', 'noopener,noreferrer');
  }

  async function shareViaNative(ev, fallbackCopyBtn) {
    const U = window.PortalUtils;
    const payload = getSharePayload(ev);
    if (navigator.share) {
      try {
        await navigator.share({
          title: payload.title,
          text: payload.text,
          url: payload.url
        });
        return;
      } catch (err) {
        if (err && err.name === 'AbortError') return;
      }
    }
    await copyEventLink(ev, fallbackCopyBtn);
    U.PortalToast.show('SKOPIOWANO LINK — WKLEJ W DOWOLNEJ APLIKACJI');
  }

  function bindShareEvents(containerEl) {
    if (!containerEl) return;
    const events = window.KOCIEWIE_EVENTS || [];

    containerEl.querySelectorAll('[data-share-copy]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const ev = events.find((x) => x.id === btn.dataset.shareCopy);
        if (ev) copyEventLink(ev, btn);
      });
    });

    containerEl.querySelectorAll('[data-share-messenger]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const ev = events.find((x) => x.id === btn.dataset.shareMessenger);
        if (ev) shareViaMessenger(ev);
      });
    });

    containerEl.querySelectorAll('[data-share-native]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const ev = events.find((x) => x.id === btn.dataset.shareNative);
        const copySibling = btn.closest('[data-share-suite]')?.querySelector('[data-share-copy]');
        if (ev) shareViaNative(ev, copySibling);
      });
    });
  }

  function openModal(eventId) {
    const backdrop = document.getElementById('shareModalBackdrop');
    const body = document.getElementById('shareModalBody');
    const events = window.KOCIEWIE_EVENTS || [];
    const ev = events.find((x) => x.id === eventId) || events[0];
    if (!backdrop || !body || !ev) return;

    const U = window.PortalUtils;
    const gd = U.parseGraphicDate(ev.startDate);
    const prefix = U.getRootPrefix();
    const clean = ev.localPoster.replace(/^\.\.\//, '');
    const base = clean.split('/').pop().replace(/\.(jpg|jpeg|png)$/i, '');

    body.innerHTML = `
      <div class="share-dialog__preview">
        <img src="${U.escapeHtml(prefix + 'assets/webp/' + base + '.webp')}" alt="" />
        <div>
          <div class="eyebrow-tag">${gd.fullCaps} · ${U.escapeHtml(ev.townName)}</div>
          <h4 class="share-dialog__title">${U.escapeHtml(ev.title)}</h4>
        </div>
      </div>
      ${renderShareSuiteMarkup(ev)}
    `;

    bindShareEvents(body);
    backdrop.classList.add('is-open');
    backdrop.setAttribute('aria-hidden', 'false');
  }

  function closeModal() {
    const backdrop = document.getElementById('shareModalBackdrop');
    if (!backdrop) return;
    backdrop.classList.remove('is-open');
    backdrop.setAttribute('aria-hidden', 'true');
  }

  document.addEventListener('DOMContentLoaded', () => {
    const backdrop = document.getElementById('shareModalBackdrop');
    backdrop?.addEventListener('click', (e) => {
      if (e.target === backdrop || e.target.closest('[data-close-share-modal]')) {
        closeModal();
      }
    });
  });

  window.PortalShare = {
    renderShareSuiteMarkup,
    bindShareEvents,
    openModal,
    closeModal,
    copyEventLink
  };
})();
