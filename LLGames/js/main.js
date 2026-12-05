// main.js — start gry, router widoków, plecak, zapis stanu w localStorage
import { CHR, EMO, chrGlow, KWESTIE } from './chr.js';
import { ITM, itmIkona } from './itm.js';
import { RMS, WYJSCIA, rms } from './rms.js';
import { OBSZARY, OBSZAR_MAP, obszarDlaPomieszczenia } from './wld.js';

const KLUCZ = 'llgames-stan-v1';
const SLOTY = 5;
const DZWIEKI = ['tap', 'pop', 'door', 'happy', 'step', 'splash', 'take', 'drop'];

const $ = (sel) => document.querySelector(sel);
const $$ = (sel) => Array.from(document.querySelectorAll(sel));

/* ───────────────────────────── stan */
const domyslny = () => ({
  postac: null,
  emo: 'radosc',
  pokoj: null,
  plecak: [],
  wybrany: null,
  dzwiek: true,
  odwiedzone: [],
  poz: {},
});

function wczytaj() {
  try {
    const s = JSON.parse(localStorage.getItem(KLUCZ) || '{}');
    return {
      ...domyslny(),
      ...s,
      plecak: Array.isArray(s.plecak) ? s.plecak.slice(0, SLOTY) : [],
      poz: s.poz && typeof s.poz === 'object' ? s.poz : {},
    };
  } catch {
    return domyslny();
  }
}

let stan = wczytaj();

function zapisz() {
  try {
    localStorage.setItem(KLUCZ, JSON.stringify(stan));
  } catch {
    /* prywatny tryb przeglądarki — gra działa dalej bez zapisu */
  }
}

/* ───────────────────────────── dźwięk */
const audio = { gra: false, mute: !stan.dzwiek };

function grajDzwiek(nazwa) {
  if (audio.mute || typeof Audio === 'undefined') return;
  const nazwaCzysta = DZWIEKI.includes(nazwa) ? nazwa : 'tap';
  const el = new Audio(`./snd/${nazwaCzysta}.wav`);
  el.volume = 0.6;
  el.play().catch(() => {});
}

function dzwiekPostaci() {
  if (audio.mute) return;
  const c = CHR[stan.postac];
  if (!c) return grajDzwiek('tap');
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(c.glos, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(c.glos * 1.5, ctx.currentTime + 0.16);
    gain.gain.setValueAtTime(0.14, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.26);
    osc.connect(gain).connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.28);
  } catch {
    /* brak Web Audio — cisza */
  }
}

/* ───────────────────────────── toast + iskry */
let toastTimer = null;
function toast(tekst) {
  const el = $('#toast');
  el.textContent = tekst;
  el.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { el.hidden = true; }, 2600);
}

const KOLORY = ['#FF6FB5', '#3DD6C4', '#FFD447', '#9B6BFF', '#FF9147', '#7BE07F'];
function iskry(x, y, ile = 12) {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const box = $('#sparkles');
  for (let i = 0; i < ile; i += 1) {
    const s = document.createElement('i');
    s.className = 'spark';
    const dx = (Math.random() - 0.5) * 220;
    const dy = (Math.random() - 0.5) * 220;
    s.style.cssText = `left:${x}px;top:${y}px;background:${KOLORY[i % KOLORY.length]};--dx:${dx}px;--dy:${dy}px;`;
    box.append(s);
    setTimeout(() => s.remove(), 900);
  }
}

/* ───────────────────────────── postacie w hero */
function renderujPostacie() {
  const grid = $('#charsGrid');
  grid.innerHTML = '';
  Object.values(CHR).forEach((c) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'char';
    b.setAttribute('aria-pressed', String(stan.postac === c.id));
    b.style.setProperty('--tlo', c.tlo);
    b.innerHTML = `
      <span class="char__pick" aria-hidden="true">✓</span>
      <span class="char__ring"><img src="${chrGlow(c.id, 'radosc')}" alt="${c.imi}" width="140" height="140" /></span>
      <span class="char__name">${c.imi}</span>
      <span class="char__desc">${c.opis}</span>
      <span class="char__wear">😊 ${EMO.length} emocje · ${c.ubrania.length} stroje</span>`;
    b.addEventListener('click', () => wybierzPostac(c.id));
    grid.append(b);
  });
  $('#charHint').textContent = stan.postac
    ? `Postać: ${CHR[stan.postac].imi} — dotknij „Zaczynamy”, żeby wejść do świata.`
    : 'Postać: jeszcze nie wybrana.';
}

