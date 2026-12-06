/* ==========================================================================
   WARSAW FIVE — GRA · logika
   Vanilla ES module. Czyta dane wyłącznie z seg/index.json (segregacja) i
   assets/data/project.json (opisy). Bez zależności, bez build-stepu.
   Sekcje strony renderują się same; gra działa w sekcji #gra.
   ========================================================================== */

const SEG = 'seg/index.json';
const PROJEKT = 'assets/data/project.json';
const KLUCZ = 'wf-gra-v1';
const SLOTY = 6;
const AKT_NAZWA = { 'akt-1': 'Akt I', 'akt-2': 'Akt II', 'akt-3': 'Akt III', 'akt-4': 'Akt IV' };
const RZYM = { 'akt-1': 'I', 'akt-2': 'II', 'akt-3': 'III', 'akt-4': 'IV' };
const KAT_NAZWA = { sceny: 'Sceny', lokacje: 'Lokacje', postaci: 'Postaci' };

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

let SEG_DATA = null;
let PROJ = null;
let stan = null;
let audio = { on: true };

/* ───────────────────────── stan ───────────────────────── */
const domyslny = () => ({
  postac: null,
  akt: 'akt-1',
  lokalizacja: null,
  zdobyte: {},
  budzet: 0,
  dzwiek: true,
  pozycja: {},
});

function wczytaj() {
  try {
    const s = JSON.parse(localStorage.getItem(KLUCZ) || '{}');
    return {
      ...domyslny(),
      ...s,
      zdobyte: s.zdobyte && typeof s.zdobyte === 'object' ? s.zdobyte : {},
      pozycja: s.pozycja && typeof s.pozycja === 'object' ? s.pozycja : {},
      budzet: Number(s.budzet) || 0,
    };
  } catch { return domyslny(); }
}

function zapisz() {
  try { localStorage.setItem(KLUCZ, JSON.stringify(stan)); } catch { /* tryb prywatny */ }
}

/* ───────────────────────── dźwięk ───────────────────────── */
let ctx = null;
function ton(czy) {
  if (!audio.on) return;
  try {
    ctx ||= new (window.AudioContext || window.webkitAudioContext)();
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(czy, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(czy * 1.6, ctx.currentTime + 0.14);
    g.gain.setValueAtTime(0.09, ctx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.24);
    osc.connect(g).connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.26);
  } catch { /* brak Web Audio */ }
}

/* ───────────────────────── dane ───────────────────────── */
function wszystkiePozycje() {
  const out = [];
  for (const [akt, dzielnice] of Object.entries(SEG_DATA.akty || {})) {
    for (const [dzielnica, kategorie] of Object.entries(dzielnice)) {
      for (const [kategoria, lista] of Object.entries(kategorie)) {
        lista.forEach((p) => out.push({ ...p, akt, dzielnica, kategoria }));
      }
    }
  }
  return out;
}

const postac = (id) => (PROJ?.characters || []).find((c) => c.id === id) || null;

/* ───────────────────────── HERO ───────────────────────── */
function initHero() {
  const slides = $$('.hero__slide');
  if (!slides.length) return;
  const dots = $('#heroDots');
  let i = 0;
  let timer = null;

  const pokaz = (n) => {
    i = (n + slides.length) % slides.length;
    slides.forEach((s, k) => s.classList.toggle('is-active', k === i));
    $$('button', dots).forEach((b, k) => b.setAttribute('aria-current', String(k === i)));
  };

  slides.forEach((_, k) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.setAttribute('aria-label', `Slajd ${k + 1}`);
    b.addEventListener('click', () => { pokaz(k); restart(); });
    dots.append(b);
  });

  const next = () => pokaz(i + 1);
  const prev = () => pokaz(i - 1);
  $('#heroNext')?.addEventListener('click', () => { next(); restart(); });
  $('#heroPrev')?.addEventListener('click', () => { prev(); restart(); });

  const restart = () => {
    clearInterval(timer);
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!reduce) timer = setInterval(next, 7000);
  };

  pokaz(0);
  restart();
}

