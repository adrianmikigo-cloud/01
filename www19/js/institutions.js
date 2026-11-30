/**
 * KociewieTeraz.pl (www18) — Herby i ikony instytucji regionu, grafiki wektorowe
 * oraz definicje 5 Styli i 5 Palet Kolorów (Emil Kowalski Design Engineering)
 */

(function () {
  // 5 Styli architektoniczno-wizualnych (data-style)
  window.KOCIEWIE_STYLES = [
    {
      id: 'spatial',
      num: '01',
      name: 'Spatial Glass',
      short: 'Spatial',
      axis: 'Szkło przestrzenne · Spotlight · Głębia 3D',
      desc: 'Nowoczesne tafle półprzezroczystego szkła, świetliste krawędzie 1px i dynamiczne światło podążające za kursorem.'
    },
    {
      id: 'swiss',
      num: '02',
      name: 'Swiss Grid 0px',
      short: 'Swiss 0px',
      axis: 'Ostre narożniki 0px · Siatka 1px · Plakat',
      desc: 'Radykalna modernistyczna dyscyplina bez zaokrągleń, mocne linie podziału i monumentalna typografia afiszowa.'
    },
    {
      id: 'bento',
      num: '03',
      name: 'Bento Pulse',
      short: 'Bento',
      axis: 'Asymetryczne Bento 2× · Zaokrąglenia 28px',
      desc: 'Żywa mozaika z szerokimi kartami wyróżniającymi główne wydarzenia ze Starogardu Gdańskiego i Owidza.'
    },
    {
      id: 'stage',
      num: '04',
      name: 'Fever Stage',
      short: 'Scena',
      axis: 'Neonowa poświata · Perforacje biletowe',
      desc: 'Sceniczny klimat koncertowo-festiwalowy z barwną łuną plakatów i biletowym odcięciem sekcji daty.'
    },
    {
      id: 'folklor',
      num: '05',
      name: 'Kociewie Modern',
      short: 'Kociewie',
      axis: 'Szeryf Fraunces · Gwiazda Kociewska · Ramy',
      desc: 'Współczesny magazyn regionalny łączący redakcyjną elegancję z geometrycznym detalem haftu kociewskiego.'
    }
  ];

  // 5 Palet Kolorów (data-palette)
  window.KOCIEWIE_PALETTES = [
    {
      id: 'wierzyca-night',
      key: 'Q',
      name: 'Noc nad Wierzycią',
      short: 'Wierzyca',
      swatches: ['#080E0C', '#10B981', '#FF5A36'],
      mode: 'dark'
    },
    {
      id: 'krolewski-starogard',
      key: 'W',
      name: 'Królewski Starogard',
      short: 'Starogard',
      swatches: ['#091122', '#F5B731', '#E13D4B'],
      mode: 'dark'
    },
    {
      id: 'bory-jasny',
      key: 'E',
      name: 'Światło Kociewia',
      short: 'Jasna',
      swatches: ['#F5F7F6', '#0D6346', '#D94625'],
      mode: 'light'
    },
    {
      id: 'owidz-aurora',
      key: 'R',
      name: 'O!WIDZ Light Fest',
      short: 'Owidz',
      swatches: ['#0D091A', '#22D3EE', '#F59E0B'],
      mode: 'dark'
    },
    {
      id: 'chabry-mak',
      key: 'T',
      name: 'Chabry i Maki',
      short: 'Chabry',
      swatches: ['#0F1520', '#3B82F6', '#F43F5E'],
      mode: 'dark'
    }
  ];

  // Dedykowane wektorowe ikony / emblematy instytucji Starogardu Gdańskiego i Kociewia
  window.KOCIEWIE_INSTITUTIONS = [
    {
      id: 'sck',
      code: 'SCK',
      name: 'Starogardzkie Centrum Kultury',
      town: 'Starogard Gdański',
      townSlug: 'starogard-gdanski',
      query: 'Starogardzkie Centrum Kultury',
      color: '#F59E0B',
      url: 'https://sck.starogard.pl/wydarzenia/',
      svg: `<svg viewBox="0 0 28 28" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M4 23h20"/><path d="M6 23V11l8-6 8 6v12"/><path d="M11 23v-6a3 3 0 0 1 6 0v6"/><circle cx="14" cy="11" r="1.8"/></svg>`
    },
    {
      id: 'kino-sokol',
      code: 'SOKÓŁ',
      name: 'Kino Sokół · Scena Koncertowa',
      town: 'Starogard Gdański',
      townSlug: 'starogard-gdanski',
      query: 'Kino Sokół',
      color: '#EF4444',
      url: 'https://sck.starogard.pl/',
      svg: `<svg viewBox="0 0 28 28" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="3.5" y="6" width="21" height="16" rx="3"/><path d="M8 6v16M20 6v16M3.5 11H8M3.5 17H8M20 11h4.5M20 17h4.5"/><polygon points="12.2,11 17.5,14 12.2,17" fill="currentColor" stroke="none"/></svg>`
    },
    {
      id: 'um-starogard',
      code: 'MIASTO STG',
      name: 'Miasto Starogard Gdański · Rynek',
      town: 'Starogard Gdański',
      townSlug: 'starogard-gdanski',
      query: 'Rynek',
      color: '#3B82F6',
      url: 'https://starogard.pl/',
      svg: `<svg viewBox="0 0 28 28" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M5 10l4 3 5-6 5 6 4-3-2 11H7L5 10z"/><path d="M7 23h14"/><path d="M14 13v5M11.5 15.5h5"/></svg>`
    },
    {
      id: 'grodzisko-owidz',
      code: 'OWIDZ',
      name: 'Grodzisko Owidz · Osada Słowiańska',
      town: 'Owidz',
      townSlug: 'owidz',
      query: 'Owidz',
      color: '#10B981',
      url: 'https://owidz.pl/',
      svg: `<svg viewBox="0 0 28 28" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M9 24l1.5-11h7L19 24"/><path d="M7 13l7-7 7 7H7z"/><path d="M4 24h20"/><path d="M14 17v7"/></svg>`
    },
    {
      id: 'osir-stg',
      code: 'OSiR STG',
      name: 'OSiR Starogard Gdański · Sport',
      town: 'Starogard Gdański',
      townSlug: 'starogard-gdanski',
      query: 'OSiR',
      color: '#22D3EE',
      url: 'https://osir.com.pl/',
      svg: `<svg viewBox="0 0 28 28" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><circle cx="14" cy="15" r="8"/><path d="M10 4h8l-2 3h-4L10 4z"/><path d="M14 11v4l2.8 2"/></svg>`
    },
    {
      id: 'kociewskie-diably',
      code: 'SKS DIABŁY',
      name: 'SKS Kociewskie Diabły · Hala Grubby',
      town: 'Starogard Gdański',
      townSlug: 'starogard-gdanski',
      query: 'Kociewskie Diabły',
      color: '#F97316',
      url: 'https://kociewskiediably.pl/',
      svg: `<svg viewBox="0 0 28 28" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><circle cx="14" cy="15" r="8.5"/><path d="M6 15h16M14 6.5v17"/><path d="M8.5 9c2.5 2.5 2.5 9.5 0 12M19.5 9c-2.5 2.5-2.5 9.5 0 12"/><path d="M9 5l2 2.5M19 5l-2 2.5"/></svg>`
    },
    {
      id: 'mbp-stg',
      code: 'MBP / ODK',
      name: 'Biblioteka MBP & ODK Starogard',
      town: 'Starogard Gdański',
      townSlug: 'starogard-gdanski',
      query: 'Bibliote',
      color: '#A855F7',
      url: 'https://starogard.pl/',
      svg: `<svg viewBox="0 0 28 28" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M4 7.5A2.5 2.5 0 0 1 6.5 5H14v17H6.5A2.5 2.5 0 0 0 4 24.5V7.5z"/><path d="M24 7.5A2.5 2.5 0 0 0 21.5 5H14v17h7.5a2.5 2.5 0 0 1 2.5 2.5V7.5z"/></svg>`
    },
    {
      id: 'pelplin-opactwo',
      code: 'PELPLIN',
      name: 'KCK & Opactwo Cysterskie Pelplin',
      town: 'Pelplin',
      townSlug: 'pelplin',
      query: 'Pelplin',
      color: '#EAB308',
      url: 'https://kck-pelplin.pl/',
      svg: `<svg viewBox="0 0 28 28" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M6 24V10l4-5 4 5 4-5 4 5v14"/><path d="M4 24h20"/><circle cx="14" cy="14" r="2.6"/><path d="M14 19v5"/></svg>`
    },
    {
      id: 'ckis-tczew',
      code: 'CKiS TCZEW',
      name: 'CKiS & Fabryka Sztuk Tczew',
      town: 'Tczew',
      townSlug: 'tczew',
      query: 'Tczew',
      color: '#06B6D4',
      url: 'https://kociewie24.eu/',
      svg: `<svg viewBox="0 0 28 28" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M3 20h22"/><path d="M7 20V9l2-2 2 2v11M17 20V9l2-2 2 2v11"/><path d="M11 14h6M4 23c3-1.5 5 1.5 8 0s5 1.5 8 0 4-1 5 0"/></svg>`
    },
    {
      id: 'zamek-gniew',
      code: 'ZAMEK GNIEW',
      name: 'Zamek Gniew & GOSiR Gniew',
      town: 'Gniew',
      townSlug: 'gniew',
      query: 'Gniew',
      color: '#EC4899',
      url: 'https://kociewie24.eu/',
      svg: `<svg viewBox="0 0 28 28" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M5 23V8h4v3h10V8h4v15H5z"/><path d="M11.5 23v-5a2.5 2.5 0 0 1 5 0v5"/><path d="M5 8V6M9 8V6M19 8V6M23 8V6"/></svg>`
    },
    {
      id: 'gminy-kociewia',
      code: 'GMINY KOCIEWIA',
      name: 'GOKSiR Skarszewy · Zblewo · Czarna Woda',
      town: 'Powiat Starogardzki',
      townSlug: 'zblewo',
      query: '',
      color: '#34D399',
      url: 'https://kociewie24.eu/kalendarz-wydarzen/',
      svg: `<svg viewBox="0 0 28 28" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M14 4l-6 8h4l-5 7h14l-5-7h4L14 4z"/><path d="M14 19v5M8 24h12"/></svg>`
    }
  ];

  const byId = Object.fromEntries(window.KOCIEWIE_INSTITUTIONS.map((i) => [i.id, i]));

  window.resolveEventInstitution = function resolveEventInstitution(ev) {
    if (!ev) return byId['sck'];
    const text = `${ev.venue} ${ev.organizer} ${ev.title} ${ev.sourceId}`.toLowerCase();
    if (text.includes('kociewskie diabły') || text.includes('grubby')) return byId['kociewskie-diably'];
    if (text.includes('kino sokół') || text.includes('sali widowiskowej kina sokół')) return byId['kino-sokol'];
    if (text.includes('bibliote') || text.includes('odk') || text.includes('spółdzielni')) return byId['mbp-stg'];
    if (text.includes('osir') || text.includes('stadion') || text.includes('kkt') || text.includes('bieg')) return byId['osir-stg'];
    if (ev.townSlug === 'owidz' || text.includes('owidz')) return byId['grodzisko-owidz'];
    if (ev.townSlug === 'pelplin' || text.includes('pelplin')) return byId['pelplin-opactwo'];
    if (ev.townSlug === 'tczew') return byId['ckis-tczew'];
    if (ev.townSlug === 'gniew') return byId['zamek-gniew'];
    if (ev.sourceId === 'sck' || text.includes('starogardzkie centrum kultury')) return byId['sck'];
    if (ev.townSlug === 'starogard-gdanski') return byId['um-starogard'];
    return byId['gminy-kociewia'];
  };

  // Wektorowa panorama architektoniczna Starogardu Gdańskiego i Kociewia
  window.KOCIEWIE_SKYLINE_SVG = `
    <svg class="kociewie-skyline-svg" viewBox="0 0 1280 120" fill="none" preserveAspectRatio="xMidYMax meet" aria-hidden="true">
      <!-- Fala rzeki Wierzycy i Wdy -->
      <path d="M0 108 Q 160 94, 320 106 T 640 104 T 960 107 T 1280 103" stroke="currentColor" stroke-opacity="0.28" stroke-width="2"/>
      <path d="M0 115 Q 200 104, 400 114 T 800 112 T 1280 114" stroke="currentColor" stroke-opacity="0.16" stroke-width="1.5"/>
      <!-- Bory Tucholskie (sosny po lewej) -->
      <path d="M48 104 L62 72 L54 72 L65 48 L76 72 L68 72 L82 104 Z" stroke="currentColor" stroke-opacity="0.35" stroke-width="1.6"/>
      <path d="M92 105 L103 80 L97 80 L106 60 L115 80 L109 80 L120 105 Z" stroke="currentColor" stroke-opacity="0.28" stroke-width="1.5"/>
      <!-- Grodzisko Owidz (drewniana wieża i palisada) -->
      <path d="M175 104 V82 H195 V62 L212 42 L229 62 V82 H249 V104" stroke="currentColor" stroke-opacity="0.42" stroke-width="1.8"/>
      <path d="M162 104 V88 M168 104 V86 M256 104 V86 M262 104 V88" stroke="currentColor" stroke-opacity="0.3" stroke-width="1.6"/>
      <!-- Baszta Gdańska (Szewska) i mury Starogardu -->
      <path d="M355 104 V54 L378 34 L401 54 V104 M365 66 H391 M374 78 V90" stroke="currentColor" stroke-opacity="0.48" stroke-width="1.9"/>
      <path d="M401 84 H455" stroke="currentColor" stroke-opacity="0.3" stroke-width="1.8"/>
      <!-- Ratusz Staromiejski na Rynku w Starogardzie Gdańskim (centralny akcent!) -->
      <path d="M465 104 V58 L495 44 L525 58 V104" stroke="currentColor" stroke-opacity="0.65" stroke-width="2"/>
      <path d="M487 48 V24 L495 10 L503 24 V48" stroke="currentColor" stroke-opacity="0.75" stroke-width="2"/>
      <circle cx="495" cy="34" r="4" stroke="currentColor" stroke-opacity="0.8" stroke-width="1.6"/>
      <!-- Gwiazda Kociewska nad Starogardem -->
      <path d="M640 16 L644 26 L654 22 L648 31 L658 35 L648 39 L654 48 L644 44 L640 54 L636 44 L626 48 L632 39 L622 35 L632 31 L626 22 L636 26 Z" stroke="currentColor" stroke-opacity="0.55" stroke-width="1.5"/>
      <!-- Fara św. Mateusza w Starogardzie -->
      <path d="M745 104 V46 L764 22 L783 46 V64 H828 L842 52 V104" stroke="currentColor" stroke-opacity="0.46" stroke-width="1.8"/>
      <!-- Bazylika Katedralna w Pelplinie -->
      <path d="M920 104 V56 L932 36 L944 56 V62 H992 V56 L1004 36 L1016 56 V104" stroke="currentColor" stroke-opacity="0.44" stroke-width="1.8"/>
      <circle cx="968" cy="78" r="8" stroke="currentColor" stroke-opacity="0.4" stroke-width="1.5"/>
      <!-- Zamek Krzyżacki w Gniewie (4 narożne wieżyczki) -->
      <path d="M1105 104 V48 L1115 34 L1125 48 V60 H1185 V48 L1195 34 L1205 48 V104" stroke="currentColor" stroke-opacity="0.44" stroke-width="1.8"/>
    </svg>
  `;
})();