function wybierzPostac(id) {
  stan.postac = id;
  stan.emo = 'radosc';
  zapisz();
  $$('.char').forEach((el, i) => el.setAttribute('aria-pressed', String(Object.keys(CHR)[i] === id)));
  $('#charHint').textContent = `Postać: ${CHR[id].imi}. Świetny wybór!`;
  dzwiekPostaci();
  toast(`${CHR[id].imi} wchodzi do gry!`);
}

/* ───────────────────────────── świat i galeria */
function renderujSwiat() {
  const grid = $('#areasGrid');
  grid.innerHTML = '';
  OBSZARY.forEach((o) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'area';
    b.style.setProperty('--kolor', o.kolor);
    b.innerHTML = `
      <div class="area__bar"></div>
      <div class="area__top"><span class="area__emoji" aria-hidden="true">${o.emoji}</span><span class="area__name">${o.nazwa}</span></div>
      <p class="area__desc">${o.opis}</p>
      <div class="area__rooms">${o.pomieszczenia.map((p) => `<span>${rms(p).nazwa}</span>`).join('')}</div>`;
    b.addEventListener('click', () => {
      otworzPokoj(o.pomieszczenia[0]);
      if (!stan.postac) toast('Możesz zwiedzać sam. Wybierz postać, żeby ktoś Ci towarzyszył.');
    });
    grid.append(b);
  });
}

function renderujGalerie() {
  const grid = $('#galleryGrid');
  grid.innerHTML = '';
  Object.entries(RMS).forEach(([id, r]) => {
    const o = OBSZAR_MAP[r.obszar] || obszarDlaPomieszczenia(id);
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'thumb';
    b.innerHTML = `
      <img src="${r.tlo}" alt="${r.nazwa} — widok pomieszczenia" loading="lazy" width="1600" height="1000" />
      <span class="thumb__cap"><strong>${r.nazwa}</strong><span>${o.emoji} ${o.nazwa}</span></span>`;
    b.addEventListener('click', () => otworzPokoj(id));
    grid.append(b);
  });
}

/* ───────────────────────────── sterowanie postacią */
const POZ_MIN = 8;
const POZ_MAX = 92;

function pozPostaci(id = stan.pokoj) {
  const x = id ? stan.poz?.[id] : null;
  return typeof x === 'number' && Number.isFinite(x) ? x : 18;
}

function ustawPoz(id, x, { anim = true } = {}) {
  const wartosc = Math.max(POZ_MIN, Math.min(POZ_MAX, x));
  if (!stan.poz) stan.poz = {};
  stan.poz[id] = wartosc;
  const box = $('#roomChar');
  if (!box) return wartosc;
  if (!anim) box.classList.add('room__char--drag');
  box.style.left = `${wartosc}%`;
  if (!anim) {
    const off = window.requestAnimationFrame || ((fn) => setTimeout(fn, 16));
    off(() => box.classList.remove('room__char--drag'));
  }
  zapisz();
  return wartosc;
}

function krokDzwiek() {
  grajDzwiek('step');
}

function idzDo(x, { mow = false } = {}) {
  if (!stan.pokoj) return;
  const box = $('#roomChar');
  const cel = Math.max(POZ_MIN, Math.min(POZ_MAX, x));
  const roznica = Math.abs(cel - pozPostaci(stan.pokoj));
  ustawPoz(stan.pokoj, cel);
  box.classList.remove('room__char--walk');
  void box.offsetWidth; // restart animacji
  box.classList.add('room__char--walk');
  setTimeout(() => box.classList.remove('room__char--walk'), 620);
  if (roznica > 4) krokDzwiek();
  if (mow && stan.postac) {
    const k = KWESTIE[stan.postac];
    if (k) powiedz(k[Math.floor(Math.random() * k.length)]);
  }
}

function przesunPostac(kierunek) {
  if (!stan.pokoj) return;
  idzDo(pozPostaci(stan.pokoj) + kierunek * 9);
}

