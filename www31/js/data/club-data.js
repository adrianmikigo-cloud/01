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
      'Boks, kickboxing, kettlebell i fitness pod okiem Przemysława „Reksia” Rekowskiego (18× Mistrza Polski, medalisty MŚ, zwycięzcy GROMDA 9, GROMDA 12 i Fight Mode 2) oraz Mariny Marzeny Soczek. Trenuj z nami od pierwszego kroku na macie aż po Mistrzostwa Polski i Kadrę Narodową.',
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
        label: 'RING GROMDA',
        title: 'Przemysław „Reksio” Rekowski w walce ringowej',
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
      alt: 'Przemysław Reksio Rekowski — zwycięstwo w ringu GROMDA',
      caption: 'GROMDA 9 · GROMDA 12 · FIGHT MODE 2',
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
          'Zajęcia prowadzą praktycy najwyższej próby: 18-krotny Mistrz Polski, medalista MŚ i triumfator GROMDA Przemysław Rekowski oraz licencjonowana instruktorka i sędzia Giriewoj Sport Marina Soczek.',
        metric: '18× Mistrz Polski',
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
          'Trenujemy od poniedziałku do soboty w Skarszewskim Centrum Sportu (ul. Kościerska 11D) oraz we wtorki i czwartki w Starogardzie Gdańskim (ul. Wodna 4) w zgranej społeczności ponad 600 osób.',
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
          'Brązowy medalista Mistrzostw Świata w kickboxingu, 18-krotny Mistrz Polski, wieloletni reprezentant Kadry Narodowej PZKb, zwycięzca turniejów GROMDA 9, GROMDA 12 oraz gali Fight Mode 2. Wyróżniony w plebiscycie Trener Roku 2025.',
        highlights: [
          '18× Mistrz Polski i Brązowy Medalista Mistrzostw Świata',
          'Zwycięzca GROMDA 9, GROMDA 12 oraz Fight Mode 2',
          'Reprezentant Kadry Narodowej · Wyróżnienie Trener Roku 2025',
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
        role: 'TRENERKA KETTLEBELL & FITNESS · SĘDZIA GIRIEWOJ SPORT',
        name: 'Marina Marzena Soczek',
        bio:
          'Licencjonowana instruktorka Kettlebell i Fitness oraz sędzia Giriewoj Sport. Prowadzi autorskie sekcje kobiece (Kettlebell, BUP, Zdrowy kręgosłup, Full Body Workout) oraz treningi motoryczne dla dzieci i młodzieży w Skarszewach i Starogardzie Gdańskim.',
        highlights: [
          'Licencjonowana instruktorka Kettlebell & Fitness',
          'Oficjalna sędzia sportowa Giriewoj Sport',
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
      'Kliknij dowolny termin zajęć, aby automatycznie wybrać go w formularzu zapisów na pierwszy trening.',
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
    { target: 18, suffix: '×', label: 'TYTUŁÓW MISTRZA POLSKI' },
    { target: 284, suffix: '', label: 'ZAWODNIKÓW PUCHARU DFN SKARSZEWY' },
    { target: 7, suffix: '', label: 'MEDALI NA OSTATNIM PUCHARZE DFN' },
    { target: 600, suffix: '+', label: 'OSÓB W SPOŁECZNOŚCI KLUBU' },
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
        title: 'Walka ringowa Przemysława „Reksia” Rekowskiego',
        alt: 'Przemysław Reksio Rekowski podczas walki w ringu GROMDA',
        jpg: 'assets/hero-ring.jpg',
        webp: 'assets/hero-ring.webp',
        span: 'medium',
        pos: 'center 25%',
      },
      {
        tag: 'MP PZKB',
        title: 'Młodzieżowe Mistrzostwa Polski Low Kick',
        alt: 'Młodzieżowe Mistrzostwa Polski Low Kick — medalista z Mariną Soczek i Przemysławem Rekowskim',
        jpg: 'assets/galeria-mistrzostwa.jpg',
        webp: 'assets/galeria-mistrzostwa.webp',
        span: 'standard',
        pos: 'center 18%',
      },
      {
        tag: 'KADECI',
        title: 'Sekcja dziecięca na macie w Skarszewach',
        alt: 'Trening sekcji dziecięcej z Przemysławem Rekowskim i Mariną Soczek',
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
        alt: 'Przemysław Reksio Rekowski z trofeum turniejowym GROMDA',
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
        tag: 'TURNIEJ PZKB · 7 MEDALI',
        title: 'Puchar DFN Susz — 3 złote, 3 srebrne i brązowy medal',
        summary:
          'Reprezentanci REKSIO Fight Team sięgnęli po 7 medali w formułach Kick Light i Light Contact. Złoto zdobyli: M. Sirocki, K. Gładysz, O. Klaszewski; srebro: O. Murmiło, K. Ząbek, A. Chmiel; brąz: A. Cwajda.',
        jpg: 'assets/galeria-puchary-dfn.jpg',
        webp: 'assets/galeria-puchary-dfn.webp',
        imgPos: 'center center',
        linkUrl: 'https://www.instagram.com/p/DYMHSChjTB0/',
        linkLabel: 'Zobacz relację na Instagramie',
      },
      {
        tag: 'MISTRZOSTWA POLSKI & KADRA',
        title: 'Wicemistrzostwo Polski i powołanie do Kadry Narodowej PZKb',
        summary:
          'Piotr Zakrocki wywalczył tytuł wicemistrza Polski w formule Kick Light (Konin) i otrzymał oficjalne powołanie do Kadry Narodowej Polskiego Związku Kickboxingu.',
        jpg: 'assets/galeria-mistrzostwa.jpg',
        webp: 'assets/galeria-mistrzostwa.webp',
        imgPos: 'center 18%',
        linkUrl: 'https://www.instagram.com/reksio_fight_team/',
        linkLabel: 'Profil @reksio_fight_team',
      },
      {
        tag: 'GALE ZAWODOWE · FIGHT MODE 2 & GROMDA',
        title: 'Triumf „Reksia” na Fight Mode 2 i zwycięstwo w Full Contact',
        summary:
          'Zwycięstwo Przemysława „Reksia” Rekowskiego w heksagonie Fight Mode 2 (ponad 25,4 tys. odtworzeń relacji), wygrana D. Trzebiatowskiego w formule Full Contact oraz start P. Kozickiego.',
        jpg: 'assets/galeria-gromda-win.jpg',
        webp: 'assets/galeria-gromda-win.webp',
        imgPos: 'center 22%',
        linkUrl: 'https://www.instagram.com/p/DeJE0mpMOS1/',
        linkLabel: 'Obejrzyj rolkę (25,4 tys.)',
      },
    ],
    reels: [
      {
        badge: 'ROLKA · 17,7 TYS. WYŚWIETLEŃ',
        meta: '@reksio_fight_team · Skarszewskie Centrum Sportu',
        title: '„Każdy trening przybliża Cię do wersji siebie, której nikt nie zatrzyma”',
        url: 'https://www.instagram.com/p/DfXuM3sthBq/',
        jpg: 'assets/ring-widok-gora.jpg',
        webp: 'assets/ring-widok-gora.webp',
      },
      {
        badge: 'FIGHT MODE 2 · 25,4 TYS.',
        meta: '@reksio_fight_team × @przemyslawreksiorekowski',
        title: 'Kulisy przygotowań i podziękowania dla drużyny po zwycięstwie na Fight Mode 2',
        url: 'https://www.instagram.com/p/DeJE0mpMOS1/',
        jpg: 'assets/reksio-puchar-gromda.jpg',
        webp: 'assets/reksio-puchar-gromda.webp',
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
        handle: '@reksio_fight_team · 600+ obserwujących',
        description:
          'Skróty walk, praca na tarczach, zajęcia kettlebell Mariny Soczek oraz relacje wideo prosto z narożnika.',
        url: 'https://www.instagram.com/reksio_fight_team/',
        cta: 'Obserwuj na Instagramie',
      },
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
