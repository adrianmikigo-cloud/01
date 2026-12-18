/* =========================================================================
   REKSIO FIGHT TEAM — www35 · WERSJA KOMPUTEROWA · animacje GSAP
   Wymaga: vendor/gsap.min.js, vendor/ScrollTrigger.min.js, js/render.js
========================================================================= */
(function () {
  'use strict';
  document.documentElement.classList.remove('no-js');

  function boot() {
    if (!window.gsap) { document.querySelectorAll('.reveal').forEach(function (el) { el.classList.add('shown'); }); return; }
    gsap.registerPlugin(ScrollTrigger);
    var D = CLUB_DATA;
    var q = function (s, c) { return (c || document).querySelector(s); };
    var qa = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };

    /* ---------- HERO: timeline wejścia ---------- */
    var heroTl = gsap.timeline({ defaults: { ease: 'power3.out' } });
    heroTl
      .from('.hero-eyebrow', { y: 40, opacity: 0, duration: .7 })
      .from('.hero h1 .line-top', { y: 110, opacity: 0, duration: .9 }, '-=.35')
      .from('.hero h1 .impact', { y: 110, opacity: 0, duration: .9 }, '-=.6')
      .from('.hero h1 .sub', { letterSpacing: '1.2em', opacity: 0, duration: 1 }, '-=.5')
      .from('.hero-desc', { y: 30, opacity: 0, duration: .7 }, '-=.55')
      .from('.hero-cta .btn', { y: 30, opacity: 0, duration: .6, stagger: .12 }, '-=.4')
      .from('.hero-cap-btn', { x: 60, opacity: 0, duration: .5, stagger: .1 }, '-=.5')
      .from('.hero-fact', { y: 30, opacity: 0, duration: .6, stagger: .12 }, '-=.4');

    /* parallax obrazu hero przy scrollu */
    gsap.to('.hero-slides', {
      yPercent: 18, ease: 'none',
      scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true }
    });
    gsap.to('.hero-inner', {
      yPercent: -8, opacity: .15, ease: 'none',
      scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true }
    });

    /* ---------- SLIDESHOW ---------- */
    var slides = qa('.hero-slide'), caps = qa('.hero-cap-btn'), cur = 0, timer;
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
        bar.style.animation = 'none'; void bar.offsetWidth;
        if (i === cur) bar.style.animation = '';
      });
    }
    function loop() { timer = setInterval(function () { go(cur + 1); }, 5000); }
    caps.forEach(function (c) {
      c.addEventListener('click', function () { clearInterval(timer); go(+c.getAttribute('data-i')); loop(); });
    });
    loop();

    /* ---------- TICKER ---------- */
    var track = q('.ticker-track');
    if (track) {
      var clone = track.innerHTML;
      track.innerHTML = clone + clone + clone;
      gsap.to(track, { xPercent: -33.333, duration: 26, ease: 'none', repeat: -1 });
    }

    /* ---------- SCROLL REVEALS ---------- */
    qa('.reveal').forEach(function (el) {
      gsap.to(el, {
        opacity: 1, y: 0, duration: .9, ease: 'power3.out',
        scrollTrigger: { trigger: el, start: 'top 86%', once: true }
      });
    });

    /* nagłówki sekcji — maskowany wjazd */
    qa('.sec-head').forEach(function (h) {
      gsap.from(h.children, {
        y: 46, opacity: 0, duration: .8, stagger: .1, ease: 'power3.out',
        scrollTrigger: { trigger: h, start: 'top 84%', once: true }
      });
    });

    /* ---------- LICZNIKI STATYSTYK ---------- */
    qa('.stat-num').forEach(function (el) {
      var target = +el.getAttribute('data-target');
      ScrollTrigger.create({
        trigger: el, start: 'top 88%', once: true,
        onEnter: function () {
          var obj = { v: 0 };
          gsap.to(obj, {
            v: target, duration: 1.8, ease: 'power2.out',
            onUpdate: function () { el.textContent = Math.round(obj.v); }
          });
        }
      });
    });

    /* ---------- GALERIA: clip-path reveal ---------- */
    gsap.set('.gal-item', { clipPath: 'inset(0 0 100% 0)' });
    ScrollTrigger.batch('.gal-item', {
      start: 'top 90%', once: true,
      onEnter: function (batch) {
        gsap.to(batch, { clipPath: 'inset(0 0 0% 0)', duration: 1, stagger: .12, ease: 'power4.inOut' });
        gsap.from(batch, { y: 40, duration: 1, stagger: .12, ease: 'power3.out' });
      }
    });

    /* ---------- TŁO SEKCJI: subtelny scrub ---------- */
    qa('#o-klubie .about-photo img, #trenerzy .trainer-img img').forEach(function (img) {
      gsap.fromTo(img, { yPercent: -6 }, {
        yPercent: 6, ease: 'none',
        scrollTrigger: { trigger: img, start: 'top bottom', end: 'bottom top', scrub: true }
      });
    });

    /* ---------- AKTYWNY PUNKT MENU ---------- */
    qa('.nav-desktop a').forEach(function (a) {
      var id = a.getAttribute('href');
      if (!id || id.charAt(0) !== '#') return;
      var sec = q(id); if (!sec) return;
      ScrollTrigger.create({
        trigger: sec, start: 'top 45%', end: 'bottom 45%',
        onToggle: function (self) { a.classList.toggle('active', self.isActive); }
      });
    });

    /* hover na kartach dyscyplin i trenerach (nowoczesny lift) */
    qa('.disc-card, .pillar, .news-card').forEach(function (card) {
      card.addEventListener('mouseenter', function () { gsap.to(card, { y: -6, duration: .35, ease: 'power2.out' }); });
      card.addEventListener('mouseleave', function () { gsap.to(card, { y: 0, duration: .35, ease: 'power2.out' }); });
    });

    ScrollTrigger.refresh();
  }

  if (document.readyState === 'loading') document.addEventListener('reksio:ready', boot);
  else if (document.readyState === 'complete' || document.readyState === 'interactive') {
    if (window.GSAP_READY) boot();
    else document.addEventListener('reksio:ready', boot);
  }
  document.addEventListener('reksio:ready', function () { window.GSAP_READY = true; }, { once: true });
})();