// przeciąganie postaci palcem / myszką
function wlaczPrzeciaganie() {
  const box = $('#roomChar');
  const stage = document.querySelector('.room__stage');
  if (!box || !stage) return;

  let ciagnie = false;
  let startX = 0;
  let startPoz = 0;
  let ruch = 0;
  let szerokosc = 1;

  const punkt = (ev) => (ev.touches && ev.touches[0] ? ev.touches[0] : ev);

  const down = (ev) => {
    if (ev.button !== undefined && ev.button !== 0) return;
    ciagnie = true;
    ruch = 0;
    startX = punkt(ev).clientX;
    startPoz = pozPostaci(stan.pokoj);
    szerokosc = stage.getBoundingClientRect().width || 1;
    box.classList.add('room__char--drag');
    box.setPointerCapture?.(ev.pointerId);
    ev.preventDefault();
  };

  const move = (ev) => {
    if (!ciagnie) return;
    const dx = punkt(ev).clientX - startX;
    ruch = Math.max(ruch, Math.abs(dx));
    const procent = startPoz + (dx / szerokosc) * 100;
    ustawPoz(stan.pokoj, procent, { anim: false });
    ev.preventDefault();
  };

  const up = (ev) => {
    if (!ciagnie) return;
    ciagnie = false;
    box.classList.remove('room__char--drag');
    box.releasePointerCapture?.(ev.pointerId);
    if (ruch < 6) {
      // to było dotknięcie, nie przeciąganie
      idzDo(pozPostaci(stan.pokoj), { mow: true });
      dzwiekPostaci();
    } else {
      krokDzwiek();
      const r = box.getBoundingClientRect();
      iskry(r.left + r.width / 2, r.bottom - 10, 8);
    }
    // zapisz pozycję w momencie puszczenia
    ustawPoz(stan.pokoj, pozPostaci(stan.pokoj));
  };

  box.addEventListener('pointerdown', down);
  box.addEventListener('pointermove', move);
  box.addEventListener('pointerup', up);
  box.addEventListener('pointercancel', up);
  box.addEventListener('touchstart', (ev) => { if (!window.PointerEvent) down(ev); }, { passive: false });
  box.addEventListener('touchmove', (ev) => { if (!window.PointerEvent) move(ev); }, { passive: false });
  box.addEventListener('touchend', (ev) => { if (!window.PointerEvent) up(ev); }, { passive: false });

  // dotknięcie podłogi = podejdź tam
  const floor = $('#roomFloor');
  floor?.addEventListener('pointerdown', (ev) => {
    const rect = stage.getBoundingClientRect();
    const x = ((ev.clientX - rect.left) / (rect.width || 1)) * 100;
    idzDo(x, { mow: Math.random() > 0.7 });
    iskry(ev.clientX, ev.clientY, 6);
  });

  // klawiatura: strzałki prowadzą postać
  document.addEventListener('keydown', (ev) => {
    if ($('#room').hidden) return;
    if (ev.key === 'ArrowLeft' || ev.key === 'ArrowRight') {
      ev.preventDefault();
      przesunPostac(ev.key === 'ArrowLeft' ? -1 : 1);
    }
  });

  // dotknięcie samej postaci (klawiatura / klawisz Enter)
  box.addEventListener('keydown', (ev) => {
    if (ev.key === 'Enter' || ev.key === ' ') {
      ev.preventDefault();
      idzDo(pozPostaci(stan.pokoj), { mow: true });
      dzwiekPostaci();
    }
  });
}

/* ───────────────────────────── widok pomieszczenia */
let poprzedniFocus = null;

function otworzPokoj(id) {
  const r = rms(id);
  const o = OBSZAR_MAP[r.obszar] || obszarDlaPomieszczenia(id);
  poprzedniFocus = document.activeElement;

  stan.pokoj = id;
  if (!stan.odwiedzone.includes(id)) stan.odwiedzone.push(id);
  zapisz();

  $('#roomBg').src = r.tlo;
  $('#roomBg').alt = `Wnętrze: ${r.nazwa}`;
  $('#roomName').textContent = r.nazwa;
  $('#roomArea').textContent = `${o.emoji} ${o.nazwa}`;

  renderujHotspoty(r);
  renderujWyjscia(id);
  renderujPlecak();
  renderujPostacWPokoju();
  ustawPoz(id, pozPostaci(id), { anim: false });

  const box = $('#room');
  box.hidden = false;
  document.body.classList.add('room-open');
  $('#btnBack').focus();

  const hint = $('#roomHint');
  hint.classList.remove('room__hint--hide');
  setTimeout(() => hint.classList.add('room__hint--hide'), 4200);
  grajDzwiek('door');
}