/* ───────────────────────── POSTACIE ───────────────────────── */
function renderujPostacie() {
  const box = $('#castGrid');
  if (!box || !PROJ) return;
  const typowi = ['zosia', 'kuba'];
  const lista = [...typowi.map(postac), ...(PROJ.characters || []).filter((c) => !typowi.includes(c.id))].filter(Boolean);
  box.innerHTML = lista
    .map((c) => {
      const glow = c.id === 'zosia' || c.id === 'kuba';
      return `<button class="cast-card" type="button" data-postac="${esc(c.id)}" ${glow ? 'data-typowa="1"' : ''}>
        <span class="cast-card__district">${esc(c.district)}</span>
        <span class="cast-card__art"><img src="chars/${esc(c.slug)}-portrait-320.webp" alt="${esc(c.name)}" width="320" height="400" loading="lazy"></span>
        <span class="cast-card__body">
          <span class="cast-card__role">${esc(c.role)}</span>
          <h3>${esc(c.shortName || c.name)}</h3>
          <p class="cast-card__line">${esc(c.epithet)}</p>
        </span>
      </button>`;
    })
    .join('');
  box.addEventListener('click', (ev) => {
    const card = ev.target.closest('[data-postac]');
    if (!card) return;
    wybierzPostac(card.dataset.postac);
  });
}

function wybierzPostac(id) {
  stan.postac = id;
  zapisz();
  const c = postac(id);
  $$('#castGrid .cast-card').forEach((el) => el.setAttribute('aria-pressed', String(el.dataset.postac === id)));
  toast(`Wybrano: ${c?.shortName || id}. Otwórz grę i ruszaj w trasę.`);
  odswiezGre();
  ton(520);
}

/* ───────────────────────── LOKALIZACJE ───────────────────────── */
function renderujLokalizacje() {
  const box = $('#locGrid');
  const filt = $('#locFilter');
  if (!box || !PROJ) return;

  const dzielnice = [...new Set((PROJ.locations || []).map((l) => l.district))].sort((a, b) => a.localeCompare(b, 'pl'));
  filt.innerHTML = `<button class="chip" type="button" aria-pressed="true" data-dz="all">Wszystkie (${PROJ.locations.length})</button>` +
    dzielnice.map((d) => `<button class="chip" type="button" aria-pressed="false" data-dz="${esc(d)}">${esc(d)}</button>`).join('');

  const rysuj = (dz = 'all') => {
    const lista = (PROJ.locations || []).filter((l) => dz === 'all' || l.district === dz);
    box.innerHTML = lista
      .map((l) => {
        const plik = l.file || l.image || '';
        const baza = plik.split('/').pop().replace(/\.png$/i, '');
        const typowe = ['Praga', 'Śródmieście'].includes(l.district);
        return `<button class="loc-card" type="button" data-lok="${esc(l.id)}" ${typowe ? 'data-typowa="1"' : ''}>
          <img src="loc/${esc(baza)}-900.webp" alt="${esc(l.name)}" width="900" height="376" loading="lazy">
          <span class="loc-card__body">
            <h3>${esc(l.name)}</h3>
            <span class="loc-card__meta">${esc(l.district)}${typowe ? ' · lokalizacja gry' : ''}</span>
            <p class="loc-card__role">${esc(l.role || '')}</p>
          </span>
        </button>`;
      })
      .join('');
  };

  filt.addEventListener('click', (ev) => {
    const b = ev.target.closest('[data-dz]');
    if (!b) return;
    $$('.chip', filt).forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
    rysuj(b.dataset.dz);
  });

  box.addEventListener('click', (ev) => {
    const card = ev.target.closest('[data-lok]');
    if (!card) return;
    const lok = (PROJ.locations || []).find((l) => l.id === card.dataset.lok);
    gra.start(lok.district);
  });

  rysuj('all');
}

