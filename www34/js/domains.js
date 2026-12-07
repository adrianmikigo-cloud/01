/* ==========================================================================
   www34 — Silnik dziedzin (6 profili branżowych + generatory danych DEMO)
   Wszystkie nazwy punktów, osoby, numery NIP i telefony są fikcyjne (DEMO).
   Oferta prepaid Plus/Plush i stawki kilometrówki odzwierciedlają realia 2026.
   ========================================================================== */

import { addDays, addMonths, todayISO, toISODate } from './utils.js';

export const DEFAULT_DOMAIN_ID = 'plus-retail';

export const DOMAINS = {
  'plus-retail': {
    id: 'plus-retail',
    shortName: 'Sieć PLUS · Sklepy',
    name: 'Telekomunikacja · Sieć PLUS (małe sklepy i POS)',
    tagline: 'Rynek otwarty prepaid: startery Plus/Plush, doładowania, rejestracja SIM i POSM',
    badge: 'PLUS PREPAID',
    icon: 'sim',
    defaultAccent: 'plus',
    brandColor: '#007a3b',
    unitMetric: {
      label: 'Aktywacje / rejestracje SIM',
      shortLabel: 'Aktywacje SIM',
      unit: 'szt.',
      bonusDefault: 6,
      targetDefault: 320,
    },
    startCoords: { lat: 54.352, lng: 18.6466, city: 'Gdańsk' },
    terminology: {
      clientsNav: 'Sklepy i POS',
      clientsTitle: 'Sklepy i punkty sprzedaży',
      clientSingular: 'punkt sprzedaży',
      clientLabel: 'Sklep / punkt POS',
      newClient: 'Nowy sklep / POS',
      ordersLabel: 'Zatowarowania i zamówienia',
      orderSingular: 'zatowarowanie',
      dealsLabel: 'Lejek i nowe punkty',
      auditNav: 'Audyt POSM',
      auditTitle: 'Audyt POSM & Perfect Store',
      trunkLabel: 'Bagażnik POSM',
      catalogNav: 'Katalog i oferta',
      extraField1: { key: 'pointType', label: 'Typ punktu', placeholder: 'Np. Sklep osiedlowy, Kiosk, GSM, Stacja' },
      extraField2: { key: 'terminal', label: 'Terminal doładowań', placeholder: 'Np. epay, PayTel, eService, Brak' },
      extraField3: { key: 'simReg', label: 'Rejestracja SIM', placeholder: 'Np. Aplikacja Rejestrator, Terminal, Brak' },
      extraField4: { key: 'hours', label: 'Godziny otwarcia', placeholder: 'Np. 06:30–21:00' },
    },
    competitorBrands: ['Orange', 'Play', 'T-Mobile', 'Lycamobile'],
    visitPurposes: [
      'Audyt POSM + zatowarowanie starterów',
      'Wdrożenie materiałów „1 zł = 1 dzień i 10 GB”',
      'Akcja wyłączania 3G — pakiety wymiany SIM LTE/5G',
      'Konfiguracja aplikacji „Rejestrator SIM”',
      'Szkolenie kasjerów i konkurs premiowy',
      'Pozyskanie nowego punktu sprzedaży (startery)',
      'Montaż stojaka kasowego Plush Milion Giga',
    ],
    checklist: [
      { id: 'stand', cat: 'POSM', label: 'Stojak kasowy Plus/Plush widoczny w strefie przykasowej', weight: 20 },
      { id: 'sticker', cat: 'POSM', label: 'Naklejka na drzwiach „Tu kupisz i zarejestrujesz SIM Plus”', weight: 10 },
      { id: 'wobbler', cat: 'Ceny', label: 'Aktualny wobbler / cennik „1 zł = 1 dzień i 10 GB”', weight: 15 },
      { id: 'plus_sku', cat: 'Dostępność', label: 'Startery Plus na Kartę 5 zł na stanie (min. 10 szt.)', weight: 15 },
      { id: 'plush_ua', cat: 'Dostępność', label: 'Startery Plush 5G oraz UA 1000 min dostępne w ekspozycji', weight: 10 },
      { id: 'terminal', cat: 'Narzędzia', label: 'Sprawny terminal doładowań / aplikacja „Rejestrator SIM”', weight: 15 },
      { id: 'lte_3g', cat: 'Akcje 2026', label: 'Ulotka o wyłączaniu 3G (XII 2026) i wymianie kart SIM', weight: 5 },
      { id: 'training', cat: 'Standard', label: 'Kasjer zna promocję Plush Milion Giga i premię za rejestrację', weight: 10 },
    ],
  },

  'b2b-pack': {
    id: 'b2b-pack',
    shortName: 'Dystrybucja B2B',
    name: 'Dystrybucja B2B · Opakowania i Przemysł',
    tagline: 'Klienci hurtowi, składy, logistyka, kontrakty ramowe, wyceny paletowe',
    badge: 'B2B HURT',
    icon: 'building',
    defaultAccent: 'cobalt',
    brandColor: '#1d4ed8',
    unitMetric: {
      label: 'Wysłane palety / jednostki',
      shortLabel: 'Palety / m-c',
      unit: 'pal.',
      bonusDefault: 12,
      targetDefault: 140,
    },
    startCoords: { lat: 54.352, lng: 18.6466, city: 'Gdańsk' },
    terminology: {
      clientsNav: 'Klienci B2B',
      clientsTitle: 'Klienci B2B',
      clientSingular: 'klient',
      clientLabel: 'Firma / kontrahent',
      newClient: 'Nowy klient B2B',
      ordersLabel: 'Zamówienia B2B',
      orderSingular: 'zamówienie',
      dealsLabel: 'Lejek i oferty',
      auditNav: 'Audyt / Check',
      auditTitle: 'Audyt magazynu i standardów B2B',
      trunkLabel: 'Próbki i katalogi',
      catalogNav: 'Katalog i oferta',
      extraField1: { key: 'pointType', label: 'Typ obiektu', placeholder: 'Np. Zakład produkcyjny, Magazyn, Sieć' },
      extraField2: { key: 'terminal', label: 'Limit kupiecki', placeholder: 'Np. 50 000 zł / 30 dni' },
      extraField3: { key: 'simReg', label: 'Logistyka / rampa', placeholder: 'Np. Rampa TIR, Winda, Paleciak' },
      extraField4: { key: 'hours', label: 'Godziny przyjęć', placeholder: 'Np. 07:00–15:30' },
    },
    competitorBrands: ['Rajapack', 'Antalis', 'DS Smith', 'Lokalny hurt'],
    visitPurposes: [
      'Uzupełnienie zamówienia',
      'Prezentacja oferty i próbek folii',
      'Pierwsze spotkanie — audyt potrzeb pakowania',
      'Negocjacje umowy ramowej Q1',
      'Przegląd współpracy i prognoza wolumenu',
      'Reaktywacja klienta uśpionego',
    ],
    checklist: [
      { id: 'stock', cat: 'Zapas', label: 'Zweryfikowano aktualny zapas folii i kartonów w magazynie', weight: 15 },
      { id: 'quality', cat: 'Jakość', label: 'Brak reklamacji na ostatnią dostawę / grubość mikronów', weight: 15 },
      { id: 'prices', cat: 'Warunki', label: 'Sprawdzono aktualność cennika i limitu kupieckiego', weight: 15 },
      { id: 'cross', cat: 'Rozwój', label: 'Zaproponowano min. 1 kategorię cross-sell (taśmy/etykiety/BHP)', weight: 15 },
      { id: 'samples', cat: 'Materiały', label: 'Zostawiono próbki lub aktualny katalog drukowany', weight: 10 },
      { id: 'eco', cat: 'Oferta', label: 'Omówiono warianty eko / recykling (ROP)', weight: 10 },
      { id: 'decision', cat: 'Relacje', label: 'Potwierdzono osobę decyzyjną i termin kolejnego przetargu', weight: 10 },
      { id: 'logistics', cat: 'Logistyka', label: 'Ustalono okno dostaw i awizację transportu', weight: 10 },
    ],
  },

  'fmcg-retail': {
    id: 'fmcg-retail',
    shortName: 'FMCG · Sklepy',
    name: 'FMCG · Napoje i Spożywka (Sklepy tradycyjne)',
    tagline: 'Planogram, facingi, lodówki firmowe, kontrola OOS i promocje gazetkowe',
    badge: 'FMCG RETAIL',
    icon: 'store',
    defaultAccent: 'copper',
    brandColor: '#c2410c',
    unitMetric: {
      label: 'Sprzedane zgrzewki',
      shortLabel: 'Zgrzewki / m-c',
      unit: 'zgrz.',
      bonusDefault: 1.5,
      targetDefault: 1200,
    },
    startCoords: { lat: 54.352, lng: 18.6466, city: 'Gdańsk' },
    terminology: {
      clientsNav: 'Sklepy tradycyjne',
      clientsTitle: 'Sklepy i delikatesy',
      clientSingular: 'sklep',
      clientLabel: 'Sklep detaliczny',
      newClient: 'Nowy sklep',
      ordersLabel: 'Zamówienia (preselling)',
      orderSingular: 'zamówienie',
      dealsLabel: 'Akcje i ekspozycje',
      auditNav: 'Audyt półki',
      auditTitle: 'Audyt półki, Planogram & POSM',
      trunkLabel: 'Materiały POSM',
      catalogNav: 'Cennik SKU',
      extraField1: { key: 'pointType', label: 'Sieć / format', placeholder: 'Np. Niezależny, Lewiatan, ABC, Groszek' },
      extraField2: { key: 'terminal', label: 'Hurtownia dystr.', placeholder: 'Np. Eurocash, Makro, Specjał' },
      extraField3: { key: 'simReg', label: 'Lodówka firmowa', placeholder: 'Np. Tak — 2-drzwiowa, Brak' },
      extraField4: { key: 'hours', label: 'Godziny otwarcia', placeholder: 'Np. 06:00–22:00' },
    },
    competitorBrands: ['Maspex', 'Coca-Cola HBC', 'PepsiCo', 'Żywiec Zdrój'],
    visitPurposes: [
      'Audyt półki i zamówienie uzupełniające',
      'Kontrola lodówki firmowej i czystości',
      'Wdrożenie promocji gazetkowej',
      'Dodatkowa ekspozycja paletowa / wyspa',
      'Rotacja FIFO i kontrola dat ważności',
    ],
    checklist: [
      { id: 'fridge', cat: 'Ekspozycja', label: 'Lodówka firmowa czysta, podłączona, bez obcych marek', weight: 20 },
      { id: 'planogram', cat: 'Planogram', label: 'Zgodność bloku marki z planogramem (poziom wzroku)', weight: 15 },
      { id: 'top_sku', cat: 'Dostępność', label: '100% TOP 6 SKU obecne na półce (brak OOS)', weight: 15 },
      { id: 'prices', cat: 'Ceny', label: 'Poprawne etykiety cenowe i stopery promocyjne', weight: 15 },
      { id: 'fifo', cat: 'Jakość', label: 'Zastosowana rotacja FIFO, brak krótkich dat (< 30 dni)', weight: 10 },
      { id: 'second', cat: 'Ekspozycja', label: 'Druga lokalizacja / stand promocyjny przy wejściu', weight: 10 },
      { id: 'wobbler', cat: 'POSM', label: 'Listwy półkowe i wobblery aktualnej kampanii', weight: 10 },
      { id: 'gazetka', cat: 'Promocje', label: 'Omówiono najbliższą akcję gazetkową i pakiet rabatowy', weight: 5 },
    ],
  },

  'oze-solar': {
    id: 'oze-solar',
    shortName: 'OZE · Fotowoltaika',
    name: 'OZE · Fotowoltaika, Magazyny i Pompy Ciepła',
    tagline: 'Wizje lokalne, audyt energetyczny, moc kWp, dotacje i oferty z ROI',
    badge: 'SOLAR & OZE',
    icon: 'zap',
    defaultAccent: 'emerald',
    brandColor: '#047857',
    unitMetric: {
      label: 'Zakontraktowana moc',
      shortLabel: 'Moc kWp / m-c',
      unit: 'kWp',
      bonusDefault: 120,
      targetDefault: 65,
    },
    startCoords: { lat: 54.352, lng: 18.6466, city: 'Gdańsk' },
    terminology: {
      clientsNav: 'Inwestorzy',
      clientsTitle: 'Inwestorzy i obiekty OZE',
      clientSingular: 'inwestor',
      clientLabel: 'Inwestor / obiekt',
      newClient: 'Nowy inwestor',
      ordersLabel: 'Podpisane umowy OZE',
      orderSingular: 'umowa',
      dealsLabel: 'Lejek inwestycji',
      auditNav: 'Audyt techniczny',
      auditTitle: 'Audyt techniczny / wizja lokalna',
      trunkLabel: 'Zestaw audytowy',
      catalogNav: 'Konfigurator OZE',
      extraField1: { key: 'pointType', label: 'Typ budynku', placeholder: 'Np. Dom 160m², Hala, Gospodarstwo' },
      extraField2: { key: 'terminal', label: 'Dach / azymut', placeholder: 'Np. Dachówka, Południe 35°' },
      extraField3: { key: 'simReg', label: 'Rachunek / moc', placeholder: 'Np. 680 zł/m-c · przyłącze 16 kW' },
      extraField4: { key: 'hours', label: 'Preferowany kontakt', placeholder: 'Np. 16:00–19:30' },
    },
    competitorBrands: ['Columbus', 'SunSol', 'Edison Energia', 'Lokalny instalator'],
    visitPurposes: [
      'Wizja lokalna i pomiary dachu',
      'Prezentacja kalkulacji PV + magazyn energii',
      'Audyt pod pompę ciepła i Czyste Powietrze',
      'Podpisanie umowy i wniosek o dotację',
      'Odbiór pomontażowy i polecenia',
    ],
    checklist: [
      { id: 'roof', cat: 'Konstrukcja', label: 'Sprawdzono stan połaci, pokrycie i kąt nachylenia', weight: 20 },
      { id: 'shade', cat: 'Uzysk', label: 'Analiza zacienienia (kominy, drzewa, budynki)', weight: 15 },
      { id: 'panel', cat: 'Elektryka', label: 'Zdjęcie rozdzielni, zabezpieczeń i licznika 3-faz.', weight: 15 },
      { id: 'bill', cat: 'Energia', label: 'Zebrano faktury za prąd z ostatnich 12 miesięcy', weight: 15 },
      { id: 'inverter', cat: 'Montaż', label: 'Wyznaczono miejsce na falownik i magazyn energii', weight: 10 },
      { id: 'ground', cat: 'BHP', label: 'Zweryfikowano uziemienie i trasę kablową DC/AC', weight: 10 },
      { id: 'grant', cat: 'Finanse', label: 'Sprawdzono kwalifikację do dotacji i ulgi termomodern.', weight: 10 },
      { id: 'roi', cat: 'Oferta', label: 'Omówiono autokonsumpcję i okres zwrotu (ROI)', weight: 5 },
    ],
  },

  'horeca-coffee': {
    id: 'horeca-coffee',
    shortName: 'HoReCa · Kawa',
    name: 'HoReCa · Kawa, Ekspresy i Gastronomia',
    tagline: 'Kawiarnie, restauracje i hotele: dzierżawa ekspresów, ziarno, serwis, POS',
    badge: 'HORECA COFFEE',
    icon: 'coffee',
    defaultAccent: 'crimson',
    brandColor: '#be123c',
    unitMetric: {
      label: 'Sprzedana kawa (kg)',
      shortLabel: 'Kawa kg / m-c',
      unit: 'kg',
      bonusDefault: 4,
      targetDefault: 680,
    },
    startCoords: { lat: 54.352, lng: 18.6466, city: 'Gdańsk' },
    terminology: {
      clientsNav: 'Lokale HoReCa',
      clientsTitle: 'Kawiarnie, restauracje i hotele',
      clientSingular: 'lokal',
      clientLabel: 'Lokal HoReCa',
      newClient: 'Nowy lokal',
      ordersLabel: 'Zamówienia lokali',
      orderSingular: 'zamówienie',
      dealsLabel: 'Kontrakty i dzierżawy',
      auditNav: 'Audyt jakości',
      auditTitle: 'Audyt baru, ekspresu i POSM',
      trunkLabel: 'Porcelana i POS',
      catalogNav: 'Katalog kawy',
      extraField1: { key: 'pointType', label: 'Typ lokalu', placeholder: 'Np. Kawiarnia, Hotel, Bistro, Piekarnia' },
      extraField2: { key: 'terminal', label: 'Ekspres / młynek', placeholder: 'Np. Nuova Simonelli 2GR (dzierżawa)' },
      extraField3: { key: 'simReg', label: 'Deklaracja mies.', placeholder: 'Np. 45 kg / m-c' },
      extraField4: { key: 'hours', label: 'Godziny pracy', placeholder: 'Np. 08:00–22:00' },
    },
    competitorBrands: ['Lavazza', 'Segafredo', 'Illy', 'Lokalna palarnia'],
    visitPurposes: [
      'Cupping / degustacja nowej mieszanki',
      'Kontrola kalibracji młynka i filtra wody',
      'Zamówienie kawy, syropów i herbat',
      'Rozmowa o dzierżawie ekspresu kolbowego',
      'Dostawa porcelany z logo i potykacza',
    ],
    checklist: [
      { id: 'taste', cat: 'Jakość', label: 'Test espresso — poprawna ekstrakcja (25–30 s) i crema', weight: 20 },
      { id: 'clean', cat: 'Higiena', label: 'Ekspres, dysze pary i młynek czyste po serwisie', weight: 15 },
      { id: 'filter', cat: 'Serwis', label: 'Aktualny filtr wody Brita/BWT (brak przekroczenia litrów)', weight: 15 },
      { id: 'cups', cat: 'POSM', label: 'Serwowanie w firmowej porcelanie / kubkach z logo', weight: 15 },
      { id: 'stock', cat: 'Zapas', label: 'Zapas ziarna min. na 10 dni + świeża data palenia', weight: 10 },
      { id: 'menu', cat: 'POSM', label: 'Logo marki widoczne w menu kawowym / na potykaczu', weight: 10 },
      { id: 'addon', cat: 'Cross-sell', label: 'Dostępne herbaty, czekolada i syropy sezonowe', weight: 10 },
      { id: 'barista', cat: 'Szkolenie', label: 'Nowi bariści przeszkoleni ze spieniania i czyszczenia', weight: 5 },
    ],
  },

  'pharma-otc': {
    id: 'pharma-otc',
    shortName: 'Farmacja · Apteki',
    name: 'Farmacja · Apteki i Dermokosmetyki OTC',
    tagline: 'Wizyty u farmaceutów, ekspozycja przykasowa, pakiety retro i szkolenia',
    badge: 'PHARMA OTC',
    icon: 'heart',
    defaultAccent: 'violet',
    brandColor: '#6d28d9',
    unitMetric: {
      label: 'Sprzedane opakowania',
      shortLabel: 'Opak. OTC / m-c',
      unit: 'op.',
      bonusDefault: 2.5,
      targetDefault: 950,
    },
    startCoords: { lat: 54.352, lng: 18.6466, city: 'Gdańsk' },
    terminology: {
      clientsNav: 'Apteki',
      clientsTitle: 'Apteki i punkty apteczne',
      clientSingular: 'apteka',
      clientLabel: 'Apteka',
      newClient: 'Nowa apteka',
      ordersLabel: 'Zamówienia transferowe',
      orderSingular: 'zamówienie',
      dealsLabel: 'Pakiety i umowy',
      auditNav: 'Audyt apteki',
      auditTitle: 'Audyt ekspozycji OTC i próbek',
      trunkLabel: 'Próbki i materiały',
      catalogNav: 'Katalog OTC',
      extraField1: { key: 'pointType', label: 'Typ apteki', placeholder: 'Np. Indywidualna, Mini-sieć, Przy przychodni' },
      extraField2: { key: 'terminal', label: 'Hurtownia gł.', placeholder: 'Np. Neuca, Pelion, Farmacol' },
      extraField3: { key: 'simReg', label: 'Próg retro', placeholder: 'Np. Pakiet Gold (12% rabatu)' },
      extraField4: { key: 'hours', label: 'Godziny otwarcia', placeholder: 'Np. 08:00–20:00' },
    },
    competitorBrands: ['Aflofarm', 'USP Zdrowie', 'Polpharma OTC', 'La Roche-Posay'],
    visitPurposes: [
      'Prezentacja pakietu sezonowego (odporność)',
      'Audyt ekspozycji przykasowej i półki dermo',
      'Krótkie szkolenie dla zespołu farmaceutów',
      'Przekazanie próbek i ulotek edukacyjnych',
      'Podsumowanie progu rabatowego / transfer',
    ],
    checklist: [
      { id: 'counter', cat: 'Ekspozycja', label: 'Ekspozytor przykasowy OTC ustawiony i zatowarowany', weight: 20 },
      { id: 'listing', cat: 'Dostępność', label: 'Pełny listing linii priorytetowej (brak braków mag.)', weight: 15 },
      { id: 'shelf', cat: 'Ekspozycja', label: 'Blok dermokosmetyków na wysokości wzroku pacjenta', weight: 15 },
      { id: 'samples', cat: 'Materiały', label: 'Przekazano próbki saszetkowe i karty rekomendacji', weight: 15 },
      { id: 'dates', cat: 'Jakość', label: 'Zweryfikowano terminy ważności produktów na półce', weight: 10 },
      { id: 'staff', cat: 'Edukacja', label: 'Krótki briefing z mgr farmacji o składzie / dawkowaniu', weight: 10 },
      { id: 'promo', cat: 'Pakiet', label: 'Aktywny pakiet transferowy przez wybraną hurtownię', weight: 10 },
      { id: 'leaflets', cat: 'POSM', label: 'Czyste standy edukacyjne dla pacjentów w izbie', weight: 5 },
    ],
  },
};