function zamknijPokoj() {
  $('#room').hidden = true;
  document.body.classList.remove('room-open');
  stan.pokoj = null;
  zapisz();
  if (poprzedniFocus && poprzedniFocus.focus) poprzedniFocus.focus();
}

function renderujHotspoty(r) {
  const box = $('#roomHotspots');
  box.innerHTML = '';
  r.hotspoty.forEach((h) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'hotspot';
    b.style.left = `${h.x + h.w / 2}%`;
    b.style.top = `${h.y + h.w / 2}%`;
    b.style.setProperty('--w', `${h.w}%`);
    b.dataset.hotspot = h.id;
    b.setAttribute('aria-label', h.etykieta);
    b.title = h.etykieta;
    b.innerHTML = `<img src="${itmIkona(ITM[h.ikona] ? h.ikona : 'talerz')}" alt="" width="128" height="128" />`;
    b.addEventListener('click', () => {
      idzDo(h.x + h.w / 2 - 4);
      // reakcja dopiero po krótkim kroku — element bierzemy z DOM, nie z eventu (bezpieczne po przejściu do innego pokoju)
      setTimeout(() => {
        const el = document.querySelector(`#roomHotspots [data-hotspot="${h.id}"]`);
        if (el) uzyjHotspotu(h, el);
      }, 140);
    });
    box.append(b);
  });
}

function renderujWyjscia(id) {
  const box = $('#exits');
  box.innerHTML = '';
  (WYJSCIA[id] || []).forEach((cel) => {
    const r = rms(cel);
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'exit';
    b.innerHTML = `→ ${r.nazwa}`;
    b.setAttribute('aria-label', `Przejdź do: ${r.nazwa}`);
    b.addEventListener('click', () => otworzPokoj(cel));
    box.append(b);
  });
  if (!(WYJSCIA[id] || []).length) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'exit';
    b.textContent = '← Wróć na start';
    b.addEventListener('click', zamknijPokoj);
    box.append(b);
  }
}

function renderujPostacWPokoju() {
  const box = $('#roomChar');
  const img = $('#roomCharImg');
  const say = $('#roomSay');
  say.hidden = true;

  box.classList.remove('room__char--away');
  if (!stan.postac) {
    box.classList.add('room__char--away');
    img.src = chrGlow('mila', stan.emo);
    img.alt = '';
    return;
  }

  const c = CHR[stan.postac];
  img.src = chrGlow(c.id, stan.emo);
  img.alt = `${c.imi} — ${stan.emo}`;
  box.style.opacity = '1';
  box.classList.add('room__char--walk');
  setTimeout(() => box.classList.remove('room__char--walk'), 600);
}

function powiedz(tekst) {
  const say = $('#roomSay');
  if (!say || !tekst) return;
  // dymek ląduje nad aktualną pozycją postaci
  const box = $('#roomChar');
  if (box) say.style.left = `${box.style.left || '18%'}`;
  say.textContent = tekst;
  say.hidden = false;
  clearTimeout(powiedz._t);
  powiedz._t = setTimeout(() => { say.hidden = true; }, 2800);
}

function uzyjHotspotu(h, el) {
  const rect = el ? el.getBoundingClientRect() : null;
  if (rect) iskry(rect.left + rect.width / 2, rect.top + rect.height / 2);

  // 1) użycie wybranego przedmiotu z plecaka
  if (stan.wybrany) {
    const it = ITM[stan.wybrany];
    toast(`${it.nazwa}: ${it.zdanie}`);
    grajDzwiek(it.dzwiek);
    powiedz(it.zdanie);
    stan.emo = 'smiech';
    renderujPostacWPokoju();
    stan.wybrany = null;
    zapisz();
    renderujPlecak();
    setTimeout(() => { stan.emo = 'radosc'; if (stan.pokoj) renderujPostacWPokoju(); }, 2200);
    return;
  }

  // 2) hotspot coś chowa
  if (h.przedmiot && ITM[h.przedmiot]) {
    if (stan.plecak.length < SLOTY && !stan.plecak.includes(h.przedmiot)) {
      stan.plecak.push(h.przedmiot);
      stan.wybrany = h.przedmiot;
      zapisz();
      renderujPlecak();
      el?.classList.add('hotspot--used');
      grajDzwiek(h.dzwiek || 'take');
      toast(`Do plecaka trafia: ${ITM[h.przedmiot].nazwa}`);
      powiedz(ITM[h.przedmiot].zdanie);
      stan.emo = 'zdziwienie';
      renderujPostacWPokoju();
      setTimeout(() => { stan.emo = 'radosc'; if (stan.pokoj) renderujPostacWPokoju(); }, 1600);
      return;
    }
    if (stan.plecak.includes(h.przedmiot)) {
      grajDzwiek('tap');
      toast(`Masz już ${ITM[h.przedmiot].nazwa} w plecaku.`);
      return;
    }
  }

  // 3) zwykła reakcja
  grajDzwiek(h.dzwiek || 'tap');
  const tekst = h.tekst || `${h.etykieta}: coś tu się dzieje!`;
  toast(tekst);
  powiedz(tekst);
  if (stan.postac) {
    const k = KWESTIE[stan.postac];
    if (k) powiedz(k[Math.floor(Math.random() * k.length)]);
  }
  dzwiekPostaci();
}