/* ───────────────────────── SEGREGACJA / GALERIA ───────────────────────── */
function renderujGalerie() {
  const grid = $('#galleryGrid');
  const bar = $('#galleryFilter');
  const empty = $('#galleryEmpty');
  if (!grid) return;

  // Ta sama grafika leży w kilku aktach (segregacja kopiuje plik do każdego aktu,
  // w którym występuje). W galerii pokazujemy ją raz, a w podpisie listujemy akty.
  const grupy = new Map();
  for (const p of wszystkiePozycje()) {
    const klucz = p.plik; // nazwa grafiki, np. location-praga-rooftops-night
    if (!grupy.has(klucz)) grupy.set(klucz, { ...p, akty: [p.akt], dzielnice: [p.dzielnica] });
    else {
      const g = grupy.get(klucz);
      if (!g.akty.includes(p.akt)) g.akty.push(p.akt);
      if (!g.dzielnice.includes(p.dzielnica)) g.dzielnice.push(p.dzielnica);
    }
  }
  const pozycje = [...grupy.values()].sort(
    (a, b) => a.akty[0] - b.akty[0] || a.tytul.localeCompare(b.tytul, 'pl')
  );

  const kategorie = ['wszystko', ...new Set(pozycje.map((p) => p.kategoria))];
  const licznik = (k) => (k === 'wszystko' ? pozycje.length : pozycje.filter((p) => p.kategoria === k).length);
  bar.innerHTML = kategorie
    .map(
      (k) =>
        `<button class="chip" type="button" aria-pressed="${k === 'wszystko'}" data-kat="${k}">${
          KAT_NAZWA[k] || 'Wszystko'
        } (${licznik(k)})</button>`
    )
    .join('');

  const aktyTekst = (g) =>
    g.akty.length === 1 ? AKT_NAZWA[g.akty[0]] : `Akty ${g.akty.map((a) => RZYM[a] || a).join(', ')}`;

  const rysuj = (kat = 'wszystko') => {
    const lista = pozycje.filter((p) => kat === 'wszystko' || p.kategoria === kat);
    empty.hidden = lista.length > 0;
    grid.innerHTML = lista
      .map(
        (p) => `<figure tabindex="0" data-zoom="${esc(p.webp)}" data-tytul="${esc(p.tytul)}" data-opis="${esc(
          p.opis || ''
        )}" data-akty="${esc(p.akty.join(','))}" data-dzielnica="${esc(p.dzielnice.join(','))}">
        <img src="${esc(p.webp)}" alt="${esc(p.tytul)}" loading="lazy" width="900" height="380">
        <figcaption>
          <strong>${esc(p.tytul)}</strong>
          <span>${esc(aktyTekst(p))} · ${esc(p.dzielnice.map((d) => d.replace(/-/g, ' ')).join(', '))}</span>
        </figcaption>
      </figure>`
      )
      .join('');
  };

  bar.addEventListener('click', (ev) => {
    const b = ev.target.closest('[data-kat]');
    if (!b) return;
    $$('.chip', bar).forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
    rysuj(b.dataset.kat);
  });

  grid.addEventListener('click', (ev) => {
    const fig = ev.target.closest('[data-zoom]');
    if (!fig) return;
    otworzLightbox(fig.dataset.zoom, fig.dataset.tytul, fig.dataset.opis);
  });
  grid.addEventListener('keydown', (ev) => {
    if (ev.key !== 'Enter' && ev.key !== ' ') return;
    const fig = ev.target.closest('[data-zoom]');
    if (!fig) return;
    ev.preventDefault();
    otworzLightbox(fig.dataset.zoom, fig.dataset.tytul, fig.dataset.opis);
  });

  rysuj('wszystko');
}

/* ───────────────────────── AKTY / SCENY ───────────────────────── */
function renderujAkty() {
  const box = $('#actsGrid');
  const rows = $('#sceneRows');
  if (!box || !SEG_DATA) return;

  box.innerHTML = Object.entries(SEG_DATA.akty)
    .map(([akt, dzielnice]) => {
      const wszystkie = Object.values(dzielnice).flatMap((k) => Object.values(k).flat());
      const unikalne = wszystkie.filter((p, i, a) => a.findIndex((o) => o.plik === p.plik) === i);
      const zajawki = unikalne.slice(0, 3);
      return `<article class="act-card">
        <h3>${AKT_NAZWA[akt]}</h3>
        <span class="act-card__count">${unikalne.length} pozycji · ${Object.keys(dzielnice).length} dzielnic</span>
        <ul>${zajawki.map((p) => `<li><img src="${esc(p.webp)}" alt="" loading="lazy"><span>${esc(p.tytul)}</span></li>`).join('')}</ul>
      </article>`;
    })
    .join('');

  // sceny sortujemy po nazwie pliku (scene-01…scene-12), bo akty w JSON nie są w kolejności numerów
  const sceny = wszystkiePozycje()
    .filter((p) => p.kategoria === 'sceny')
    .sort((a, b) => a.plik.localeCompare(b.plik));
  rows.innerHTML = sceny
    .map(
      (p) => `<button class="scene-row" type="button" data-zoom="${esc(p.webp)}" data-tytul="${esc(p.tytul)}" data-opis="${esc(p.opis || '')}">
      <img src="${esc(p.webp)}" alt="" loading="lazy">
      <span><strong>${esc(p.tytul)}</strong><span>${esc(p.dzielnica.replace(/-/g, ' '))}</span></span>
      <span class="scene-row__act">${AKT_NAZWA[p.akt]}</span>
    </button>`
    )
    .join('');

  rows.addEventListener('click', (ev) => {
    const row = ev.target.closest('[data-zoom]');
    if (!row) return;
    otworzLightbox(row.dataset.zoom, row.dataset.tytul, row.dataset.opis);
  });
}

