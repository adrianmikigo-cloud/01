/* ==========================================================================
   www34 — Dane demonstracyjne (generowane względem bieżącej daty)
   Wszystkie firmy, osoby, numery NIP i telefony są fikcyjne (DEMO).
   ========================================================================== */

import { addDays, addMonths, monthKey, todayISO, toISODate } from './utils.js';

export function createSeedState() {
  const today = todayISO();
  const now = new Date().toISOString();

  const settings = {
    repName: 'Michał Zawadzki',
    company: 'NORD-PAK Dystrybucja B2B',
    territory: 'Pomorze i Kujawy',
    monthlyTarget: 185000,
    commissionRate: 4,
    theme: document.documentElement.getAttribute('data-theme') || 'light',
    accent: document.documentElement.getAttribute('data-accent') || 'cobalt',
    routeStartCity: 'Gdańsk',
    demoMode: true,
  };

  const clients = [
    {
      id: 'c1',
      name: 'Baltic Food Group Sp. z o.o.',
      nip: '9571100001',
      segment: 'A',
      status: 'active',
      industry: 'Produkcja spożywcza',
      city: 'Gdańsk',
      street: 'ul. Przemysłowa 14',
      postal: '80-298',
      phone: '+48 512 340 101',
      email: 'zakupy@balticfood-demo.pl',
      contactPerson: 'Anna Kowalczyk',
      contactRole: 'Kierownik Zakupów',
      notes: 'Stałe dostawy folii stretch i kartonów. Wrażliwi na terminowość dostaw — potwierdzać logistykę dzień wcześniej.',
      createdAt: now,
    },
    {
      id: 'c2',
      name: 'Hotel Marina & SPA Sopot',
      nip: '5852200002',
      segment: 'A',
      status: 'active',
      industry: 'HoReCa / Hotelarstwo',
      city: 'Sopot',
      street: 'al. Niepodległości 742',
      postal: '81-838',
      phone: '+48 602 118 220',
      email: 'a.nowak@marinaspa-demo.pl',
      contactPerson: 'Adam Nowak',
      contactRole: 'Dyrektor Operacyjny',
      notes: 'Cykl zamówień chemii profesjonalnej co 3 tygodnie. Zainteresowani linią eko z dozownikami.',
      createdAt: now,
    },
    {
      id: 'c3',
      name: 'Meblarstwo Kaszubskie Sp. j.',
      nip: '5893300003',
      segment: 'B',
      status: 'active',
      industry: 'Produkcja mebli',
      city: 'Kartuzy',
      street: 'ul. Gdańska 28',
      postal: '83-300',
      phone: '+48 793 455 019',
      email: 'biuro@meblekaszubskie-demo.pl',
      contactPerson: 'Piotr Stoltmann',
      contactRole: 'Właściciel',
      notes: 'Kupują folię bąbelkową, narożniki i taśmy. Sezonowo większy wolumen przed świętami.',
      createdAt: now,
    },
    {
      id: 'c4',
      name: 'Trójmiejska Logistyka ColdChain',
      nip: '9584400004',
      segment: 'A',
      status: 'active',
      industry: 'Logistyka i magazynowanie',
      city: 'Pruszcz Gdański',
      street: 'ul. Logistyczna 7',
      postal: '83-000',
      phone: '+48 665 201 440',
      email: 'm.wisniewska@coldchain-demo.pl',
      contactPerson: 'Magdalena Wiśniewska',
      contactRole: 'Specjalista ds. Zakupów',
      notes: 'Duże wolumeny stretch maszynowego i etykiet. Obecna umowa konkurenta kończy się w tym kwartale.',
      createdAt: now,
    },
    {
      id: 'c5',
      name: 'Piekarnia i Cukiernia Mestwin',
      nip: '5935500005',
      segment: 'B',
      status: 'active',
      industry: 'Piekarnictwo / Retail',
      city: 'Starogard Gdański',
      street: 'ul. Sikorskiego 11',
      postal: '83-200',
      phone: '+48 509 812 305',
      email: 'zamowienia@mestwin-demo.pl',
      contactPerson: 'Katarzyna Lewandowska',
      contactRole: 'Kierownik Sieci',
      notes: '6 lokali na Kociewiu. Opakowania wypiekowe z nadrukiem — próbki dostarczone.',
      createdAt: now,
    },
    {
      id: 'c6',
      name: 'Gdynia ShipService Sp. z o.o.',
      nip: '5866600006',
      segment: 'B',
      status: 'prospect',
      industry: 'Stoczniowy / Techniczny',
      city: 'Gdynia',
      street: 'ul. Hutnicza 40',
      postal: '81-061',
      phone: '+48 601 774 902',
      email: 't.zielinski@shipservice-demo.pl',
      contactPerson: 'Tomasz Zieliński',
      contactRole: 'Kierownik Utrzymania Ruchu',
      notes: 'Pozyskany na targach. Potrzebują rękawic roboczych i sorbentów przemysłowych.',
      createdAt: now,
    },
    {
      id: 'c7',
      name: 'Restauracje Smak Morza S.A.',
      nip: '5847700007',
      segment: 'B',
      status: 'active',
      industry: 'HoReCa / Gastronomia',
      city: 'Gdynia',
      street: 'ul. Świętojańska 55',
      postal: '81-391',
      phone: '+48 533 900 118',
      email: 'zakupy@smakmorza-demo.pl',
      contactPerson: 'Marek Szymański',
      contactRole: 'Szef Zakupów',
      notes: '4 restauracje w Trójmieście. Opakowania takeaway i chemia kuchenna.',
      createdAt: now,
    },
    {
      id: 'c8',
      name: 'Agro-Tczew Przetwórstwo Warzyw',
      nip: '5928800008',
      segment: 'C',
      status: 'dormant',
      industry: 'Przetwórstwo rolne',
      city: 'Tczew',
      street: 'ul. Bałdowska 19',
      postal: '83-110',
      phone: '+48 504 112 890',
      email: 'biuro@agrotczew-demo.pl',
      contactPerson: 'Jan Kamiński',
      contactRole: 'Kierownik Produkcji',
      notes: 'Brak zamówień od 2 miesięcy po podwyżce konkurencji. Reaktywować przed nowym sezonem.',
      createdAt: now,
    },
    {
      id: 'c9',
      name: 'NordBud Wykończenia Komercyjne',
      nip: '9579900009',
      segment: 'B',
      status: 'prospect',
      industry: 'Budownictwo',
      city: 'Rumia',
      street: 'ul. Przemysłowa 3',
      postal: '84-230',
      phone: '+48 515 663 210',
      email: 'p.dabrowski@nordbud-demo.pl',
      contactPerson: 'Paweł Dąbrowski',
      contactRole: 'Kierownik Kontraktu',
      notes: 'Remonty biur i hal. Folie ochronne, taśmy malarskie, odzież BHP dla ekip.',
      createdAt: now,
    },
    {
      id: 'c10',
      name: 'Kujawski Park Przemysłowy — Magazyn Centralny',
      nip: '8791000010',
      segment: 'A',
      status: 'active',
      industry: 'Dystrybucja',
      city: 'Bydgoszcz',
      street: 'ul. Toruńska 182',
      postal: '85-880',
      phone: '+48 608 331 765',
      email: 'h.wojcik@kpp-demo.pl',
      contactPerson: 'Halina Wójcik',
      contactRole: 'Menedżer Łańcucha Dostaw',
      notes: 'Duży klient — wyjazd 1x w miesiącu. Konsolidacja dostaw opakowań i artykułów BHP.',
      createdAt: now,
    },
    {
      id: 'c11',
      name: 'Browar Kaszubski Kraft Sp. z o.o.',
      nip: '5891100011',
      segment: 'B',
      status: 'active',
      industry: 'Browarnictwo',
      city: 'Kościerzyna',
      street: 'ul. Browarna 2',
      postal: '83-400',
      phone: '+48 511 908 442',
      email: 'k.piotrowski@browarkraft-demo.pl',
      contactPerson: 'Krzysztof Piotrowski',
      contactRole: 'Browarnik / Współwłaściciel',
      notes: 'Kartony na 4- i 6-paki, taśmy, chemia CIP. Zamówienia rosną przed latem.',
      createdAt: now,
    },
    {
      id: 'c12',
      name: 'Toruńskie Centrum Gastronomiczne HOREX',
      nip: '9561200012',
      segment: 'C',
      status: 'prospect',
      industry: 'Hurt HoReCa',
      city: 'Toruń',
      street: 'ul. Polna 91',
      postal: '87-100',
      phone: '+48 607 445 320',
      email: 'kontakt@horex-demo.pl',
      contactPerson: 'Robert Zając',
      contactRole: 'Dyrektor Handlowy',
      notes: 'Pierwszy kontakt telefoniczny pozytywny — umówić prezentację wzornika.',
      createdAt: now,
    },
  ];

  const visits = [
    // Wczoraj i wcześniej
    {
      id: 'v_m4_1', date: addDays(today, -4), time: '09:30', durationMin: 60, clientId: 'c10',
      purpose: 'Przegląd umowy ramowej i prognoza na kwartał', status: 'done',
      checkInAt: `${addDays(today, -4)}T08:32:00.000Z`, checkOutAt: `${addDays(today, -4)}T09:35:00.000Z`, km: 98,
      report: { outcome: 'order', summary: 'Potwierdzono wolumen na bieżący miesiąc. Dokładono sorbenty przemysłowe do stałej puli.', orderValue: 31200, nextStep: 'Przesłać harmonogram dostaw', nextDate: addDays(today, -1) },
    },
    {
      id: 'v_m2_1', date: addDays(today, -2), time: '09:00', durationMin: 45, clientId: 'c7',
      purpose: 'Prezentacja nowych opakowań takeaway', status: 'done',
      checkInAt: `${addDays(today, -2)}T08:05:00.000Z`, checkOutAt: `${addDays(today, -2)}T08:50:00.000Z`, km: 14,
      report: { outcome: 'order', summary: 'Zamówili próbną partię pudełek kraft do 2 lokali. Jeśli jakość OK — rozszerzenie na całą sieć.', orderValue: 7400, nextStep: 'Kontakt po teście w kuchni', nextDate: addDays(today, 2) },
    },
    {
      id: 'v_m2_2', date: addDays(today, -2), time: '12:00', durationMin: 50, clientId: 'c6',
      purpose: 'Pierwsze spotkanie — audyt zużycia BHP i sorbentów', status: 'done',
      checkInAt: `${addDays(today, -2)}T10:58:00.000Z`, checkOutAt: `${addDays(today, -2)}T11:50:00.000Z`, km: 9,
      report: { outcome: 'offer', summary: 'Zebrano specyfikację rękawic i mat sorpcyjnych. Przygotować wycenę w 3 wariantach rocznego wolumenu.', orderValue: null, nextStep: 'Wysłać ofertę BHP + sorbenty', nextDate: today },
    },
    {
      id: 'v_m1_1', date: addDays(today, -1), time: '09:30', durationMin: 45, clientId: 'c11',
      purpose: 'Uzupełnienie kartonów i rozmowa o chemię CIP', status: 'done',
      checkInAt: `${addDays(today, -1)}T08:30:00.000Z`, checkOutAt: `${addDays(today, -1)}T09:20:00.000Z`, km: 52,
      report: { outcome: 'order', summary: 'Stałe zamówienie kartonów + pierwsza próba preparatu CIP 10L.', orderValue: 9800, nextStep: 'Feedback po cyklu mycia', nextDate: addDays(today, 5) },
    },
    {
      id: 'v_m1_2', date: addDays(today, -1), time: '12:30', durationMin: 40, clientId: 'c5',
      purpose: 'Próbki opakowań wypiekowych z nowym nadrukiem', status: 'done',
      checkInAt: `${addDays(today, -1)}T11:25:00.000Z`, checkOutAt: `${addDays(today, -1)}T12:10:00.000Z`, km: 28,
      report: { outcome: 'followup', summary: 'Nadruk zaakceptowany wizualnie. Katarzyna sprawdzi budżet na start i wróci z decyzją o nakładzie.', orderValue: null, nextStep: 'Telefon w sprawie nakładu', nextDate: addDays(today, -1) },
    },
    {
      id: 'v_m1_3', date: addDays(today, -1), time: '15:00', durationMin: 30, clientId: 'c8',
      purpose: 'Próba reaktywacji współpracy', status: 'done',
      checkInAt: `${addDays(today, -1)}T13:58:00.000Z`, checkOutAt: `${addDays(today, -1)}T14:30:00.000Z`, km: 18,
      report: { outcome: 'no_interest', summary: 'Mają jeszcze zapas od konkurenta do końca miesiąca. Otwarci na rozmowę o cenach przy nowym sezonie.', orderValue: null, nextStep: 'Odzwonić przed sezonem', nextDate: addDays(today, 21) },
    },
    // DZIŚ
    {
      id: 'v_0_1', date: today, time: '08:30', durationMin: 50, clientId: 'c2',
      purpose: 'Prezentacja linii eko i dozowników — zamówienie cykliczne', status: 'done',
      checkInAt: `${today}T07:28:00.000Z`, checkOutAt: `${today}T08:20:00.000Z`, km: 11,
      report: { outcome: 'order', summary: 'Zamówienie bieżące + test dozowników na 2 piętra hotelu. Adam prosi o szkolenie housekeeping online.', orderValue: 12600, nextStep: 'Umówić krótkie szkolenie z dozowników', nextDate: addDays(today, 3) },
    },
    {
      id: 'v_0_2', date: today, time: '10:45', durationMin: 45, clientId: 'c1',
      purpose: 'Planowanie grudniowych dostaw kartonów i folii', status: 'done',
      checkInAt: `${today}T09:44:00.000Z`, checkOutAt: `${today}T10:32:00.000Z`, km: 14,
      report: { outcome: 'order', summary: 'Zwiększony wolumen kartonów przed szczytem produkcyjnym. Dostawa w 2 transzach.', orderValue: 21400, nextStep: 'Potwierdzić okno dostawy 1. transzy', nextDate: today },
    },
    {
      id: 'v_0_3', date: today, time: '13:15', durationMin: 60, clientId: 'c4',
      purpose: 'Negocjacje umowy na stretch maszynowy i etykiety', status: 'planned',
      checkInAt: null, checkOutAt: null, km: 16,
      report: null,
    },
    {
      id: 'v_0_4', date: today, time: '15:30', durationMin: 40, clientId: 'c9',
      purpose: 'Pokaz wzornika BHP i taśm ochronnych na hali', status: 'planned',
      checkInAt: null, checkOutAt: null, km: 22,
      report: null,
    },
    // JUTRO i kolejne dni
    {
      id: 'v_p1_1', date: addDays(today, 1), time: '09:00', durationMin: 50, clientId: 'c3',
      purpose: 'Zamówienie folii bąbelkowej i narożników — sezon świąteczny', status: 'planned',
      checkInAt: null, checkOutAt: null, km: 29, report: null,
    },
    {
      id: 'v_p1_2', date: addDays(today, 1), time: '11:15', durationMin: 45, clientId: 'c11',
      purpose: 'Omówienie naklejek i pakowania zestawów prezentowych', status: 'planned',
      checkInAt: null, checkOutAt: null, km: 22, report: null,
    },
    {
      id: 'v_p1_3', date: addDays(today, 1), time: '14:00', durationMin: 45, clientId: 'c5',
      purpose: 'Finalizacja zamówienia opakowań z nadrukiem', status: 'planned',
      checkInAt: null, checkOutAt: null, km: 31, report: null,
    },
    {
      id: 'v_p2_1', date: addDays(today, 2), time: '10:00', durationMin: 60, clientId: 'c6',
      purpose: 'Omówienie oferty BHP z kierownikiem UR', status: 'planned',
      checkInAt: null, checkOutAt: null, km: 12, report: null,
    },
    {
      id: 'v_p2_2', date: addDays(today, 2), time: '13:00', durationMin: 40, clientId: 'c7',
      purpose: 'Kontrola testu pudełek takeaway w restauracji', status: 'planned',
      checkInAt: null, checkOutAt: null, km: 8, report: null,
    },
    {
      id: 'v_p4_1', date: addDays(today, 4), time: '10:30', durationMin: 60, clientId: 'c12',
      purpose: 'Pierwsza prezentacja wzornika HoReCa w Toruniu', status: 'planned',
      checkInAt: null, checkOutAt: null, km: 165, report: null,
    },
  ];

  // Zamówienia: bieżący miesiąc + 5 poprzednich miesięcy
  const orders = [];
  const monthTotals = [
    { offset: -5, entries: [['c1', 28400], ['c10', 36000], ['c2', 21900], ['c4', 26800], ['c7', 11200], ['c3', 8600], ['c11', 11100]] },
    { offset: -4, entries: [['c1', 31200], ['c10', 38400], ['c4', 29500], ['c2', 20400], ['c5', 14200], ['c3', 11300], ['c7', 12800]] },
    { offset: -3, entries: [['c10', 41200], ['c1', 33800], ['c4', 31400], ['c2', 24900], ['c11', 15600], ['c7', 13900], ['c3', 9900]] },
    { offset: -2, entries: [['c1', 29800], ['c2', 26100], ['c4', 27400], ['c7', 15800], ['c5', 17400], ['c10', 36200], ['c11', 8800]] },
    { offset: -1, entries: [['c1', 34600], ['c10', 39800], ['c4', 32100], ['c2', 28400], ['c3', 15900], ['c5', 13100], ['c11', 12400]] },
    { offset: 0, entries: [
      ['c10', 31200, 'v_m4_1', 'Umowa ramowa — grudzień + sorbenty'],
      ['c7', 7400, 'v_m2_1', 'Próbna partia pudełek kraft takeaway'],
      ['c11', 9800, 'v_m1_1', 'Kartony 4/6-pak + preparat CIP 10L'],
      ['c2', 12600, 'v_0_1', 'Chemia profesjonalna + dozowniki test'],
      ['c1', 21400, 'v_0_2', 'Kartony i folia stretch — transza 1 i 2'],
      ['c4', 8900, null, 'Uzupełnienie etykiet logistycznych (telefon)'],
    ] },
  ];

  let orderSeq = 1;
  const descriptions = [
    'Opakowania kartonowe i folia stretch',
    'Artykuły BHP i chemia przemysłowa',
    'Opakowania HoReCa i chemia kuchenna',
    'Stretch maszynowy i etykiety',
    'Materiały pakowe i ochronne',
  ];

  monthTotals.forEach(({ offset, entries }) => {
    const base = addMonths(today, offset);
    const dim = new Date(base.getFullYear(), base.getMonth() + 1, 0).getDate();
    const maxDay = offset === 0 ? Math.max(1, new Date().getDate()) : dim;
    const spread = Math.max(1, Math.floor((maxDay - 1) / Math.max(1, entries.length)));
    entries.forEach((entry, idx) => {
      const [clientId, valueNet, visitId, customNote] = entry;
      const day = offset === 0 && visitId
        ? Number(visits.find((v) => v.id === visitId).date.slice(8, 10))
        : Math.min(maxDay, 2 + idx * spread);
      const d = new Date(base.getFullYear(), base.getMonth(), day, 12);
      const iso = toISODate(d);
      const mk = monthKey(iso).replace('-', '/');
      orders.push({
        id: `o${orderSeq}`,
        number: `ZAM/${mk}/${String(orderSeq).padStart(3, '0')}`,
        clientId,
        date: iso,
        valueNet,
        status: offset < 0 ? 'completed' : idx < 3 ? 'processing' : 'new',
        source: visitId ? 'visit' : 'phone',
        visitId: visitId || null,
        dealId: null,
        note: customNote || descriptions[idx % descriptions.length],
        createdAt: `${iso}T10:15:00.000Z`,
      });
      orderSeq += 1;
    });
  });

  const deals = [
    {
      id: 'd1', clientId: 'c4', title: 'Roczna umowa: stretch maszynowy + etykiety', value: 68000,
      stage: 'negotiation', probability: 75, expectedClose: addDays(today, 9), createdAt: addDays(today, -24),
      updatedAt: now, notes: 'Rabat 6% przy odbiorze pełnopaletowym. Dziś spotkanie finalizujące.', lostReason: '',
    },
    {
      id: 'd2', clientId: 'c2', title: 'Wdrożenie systemu dozowników eko w całym hotelu', value: 34000,
      stage: 'negotiation', probability: 75, expectedClose: addDays(today, 14), createdAt: addDays(today, -18),
      updatedAt: now, notes: 'Test na 2 piętrach ruszył. Decyzja po 2 tygodniach użytkowania.', lostReason: '',
    },
    {
      id: 'd3', clientId: 'c6', title: 'Pakiet BHP i sorbentów dla 3 brygad', value: 28500,
      stage: 'quote', probability: 50, expectedClose: addDays(today, 7), createdAt: addDays(today, -5),
      updatedAt: now, notes: 'Wycena w 3 wariantach rocznego zużycia — wysłana po audycie.', lostReason: '',
    },
    {
      id: 'd4', clientId: 'c5', title: 'Opakowania wypiekowe z nadrukiem dla 6 lokali', value: 19600,
      stage: 'quote', probability: 50, expectedClose: addDays(today, -1), createdAt: addDays(today, -12),
      updatedAt: now, notes: 'Czekamy na zatwierdzenie budżetu przez księgowość — dopytać telefonicznie.', lostReason: '',
    },
    {
      id: 'd5', clientId: 'c7', title: 'Rozszerzenie opakowań takeaway na 4 restauracje', value: 22400,
      stage: 'quote', probability: 50, expectedClose: addDays(today, 11), createdAt: addDays(today, -6),
      updatedAt: now, notes: 'Zależne od testu pudełek kraft w 2 lokalach.', lostReason: '',
    },
    {
      id: 'd6', clientId: 'c9', title: 'Zaopatrzenie ekip w BHP i folie ochronne', value: 15800,
      stage: 'meeting', probability: 30, expectedClose: addDays(today, 18), createdAt: addDays(today, -4),
      updatedAt: now, notes: 'Dziś pokaz wzornika na hali w Rumi.', lostReason: '',
    },
    {
      id: 'd7', clientId: 'c11', title: 'Kartony prezentowe na zestawy świąteczne', value: 13900,
      stage: 'meeting', probability: 30, expectedClose: addDays(today, 12), createdAt: addDays(today, -3),
      updatedAt: now, notes: 'Omówić termin realizacji przy jutrzejszej wizycie.', lostReason: '',
    },
    {
      id: 'd8', clientId: 'c12', title: 'HOREX Toruń — zaopatrzenie hurtowni HoReCa', value: 42000,
      stage: 'lead', probability: 10, expectedClose: addDays(today, 30), createdAt: addDays(today, -2),
      updatedAt: now, notes: 'Pozyskany z polecenia. Pierwsza wizyta zaplanowana.', lostReason: '',
    },
    {
      id: 'd9', clientId: 'c8', title: 'Reaktywacja: opakowania sezonowe Agro-Tczew', value: 17500,
      stage: 'lead', probability: 10, expectedClose: addDays(today, 35), createdAt: addDays(today, -1),
      updatedAt: now, notes: 'Wrócić z propozycją przed nowym sezonem.', lostReason: '',
    },
    {
      id: 'd10', clientId: 'c3', title: 'Zwiększony zapas folii i narożników Q4', value: 16800,
      stage: 'won', probability: 100, expectedClose: addDays(today, -3), createdAt: addDays(today, -20),
      updatedAt: now, notes: 'Wygrana — klient zamawia w transzach przy wizytach.', lostReason: '',
    },
  ];

  const tasks = [
    {
      id: 't1', title: 'Dopytać o budżet opakowań z nadrukiem (Mestwin)', type: 'call',
      clientId: 'c5', dealId: 'd4', dueDate: addDays(today, -1), dueTime: '11:00', priority: 'high',
      done: false, doneAt: null, createdAt: addDays(today, -2), notes: 'Oferta po terminie — ustalić, czy wchodzą w ten nakład.',
    },
    {
      id: 't2', title: 'Przesłać harmonogram dostaw do Kujawskiego Parku', type: 'email',
      clientId: 'c10', dealId: null, dueDate: addDays(today, -1), dueTime: '15:00', priority: 'medium',
      done: false, doneAt: null, createdAt: addDays(today, -4), notes: 'Podsumowanie po czwartkowym spotkaniu.',
    },
    {
      id: 't3', title: 'Potwierdzić okno 1. transzy kartonów — Baltic Food', type: 'call',
      clientId: 'c1', dealId: null, dueDate: today, dueTime: '11:30', priority: 'high',
      done: false, doneAt: null, createdAt: today, notes: 'Anna prosiła o SMS/mail przed 12:00.',
    },
    {
      id: 't4', title: 'Wysłać 3 warianty oferty BHP — Gdynia ShipService', type: 'offer',
      clientId: 'c6', dealId: 'd3', dueDate: today, dueTime: '17:00', priority: 'high',
      done: false, doneAt: null, createdAt: addDays(today, -2), notes: 'Warianty: miesięczny / kwartalny / roczny z rabatem.',
    },
    {
      id: 't5', title: 'Przygotować kalkulację rabatu 6% — ColdChain', type: 'other',
      clientId: 'c4', dealId: 'd1', dueDate: today, dueTime: '12:30', priority: 'high',
      done: false, doneAt: null, createdAt: addDays(today, -1), notes: 'Przed wizytą 13:15.',
    },
    {
      id: 't6', title: 'Umówić szkolenie housekeeping z dozowników', type: 'call',
      clientId: 'c2', dealId: 'd2', dueDate: addDays(today, 3), dueTime: '10:00', priority: 'medium',
      done: false, doneAt: null, createdAt: today, notes: '15-min online z działem technicznym.',
    },
    {
      id: 't7', title: 'Telefon po teście pudełek kraft — Smak Morza', type: 'call',
      clientId: 'c7', dealId: 'd5', dueDate: addDays(today, 2), dueTime: '09:30', priority: 'medium',
      done: false, doneAt: null, createdAt: addDays(today, -2), notes: '',
    },
    {
      id: 't8', title: 'Feedback po cyklu mycia CIP — Browar Kraft', type: 'call',
      clientId: 'c11', dealId: null, dueDate: addDays(today, 5), dueTime: '12:00', priority: 'low',
      done: false, doneAt: null, createdAt: addDays(today, -1), notes: '',
    },
    {
      id: 't9', title: 'Wysłać katalog linii eko przed wizytą w Sopocie', type: 'email',
      clientId: 'c2', dealId: null, dueDate: addDays(today, -1), dueTime: '08:00', priority: 'medium',
      done: true, doneAt: `${addDays(today, -1)}T07:20:00.000Z`, createdAt: addDays(today, -3), notes: '',
    },
  ];

  const activities = [
    { id: 'a1', at: `${today}T10:34:00.000Z`, type: 'order', text: 'Zamówienie 21 400 zł — Baltic Food Group (wizyta)', clientId: 'c1' },
    { id: 'a2', at: `${today}T08:22:00.000Z`, type: 'order', text: 'Zamówienie 12 600 zł — Hotel Marina & SPA Sopot', clientId: 'c2' },
    { id: 'a3', at: `${addDays(today, -1)}T11:32:00.000Z`, type: 'visit_done', text: 'Wizyta zakończona — Piekarnia Mestwin (oczekiwanie na budżet)', clientId: 'c5' },
    { id: 'a4', at: `${addDays(today, -1)}T08:32:00.000Z`, type: 'order', text: 'Zamówienie 9 800 zł — Browar Kaszubski Kraft', clientId: 'c11' },
    { id: 'a5', at: `${addDays(today, -2)}T11:52:00.000Z`, type: 'deal_stage', text: 'Oferta 28 500 zł — Gdynia ShipService przeniesiona do „Oferta wysłana”', clientId: 'c6' },
  ];

  const lastContact = {};
  visits.forEach((v) => {
    if (v.status === 'done' && v.date <= today) {
      if (!lastContact[v.clientId] || v.date > lastContact[v.clientId]) lastContact[v.clientId] = v.date;
    }
  });
  clients.forEach((c) => {
    c.lastContactAt = lastContact[c.id] || addDays(today, c.status === 'dormant' ? 64 : c.status === 'prospect' ? 12 : 18);
  });

  return {
    version: 1,
    meta: { createdAt: now, updatedAt: now },
    settings,
    clients,
    visits,
    deals,
    orders,
    tasks,
    activities,
  };
}

export function createEmptyState(settingsBase) {
  const now = new Date().toISOString();
  return {
    version: 1,
    meta: { createdAt: now, updatedAt: now },
    settings: { ...(settingsBase || createSeedState().settings), demoMode: false },
    clients: [],
    visits: [],
    deals: [],
    orders: [],
    tasks: [],
    activities: [],
  };
}
