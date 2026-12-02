/* =========================================================================
   SHARED VERIFIED CONTENT ARCHITECTURE — REKSIO FIGHT TEAM
   All data originates strictly from the existing REKSIO Fight Team website
   (Stowarzyszenie REKSIO Fight Team Skarszewy, PZKb license, FB & IG).
   Zero invented facts; shared across all 8 layouts & 7 color themes.
========================================================================= */

export const CLUB_DATA = {
  brand: {
    shortName: 'REKSIO',
    teamName: 'FIGHT TEAM',
    fullName: 'REKSIO FIGHT TEAM',
    legalName: 'Stowarzyszenie REKSIO Fight Team Skarszewy',
    federation: 'Licencjonowany Klub Polskiego Związku Kickboxingu (PZKb)',
    motto: 'Prawdziwy charakter, TWARDA GRA.',
    cityLine: 'Skarszewy & Starogard Gdański',
    communityTagline: 'JEDNO MIASTO · JEDNA DRUŻYNA',
    pzkbLogo: 'assets/logo-pzkb.png',
    pzkbLogoWebp: 'assets/logo-pzkb.webp',
  },

  hero: {
    eyebrow: 'LICENCJONOWANY KLUB PZKB · SKARSZEWY & STAROGARD GDAŃSKI',
    headlineTop: 'Prawdziwy charakter,',
    headlineImpact: 'TWARDA GRA.',
    headlineSub: 'REKSIO FIGHT TEAM',
    description:
      'Boks, kickboxing, kettlebell i fitness pod okiem Przemysława „Reksia” Rekowskiego — brązowego medalisty Mistrzostw Świata WAKO 2005, zwycięzcy turnieju GROMDA 9 i walki na gali Fight Mode 2 — oraz Mariny Marzeny Soczek. Od pierwszego kroku na macie po starty w Pucharze DFN i Mistrzostwach Polski PZKb.',
    primaryCta: { label: 'ZAPISZ SIĘ NA TRENING', href: '#zapisy' },
    secondaryCta: { label: 'SPRAWDŹ GRAFIK ZAJĘĆ', href: '#grafik' },
    slides: [
      {
        id: 'druzyna',
        code: '01',
        label: 'DRUŻYNA',
        title: 'Pełny skład REKSIO Fight Team w Skarszewach',
        jpg: 'assets/hero-team.jpg',
        webp: 'assets/hero-team.webp',
        pos: 'center 32%',
      },
      {
        id: 'ring',
        code: '02',
        label: 'RING',
        title: 'Walka na gołe pięści w małym ringu — archiwalny kadr z gali GROMDA',
        jpg: 'assets/hero-ring.jpg',
        webp: 'assets/hero-ring.webp',
        pos: 'center 24%',
      },
      {
        id: 'turniej',
        code: '03',
        label: 'PUCHAR DFN',
        title: '284 zawodników podczas turnieju w Skarszewskim Centrum Sportu',
        jpg: 'assets/hero-gala.jpg',
        webp: 'assets/hero-gala.webp',
        pos: 'center center',
      },
      {
        id: 'sala',
        code: '04',
        label: 'SALA KLUBOWA',
        title: 'Wspólny trening sekcji boksu, kickboxingu i kettlebell',
        jpg: 'assets/galeria-druzyna.jpg',
        webp: 'assets/galeria-druzyna.webp',
        pos: 'center 30%',
      },
    ],
    quickFacts: [
      { label: 'SALE TRENINGOWE', value: 'Skarszewy · Starogard Gdański' },
      { label: 'KADRA TRENERSKA', value: 'P. Rekowski & M. Soczek' },
      { label: 'OTWARTY NABÓR', value: 'Dzieci · Młodzież · Dorośli' },
    ],
  },

  about: {
    round: 'RUNDA 01 // O KLUBIE',
    kicker: 'Stowarzyszenie REKSIO Fight Team Skarszewy',
    title: 'Kuźnia charakteru — JEDNA DRUŻYNA na Kociewiu',
    lead:
      'REKSIO Fight Team to oficjalnie licencjonowany klub Polskiego Związku Kickboxingu, w którym autentyczne doświadczenie z ringów ogólnopolskich i międzynarodowych łączy się z rodzinną atmosferą i szacunkiem do każdego zawodnika.',
    body:
      'Niezależnie od tego, czy stawiasz pierwsze kroki w rękawicach, budujesz siłę z odważnikami kettlebell, czy przygotowujesz się pod starty turniejowe PZKb — prowadzimy regularne sekcje w Skarszewach (ul. Kościerska 11D) oraz Starogardzie Gdańskim (ul. Wodna 4).',
    values: ['SIŁA', 'DYSCYPLINA', 'SZACUNEK', 'DETERMINACJA', 'WSPÓLNOTA'],
    mainPhoto: {
      jpg: 'assets/trenerzy-reksio-marina.jpg',
      webp: 'assets/trenerzy-reksio-marina.webp',
      alt: 'Główni trenerzy REKSIO Fight Team — Przemysław Rekowski i Marina Marzena Soczek',
      caption: 'STOWARZYSZENIE REKSIO FIGHT TEAM · LICENCJA PZKB',
    },
    secondaryPhoto: {
      jpg: 'assets/galeria-gromda-win.jpg',
      webp: 'assets/galeria-gromda-win.webp',
      alt: 'Zawodnik REKSIO Fight Team po zwycięskiej walce na gali GROMDA',
      caption: 'GROMDA 9 — turniej · GROMDA 12 — superwalka',
    },
  },

  whyUs: {
    round: 'RUNDA 02 // DLACZEGO REKSIO FIGHT TEAM',
    kicker: 'Wartości, metodyka i zaplecze sportowe',
    title: 'Dlaczego warto trenować w naszym narożniku?',
    subtitle:
      'Łączymy standardy licencjonowanego klubu sportowego PZKb z otwartością na osoby zaczynające całkowicie od zera.',
    pillars: [
      {
        num: '01',
        title: 'Oficjalna Licencja PZKb i Ścieżka Zawodnicza',
        description:
          'Jako licencjonowane stowarzyszenie Polskiego Związku Kickboxingu umożliwiamy naszym zawodnikom regularne starty na Pucharze DFN, Mistrzostwach Polski oraz walkę o powołania do Kadry Narodowej.',
        metric: 'Licencja PZKb',
      },
      {
        num: '02',
        title: 'Mistrzowskie Doświadczenie Praktyków Ringu',
        description:
          'Zajęcia prowadzą praktycy z własnym dorobkiem ringowym: brązowy medalista MŚ WAKO 2005, zwycięzca turnieju GROMDA 9 i walki na Fight Mode 2 Przemysław Rekowski oraz licencjonowana instruktorka kettlebell i fitness Marina Soczek.',
        metric: 'MŚ 2005 · GROMDA 9',
      },
      {
        num: '03',
        title: 'Bezpieczne Grupy od Podstaw do Sparingów',
        description:
          'Dobieramy obciążenie i grupę do wieku oraz stażu: osobne zajęcia dla dzieci i kadetów, strefa kobiet Kettlebell & Fitness, treningi dla początkujących oraz kontrolowane sparingi w pełnym ochraniaczu.',
        metric: 'Od 0 do Ringu',
      },
      {
        num: '04',
        title: 'Dwie Sale na Kociewiu i Prawdziwa Wspólnota',
        description:
          'Trenujemy od poniedziałku do soboty w Skarszewskim Centrum Sportu (ul. Kościerska 11D) oraz we wtorki i czwartki w Starogardzie Gdańskim (ul. Wodna 4) w zgranym środowisku zawodników, rodziców i kibiców.',
        metric: '2 Lokalizacje',
      },
    ],
  },

  disciplines: {
    round: 'RUNDA 03 // DYSCYPLINY TRENINGOWE',
    kicker: 'Skarszewy · Starogard Gdański',
    title: 'Wybierz sekcję dopasowaną do Twojego celu',
    subtitle:
      'Kliknij wybraną dyscyplinę, aby natychmiast przefiltrować grafik tygodniowy i sprawdzić dokładne godziny treningów.',
    items: [
      {
        id: 'kickboxing',
        num: '01',
        badge: 'REKREACJA & KADRA PZKB',
        name: 'KICKBOXING PZKb',
        shortName: 'Kickboxing',
        description:
          'Formuły Light Contact, Kick Light, Low Kick i Full Contact. Kompleksowy trening stójkowy rozwijający dynamikę, timing, pracę dystansem i przygotowanie turniejowe.',
        bullets: [
          'Wyjazdy na Puchar DFN i Mistrzostwa Polski PZKb',
          'Grupa dla początkujących oraz sekcja zawodnicza',
        ],
        jpg: 'assets/galeria-mistrzostwa.jpg',
        webp: 'assets/galeria-mistrzostwa.webp',
        imgPos: 'center 18%',
        featured: false,
      },
      {
        id: 'boks',
        num: '02',
        badge: 'NAJPOPULARNIEJSZA SEKCJA',
        name: 'BOKS KLASYCZNY',
        shortName: 'Boks',
        description:
          'Praca nóg, szczelna garda, kombinacje na tarczach i workach oraz zadaniowe sparingi prowadzone przez doświadczonego zawodnika ringowego.',
        bullets: [
          'Nauka techniki bokserskiej od podstaw oraz grupa open',
          'Kontrolowane sparingi zadaniowe i otwarta mata w soboty',
        ],
        jpg: 'assets/reksio-akcja-ring.jpg',
        webp: 'assets/reksio-akcja-ring.webp',
        imgPos: 'center 25%',
        featured: true,
      },
      {
        id: 'fitness',
        num: '03',
        badge: 'STREFA KOBIET & SIŁY',
        name: 'KETTLEBELL & FITNESS',
        shortName: 'Kettlebell & Fitness',
        description:
          'Zajęcia z Mariną Soczek: technika odważników kulowych, Full Body Workout, BUP (brzuch–uda–pośladki) oraz Zdrowy Kręgosłup.',
        bullets: [
          'Siła funkcjonalna, kondycja, mobilność i zdrowa sylwetka',
          'Zajęcia w Skarszewach oraz w filii Starogard Gdański',
        ],
        jpg: 'assets/druzyna-worki.jpg',
        webp: 'assets/druzyna-worki.webp',
        imgPos: 'center 32%',
        featured: false,
      },
      {
        id: 'mlodziez',
        num: '04',
        badge: 'KADECI & JUNIORZY',
        name: 'DZIECI & MŁODZIEŻ',
        shortName: 'Dzieci i młodzież',
        description:
          'Treningi ogólnorozwojowe z elementami boksu i kickboxingu kształtujące koordynację, dyscyplinę, szacunek i pewność siebie najmłodszych.',
        bullets: [
          'Bezpieczne zajęcia poprzez ruch, koordynację i fair play',
          'Przygotowanie kadetów i juniorów do pierwszych zawodów PZKb',
        ],
        jpg: 'assets/galeria-dzieci.jpg',
        webp: 'assets/galeria-dzieci.webp',
        imgPos: 'center center',
        featured: false,
      },
      {
        id: 'personalne',
        num: '05',
        badge: 'INDYWIDUALNIE 1 NA 1',
        name: 'TRENINGI PERSONALNE 1:1',
        shortName: 'Personalne 1:1',
        description:
          'Tarcze bokserskie, kickboxing i kettlebell — indywidualna współpraca z Przemysławem Rekowskim lub Mariną Soczek w godzinach dopasowanych do Twojego kalendarza.',
        bullets: [
          'Analiza techniki 1 na 1 i plan pod konkretny cel sportowy',
          'Terminy poranne, popołudniowe oraz konsultacje sobotnie',
        ],
        jpg: 'assets/hero-ring.jpg',
        webp: 'assets/hero-ring.webp',
        imgPos: 'center 25%',
        featured: false,
      },
    ],
  },

  trainers: {
    round: 'RUNDA 04 // SZTAB TRENERSKI',
    kicker: 'Liderzy REKSIO Fight Team',
    title: 'Trenerzy, którzy sami stanęli w ringu',
    subtitle:
      'Za każdą jednostką treningową stoi wieloletnie doświadczenie zawodnicze, licencje sportowe i indywidualne podejście do podopiecznych.',
    members: [
      {
        id: 'przemyslaw-rekowski',
        role: 'ZAŁOŻYCIEL · TRENER GŁÓWNY BOKSU I KICKBOXINGU',
        name: 'Przemysław „Reksio” Rekowski',
        bio:
          'Brązowy medalista Mistrzostw Świata WAKO w formule light contact (Szeged 2005, kat. 57 kg), wieloletni reprezentant Polski w kickboxingu oraz zawodnik walk na gołe pięści. Zwycięzca turnieju GROMDA 9 (2022), superwalki na GROMDA 12 (2023) i pojedynku na gali Fight Mode 2 (3.10.2026). Liczba 18 tytułów mistrza Polski pochodzi z danych klubu i wymaga potwierdzenia dokumentacją PZKb.',
        highlights: [
          'Brązowy medalista MŚ WAKO 2005 — light contact, kat. 57 kg',
          'Zwycięzca turnieju GROMDA 9 i superwalki na GROMDA 12',
          'Wygrana na Fight Mode 2 (3.10.2026) · starty w reprezentacji Polski',
        ],
        portraitJpg: 'assets/reksio-puchar-gromda.jpg',
        portraitWebp: 'assets/reksio-puchar-gromda.webp',
        avatarJpg: 'assets/reksio-profil.png',
        avatarWebp: 'assets/reksio-profil.webp',
        imgPos: 'center 20%',
        instagramUrl: 'https://www.instagram.com/przemyslawreksiorekowski/',
        instagramHandle: '@przemyslawreksiorekowski',
      },
      {
        id: 'marina-soczek',
        role: 'TRENERKA KETTLEBELL & FITNESS · GIREVOY SPORT',
        name: 'Marina Marzena Soczek',
        bio:
          'Licencjonowana instruktorka kettlebell i fitness; według danych klubu również sędzia girevoy sport (kettlebell sport). Prowadzi autorskie sekcje kobiece (Kettlebell, BUP, Zdrowy kręgosłup, Full Body Workout) oraz treningi motoryczne dla dzieci i młodzieży w Skarszewach i Starogardzie Gdańskim.',
        highlights: [
          'Licencjonowana instruktorka Kettlebell & Fitness',
          'Sędzia girevoy sport — informacja klubu, do potwierdzenia',
          'Prowadząca sekcje kobiece oraz motorykę dzieci i kadetów',
        ],
        portraitJpg: 'assets/trenerzy-reksio-marina.jpg',
        portraitWebp: 'assets/trenerzy-reksio-marina.webp',
        avatarJpg: 'assets/trenerzy-reksio-marina.jpg',
        avatarWebp: 'assets/trenerzy-reksio-marina.webp',
        imgPos: 'center 22%',
        instagramUrl: 'https://www.instagram.com/maariinaa.maryyy/',
        instagramHandle: '@maariinaa.maryyy',
      },
    ],
  },

  schedule: {
    round: 'RUNDA 05 // GRAFIK TYGODNIOWY',
    kicker: '17 jednostek treningowych w tygodniu',
    title: 'Grafik tygodnia — Skarszewy & Starogard Gdański',
    subtitle:
      'Kliknij dowolny termin zajęć, aby automatycznie wybrać go w formularzu zapisów na pierwszy trening. Grafik ma charakter informacyjny — aktualne godziny potwierdź telefonicznie u trenera (+48 507 730 970).',
    venues: [
      {
        id: 'skarszewy',
        badge: 'SALA GŁÓWNA · PONIEDZIAŁEK – SOBOTA',
        name: 'Skarszewskie Centrum Sportu',
        address: 'ul. Kościerska 11D, 83-250 Skarszewy',
        jpg: 'assets/hero-gala.jpg',
        webp: 'assets/hero-gala.webp',
        osmEmbed:
          'https://www.openstreetmap.org/export/embed.html?bbox=18.4320%2C54.0600%2C18.4620%2C54.0750&layer=mapnik&marker=54.0675%2C18.4470',
      },
      {
        id: 'starogard',
        badge: 'DRUGA LOKALIZACJA · WTORKI & CZWARTKI',
        name: 'Filia Starogard Gdański',
        address: 'ul. Wodna 4, Starogard Gdański · Młodzież & Fitness kobiet',
        jpg: 'assets/galeria-druzyna.jpg',
        webp: 'assets/galeria-druzyna.webp',
        osmEmbed:
          'https://www.openstreetmap.org/export/embed.html?bbox=18.5110%2C53.9590%2C18.5420%2C53.9750&layer=mapnik&marker=53.9672%2C18.5268',
      },
    ],
    filters: [
      { id: 'all', label: 'Wszystkie (17)' },
      { id: 'kickboxing', label: 'Kickboxing' },
      { id: 'boks', label: 'Boks' },
      { id: 'fitness', label: 'Kettlebell & Fitness' },
      { id: 'mlodziez', label: 'Dzieci i młodzież' },
      { id: 'personalne', label: 'Personalne 1:1' },
    ],
    days: [
      {
        day: 'Poniedziałek',
        locationHint: 'SKARSZEWY',
        sessions: [
          { time: '17:00 – 18:15', category: 'mlodziez', tag: 'Dzieci / Kadeci', name: 'Kickboxing Kids & Kadet', city: 'Skarszewy' },
          { time: '18:30 – 20:00', category: 'kickboxing', tag: 'Kickboxing', name: 'Kickboxing — grupa open', city: 'Skarszewy' },
          { time: '20:00 – 21:15', category: 'boks', tag: 'Boks', name: 'Boks — technika i tarcze', city: 'Skarszewy' },
        ],
      },
      {
        day: 'Wtorek',
        locationHint: 'STG / SKARSZEWY',
        sessions: [
          { time: '09:00 – 15:00', category: 'personalne', tag: '1 na 1', name: 'Treningi personalne (P. Rekowski)', city: 'Skarszewy' },
          { time: '18:30 – 19:45', category: 'mlodziez', tag: 'Starogard Gd.', name: 'Boks & Kickboxing (dzieci i młodzież)', city: 'Starogard Gd.' },
          { time: '19:45 – 20:45', category: 'fitness', tag: 'Fitness', name: 'Kettlebell & BUP — Marina Soczek', city: 'Starogard Gd.' },
        ],
      },
      {
        day: 'Środa',
        locationHint: 'SKARSZEWY',
        sessions: [
          { time: '17:00 – 18:15', category: 'mlodziez', tag: 'Dzieci / Kadeci', name: 'Kickboxing Kids & Kadet', city: 'Skarszewy' },
          { time: '18:30 – 20:00', category: 'kickboxing', tag: 'Kickboxing', name: 'Kick Light / Low Kick — grupa PZKb', city: 'Skarszewy' },
          { time: '20:00 – 21:15', category: 'boks', tag: 'Boks', name: 'Boks — kombinacje i praca w ringu', city: 'Skarszewy' },
        ],
      },
      {
        day: 'Czwartek',
        locationHint: 'STG / SKARSZEWY',
        sessions: [
          { time: '09:00 – 15:00', category: 'personalne', tag: '1 na 1', name: 'Treningi personalne (tarcze / motoryka)', city: 'Skarszewy' },
          { time: '18:30 – 19:45', category: 'mlodziez', tag: 'Starogard Gd.', name: 'Boks & Kickboxing (dzieci i młodzież)', city: 'Starogard Gd.' },
          { time: '19:45 – 20:45', category: 'fitness', tag: 'Fitness', name: 'Full Body Workout & Zdrowy kręgosłup', city: 'Starogard Gd.' },
        ],
      },
      {
        day: 'Piątek',
        locationHint: 'SKARSZEWY',
        sessions: [
          { time: '17:00 – 18:15', category: 'mlodziez', tag: 'Młodzież', name: 'Technika i motoryka kadetów', city: 'Skarszewy' },
          { time: '18:30 – 20:00', category: 'kickboxing', tag: 'Kickboxing', name: 'Sparingi zadaniowe (Boks & Kickboxing)', city: 'Skarszewy' },
          { time: '20:00 – 21:00', category: 'fitness', tag: 'Kettlebell', name: 'Siła i kondycja Kettlebell', city: 'Skarszewy' },
        ],
      },
      {
        day: 'Sobota',
        locationHint: 'RING / KADRA',
        sessions: [
          { time: '10:00 – 11:30', category: 'boks', tag: 'Sparingi', name: 'Otwarta mata i sparingi międzyklubowe', city: 'Skarszewy' },
          { time: '12:00 – 14:00', category: 'personalne', tag: '1 na 1', name: 'Konsultacje indywidualne / wyjazdy PZKb', city: 'Skarszewy' },
        ],
      },
    ],
  },

  stats: [
    { target: 5, suffix: '', label: 'WYGRANYCH WALK GROMDA (REKORD 5-2)' },
    { target: 284, suffix: '', label: 'ZAWODNIKÓW PUCHARU DFN W SKARSZEWACH (2023)' },
    { target: 7, suffix: '', label: 'MEDALI NA PUCHARZE DFN W SUSZU (9.05.2026)' },
    { target: 622, suffix: '', label: 'OBSERWUJĄCYCH INSTAGRAM KLUBU (2.12.2026)' },
  ],

  gallery: {
    round: 'RUNDA 06 // GALERIA KLUBOWA',
    kicker: '100% autentyczne kadry z sali, ringu i zawodów',
    title: 'Ring & Hala — prawdziwe kadry REKSIO Fight Team',
    subtitle:
      'Kliknij wybrane zdjęcie, aby otworzyć pełnoekranowy podgląd z obsługą klawiszy strzałek (←/→) oraz gestów dotykowych.',
    photos: [
      {
        tag: 'DRUŻYNA',
        title: 'Pełny skład REKSIO Fight Team w Skarszewach',
        alt: 'Cała drużyna REKSIO Fight Team z trenerami na macie w Skarszewach',
        jpg: 'assets/hero-team.jpg',
        webp: 'assets/hero-team.webp',
        span: 'wide',
        pos: 'center 32%',
      },
      {
        tag: 'RING GROMDA',
        title: 'Walka na gołe pięści — archiwalny kadr z gali GROMDA',
        alt: 'Dwaj zawodnicy w wymianie ciosów na gołe pięści w małym ringu GROMDA — kadr z transmisji',
        jpg: 'assets/hero-ring.jpg',
        webp: 'assets/hero-ring.webp',
        span: 'medium',
        pos: 'center 25%',
      },
      {
        tag: 'PUCHAR DFN · BARTOSZYCE',
        title: 'Dekoracja medalowa — Puchar DFN, Bartoszyce 2.12.2023',
        alt: 'Medalista REKSIO Fight Team z dyplomem i pucharem turnieju Puchar DFN w Bartoszycach (2.12.2023)',
        jpg: 'assets/galeria-mistrzostwa.jpg',
        webp: 'assets/galeria-mistrzostwa.webp',
        span: 'standard',
        pos: 'center 18%',
      },
      {
        tag: 'KADECI',
        title: 'Sekcja dziecięca na macie w Skarszewach',
        alt: 'Trening sekcji dziecięcej REKSIO Fight Team na macie pod okiem trenerów klubu',
        jpg: 'assets/galeria-dzieci.jpg',
        webp: 'assets/galeria-dzieci.webp',
        span: 'standard',
        pos: 'center center',
      },
      {
        tag: 'TROFEA DFN',
        title: 'Puchary i medale turnieju Puchar DFN',
        alt: 'Puchary i medale podczas turnieju kickboxingu Puchar DFN w Skarszewach',
        jpg: 'assets/galeria-puchary-dfn.jpg',
        webp: 'assets/galeria-puchary-dfn.webp',
        span: 'standard',
        pos: 'center center',
      },
      {
        tag: 'TROFEUM GROMDA',
        title: 'Przemysław „Reksio” Rekowski z pucharem GROMDA',
        alt: 'Przemysław „Reksio” Rekowski z trofeum turnieju GROMDA 9 — archiwalny kadr z gali',
        jpg: 'assets/reksio-puchar-gromda.jpg',
        webp: 'assets/reksio-puchar-gromda.webp',
        span: 'standard',
        pos: 'center 20%',
      },
      {
        tag: 'SEKCJA OPEN',
        title: 'Wieczorna grupa boksu i kickboxingu',
        alt: 'Wieczorny trening grupowy REKSIO Fight Team w Skarszewach',
        jpg: 'assets/galeria-druzyna.jpg',
        webp: 'assets/galeria-druzyna.webp',
        span: 'standard',
        pos: 'center 30%',
      },
      {
        tag: 'GALA SKARSZEWY',
        title: '284 zawodników w Skarszewskim Centrum Sportu',
        alt: 'Hala Skarszewskiego Centrum Sportu z ringiem i planszami tatami podczas Pucharu DFN',
        jpg: 'assets/hero-gala.jpg',
        webp: 'assets/hero-gala.webp',
        span: 'standard',
        pos: 'center center',
      },
    ],
  },

  newsAndEvents: {
    round: 'RUNDA 07 // TURNIEJE, WYNIKI & MEDIA',
    kicker: 'Starty PZKb, gale zawodowe i relacje społecznościowe',
    title: 'Aktualności z ringu, turnieje i oficjalne rolki',
    subtitle:
      'Prawdziwe osiągnięcia turniejowe naszych zawodników oraz bieżące relacje wideo z profili Facebook i Instagram klubu.',
    events: [
      {
        tag: 'PUCHAR DFN SUSZ · 9.05.2026 · 7 MEDALI',
        title: 'Puchar DFN w Suszu: trzy złote, trzy srebrne i brązowy medal',
        summary:
          'W turnieju Pucharu DFN w Suszu (8–9.05.2026) reprezentanci klubu zdobyli 7 medali. Złoto: Maciej Sirocki (Kick Light), Karol Gładysz i Oskar Klaszewski (Light Contact). Srebro: Oliwier Murmiło, Karol Ząbek (Light Contact) i Albert Chmiel (Kick Light). Brąz: Arek Cwajda (Kick Light). Źródło: post klubu z 11.05.2026.',
        jpg: 'assets/galeria-puchary-dfn.jpg',
        webp: 'assets/galeria-puchary-dfn.webp',
        imgPos: 'center center',
        linkUrl: 'https://www.instagram.com/p/DYMHSChjTB0/',
        linkLabel: 'Zobacz relację na Instagramie',
      },
      {
        tag: 'MISTRZOSTWA POLSKI KICK LIGHT · KONIN 25–27.04.2025',
        title: 'Wicemistrzostwo Polski Kick Light — Piotr Zakrocki',
        summary:
          'Piotr Zakrocki zajął 2. miejsce w formule Kick Light podczas Mistrzostw Polski Kick Light w Koninie (25–27.04.2025). Informację o powołaniu do kadry narodowej podajemy za profilem klubu — wymaga potwierdzenia komunikatem PZKb.',
        jpg: 'assets/galeria-mistrzostwa.jpg',
        webp: 'assets/galeria-mistrzostwa.webp',
        imgPos: 'center 18%',
        linkUrl: 'https://www.instagram.com/reksio_fight_team/',
        linkLabel: 'Profil @reksio_fight_team',
      },
      {
        tag: 'FIGHT MODE 2 · 3.10.2026 · ARENA LEGIONOWO',
        title: 'Przemysław „Reksio” Rekowski wygrywa pojedynek na Fight Mode 2',
        summary:
          'W karcie wstępnej gali Fight Mode 2 (Arena Legionowo, 3.10.2026, kategoria 110 kg) Przemysław Rekowski pokonał Eryka Wosia przez TKO w 2. rundzie (1:08). Gala odbyła się w formule walk na gołe pięści, w heksagonie; walką wieczoru było starcie Gracjana Szadzińskiego z Hectorem Lombardem. Źródła: fightmode.tv, MMARocks, Tapology.',
        jpg: 'assets/galeria-gromda-win.jpg',
        webp: 'assets/galeria-gromda-win.webp',
        imgPos: 'center 22%',
        linkUrl: 'https://www.instagram.com/p/DeJE0mpMOS1/',
        linkLabel: 'Obejrzyj rolkę klubu (25,6 tys. wyświetleń)',
      },
    ],
    reels: [
      {
        badge: 'ROLKA · 17,9 TYS. WYŚWIETLEŃ',
        meta: '@reksio_fight_team · Skarszewskie Centrum Sportu',
        title: '„Walka na gołe pięści to nie tylko sport…” — przygotowania i podziękowania dla sponsorów',
        url: 'https://www.instagram.com/p/DfXuM3sthBq/',
        jpg: 'assets/druzyna-worki.jpg',
        webp: 'assets/druzyna-worki.webp',
      },
      {
        badge: 'FIGHT MODE 2 · 25,6 TYS.',
        meta: '@reksio_fight_team × @przemyslawreksiorekowski',
        title: 'Kulisy przygotowań i podziękowania dla drużyny po zwycięstwie na Fight Mode 2',
        url: 'https://www.instagram.com/p/DeJE0mpMOS1/',
        jpg: 'assets/hero-team.jpg',
        webp: 'assets/hero-team.webp',
      },
      {
        badge: 'PUCHAR DFN · 7 MEDALI',
        meta: '@reksio_fight_team · Turniej PZKb',
        title: 'Podsumowanie startu medalowego kadetów i seniorów REKSIO Fight Team',
        url: 'https://www.instagram.com/p/DYMHSChjTB0/',
        jpg: 'assets/hero-gala.jpg',
        webp: 'assets/hero-gala.webp',
      },
    ],
    channels: [
      {
        platform: 'Facebook',
        handle: 'REKSIO Fight Team — Oficjalny Profil',
        description:
          'Fotorelacje z turniejów, aktualne nabory dla dzieci, młodzieży i dorosłych oraz komunikaty organizacyjne ze Skarszew i Starogardu Gdańskiego.',
        url: 'https://www.facebook.com/profile.php?id=100095186708608',
        cta: 'Otwórz Facebooka',
      },
      {
        platform: 'Instagram',
        handle: '@reksio_fight_team · 622 obserwujących (2.12.2026)',
        description:
          'Skróty walk, praca na tarczach, zajęcia kettlebell Mariny Soczek oraz relacje wideo prosto z narożnika.',
        url: 'https://www.instagram.com/reksio_fight_team/',
        cta: 'Obserwuj na Instagramie',
      },
    ],
  },

  career: {
    round: 'RUNDA 07 // KARIERA ZAWODOWA',
    kicker: 'Fight Mode · GROMDA · starty potwierdzone źródłami',
    title: 'Od maty PZKb do heksagonu Fight Mode',
    subtitle:
      'Kariera sportowa Przemysława „Reksia” Rekowskiego w walkach na gołe pięści i kickboxingu. Każdy wynik podano z datą, rywalem i źródłem — bez niepotwierdzonych osiągnięć.',
    fightMode: {
      label: 'FIGHT MODE',
      name: 'Fight Mode — federacja walk na gołe pięści',
      intro:
        'Fight Mode to polska federacja walk na gołe pięści (bare knuckle). Zawodnicy walczą bez rękawic w heksagonie, a gale transmitowane są w systemie PPV (studio i pierwsze walki — bezpłatnie na YouTube). Pierwsza gala Fight Mode 1 odbyła się 23.05.2026 w Poznaniu, druga — Fight Mode 2 — 3.10.2026 w Arenie Legionowo, z dwunastoma pojedynkami w karcie. Organizator ogłosił nabór przed kolejną edycją.',
      facts: [
        { label: 'Formuła', value: 'Walki na gołe pięści (bare knuckle) w heksagonie' },
        { label: 'Organizator', value: 'F Mode Sp. z o.o. (Warszawa); siedziba federacji wg Tapology — Poznań' },
        { label: 'Gale', value: 'FM1 — 23.05.2026, Poznań · FM2 — 3.10.2026, Arena Legionowo' },
        { label: 'Transmisje', value: 'PPV na fightmode.tv + bezpłatne studio i 3 walki na YouTube' },
      ],
      result: {
        tag: 'FIGHT MODE 2 · KARTA WSTĘPNA · 110 KG',
        title: 'Przemysław „Reksio” Rekowski — wygrana przez TKO w 2. rundzie',
        detail:
          '3 października 2026, Arena Legionowo. Rekowski pokonał Eryka Wosia przez TKO (przerwanie walki przez sędziego po liczeniu) w 2. rundzie, w czasie 1:08.',
        sources: 'Źródła: fightmode.tv/karta-walk · mmarocks.pl · tapology.com',
      },
      links: [
        {
          label: 'Fight Mode — oficjalna strona, karta walk i wyniki',
          desc: 'Pełna karta walk Fight Mode 2, relacja z gali oraz informacje o naborze do kolejnej edycji.',
          url: 'https://fightmode.tv/karta-walk',
          cta: 'Otwórz fightmode.tv',
        },
        {
          label: 'Fight Mode 2 — studio i trzy pierwsze walki bezpłatnie',
          desc: 'Oficjalny kanał YouTube organizatora: studio przedgalowe i trzy walki karty wstępnej.',
          url: 'https://www.youtube.com/watch?v=FpPnmDUjmvs',
          cta: 'Obejrzyj na YouTube',
        },
      ],
      note:
        'Fotografie z gal Fight Mode są materiałem organizatora (F Mode Sp. z o.o.). Sam podgląd w mediach nie jest zgodą na ponowną publikację, dlatego w tej sekcji nie umieszczono zdjęć z gali — miejsce pozostaje przygotowane na materiał klubowy lub licencjonowany.',
    },
    gromda: {
      label: 'GROMDA',
      name: 'GROMDA — archiwum walk na gołe pięści',
      intro:
        'GROMDA to polska organizacja walk na gołe pięści, w której zawodnicy rywalizują w małym ringu 4×4 m, bez limitu wagowego. Rekowski startował w turniejach i superwalkach w latach 2021–2023. Jego rekord w GROMDA to 5 zwycięstw i 2 porażki, a największym osiągnięciem jest wygranie turnieju GROMDA 9.',
      record: [
        { step: 'GROMDA 6', date: '17.09.2021', result: 'W — Tomasz „Kaliniak” Kalinowski, TKO, runda 2 (ćwierćfinał turnieju)', tone: 'win' },
        { step: 'GROMDA 6', date: '17.09.2021', result: 'P — Mateusz „Świr” Wijas, TKO (kontuzja kolana), runda 2 (półfinał)', tone: 'loss' },
        { step: 'GROMDA 9', date: '10.06.2022', result: 'W — Wayne „Rhino” Morgan, TKO (kontuzja ręki), runda 2', tone: 'win' },
        { step: 'GROMDA 9', date: '10.06.2022', result: 'W — Piotr „Łapa” Łapuć, TKO, runda 1 (półfinał)', tone: 'win' },
        { step: 'GROMDA 9', date: '10.06.2022', result: 'W — Arman „Arman” Amirjan, poddanie narożnika, runda 4 (finał — zwycięstwo w turnieju)', tone: 'win' },
        { step: 'GROMDA 12', date: '03.03.2023', result: 'W — Randy „Kofi King” Randayn, KO, runda 3, 0:20 (superwalka)', tone: 'win' },
        { step: 'GROMDA 14', date: '08.09.2023', result: 'P — Vasyl Halych, TKO (kontuzja), runda 1', tone: 'loss' },
      ],
      link: {
        label: 'GROMDA — serwis organizatora (transmisje i archiwum gal)',
        desc: 'Oficjalna platforma GROMDA z dostępem do gal i archiwum pojedynków.',
        url: 'https://gromda.tv',
        cta: 'Otwórz gromda.tv',
      },
      note:
        'Kadry z transmisji GROMDA widoczne w hero i galerii są materiałem archiwalnym organizatora — przed publikacją produkcyjną wymagana jest zgoda GROMDA. Wyniki weryfikowano w serwisach MMARocks, bokser.org, SportoweFakty i Tapology; superwalka na GROMDA 12 nie była turniejem (turniej wygrał Dustin Rabiega).',
    },
    sources: [
      { label: 'PZKb — rejestr klubów zrzeszonych (nazwa, adres, telefon)', url: 'https://pzkickboxing.pl/kluby/11' },
      { label: 'PZKb — Puchar DFN Skarszewy 15–16.09.2023 (organizatorzy, miejsce)', url: 'https://pzkickboxing.pl/soi/377,puchar,dfn,k,fc,junior,ml,st,senior,oraz,lc,pf,kl,sc,kadet,ml,st,junior,senior,skarszewy.html' },
      { label: 'PZKb — Puchar DFN Susz 8–9.05.2026', url: 'https://pzkickboxing.pl/soi/615,puchar,dfnlc,pf,sc,grappling,turniej,ogolnopolski,r,susz.html' },
      { label: 'Powiat Starogardzki — rejestr stowarzyszeń sportowych', url: 'https://powiatstarogard.pl/sport/stowarzyszenia-sportowe-powiatu-starogardzkiego-2/' },
      { label: 'Fight Mode — oficjalna strona federacji', url: 'https://fightmode.tv/' },
      { label: 'Fight Mode 2 — wyniki walk', url: 'https://fightmode.tv/karta-walk' },
      { label: 'MMARocks — GROMDA 9, finał turnieju', url: 'https://www.mmarocks.pl/gromda/gromda-9-final-turnieju-reksio-vs-arman-wynik-walki' },
      { label: 'MMARocks — GROMDA 12, superwalka', url: 'https://www.mmarocks.pl/gromda/gromda-12-kofi-king-vs-reksio-wynik-walki' },
      { label: 'MMARocks — GROMDA 6, ćwierćfinał i półfinał', url: 'https://www.mmarocks.pl/gromda/gromda-6-wyniki-gali' },
      { label: 'Tapology — rekord i przebieg walk', url: 'https://www.tapology.com/fightcenter/fighters/310871-przemyslaw-rekowski-reksio' },
      { label: 'W.A.K.O. World Championships 2005 (Szeged) — brąz w light contact -57 kg', url: 'https://en.wikipedia.org/wiki/W.A.K.O._World_Championships_2005_(Szeged)' },
      { label: 'Kronika Sportu Polskiego 2005 — medale MŚ w Szeged', url: 'https://www.sportowahistoria.pl/index.php?subsite=&serwis=89' },
      { label: 'Instagram klubu — Puchar DFN Susz (medaliści)', url: 'https://www.instagram.com/p/DYMHSChjTB0/' },
      { label: 'Instagram klubu — podsumowanie 2025 (MP Kick Light Konin)', url: 'https://www.instagram.com/p/DTYaAW0jSks/' },
      { label: 'Centrum „Więź” — zajęcia w Starogardzie Gdańskim (ul. Wodna 4)', url: 'https://centrumwiez.pl/nowe-zajecia-rekreacyjno-sportowe-w-starogardzie-gdanskim/' },
    ],
    verification: [
      { claim: '18 tytułów mistrza Polski', status: 'Dane klubu i zbiórki z 2024 r. — brak publicznego wykazu PZKb; wymaga potwierdzenia dokumentacją.' },
      { claim: '„Trener Roku 2025”', status: 'Potwierdzona jest nominacja i głosowanie (post klubu z 20.02.2026). Wynik plebiscytu — do potwierdzenia.' },
      { claim: 'Powołanie P. Zakrockiego do kadry narodowej PZKb', status: '2. miejsce na MP Kick Light w Koninie (2025) potwierdzone profilem klubu; samo powołanie wymaga komunikatu PZKb.' },
      { claim: 'D. Trzebiatowski — wygrana zawodowa DFN (Full Contact)', status: 'Niepotwierdzone w źródłach zewnętrznych — usunięte z prezentacji do czasu weryfikacji.' },
      { claim: 'Sędziowanie girevoy sport przez M. Soczek', status: 'Dane klubu; brak publicznego rejestru sędziów — oznaczone jako informacja klubu.' },
      { claim: 'Nazwa „REKSIO TEAM FIGHT KLUB”', status: 'Nie występuje w źródłach. Oficjalna nazwa: Stowarzyszenie REKSIO Fight Team Skarszewy (PZKb, ul. Druha Grzybka 2, Kokoszkowy).' },
      { claim: 'Godziny treningów w grafiku', status: 'Grafik orientacyjny — część terminów pochodzi z materiałów klubu; przed publikacją potwierdzić u trenera.' },
    ],
  },

  contact: {
    round: 'RUNDA 08 // KONTAKT & ZAPISY',
    kicker: 'Trwa otwarty nabór do wszystkich grup',
    title: 'Wejdź na matę — dołącz do REKSIO Fight Team',
    lead:
      'Zabierz ze sobą strój sportowy i wodę. Pomożemy dobrać odpowiednią grupę wiekową oraz poziom zaawansowania w Skarszewach lub Starogardzie Gdańskim.',
    phones: [
      { label: 'Przemysław Rekowski (Trener Główny)', number: '+48 507 730 970', telHref: 'tel:+48507730970' },
      { label: 'Zapisy Starogard Gdański', number: '+48 730 133 582', telHref: 'tel:+48730133582' },
    ],
    email: 'reksiofight@icloud.com',
    legalSeat: 'Siedziba stowarzyszenia: ul. Druha Grzybka 2, 83-207 Kokoszkowy',
    socials: [
      { name: 'Facebook REKSIO Fight Team', url: 'https://www.facebook.com/profile.php?id=100095186708608' },
      { name: 'Instagram @reksio_fight_team', url: 'https://www.instagram.com/reksio_fight_team/' },
      { name: 'Instagram P. Rekowski', url: 'https://www.instagram.com/przemyslawreksiorekowski/' },
      { name: 'Instagram M. Soczek', url: 'https://www.instagram.com/maariinaa.maryyy/' },
    ],
    formOptions: [
      { value: 'kickboxing', label: 'Kickboxing PZKb (Skarszewy)' },
      { value: 'boks', label: 'Boks — grupa początkująca / open' },
      { value: 'fitness', label: 'Kettlebell & Fitness (Marina Soczek)' },
      { value: 'mlodziez', label: 'Dzieci i młodzież (Skarszewy / Starogard Gd.)' },
      { value: 'personalne', label: 'Trening personalny 1 na 1' },
      { value: 'nie-wiem', label: 'Nie wiem jeszcze — proszę o doradzenie' },
    ],
  },
};