/* ───────────────────────── LIGHTBOX ───────────────────────── */
function otworzLightbox(src, tytul, opis) {
  const lb = $('#lightbox');
  if (!lb) return;
  $('#lbImg').src = src;
  $('#lbImg').alt = tytul;
  $('#lbTitle').textContent = tytul;
  $('#lbCaption').textContent = opis;
  lb.hidden = false;
  document.body.classList.add('is-locked');
  $('#lbClose').focus();
}

function zamknijLightbox() {
  const lb = $('#lightbox');
  if (!lb || lb.hidden) return;
  lb.hidden = true;
  document.body.classList.remove('is-locked');
}

/* ───────────────────────── TOAST ───────────────────────── */
let tTimer = null;
function toast(t) {
  const el = $('#toast');
  if (!el) return;
  el.textContent = t;
  el.hidden = false;
  clearTimeout(tTimer);
  tTimer = setTimeout(() => { el.hidden = true; }, 2600);
}

/* ───────────────────────── GRA ───────────────────────── */
const gra = {
  scena: null,

  /** Zbiera dostępne pokoje: Praga i Śródmieście mają pierwszeństwo. */
  pokoje() {
    if (!PROJ) return [];
    const priorytet = ['Praga', 'Śródmieście'];
    const typowe = (PROJ.locations || []).filter((l) => priorytet.includes(l.district));
    // po równo z obu dzielnic — inaczej 7 lokacji Pragi wypycha całe Śródmieście z planszy
    const naDzielnice = Math.max(1, Math.floor(8 / priorytet.length));
    const wybrane = [];
    for (const d of priorytet) wybrane.push(...typowe.filter((l) => l.district === d).slice(0, naDzielnice));
    for (const l of typowe) if (wybrane.length < 8 && !wybrane.includes(l)) wybrane.push(l);
    const lista = wybrane.length ? wybrane : (PROJ.locations || []).slice(0, 8);
    return lista.slice(0, 8).map((l) => {
      const plik = l.file || l.image || '';
      const baza = plik.split('/').pop().replace(/\.png$/i, '');
      return { id: l.id, nazwa: l.name, dzielnica: l.district, tlo: `loc/${baza}.webp`, role: l.role || '' };
    });
  },

  start(lokalizacja) {
    if (!stan.postac) {
      toast('Najpierw wybierz bohatera — Zosię albo Kubę.');
      document.getElementById('postacie')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      return;
    }
    const lista = this.pokoje();
    const cel = lista.find((p) => p.dzielnica === lokalizacja) || lista[0];
    if (!cel) return;
    this.wejdz(cel.id);
    document.getElementById('gra')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  },

  wejdz(id) {
    const pokoje = this.pokoje();
    const pok = pokoje.find((p) => p.id === id) || pokoje[0];
    if (!pok) return;
    this.scena = pok;
    stan.lokalizacja = pok.id;
    zapisz();

    const bg = $('#graBg');
    bg.src = pok.tlo;
    bg.alt = `${pok.nazwa} — ${pok.dzielnica}`;
    bg.classList.remove('game__bg--fade');
    void bg.offsetWidth;
    bg.classList.add('game__bg--fade');

    $('#graTytul').textContent = pok.nazwa;
    $('#graDzielnica').textContent = pok.dzielnica;

    this.renderHotspoty(pok);
    this.renderWyjscia(pok);
    this.renderPlecak();
    this.renderPostac();
    this.aktualizujBudzet();
    $('#graStart')?.setAttribute('hidden', '');
  },

  /** Obiekty do zdobycia: sceny + postacie z tej dzielnicy (akt bieżący). */
  przedmioty(pok) {
    const akt = stan.akt || 'akt-1';
    const dzielniceAktu = SEG_DATA.akty[akt] || {};
    const kluczDziel = Object.keys(dzielniceAktu).find((d) =>
      pok.dzielnica.toLowerCase().replace(/[^a-z]/g, '').startsWith(d.replace(/-/g, '').slice(0, 5))
    ) || Object.keys(dzielniceAktu)[0];
    const grupa = dzielniceAktu[kluczDziel] || {};
    const lista = [...(grupa.sceny || []), ...(grupa.lokacje || []).slice(0, 2), ...(grupa.postaci || [])];
    return lista.slice(0, 5).map((p, i) => ({
      id: `${pok.id}-${p.plik}`,
      nazwa: p.tytul,
      obraz: p.webp,
      x: 20 + ((i * 17) % 60),
      y: 34 + ((i * 11) % 30),
      cena: 1200 + i * 850,
    }));
  },

  renderHotspoty(pok) {
    const box = $('#graSpots');
    if (!box) return;
    box.innerHTML = '';
    this.przedmioty(pok).forEach((p) => {
      const zdobyty = Boolean(stan.zdobyte[p.id]);
      const b = document.createElement('button');
      b.type = 'button';
      b.className = `spot${zdobyty ? ' spot--taken' : ''}`;
      b.style.left = `${p.x}%`;
      b.style.top = `${p.y}%`;
      b.title = `${p.nazwa} · ${p.cena} zł`;
      b.setAttribute('aria-label', `Zdobądź: ${p.nazwa}, ${p.cena} zł`);
      b.textContent = '✚';
      b.addEventListener('click', () => this.zdobadz(p));
      box.append(b);
    });
  },

  zdobadz(p) {
    const wybrane = this.wybrany();
    stan.zdobyte[wybrane] = p.id;
    stan.zdobyte[`${wybrane}:nazwa`] = p.nazwa;
    stan.zdobyte[`${wybrane}:cena`] = p.cena;
    stan.zdobyte[`${wybrane}:obraz`] = p.obraz;
    zapisz();
    this.renderPlecak();
    this.renderHotspoty(this.scena);
    this.aktualizujBudzet();
    ton(700);
    toast(`Do teczki: ${p.nazwa} (+${p.cena} zł)`);
    this.pokazDymek(p.nazwa);
  },

  wybrany() {
    const zajete = Array.from({ length: SLOTY }, (_, i) => stan.zdobyte[i]).filter(Boolean);
    const wolny = Array.from({ length: SLOTY }).findIndex((_, i) => !stan.zdobyte[i]);
    return wolny === -1 ? 0 : wolny;
  },

  renderPlecak() {
    const box = $('#graBag');
    if (!box) return;
    box.innerHTML = '';
    for (let i = 0; i < SLOTY; i += 1) {
      const nazwa = stan.zdobyte[`${i}:nazwa`];
      const b = document.createElement('button');
      b.type = 'button';
      b.className = `slot${nazwa ? ' slot--full' : ''}`;
      if (nazwa) {
        b.title = `${nazwa} · ${stan.zdobyte[`${i}:cena`]} zł`;
        b.innerHTML = `<span aria-hidden="true">${esc(nazwa).slice(0, 2).toUpperCase()}</span>`;
        b.setAttribute('aria-label', nazwa);
        b.addEventListener('click', () => {
          delete stan.zdobyte[i];
          delete stan.zdobyte[`${i}:nazwa`];
          delete stan.zdobyte[`${i}:cena`];
          delete stan.zdobyte[`${i}:obraz`];
          zapisz();
          this.renderPlecak();
          this.renderHotspoty(this.scena);
          this.aktualizujBudzet();
          toast('Odłożono z teczki.');
        });
      } else {
        b.disabled = true;
        b.setAttribute('aria-label', 'Wolne miejsce');
        b.textContent = '·';
      }
      box.append(b);
    }
  },

  aktualizujBudzet() {
    const suma = Array.from({ length: SLOTY }, (_, i) => Number(stan.zdobyte[`${i}:cena`]) || 0).reduce((a, b) => a + b, 0);
    stan.budzet = suma;
    zapisz();
    const el = $('#graBudzet');
    if (el) el.textContent = `${suma.toLocaleString('pl-PL')} zł`;
    const bar = $('#graBudzetBar');
    if (bar) {
      const cel = 12000;
      const procent = Math.min(100, Math.round((suma / cel) * 100));
      bar.style.width = `${procent}%`;
      bar.parentElement.parentElement.classList.toggle('wallet--low', procent < 25);
    }
    const postep = $('#graPostep');
    if (postep) postep.textContent = `${Object.keys(stan.zdobyte).filter((k) => !k.includes(':')).length} / ${SLOTY}`;
  },

  renderWyjscia(pok) {
    const box = $('#graExits');
    if (!box) return;
    const pokoje = this.pokoje();
    const sasiednie = pokoje.filter((p) => p.id !== pok.id).slice(0, 3);
    box.innerHTML = sasiednie
      .map((p) => `<button class="exit-btn" type="button" data-idz="${esc(p.id)}">→ ${esc(p.nazwa)}</button>`)
      .join('');
    box.onclick = (ev) => {
      const b = ev.target.closest('[data-idz]');
      if (b) { this.idzDo(b.dataset.idz); ton(300); }
    };
  },

  idzDo(id) {
    const pok = this.pokoje().find((p) => p.id === id);
    if (!pok) return;
    this.wejdz(id);
    this.pokazDymek(`${pok.nazwa}`);
  },

  renderPostac() {
    const img = $('#graPostac');
    const box = $('#graPlayer');
    if (!img || !box) return;
    const c = postac(stan.postac);
    box.classList.toggle('player--away', !c);
    img.src = c ? `chars/${c.slug}-portrait-320.webp` : 'chars/zosia-wisniewska-portrait-320.webp';
    img.alt = c ? `${c.name} w grze` : '';
    const x = Number(stan.pozycja[stan.lokalizacja] ?? 18);
    box.style.left = `${x}%`;
  },

  pokazDymek(tekst) {
    const b = $('#graDymek');
    if (!b || !tekst) return;
    b.textContent = tekst;
    b.hidden = false;
    clearTimeout(this._dymek);
    this._dymek = setTimeout(() => { b.hidden = true; }, 2400);
  },

  idzDoPozycji(procent) {
    if (!this.scena) return;
    const x = Math.max(8, Math.min(92, procent));
    stan.pozycja[this.scena.id] = x;
    zapisz();
    const box = $('#graPlayer');
    box.style.left = `${x}%`;
    box.classList.remove('player--walk');
    void box.offsetWidth;
    box.classList.add('player--walk');
    setTimeout(() => box.classList.remove('player--walk'), 600);
  },
};