export const DOMAIN_LIST = Object.values(DOMAINS);

export function getDomain(id) {
  return DOMAINS[id] || DOMAINS[DEFAULT_DOMAIN_ID];
}

/* ==========================================================================
   Wspólny generator powtarzalnej historii zamówień 6 mies. + pusty stan
   ========================================================================== */

function mkMonthDate(today, offsetMonths, day) {
  const d = addMonths(today, offsetMonths);
  const maxDay = new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate();
  d.setDate(Math.min(day, maxDay));
  return toISODate(d);
}

function mkOrderNumber(dateISO, seq) {
  return `ZAM/${dateISO.slice(0, 7).replace('-', '/')}/${String(seq).padStart(3, '0')}`;
}

export function createEmptyDomainState(domainId = DEFAULT_DOMAIN_ID, prevSettings = {}) {
  const dom = getDomain(domainId);
  return {
    version: 2,
    domainId: dom.id,
    meta: { createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() },
    settings: {
      repName: prevSettings.repName || 'Przedstawiciel Handlowy',
      company: prevSettings.company || dom.name,
      territory: prevSettings.territory || 'Pomorze',
      monthlyTarget: Number(prevSettings.monthlyTarget) || 50000,
      commissionRate: Number(prevSettings.commissionRate) || 5,
      unitBonus: Number(prevSettings.unitBonus ?? dom.unitMetric.bonusDefault) || 0,
      unitTarget: Number(prevSettings.unitTarget ?? dom.unitMetric.targetDefault) || 100,
      mileageRate: Number(prevSettings.mileageRate) || 1.15,
      vehicleType: prevSettings.vehicleType || 'car_over_900',
      theme: prevSettings.theme || 'light',
      accent: prevSettings.accent || dom.defaultAccent,
      density: prevSettings.density || 'modern',
      routeStartCity: prevSettings.routeStartCity || dom.startCoords.city,
      demoMode: false,
    },
    clients: [],
    products: [],
    visits: [],
    deals: [],
    orders: [],
    tasks: [],
    audits: [],
    posmStock: [],
    campaigns: [],
    competitors: [],
    expenses: [],
    activities: [],
  };
}

/* ==========================================================================
   Seed 1: Sieć PLUS — Małe sklepy (Prepaid, startery, POSM, akcja 3G→5G)
   ========================================================================== */

