/* =========================================================================
   REKSIO FIGHT TEAM — www35 · WERSJA MOBILNA · lekkie animacje (bez GSAP)
   IntersectionObserver + CSS transitions, slider hero, menu burger.
========================================================================= */
(function () {
  'use strict';

  function boot() {
    /* --- ticker: potrojona treść dla płynnej pętli CSS --- */
    var track = document.querySelector('.ticker-track');
    if (track && track.children.length) track.innerHTML += track.innerHTML + track.innerHTML;

    var hasIO = 'IntersectionObserver' in window;

    /* --- reveal on scroll --- */
    if (hasIO) {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (e) {
          if (e.isIntersecting) { e.target.classList.add('shown'); io.unobserve(e.target); }
        });
      }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
      document.querySelectorAll('.reveal').forEach(function (el) { io.observe(el); });
    } else {
      document.querySelectorAll('.reveal').forEach(function (el) { el.classList.add('shown'); });
    }

    /* --- animowany hero --- */
    var inner = document.querySelector('.hero-inner');
    if (inner) inner.classList.add('hero-anim');

    /* --- slider hero (CSS opacity transition) --- */
    var slides = Array.prototype.slice.call(document.querySelectorAll('.hero-slide'));
    var caps = Array.prototype.slice.call(document.querySelectorAll('.hero-cap-btn'));
    var cur = 0, timer;
    function go(n) {
      if (!slides.length) return;
      slides[cur].classList.remove('active');
      cur = (n + slides.length) % slides.length;
      slides[cur].classList.add('active');
      caps.forEach(function (c, i) {
        c.classList.toggle('active', i === cur);
        var bar = c.querySelector('.hero-cap-bar i');
        if (bar) { bar.style.animation = 'none'; void bar.offsetWidth; if (i === cur) bar.style.animation = ''; }
      });
    }
    function loop() { timer = setInterval(function () { go(cur + 1); }, 5000); }
    caps.forEach(function (c) {
      c.addEventListener('click', function () { clearInterval(timer); go(+c.getAttribute('data-i')); loop(); });
    });
    if (slides.length > 1) loop();

    /* --- menu burger --- */
    var burger = document.getElementById('burger');
    var menu = document.getElementById('mobMenu');
    if (burger && menu) {
      burger.addEventListener('click', function () {
        var open = menu.classList.toggle('open');
        burger.classList.toggle('open', open);
        burger.setAttribute('aria-expanded', open ? 'true' : 'false');
        document.body.style.overflow = open ? 'hidden' : '';
      });
      menu.querySelectorAll('a').forEach(function (a) {
        a.addEventListener('click', function () {
          menu.classList.remove('open');
          burger.classList.remove('open');
          document.body.style.overflow = '';
        });
      });
    }

    /* --- liczniki statystyk --- */
    function countUp(el) {
      var target = +el.getAttribute('data-target'), t0 = null;
      function step(ts) {
        if (!t0) t0 = ts;
        var p = Math.min((ts - t0) / 1600, 1);
        el.textContent = Math.round(target * (1 - Math.pow(1 - p, 3)));
        if (p < 1) requestAnimationFrame(step);
      }
      requestAnimationFrame(step);
    }
    if (hasIO) {
      var statsIo = new IntersectionObserver(function (entries) {
        entries.forEach(function (e) {
          if (!e.isIntersecting) return;
          countUp(e.target);
          statsIo.unobserve(e.target);
        });
      }, { threshold: 0.4 });
      document.querySelectorAll('.stat-num').forEach(function (el) { statsIo.observe(el); });
    } else {
      document.querySelectorAll('.stat-num').forEach(countUp);
    }
  }

  if (document.readyState === 'loading') document.addEventListener('reksio:ready', boot);
  else document.addEventListener('reksio:ready', boot);
})();