/* sterowanie: przeciąganie + dotknięcie podłogi + strzałki */
function initSterowanie() {
  const box = $('#graPlayer');
  const stage = $('#graStage');
  if (!box || !stage) return;

  let ciagnie = false;
  let startX = 0;
  let startPoz = 18;
  let szer = 1;

  const poz = () => Number(stan.pozycja[stan.lokalizacja] ?? 18);

  const down = (ev) => {
    if (ev.button !== undefined && ev.button !== 0) return;
    ciagnie = true;
    startX = ev.clientX;
    startPoz = poz();
    szer = stage.getBoundingClientRect().width || 1;
    box.classList.add('player--drag');
    box.setPointerCapture?.(ev.pointerId);
    ev.preventDefault();
  };
  const move = (ev) => {
    if (!ciagnie) return;
    gra.idzDoPozycji(startPoz + ((ev.clientX - startX) / szer) * 100);
  };
  const up = (ev) => {
    if (!ciagnie) return;
    ciagnie = false;
    box.classList.remove('player--drag');
    box.releasePointerCapture?.(ev.pointerId);
  };
  box.addEventListener('pointerdown', down);
  box.addEventListener('pointermove', move);
  box.addEventListener('pointerup', up);
  box.addEventListener('pointercancel', up);
  // dotknięcie samej postaci — kwestia bohatera
  box.addEventListener('click', () => {
    const c = postac(stan.postac);
    if (c) gra.pokazDymek(c.epithet);
    ton(440);
  });

  $('#graFloor')?.addEventListener('pointerdown', (ev) => {
    const r = stage.getBoundingClientRect();
    gra.idzDoPozycji(((ev.clientX - r.left) / (r.width || 1)) * 100);
  });

  document.addEventListener('keydown', (ev) => {
    if ($('#gra')?.getBoundingClientRect().height === 0) return;
    if (ev.key === 'ArrowLeft') { ev.preventDefault(); gra.idzDoPozycji(poz() - 9); }
    if (ev.key === 'ArrowRight') { ev.preventDefault(); gra.idzDoPozycji(poz() + 9); }
    if (ev.key === 'Escape') zamknijLightbox();
  });
}