function seedPlusRetail(today, now, appearance) {
  const settings = {
    repName: 'Krzysztof Kamiński',
    company: 'PLUS · Rynek Otwarty Prepaid (Partner Regionalny)',
    territory: 'Trójmiasto i Kociewie',
    monthlyTarget: 48000,
    commissionRate: 6,
    unitBonus: 6,
    unitTarget: 320,
    mileageRate: 1.15,
    vehicleType: 'car_over_900',
    theme: appearance.theme || 'light',
    accent: appearance.accent || 'plus',
    density: appearance.density || 'modern',
    routeStartCity: 'Gdańsk',
    demoMode: true,
  };

  const products = [
    { id: 'p1', sku: 'PLS-ST-5', name: 'Starter Plus na Kartę 5 zł (1 zł = 1 dzień i 10 GB)', category: 'Startery Plus', unit: 'szt.', priceNet: 3.45, retailPrice: 5.00, vatRate: 23, marginPct: 16, bonusPln: 6, minStock: 15, suggestedQty: 30, isTop: true, isPromo: true, promoText: 'NOWOŚĆ 2026: 50 GB/5 dni na start', isSim: true, isPosm: false, description: 'Rozmowy/SMS/MMS bez limitu + 10 GB za każdą złotówkę, kumulacja GB.' },
    { id: 'p2', sku: 'PLS-UA-5', name: 'Starter Plus UA — 1000 min do Ukrainy (5 zł)', category: 'Startery Plus', unit: 'szt.', priceNet: 3.45, retailPrice: 5.00, vatRate: 23, marginPct: 16, bonusPln: 7, minStock: 10, suggestedQty: 20, isTop: true, isPromo: false, promoText: '', isSim: true, isPosm: false, description: '6 GB na 15 dni + 1000 minut do wybranych sieci w Ukrainie.' },
    { id: 'p3', sku: 'PLS-RWK-5', name: 'Starter Plus — Konto Ważne Rok (5 zł)', category: 'Startery Plus', unit: 'szt.', priceNet: 3.45, retailPrice: 5.00, vatRate: 23, marginPct: 16, bonusPln: 5, minStock: 8, suggestedQty: 15, isTop: false, isPromo: false, promoText: '', isSim: true, isPosm: false, description: 'Rok ważności konta po każdym doładowaniu — hit wśród seniorów.' },
    { id: 'p4', sku: 'PLS-MZD-5', name: 'Starter Plus — Miesiąc za Darmo (5 zł)', category: 'Startery Plus', unit: 'szt.', priceNet: 3.55, retailPrice: 5.00, vatRate: 23, marginPct: 14, bonusPln: 8, minStock: 10, suggestedQty: 20, isTop: true, isPromo: true, promoText: '50 GB + bez limitu na 30 dni', isSim: true, isPosm: false, description: '30 dni ważności bez doładowania — świetny starter testowy.' },
    { id: 'p5', sku: 'PLU-5G-5', name: 'Starter Plush na Kartę 5G „Milion Giga” (5 zł)', category: 'Startery Plush', unit: 'szt.', priceNet: 3.40, retailPrice: 5.00, vatRate: 23, marginPct: 17, bonusPln: 7, minStock: 12, suggestedQty: 25, isTop: true, isPromo: true, promoText: '1 000 000 GB w pakietach 30/35/45 zł', isSim: true, isPosm: false, description: 'Pakiety LIGHT 30 zł (3 m-ce), HOT 35 zł (6 m-cy), TOP 45 zł (9 m-cy).' },
    { id: 'p6', sku: 'PLS-3G-SWAP', name: 'Pakiet kart wymiany SIM 3G → LTE/5G (10 szt.)', category: 'Akcja 3G→5G', unit: 'pak.', priceNet: 12.00, retailPrice: 0, vatRate: 23, marginPct: 0, bonusPln: 15, minStock: 2, suggestedQty: 3, isTop: true, isPromo: true, promoText: 'Wyłączanie 3G od XII 2026!', isSim: false, isPosm: false, description: 'Zestaw czystych kart USIM LTE/5G + ulotki dla klientów ze starszym SIM.' },
    { id: 'p7', sku: 'PLS-PACK-50', name: 'Zestaw kasowy „Start 50” (30× Plus + 20× Plush)', category: 'Pakiety sklepowe', unit: 'zest.', priceNet: 162.00, retailPrice: 250.00, vatRate: 23, marginPct: 21, bonusPln: 35, minStock: 1, suggestedQty: 2, isTop: true, isPromo: true, promoText: 'Rabat hurtowy −6% + wobbler gratis', isSim: true, simCount: 50, isPosm: false, description: 'Gotowy miks najlepiej rotujących starterów do małych sklepów.' },
    { id: 'p8', sku: 'PLS-PACK-100', name: 'Zestaw „Top Punkt 100” (Mix Plus/Plush/UA)', category: 'Pakiety sklepowe', unit: 'zest.', priceNet: 310.00, retailPrice: 500.00, vatRate: 23, marginPct: 24, bonusPln: 75, minStock: 1, suggestedQty: 1, isTop: false, isPromo: true, promoText: '+ stojak plexiglass premium', isSim: true, simCount: 100, isPosm: false, description: 'Pakiet dla punktów segmentu A (dworce, stacje, sklepy 24h).' },
    { id: 'p9', sku: 'PLS-TOP-15', name: 'Pakiet e-doładowań Plus 15 zł (20 kodów)', category: 'Doładowania', unit: 'pak.', priceNet: 279.00, retailPrice: 300.00, vatRate: 0, marginPct: 7, bonusPln: 10, minStock: 1, suggestedQty: 2, isTop: false, isPromo: false, promoText: '150 GB / 15 dni', isSim: false, isPosm: false, description: 'Zasilenia 15 zł dające 15 dni bez limitu + 150 GB.' },
    { id: 'p10', sku: 'PLS-TOP-30', name: 'Pakiet e-doładowań Plus 30 zł (20 kodów)', category: 'Doładowania', unit: 'pak.', priceNet: 552.00, retailPrice: 600.00, vatRate: 0, marginPct: 8, bonusPln: 18, minStock: 2, suggestedQty: 3, isTop: true, isPromo: false, promoText: '300 GB / 30 dni (HIT)', isSim: false, isPosm: false, description: 'Najpopularniejsze doładowanie miesięczne 30 zł w Plus i Plush.' },
    { id: 'p11', sku: 'PLS-TOP-50', name: 'Pakiet e-doładowań Plus 50 zł (10 kodów)', category: 'Doładowania', unit: 'pak.', priceNet: 458.00, retailPrice: 500.00, vatRate: 0, marginPct: 8.4, bonusPln: 14, minStock: 1, suggestedQty: 2, isTop: false, isPromo: false, promoText: '50 zł / do 90 dni', isSim: false, isPosm: false, description: 'Zasilenia dla klientów korzystających z Plush TOP / GIGA Plus.' },
    { id: 'p12', sku: 'PLS-ACC-CBL', name: 'Stojak akcesoriów GSM (kable USB-C / ładowarki 20W)', category: 'Akcesoria', unit: 'zest.', priceNet: 390.00, retailPrice: 680.00, vatRate: 23, marginPct: 30, bonusPln: 25, minStock: 0, suggestedQty: 1, isTop: false, isPromo: false, promoText: '', isSim: false, isPosm: false, description: 'Dodatkowa marża przy kasie w kioskach i na stacjach paliw.' },
    { id: 'p13', sku: 'POSM-STAND', name: 'Stojak kasowy plexiglass Plus/Plush (4 kieszenie)', category: 'Materiały POSM', unit: 'szt.', priceNet: 0, retailPrice: 0, vatRate: 23, marginPct: 0, bonusPln: 0, minStock: 1, suggestedQty: 1, isTop: false, isPromo: false, promoText: 'Bezpłatny POSM', isSim: false, isPosm: true, description: 'Wydanie bezpłatne z bagażnika PH na podstawie protokołu ekspozycji.' },
    { id: 'p14', sku: 'POSM-KIT', name: 'Komplet POSM „1 zł = 10 GB + 3G→5G” (wobbler+naklejka+plakat)', category: 'Materiały POSM', unit: 'kpl.', priceNet: 0, retailPrice: 0, vatRate: 23, marginPct: 0, bonusPln: 0, minStock: 1, suggestedQty: 1, isTop: false, isPromo: false, promoText: 'Bezpłatny POSM', isSim: false, isPosm: true, description: 'Wobbler kasowy, naklejka dwustronna na drzwi, plakat A3 Plush, 15 ulotek 3G.' },
  ];

  const clients = [
    { id: 'c1', name: 'Sklep Osiedlowy „U Grażyny”', nip: '5831102001', segment: 'A', status: 'active', industry: 'Spożywczo-przemysłowy', city: 'Gdańsk', street: 'ul. Grunwaldzka 112', postal: '80-244', lat: 54.3812, lng: 18.6048, phone: '+48 512 401 101', email: 'grazyna@sklep-wrzeszcz-demo.pl', contactPerson: 'Grażyna Zielińska', contactRole: 'Właścicielka', meta: { pointType: 'Sklep osiedlowy', terminal: 'epay', simReg: 'Terminal epay', hours: '06:00–21:30' }, lastContactAt: addDays(today, -4), notes: 'Bardzo dobry ruch studencki (Politechnika). Plush 5G rotuje błyskawicznie. Zostawić ulotki o wyłączaniu 3G dla starszych klientów z osiedla.', createdAt: now },
    { id: 'c2', name: 'Kiosk Prasowy „Dworzec Główny”', nip: '5832203002', segment: 'A', status: 'active', industry: 'Prasa / Kiosk', city: 'Gdańsk', street: 'ul. Podwale Grodzkie 2', postal: '80-895', lat: 54.3563, lng: 18.6442, phone: '+48 604 118 202', email: 'kiosk.dworzec@demo.pl', contactPerson: 'Marek Wiśniewski', contactRole: 'Ajent', meta: { pointType: 'Kiosk / Prasa', terminal: 'PayTel', simReg: 'Aplikacja Rejestrator', hours: '05:30–22:00' }, lastContactAt: addDays(today, -2), notes: 'Największa sprzedaż starterów UA 1000 min w całym regionie. W poniedziałki rano największy ruch — przyjeżdżać po 10:00.', createdAt: now },
    { id: 'c3', name: 'Salonik GSM & Serwis „Komórka”', nip: '5853304003', segment: 'A', status: 'active', industry: 'GSM / Elektronika', city: 'Sopot', street: 'ul. Bohaterów Monte Cassino 28', postal: '81-759', lat: 54.4439, lng: 18.5671, phone: '+48 791 334 303', email: 'serwis@komorka-sopot-demo.pl', contactPerson: 'Damian Król', contactRole: 'Właściciel', meta: { pointType: 'Salonik GSM', terminal: 'eService', simReg: 'Aplikacja Rejestrator', hours: '09:30–19:00' }, lastContactAt: addDays(today, -6), notes: 'Sam aktywnie rejestruje karty i wymienia klientom stare SIM 3G na LTE/5G. Bierze udział w konkursie Q4 Plush.', createdAt: now },
    { id: 'c4', name: 'Stacja Paliw „Petro-Kociewie”', nip: '5924405004', segment: 'A', status: 'active', industry: 'Stacja paliw 24h', city: 'Pruszcz Gdański', street: 'ul. Zastawna 18', postal: '83-000', lat: 54.2618, lng: 18.6365, phone: '+48 665 890 404', email: 'kierownik@petrokociewie-demo.pl', contactPerson: 'Tomasz Bąk', contactRole: 'Kierownik stacji', meta: { pointType: 'Stacja paliw 24h', terminal: 'epay', simReg: 'Terminal epay', hours: 'Całodobowy (24h)' }, lastContactAt: addDays(today, -16), notes: 'Kierowcy ciężarówek i dojeżdżający do A1. Wymaga pilnego uzupełnienia doładowań 30 zł i wymiany wobblera przy 2. kasie.', createdAt: now },
    { id: 'c5', name: 'Delikatesy „Za Rogiem”', nip: '5865506005', segment: 'B', status: 'active', industry: 'Delikatesy', city: 'Gdynia', street: 'ul. Świętojańska 84', postal: '81-388', lat: 54.5134, lng: 18.5389, phone: '+48 509 712 505', email: 'biuro@zarogiem-gdynia-demo.pl', contactPerson: 'Beata Pawlak', contactRole: 'Kierownik sklepu', meta: { pointType: 'Delikatesy', terminal: 'PayTel', simReg: 'Terminal PayTel', hours: '06:30–21:00' }, lastContactAt: addDays(today, -9), notes: 'Orange postawił tam ostatnio nowy stand — wynegocjować równorzędne miejsce po prawej stronie kasy głównej.', createdAt: now },
    { id: 'c6', name: 'Sklep 24h „Nocny & Prasa”', nip: '5866607006', segment: 'B', status: 'active', industry: 'Monopolowo-spożywczy', city: 'Gdynia', street: 'ul. Morska 145', postal: '81-222', lat: 54.5318, lng: 18.4945, phone: '+48 533 204 606', email: 'nocny.morska@demo.pl', contactPerson: 'Łukasz Górski', contactRole: 'Właściciel', meta: { pointType: 'Sklep 24h', terminal: 'epay', simReg: 'Brak (do wdrożenia)', hours: 'Całodobowy (24h)' }, lastContactAt: addDays(today, -23), notes: 'Sprzedaje dużo doładowań, ale wciąż nie uruchomił rejestracji SIM. Pokazać premię 8 zł za rejestrację!', createdAt: now },
    { id: 'c7', name: 'Mini Market „Słoneczko”', nip: '5927708007', segment: 'B', status: 'active', industry: 'Spożywczy', city: 'Tczew', street: 'ul. Wojska Polskiego 19', postal: '83-110', lat: 54.0924, lng: 18.7779, phone: '+48 504 512 707', email: 'sloneczko.tczew@demo.pl', contactPerson: 'Joanna Michalska', contactRole: 'Właścicielka', meta: { pointType: 'Mini market', terminal: 'PayTel', simReg: 'Aplikacja Rejestrator', hours: '06:00–21:00' }, lastContactAt: addDays(today, -12), notes: 'Duże osiedle Suchostrzygi. 3 kasjerki — chętnie biorą udział w konkursach premiowych.', createdAt: now },
    { id: 'c8', name: 'Punkt Kurierski i Prasa „Paczka+”', nip: '5938809008', segment: 'B', status: 'prospect', industry: 'Usługi / Prasa', city: 'Starogard Gdański', street: 'ul. Hallera 7', postal: '83-200', lat: 53.9675, lng: 18.5266, phone: '+48 601 889 808', email: 'kontakt@paczkaplus-stg-demo.pl', contactPerson: 'Rafał Nowakowski', contactRole: 'Właściciel', meta: { pointType: 'Punkt usługowy', terminal: 'eService', simReg: 'Brak (prospekt)', hours: '08:00–18:00' }, lastContactAt: addDays(today, -5), notes: 'Ponad 180 odbiorów paczek dziennie! Zainteresowany pierwszym pakietem Start 50 + stojakiem przy ladzie.', createdAt: now },
    { id: 'c9', name: 'Sklep „Kaszubianka”', nip: '5899910009', segment: 'C', status: 'dormant', industry: 'Wielobranżowy', city: 'Kartuzy', street: 'ul. 3 Maja 14', postal: '83-300', lat: 54.3342, lng: 18.1981, phone: '+48 793 115 909', email: 'kaszubianka@demo.pl', contactPerson: 'Stanisław Kulas', contactRole: 'Właściciel', meta: { pointType: 'Sklep wiejski/osiedlowy', terminal: 'epay', simReg: 'Terminal epay', hours: '06:30–19:00' }, lastContactAt: addDays(today, -39), notes: 'Od ponad miesiąca brak zamówienia starterów. Stary stojak do wymiany, zapytać o migrację 3G w okolicy.', createdAt: now },
    { id: 'c10', name: 'Kiosk „Przystanek SKM Rumia”', nip: '5881011010', segment: 'B', status: 'active', industry: 'Prasa / Kiosk', city: 'Rumia', street: 'ul. Starowiejska 4', postal: '84-230', lat: 54.5712, lng: 18.3879, phone: '+48 515 742 010', email: 'skm.rumia@demo.pl', contactPerson: 'Ewa Jankowska', contactRole: 'Kierownik', meta: { pointType: 'Kiosk przy SKM', terminal: 'PayTel', simReg: 'Terminal PayTel', hours: '05:45–20:30' }, lastContactAt: addDays(today, -8), notes: 'Świetna ekspozycja w witrynie. Zamawia regularnie Plush 5G i doładowania 30 zł.', createdAt: now },
    { id: 'c11', name: 'Sklep „ABC Rynek”', nip: '5831112011', segment: 'C', status: 'active', industry: 'Spożywczy', city: 'Gdańsk', street: 'ul. Kartuska 214', postal: '80-122', lat: 54.3435, lng: 18.5892, phone: '+48 692 311 111', email: 'abc.kartuska@demo.pl', contactPerson: 'Piotr Majewski', contactRole: 'Właściciel', meta: { pointType: 'Sklep ABC', terminal: 'epay', simReg: 'Aplikacja Rejestrator', hours: '06:30–21:00' }, lastContactAt: addDays(today, -11), notes: 'Mały metraż — potrzebuje wąskiego stojaka i naklejki na szybę.', createdAt: now },
    { id: 'c12', name: 'Delikatesy „Bursztynowe”', nip: '5851213012', segment: 'B', status: 'prospect', industry: 'Spożywczo-alkoholowy', city: 'Gdańsk', street: 'ul. Chłopska 32', postal: '80-350', lat: 54.4125, lng: 18.5912, phone: '+48 507 624 212', email: 'bursztynowe.przymorze@demo.pl', contactPerson: 'Agnieszka Sikora', contactRole: 'Właścicielka', meta: { pointType: 'Delikatesy', terminal: 'Brak', simReg: 'Brak (prospekt)', hours: '07:00–22:00' }, lastContactAt: addDays(today, -7), notes: 'Nowo otwarty sklep na Przymorzu (2 kasy). Rozmawiamy o wdrożeniu starterów Plus/Plush od przyszłego tygodnia.', createdAt: now },
  ];

  const visits = [
    { id: 'v1', date: addDays(today, -1), time: '09:00', durationMin: 30, clientId: 'c10', purpose: 'Audyt POSM + zatowarowanie starterów', status: 'done', checkInAt: `${addDays(today, -1)}T09:02:00`, checkOutAt: `${addDays(today, -1)}T09:31:00`, km: 28, auditScore: 95, report: { outcome: 'order', summary: 'Stojak Plush czysty, powieszony nowy wobbler 1 zł = 10 GB. Uzupełniono Plush 5G i kody 30 zł. Zarejestrowano 24 SIM w ostatnim tygodniu.', orderValue: 1860, nextStep: 'Dowieźć 10 ulotek o wyłączaniu 3G', nextDate: addDays(today, 6) }, createdAt: now },
    { id: 'v2', date: addDays(today, -1), time: '11:00', durationMin: 35, clientId: 'c5', purpose: 'Wdrożenie materiałów „1 zł = 1 dzień i 10 GB”', status: 'done', checkInAt: `${addDays(today, -1)}T11:05:00`, checkOutAt: `${addDays(today, -1)}T11:40:00`, km: 14, auditScore: 70, report: { outcome: 'offer', summary: 'Orange przejął lewą stronę kasy. Ustalono pakiet Start 50 z nowym stojakiem Plus po prawej stronie od poniedziałku.', orderValue: null, nextStep: 'Potwierdzić miejsce przy kasie z p. Beatą', nextDate: addDays(today, 1) }, createdAt: now },
    { id: 'v3', date: addDays(today, -1), time: '13:30', durationMin: 25, clientId: 'c11', purpose: 'Akcja wyłączania 3G — pakiety wymiany SIM LTE/5G', status: 'done', checkInAt: `${addDays(today, -1)}T13:33:00`, checkOutAt: `${addDays(today, -1)}T13:58:00`, km: 21, auditScore: 80, report: { outcome: 'info', summary: 'Przekazano pakiet kart wymiany 3G→LTE/5G i naklejkę na drzwi. Stan starterów na ok. 10 dni.', orderValue: null, nextStep: 'Telefon po weekendzie ws. domówienia', nextDate: addDays(today, 3) }, createdAt: now },
    // Dziś
    { id: 'v4', date: today, time: '08:30', durationMin: 30, clientId: 'c2', purpose: 'Audyt POSM + zatowarowanie starterów UA i Plus', status: 'done', checkInAt: `${today}T08:31:00`, checkOutAt: `${today}T09:00:00`, km: 6, auditScore: 100, report: { outcome: 'order', summary: 'Wzorowa ekspozycja przy okienku! Zamówiono Zestaw Top Punkt 100 + 2× pakiety doładowań 30 zł. 38 aktywacji SIM w 7 dni.', orderValue: 2140, nextStep: 'Zgłosić punkt do rankingu Q4 Plush', nextDate: addDays(today, 2) }, createdAt: now },
    { id: 'v5', date: today, time: '10:00', durationMin: 35, clientId: 'c1', purpose: 'Wdrożenie materiałów „1 zł = 10 GB” + kontrola 3G', status: 'planned', checkInAt: null, checkOutAt: null, km: 7, report: null, createdAt: now },
    { id: 'v6', date: today, time: '11:45', durationMin: 40, clientId: 'c3', purpose: 'Szkolenie kasjerów i konkurs premiowy Plush', status: 'planned', checkInAt: null, checkOutAt: null, km: 11, report: null, createdAt: now },
    { id: 'v7', date: today, time: '13:30', durationMin: 35, clientId: 'c12', purpose: 'Pozyskanie nowego punktu sprzedaży (startery)', status: 'planned', checkInAt: null, checkOutAt: null, km: 6, report: null, createdAt: now },
    { id: 'v8', date: today, time: '15:15', durationMin: 30, clientId: 'c4', purpose: 'Pilne uzupełnienie doładowań 30 zł + wobbler', status: 'planned', checkInAt: null, checkOutAt: null, km: 22, report: null, createdAt: now },
    // Jutro
    { id: 'v9', date: addDays(today, 1), time: '09:30', durationMin: 40, clientId: 'c7', purpose: 'Audyt POSM + konkurs kasjerek', status: 'planned', checkInAt: null, checkOutAt: null, km: 34, report: null, createdAt: now },
    { id: 'v10', date: addDays(today, 1), time: '11:30', durationMin: 45, clientId: 'c8', purpose: 'Pierwsze wdrożenie pakietu Start 50 + Rejestrator', status: 'planned', checkInAt: null, checkOutAt: null, km: 26, report: null, createdAt: now },
    { id: 'v11', date: addDays(today, 2), time: '10:00', durationMin: 35, clientId: 'c6', purpose: 'Konfiguracja aplikacji „Rejestrator SIM”', status: 'planned', checkInAt: null, checkOutAt: null, km: 24, report: null, createdAt: now },
  ];

  const orders = [
    // Bieżący miesiąc
    { id: 'o1', number: mkOrderNumber(today, 1), clientId: 'c2', date: today, valueNet: 2140, status: 'new', source: 'visit', visitId: 'v4', dealId: null, simUnits: 100, note: 'Zestaw Top Punkt 100 + 2× e-doładowania 30 zł + POSM', items: [{ productId: 'p8', name: products[7].name, sku: 'PLS-PACK-100', qty: 1, unit: 'zest.', unitPrice: 310, discountPct: 0, vatRate: 23 }, { productId: 'p10', name: products[9].name, sku: 'PLS-TOP-30', qty: 3, unit: 'pak.', unitPrice: 552, discountPct: 0, vatRate: 0 }, { productId: 'p1', name: products[0].name, sku: 'PLS-ST-5', qty: 50, unit: 'szt.', unitPrice: 3.45, discountPct: 0, vatRate: 23 }], createdAt: now },
    { id: 'o2', number: mkOrderNumber(today, 2), clientId: 'c10', date: addDays(today, -1), valueNet: 1860, status: 'completed', source: 'visit', visitId: 'v1', dealId: null, simUnits: 45, note: 'Plush 5G (45 szt.) + e-doładowania 30 zł (3 pak.)', createdAt: now },
    { id: 'o3', number: mkOrderNumber(today, 3), clientId: 'c1', date: mkMonthDate(today, 0, 2), valueNet: 4920, status: 'completed', source: 'visit', visitId: null, dealId: null, simUnits: 60, note: 'Start 50 + e-doładowania 15/30/50 zł + kable GSM', createdAt: now },
    { id: 'o4', number: mkOrderNumber(today, 4), clientId: 'c3', date: mkMonthDate(today, 0, 3), valueNet: 6450, status: 'completed', source: 'phone', visitId: null, dealId: 'd8', simUnits: 85, note: 'Top Punkt 100 + doładowania + 3× pakiet wymiany 3G→5G', createdAt: now },
    { id: 'o5', number: mkOrderNumber(today, 5), clientId: 'c4', date: mkMonthDate(today, 0, 4), valueNet: 5380, status: 'processing', source: 'email', visitId: null, dealId: null, simUnits: 40, note: 'Doładowania 30/50 zł (stacja 24h) + startery UA', createdAt: now },
    { id: 'o6', number: mkOrderNumber(today, 6), clientId: 'c7', date: mkMonthDate(today, 0, 5), valueNet: 3890, status: 'completed', source: 'visit', visitId: null, dealId: null, simUnits: 35, note: 'Mix Plus 5 zł / Konto Ważne Rok + kody 30 zł', createdAt: now },
    { id: 'o7', number: mkOrderNumber(today, 7), clientId: 'c5', date: mkMonthDate(today, 0, 5), valueNet: 4210, status: 'completed', source: 'visit', visitId: null, dealId: null, simUnits: 30, note: 'Zatowarowanie grudniowe + doładowania 30 zł', createdAt: now },
    { id: 'o8', number: mkOrderNumber(today, 8), clientId: 'c6', date: mkMonthDate(today, 0, 6), valueNet: 3450, status: 'processing', source: 'phone', visitId: null, dealId: null, simUnits: 20, note: 'Doładowania nocne 15/30/50 zł', createdAt: now },
    { id: 'o9', number: mkOrderNumber(today, 9), clientId: 'c11', date: mkMonthDate(today, 0, 6), valueNet: 2180, status: 'completed', source: 'offer', visitId: null, dealId: null, simUnits: 25, note: 'Startery Plus 5 zł + pakiet e-doładowań', createdAt: now },
    // Poprzednie 5 miesięcy
    { id: 'oh1', number: mkOrderNumber(mkMonthDate(today, -1, 10), 1), clientId: 'c2', date: mkMonthDate(today, -1, 10), valueNet: 12400, status: 'completed', source: 'visit', simUnits: 110, note: 'Zatowarowania XI — Dworzec Główny', createdAt: now },
    { id: 'oh2', number: mkOrderNumber(mkMonthDate(today, -1, 16), 2), clientId: 'c3', date: mkMonthDate(today, -1, 16), valueNet: 14800, status: 'completed', source: 'offer', simUnits: 95, note: 'Pakiet jesienny Plush + doładowania', createdAt: now },
    { id: 'oh3', number: mkOrderNumber(mkMonthDate(today, -1, 22), 3), clientId: 'c4', date: mkMonthDate(today, -1, 22), valueNet: 11900, status: 'completed', source: 'phone', simUnits: 60, note: 'Doładowania stacja A1', createdAt: now },
    { id: 'oh4', number: mkOrderNumber(mkMonthDate(today, -1, 26), 4), clientId: 'c1', date: mkMonthDate(today, -1, 26), valueNet: 10200, status: 'completed', source: 'visit', simUnits: 70, note: 'Uzupełnienie Wrzeszcz', createdAt: now },
    { id: 'oh5', number: mkOrderNumber(mkMonthDate(today, -2, 12), 1), clientId: 'c2', date: mkMonthDate(today, -2, 12), valueNet: 16400, status: 'completed', source: 'visit', simUnits: 125, note: 'Start roku akademickiego — startery', createdAt: now },
    { id: 'oh6', number: mkOrderNumber(mkMonthDate(today, -2, 20), 2), clientId: 'c1', date: mkMonthDate(today, -2, 20), valueNet: 15800, status: 'completed', source: 'visit', simUnits: 105, note: 'Plush Milion Giga Wrzeszcz', createdAt: now },
    { id: 'oh7', number: mkOrderNumber(mkMonthDate(today, -2, 25), 3), clientId: 'c7', date: mkMonthDate(today, -2, 25), valueNet: 14100, status: 'completed', source: 'phone', simUnits: 75, note: 'Zatowarowanie Tczew', createdAt: now },
    { id: 'oh8', number: mkOrderNumber(mkMonthDate(today, -3, 14), 1), clientId: 'c3', date: mkMonthDate(today, -3, 14), valueNet: 22900, status: 'completed', source: 'visit', simUnits: 140, note: 'Koniec sezonu Sopot', createdAt: now },
    { id: 'oh9', number: mkOrderNumber(mkMonthDate(today, -3, 24), 2), clientId: 'c4', date: mkMonthDate(today, -3, 24), valueNet: 19600, status: 'completed', source: 'offer', simUnits: 90, note: 'Doładowania IX', createdAt: now },
    { id: 'oh10', number: mkOrderNumber(mkMonthDate(today, -4, 11), 1), clientId: 'c3', date: mkMonthDate(today, -4, 11), valueNet: 28400, status: 'completed', source: 'visit', simUnits: 190, note: 'Szczyt turystyczny Sopot', createdAt: now },
    { id: 'oh11', number: mkOrderNumber(mkMonthDate(today, -4, 21), 2), clientId: 'c2', date: mkMonthDate(today, -4, 21), valueNet: 23800, status: 'completed', source: 'visit', simUnits: 165, note: 'Dworzec — ruch wakacyjny', createdAt: now },
    { id: 'oh12', number: mkOrderNumber(mkMonthDate(today, -5, 15), 1), clientId: 'c1', date: mkMonthDate(today, -5, 15), valueNet: 20500, status: 'completed', source: 'visit', simUnits: 130, note: 'Wejście oferty 1 zł = 10 GB (VII 2026)', createdAt: now },
    { id: 'oh13', number: mkOrderNumber(mkMonthDate(today, -5, 25), 2), clientId: 'c5', date: mkMonthDate(today, -5, 25), valueNet: 19200, status: 'completed', source: 'phone', simUnits: 100, note: 'Start nowej oferty Plus', createdAt: now },
  ];

  const deals = [
    { id: 'd1', clientId: 'c12', title: 'Nowy punkt partnerski — pakiet Start 50 + terminal epay', value: 4600, stage: 'meeting', probability: 30, expectedClose: addDays(today, 9), notes: '2 kasy na Przymorzu, wysoki ruch pieszy.', createdAt: now, updatedAt: now },
    { id: 'd2', clientId: 'c8', title: 'Wdrożenie starterów Plus/Plush + aplikacja Rejestrator', value: 3800, stage: 'quote', probability: 50, expectedClose: addDays(today, 4), notes: 'Wysłano zestawienie prowizji 8 zł za rejestrację SIM.', createdAt: now, updatedAt: now },
    { id: 'd3', clientId: 'c6', title: 'Uruchomienie rejestracji SIM + pakiet nocny Top 100', value: 5200, stage: 'negotiation', probability: 75, expectedClose: addDays(today, 5), notes: 'Właściciel chce stojak podświetlany przy oknie nocnym.', createdAt: now, updatedAt: now },
    { id: 'd4', clientId: 'c5', title: 'Ekspozycja premium po prawej stronie kasy + doładowania', value: 4900, stage: 'quote', probability: 50, expectedClose: addDays(today, 3), notes: 'Kontra na nowy stand Orange.', createdAt: now, updatedAt: now },
    { id: 'd5', clientId: 'c4', title: 'Pakiet świąteczny doładowań + stojak akcesoriów GSM', value: 7800, stage: 'negotiation', probability: 75, expectedClose: addDays(today, 6), notes: 'Kierownik stacji prosi o termin 21 dni.', createdAt: now, updatedAt: now },
    { id: 'd6', clientId: 'c9', title: 'Reaktywacja punktu Kartuzy + pakiet migracyjny 3G→5G', value: 2400, stage: 'lead', probability: 10, expectedClose: addDays(today, 18), notes: 'Wymiana starego stojaka.', createdAt: now, updatedAt: now },
    { id: 'd7', clientId: 'c7', title: 'Dodatkowy stojak Plush przy 2. kasie (konkurs Q4)', value: 3600, stage: 'meeting', probability: 30, expectedClose: addDays(today, 12), notes: '3 aktywne kasjerki.', createdAt: now, updatedAt: now },
    { id: 'd8', clientId: 'c3', title: 'Kwartalny pakiet VIP — Sopot Monciak (3G→5G)', value: 6450, stage: 'won', probability: 100, expectedClose: addDays(today, -3), notes: 'Zrealizowano i zaksięgowano.', createdAt: now, updatedAt: now },
    { id: 'd9', clientId: 'c11', title: 'Zestaw ładowarek GSM (dodatkowa półka)', value: 1900, stage: 'lost', probability: 0, expectedClose: addDays(today, -10), lostReason: 'Brak miejsca przy wąskiej ladzie kasowej', notes: 'Wrócić po remoncie sklepu wiosną.', createdAt: now, updatedAt: now },
  ];

  const tasks = [
    { id: 't1', title: 'Zadzwonić do Petro-Kociewie — potwierdzić dostawę kodów 30 zł', type: 'call', clientId: 'c4', dealId: 'd5', dueDate: addDays(today, -1), dueTime: '09:30', priority: 'high', done: false, notes: 'Zapas kodów na stacji spadł poniżej 20%.', createdAt: now },
    { id: 't2', title: 'Zabrać 2 stojaki plexiglass i 60 ulotek „Wyłączamy 3G” do auta', type: 'other', clientId: null, dealId: null, dueDate: today, dueTime: '08:00', priority: 'high', done: false, notes: 'Dla U Grażyny, Monciak i Bursztynowe.', createdAt: now },
    { id: 't3', title: 'Wysłać regulamin konkursu „Rejestracja z Plusem” do Paczka+', type: 'email', clientId: 'c8', dealId: 'd2', dueDate: today, dueTime: '14:00', priority: 'medium', done: false, notes: 'Bonus 8 zł za każdą poprawną rejestrację.', createdAt: now },
    { id: 't4', title: 'Potwierdzić miejsce ekspozycji obok kasy z p. Beatą', type: 'call', clientId: 'c5', dealId: 'd4', dueDate: addDays(today, 1), dueTime: '10:00', priority: 'medium', done: false, notes: 'Po wczorajszym audycie (70%).', createdAt: now },
    { id: 't5', title: 'Zgłosić Kiosk Dworzec do rankingu Top Ekspozycja Q4', type: 'other', clientId: 'c2', dealId: null, dueDate: addDays(today, 2), dueTime: '12:00', priority: 'low', done: false, notes: 'Audyt 100%, 38 aktywacji w tydzień.', createdAt: now },
    { id: 't6', title: 'Przesłać miesięczne zestawienie kilometrówki do centrali', type: 'other', clientId: null, dealId: null, dueDate: addDays(today, 5), dueTime: '16:00', priority: 'low', done: false, notes: 'Eksport CSV z zakładki Mapa i Kilometrówka.', createdAt: now },
    { id: 't7', title: 'Rozliczyć karty wymiany SIM 3G→5G z Salonikiem Komórka', type: 'call', clientId: 'c3', dealId: null, dueDate: addDays(today, -2), dueTime: '11:00', priority: 'medium', done: true, doneAt: now, notes: 'Wszystkie 20 kart poprawnie zewidencjonowane.', createdAt: now },
  ];

  const audits = [
    { id: 'a1', clientId: 'c2', visitId: 'v4', date: today, score: 100, checks: { stand: true, sticker: true, wobbler: true, plus_sku: true, plush_ua: true, terminal: true, lte_3g: true, training: true }, oosIds: [], lowStockIds: ['p2'], posmIssued: { posm_wob: 2, posm_3g: 15 }, simActivations: 38, competitorBrand: 'Play', competitorNote: 'Play zmniejszył ekspozycję do 1 kieszeni.', photoDataUrl: '', photoCaption: '', notes: 'Wzorowy punkt, kasjerzy aktywnie polecają 1 zł = 10 GB i UA 1000 min.' },
    { id: 'a2', clientId: 'c10', visitId: 'v1', date: addDays(today, -1), score: 95, checks: { stand: true, sticker: true, wobbler: true, plus_sku: true, plush_ua: true, terminal: true, lte_3g: false, training: true }, oosIds: [], lowStockIds: ['p6'], posmIssued: { posm_wob: 1 }, simActivations: 24, competitorBrand: 'Orange', competitorNote: 'Standardowy cennik Orange Flex w witrynie.', photoDataUrl: '', photoCaption: '', notes: 'Brakowało tylko ulotek o wyłączaniu 3G — dowieźć za tydzień.' },
    { id: 'a3', clientId: 'c5', visitId: 'v2', date: addDays(today, -1), score: 70, checks: { stand: false, sticker: true, wobbler: true, plus_sku: true, plush_ua: false, terminal: true, lte_3g: true, training: true }, oosIds: ['p5'], lowStockIds: ['p1'], posmIssued: { posm_stk: 1, posm_wob: 1 }, simActivations: 11, competitorBrand: 'Orange', competitorNote: 'Nowy ekspozytor Orange na wprost klienta przy kasie #1!', photoDataUrl: '', photoCaption: '', notes: 'Brak Plush 5G (OOS). Przesunięty nasz stojak — do odbicia w poniedziałek.' },
    { id: 'a4', clientId: 'c11', visitId: 'v3', date: addDays(today, -1), score: 80, checks: { stand: true, sticker: true, wobbler: false, plus_sku: true, plush_ua: true, terminal: true, lte_3g: true, training: false }, oosIds: [], lowStockIds: [], posmIssued: { posm_3g: 10, posm_stk: 1 }, simActivations: 9, competitorBrand: 'T-Mobile', competitorNote: 'Brak zmian.', photoDataUrl: '', photoCaption: '', notes: 'Nowa pracownica na popołudniowej zmianie — przeszkolę przy kolejnej wizycie.' },
    { id: 'a5', clientId: 'c1', visitId: null, date: addDays(today, -8), score: 85, checks: { stand: true, sticker: true, wobbler: true, plus_sku: true, plush_ua: true, terminal: true, lte_3g: false, training: false }, oosIds: [], lowStockIds: ['p4'], posmIssued: { posm_plk: 1 }, simActivations: 29, competitorBrand: 'Play', competitorNote: 'Plakat Play na drzwiach sąsiedniego sklepu.', photoDataUrl: '', photoCaption: '', notes: 'Bardzo wysoka rotacja Plush Milion Giga.' },
    { id: 'a6', clientId: 'c4', visitId: null, date: addDays(today, -16), score: 60, checks: { stand: true, sticker: true, wobbler: false, plus_sku: false, plush_ua: true, terminal: true, lte_3g: false, training: false }, oosIds: ['p1', 'p10'], lowStockIds: ['p2'], posmIssued: {}, simActivations: 14, competitorBrand: 'Lycamobile', competitorNote: 'Agresywna ekspozycja Lycamobile dla kierowców TIR.', photoDataUrl: '', photoCaption: '', notes: 'Stary wobbler odklejony, pilna wizyta i domówienie Plus 5 zł.' },
  ];

  const posmStock = [
    { id: 'posm_std', name: 'Stojak kasowy plexiglass Plus/Plush', unit: 'szt.', qty: 6, minQty: 3, issuedTotal: 14 },
    { id: 'posm_wob', name: 'Wobbler „1 zł = 1 dzień i 10 GB”', unit: 'szt.', qty: 24, minQty: 10, issuedTotal: 46 },
    { id: 'posm_stk', name: 'Naklejka na drzwi „Tu kupisz i zarejestrujesz Plus”', unit: 'szt.', qty: 18, minQty: 8, issuedTotal: 32 },
    { id: 'posm_plk', name: 'Plakat A3 „Plush Milion Giga 5G”', unit: 'szt.', qty: 11, minQty: 6, issuedTotal: 27 },
    { id: 'posm_3g', name: 'Ulotka „Wyłączamy 3G (XII 2026) — wymień SIM”', unit: 'szt.', qty: 85, minQty: 40, issuedTotal: 215 },
  ];

  const campaigns = [
    { id: 'cmp1', title: 'Rejestracja z Plusem — premia dla sklepów', badge: 'PRIORYTET Q4', description: 'Sklep otrzymuje 8 zł premii za każdy zarejestrowany i aktywowany starter Plus/Plush.', unit: 'SIM', target: 320, current: 245, bonusPerUnit: 6, endsAt: addDays(today, 24) },
    { id: 'cmp2', title: 'Akcja „Wyłączamy 3G” — migracja SIM LTE/5G', badge: 'GRUDZIEŃ 2026', description: 'Wyposażenie punktów w ulotki i czyste karty USIM LTE/5G (wyłączenie 3G od XII 2026).', unit: 'punktów', target: 12, current: 8, bonusPerUnit: 25, endsAt: addDays(today, 20) },
    { id: 'cmp3', title: 'Konkurs: Top Ekspozycja Plush „Milion Giga”', badge: 'KONKURS POSM', description: 'Punkty z wynikiem audytu ≥ 85% i zdjęciem stojaka przy kasie.', unit: 'audytów ≥85%', target: 10, current: 6, bonusPerUnit: 40, endsAt: addDays(today, 18) },
  ];

  const competitors = [
    { id: 'co1', clientId: 'c5', date: addDays(today, -1), brand: 'Orange', activity: 'Nowy ekspozytor przykasowy „Miesiąc bez limitu”', priceInfo: 'Starter 5 zł · rabat hurt. −12%', threat: 'high', notes: 'Przesunęli nasz stojak w głąb lady — umówiona rozmowa o powrót obok kasy.' },
    { id: 'co2', clientId: 'c4', date: addDays(today, -5), brand: 'Lycamobile', activity: 'Pakiet międzynarodowy dla kierowców przy kasie #2', priceInfo: 'Starter 5 zł · duża marża dla kasjera', threat: 'med', notes: 'Mocniej pokazać nasz starter Plus UA 1000 min.' },
    { id: 'co3', clientId: 'c1', date: addDays(today, -8), brand: 'Play', activity: 'Plakaty „Virgin / Play na Kartę 5G” w okolicy uczelni', priceInfo: 'Pakiet 35 zł / 30 dni', threat: 'med', notes: 'Nasz Plush Milion Giga (1 000 000 GB) ma wyraźnie lepszą ofertę dla studentów.' },
    { id: 'co4', clientId: 'c10', date: addDays(today, -10), brand: 'T-Mobile', activity: 'Wymiana naklejek na drzwiach kiosków SKM', priceInfo: 'Starter 5 zł', threat: 'low', notes: 'Brak nowych promocji cenowych.' },
  ];

  const expenses = [
    { id: 'ex1', date: today, category: 'parking', title: 'Strefa płatnego parkowania — Gdańsk Główny', km: 0, ratePerKm: 0, amount: 14.50, clientId: 'c2', notes: 'Postój 45 min przy dworcu' },
    { id: 'ex2', date: addDays(today, -1), category: 'mileage', title: 'Trasa Rumia – Gdynia – Gdańsk (3 punkty)', km: 63, ratePerKm: 1.15, amount: 72.45, clientId: null, notes: 'Automatycznie z wizyt v1–v3' },
    { id: 'ex3', date: addDays(today, -3), category: 'highway', title: 'Autostrada A1 — węzeł Rusocin ↔ Stanisławie', km: 0, ratePerKm: 0, amount: 12.00, clientId: 'c7', notes: 'Dojazd do Tczewa i Starogardu' },
    { id: 'ex4', date: addDays(today, -4), category: 'mileage', title: 'Objazd Trójmiasto + Pruszcz Gdański', km: 84, ratePerKm: 1.15, amount: 96.60, clientId: null, notes: 'Wizyta serwisowa + dostawa POSM' },
    { id: 'ex5', date: addDays(today, -6), category: 'parking', title: 'Parking Sopot Centrum (Monciak)', km: 0, ratePerKm: 0, amount: 18.00, clientId: 'c3', notes: 'Salonik Komórka' },
  ];

  const activities = [
    { id: 'ac1', at: `${today}T09:00:00`, type: 'visit_done', text: 'Wizyta u Kiosk Prasowy „Dworzec Główny” — Zamówienie (2 140 zł) · Audyt 100%', clientId: 'c2' },
    { id: 'ac2', at: `${today}T08:55:00`, type: 'audit', text: 'Audyt POSM: Kiosk Prasowy „Dworzec Główny” — wynik 100% (38 aktywacji SIM)', clientId: 'c2' },
    { id: 'ac3', at: `${addDays(today, -1)}T11:40:00`, type: 'audit', text: 'Audyt POSM: Delikatesy „Za Rogiem” — wynik 70% (wykryto brak Plush 5G)', clientId: 'c5' },
    { id: 'ac4', at: `${addDays(today, -1)}T09:31:00`, type: 'order', text: 'Zatowarowanie 1 860 zł — Kiosk „Przystanek SKM Rumia”', clientId: 'c10' },
    { id: 'ac5', at: `${addDays(today, -2)}T16:15:00`, type: 'deal_stage', text: 'Uruchomienie rejestracji SIM (Sklep 24h „Nocny”) → Negocjacje', clientId: 'c6' },
  ];

  return {
    version: 2,
    domainId: 'plus-retail',
    meta: { createdAt: now, updatedAt: now },
    settings,
    clients,
    products,
    visits,
    deals,
    orders,
    tasks,
    audits,
    posmStock,
    campaigns,
    competitors,
    expenses,
    activities,
  };
}