/* ───────────────────────────── plecak */
function renderujPlecak() {
  const box = $('#bagSlots');
  box.innerHTML = '';
  for (let i = 0; i < SLOTY; i += 1) {
    const id = stan.plecak[i];
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'slot' + (id ? ' slot--full' : '') + (id && id === stan.wybrany ? ' slot--active' : '');
    if (id) {
      b.innerHTML = `<img src="${itmIkona(id)}" alt="${ITM[id].nazwa}" width="56" height="56" />`;
      b.setAttribute('aria-label', `Użyj: ${ITM[id].nazwa}`);
      b.title = ITM[id].nazwa;
      b.addEventListener('click', () => {
        stan.wybrany = stan.wybrany === id ? null : id;
        zapisz();
        renderujPlecak();
        grajDzwiek('take');
        toast(stan.wybrany ? `Wybrano ${ITM[id].nazwa}. Kliknij hotspot, żeby jej użyć.` : 'Odłożono przedmiot.');
      });
    } else {
      b.setAttribute('aria-label', 'Wolne miejsce w plecaku');
    }
    box.append(b);
  }
}

/* ───────────────────────────── ustawienia */
function ustawDzwiek(wl) {
  stan.dzwiek = wl;
  audio.mute = !wl;
  zapisz();
  const btn = $('#btnSound');
  btn.setAttribute('aria-pressed', String(wl));
  btn.setAttribute('aria-label', wl ? 'Wyłącz dźwięk' : 'Włącz dźwięk');
  btn.querySelector('img').src = wl ? './ui/sound.svg' : './ui/mute.svg';
  if (wl) grajDzwiek('tap');
}

function pelnyEkran() {
  const el = document.documentElement;
  if (!document.fullscreenElement) {
    (el.requestFullscreen || el.webkitRequestFullscreen || (() => {})).call(el);
  } else {
    document.exitFullscreen?.();
  }
}

/* ───────────────────────────── start
 */
function start() {
  $('#rok').textContent = String(new Date().getFullYear());
  renderujPostacie();
  renderujSwiat();
  renderujGalerie();
  ustawDzwiek(stan.dzwiek);

  $('#btnSound').addEventListener('click', () => ustawDzwiek(!stan.dzwiek));
  $('#btnFull').addEventListener('click', pelnyEkran);
  $('#btnBack').addEventListener('click', zamknijPokoj);

  $('#btnStart').addEventListener('click', () => {
    if (!stan.postac) {
      $('#postacie').scrollIntoView({ behavior: 'smooth', block: 'center' });
      toast('Najpierw dotknij jednej z postaci — wtedy ruszysz w drogę.');
      return;
    }
    otworzPokoj(stan.pokoj || CHR[stan.postac].start || 'kuchnia');
  });

  document.addEventListener('keydown', (ev) => {
    if (ev.key === 'Escape') {
      if (!$('#room').hidden) zamknijPokoj();
      else if (stan.wybrany) { stan.wybrany = null; zapisz(); renderujPlecak(); }
    }
  });

  wlaczPrzeciaganie();

  // klik w tło zamyka pokój
  $('#room').addEventListener('click', (ev) => {
    if (ev.target === $('#room')) zamknijPokoj();
  });

  // odblokowanie audio po pierwszym dotknięciu (polityka przeglądarek)
  window.addEventListener('pointerdown', () => { audio.gra = true; }, { once: true });
}

if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
else start();
