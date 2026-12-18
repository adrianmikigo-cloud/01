/* =========================================================================
   REKSIO FIGHT TEAM — www35 · WERSJA KOMPUTEROWA · animacje GSAP
   + MENU MODUŁÓW: slider, galeria (scroll/normal/off), ticker, scrollAnim
   Wymaga: vendor/gsap.min.js, vendor/ScrollTrigger.min.js, js/render.js
========================================================================= */
(function () {
  'use strict';
  document.documentElement.classList.remove('no-js');

  /* ---------- STAN MODUŁÓW (localStorage) ---------- */
  var MOD_KEY = 'reksio-mods';
  var DEFAULTS = { slider: 'on', gallery: 'normal', ticker: 'on', scrollAnim: 'on' };
  var ATTRS = { slider: 'modSlider', gallery: 'modGallery', ticker: 'modTicker', scrollAnim: 'modScroll' };
  function loadMods() {
    try { return Object.assign({}, DEFAULTS, JSON.parse(localStorage.getItem(MOD_KEY) || '{}')); }
    catch (e) { return Object.assign({}, DEFAULTS); }
  }
  function saveMods(m) { try { localStorage.setItem(MOD_KEY, JSON.stringify(m)); } catch (e) {} }
  function setAttr(key, val) { document.documentElement.dataset[ATTRS[key]] = val; }

  function boot() {
    if (!window.gsap) {
      document.querySelectorAll('.reveal').forEach(function (el) { el.classList.add('shown'); });
      return;
    }
    gsap.registerPlugin(ScrollTrigger);
    var MODS = loadMods();
    var q = function (s, c) { return (c || document).querySelector(s); };
    var qa = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };

    /* ---------- REFERENCJE TRIGGERÓW (do wyłączania modułów) ---------- */
    var tReveal = [];   // ogólne reveale, nagłówki sekcji, liczniki
    var tGalAnim = [];  // animacje galerii (clip-path batch)
    var tGalPin = [];   // przypięcie galerii (tryb scroll)

    function pushT(list, tweenOrTrigger) {
      if (!tweenOrTrigger) return;
      var t = tweenOrTrigger.scrollTrigger || tweenOrTrigger;
      if (t && t.kill) list.push(t);
    }

    /* ================================================================
       HERO: timeline wejścia
    ================================================================ */
    gsap.timeline({ defaults: { ease: 'power3.out' } })
      .from('.hero-eyebrow', { y: 40, opacity: 0, duration: .7 })
      .from('.hero h1 .line-top', { y: 110, opacity: 0, duration: .9 }, '-=.35')
      .from('.hero h1 .impact', { y: 110, opacity: 0, duration: .9 }, '-=.6')
      .from('.hero h1 .sub', { letterSpacing: '1.2em', opacity: 0, duration: 1 }, '-=.5')
      .from('.hero-desc', { y: 30, opacity: 0, duration: .7 }, '-=.55')
      .from('.hero-cta .btn', { y: 30, opacity: 0, duration: .6, stagger: .12 }, '-=.4')
      .from('.hero-cap-btn', { x: 60, opacity: 0, duration: .5, stagger: .1 }, '-=.5')
      .from('.hero-fact', { y: 30, opacity: 0, duration: .6, stagger: .12 }, '-=.4');

    gsap.to('.hero-slides', {
      yPercent: 18, ease: 'none',
      scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true }
    });
    gsap.to('.hero-inner', {
      yPercent: -8, opacity: .15, ease: 'none',
      scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true }
    });

    /* ================================================================
       MODUŁ: SLIDER GSAP (hero)
    ================================================================ */
    var slides = qa('.hero-slide'), caps = qa('.hero-cap-btn'), cur = 0, timer = null;
    function go(n) {
      if (n === cur || !slides.length) return;
      var prevSlide = slides[cur];
      gsap.to(prevSlide, {
        opacity: 0, duration: .9, ease: 'power2.inOut',
        onComplete: function () { prevSlide.classList.remove('active'); gsap.set(prevSlide, { clearProps: 'opacity' }); }
      });
      cur = (n + slides.length) % slides.length;
      slides[cur].classList.add('active');
      gsap.fromTo(slides[cur], { opacity: 0 }, { opacity: 1, duration: .9, ease: 'power2.inOut', immediateRender: true });
      gsap.fromTo(slides[cur].querySelector('img'), { scale: 1.12 }, { scale: 1.06, duration: 5.4, ease: 'none' });
      caps.forEach(function (c, i) {
        c.classList.toggle('active', i === cur);
        var bar = c.querySelector('.hero-cap-bar i');
        if (bar) { bar.style.animation = 'none'; void bar.offsetWidth; if (i === cur) bar.style.animation = ''; }
      });
    }
    function startSlider() {
      if (timer || !slides.length) return;
      timer = setInterval(function () { go(cur + 1); }, 5000);
    }
    function stopSlider() {
      if (timer) { clearInterval(timer); timer = null; }
    }
    caps.forEach(function (c) {
      c.addEventListener('click', function () { stopSlider(); go(+c.getAttribute('data-i')); if (MODS.slider === 'on') startSlider(); });
    });
    if (MODS.slider === 'on') startSlider();

    /* ================================================================
       MODUŁ: TICKER
    ================================================================ */
    var track = q('.ticker-track');
    if (track) {
      var clone = track.innerHTML;
      track.innerHTML = clone + clone + clone;
      gsap.to(track, { xPercent: -33.333, duration: 26, ease: 'none', repeat: -1 });
    }

    /* ================================================================
       MODUŁ: ANIMACJE PRZEWIJANIA (reveale, nagłówki, liczniki)
    ================================================================ */
    function finalCounters() {
      qa('.stat-num').forEach(function (el) { el.textContent = el.getAttribute('data-target'); });
    }
    function setupScrollAnims() {
      qa('.reveal').forEach(function (el) {
        pushT(tReveal, gsap.to(el, {
          opacity: 1, y: 0, duration: .9, ease: 'power3.out',
          scrollTrigger: { trigger: el, start: 'top 86%', once: true }
        }));
      });
      qa('.sec-head').forEach(function (h) {
        pushT(tReveal, gsap.from(h.children, {
          y: 46, opacity: 0, duration: .8, stagger: .1, ease: 'power3.out',
          scrollTrigger: { trigger: h, start: 'top 84%', once: true }
        }));
      });
      qa('.stat-num').forEach(function (el) {
        var target = +el.getAttribute('data-target');
        var st = ScrollTrigger.create({
          trigger: el, start: 'top 88%', once: true,
          onEnter: function () {
            var obj = { v: 0 };
            gsap.to(obj, {
              v: target, duration: 1.8, ease: 'power2.out',
              onUpdate: function () { el.textContent = Math.round(obj.v); }
            });
          }
        });
        tReveal.push(st);
      });
    }
    function disableScrollAnims() {
      tReveal.forEach(function (t) { try { t.kill(); } catch (e) {} });
      tReveal = [];
      tGalAnim.forEach(function (t) { try { t.kill(); } catch (e) {} });
      tGalAnim = [];
      qa('.reveal').forEach(function (el) { el.classList.add('shown'); gsap.set(el, { clearProps: 'opacity,transform' }); });
      gsap.set('.gal-item', { clearProps: 'clipPath' });
      finalCounters();
      ScrollTrigger.refresh();
    }

    /* ================================================================
       MODUŁ: GALERIA — 3 tryby: scroll / normal / off
    ================================================================ */
    var galSection = q('#galeria');
    var galGrid = q('.gal-grid', galSection);

    function killGalleryTriggers() {
      tGalAnim.forEach(function (t) { try { t.kill(); } catch (e) {} }); tGalAnim = [];
      tGalPin.forEach(function (t) { try { t.kill(); } catch (e) {} }); tGalPin = [];
      gsap.set('.gal-item', { clearProps: 'clipPath' });
    }

    function applyGallery(mode) {
      if (!galSection) return;
      killGalleryTriggers();
      galSection.classList.remove('gmode-scroll');
      var hint = q('.gal-hint', galSection);
      if (hint) hint.remove();

      if (mode === 'off') { ScrollTrigger.refresh(); return; }

      if (mode === 'scroll') {
        galSection.classList.add('gmode-scroll');
        gsap.set('.gal-item', { opacity: 1, y: 0, clearProps: 'clipPath' });
        /* podpowiedź przewijania */
        hint = document.createElement('p');
        hint.className = 'gal-hint';
        hint.textContent = 'Przewijaj w bok — kliknij zdjęcie, aby powiększyć';
        var wrap = q('.wrap', galSection);
        if (wrap) wrap.appendChild(hint);
        /* poziomy scrollytelling z przypięciem sekcji */
        var getDist = function () {
          return Math.max(0, galGrid.scrollWidth - window.innerWidth + 40);
        };
        var tween = gsap.to(galGrid, {
          x: function () { return -getDist(); },
          ease: 'none',
          scrollTrigger: {
            trigger: galSection, start: 'top top',
            end: function () { return '+=' + (getDist() + 120); },
            pin: true, scrub: .7, invalidateOnRefresh: true, anticipatePin: 1
          }
        });
        pushT(tGalPin, tween);
      } else {
        /* tryb normalny: clip-path batch (jeśli animacje przewijania włączone) */
        if (MODS.scrollAnim === 'on') {
          gsap.set('.gal-item', { clipPath: 'inset(0 0 100% 0)' });
          var batch = ScrollTrigger.batch('.gal-item', {
            start: 'top 90%', once: true,
            onEnter: function (b) {
              gsap.to(b, { clipPath: 'inset(0 0 0% 0)', duration: 1, stagger: .12, ease: 'power4.inOut' });
              gsap.from(b, { y: 40, duration: 1, stagger: .12, ease: 'power3.out' });
            }
          });
          batch.forEach(function (t) { tGalAnim.push(t); });
        } else {
          gsap.set('.gal-item', { clearProps: 'clipPath' });
        }
      }
      ScrollTrigger.refresh();
    }

    /* ================================================================
       POZOSTAŁE STAŁE ELEMENTY (niezależne od modułów)
    ================================================================ */
    /* subtelny parallax zdjęć */
    qa('#o-klubie .about-photo img, #trenerzy .trainer-img img').forEach(function (img) {
      gsap.fromTo(img, { yPercent: -6 }, {
        yPercent: 6, ease: 'none',
        scrollTrigger: { trigger: img, start: 'top bottom', end: 'bottom top', scrub: true }
      });
    });
    /* aktywny punkt menu */
    qa('.nav-desktop a').forEach(function (a) {
      var id = a.getAttribute('href');
      if (!id || id.charAt(0) !== '#') return;
      var sec = q(id); if (!sec) return;
      ScrollTrigger.create({
        trigger: sec, start: 'top 45%', end: 'bottom 45%',
        onToggle: function (self) { a.classList.toggle('active', self.isActive); }
      });
    });
    /* hover-lift kart */
    qa('.disc-card, .pillar, .news-card').forEach(function (card) {
      card.addEventListener('mouseenter', function () { gsap.to(card, { y: -6, duration: .35, ease: 'power2.out' }); });
      card.addEventListener('mouseleave', function () { gsap.to(card, { y: 0, duration: .35, ease: 'power2.out' }); });
    });

    /* ================================================================
       MENU MODUŁÓW — sterowanie
    ================================================================ */
    function syncPanel() {
      qa('.mod-toggle').forEach(function (btn) {
        var key = btn.getAttribute('data-mod');
        var on = MODS[key] === 'on';
        btn.classList.toggle('on', on);
        btn.setAttribute('aria-checked', on ? 'true' : 'false');
      });
      qa('.mod-seg button').forEach(function (btn) {
        var active = btn.getAttribute('data-val') === MODS.gallery;
        btn.classList.toggle('active', active);
        btn.setAttribute('aria-checked', active ? 'true' : 'false');
      });
    }
    function initPanel() {
      var panel = q('#modPanel'), modBtn = q('#modBtn'), modClose = q('#modClose');
      if (!panel || !modBtn) return;
      syncPanel();
      modBtn.addEventListener('click', function () {
        var open = panel.classList.toggle('open');
        modBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
      });
      modClose.addEventListener('click', function () {
        panel.classList.remove('open');
        modBtn.setAttribute('aria-expanded', 'false');
      });
      document.addEventListener('keydown', function (e) {
        if (e.key === 'Escape' && panel.classList.contains('open')) {
          panel.classList.remove('open');
          modBtn.setAttribute('aria-expanded', 'false');
        }
      });
      /* przełączniki on/off */
      qa('.mod-toggle').forEach(function (btn) {
        btn.addEventListener('click', function () {
          var key = btn.getAttribute('data-mod');
          MODS[key] = MODS[key] === 'on' ? 'off' : 'on';
          saveMods(MODS);
          setAttr(key, MODS[key]);
          syncPanel();
          if (key === 'slider') { MODS.slider === 'on' ? startSlider() : stopSlider(); }
          if (key === 'ticker') { /* ukrywa CSS, tween działa w tle — bezpieczne */ }
          if (key === 'scrollAnim') {
            if (MODS.scrollAnim === 'off') disableScrollAnims();
            else location.reload(); /* ponowne zbudowanie triggerów — czyste przeładowanie */
          }
        });
      });
      /* wybór trybu galerii */
      qa('.mod-seg button').forEach(function (btn) {
        btn.addEventListener('click', function () {
          var val = btn.getAttribute('data-val');
          if (val === MODS.gallery) return;
          MODS.gallery = val;
          saveMods(MODS);
          setAttr('gallery', val);
          syncPanel();
          applyGallery(val);
        });
      });
    }

    /* ================================================================
       START ZE STANEM ZAPISANYM W localStorage
    ================================================================ */
    if (MODS.scrollAnim === 'on') setupScrollAnims();
    else finalCounters();
    applyGallery(MODS.gallery);
    initPanel();

    ScrollTrigger.refresh();
  }

  if (document.readyState === 'loading') document.addEventListener('reksio:ready', boot);
  else document.addEventListener('reksio:ready', boot);
})();