/* ==========================================================================
   Seed 2: Dystrybucja B2B · Opakowania i Przemysł (klasyczny NORD-PAK)
   ========================================================================== */

function seedB2BPack(today, now, appearance) {
  const settings = {
    repName: 'Michał Zawadzki',
    company: 'NORD-PAK Dystrybucja B2B',
    territory: 'Pomorze i Kujawy',
    monthlyTarget: 185000,
    commissionRate: 4,
    unitBonus: 12,
    unitTarget: 140,
    mileageRate: 1.15,
    vehicleType: 'car_over_900',
    theme: appearance.theme || 'light',
    accent: appearance.accent || 'cobalt',
    density: appearance.density || 'modern',
    routeStartCity: 'Gdańsk',
    demoMode: true,
  };

  const products = [
    { id: 'bp1', sku: 'NP-STR-23M', name: 'Folia stretch maszynowa 23 µm (150% pre-stretch)', category: 'Folie', unit: 'pal.', priceNet: 3250, retailPrice: 3690, vatRate: 23, marginPct: 18, bonusPln: 15, minStock: 4, suggestedQty: 6, isTop: true, isPromo: true, promoText: '−5% od 6 palet', isSim: true, simCount: 1, isPosm: false, description: '45 rolek na palecie, rolka 16 kg netto, wysoka odporność na przebicie.' },
    { id: 'bp2', sku: 'NP-STR-17R', name: 'Folia stretch ręczna 17 µm (3 kg brutto)', category: 'Folie', unit: 'kart.', priceNet: 148, retailPrice: 175, vatRate: 23, marginPct: 22, bonusPln: 4, minStock: 10, suggestedQty: 20, isTop: true, isPromo: false, promoText: '', isSim: false, isPosm: false, description: 'Karton 6 rolek, transparentna lub czarna.' },
    { id: 'bp3', sku: 'NP-KRT-6040', name: 'Karton klapowy 600×400×400 5-warstwowy BC', category: 'Kartony', unit: 'pal.', priceNet: 1890, retailPrice: 2150, vatRate: 23, marginPct: 21, bonusPln: 12, minStock: 3, suggestedQty: 5, isTop: true, isPromo: false, promoText: '', isSim: true, simCount: 1, isPosm: false, description: '250 szt. na palecie, certyfikat FSC.' },
    { id: 'bp4', sku: 'NP-TSM-SOL', name: 'Taśma pakowa kauczuk naturalny (solvent) 48/66', category: 'Taśmy', unit: 'kart.', priceNet: 162, retailPrice: 192, vatRate: 23, marginPct: 25, bonusPln: 5, minStock: 8, suggestedQty: 15, isTop: true, isPromo: true, promoText: 'Do chłodni do −20°C', isSim: false, isPosm: false, description: '36 rolek/karton — idealna dla branży ColdChain i spożywczej.' },
    { id: 'bp5', sku: 'NP-ETY-100', name: 'Etykiety termiczne 100×150 mm (rolka 500 szt.)', category: 'Etykiety', unit: 'kart.', priceNet: 295, retailPrice: 345, vatRate: 23, marginPct: 24, bonusPln: 8, minStock: 5, suggestedQty: 10, isTop: false, isPromo: false, promoText: '', isSim: false, isPosm: false, description: '24 rolki/karton, mocny klej kauczukowy.' },
    { id: 'bp6', sku: 'NP-BHP-RKW', name: 'Rękawice robocze nitrylowe Heavy-Duty (120 par)', category: 'BHP', unit: 'kart.', priceNet: 420, retailPrice: 495, vatRate: 23, marginPct: 28, bonusPln: 10, minStock: 2, suggestedQty: 4, isTop: false, isPromo: false, promoText: '', isSim: false, isPosm: false, description: 'Norma EN 388, rozmiary 8–11.' },
    { id: 'bp7', sku: 'NP-CHM-EKO', name: 'Koncentrat myjąco-dezynfekujący HoReCa EKO 5L', category: 'Chemia prof.', unit: 'szt.', priceNet: 74, retailPrice: 92, vatRate: 23, marginPct: 31, bonusPln: 3, minStock: 10, suggestedQty: 16, isTop: false, isPromo: true, promoText: 'Ecolabel EU', isSim: false, isPosm: false, description: 'Biodegradowalny, z możliwością systemu dozowników.' },
    { id: 'bp8', sku: 'NP-BB-100', name: 'Folia bąbelkowa B1 1,0×100 m (5 rolek)', category: 'Folie', unit: 'pak.', priceNet: 380, retailPrice: 440, vatRate: 23, marginPct: 20, bonusPln: 6, minStock: 3, suggestedQty: 6, isTop: false, isPromo: false, promoText: '', isSim: false, isPosm: false, description: 'Do meblarstwa i e-commerce.' },
    { id: 'bp9', sku: 'NP-TAKE-KFT', name: 'Opakowania takeaway Kraft eko (zestaw 500 szt.)', category: 'HoReCa', unit: 'kart.', priceNet: 265, retailPrice: 315, vatRate: 23, marginPct: 26, bonusPln: 6, minStock: 4, suggestedQty: 8, isTop: false, isPromo: false, promoText: '', isSim: false, isPosm: false, description: 'Zgodne z dyrektywą SUP.' },
    { id: 'bp10', sku: 'POSM-KAT', name: 'Wzornik folii + Katalog NORD-PAK 2026', category: 'Próbki', unit: 'kpl.', priceNet: 0, retailPrice: 0, vatRate: 23, marginPct: 0, bonusPln: 0, minStock: 1, suggestedQty: 1, isTop: false, isPromo: false, promoText: 'Bezpłatna próbka', isSim: false, isPosm: true, description: 'Teczka z próbkami 12–30 µm i certyfikatami.' },
  ];

  const clients = [
    { id: 'c1', name: 'Baltic Food Group Sp. z o.o.', nip: '9571100001', segment: 'A', status: 'active', industry: 'Produkcja spożywcza', city: 'Gdańsk', street: 'ul. Przemysłowa 14', postal: '80-298', lat: 54.3915, lng: 18.6512, phone: '+48 512 340 101', email: 'zakupy@balticfood-demo.pl', contactPerson: 'Anna Kowalczyk', contactRole: 'Kierownik Zakupów', meta: { pointType: 'Zakład produkcyjny', terminal: '120 000 zł / 30 dni', simReg: '3 rampy TIR', hours: '06:00–16:00' }, lastContactAt: addDays(today, -3), notes: 'Stałe dostawy folii stretch i kartonów. Potwierdzać logistykę dzień wcześniej.', createdAt: now },
    { id: 'c2', name: 'Hotel Marina & SPA Sopot', nip: '5852200002', segment: 'A', status: 'active', industry: 'HoReCa / Hotelarstwo', city: 'Sopot', street: 'al. Niepodległości 742', postal: '81-838', lat: 54.4418, lng: 18.5600, phone: '+48 602 118 220', email: 'a.nowak@marinaspa-demo.pl', contactPerson: 'Adam Nowak', contactRole: 'Dyrektor Operacyjny', meta: { pointType: 'Hotel 4*', terminal: '60 000 zł / 21 dni', simReg: 'Podjazd dostawczy', hours: '08:00–15:00' }, lastContactAt: addDays(today, -5), notes: 'Cykl zamówień chemii profesjonalnej co 3 tygodnie. Zainteresowani linią eko.', createdAt: now },
    { id: 'c3', name: 'Meblarstwo Kaszubskie Sp. j.', nip: '5893300003', segment: 'B', status: 'active', industry: 'Produkcja mebli', city: 'Kartuzy', street: 'ul. Gdańska 28', postal: '83-300', lat: 54.3340, lng: 18.2040, phone: '+48 793 455 019', email: 'biuro@meblekaszubskie-demo.pl', contactPerson: 'Piotr Stoltmann', contactRole: 'Właściciel', meta: { pointType: 'Fabryka mebli', terminal: '45 000 zł / 30 dni', simReg: 'Wózek widłowy', hours: '07:00–15:00' }, lastContactAt: addDays(today, -12), notes: 'Kupują folię bąbelkową, narożniki i taśmy. Duży wolumen przed świętami.', createdAt: now },
    { id: 'c4', name: 'Trójmiejska Logistyka ColdChain', nip: '9584400004', segment: 'A', status: 'active', industry: 'Logistyka i chłodnie', city: 'Pruszcz Gdański', street: 'ul. Logistyczna 7', postal: '83-000', lat: 54.2580, lng: 18.6480, phone: '+48 665 201 440', email: 'm.wisniewska@coldchain-demo.pl', contactPerson: 'Magdalena Wiśniewska', contactRole: 'Spec. ds. Zakupów', meta: { pointType: 'Centrum logistyczne', terminal: '150 000 zł / 45 dni', simReg: '8 ramp TIR', hours: '06:00–20:00' }, lastContactAt: addDays(today, -18), notes: 'Duże wolumeny stretch maszynowego i taśm solvent. Umowa konkurenta kończy się w tym kwartale.', createdAt: now },
    { id: 'c5', name: 'Piekarnia i Cukiernia Mestwin', nip: '5935500005', segment: 'B', status: 'active', industry: 'Piekarnictwo', city: 'Starogard Gdański', street: 'ul. Sikorskiego 11', postal: '83-200', lat: 53.9660, lng: 18.5320, phone: '+48 509 812 305', email: 'zamowienia@mestwin-demo.pl', contactPerson: 'Katarzyna Lewandowska', contactRole: 'Kierownik Sieci', meta: { pointType: '6 lokali', terminal: '35 000 zł / 21 dni', simReg: 'Winda + paleciak', hours: '07:00–14:00' }, lastContactAt: addDays(today, -9), notes: 'Opakowania wypiekowe z nadrukiem — próbki dostarczone.', createdAt: now },
    { id: 'c6', name: 'Gdynia ShipService Sp. z o.o.', nip: '5866600006', segment: 'B', status: 'prospect', industry: 'Stoczniowy', city: 'Gdynia', street: 'ul. Hutnicza 40', postal: '81-061', lat: 54.5480, lng: 18.4680, phone: '+48 601 774 902', email: 't.zielinski@shipservice-demo.pl', contactPerson: 'Tomasz Zieliński', contactRole: 'Kier. Utrzymania Ruchu', meta: { pointType: 'Magazyn techniczny', terminal: 'Do ustalenia', simReg: 'Plac manewrowy', hours: '07:00–15:00' }, lastContactAt: addDays(today, -6), notes: 'Pozyskany na targach. Potrzebują rękawic roboczych i sorbentów.', createdAt: now },
    { id: 'c7', name: 'Restauracje Smak Morza S.A.', nip: '5847700007', segment: 'B', status: 'active', industry: 'HoReCa', city: 'Gdynia', street: 'ul. Świętojańska 55', postal: '81-391', lat: 54.5170, lng: 18.5410, phone: '+48 533 900 118', email: 'zakupy@smakmorza-demo.pl', contactPerson: 'Marek Szymański', contactRole: 'Szef Zakupów', meta: { pointType: '4 restauracje', terminal: '40 000 zł / 21 dni', simReg: 'Dostawa bus', hours: '09:00–13:00' }, lastContactAt: addDays(today, -14), notes: 'Opakowania takeaway Kraft i chemia kuchenna.', createdAt: now },
    { id: 'c8', name: 'Agro-Tczew Przetwórstwo Warzyw', nip: '5928800008', segment: 'C', status: 'dormant', industry: 'Przetwórstwo rolne', city: 'Tczew', street: 'ul. Bałdowska 19', postal: '83-110', lat: 54.0950, lng: 18.7920, phone: '+48 504 112 890', email: 'biuro@agrotczew-demo.pl', contactPerson: 'Jan Kamiński', contactRole: 'Kier. Produkcji', meta: { pointType: 'Przetwórnia', terminal: '25 000 zł / 14 dni', simReg: 'Wózek widłowy', hours: '07:00–15:00' }, lastContactAt: addDays(today, -48), notes: 'Brak zamówień od 2 mies. — reaktywować przed nowym sezonem.', createdAt: now },
    { id: 'c9', name: 'NordBud Wykończenia Komercyjne', nip: '9579900009', segment: 'B', status: 'prospect', industry: 'Budownictwo', city: 'Rumia', street: 'ul. Przemysłowa 3', postal: '84-230', lat: 54.5730, lng: 18.3950, phone: '+48 515 663 210', email: 'p.dabrowski@nordbud-demo.pl', contactPerson: 'Paweł Dąbrowski', contactRole: 'Kier. Kontraktu', meta: { pointType: 'Biuro + magazyn', terminal: 'Do ustalenia', simReg: 'Winda', hours: '07:30–16:00' }, lastContactAt: addDays(today, -10), notes: 'Folie ochronne, taśmy malarskie, odzież BHP.', createdAt: now },
    { id: 'c10', name: 'Kujawski Park Przemysłowy', nip: '8791010010', segment: 'A', status: 'active', industry: 'Magazynowanie', city: 'Bydgoszcz', street: 'ul. Petersona 12', postal: '85-862', lat: 53.0950, lng: 18.0810, phone: '+48 608 441 510', email: 'magazyn@kpp-demo.pl', contactPerson: 'Robert Wójcik', contactRole: 'Dyrektor Logistyki', meta: { pointType: 'Magazyn centralny', terminal: '180 000 zł / 30 dni', simReg: '12 ramp TIR', hours: '06:00–22:00' }, lastContactAt: addDays(today, -11), notes: 'Kontrakt ramowy na stretch maszynowy.', createdAt: now },
  ];

  const visits = [
    { id: 'bv1', date: addDays(today, -1), time: '09:30', durationMin: 60, clientId: 'c3', purpose: 'Przegląd współpracy i folia bąbelkowa', status: 'done', checkInAt: `${addDays(today, -1)}T09:30:00`, checkOutAt: `${addDays(today, -1)}T10:30:00`, km: 32, auditScore: 90, report: { outcome: 'order', summary: 'Potwierdzono 20 pak. folii bąbelkowej + kartony na grudzień.', orderValue: 18400, nextStep: 'Potwierdzić awizację dostawy', nextDate: addDays(today, 2) }, createdAt: now },
    { id: 'bv2', date: today, time: '09:00', durationMin: 45, clientId: 'c1', purpose: 'Uzupełnienie zamówienia + próbki folii eko', status: 'planned', checkInAt: null, checkOutAt: null, km: 8, report: null, createdAt: now },
    { id: 'bv3', date: today, time: '11:30', durationMin: 60, clientId: 'c2', purpose: 'Prezentacja linii chemii EKO z dozownikami', status: 'planned', checkInAt: null, checkOutAt: null, km: 14, report: null, createdAt: now },
    { id: 'bv4', date: today, time: '14:00', durationMin: 45, clientId: 'c4', purpose: 'Negocjacje umowy ramowej Q1 (ColdChain)', status: 'planned', checkInAt: null, checkOutAt: null, km: 28, report: null, createdAt: now },
    { id: 'bv5', date: addDays(today, 1), time: '10:00', durationMin: 45, clientId: 'c6', purpose: 'Pierwsze spotkanie — rękawice i BHP', status: 'planned', checkInAt: null, checkOutAt: null, km: 26, report: null, createdAt: now },
  ];

  const orders = [
    { id: 'bo1', number: mkOrderNumber(today, 1), clientId: 'c1', date: mkMonthDate(today, 0, 2), valueNet: 42500, status: 'completed', source: 'visit', simUnits: 14, note: '10 pal. stretch maszynowy + 5 pal. kartonów BC', createdAt: now },
    { id: 'bo2', number: mkOrderNumber(today, 2), clientId: 'c4', date: mkMonthDate(today, 0, 3), valueNet: 38900, status: 'processing', source: 'offer', simUnits: 12, note: '12 pal. stretch 23 µm + taśmy solvent', createdAt: now },
    { id: 'bo3', number: mkOrderNumber(today, 3), clientId: 'c10', date: mkMonthDate(today, 0, 4), valueNet: 31200, status: 'completed', source: 'email', simUnits: 10, note: 'Stretch + etykiety termiczne', createdAt: now },
    { id: 'bo4', number: mkOrderNumber(today, 4), clientId: 'c3', date: addDays(today, -1), valueNet: 18400, status: 'new', source: 'visit', visitId: 'bv1', simUnits: 6, note: 'Folia bąbelkowa + kartony', createdAt: now },
    { id: 'bo5', number: mkOrderNumber(today, 5), clientId: 'c2', date: mkMonthDate(today, 0, 5), valueNet: 12600, status: 'completed', source: 'phone', simUnits: 3, note: 'Chemia profesjonalna + opakowania', createdAt: now },
    { id: 'boh1', number: mkOrderNumber(mkMonthDate(today, -1, 14), 1), clientId: 'c1', date: mkMonthDate(today, -1, 14), valueNet: 174000, status: 'completed', source: 'visit', simUnits: 118, note: 'Dostawy listopad', createdAt: now },
    { id: 'boh2', number: mkOrderNumber(mkMonthDate(today, -2, 15), 1), clientId: 'c4', date: mkMonthDate(today, -2, 15), valueNet: 192000, status: 'completed', source: 'offer', simUnits: 132, note: 'Dostawy październik', createdAt: now },
    { id: 'boh3', number: mkOrderNumber(mkMonthDate(today, -3, 18), 1), clientId: 'c10', date: mkMonthDate(today, -3, 18), valueNet: 165000, status: 'completed', source: 'visit', simUnits: 110, note: 'Dostawy wrzesień', createdAt: now },
    { id: 'boh4', number: mkOrderNumber(mkMonthDate(today, -4, 16), 1), clientId: 'c1', date: mkMonthDate(today, -4, 16), valueNet: 158000, status: 'completed', source: 'phone', simUnits: 104, note: 'Dostawy sierpień', createdAt: now },
    { id: 'boh5', number: mkOrderNumber(mkMonthDate(today, -5, 19), 1), clientId: 'c2', date: mkMonthDate(today, -5, 19), valueNet: 181000, status: 'completed', source: 'visit', simUnits: 122, note: 'Dostawy lipiec', createdAt: now },
  ];

  const deals = [
    { id: 'bd1', clientId: 'c4', title: 'Kontrakt roczny stretch maszynowy (48 pal./kw.)', value: 68000, stage: 'negotiation', probability: 75, expectedClose: addDays(today, 10), notes: 'Testy folii 20 µm zaliczone pozytywnie.', createdAt: now, updatedAt: now },
    { id: 'bd2', clientId: 'c2', title: 'Wdrożenie chemii EKO z dozownikami', value: 24500, stage: 'quote', probability: 50, expectedClose: addDays(today, 6), notes: 'Oferta wysłana do dyrektora.', createdAt: now, updatedAt: now },
    { id: 'bd3', clientId: 'c6', title: 'Pakiet BHP i rękawice nitrylowe', value: 19200, stage: 'meeting', probability: 30, expectedClose: addDays(today, 14), notes: 'Spotkanie jutro o 10:00.', createdAt: now, updatedAt: now },
    { id: 'bd4', clientId: 'c5', title: 'Kartony wypiekowe z nadrukiem logo', value: 15800, stage: 'quote', probability: 50, expectedClose: addDays(today, 8), notes: 'Akceptacja makiety PDF.', createdAt: now, updatedAt: now },
    { id: 'bd5', clientId: 'c9', title: 'Zaopatrzenie budowy biurowca Rumia', value: 29000, stage: 'lead', probability: 10, expectedClose: addDays(today, 22), notes: 'Wstępne zapytanie.', createdAt: now, updatedAt: now },
    { id: 'bd6', clientId: 'c1', title: 'Dodatkowy wolumen świąteczny BC', value: 38900, stage: 'won', probability: 100, expectedClose: addDays(today, -4), notes: 'Zaksięgowane.', createdAt: now, updatedAt: now },
  ];

  const tasks = [
    { id: 'bt1', title: 'Dosłać kalkulację stretchu 20 µm dla ColdChain', type: 'offer', clientId: 'c4', dealId: 'bd1', dueDate: today, dueTime: '12:00', priority: 'high', done: false, notes: 'Porównanie kosztu na paletę.', createdAt: now },
    { id: 'bt2', title: 'Telefon reaktywacyjny do Agro-Tczew', type: 'call', clientId: 'c8', dealId: null, dueDate: addDays(today, -2), dueTime: '10:00', priority: 'medium', done: false, notes: 'Zaproponować nowy cennik kartonów.', createdAt: now },
    { id: 'bt3', title: 'Potwierdzić awizację dostawy Meblarstwo Kaszubskie', type: 'call', clientId: 'c3', dealId: null, dueDate: addDays(today, 2), dueTime: '08:30', priority: 'low', done: false, notes: 'Rozładunek widlakiem.', createdAt: now },
  ];

  const audits = [
    { id: 'ba1', clientId: 'c3', visitId: 'bv1', date: addDays(today, -1), score: 90, checks: { stock: true, quality: true, prices: true, cross: true, samples: true, eco: false, decision: true, logistics: true }, oosIds: [], lowStockIds: ['bp8'], posmIssued: { bposm_kat: 1 }, simActivations: 6, competitorBrand: 'Rajapack', competitorNote: 'Wyższa cena za taśmy solvent.', photoDataUrl: '', photoCaption: '', notes: 'Stabilna współpraca, warto wrócić z linią eko.' },
  ];

  const posmStock = [
    { id: 'bposm_kat', name: 'Wzornik folii + Katalog NORD-PAK 2026', unit: 'kpl.', qty: 9, minQty: 4, issuedTotal: 19 },
    { id: 'bposm_tsm', name: 'Rolki testowe taśmy solvent (próbki)', unit: 'szt.', qty: 14, minQty: 6, issuedTotal: 22 },
    { id: 'bposm_bhp', name: 'Pakiety pokazowe rękawic nitrylowych', unit: 'kpl.', qty: 5, minQty: 3, issuedTotal: 11 },
  ];

  const campaigns = [
    { id: 'bc1', title: 'Akcja „Cieńszy stretch — mniej plastiku (ROP)”', badge: 'Q4 B2B', description: 'Przejście klientów z 23 µm na wysokowydajny 17–20 µm.', unit: 'pal.', target: 140, current: 86, bonusPerUnit: 12, endsAt: addDays(today, 24) },
    { id: 'bc2', title: 'Cross-sell: Taśmy solvent do chłodni', badge: 'MARŻA +25%', description: 'Dołożenie taśm do min. 6 stałych odbiorców folii.', unit: 'klientów', target: 6, current: 4, bonusPerUnit: 150, endsAt: addDays(today, 19) },
  ];

  const competitors = [
    { id: 'bco1', clientId: 'c4', date: addDays(today, -4), brand: 'Antalis', activity: 'Oferta na stretch maszynowy z odroczeniem 45 dni', priceInfo: '3 190 zł netto / paleta', threat: 'high', notes: 'Mamy szybszy termin dostawy z magazynu w Gdańsku (24h).' },
  ];

  const expenses = [
    { id: 'bex1', date: addDays(today, -1), category: 'mileage', title: 'Wyjazd Gdańsk – Kartuzy – Gdańsk', km: 64, ratePerKm: 1.15, amount: 73.60, clientId: 'c3', notes: 'Wizyta u p. Stoltmanna' },
    { id: 'bex2', date: addDays(today, -5), category: 'mileage', title: 'Trasa Gdańsk – Bydgoszcz (KPP)', km: 330, ratePerKm: 1.15, amount: 379.50, clientId: 'c10', notes: 'Przegląd kontraktu' },
    { id: 'bex3', date: addDays(today, -5), category: 'highway', title: 'Autostrada A1 (Rusocin – Nowe Marzy)', km: 0, ratePerKm: 0, amount: 36.00, clientId: 'c10', notes: 'Obie strony' },
  ];

  const activities = [
    { id: 'bac1', at: `${addDays(today, -1)}T10:30:00`, type: 'visit_done', text: 'Wizyta u Meblarstwo Kaszubskie — Zamówienie (18 400 zł)', clientId: 'c3' },
    { id: 'bac2', at: `${addDays(today, -2)}T14:20:00`, type: 'order', text: 'Zamówienie 38 900 zł — ColdChain', clientId: 'c4' },
  ];

  return {
    version: 2, domainId: 'b2b-pack', meta: { createdAt: now, updatedAt: now },
    settings, clients, products, visits, deals, orders, tasks, audits, posmStock, campaigns, competitors, expenses, activities,
  };
}

