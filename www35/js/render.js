/* =========================================================================
   REKSIO FIGHT TEAM www35 — shared renderer (desktop + mobile)
   Builds all dynamic sections from CLUB_DATA (js/data.js).
   After rendering dispatches 'reksio:ready' so page scripts can animate.
========================================================================= */
(function () {
  'use strict';
  var D = CLUB_DATA;
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var esc = function (s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (m) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m];
    });
  };
  var pic = function (jpg, webp, alt, pos, cls) {
    return '<picture>' +
      '<source srcset="' + webp + '" type="image/webp">' +
      '<img src="' + jpg + '" alt="' + esc(alt) + '"' +
      (pos ? ' style="object-position:' + pos + '"' : '') +
      (cls ? ' class="' + cls + '"' : '') + ' loading="lazy" decoding="async">' +
      '</picture>';
  };
  var secHead = function (o) {
    return '<header class="sec-head">' +
      '<p class="sec-round">' + esc(o.round) + '</p>' +
      (o.kicker ? '<p class="sec-kicker">' + esc(o.kicker) + '</p>' : '') +
      '<h2 class="sec-title">' + esc(o.title) + '</h2>' +
      (o.subtitle ? '<p class="sec-sub">' + esc(o.subtitle) + '</p>' : '') +
      '</header>';
  };

  /* ---------- HERO SLIDES ---------- */
  function hero() {
    var box = $('.hero-slides'); if (!box) return;
    box.innerHTML = D.hero.slides.map(function (s, i) {
      return '<figure class="hero-slide' + (i === 0 ? ' active' : '') + '" data-i="' + i + '">' +
        pic(s.jpg, s.webp, s.title, s.pos) +
        '</figure>';
    }).join('');
    var cap = $('.hero-cap');
    if (cap) {
      cap.innerHTML = D.hero.slides.map(function (s, i) {
        return '<button class="hero-cap-btn' + (i === 0 ? ' active' : '') + '" data-i="' + i + '" aria-label="' + esc(s.label) + '">' +
          '<span class="hero-cap-code">' + s.code + '</span><span class="hero-cap-label">' + esc(s.label) + '</span>' +
          '<span class="hero-cap-bar"><i></i></span></button>';
      }).join('');
    }
    var facts = $('.hero-facts');
    if (facts) {
      facts.innerHTML = D.hero.quickFacts.map(function (f) {
        return '<div class="hero-fact"><span class="hero-fact-l">' + esc(f.label) + '</span><span class="hero-fact-v">' + esc(f.value) + '</span></div>';
      }).join('');
    }
  }

  /* ---------- ABOUT ---------- */
  function about() {
    var box = $('[data-render="about"]'); if (!box) return;
    var a = D.about;
    box.innerHTML = secHead(a) +
      '<div class="about-grid">' +
      '<div class="about-text reveal">' +
      '<p class="lead">' + esc(a.lead) + '</p>' +
      '<p class="body">' + esc(a.body) + '</p>' +
      '<ul class="value-chips">' + a.values.map(function (v) { return '<li>' + esc(v) + '</li>'; }).join('') + '</ul>' +
      '</div>' +
      '<figure class="about-photo reveal">' + pic(a.mainPhoto.jpg, a.mainPhoto.webp, a.mainPhoto.alt) +
      '<figcaption>' + esc(a.mainPhoto.caption) + '</figcaption></figure>' +
      '<figure class="about-photo reveal">' + pic(a.secondaryPhoto.jpg, a.secondaryPhoto.webp, a.secondaryPhoto.alt) +
      '<figcaption>' + esc(a.secondaryPhoto.caption) + '</figcaption></figure>' +
      '</div>';
  }

  /* ---------- WHY US ---------- */
  function why() {
    var box = $('[data-render="why"]'); if (!box) return;
    var w = D.whyUs;
    box.innerHTML = secHead(w) +
      '<div class="pillars">' + w.pillars.map(function (p) {
        return '<article class="pillar reveal">' +
          '<span class="pillar-num">' + esc(p.num) + '</span>' +
          '<h3>' + esc(p.title) + '</h3>' +
          '<p>' + esc(p.description) + '</p>' +
          '<span class="pillar-metric">' + esc(p.metric) + '</span>' +
          '</article>';
      }).join('') + '</div>';
  }

  /* ---------- DISCIPLINES ---------- */
  function disciplines() {
    var box = $('[data-render="disciplines"]'); if (!box) return;
    var d = D.disciplines;
    box.innerHTML = secHead(d) +
      '<div class="disc-grid">' + d.items.map(function (it) {
        return '<article class="disc-card reveal' + (it.featured ? ' featured' : '') + '" data-cat="' + it.id + '">' +
          '<div class="disc-img">' + pic(it.jpg, it.webp, it.name, it.imgPos) +
          '<span class="disc-badge">' + esc(it.badge) + '</span></div>' +
          '<div class="disc-body">' +
          '<span class="disc-num">' + esc(it.num) + '</span>' +
          '<h3>' + esc(it.name) + '</h3>' +
          '<p>' + esc(it.description) + '</p>' +
          '<ul>' + it.bullets.map(function (b) { return '<li>' + esc(b) + '</li>'; }).join('') + '</ul>' +
          '<button class="btn btn-rect disc-cta" data-cat="' + it.id + '">SPRAWDŹ GRAFIK →</button>' +
          '</div></article>';
      }).join('') + '</div>';
  }

  /* ---------- TRAINERS ---------- */
  function trainers() {
    var box = $('[data-render="trainers"]'); if (!box) return;
    var t = D.trainers;
    box.innerHTML = secHead(t) +
      '<div class="trainer-grid">' + t.members.map(function (m) {
        return '<article class="trainer-card reveal">' +
          '<div class="trainer-img">' + pic(m.portraitJpg, m.portraitWebp, m.name, m.imgPos) + '</div>' +
          '<div class="trainer-body">' +
          '<p class="trainer-role">' + esc(m.role) + '</p>' +
          '<h3>' + esc(m.name) + '</h3>' +
          '<p class="trainer-bio">' + esc(m.bio) + '</p>' +
          '<ul class="trainer-hl">' + m.highlights.map(function (h) { return '<li>' + esc(h) + '</li>'; }).join('') + '</ul>' +
          '<a class="btn btn-rect btn-ghost" href="' + m.instagramUrl + '" target="_blank" rel="noopener">' + esc(m.instagramHandle) + '</a>' +
          '</div></article>';
      }).join('') + '</div>';
  }

  /* ---------- SCHEDULE ---------- */
  function schedule() {
    var box = $('[data-render="schedule"]'); if (!box) return;
    var s = D.schedule;
    box.innerHTML = secHead(s) +
      '<div class="sched-filters">' + s.filters.map(function (f, i) {
        return '<button class="btn btn-rect filt' + (i === 0 ? ' active' : '') + '" data-f="' + f.id + '">' + esc(f.label) + '</button>';
      }).join('') + '</div>' +
      '<div class="sched-grid">' + s.days.map(function (d) {
        return '<div class="sched-day reveal">' +
          '<h3>' + esc(d.day) + '<span>' + esc(d.locationHint) + '</span></h3>' +
          d.sessions.map(function (x) {
            return '<button class="sess" data-cat="' + x.category + '" data-name="' + esc(x.name + ' — ' + x.day) + '">' +
              '<span class="sess-time">' + esc(x.time) + '</span>' +
              '<span class="sess-tag">' + esc(x.tag) + '</span>' +
              '<span class="sess-name">' + esc(x.name) + '</span>' +
              '<span class="sess-city">' + esc(x.city) + '</span></button>';
          }).join('') +
          '</div>';
      }).join('') + '</div>' +
      '<div class="venue-grid">' + s.venues.map(function (v) {
        return '<div class="venue reveal">' +
          '<div class="venue-info"><span class="venue-badge">' + esc(v.badge) + '</span>' +
          '<h3>' + esc(v.name) + '</h3><p>' + esc(v.address) + '</p></div>' +
          '<iframe src="' + v.osmEmbed + '" loading="lazy" title="Mapa: ' + esc(v.name) + '"></iframe></div>';
      }).join('') + '</div>';
    /* filters */
    $$('.filt', box).forEach(function (b) {
      b.addEventListener('click', function () {
        $$('.filt', box).forEach(function (x) { x.classList.remove('active'); });
        b.classList.add('active');
        var f = b.getAttribute('data-f');
        $$('.sess', box).forEach(function (sess) {
          var show = f === 'all' || sess.getAttribute('data-cat') === f;
          sess.style.display = show ? '' : 'none';
        });
      });
    });
    /* session click -> preselect in form */
    $$('.sess', box).forEach(function (sess) {
      sess.addEventListener('click', function () {
        var sel = $('#f-sekcja');
        if (sel) {
          var cat = sess.getAttribute('data-cat');
          for (var i = 0; i < sel.options.length; i++) if (sel.options[i].value === cat) sel.selectedIndex = i;
        }
        var z = $('#zapisy'); if (z) z.scrollIntoView({ behavior: 'smooth' });
      });
    });
  }

  /* ---------- STATS ---------- */
  function stats() {
    var box = $('[data-render="stats"]'); if (!box) return;
    box.innerHTML = '<div class="stats-grid">' + D.stats.map(function (st) {
      return '<div class="stat reveal"><span class="stat-num" data-target="' + st.target + '">0</span>' +
        '<span class="stat-label">' + esc(st.label) + '</span></div>';
    }).join('') + '</div>';
  }

  /* ---------- GALLERY + LIGHTBOX ---------- */
  function gallery() {
    var box = $('[data-render="gallery"]'); if (!box) return;
    var g = D.gallery;
    box.innerHTML = secHead(g) +
      '<div class="gal-grid">' + g.photos.map(function (p, i) {
        return '<figure class="gal-item reveal span-' + (p.span || 'standard') + '" data-i="' + i + '">' +
          pic(p.jpg, p.webp, p.alt, p.pos) +
          '<figcaption><span class="gal-tag">' + esc(p.tag) + '</span><span class="gal-title">' + esc(p.title) + '</span></figcaption>' +
          '</figure>';
      }).join('') + '</div>';
    initLightbox(g.photos);
  }

  var lbIndex = 0, lbPhotos = [];
  function initLightbox(photos) {
    lbPhotos = photos;
    var lb = $('#lightbox'); if (!lb) return;
    var img = $('img', lb), cap = $('.lb-cap', lb);
    function show(i) {
      lbIndex = (i + photos.length) % photos.length;
      var p = photos[lbIndex];
      img.src = p.jpg; img.alt = p.alt;
      cap.textContent = p.tag + ' — ' + p.title;
      lb.classList.add('open');
      document.body.style.overflow = 'hidden';
    }
    function hide() { lb.classList.remove('open'); document.body.style.overflow = ''; }
    $$('.gal-item').forEach(function (fig) {
      fig.addEventListener('click', function () { show(+fig.getAttribute('data-i')); });
    });
    $('.lb-close', lb).addEventListener('click', hide);
    $('.lb-prev', lb).addEventListener('click', function () { show(lbIndex - 1); });
    $('.lb-next', lb).addEventListener('click', function () { show(lbIndex + 1); });
    lb.addEventListener('click', function (e) { if (e.target === lb) hide(); });
    document.addEventListener('keydown', function (e) {
      if (!lb.classList.contains('open')) return;
      if (e.key === 'Escape') hide();
      if (e.key === 'ArrowLeft') show(lbIndex - 1);
      if (e.key === 'ArrowRight') show(lbIndex + 1);
    });
    var sx = null;
    lb.addEventListener('touchstart', function (e) { sx = e.touches[0].clientX; }, { passive: true });
    lb.addEventListener('touchend', function (e) {
      if (sx === null) return;
      var dx = e.changedTouches[0].clientX - sx;
      if (Math.abs(dx) > 50) show(lbIndex + (dx < 0 ? 1 : -1));
      sx = null;
    });
  }

  /* ---------- NEWS ---------- */
  function news() {
    var box = $('[data-render="news"]'); if (!box) return;
    var n = D.newsAndEvents;
    box.innerHTML = secHead(n) +
      '<div class="news-grid">' + n.events.map(function (e) {
        return '<article class="news-card reveal">' +
          '<div class="news-img">' + pic(e.jpg, e.webp, e.title, e.imgPos) + '</div>' +
          '<div class="news-body"><span class="news-tag">' + esc(e.tag) + '</span>' +
          '<h3>' + esc(e.title) + '</h3><p>' + esc(e.summary) + '</p>' +
          '<a class="btn btn-rect btn-ghost" href="' + e.linkUrl + '" target="_blank" rel="noopener">' + esc(e.linkLabel) + ' ↗</a>' +
          '</div></article>';
      }).join('') + '</div>' +
      '<div class="reels">' + n.reels.map(function (r) {
        return '<a class="reel reveal" href="' + r.url + '" target="_blank" rel="noopener">' +
          '<span class="reel-badge">' + esc(r.badge) + '</span>' +
          '<span class="reel-meta">' + esc(r.meta) + '</span>' +
          '<span class="reel-title">' + esc(r.title) + '</span></a>';
      }).join('') + '</div>' +
      '<div class="channels">' + n.channels.map(function (c) {
        return '<a class="channel reveal" href="' + c.url + '" target="_blank" rel="noopener">' +
          '<span class="ch-plat">' + esc(c.platform) + '</span>' +
          '<span class="ch-handle">' + esc(c.handle) + '</span>' +
          '<span class="ch-desc">' + esc(c.description) + '</span>' +
          '<span class="ch-cta">' + esc(c.cta) + ' ↗</span></a>';
      }).join('') + '</div>';
  }

  /* ---------- CAREER ---------- */
  function career() {
    var box = $('[data-render="career"]'); if (!box) return;
    var c = D.career, fm = c.fightMode, gr = c.gromda;
    box.innerHTML = secHead(c) +
      '<div class="car-block reveal">' +
      '<span class="car-label">' + esc(fm.label) + '</span><h3>' + esc(fm.name) + '</h3>' +
      '<p class="car-intro">' + esc(fm.intro) + '</p>' +
      '<dl class="car-facts">' + fm.facts.map(function (f) {
        return '<div><dt>' + esc(f.label) + '</dt><dd>' + esc(f.value) + '</dd></div>';
      }).join('') + '</dl>' +
      '<div class="car-result"><span class="car-tag">' + esc(fm.result.tag) + '</span>' +
      '<h4>' + esc(fm.result.title) + '</h4><p>' + esc(fm.result.detail) + '</p>' +
      '<p class="car-src">' + esc(fm.result.sources) + '</p></div>' +
      '<div class="car-links">' + fm.links.map(function (l) {
        return '<a class="btn btn-rect btn-ghost" href="' + l.url + '" target="_blank" rel="noopener">' + esc(l.cta) + ' ↗</a>';
      }).join('') + '</div></div>' +
      '<div class="car-block reveal">' +
      '<span class="car-label">' + esc(gr.label) + '</span><h3>' + esc(gr.name) + '</h3>' +
      '<p class="car-intro">' + esc(gr.intro) + '</p>' +
      '<div class="record">' + gr.record.map(function (r) {
        return '<div class="rec-row ' + r.tone + '">' +
          '<span class="rec-step">' + esc(r.step) + '</span>' +
          '<span class="rec-date">' + esc(r.date) + '</span>' +
          '<span class="rec-res">' + esc(r.result) + '</span></div>';
      }).join('') + '</div>' +
      '<div class="car-links"><a class="btn btn-rect btn-ghost" href="' + gr.link.url + '" target="_blank" rel="noopener">' + esc(gr.link.cta) + ' ↗</a></div>' +
      '</div>' +
      '<details class="src-box reveal"><summary>ŹRÓDŁA WERYFIKACJI (' + c.sources.length + ')</summary><ol>' +
      c.sources.map(function (s) { return '<li><a href="' + s.url + '" target="_blank" rel="noopener">' + esc(s.label) + '</a></li>'; }).join('') +
      '</ol></details>' +
      '<details class="src-box reveal"><summary>INFORMACJE WYMAGAJĄCE POTWIERDZENIA (' + c.verification.length + ')</summary><ul>' +
      c.verification.map(function (v) { return '<li><b>' + esc(v.claim) + ':</b> ' + esc(v.status) + '</li>'; }).join('') +
      '</ul></details>';
  }

  /* ---------- CONTACT ---------- */
  function contact() {
    var box = $('[data-render="contact"]'); if (!box) return;
    var c = D.contact, s = D.schedule;
    box.innerHTML = secHead(c) +
      '<p class="lead reveal">' + esc(c.lead) + '</p>' +
      '<div class="contact-grid">' +
      '<div class="contact-info reveal">' +
      c.phones.map(function (p) {
        return '<a class="c-phone" href="' + p.telHref + '"><span>' + esc(p.label) + '</span><b>' + esc(p.number) + '</b></a>';
      }).join('') +
      '<a class="c-mail" href="mailto:' + c.email + '">' + esc(c.email) + '</a>' +
      '<p class="c-seat">' + esc(c.legalSeat) + '</p>' +
      '<div class="c-socials">' + c.socials.map(function (so) {
        return '<a class="btn btn-rect btn-ghost" href="' + so.url + '" target="_blank" rel="noopener">' + esc(so.name) + ' ↗</a>';
      }).join('') + '</div></div>' +
      '<form class="signup reveal" id="signupForm" novalidate>' +
      '<h3>ZAPISY NA PIERWSZY TRENING</h3>' +
      '<label>IMIĘ I NAZWISKO<input name="name" type="text" required placeholder="np. Jan Kowalski"></label>' +
      '<div class="f-row">' +
      '<label>TELEFON<input name="phone" type="tel" required placeholder="+48 ..."></label>' +
      '<label>E-MAIL<input name="email" type="email" placeholder="opcjonalnie"></label>' +
      '</div>' +
      '<label>SEKCJA<select id="f-sekcja" name="section">' +
      c.formOptions.map(function (o) { return '<option value="' + o.value + '">' + esc(o.label) + '</option>'; }).join('') +
      '</select></label>' +
      '<label>PREFEROWANY DZIEŃ<select name="day"><option value="">bez znaczenia</option>' +
      s.days.map(function (d) { return '<option>' + esc(d.day) + '</option>'; }).join('') +
      '</select></label>' +
      '<label>WIADOMOŚĆ<textarea name="msg" rows="3" placeholder="np. wiek zawodnika, doświadczenie, pytania"></textarea></label>' +
      '<button class="btn btn-rect btn-solid" type="submit">WYŚLIJ ZGŁOSZENIE</button>' +
      '<p class="form-ok" id="formOk" hidden>DZIĘKUJEMY! ZGŁOSZENIE ZAPIANE — ODEZWIEMY SIĘ TELEFONICZNIE. W PILNYCH SPRAWACH: ' + esc(c.phones[0].number) + '.</p>' +
      '</form></div>';
    var form = $('#signupForm');
    if (form) form.addEventListener('submit', function (e) {
      e.preventDefault();
      var nameIn = form.querySelector('[name="name"]');
      var phoneIn = form.querySelector('[name="phone"]');
      if (!nameIn.value.trim() || !phoneIn.value.trim()) {
        form.classList.add('shake');
        setTimeout(function () { form.classList.remove('shake'); }, 500);
        return;
      }
      $('#formOk').hidden = false;
      form.querySelector('button[type=submit]').disabled = true;
    });
  }

  /* ---------- DISCIPLINE CTA -> schedule filter ---------- */
  function discCtas() {
    document.addEventListener('click', function (e) {
      var b = e.target.closest && e.target.closest('.disc-cta');
      if (!b) return;
      var cat = b.getAttribute('data-cat');
      var f = document.querySelector('.filt[data-f="' + cat + '"]');
      if (f) f.click();
      var g = document.getElementById('grafik');
      if (g) g.scrollIntoView({ behavior: 'smooth' });
    });
  }

  /* ---------- INIT ---------- */
  function init() {
    hero(); about(); why(); disciplines(); trainers(); schedule();
    stats(); gallery(); news(); career(); contact(); discCtas();
    document.dispatchEvent(new Event('reksio:ready'));
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
