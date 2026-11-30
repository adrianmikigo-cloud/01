/* ==========================================================================
   KOCIEWIE PULSE · SPORT & EVENT MAGAZINE (www22) — Social Share Suite
   6 Channels: FACEBOOK · WHATSAPP · MESSENGER · TELEGRAM · SKOPIUJ LINK · WEB SHARE API
   Calendar file export completely removed per user specification.
   ========================================================================== */
(function (window) {
  'use strict';

  var U = window.KociewieUtils;
  var activeTriggerEl = null;

  function buildShareLinks(event) {
    var url = U.getEventCanonicalUrl(event.id);
    var gDate = U.formatGraphicDate(event);
    var shareTitle = String(event.title || '').toUpperCase();
    var shareText =
      shareTitle + ' — ' + gDate.fullBanner + ' · ' +
      String(event.city || 'KOCIEWIE').toUpperCase() + ' (' + (event.venue || '') + ')';

    var encUrl = encodeURIComponent(url);
    var encText = encodeURIComponent(shareText);
    var encCombo = encodeURIComponent(shareText + ' ' + url);

    return {
      url: url,
      title: shareTitle,
      text: shareText,
      facebook: 'https://www.facebook.com/sharer/sharer.php?u=' + encUrl,
      whatsapp: 'https://api.whatsapp.com/send?text=' + encCombo,
      messenger: 'https://www.facebook.com/dialog/send?link=' + encUrl + '&app_id=291494419107518&redirect_uri=' + encUrl,
      telegram: 'https://t.me/share/url?url=' + encUrl + '&text=' + encText
    };
  }

  function renderShareButtonsMarkup(event) {
    var links = buildShareLinks(event);
    return (
      '<div class="share-suite" data-share-event-id="' + U.escapeHtml(event.id) + '">' +
        '<a class="share-btn share-btn--fb" href="' + U.escapeHtml(links.facebook) + '" target="_blank" rel="noopener noreferrer" aria-label="Udostępnij na Facebooku">' +
          '<svg width="17" height="17" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"/></svg>' +
          '<span>FACEBOOK</span>' +
        '</a>' +
        '<a class="share-btn share-btn--wa" href="' + U.escapeHtml(links.whatsapp) + '" target="_blank" rel="noopener noreferrer" aria-label="Wyślij przez WhatsApp">' +
          '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"/></svg>' +
          '<span>WHATSAPP</span>' +
        '</a>' +
        '<button type="button" class="share-btn share-btn--ms js-messenger-share" data-event-id="' + U.escapeHtml(event.id) + '" aria-label="Wyślij przez Messenger">' +
          '<svg width="17" height="17" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2C6.48 2 2 6.15 2 11.26c0 2.91 1.45 5.51 3.72 7.21V22l3.4-1.87c.91.25 1.88.39 2.88.39 5.52 0 10-4.15 10-9.26S17.52 2 12 2zm1.07 12.46-2.55-2.72-4.97 2.72 5.47-5.8 2.61 2.72 4.91-2.72-5.47 5.8z"/></svg>' +
          '<span>MESSENGER</span>' +
        '</button>' +
        '<a class="share-btn share-btn--tg" href="' + U.escapeHtml(links.telegram) + '" target="_blank" rel="noopener noreferrer" aria-label="Wyślij na Telegram">' +
          '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/></svg>' +
          '<span>TELEGRAM</span>' +
        '</a>' +
        '<button type="button" class="share-btn share-btn--copy js-copy-event-link" data-share-url="' + U.escapeHtml(links.url) + '" aria-label="Skopiuj link do wydarzenia">' +
          '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="9" width="13" height="13" rx="2" ry="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>' +
          '<span class="js-copy-label">SKOPIUJ LINK</span>' +
        '</button>' +
        '<button type="button" class="share-btn share-btn--native js-native-share" data-event-id="' + U.escapeHtml(event.id) + '" aria-label="Udostępnij systemowo (Web Share API)">' +
          '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8"/><polyline points="16 6 12 2 8 6"/><line x1="12" y1="2" x2="12" y2="15"/></svg>' +
          '<span>UDOSTĘPNIJ (WEB SHARE API)</span>' +
        '</button>' +
      '</div>'
    );
  }

  function copyToClipboard(text, btnEl) {
    function markCopied() {
      U.showToast('SKOPIOWANO LINK DO SCHOWKA');
      if (btnEl) {
        btnEl.classList.add('is-copied');
        var label = btnEl.querySelector('.js-copy-label');
        var prev = label ? label.textContent : '';
        if (label) label.textContent = 'SKOPIOWANO!';
        setTimeout(function () {
          btnEl.classList.remove('is-copied');
          if (label) label.textContent = prev || 'SKOPIUJ LINK';
        }, 2000);
      }
    }

    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(markCopied).catch(function () {
        fallbackCopy(text, markCopied);
      });
    } else {
      fallbackCopy(text, markCopied);
    }
  }

  function fallbackCopy(text, cb) {
    var ta = document.createElement('textarea');
    ta.value = text;
    ta.className = 'sr-only';
    document.body.appendChild(ta);
    ta.select();
    try {
      document.execCommand('copy');
      cb();
    } catch (e) {
      U.showToast('LINK: ' + text);
    }
    document.body.removeChild(ta);
  }

  function findEventById(id) {
    var data = window.KOCIEWIE_DATA;
    if (!data || !data.events) return null;
    for (var i = 0; i < data.events.length; i++) {
      if (data.events[i].id === id) return data.events[i];
    }
    return null;
  }

  function ensureShareModal() {
    var existing = document.getElementById('shareModalBackdrop');
    if (existing) return existing;

    var wrap = document.createElement('div');
    wrap.id = 'shareModalBackdrop';
    wrap.className = 'sheet-backdrop';
    wrap.setAttribute('aria-hidden', 'true');
    wrap.innerHTML =
      '<div id="shareSheetPanel" class="vaul-sheet vaul-sheet--modal" role="dialog" aria-modal="true" aria-labelledby="shareModalHeading">' +
        '<div class="vaul-grabber" aria-hidden="true"></div>' +
        '<div class="sheet-head">' +
          '<span id="shareModalHeading" class="eyebrow-tag">UDOSTĘPNIJ WYDARZENIE</span>' +
          '<button type="button" class="header-icon-btn" id="closeShareModalBtn" aria-label="Zamknij okno udostępniania">✕</button>' +
        '</div>' +
        '<div id="shareModalBody"></div>' +
      '</div>';
    document.body.appendChild(wrap);

    var panel = document.getElementById('shareSheetPanel');
    wrap.addEventListener('click', function (e) {
      if (e.target === wrap) closeModal();
    });
    var closeBtn = document.getElementById('closeShareModalBtn');
    if (closeBtn) closeBtn.addEventListener('click', closeModal);
    U.attachSheetDrag(wrap, panel, 'drag-share', closeModal);

    return wrap;
  }

  function openModalForEvent(eventId, triggerEl) {
    var event = findEventById(eventId);
    if (!event) return;
    activeTriggerEl = triggerEl || null;
    var modal = ensureShareModal();
    var body = document.getElementById('shareModalBody');
    var gDate = U.formatGraphicDate(event);
    var src = U.toModernImageSources(event.image);

    body.innerHTML =
      '<div class="share-dialog__preview">' +
        '<img src="' + U.escapeHtml(src.webp || src.jpg) + '" alt="' + U.escapeHtml(event.title) + '">' +
        '<div>' +
          '<span class="eyebrow-tag">' + U.escapeHtml(gDate.fullBanner) + '</span>' +
          '<h3 class="share-dialog__title">' + U.escapeHtml(event.title) + '</h3>' +
        '</div>' +
      '</div>' +
      renderShareButtonsMarkup(event);

    modal.classList.add('is-open');
    modal.setAttribute('aria-hidden', 'false');
    document.body.classList.add('is-locked');
  }

  function closeModal() {
    var modal = document.getElementById('shareModalBackdrop');
    if (!modal) return;
    modal.classList.remove('is-open');
    modal.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('is-locked');
    if (activeTriggerEl && typeof activeTriggerEl.focus === 'function') {
      activeTriggerEl.focus();
      activeTriggerEl = null;
    }
  }

  function triggerNativeShare(event) {
    var info = buildShareLinks(event);
    if (navigator.share) {
      navigator.share({
        title: info.title,
        text: info.text,
        url: info.url
      }).catch(function () {});
    } else {
      copyToClipboard(info.url, null);
    }
  }

  function triggerMessengerShare(event) {
    var info = buildShareLinks(event);
    var isMobile = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent || '');
    if (isMobile) {
      window.location.href = 'fb-messenger://share/?link=' + encodeURIComponent(info.url);
      setTimeout(function () {
        if (navigator.share) {
          navigator.share({ title: info.title, text: info.text, url: info.url }).catch(function () {});
        }
      }, 650);
      return;
    }
    copyToClipboard(info.url, null);
    window.open('https://www.messenger.com/', '_blank', 'noopener,noreferrer');
  }

  document.addEventListener('click', function (e) {
    var quickBtn = e.target.closest('.js-quick-share');
    if (quickBtn) {
      e.preventDefault();
      openModalForEvent(quickBtn.getAttribute('data-share-id'), quickBtn);
      return;
    }

    var copyBtn = e.target.closest('.js-copy-event-link');
    if (copyBtn) {
      e.preventDefault();
      copyToClipboard(copyBtn.getAttribute('data-share-url') || window.location.href, copyBtn);
      return;
    }

    var nativeBtn = e.target.closest('.js-native-share');
    if (nativeBtn) {
      e.preventDefault();
      var ev = findEventById(nativeBtn.getAttribute('data-event-id'));
      if (ev) triggerNativeShare(ev);
      return;
    }

    var msBtn = e.target.closest('.js-messenger-share');
    if (msBtn) {
      e.preventDefault();
      var evM = findEventById(msBtn.getAttribute('data-event-id'));
      if (evM) triggerMessengerShare(evM);
    }
  });

  window.KociewieShare = {
    buildShareLinks: buildShareLinks,
    renderShareButtonsMarkup: renderShareButtonsMarkup,
    openModalForEvent: openModalForEvent,
    closeModal: closeModal,
    copyToClipboard: copyToClipboard
  };
})(window);