/* ==========================================================================
   Seed 3–6: FMCG, OZE, HoReCa, Farmacja (kompaktowe, bogate, realistyczne!)
   ========================================================================== */

function buildVerticalSeed(cfg, today, now, appearance) {
  const dom = getDomain(cfg.domainId);
  const settings = {
    repName: cfg.repName,
    company: cfg.company,
    territory: 'Pomorze i Trójmiasto',
    monthlyTarget: cfg.monthlyTarget,
    commissionRate: cfg.commissionRate,
    unitBonus: dom.unitMetric.bonusDefault,
    unitTarget: dom.unitMetric.targetDefault,
    mileageRate: 1.15,
    vehicleType: 'car_over_900',
    theme: appearance.theme || 'light',
    accent: appearance.accent || dom.defaultAccent,
    density: appearance.density || 'modern',
    routeStartCity: 'Gdańsk',
    demoMode: true,
  };

  const histFactors = [0.84, 0.96, 0.91, 1.04, 0.98];
  const histOrders = histFactors.map((f, idx) => {
    const dt = mkMonthDate(today, idx - 5, 16);
    const c = cfg.clients[idx % cfg.clients.length];
    return {
      id: `${cfg.prefix}oh${idx}`,
      number: mkOrderNumber(dt, 1),
      clientId: c.id,
      date: dt,
      valueNet: Math.round(cfg.monthlyTarget * f),
      status: 'completed',
      source: idx % 2 === 0 ? 'visit' : 'offer',
      simUnits: Math.round(dom.unitMetric.targetDefault * f),
      note: `Realizacja zbiorcza ${dt.slice(0, 7)}`,
      createdAt: now,
    };
  });

  return {
    version: 2,
    domainId: cfg.domainId,
    meta: { createdAt: now, updatedAt: now },
    settings,
    clients: cfg.clients.map((c) => ({ ...c, createdAt: now })),
    products: cfg.products,
    visits: cfg.visits.map((v) => ({ ...v, createdAt: now })),
    deals: cfg.deals.map((d) => ({ ...d, createdAt: now, updatedAt: now })),
    orders: [...cfg.orders.map((o) => ({ ...o, createdAt: now })), ...histOrders],
    tasks: cfg.tasks.map((t) => ({ ...t, createdAt: now })),
    audits: cfg.audits,
    posmStock: cfg.posmStock,
    campaigns: cfg.campaigns,
    competitors: cfg.competitors,
    expenses: cfg.expenses,
    activities: cfg.activities,
  };
}