function odswiezGre() {
  if (!SEG_DATA) return;
  if (!stan.lokalizacja) {
    const lista = gra.pokoje();
    if (lista[0]) gra.wejdz(lista[0].id);
    return;
  }
  gra.wejdz(stan.lokalizacja);
}

function initGra() {
  const pokoje = gra.pokoje();
  const uruchom = () => {
    if (!stan.postac) { wybierzPostac('zosia'); toast('Startujemy z Zosią — bohatera zmienisz wyżej.'); }
    const cel = stan.lokalizacja ? pokoje.find((p) => p.id === stan.lokalizacja) : null;
    gra.start(cel ? cel.dzielnica : 'Praga');
  };
  $('#graStartBtn')?.addEventListener('click', uruchom);
  $('#graStartInline')?.addEventListener('click', uruchom);
  $('#graReset')?.addEventListener('click', () => {
    stan.zdobyte = {};
    stan.budzet = 0;
    stan.pozycja = {};
    zapisz();
    gra.renderPlecak();
    gra.aktualizujBudzet();
    gra.renderHotspoty(gra.scena);
    gra.renderPostac();
    toast('Nowa teczka — liczymy od zera.');
  });
  $('#graAkt')?.addEventListener('change', (ev) => {
    stan.akt = ev.target.value;
    zapisz();
    if (gra.scena) gra.renderHotspoty(gra.scena);
  });
  $('#lbClose')?.addEventListener('click', zamknijLightbox);
  $('#lightbox')?.addEventListener('click', (ev) => { if (ev.target.id === 'lightbox') zamknijLightbox(); });
  $('#btnDzwiek')?.addEventListener('click', (ev) => {
    audio.on = !audio.on;
    stan.dzwiek = audio.on;
    zapisz();
    ev.currentTarget.setAttribute('aria-pressed', String(audio.on));
    ev.currentTarget.textContent = audio.on ? '♪' : '✕';
  });
}