function seedFMCG(today, now, appearance) {
  return buildVerticalSeed({
    domainId: 'fmcg-retail', prefix: 'fm_',
    repName: 'Paweł Ostrowski', company: 'FRESHLINE Napoje & Przekąski',
    monthlyTarget: 92000, commissionRate: 4.5,
    products: [
      { id: 'fp1', sku: 'FL-ISO-750', name: 'Napój izotoniczny Citrus 750 ml (zgrz. 6 szt.)', category: 'Izotoniki', unit: 'zgrz.', priceNet: 18.60, retailPrice: 4.99, vatRate: 23, marginPct: 26, bonusPln: 1.5, minStock: 6, suggestedQty: 12, isTop: true, isPromo: true, promoText: 'Gazetka XII −10%', isSim: true, simCount: 1, isPosm: false, description: 'Bestseller w lodówkach przykasowych.' },
      { id: 'fp2', sku: 'FL-WOD-15', name: 'Woda mineralna lekko gaz. 1,5 L (zgrz. 6 szt.)', category: 'Wody', unit: 'zgrz.', priceNet: 9.80, retailPrice: 2.59, vatRate: 23, marginPct: 22, bonusPln: 1, minStock: 12, suggestedQty: 24, isTop: true, isPromo: false, promoText: '', isSim: true, simCount: 1, isPosm: false, description: 'Kluczowy produkt rotacyjny.' },
      { id: 'fp3', sku: 'FL-LIM-330', name: 'Lemoniada craft malina-mięta 330 ml (zgrz. 12)', category: 'Lemoniady', unit: 'zgrz.', priceNet: 38.40, retailPrice: 5.49, vatRate: 23, marginPct: 30, bonusPln: 2, minStock: 4, suggestedQty: 8, isTop: true, isPromo: true, promoText: 'Nowy smak', isSim: true, simCount: 1, isPosm: false, description: 'Bez konserwantów, puszka slim.' },
      { id: 'fp4', sku: 'FL-BAT-PRO', name: 'Baton proteinowy orzech-karmel (display 18 szt.)', category: 'Przekąski', unit: 'disp.', priceNet: 68.00, retailPrice: 6.49, vatRate: 8, marginPct: 34, bonusPln: 3, minStock: 2, suggestedQty: 4, isTop: true, isPromo: false, promoText: '', isSim: false, isPosm: false, description: 'Gotowy kartonik do ustawienia przy kasie.' },
      { id: 'fp5', sku: 'FL-ICE-500', name: 'Herbata mrożona brzoskwinia 500 ml (zgrz. 12)', category: 'Napoje', unit: 'zgrz.', priceNet: 31.20, retailPrice: 4.49, vatRate: 23, marginPct: 24, bonusPln: 1.5, minStock: 5, suggestedQty: 10, isTop: false, isPromo: false, promoText: '', isSim: true, simCount: 1, isPosm: false, description: 'Butelka rPET 100%.' },
      { id: 'fp6', sku: 'POSM-STAND-F', name: 'Kartonowy stand wyspowy 1/4 palety', category: 'POSM', unit: 'szt.', priceNet: 0, retailPrice: 0, vatRate: 23, marginPct: 0, bonusPln: 0, minStock: 1, suggestedQty: 1, isTop: false, isPromo: false, promoText: 'Bezpłatny POSM', isSim: false, isPosm: true, description: 'Druga lokalizacja na strefę impulsową.' },
    ],
    clients: [
      { id: 'c1', name: 'Delikatesy „Lewiatan Oliwa”', nip: '5841010001', segment: 'A', status: 'active', industry: 'Sklep sieciowy', city: 'Gdańsk', street: 'ul. Opata Rybińskiego 12', postal: '80-320', lat: 54.409, lng: 18.567, phone: '+48 512 100 201', email: 'oliwa@lewiatan-demo.pl', contactPerson: 'Iwona Krawczyk', contactRole: 'Kierownik', meta: { pointType: 'Lewiatan (280 m²)', terminal: 'Eurocash', simReg: 'Lodówka 2-drzwiowa', hours: '06:00–22:00' }, lastContactAt: addDays(today, -3), notes: 'Pilnować frontu izotoników przed weekendem.' },
      { id: 'c2', name: 'Sklep „Groszek Morena”', nip: '5832020002', segment: 'A', status: 'active', industry: 'Spożywczy', city: 'Gdańsk', street: 'ul. Rakoczego 17', postal: '80-288', lat: 54.356, lng: 18.587, phone: '+48 602 200 302', email: 'morena@groszek-demo.pl', contactPerson: 'Andrzej Lis', contactRole: 'Właściciel', meta: { pointType: 'Groszek (160 m²)', terminal: 'Eurocash', simReg: 'Lodówka 1-drzwiowa', hours: '06:30–21:30' }, lastContactAt: addDays(today, -6), notes: 'Chętnie bierze pakiety gazetkowe.' },
      { id: 'c3', name: 'Market „Karwiny”', nip: '5863030003', segment: 'B', status: 'active', industry: 'Delikatesy', city: 'Gdynia', street: 'ul. Wielkopolska 190', postal: '81-531', lat: 54.474, lng: 18.496, phone: '+48 793 300 403', email: 'karwiny@market-demo.pl', contactPerson: 'Monika Dudek', contactRole: 'Kierownik', meta: { pointType: 'Niezależny (220 m²)', terminal: 'Specjał', simReg: 'Brak — do umowy', hours: '06:30–21:00' }, lastContactAt: addDays(today, -23), notes: 'Prosiła o wycenę wstawienia lodówki na wiosnę.' },
      { id: 'c4', name: 'Spożywczak „Kociewski”', nip: '5924040004', segment: 'B', status: 'active', industry: 'Spożywczy', city: 'Tczew', street: 'ul. Jedności Narodu 8', postal: '83-110', lat: 54.088, lng: 18.782, phone: '+48 504 400 504', email: 'kociewski@demo.pl', contactPerson: 'Jacek Baran', contactRole: 'Właściciel', meta: { pointType: 'ABC (110 m²)', terminal: 'Makro', simReg: 'Lodówka slim', hours: '06:00–21:00' }, lastContactAt: addDays(today, -8), notes: 'Bardzo dobra rotacja batonów przy kasie.' },
      { id: 'c5', name: 'Delikatesy „Sopot Górny”', nip: '5855050005', segment: 'A', status: 'active', industry: 'Delikatesy', city: 'Sopot', street: 'ul. 23 Marca 34', postal: '81-820', lat: 54.448, lng: 18.545, phone: '+48 509 500 605', email: 'sopot@deli-demo.pl', contactPerson: 'Karolina Mazur', contactRole: 'Właścicielka', meta: { pointType: 'Premium (190 m²)', terminal: 'Specjał', simReg: 'Lodówka 1-drzwiowa', hours: '07:00–21:30' }, lastContactAt: addDays(today, -5), notes: 'Lemoniady craft sprzedają się 2× szybciej niż średnia.' },
      { id: 'c6', name: 'Sklep „Przystań”', nip: '5896060006', segment: 'C', status: 'prospect', industry: 'Spożywczy', city: 'Pruszcz Gdański', street: 'ul. Chopina 22', postal: '83-000', lat: 54.264, lng: 18.634, phone: '+48 601 600 706', email: 'przystan@demo.pl', contactPerson: 'Wojciech Kaczmarek', contactRole: 'Właściciel', meta: { pointType: 'Niezależny (85 m²)', terminal: 'Eurocash', simReg: 'Brak', hours: '06:30–20:00' }, lastContactAt: addDays(today, -12), notes: 'Nowy punkt przy szkole — dobry na izotoniki.' },
    ],
    visits: [
      { id: 'fv1', date: today, time: '09:00', durationMin: 35, clientId: 'c1', purpose: 'Audyt półki i zamówienie uzupełniające', status: 'planned', km: 11, report: null },
      { id: 'fv2', date: today, time: '10:30', durationMin: 35, clientId: 'c5', purpose: 'Wdrożenie lemoniady craft + gazetka', status: 'planned', km: 6, report: null },
      { id: 'fv3', date: today, time: '12:30', durationMin: 40, clientId: 'c3', purpose: 'Rozmowa o wstawieniu lodówki + OOS', status: 'planned', km: 9, report: null },
      { id: 'fv4', date: addDays(today, -1), time: '09:30', durationMin: 30, clientId: 'c2', purpose: 'Kontrola lodówki i zamówienie', status: 'done', km: 8, auditScore: 90, report: { outcome: 'order', summary: 'Lodówka czysta, uzupełniono 48 zgrzewek + 4 displaye batonów.', orderValue: 3420, nextStep: 'Dowieźć listwy cenowe', nextDate: addDays(today, 4) } },
    ],
    orders: [
      { id: 'fo1', number: mkOrderNumber(today, 1), clientId: 'c2', date: addDays(today, -1), valueNet: 3420, status: 'completed', source: 'visit', simUnits: 140, note: '48 zgrzewek + 4 displaye batonów' },
      { id: 'fo2', number: mkOrderNumber(today, 2), clientId: 'c1', date: mkMonthDate(today, 0, 2), valueNet: 24800, status: 'completed', source: 'visit', simUnits: 340, note: 'Pakiet gazetkowy XII + paleta wody' },
      { id: 'fo3', number: mkOrderNumber(today, 3), clientId: 'c5', date: mkMonthDate(today, 0, 4), valueNet: 19400, status: 'processing', source: 'phone', simUnits: 260, note: 'Lemoniady craft + izotoniki' },
      { id: 'fo4', number: mkOrderNumber(today, 4), clientId: 'c4', date: mkMonthDate(today, 0, 5), valueNet: 14900, status: 'completed', source: 'visit', simUnits: 210, note: 'Zatowarowanie Tczew' },
    ],
    deals: [
      { id: 'fd1', clientId: 'c3', title: 'Umowa na lodówkę 1-drzwiową (min. 80 zgrz./m-c)', value: 18500, stage: 'negotiation', probability: 75, expectedClose: addDays(today, 7), notes: 'Wymagana wyłączność 80% półek.' },
      { id: 'fd2', clientId: 'c6', title: 'Pakiet wejściowy „Szkoła” (izotoniki + batony)', value: 6400, stage: 'quote', probability: 50, expectedClose: addDays(today, 5), notes: 'Stand kartonowy gratis.' },
      { id: 'fd3', clientId: 'c1', title: 'Wyspa paletowa — akcja Sylwester', value: 14200, stage: 'meeting', probability: 30, expectedClose: addDays(today, 11), notes: '40 m od wejścia.' },
    ],
    tasks: [
      { id: 'ft1', title: 'Sprawdzić w Eurocash dostępność smaku malina-mięta', type: 'call', clientId: 'c5', dueDate: today, dueTime: '09:30', priority: 'high', done: false, notes: 'Przed wizytą w Sopocie.' },
      { id: 'ft2', title: 'Dowieźć listwy cenowe do Groszek Morena', type: 'visit', clientId: 'c2', dueDate: addDays(today, 4), dueTime: '11:00', priority: 'low', done: false, notes: '' },
    ],
    audits: [
      { id: 'fa1', clientId: 'c2', visitId: 'fv4', date: addDays(today, -1), score: 90, checks: { fridge: true, planogram: true, top_sku: true, prices: true, fifo: true, second: false, wobbler: true, gazetka: true }, oosIds: [], lowStockIds: ['fp3'], posmIssued: { fp_lst: 6 }, simActivations: 140, competitorBrand: 'Maspex', competitorNote: 'Promocja 2+1 na izotoniki.', photoDataUrl: '', photoCaption: '', notes: 'Wzorowa lodówka.' },
    ],
    posmStock: [
      { id: 'fp_std', name: 'Stand wyspowy 1/4 palety', unit: 'szt.', qty: 5, minQty: 2, issuedTotal: 12 },
      { id: 'fp_lst', name: 'Listwy cenowe i stopery półkowe', unit: 'szt.', qty: 42, minQty: 15, issuedTotal: 118 },
      { id: 'fp_wob', name: 'Wobblery „Gazetka XII”', unit: 'szt.', qty: 28, minQty: 10, issuedTotal: 64 },
    ],
    campaigns: [
      { id: 'fc1', title: 'Akcja Gazetkowa XII — Izotoniki', badge: 'PROMOCJA', description: 'Min. 20 sklepów z dodatkowym standem i cenówką −10%.', unit: 'zgrz.', target: 1200, current: 950, bonusPerUnit: 1.5, endsAt: addDays(today, 18) },
    ],
    competitors: [
      { id: 'fco1', clientId: 'c2', date: addDays(today, -1), brand: 'Maspex', activity: 'Promocja 2+1 na izotoniki 750 ml', priceInfo: '3,99 zł detal w wielopaku', threat: 'high', notes: 'Bronić ekspozycji w naszej lodówce.' },
    ],
    expenses: [
      { id: 'fex1', date: addDays(today, -1), category: 'mileage', title: 'Trasa Gdańsk Południe – Morena', km: 48, ratePerKm: 1.15, amount: 55.20, clientId: 'c2', notes: '' },
    ],
    activities: [
      { id: 'fac1', at: `${addDays(today, -1)}T10:00:00`, type: 'visit_done', text: 'Audyt półki Groszek Morena — 90% · Zamówienie 3 420 zł', clientId: 'c2' },
    ],
  }, today, now, appearance);
}

function seedOZE(today, now, appearance) {
  return buildVerticalSeed({
    domainId: 'oze-solar', prefix: 'oz_',
    repName: 'Kamil Brzeziński', company: 'SOLAR-POMORZE OZE & Pompy Ciepła',
    monthlyTarget: 260000, commissionRate: 3.5,
    products: [
      { id: 'op1', sku: 'OZ-PV-6K', name: 'Zestaw PV 6,6 kWp N-Type TOPCon + falownik hybrydowy', category: 'Fotowoltaika', unit: 'kpl.', priceNet: 29800, retailPrice: 32184, vatRate: 8, marginPct: 22, bonusPln: 720, minStock: 1, suggestedQty: 1, isTop: true, isPromo: true, promoText: 'Gwarancja 25 lat', isSim: true, simCount: 7, isPosm: false, description: 'Komplet z montażem, zgłoszeniem OSD i projektem.' },
      { id: 'op2', sku: 'OZ-PV-10K', name: 'Zestaw PV 9,9 kWp N-Type + falownik 10 kW 3F', category: 'Fotowoltaika', unit: 'kpl.', priceNet: 41500, retailPrice: 44820, vatRate: 8, marginPct: 24, bonusPln: 1100, minStock: 1, suggestedQty: 1, isTop: true, isPromo: false, promoText: '', isSim: true, simCount: 10, isPosm: false, description: 'Dla domów z pompą ciepła lub autem EV.' },
      { id: 'op3', sku: 'OZ-BAT-10', name: 'Magazyn energii LiFePO4 10,2 kWh (backup EPS)', category: 'Magazyny', unit: 'szt.', priceNet: 18900, retailPrice: 20412, vatRate: 8, marginPct: 20, bonusPln: 450, minStock: 1, suggestedQty: 1, isTop: true, isPromo: true, promoText: 'Wyższa autokonsumpcja', isSim: false, isPosm: false, description: '6000 cykli, zasilanie awaryjne domu.' },
      { id: 'op4', sku: 'OZ-PC-10', name: 'Pompa ciepła powietrze-woda R290 10 kW + CWU 250L', category: 'Pompy ciepła', unit: 'kpl.', priceNet: 38400, retailPrice: 41472, vatRate: 8, marginPct: 23, bonusPln: 900, minStock: 1, suggestedQty: 1, isTop: true, isPromo: false, promoText: 'Klasa A+++', isSim: true, simCount: 10, isPosm: false, description: 'Naturalny czynnik propan R290, praca do −25°C.' },
      { id: 'op5', sku: 'OZ-EV-11', name: 'Ładowarka Wallbox EV 11 kW (dynamic load balancing)', category: 'Akcesoria', unit: 'szt.', priceNet: 3900, retailPrice: 4797, vatRate: 23, marginPct: 28, bonusPln: 150, minStock: 0, suggestedQty: 1, isTop: false, isPromo: false, promoText: '', isSim: false, isPosm: false, description: 'Ładowanie z nadwyżek PV.' },
    ],
    clients: [
      { id: 'c1', name: 'Piotr i Marta Kwiatkowscy (Dom 180 m²)', nip: '', segment: 'A', status: 'prospect', industry: 'Dom jednorodzinny', city: 'Banino', street: 'ul. Lipowa 14', postal: '80-297', lat: 54.398, lng: 18.395, phone: '+48 601 234 501', email: 'kwiatkowscy@demo.pl', contactPerson: 'Piotr Kwiatkowski', contactRole: 'Inwestor', meta: { pointType: 'Dom 180 m²', terminal: 'Dachówka, Pd-Zach 35°', simReg: '780 zł/m-c · 16 kW', hours: '16:30–19:30' }, lastContactAt: addDays(today, -2), notes: 'Chcą PV 9,9 kWp + magazyn 10 kWh, planują auto elektryczne.' },
      { id: 'c2', name: 'Stolarnia „Dąb-Max” Sp. z o.o.', nip: '5891122334', segment: 'A', status: 'active', industry: 'Firma B2B (45 kWp)', city: 'Kartuzy', street: 'ul. Wzgórze Wolności 6', postal: '83-300', lat: 54.331, lng: 18.210, phone: '+48 512 345 602', email: 'biuro@dabmax-demo.pl', contactPerson: 'Zygmunt Labuda', contactRole: 'Prezes', meta: { pointType: 'Hala 650 m²', terminal: 'Płyta warstw., płaski', simReg: '6 400 zł/m-c · 50 kW', hours: '08:00–15:00' }, lastContactAt: addDays(today, -4), notes: 'Podpisana 1. transza, rozmowa o rozbudowie o magazyn.' },
      { id: 'c3', name: 'Janina Sokołowska (Modernizacja CO)', nip: '', segment: 'B', status: 'prospect', industry: 'Dom jednorodzinny', city: 'Pruszcz Gdański', street: 'ul. Kwiatowa 9', postal: '83-000', lat: 54.265, lng: 18.622, phone: '+48 604 567 703', email: 'j.sokolowska@demo.pl', contactPerson: 'Janina Sokołowska', contactRole: 'Właścicielka', meta: { pointType: 'Dom 140 m²', terminal: 'Blachodachówka, Pd', simReg: 'Kocioł gazowy', hours: '11:00–17:00' }, lastContactAt: addDays(today, -9), notes: 'Zainteresowana pompą R290 + dotacja.' },
      { id: 'c4', name: 'Gospodarstwo Sadownicze „Złota Reneta”', nip: '5923344556', segment: 'A', status: 'active', industry: 'Rolnictwo / chłodnia', city: 'Tczew', street: 'ul. Malinowska 41', postal: '83-110', lat: 54.097, lng: 18.765, phone: '+48 509 678 804', email: 'sad@reneta-demo.pl', contactPerson: 'Henryk Wróbel', contactRole: 'Właściciel', meta: { pointType: 'Chłodnia owoców', terminal: 'Grunt + dach Pd', simReg: '4 200 zł/m-c · 40 kW', hours: '08:00–16:00' }, lastContactAt: addDays(today, -15), notes: 'Ulga inwestycyjna dla rolników 25%.' },
    ],
    visits: [
      { id: 'ov1', date: today, time: '10:00', durationMin: 60, clientId: 'c2', purpose: 'Audyt przyłącza pod magazyn energii', status: 'planned', km: 32, report: null },
      { id: 'ov2', date: today, time: '16:30', durationMin: 60, clientId: 'c1', purpose: 'Prezentacja kalkulacji PV + magazyn 10 kWh', status: 'planned', km: 19, report: null },
    ],
    orders: [
      { id: 'oo1', number: mkOrderNumber(today, 1), clientId: 'c2', date: mkMonthDate(today, 0, 3), valueNet: 124500, status: 'processing', source: 'offer', simUnits: 30, note: 'Instalacja firmowa 30 kWp + falownik' },
      { id: 'oo2', number: mkOrderNumber(today, 2), clientId: 'c4', date: mkMonthDate(today, 0, 5), valueNet: 60400, status: 'completed', source: 'visit', simUnits: 15, note: 'PV 9,9 kWp + magazyn 10,2 kWh' },
    ],
    deals: [
      { id: 'od1', clientId: 'c1', title: 'PV 9,9 kWp + magazyn 10,2 kWh + Wallbox', value: 64300, stage: 'negotiation', probability: 75, expectedClose: addDays(today, 4), notes: 'Kredyt 0% lub gotówka.' },
      { id: 'od2', clientId: 'c3', title: 'Pompa ciepła R290 10 kW + modernizacja kotłowni', value: 42800, stage: 'quote', probability: 50, expectedClose: addDays(today, 9), notes: 'Czeka na weryfikację audytu.' },
    ],
    tasks: [
      { id: 'ot1', title: 'Przygotować symulację ROI i autokonsumpcji dla Banina', type: 'offer', clientId: 'c1', dueDate: today, dueTime: '14:00', priority: 'high', done: false, notes: 'Porównać wariant z magazynem i bez.' },
    ],
    audits: [
      { id: 'oa1', clientId: 'c1', visitId: null, date: addDays(today, -2), score: 95, checks: { roof: true, shade: true, panel: true, bill: true, inverter: true, ground: true, grant: true, roi: false }, oosIds: [], lowStockIds: [], posmIssued: { op_kat: 1 }, simActivations: 10, competitorBrand: 'Columbus', competitorNote: 'Oferta droższa o 7 500 zł.', photoDataUrl: '', photoCaption: '', notes: 'Dach w idealnym stanie, brak zacienienia.' },
    ],
    posmStock: [
      { id: 'op_kat', name: 'Teczki ofertowe z kartami katalogowymi', unit: 'szt.', qty: 16, minQty: 5, issuedTotal: 34 },
      { id: 'op_mod', name: 'Próbki ogniwa N-Type TOPCon', unit: 'szt.', qty: 3, minQty: 2, issuedTotal: 4 },
    ],
    campaigns: [
      { id: 'oc1', title: 'Premia za pakiety PV + Magazyn Energii', badge: 'BONUS +450 ZŁ', description: 'Dodatkowa premia za każdą umowę z magazynem ≥ 10 kWh.', unit: 'kWp', target: 65, current: 45, bonusPerUnit: 120, endsAt: addDays(today, 24) },
    ],
    competitors: [
      { id: 'oco1', clientId: 'c1', date: addDays(today, -2), brand: 'Columbus', activity: 'Pakiet PV 10 kWp z abonamentem serwisowym', priceInfo: '71 800 zł brutto', threat: 'med', notes: 'Nasza oferta z magazynem LiFePO4 ma szybszy montaż (14 dni).' },
    ],
    expenses: [
      { id: 'oex1', date: addDays(today, -2), category: 'mileage', title: 'Wizja lokalna Gdańsk – Banino', km: 38, ratePerKm: 1.15, amount: 43.70, clientId: 'c1', notes: '' },
    ],
    activities: [
      { id: 'oac1', at: `${addDays(today, -2)}T18:00:00`, type: 'audit', text: 'Audyt techniczny dachu: Kwiatkowscy (Banino) — 95%', clientId: 'c1' },
    ],
  }, today, now, appearance);
}