/* ───────────────────────── start ───────────────────────── */
async function start() {
  stan = wczytaj();
  audio.on = stan.dzwiek !== false;
  try {
    const [seg, proj] = await Promise.all([
      fetch(SEG, { cache: 'no-cache' }).then((r) => (r.ok ? r.json() : null)),
      fetch(PROJEKT, { cache: 'no-cache' }).then((r) => (r.ok ? r.json() : null)),
    ]);
    SEG_DATA = seg;
    PROJ = proj;
  } catch (e) {
    console.warn('Nie udało się wczytać danych gry:', e?.message);
  }

  initHero();
  if (PROJ) {
    renderujPostacie();
    renderujLokalizacje();
  }
  if (SEG_DATA) {
    renderujAkty();
    renderujGalerie();
    initGra();
    initSterowanie();
    odswiezGre();
    const liczba = wszystkiePozycje().filter((p, i, a) => a.findIndex((o) => o.plik === p.plik) === i).length;
    const badge = $('#artCount');
    if (badge) badge.textContent = String(liczba);
    $('#graLiczba') && ($('#graLiczba').textContent = String(gra.pokoje().length));
  }
  const btn = $('#btnDzwiek');
  if (btn) {
    btn.setAttribute('aria-pressed', String(audio.on));
    btn.textContent = audio.on ? '♪' : '✕';
  }
  $('#year') && ($('#year').textContent = String(new Date().getFullYear()));
}

if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
else start();

/* do testów */
window.WF_GRA = { gra, get stan() { return stan; }, get dane() { return SEG_DATA; } };