function seedHoReCa(today, now, appearance) {
  return buildVerticalSeed({
    domainId: 'horeca-coffee', prefix: 'hr_',
    repName: 'Natalia Chmielewska', company: 'PORTO ROASTERY · Kawa & Ekspresy HoReCa',
    monthlyTarget: 74000, commissionRate: 5.5,
    products: [
      { id: 'hp1', sku: 'PR-ESP-1KG', name: 'Porto Crema Espresso 80/20 (ziarno 1 kg)', category: 'Kawa ziarnista', unit: 'kg', priceNet: 64, retailPrice: 89, vatRate: 23, marginPct: 34, bonusPln: 4, minStock: 15, suggestedQty: 30, isTop: true, isPromo: false, promoText: '', isSim: true, simCount: 1, isPosm: false, description: 'Czekolada, orzech laskowy, gęsta crema — idealna do mlecznych.' },
      { id: 'hp2', sku: 'PR-BRA-1KG', name: '100% Arabica Brazil Santos Specialty (1 kg)', category: 'Kawa ziarnista', unit: 'kg', priceNet: 82, retailPrice: 115, vatRate: 23, marginPct: 36, bonusPln: 5, minStock: 10, suggestedQty: 20, isTop: true, isPromo: true, promoText: 'Świeże palenie', isSim: true, simCount: 1, isPosm: false, description: 'Niska kwasowość, słodycz karmelu.' },
      { id: 'hp3', sku: 'PR-TEA-BOX', name: 'Zestaw herbat liściastych piramidki (6×20 szt.)', category: 'Herbaty', unit: 'zest.', priceNet: 145, retailPrice: 190, vatRate: 23, marginPct: 38, bonusPln: 8, minStock: 2, suggestedQty: 4, isTop: false, isPromo: true, promoText: 'Sezon zimowy', isSim: false, isPosm: false, description: 'W tym herbata zimowa z pomarańczą i goździkami.' },
      { id: 'hp4', sku: 'PR-SYR-SET', name: 'Syropy barmańskie zimowe 700 ml (pakiet 4 szt.)', category: 'Dodatki', unit: 'pak.', priceNet: 136, retailPrice: 180, vatRate: 23, marginPct: 32, bonusPln: 6, minStock: 2, suggestedQty: 3, isTop: true, isPromo: false, promoText: 'Piernik / Słony karmel', isSim: false, isPosm: false, description: 'Z pompkami dozującymi w zestawie.' },
      { id: 'hp5', sku: 'PR-FLT-BWT', name: 'Wkład filtra wody BWT Bestmax M', category: 'Serwis', unit: 'szt.', priceNet: 390, retailPrice: 490, vatRate: 23, marginPct: 28, bonusPln: 15, minStock: 1, suggestedQty: 1, isTop: false, isPromo: false, promoText: '', isSim: false, isPosm: false, description: 'Ochrona bojlera przed kamieniem i magnez w wodzie.' },
      { id: 'hp6', sku: 'POSM-CUP', name: 'Karton porcelany Porto (12× cappuccino + spodki)', category: 'POSM', unit: 'kart.', priceNet: 0, retailPrice: 0, vatRate: 23, marginPct: 0, bonusPln: 0, minStock: 1, suggestedQty: 1, isTop: false, isPromo: false, promoText: 'Przy kontrakcie', isSim: false, isPosm: true, description: 'Gruba włoska porcelana z logo.' },
    ],
    clients: [
      { id: 'c1', name: 'Kawiarnia „Długa 42”', nip: '5839901001', segment: 'A', status: 'active', industry: 'Kawiarnia', city: 'Gdańsk', street: 'ul. Długa 42', postal: '80-831', lat: 54.3489, lng: 18.6510, phone: '+48 512 800 101', email: 'hello@dluga42-demo.pl', contactPerson: 'Julia Wierzbicka', contactRole: 'Manager', meta: { pointType: 'Kawiarnia', terminal: 'La Marzocco 2GR', simReg: '85 kg / m-c', hours: '08:00–21:00' }, lastContactAt: addDays(today, -3), notes: 'Bardzo wymagający bariści — tylko świeże palenie < 14 dni.' },
      { id: 'c2', name: 'Hotel „Molo Residence”', nip: '5859902002', segment: 'A', status: 'active', industry: 'Hotel / śniadania', city: 'Sopot', street: 'ul. Powstańców Warszawy 18', postal: '81-718', lat: 54.4472, lng: 18.5715, phone: '+48 602 800 202', email: 'fb@moloresidence-demo.pl', contactPerson: 'Artur Grabowski', contactRole: 'F&B Manager', meta: { pointType: 'Hotel (90 pokoi)', terminal: '2× WMF automat + kolba', simReg: '120 kg / m-c', hours: '06:30–23:00' }, lastContactAt: addDays(today, -7), notes: 'Wymiana filtra BWT wypada w tym tygodniu.' },
      { id: 'c3', name: 'Bistro „Portowe”', nip: '5869903003', segment: 'B', status: 'prospect', industry: 'Restauracja / Bistro', city: 'Gdynia', street: 'al. Jana Pawła II 9', postal: '81-345', lat: 54.5189, lng: 18.5522, phone: '+48 791 800 303', email: 'biuro@bistroportowe-demo.pl', contactPerson: 'Filip Kania', contactRole: 'Właściciel', meta: { pointType: 'Bistro', terminal: 'Szuka dzierżawy 2GR', simReg: '40 kg / m-c', hours: '09:00–22:00' }, lastContactAt: addDays(today, -5), notes: 'Umówiony cupping mieszanki 80/20 i Brazil Santos.' },
      { id: 'c4', name: 'Cukiernia „Beza i Krem”', nip: '5849904004', segment: 'B', status: 'active', industry: 'Cukiernia', city: 'Gdańsk', street: 'ul. Wajdeloty 11', postal: '80-437', lat: 54.3822, lng: 18.6130, phone: '+48 509 800 404', email: 'zamowienia@beza-demo.pl', contactPerson: 'Zofia Marciniak', contactRole: 'Właścicielka', meta: { pointType: 'Cukiernia (2 lokale)', terminal: 'Simonelli Appia 2GR', simReg: '55 kg / m-c', hours: '08:00–20:00' }, lastContactAt: addDays(today, -11), notes: 'Syropy piernikowe schodzą rewelacyjnie.' },
    ],
    visits: [
      { id: 'hv1', date: today, time: '09:30', durationMin: 45, clientId: 'c1', purpose: 'Kalibracja młynka + zamówienie zimowe', status: 'planned', km: 3, report: null },
      { id: 'hv2', date: today, time: '11:30', durationMin: 60, clientId: 'c2', purpose: 'Kontrola filtra BWT i herbaty zimowe', status: 'planned', km: 14, report: null },
      { id: 'hv3', date: today, time: '14:00', durationMin: 60, clientId: 'c3', purpose: 'Degustacja kawy i umowa dzierżawy 2GR', status: 'planned', km: 10, report: null },
    ],
    orders: [
      { id: 'ho1', number: mkOrderNumber(today, 1), clientId: 'c2', date: mkMonthDate(today, 0, 2), valueNet: 22400, status: 'completed', source: 'visit', simUnits: 210, note: 'Porto Crema + herbaty zimowe + filtry' },
      { id: 'ho2', number: mkOrderNumber(today, 2), clientId: 'c1', date: mkMonthDate(today, 0, 4), valueNet: 16800, status: 'completed', source: 'phone', simUnits: 165, note: 'Brazil Santos + syropy zimowe' },
      { id: 'ho3', number: mkOrderNumber(today, 3), clientId: 'c4', date: mkMonthDate(today, 0, 6), valueNet: 11200, status: 'processing', source: 'visit', simUnits: 115, note: 'Kawa + syropy piernikowe' },
    ],
    deals: [
      { id: 'hd1', clientId: 'c3', title: 'Kontrakt 24 m-ce: dzierżawa ekspresu 2GR (40 kg/m-c)', value: 28800, stage: 'quote', probability: 50, expectedClose: addDays(today, 8), notes: 'W cenie porcelana i szkolenie baristów.' },
    ],
    tasks: [
      { id: 'ht1', title: 'Zabrać próbki Brazil Santos i młynek ręczny na cupping', type: 'visit', clientId: 'c3', dueDate: today, dueTime: '08:30', priority: 'high', done: false, notes: '' },
    ],
    audits: [
      { id: 'ha1', clientId: 'c1', visitId: null, date: addDays(today, -3), score: 100, checks: { taste: true, clean: true, filter: true, cups: true, stock: true, menu: true, addon: true, barista: true }, oosIds: [], lowStockIds: ['hp4'], posmIssued: { hp_cup: 1 }, simActivations: 85, competitorBrand: 'Lavazza', competitorNote: 'Brak obecności.', photoDataUrl: '', photoCaption: '', notes: 'Idealne espresso (27 s).' },
    ],
    posmStock: [
      { id: 'hp_cup', name: 'Kartony porcelany cappuccino (12 szt.)', unit: 'kart.', qty: 4, minQty: 2, issuedTotal: 15 },
      { id: 'hp_menu', name: 'Wkładki do menu „Zimowe Kawy”', unit: 'szt.', qty: 30, minQty: 10, issuedTotal: 55 },
    ],
    campaigns: [
      { id: 'hc1', title: 'Menu Zimowe: Kawa + Syropy + Herbata', badge: 'SEZON XII', description: 'Wdrożenie kompletu zimowego w min. 8 lokalach.', unit: 'kg', target: 680, current: 490, bonusPerUnit: 4, endsAt: addDays(today, 22) },
    ],
    competitors: [
      { id: 'hco1', clientId: 'c3', date: addDays(today, -5), brand: 'Lavazza', activity: 'Oferta dzierżawy z rabatem na start', priceInfo: '71 zł/kg netto', threat: 'med', notes: 'Wygrywamy świeżością palenia i lokalnym serwisem w 4h.' },
    ],
    expenses: [
      { id: 'hex1', date: addDays(today, -2), category: 'parking', title: 'Parking Gdańsk Główne Miasto', km: 0, ratePerKm: 0, amount: 16.00, clientId: 'c1', notes: '' },
    ],
    activities: [
      { id: 'hac1', at: `${addDays(today, -3)}T11:20:00`, type: 'audit', text: 'Audyt baru Kawiarnia „Długa 42” — 100%', clientId: 'c1' },
    ],
  }, today, now, appearance);
}

function seedPharma(today, now, appearance) {
  return buildVerticalSeed({
    domainId: 'pharma-otc', prefix: 'ph_',
    repName: 'Dr Karolina Walczak', company: 'NORDMEDICA Pharma & Dermo OTC',
    monthlyTarget: 115000, commissionRate: 5,
    products: [
      { id: 'pp1', sku: 'NM-IMM-60', name: 'ImmunoD3 Forte 4000 IU + Cynk (60 kaps.)', category: 'Odporność', unit: 'op.', priceNet: 24.50, retailPrice: 39.90, vatRate: 8, marginPct: 33, bonusPln: 2.5, minStock: 12, suggestedQty: 24, isTop: true, isPromo: true, promoText: 'Pakiet 20+4 gratis', isSim: true, simCount: 1, isPosm: false, description: 'Sezonowy lider kategorii odporność.' },
      { id: 'pp2', sku: 'NM-DER-200', name: 'Balsam emolientowy AtopiCare 200 ml', category: 'Dermokosmetyki', unit: 'op.', priceNet: 38.00, retailPrice: 59.90, vatRate: 23, marginPct: 30, bonusPln: 3.5, minStock: 6, suggestedQty: 12, isTop: true, isPromo: false, promoText: 'Od 1. dnia życia', isSim: true, simCount: 1, isPosm: false, description: 'Bez zapachu, ceramidy + masło shea.' },
      { id: 'pp3', sku: 'NM-GAR-24', name: 'Pastylki na gardło Porost + Miód (24 szt.)', category: 'Przeziębienie', unit: 'op.', priceNet: 14.20, retailPrice: 23.50, vatRate: 8, marginPct: 35, bonusPln: 1.8, minStock: 15, suggestedQty: 30, isTop: true, isPromo: true, promoText: 'Ekspozytor przykasowy', isSim: true, simCount: 1, isPosm: false, description: 'Wyrób medyczny, bezpieczny dla dzieci 4+.' },
      { id: 'pp4', sku: 'NM-MAG-50', name: 'Magnez Cytrynian + B6 P-5-P (50 tabl.)', category: 'Witaminy', unit: 'op.', priceNet: 19.80, retailPrice: 31.90, vatRate: 8, marginPct: 32, bonusPln: 2, minStock: 10, suggestedQty: 18, isTop: false, isPromo: false, promoText: '', isSim: true, simCount: 1, isPosm: false, description: 'Wysoka biodostępność.' },
      { id: 'pp5', sku: 'POSM-PRB', name: 'Zestaw próbek AtopiCare (30 saszetek × 5 ml)', category: 'Próbki', unit: 'kpl.', priceNet: 0, retailPrice: 0, vatRate: 23, marginPct: 0, bonusPln: 0, minStock: 1, suggestedQty: 1, isTop: false, isPromo: false, promoText: 'Dla pacjentów', isSim: false, isPosm: true, description: 'Do rekomendacji przy pierwszym stole.' },
    ],
    clients: [
      { id: 'c1', name: 'Apteka „Pod Lwem”', nip: '5837701001', segment: 'A', status: 'active', industry: 'Apteka przy przychodni', city: 'Gdańsk', street: 'al. Zwycięstwa 31', postal: '80-219', lat: 54.366, lng: 18.633, phone: '+48 58 301 11 01', email: 'kierownik@podlwem-demo.pl', contactPerson: 'mgr farm. Ewa Sadowska', contactRole: 'Kierownik apteki', meta: { pointType: 'Przy przychodni', terminal: 'Neuca', simReg: 'Pakiet Gold (12%)', hours: '07:30–20:00' }, lastContactAt: addDays(today, -4), notes: 'Duży ruch pediatryczny — AtopiCare i pastylki na gardło.' },
      { id: 'c2', name: 'Apteka „Morska” (mini-sieć 3 pkt)', nip: '5867702002', segment: 'A', status: 'active', industry: 'Mini-sieć apteczna', city: 'Gdynia', street: 'ul. Starowiejska 22', postal: '81-356', lat: 54.521, lng: 18.536, phone: '+48 58 620 22 02', email: 'zakupy@aptekamorska-demo.pl', contactPerson: 'mgr farm. Marek Rutkowski', contactRole: 'Właściciel', meta: { pointType: 'Mini-sieć (3 apteki)', terminal: 'Pelion', simReg: 'Pakiet Platinum (15%)', hours: '08:00–21:00' }, lastContactAt: addDays(today, -6), notes: 'Zamówienia centralne w środy.' },
      { id: 'c3', name: 'Apteka „Zdrojowa”', nip: '5857703003', segment: 'B', status: 'active', industry: 'Apteka indywidualna', city: 'Sopot', street: 'ul. Kościuszki 16', postal: '81-704', lat: 54.442, lng: 18.562, phone: '+48 58 551 33 03', email: 'zdrojowa@demo.pl', contactPerson: 'mgr farm. Hanna Kubiak', contactRole: 'Kierownik', meta: { pointType: 'Indywidualna', terminal: 'Farmacol', simReg: 'Pakiet Silver (8%)', hours: '08:00–19:30' }, lastContactAt: addDays(today, -22), notes: 'Prosiła o krótkie szkolenie z nowej linii AtopiCare.' },
    ],
    visits: [
      { id: 'pv1', date: today, time: '09:15', durationMin: 25, clientId: 'c1', purpose: 'Pakiet sezonowy ImmunoD3 + próbki dermo', status: 'planned', km: 4, report: null },
      { id: 'pv2', date: today, time: '11:00', durationMin: 35, clientId: 'c3', purpose: 'Szkolenie 15-min dla zespołu + audyt OTC', status: 'planned', km: 12, report: null },
      { id: 'pv3', date: today, time: '13:30', durationMin: 30, clientId: 'c2', purpose: 'Podsumowanie progu Platinum i transfer', status: 'planned', km: 11, report: null },
    ],
    orders: [
      { id: 'po1', number: mkOrderNumber(today, 1), clientId: 'c2', date: mkMonthDate(today, 0, 3), valueNet: 46200, status: 'completed', source: 'visit', simUnits: 420, note: 'Transfer Pelion — 3 apteki pakiet zimowy' },
      { id: 'po2', number: mkOrderNumber(today, 2), clientId: 'c1', date: mkMonthDate(today, 0, 5), valueNet: 31800, status: 'processing', source: 'visit', simUnits: 290, note: 'ImmunoD3 20+4 + AtopiCare' },
    ],
    deals: [
      { id: 'pd1', clientId: 'c2', title: 'Kontrakt Q1 na 3 apteki — linia AtopiCare', value: 52000, stage: 'negotiation', probability: 75, expectedClose: addDays(today, 7), notes: 'W pakiecie 150 próbek i szkolenie.' },
    ],
    tasks: [
      { id: 'pt1', title: 'Wydrukować karty dawkowania ImmunoD3 dla Apteki Zdrojowej', type: 'other', clientId: 'c3', dueDate: today, dueTime: '08:30', priority: 'medium', done: false, notes: '' },
    ],
    audits: [
      { id: 'pa1', clientId: 'c1', visitId: null, date: addDays(today, -4), score: 95, checks: { counter: true, listing: true, shelf: true, samples: true, dates: true, staff: true, promo: true, leaflets: false }, oosIds: [], lowStockIds: ['pp3'], posmIssued: { pp_prb: 2 }, simActivations: 290, competitorBrand: 'USP Zdrowie', competitorNote: 'Duża kampania TV na gardło.', photoDataUrl: '', photoCaption: '', notes: 'Świetne ustawienie przy pierwszym stole.' },
    ],
    posmStock: [
      { id: 'pp_prb', name: 'Zestawy próbek AtopiCare (30 sasz.)', unit: 'kpl.', qty: 12, minQty: 4, issuedTotal: 28 },
      { id: 'pp_eksp', name: 'Ekspozytory przykasowe Porost+Miód', unit: 'szt.', qty: 8, minQty: 3, issuedTotal: 19 },
    ],
    campaigns: [
      { id: 'pc1', title: 'Sezon Odporność — pakiet 20+4 gratis', badge: 'SEZON XII', description: 'Zamówienia transferowe przez Neuca / Pelion / Farmacol.', unit: 'op.', target: 950, current: 710, bonusPerUnit: 2.5, endsAt: addDays(today, 21) },
    ],
    competitors: [
      { id: 'pco1', clientId: 'c1', date: addDays(today, -4), brand: 'USP Zdrowie', activity: 'Nowy ekspozytor przykasowy + spot TV', priceInfo: 'Rabat transferowy 14%', threat: 'med', notes: 'Nasze pastylki mają wyższą marżę apteczną (35%).' },
    ],
    expenses: [
      { id: 'pex1', date: addDays(today, -4), category: 'mileage', title: 'Objazd aptek Gdańsk – Sopot', km: 42, ratePerKm: 1.15, amount: 48.30, clientId: 'c1', notes: '' },
    ],
    activities: [
      { id: 'pac1', at: `${addDays(today, -4)}T13:10:00`, type: 'audit', text: 'Audyt apteki „Pod Lwem” — wynik 95%', clientId: 'c1' },
    ],
  }, today, now, appearance);
}

export function createDomainSeedState(domainId = DEFAULT_DOMAIN_ID, appearance = {}) {
  const today = todayISO();
  const now = new Date().toISOString();
  switch (domainId) {
    case 'b2b-pack': return seedB2BPack(today, now, appearance);
    case 'fmcg-retail': return seedFMCG(today, now, appearance);
    case 'oze-solar': return seedOZE(today, now, appearance);
    case 'horeca-coffee': return seedHoReCa(today, now, appearance);
    case 'pharma-otc': return seedPharma(today, now, appearance);
    case 'plus-retail':
    default:
      return seedPlusRetail(today, now, appearance);
  }
}
