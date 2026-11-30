/**
 * KociewieTeraz.pl (www18) — Zweryfikowana baza wydarzeń wyłącznie dla
 * Starogardu Gdańskiego, Powiatu Starogardzkiego i regionu Kociewia.
 *
 * Dane pozyskane bezpośrednio z oficjalnych portali regionalnych:
 * - sck.starogard.pl (Starogardzkie Centrum Kultury / Kino i Sala „Sokół” / Galeria A)
 * - starogard.pl (Urząd Miasta Starogard Gdański)
 * - osir.com.pl (OSiR Starogard Gdański / Stadion im. K. Deyny / Hala im. A. Grubby)
 * - owidz.pl (GOKiS Grodzisko Owidz, gm. Starogard Gdański)
 * - kociewie24.eu (Regionalny Kalendarz Wydarzeń Kociewia — LOT Kociewie)
 * - kociewskiediably.pl (SKS Fulimpex Starogard Gdański — Kociewskie Diabły)
 * - czarna-woda.pl, kck-pelplin.pl, bazylika-pelplin.pl, zblewo.pl
 */

window.KOCIEWIE_PORTAL_META = {
  referenceDate: '2026-11-30',
  lastScrapedAt: '30 listopada 2026 · 12:50 CET',
  regionName: 'Starogard Gdański, Powiat Starogardzki i Kociewie',
  sources: [
    {
      id: 'sck',
      name: 'Starogardzkie Centrum Kultury',
      domain: 'sck.starogard.pl',
      url: 'https://sck.starogard.pl/wydarzenia/',
      city: 'Starogard Gdański',
      badgeColor: '#C84B31',
      youtubeUrl: 'https://www.youtube.com/channel/UCFKiSJaH0Sd7xZZyWRq_4dw',
      facebookUrl: 'https://www.facebook.com/sck.stg/',
      instagramUrl: 'https://www.instagram.com/sck.stg',
      description: 'Oficjalny repertuar Sali „Sokół”, Kina Sokół, Galerii A im. Michała Faryseja oraz wydarzeń miejskich na Rynku w Starogardzie Gdańskim.'
    },
    {
      id: 'kociewie24',
      name: 'Kociewie24.eu — LOT Kociewie',
      domain: 'kociewie24.eu',
      url: 'https://kociewie24.eu/kalendarz-wydarzen/',
      city: 'Całe Kociewie',
      badgeColor: '#14533C',
      facebookUrl: 'https://www.facebook.com/kociewie24',
      description: 'Regionalny kalendarz wydarzeń Lokalnej Organizacji Turystycznej KOCIEWIE obejmujący powiaty starogardzki, tczewski i świecki.'
    },
    {
      id: 'owidz',
      name: 'GOKiS Grodzisko Owidz',
      domain: 'owidz.pl',
      url: 'https://owidz.pl/wydarzenia-kalendarz/',
      city: 'Owidz (gm. Starogard Gd.)',
      badgeColor: '#9A5B13',
      youtubeUrl: 'https://www.youtube.com/channel/UCtOiJHzAJ8NVYkEUZ86k63Q',
      facebookUrl: 'https://www.facebook.com/GrodziskoOwidz/',
      instagramUrl: 'https://www.instagram.com/grodziskoowidz/',
      description: 'Zrekonstruowany gród słowiański w Owidzu pod Starogardem Gdańskim — jarmarki, festiwale światła, koncerty i rekonstrukcje.'
    },
    {
      id: 'starogard',
      name: 'Miasto Starogard Gdański',
      domain: 'starogard.pl',
      url: 'https://starogard.pl/',
      city: 'Starogard Gdański',
      badgeColor: '#1E4D7B',
      description: 'Oficjalny serwis Urzędu Miasta Starogard Gdański — Dni Starogardu, wydarzenia społeczne, warsztaty i inicjatywy miejskie.'
    },
    {
      id: 'osir',
      name: 'OSiR Starogard Gdański',
      domain: 'osir.com.pl',
      url: 'https://osir.com.pl/',
      city: 'Starogard Gdański',
      badgeColor: '#0F6CBD',
      description: 'Ośrodek Sportu i Rekreacji w Starogardzie Gdańskim — Bieg Kociewski z Polpharmą, Stadion im. K. Deyny i Hala im. A. Grubby.'
    },
    {
      id: 'diably',
      name: 'SKS Kociewskie Diabły',
      domain: 'kociewskiediably.pl',
      url: 'https://kociewskiediably.pl/games/schedule',
      city: 'Starogard Gdański',
      badgeColor: '#B91C1C',
      youtubeUrl: 'https://kociewskiediably.pl/posts/videos',
      description: 'Oficjalne centrum meczowe i Kociewskie Diabły TV — mecze koszykówki 1. Ligi w Miejskiej Hali Sportowej im. Andrzeja Grubby.'
    },
    {
      id: 'pelplin',
      name: 'MOK Pelplin & Bazylika Katedralna',
      domain: 'kck-pelplin.pl / bazylika-pelplin.pl',
      url: 'https://kck-pelplin.pl/',
      city: 'Pelplin',
      badgeColor: '#7C2D12',
      description: 'Wydarzenia kulturalne, Cysterski Jarmark Bożonarodzeniowy i Jarmark Cysterski w duchowej stolicy Kociewia.'
    },
    {
      id: 'czarnawoda',
      name: 'Miasto i Gmina Czarna Woda',
      domain: 'czarna-woda.pl',
      url: 'https://www.czarna-woda.pl/wydarzenia/lista',
      city: 'Czarna Woda',
      badgeColor: '#166534',
      description: 'Brama Borów Tucholskich nad rzeką Wdą — koncerty świąteczne, spływy kajakowe i kiermasze lokalne.'
    }
  ]
};

window.KOCIEWIE_TOWNS = [
  {
    slug: 'starogard-gdanski',
    name: 'Starogard Gdański',
    subregion: 'Stolica Kociewia · Powiat Starogardzki',
    distanceFromStg: '0 km · Centrum regionu',
    mapX: 49,
    mapY: 43,
    isCapital: true,
    coverPhoto: 'assets/scraped/starogard-rynek-ratusz.jpg',
    remotePhoto: 'https://kociewie24.eu/wp-content/uploads/2022/10/221010-MSTA-24414-Kino-Sokol-Starogard-JB-3.jpg',
    landmarks: 'Rynek z Ratuszem, Kino i Sala „Sokół” SCK, Muzeum Ziemi Kociewskiej, Baszta Gdańska, Stadion im. K. Deyny, Park Miejski'
  },
  {
    slug: 'owidz',
    name: 'Owidz',
    subregion: 'Gmina Wiejska Starogard Gdański',
    distanceFromStg: '5 km od Starogardu Gd.',
    mapX: 54,
    mapY: 47,
    coverPhoto: 'assets/scraped/grodzisko-owidz-panorama.jpg',
    remotePhoto: 'https://owidz.pl/wp-content/uploads/2022/05/01-Widok-z-lotu-ptaka-na-Grodzisko-Owidz-zdj..jpg',
    landmarks: 'GOKiS Grodzisko Owidz, Muzeum Mitologii Słowiańskiej, Amfiteatr nad Wierzycą'
  },
  {
    slug: 'skarszewy',
    name: 'Skarszewy',
    subregion: 'Powiat Starogardzki · Nad Wierzycą',
    distanceFromStg: '14 km na północny zachód',
    mapX: 41,
    mapY: 28,
    coverPhoto: 'assets/scraped/skarszewy-mury-obronne.jpg',
    remotePhoto: 'https://kociewie24.eu/wp-content/uploads/2020/09/200912-GSKA-009-Mury-obronne-skarszewy-JBarszcz-004-1200x800.jpg',
    landmarks: 'Średniowieczne mury obronne, Zamek Joannitów, Rynek w Skarszewach, Stadion Miejski'
  },
  {
    slug: 'zblewo',
    name: 'Zblewo / Wirty / Borzechowo',
    subregion: 'Powiat Starogardzki · Bory i Jeziora',
    distanceFromStg: '15 km na zachód',
    mapX: 33,
    mapY: 48,
    coverPhoto: 'assets/scraped/arboretum-wirty-zblewo.jpg',
    remotePhoto: 'https://kociewie24.eu/wp-content/uploads/2026/11/261204-mikolajkowy-kiermasz-swiateczny-zblewo.jpg',
    landmarks: 'GOK im. Małgorzaty Hillar w Zblewie, Arboretum i Ogród Dendrologiczny Wirty, Jezioro Borzechowskie'
  },
  {
    slug: 'pelplin',
    name: 'Pelplin',
    subregion: 'Powiat Tczewski · Duchowa Stolica Kociewia',
    distanceFromStg: '13 km na wschód',
    mapX: 67,
    mapY: 44,
    coverPhoto: 'assets/scraped/pelplin-jarmark-cysterski.jpg',
    remotePhoto: 'https://kociewie24.eu/wp-content/uploads/2026/11/261212-cysterski-jarmark-bozonarodzeniowy-pelplin.jpg',
    landmarks: 'Bazylika Katedralna Wniebowzięcia NMP, Muzeum Diecezjalne (Biblia Gutenberga), Góra Jana Pawła II'
  },
  {
    slug: 'kaliska',
    name: 'Kaliska',
    subregion: 'Powiat Starogardzki · Kociewie Leśne',
    distanceFromStg: '24 km na zachód',
    mapX: 23,
    mapY: 50,
    coverPhoto: 'assets/scraped/bory-tucholskie-kociewie-las.jpg',
    remotePhoto: 'https://kociewie24.eu/wp-content/uploads/2025/09/00-2500913-GKAL-054-Ogrody-Pastora-Johanesa-Muhlradta-Plciczno-JBarszcz-00001-400x205.jpg',
    landmarks: 'Gminny Ośrodek Kultury w Kaliskach, Ogrody Johanesa Muhlradta w Płocicznie, Jezioro Trzechowskie'
  },
  {
    slug: 'lubichowo',
    name: 'Lubichowo / Osowo Leśne',
    subregion: 'Powiat Starogardzki · Dolina Wdy',
    distanceFromStg: '16 km na południowy zachód',
    mapX: 39,
    mapY: 58,
    coverPhoto: 'assets/scraped/bory-tucholskie-kociewie-las.jpg',
    remotePhoto: 'https://kociewie24.eu/wp-content/uploads/2026/11/261205-mikolajki-ranczo-zbyroza-1200x681.jpg',
    landmarks: 'Ranczo Zbyroza w Osowie Leśnym, Jezioro Lubichowskie, Szlaki Borów Tucholskich'
  },
  {
    slug: 'bobowo',
    name: 'Bobowo / Smoląg',
    subregion: 'Powiat Starogardzki',
    distanceFromStg: '11 km na południe',
    mapX: 52,
    mapY: 56,
    coverPhoto: 'assets/scraped/starogard-rynek-2.jpg',
    remotePhoto: 'https://kociewie24.eu/wp-content/uploads/2021/02/00-200905-GBOB-001-Mysine-Dworek-Mysliwski-JBarszcz-7-400x205.jpg',
    landmarks: 'Smoląg, Dwór Mysinek, Kościół św. Wojciecha w Bobowie'
  },
  {
    slug: 'osiek',
    name: 'Osiek',
    subregion: 'Powiat Starogardzki · Jezioro Kałębie',
    distanceFromStg: '31 km na południe',
    mapX: 45,
    mapY: 73,
    coverPhoto: 'assets/scraped/czarna-woda-splyw-wda.jpg',
    remotePhoto: 'https://kociewie24.eu/wp-content/uploads/2026/11/261202-Spotkanie-autorskie-z-daria-kaszubowksa-osiek-800x1200.jpg',
    landmarks: 'Gminna Biblioteka Publiczna w Osieku, Jezioro Kałębie („Morze Kociewskie”)'
  },
  {
    slug: 'czarna-woda',
    name: 'Czarna Woda',
    subregion: 'Powiat Starogardzki · Szlak rzeki Wdy',
    distanceFromStg: '34 km na zachód',
    mapX: 15,
    mapY: 56,
    coverPhoto: 'assets/scraped/czarna-woda-splyw-wda.jpg',
    remotePhoto: 'https://kociewie24.eu/wp-content/uploads/2020/10/00-MSTA-068-Wypozyczalnia-kajakow-kajakiSTG-Starogard-JBarszcz-0001-400x205.jpg',
    landmarks: 'Świetlica Miejska „Kultura”, Przystań kajakowa nad Wdą, Rezerwat Kręgi Kamienne'
  },
  {
    slug: 'stara-kiszewa',
    name: 'Stara Kiszewa',
    subregion: 'Pogranicze Kociewsko-Kaszubskie · Nad Wierzycą',
    distanceFromStg: '25 km na zachód',
    mapX: 24,
    mapY: 36,
    coverPhoto: 'assets/scraped/skarszewy-panorama.jpg',
    remotePhoto: 'https://kociewie24.eu/wp-content/uploads/2024/11/241208-kiszewski-jarmark-bozonarodzeniowy-700x208.jpg',
    landmarks: 'Zamek Kiszewski w Zamku Kiszewskim, Gminna Hala Sportowa w Starej Kiszewie'
  },
  {
    slug: 'tczew',
    name: 'Tczew / Swarożyn',
    subregion: 'Powiat Tczewski · Kociewie Nadwiślańskie',
    distanceFromStg: '24 km na północny wschód',
    mapX: 73,
    mapY: 23,
    coverPhoto: 'assets/scraped/tczew-most-kociewie.jpg',
    remotePhoto: 'https://kociewie24.eu/wp-content/uploads/2026/10/261130-spektakl-element-tczew-849x1200.jpg',
    landmarks: 'Centrum Kultury i Sztuki (CKiS), Fabryka Sztuk, Most Tczewski nad Wisłą, Bulwar Nadwiślański'
  },
  {
    slug: 'gniew',
    name: 'Gniew',
    subregion: 'Powiat Tczewski · Królewskie Miasto nad Wisłą',
    distanceFromStg: '29 km na południowy wschód',
    mapX: 77,
    mapY: 57,
    coverPhoto: 'assets/scraped/zamek-gniew-widok.jpg',
    remotePhoto: 'https://kociewie24.eu/wp-content/uploads/2026/10/261206-gniewski-jarmark-mikalajkowy-gniew.jpg',
    landmarks: 'Zamek Krzyżacki w Gniewie, Średniowieczny Rynek z podcieniami, Punkt widokowy na dolinę Wisły'
  },
  {
    slug: 'swiecie',
    name: 'Świecie',
    subregion: 'Powiat Świecki · Kociewie Południowe',
    distanceFromStg: '62 km na południe',
    mapX: 56,
    mapY: 88,
    coverPhoto: 'assets/scraped/zamek-swiecie-kociewie.jpg',
    remotePhoto: 'https://kociewie24.eu/wp-content/uploads/2023/04/230410-GSWI-26401-Zamek-Krzyzacki-w-Swieciu-9-1200x900.jpg',
    landmarks: 'Zamek Krzyżacki nad Wdą i Wisłą, Izba Regionalna Ziemi Świeckiej, Centrum Kultury w Świeciu'
  }
];

window.KOCIEWIE_CATEGORIES = [
  { slug: 'all', label: 'Wszystkie kategorie', icon: '✦' },
  { slug: 'jarmarki', label: 'Jarmarki i tradycja', icon: '🎄' },
  { slug: 'koncerty', label: 'Koncerty i muzyka', icon: '🎶' },
  { slug: 'teatr', label: 'Teatr, stand-up i kino', icon: '🎭' },
  { slug: 'rodzina', label: 'Dla dzieci i rodzin', icon: '🎅' },
  { slug: 'sport', label: 'Sport, biegi i rajdy', icon: '🏃' },
  { slug: 'wystawy', label: 'Wystawy, spotkania i bale', icon: '🖼️' }
];

window.KOCIEWIE_VIDEOS = [
  {
    id: 'vid-owidz-light',
    title: 'O!WIDZ Light Festiwal 2026 — Oficjalny Reportaż Filmowy (Grodzisko Owidz)',
    town: 'Owidz (gm. Starogard Gd.)',
    source: 'GOKiS Grodzisko Owidz · owidz.pl',
    duration: 'Reportaż HD',
    remoteThumb: 'https://owidz.pl/wp-content/uploads/2026/10/OwdzLightFestiwal_2026-244-scaled.jpg',
    localThumb: 'assets/scraped/owidz-light-festiwal-plakat.jpg',
    videoUrl: 'https://owidz.pl/owidz-light-festiwal-reportaz-filmowy/',
    channelUrl: 'https://www.youtube.com/channel/UCtOiJHzAJ8NVYkEUZ86k63Q',
    description: 'Wielkoformatowe mappingi na słowiańskich wałach Grodziska Owidz, instalacje artystów ASP w Gdańsku i koncerty alternatywne. Realizacja: Wojciech Kryszajtys i Krzysztof Glażewski.'
  },
  {
    id: 'vid-diably-puchar',
    title: 'Puchar Prezydenta Starogardu Gdańskiego — Skrót Turnieju SKS Kociewskie Diabły',
    town: 'Starogard Gdański',
    source: 'Kociewskie Diabły TV · YouTube',
    duration: '04:18 · YouTube',
    youtubeId: 'SY6LpEV0upk',
    remoteThumb: 'https://i.ytimg.com/vi/SY6LpEV0upk/hqdefault.jpg',
    localThumb: 'assets/scraped/kociewskie-diably-mecz-1.jpg',
    videoUrl: 'https://www.youtube.com/watch?v=SY6LpEV0upk',
    channelUrl: 'https://kociewskiediably.pl/posts/videos',
    description: 'Oficjalny materiał wideo Kociewskie Diabły TV z Miejskiej Hali Sportowej im. Andrzeja Grubby w Starogardzie Gdańskim.'
  },
  {
    id: 'vid-diably-kulisy',
    title: 'Kulisy Meczu i Skrót Spotkania — SKS Starogard Gdański „Kociewskie Diabły”',
    town: 'Starogard Gdański',
    source: 'Kociewskie Diabły TV · YouTube',
    duration: '06:42 · YouTube',
    youtubeId: 'xz2AmEwUddY',
    remoteThumb: 'https://i.ytimg.com/vi/xz2AmEwUddY/hqdefault.jpg',
    localThumb: 'assets/scraped/kociewskie-diably-hala-grubby.jpg',
    videoUrl: 'https://www.youtube.com/watch?v=xz2AmEwUddY',
    channelUrl: 'https://kociewskiediably.pl/posts/videos',
    description: ' Atmosfera kociewskiego kotła na trybunach hali OSiR w Starogardzie Gdańskim, akcje meczowe i wypowiedzi zawodników.'
  },
  {
    id: 'vid-sck-tv',
    title: 'Kanał Wideo Starogardzkiego Centrum Kultury — Relacje z Rynku i Sali „Sokół”',
    town: 'Starogard Gdański',
    source: 'SCK Starogard Gdański · YouTube',
    duration: 'Kanał oficjalny',
    remoteThumb: 'https://sck.starogard.pl/wp-content/uploads/2026/11/Zapisy-dla-wystawcow-ruszaja-10-wrzesnia-1-1414x540.png',
    localThumb: 'assets/scraped/kino-sokol-starogard.jpg',
    videoUrl: 'https://www.youtube.com/channel/UCFKiSJaH0Sd7xZZyWRq_4dw',
    channelUrl: 'https://sck.starogard.pl/wydarzenia/',
    description: 'Oficjalne relacje wideo z Jarmarku Świątecznego na Rynku, Koncertów Noworocznych, Dni Starogardu oraz wernisaży w Galerii A.'
  }
];

window.KOCIEWIE_EVENTS = [
  // =========================================================================
  // 1. TRWA DZISIAJ (30.11.2026) — STAROGARD GDAŃSKI (SCK GALERIA A)
  // =========================================================================
  {
    id: 'sck-wystawa-stanislawski-2026',
    title: 'Wystawa „Sztuka polska. Prof. Jan Stanisławski i jego uczniowie”',
    subtitle: 'Mistrzowie polskiego pejzażu Młodej Polski ze zbiorów muzealnych w Starogardzie Gdańskim',
    townSlug: 'starogard-gdanski',
    townName: 'Starogard Gdański',
    subregion: 'Powiat Starogardzki',
    category: 'wystawy',
    categoryLabel: 'Wystawa malarstwa',
    startDate: '2026-10-19',
    endDate: '2026-12-11',
    displayDate: '19.10 – 11.12.2026 (trwa obecnie)',
    time: '08:00 – 16:00 (pn.–pt.)',
    venue: 'Galeria A im. Michała Faryseja — Starogardzkie Centrum Kultury',
    address: 'al. Jana Pawła II 3, 83-200 Starogard Gdański',
    organizer: 'Starogardzkie Centrum Kultury & Muzeum Okręgowe w Suwałkach',
    priceText: 'Wstęp wolny',
    isFree: true,
    sliderFeatured: true,
    sourceId: 'sck',
    sourceName: 'sck.starogard.pl',
    sourceUrl: 'https://sck.starogard.pl/wydarzenia/sztuka-polska-prof-jan-stanislawski-i-jego-uczniowie/',
    remotePoster: 'https://sck.starogard.pl/wp-content/uploads/2026/10/image-1.png',
    localPoster: 'assets/scraped/stanislawski-sztuka-polska.jpg',
    posterOrientation: 'landscape',
    gallery: [
      {
        remote: 'https://sck.starogard.pl/wp-content/uploads/2026/10/image-1.png',
        local: 'assets/scraped/stanislawski-sztuka-polska.jpg',
        caption: 'Oficjalna grafika wystawy w Galerii A SCK (sck.starogard.pl)'
      },
      {
        remote: 'https://kociewie24.eu/wp-content/uploads/2022/10/221010-MSTA-24414-Kino-Sokol-Starogard-JB-3.jpg',
        local: 'assets/scraped/kino-sokol-starogard.jpg',
        caption: 'Kompleks Starogardzkiego Centrum Kultury przy al. Jana Pawła II'
      },
      {
        remote: 'https://kociewie24.eu/wp-content/uploads/2021/03/00-200917-MSTA-059-Muzeum-Ziemii-Kociewskiej-JBarszcz-0-400x205.jpg',
        local: 'assets/scraped/baszta-gdanska-muzeum-starogard.jpg',
        caption: 'Szlak kultury w Starogardzie Gdańskim — Baszta Gdańska i Muzeum Ziemi Kociewskiej'
      }
    ],
    excerpt: 'Unikatowa ekspozycja oryginalnych pejzaży prof. Jana Stanisławskiego oraz pięciu jego wybitnych uczniów z krakowskiej ASP w przestrzeni Galerii A SCK.',
    description: [
      'Starogardzkie Centrum Kultury zaprasza do Galerii A im. Michała Faryseja na wyjątkową wystawę malarstwa „Sztuka polska. Prof. Jan Stanisławski i jego uczniowie”, prezentującą oryginalne dzieła ze zbiorów Muzeum Okręgowego w Suwałkach.',
      'Ekspozycja przybliża fenomen krakowskiej szkoły pejzażowej przełomu XIX i XX wieku. Oprócz kameralnych, nasyconych światłem studiów natury samego Jana Stanisławskiego, zwiedzający mogą podziwiać obrazy jego najwybitniejszych uczniów: Stanisława Czajkowskiego, Stefana Filipkiewicza, Stanisława Kamockiego, Antoniego Procajłowicza oraz Henryka Szczyglińskiego.',
      'Wystawa czynna jest dla mieszkańców Starogardu Gdańskiego, grup szkolnych oraz turystów odwiedzających stolicę Kociewia aż do 11 grudnia 2026 roku.'
    ],
    highlights: [
      'Oryginalne dzieła ze zbiorów Muzeum Okręgowego w Suwałkach',
      'Obrazy Jana Stanisławskiego oraz 5 mistrzów krakowskiej szkoły pejzażu',
      'Możliwość zwiedzania indywidualnego oraz lekcji muzealnych dla szkół z powiatu starogardzkiego',
      'Wstęp bezpłatny w godzinach pracy Galerii A im. Michała Faryseja SCK'
    ],
    multimedia: [
      { type: 'source', label: 'Oficjalna strona wystawy w SCK', url: 'https://sck.starogard.pl/wydarzenia/sztuka-polska-prof-jan-stanislawski-i-jego-uczniowie/' },
      { type: 'video', label: 'Kanał YouTube SCK Starogard', url: 'https://www.youtube.com/channel/UCFKiSJaH0Sd7xZZyWRq_4dw' }
    ]
  },

  // =========================================================================
  // 2. DZISIAJ WIECZOREM (30.11.2026, 19:00) — TCZEW (CKiS)
  // =========================================================================
  {
    id: 'k24-element-spektakl-tczew-2026',
    title: '„ELEMENT” — Poruszający spektakl teatralny w CKiS Tczew',
    subtitle: 'Gorzko-czuła opowieść inspirowana duetem Himilsbach & Maklakiewicz z udziałem Sławomira Suleja',
    townSlug: 'tczew',
    townName: 'Tczew',
    subregion: 'Powiat Tczewski · Kociewie',
    category: 'teatr',
    categoryLabel: 'Spektakl teatralny',
    startDate: '2026-11-30',
    endDate: '2026-11-30',
    displayDate: '30.11.2026 (Dzisiaj · poniedziałek)',
    time: '19:00',
    venue: 'Sala widowiskowa Centrum Kultury i Sztuki w Tczewie',
    address: 'ul. Kardynała Stefana Wyszyńskiego 10, 83-110 Tczew',
    organizer: 'Centrum Kultury i Sztuki w Tczewie & Fundacja Inspiri',
    priceText: '50 zł (40 zł z Kartą Mieszkańca)',
    isFree: false,
    sliderFeatured: true,
    ticketUrl: 'https://www.bilety24.pl/teatr/1573-element-spektakl-167985?id=1007775',
    sourceId: 'kociewie24',
    sourceName: 'kociewie24.eu',
    sourceUrl: 'https://kociewie24.eu/wydarzenie/element-poruszajacy-spektakl-w-tczewie/',
    remotePoster: 'https://kociewie24.eu/wp-content/uploads/2026/10/261130-spektakl-element-tczew-849x1200.jpg',
    localPoster: 'assets/scraped/tczew-most-kociewie.jpg',
    posterOrientation: 'portrait',
    gallery: [
      {
        remote: 'https://kociewie24.eu/wp-content/uploads/2026/10/261130-spektakl-element-tczew-849x1200.jpg',
        local: 'assets/scraped/tczew-most-kociewie.jpg',
        caption: 'Oficjalny plakat spektaklu „Element” w CKiS Tczew (kociewie24.eu)'
      },
      {
        remote: 'https://kociewie24.eu/wp-content/uploads/2026/10/261130-spektakl-element-tczew-700x208.jpg',
        local: 'assets/scraped/tczew-wisla-panorama.jpg',
        caption: 'Baner repertuarowy CKiS Tczew'
      }
    ],
    excerpt: 'Co zostaje z człowieka, gdy kończy się jego ziemska historia? Gorzko-czuła opowieść o pamięci, winie, przebaczeniu i przyjaźni silniejszej niż śmierć.',
    description: [
      'Co zostaje z człowieka, gdy kończy się jego ziemska historia? „Element” to gorzko-czuła opowieść o dwóch mężczyznach, którzy po śmierci trafiają do czyśćca. To spektakl o pamięci, winie, przebaczeniu i przyjaźni, a także o próbie pogodzenia się z własnym życiem.',
      'W świecie, w którym obowiązuje „zakaz reinkarnacji”, a otwarcie drzwi do raju nastąpi w bliżej nieokreślonym terminie, bohaterowie (Jan Himilsbach – Adam Kupaj, Zdzisław Maklakiewicz – Maciej Kobiela, ze specjalnym udziałem Sławomira Suleja) próbują rozliczyć się z przeszłością.',
      'Scenariusz i reżyseria: Adam Kupaj, muzyka: Piotr Józefiak, scenografia: Joanna Wilczak. O godz. 11:00 odbywa się również spektakl dla grup szkolnych (bilety 30 zł, zapisy: tel. 534 989 340).'
    ],
    highlights: [
      'Obsada: Adam Kupaj (Jan Himilsbach), Maciej Kobiela (Zdzisław Maklakiewicz), Sławomir Sulej',
      'Zniżka z Kartą Mieszkańca Tczewa — bilet ulgowy 40 zł',
      'Sala widowiskowa CKiS w samym sercu Starego Miasta w Tczewie'
    ],
    multimedia: [
      { type: 'ticket', label: 'Kup bilet online (Bilety24.pl)', url: 'https://www.bilety24.pl/teatr/1573-element-spektakl-167985?id=1007775' },
      { type: 'source', label: 'Karta wydarzenia na Kociewie24.eu', url: 'https://kociewie24.eu/wydarzenie/element-poruszajacy-spektakl-w-tczewie/' }
    ]
  },

  // =========================================================================
  // 3. 02.12.2026 — STAROGARD GDAŃSKI (SCK SALA SOKÓŁ)
  // =========================================================================
  {
    id: 'sck-koncert-dzien-niepelnosprawnosci-2026',
    title: 'Koncert z okazji Międzynarodowego Dnia Osób z Niepełnosprawnościami',
    subtitle: 'Starogardzka Orkiestra Dęta z Mażoretkami, Adrianna Zakrzewska i Konrad Jastrzemski w Sali „Sokół”',
    townSlug: 'starogard-gdanski',
    townName: 'Starogard Gdański',
    subregion: 'Stolica Kociewia · Powiat Starogardzki',
    category: 'koncerty',
    categoryLabel: 'Koncert orkiestrowy',
    startDate: '2026-12-02',
    endDate: '2026-12-02',
    displayDate: '02.12.2026 (środa)',
    time: '18:00',
    venue: 'Sala „Sokół” — Starogardzkie Centrum Kultury',
    address: 'al. Jana Pawła II 2, 83-200 Starogard Gdański',
    organizer: 'Starogardzkie Centrum Kultury & Miasto Starogard Gdański',
    priceText: '10 zł',
    isFree: false,
    sliderFeatured: true,
    ticketUrl: 'https://sck.starogard.pl/kup-bilet/',
    sourceId: 'sck',
    sourceName: 'sck.starogard.pl',
    sourceUrl: 'https://sck.starogard.pl/wydarzenia/miedzynarodowy-dzien-osob-z-niepelnosprawnosciami/',
    remotePoster: 'https://sck.starogard.pl/wp-content/uploads/2025/11/Plakat-KONCERT-2026-723x1024.jpg',
    localPoster: 'assets/scraped/kino-sokol-starogard.jpg',
    posterOrientation: 'portrait',
    gallery: [
      {
        remote: 'https://sck.starogard.pl/wp-content/uploads/2025/11/Plakat-KONCERT-2026-723x1024.jpg',
        local: 'assets/scraped/kino-sokol-starogard.jpg',
        caption: 'Oficjalny plakat koncertu 02.12.2026 w Sali „Sokół” SCK (sck.starogard.pl)'
      },
      {
        remote: 'https://sck.starogard.pl/wp-content/uploads/2025/11/KONCERT-BILETYNA-1200-1200x540.jpg',
        local: 'assets/scraped/sck-kino-sokol-budynek.jpg',
        caption: 'Baner biletowy Starogardzkiego Centrum Kultury'
      }
    ],
    excerpt: 'Wyjątkowy wieczór muzycznej integracji w Sali „Sokół” SCK z udziałem Starogardzkiej Orkiestry Dętej, Mażoretek oraz solistów.',
    description: [
      'Prezydent Miasta Starogard Gdański oraz Starogardzkie Centrum Kultury zapraszają mieszkańców na uroczysty Koncert z okazji Międzynarodowego Dnia Osób z Niepełnosprawnościami w Sali „Sokół” przy al. Jana Pawła II 2.',
      'Na scenie wystąpi duma miasta — Starogardzka Orkiestra Dęta wraz z Mażoretkami SCK, a także soliści: Adrianna Zakrzewska oraz Konrad Jastrzemski. W programie znalazły się poruszające aranżacje muzyki rozrywkowej, filmowej i estradowej.',
      'Symboliczne cegiełki biletowe w cenie 10 zł dostępne są w recepcji Starogardzkiego Centrum Kultury oraz online poprzez system biletowy SCK.'
    ],
    highlights: [
      'Występ Starogardzkiej Orkiestry Dętej wraz z grupą taneczną Mażoretek',
      'Soliści wieczoru: Adrianna Zakrzewska i Konrad Jastrzemski',
      'Obiekt w pełni dostosowany architektonicznie dla osób z niepełnosprawnościami',
      'Bilety w cenie 10 zł dostępne w kasie SCK i na sck.starogard.pl/kup-bilet'
    ],
    multimedia: [
      { type: 'ticket', label: 'Kup bilet online (SCK Bilety)', url: 'https://sck.starogard.pl/kup-bilet/' },
      { type: 'source', label: 'Strona wydarzenia w SCK', url: 'https://sck.starogard.pl/wydarzenia/miedzynarodowy-dzien-osob-z-niepelnosprawnosciami/' }
    ]
  },

  // =========================================================================
  // 4. 02.12.2026 — OSIEK (SPOTKANIE AUTORSKIE)
  // =========================================================================
  {
    id: 'k24-osiek-daria-kaszubowska-2026',
    title: 'Spotkanie autorskie z Darią Kaszubowską w Osieku',
    subtitle: 'Wieczór z literaturą pomorską i historią regionu nad Jeziorem Kałębie',
    townSlug: 'osiek',
    townName: 'Osiek',
    subregion: 'Powiat Starogardzki · Kociewie Południowe',
    category: 'wystawy',
    categoryLabel: 'Spotkanie literackie',
    startDate: '2026-12-02',
    endDate: '2026-12-02',
    displayDate: '02.12.2026 (środa)',
    time: '16:00',
    venue: 'Gminna Biblioteka Publiczna w Osieku',
    address: 'ul. Wyzwolenia, 83-221 Osiek',
    organizer: 'Gminna Biblioteka Publiczna w Osieku',
    priceText: 'Wstęp wolny',
    isFree: true,
    sliderFeatured: false,
    sourceId: 'kociewie24',
    sourceName: 'kociewie24.eu',
    sourceUrl: 'https://kociewie24.eu/wydarzenie/spotkanie-autorskie-z-daria-kaszubowska-w-osieku/',
    remotePoster: 'https://kociewie24.eu/wp-content/uploads/2026/11/261202-Spotkanie-autorskie-z-daria-kaszubowksa-osiek-800x1200.jpg',
    localPoster: 'assets/scraped/czarna-woda-splyw-wda.jpg',
    posterOrientation: 'portrait',
    gallery: [
      {
        remote: 'https://kociewie24.eu/wp-content/uploads/2026/11/261202-Spotkanie-autorskie-z-daria-kaszubowksa-osiek-800x1200.jpg',
        local: 'assets/scraped/czarna-woda-splyw-wda.jpg',
        caption: 'Plakat spotkania autorskiego w Gminnej Bibliotece Publicznej w Osieku'
      }
    ],
    excerpt: 'Rozmowa o powieściach historycznych, kulisach pracy pisarskiej i wielopokoleniowych losach mieszkańców Pomorza.',
    description: [
      'Gminna Biblioteka Publiczna w Osieku zaprasza na wyjątkowe spotkanie z Darią Kaszubowską – pisarką, dziennikarką, pedagożką i działaczką społeczną, autorką poczytnych powieści historycznych, obyczajowych i kryminalnych.',
      'Wśród jej znanych tytułów znajdują się m.in. „Saga Kaszubska”, „Serce na Kaszubach”, „Smak tabaki”, „Franc i tajemnica Jantaru” oraz „Walerka i bohaterki Jastry”.',
      'Podczas spotkania w Osieku będzie można poznać autorkę osobiście, zdobyć dedykację w książce oraz porozmawiać o literaturze i dziedzictwie kulturowym Pomorza i Kociewia.'
    ],
    highlights: [
      'Spotkanie z autorką kilkunastu powieści historycznych i obyczajowych',
      'Możliwość zakupu książek z imiennym autografem',
      'Wstęp wolny dla wszystkich mieszkańców gminy Osiek i powiatu starogardzkiego'
    ],
    multimedia: [
      { type: 'source', label: 'Zapowiedź na Kociewie24.eu', url: 'https://kociewie24.eu/wydarzenie/spotkanie-autorskie-z-daria-kaszubowska-w-osieku/' }
    ]
  },

  // =========================================================================
  // 5. 03.12.2026 — STAROGARD GDAŃSKI (CZTERY PORY MIŁOWANIA)
  // =========================================================================
  {
    id: 'k24-cztery-pory-milowania-stg-2026',
    title: 'Cztery Pory Miłowania — Koncert w Starogardzie Gdańskim',
    subtitle: 'Wieczór poezji śpiewanej, akustycznych brzmień i promocja albumu „Łzy anioła” w Kinie Sokół',
    townSlug: 'starogard-gdanski',
    townName: 'Starogard Gdański',
    subregion: 'Stolica Kociewia · Powiat Starogardzki',
    category: 'koncerty',
    categoryLabel: 'Koncert akustyczny',
    startDate: '2026-12-03',
    endDate: '2026-12-03',
    displayDate: '03.12.2026 (czwartek)',
    time: '19:00',
    venue: 'Kino „Sokół” — Starogardzkie Centrum Kultury',
    address: 'al. Jana Pawła II 2, 83-200 Starogard Gdański',
    organizer: 'Cztery Pory Miłowania & Kino Sokół Starogard Gdański',
    priceText: 'Bilety online (od 90 zł)',
    isFree: false,
    sliderFeatured: true,
    ticketUrl: 'https://czteryporymilowania.pl/bilety/',
    sourceId: 'kociewie24',
    sourceName: 'kociewie24.eu',
    sourceUrl: 'https://kociewie24.eu/wydarzenie/cztery-pory-milowania-koncert-w-starogardzie-gdanskim/',
    remotePoster: 'https://kociewie24.eu/wp-content/uploads/2026/10/261203-spektal-cztery-pory-roku-stg-1200x778.jpg',
    localPoster: 'assets/scraped/cztery-pory-milowania-plakat.jpg',
    posterOrientation: 'landscape',
    gallery: [
      {
        remote: 'https://kociewie24.eu/wp-content/uploads/2026/10/261203-spektal-cztery-pory-roku-stg-1200x778.jpg',
        local: 'assets/scraped/cztery-pory-milowania-plakat.jpg',
        caption: 'Oficjalny plakat koncertu Cztery Pory Miłowania w Starogardzie Gdańskim'
      },
      {
        remote: 'https://kociewie24.eu/wp-content/uploads/2022/10/221010-MSTA-24414-Kino-Sokol-Starogard-JB-3.jpg',
        local: 'assets/scraped/kino-sokol-starogard.jpg',
        caption: 'Kino „Sokół” przy al. Jana Pawła II 2 w Starogardzie Gdańskim (fot. J. Barszcz)'
      }
    ],
    excerpt: 'Zespół nagrodzony Złotą i Platynową Płytą wystąpi na scenie starogardzkiego Kina „Sokół” z programem pełnym muzycznych wzruszeń.',
    description: [
      'Przed nami wieczór pełen muzycznych wzruszeń, szczerych emocji i pięknych opowieści o życiu. Cztery Pory Miłowania zapraszają do Kina „Sokół” w Starogardzie Gdańskim na spotkanie z muzyką, która łączy ludzi, porusza serca i skłania do refleksji.',
      'Cztery Pory Miłowania to zespół, który stawia na szczerość, naturalność, pokorę i dobry humor. Ich koncerty wypełniają emocje – od wzruszeń po wspólny śmiech i śpiew. Artyści wydali siedem albumów studyjnych, a płyta „Zaczynam od nowa” przyniosła im Złotą i Platynową Płytę.',
      'W Starogardzie Gdańskim zabrzmią zarówno ulubione utwory publiczności, jak i kompozycje z najnowszego wydawnictwa „Łzy anioła”.'
    ],
    highlights: [
      'Zdobywcy Złotej i Platynowej Płyty za album „Zaczynam od nowa”',
      'Premierowe utwory z albumu „Łzy anioła” na żywo w Kinie Sokół',
      'Kameralna akustyka sali widowiskowej przy al. Jana Pawła II 2'
    ],
    multimedia: [
      { type: 'ticket', label: 'Rezerwacja biletów online', url: 'https://czteryporymilowania.pl/bilety/' },
      { type: 'source', label: 'Opis wydarzenia na Kociewie24.eu', url: 'https://kociewie24.eu/wydarzenie/cztery-pory-milowania-koncert-w-starogardzie-gdanskim/' }
    ]
  },

  // =========================================================================
  // 6. 04–06.12.2026 — STAROGARD GDAŃSKI (ŚWIĄTECZNY JARMARK NA RYNKU!)
  // =========================================================================
  {
    id: 'sck-swiateczny-jarmark-starogard-2026',
    title: 'Świąteczny Jarmark w Starogardzie Gdańskim 2026',
    subtitle: 'Trzy dni świątecznego miasteczka na Rynku: Korowód, rozświetlenie choinki, kolejka i rękodzieło Kociewia',
    townSlug: 'starogard-gdanski',
    townName: 'Starogard Gdański',
    subregion: 'Stolica Kociewia · Rynek Miejski',
    category: 'jarmarki',
    categoryLabel: 'Jarmark Bożonarodzeniowy',
    startDate: '2026-12-04',
    endDate: '2026-12-06',
    displayDate: '04 – 06.12.2026 (piątek – niedziela)',
    time: 'Pt 16:00–20:00 · Sob 10:00–20:00 · Nd 10:00–17:00',
    venue: 'Rynek Miejski wokół Ratusza w Starogardzie Gdańskim',
    address: 'Rynek 1, 83-200 Starogard Gdański',
    organizer: 'Starogardzkie Centrum Kultury & Urząd Miasta Starogard Gdański',
    priceText: 'Wstęp wolny',
    isFree: true,
    sliderFeatured: true,
    sourceId: 'sck',
    sourceName: 'sck.starogard.pl',
    sourceUrl: 'https://sck.starogard.pl/wydarzenia/swiateczny-jarmark-w-starogardzie-gdanskim/',
    remotePoster: 'https://sck.starogard.pl/wp-content/uploads/2026/11/PLAKAT_JARMARK_2026_Ogolny-724x1024.jpg',
    localPoster: 'assets/scraped/starogard-jarmark-rynek.jpg',
    posterOrientation: 'portrait',
    gallery: [
      {
        remote: 'https://sck.starogard.pl/wp-content/uploads/2026/11/PLAKAT_JARMARK_2026_Ogolny-724x1024.jpg',
        local: 'assets/scraped/starogard-jarmark-rynek.jpg',
        caption: 'Oficjalny plakat Świątecznego Jarmarku 2026 w Starogardzie Gdańskim (SCK)'
      },
      {
        remote: 'https://sck.starogard.pl/wp-content/uploads/2026/11/Zapisy-dla-wystawcow-ruszaja-10-wrzesnia-1-1414x540.png',
        local: 'assets/scraped/starogard-rynek-ratusz.jpg',
        caption: 'Baner organizacyjny Jarmarku na Rynku wokół starogardzkiego Ratusza'
      },
      {
        remote: 'https://starogard.pl/files/media/news/217/241/Ratusz.-Rynek-Starogard-Gdanski-scaled.jpg',
        local: 'assets/scraped/jarmark-swiateczny-kramy.jpg',
        caption: 'Świąteczne kramy i iluminacje na starogardzkim Rynku'
      }
    ],
    excerpt: 'Największe zimowe święto stolicy Kociewia! W piątek o 17:00 Świąteczny Korowód i uroczyste rozświetlenie choinki, koncert Orkiestry Dętej, bezpłatna kolejka i dziesiątki wystawców.',
    description: [
      'Od piątku 4 grudnia do niedzieli 6 grudnia 2026 r. Rynek w Starogardzie Gdańskim zamieni się w tętniące światłem i zapachem pierników miasteczko bożonarodzeniowe organizowane przez Starogardzkie Centrum Kultury.',
      'Uroczyste otwarcie nastąpi w piątek 4 grudnia o godz. 17:00 podczas barwnego Świątecznego Korowodu i wspólnego rozświetlenia miejskiej choinki przy Ratuszu. Zaraz po nim, o godz. 17:30, zabrzmi koncert Starogardzkiej Orkiestry Dętej.',
      'Przez cały weekend na odwiedzających czekają drewniane domki rękodzielników i Kół Gospodyń Wiejskich z Kociewia, spotkanie ze Świętym Mikołajem, świąteczne karaoke, bezpłatna kolejka świąteczna dla dzieci, fotobudka oraz konkurs choinek przygotowany wspólnie z Nadleśnictwem Starogard.'
    ],
    highlights: [
      'Piątek 04.12, godz. 17:00 — Świąteczny Korowód i rozświetlenie choinki na Rynku',
      'Piątek 04.12, godz. 17:30 — Koncert świąteczny Starogardzkiej Orkiestry Dętej',
      'Sobota 10:00–20:00 i Niedziela 10:00–17:00 — stoiska rękodzieła, kociewskie przysmaki, Mikołaj i bezpłatna kolejka',
      'Konkurs świątecznych drzewek z Nadleśnictwem Starogard i występy lokalnych zespołów na scenie'
    ],
    multimedia: [
      { type: 'source', label: 'Pełny program na sck.starogard.pl', url: 'https://sck.starogard.pl/wydarzenia/swiateczny-jarmark-w-starogardzie-gdanskim/' },
      { type: 'video', label: 'Relacje wideo SCK na YouTube', url: 'https://www.youtube.com/channel/UCFKiSJaH0Sd7xZZyWRq_4dw' }
    ]
  },

  // =========================================================================
  // 7. 04.12.2026 — ZBLEWO (MIKOŁAJKI Z KIERMASZEM ŚWIĄTECZNYM)
  // =========================================================================
  {
    id: 'k24-zblewo-kiermasz-mikolajkowy-2026',
    title: 'Mikołajki z Kiermaszem Świątecznym w Zblewie 2026',
    subtitle: 'Spotkanie z lokalnymi twórcami rękodzieła i mikołajkowe atrakcje w GOK im. Małgorzaty Hillar',
    townSlug: 'zblewo',
    townName: 'Zblewo',
    subregion: 'Powiat Starogardzki · Gmina Zblewo',
    category: 'jarmarki',
    categoryLabel: 'Kiermasz rękodzieła',
    startDate: '2026-12-04',
    endDate: '2026-12-04',
    displayDate: '04.12.2026 (piątek)',
    time: '10:00 – 17:00',
    venue: 'Gminny Ośrodek Kultury im. Małgorzaty Hillar w Zblewie',
    address: 'ul. Główna 40, 83-210 Zblewo',
    organizer: 'Wójt Gminy Zblewo & GOK im. Małgorzaty Hillar',
    priceText: 'Wstęp wolny',
    isFree: true,
    sliderFeatured: true,
    sourceId: 'kociewie24',
    sourceName: 'kociewie24.eu',
    sourceUrl: 'https://kociewie24.eu/wydarzenie/mikolajki-z-kiermaszem-swiatecznym-w-zblewie-2026/',
    remotePoster: 'https://kociewie24.eu/wp-content/uploads/2026/11/261204-mikolajkowy-kiermasz-swiateczny-zblewo.jpg',
    localPoster: 'assets/scraped/arboretum-wirty-zblewo.jpg',
    posterOrientation: 'portrait',
    gallery: [
      {
        remote: 'https://kociewie24.eu/wp-content/uploads/2026/11/261204-mikolajkowy-kiermasz-swiateczny-zblewo.jpg',
        local: 'assets/scraped/arboretum-wirty-zblewo.jpg',
        caption: 'Oficjalny plakat Mikołajek z Kiermaszem Świątecznym w Zblewie'
      }
    ],
    excerpt: 'Ręcznie tworzone ozdoby, biżuteria z natury, świece sojowe, szydełkowe zabawki i domowe wypieki lokalnych wystawców z gminy Zblewo.',
    description: [
      'Wójt Gminy Zblewo oraz Gminny Ośrodek Kultury im. Małgorzaty Hillar w Zblewie zapraszają w piątek 4 grudnia 2026 r. w godz. 10:00–17:00 na mikołajkowe spotkanie połączone z kiermaszem świątecznym.',
      'Na stoiskach swoje wyroby zaprezentują lokalni twórcy: ŚDS Kleszczewo, Mirosława Marks (rękodzieło), Leśne Pajęczynki (biżuteria z natury), Ewelina Lubińska (wyroby cukiernicze), Aneta Biesiada (origami), Barbara Mania (zabawki na szydełku), Alicja Burczyk (skrzaty i maskotki) oraz Karolina Kujawa (świece sojowe).',
      'To doskonała okazja, by wesprzeć lokalnych rzemieślników z Kociewia i znaleźć niepowtarzalne prezenty pod choinkę.'
    ],
    highlights: [
      '8 autorskich stoisk rękodzielniczych i cukierniczych z gminy Zblewo i Kleszczewa',
      'Naturalne świece sojowe, biżuteria leśna, skrzaty i domowe pierniki',
      'Całodzienny dostęp w godz. 10:00–17:00 w centrum Zblewa'
    ],
    multimedia: [
      { type: 'source', label: 'Szczegóły na Kociewie24.eu', url: 'https://kociewie24.eu/wydarzenie/mikolajki-z-kiermaszem-swiatecznym-w-zblewie-2026/' }
    ]
  },

  // =========================================================================
  // 8. 05.12.2026 — STAROGARD GDAŃSKI (CHARYTATYWNE MOTOMIKOŁAJKI)
  // =========================================================================
  {
    id: 'k24-motomikolajki-starogard-2026',
    title: 'Charytatywne MotoMikołajki 2026 — Zlot i Parada w Starogardzie Gdańskim',
    subtitle: 'Świąteczny zlot aut zabytkowych, tuningowanych i specjalnych oraz parada ulicami miasta dla Fundacji „Niosę Pomoc”',
    townSlug: 'starogard-gdanski',
    townName: 'Starogard Gdański',
    subregion: 'Stolica Kociewia · ul. Hallera 19',
    category: 'rodzina',
    categoryLabel: 'Zlot & Akcja charytatywna',
    startDate: '2026-12-05',
    endDate: '2026-12-05',
    displayDate: '05.12.2026 (sobota)',
    time: '13:00 – 16:00',
    venue: 'Parking miejski przy Agro Kociewie + ulice Starogardu Gdańskiego',
    address: 'ul. Józefa Hallera 19, 83-200 Starogard Gdański',
    organizer: 'MotoMikołajki STG & Fundacja „Niosę Pomoc” (Patronat Prezydenta Miasta)',
    priceText: 'Wstęp wolny · Zbiórka charytatywna',
    isFree: true,
    sliderFeatured: true,
    sourceId: 'kociewie24',
    sourceName: 'kociewie24.eu',
    sourceUrl: 'https://kociewie24.eu/wydarzenie/charytatywne-motomikolajki-2026-w-starogardzie-gdanskim/',
    remotePoster: 'https://kociewie24.eu/wp-content/uploads/2026/11/261205-charytatywne-mikolajki-stg2026.jpg',
    localPoster: 'assets/scraped/starogard-rynek-2.jpg',
    posterOrientation: 'portrait',
    gallery: [
      {
        remote: 'https://kociewie24.eu/wp-content/uploads/2026/11/261205-charytatywne-mikolajki-stg2026.jpg',
        local: 'assets/scraped/starogard-rynek-2.jpg',
        caption: 'Oficjalny plakat Charytatywnych MotoMikołajek 2026 w Starogardzie Gdańskim'
      },
      {
        remote: 'https://starogard.pl/files/media/news/217/241/Ratusz.-Starogard-Gdanski-2-scaled.jpeg',
        local: 'assets/scraped/starogard-ratusz-panorama.jpg',
        caption: 'Trasa finałowej parady prowadzi ulicami Starogardu Gdańskiego'
      }
    ],
    excerpt: 'Samochody tuningowane, klasyki i auta w mikołajkowych iluminacjach na parkingu przy Agro Kociewie oraz wielka parada o 15:45 ulicami Starogardu!',
    description: [
      'Miłośnicy motoryzacji – mali i duzi – spotykają się w sobotę 5 grudnia 2026 r. o godz. 13:00 na parkingu miejskim przy Agro Kociewie (ul. Józefa Hallera 19) w Starogardzie Gdańskim, by połączyć pasję do samochodów ze wsparciem Fundacji „Niosę Pomoc”. Wydarzenie objęte jest Honorowym Patronatem Prezydenta Miasta Starogard Gdański Janusza Stankowiaka.',
      'Harmonogram zlotu: 13:00 rozpoczęcie imprezy i nadawanie mikołajkowych numerów autom; 13:30–14:30 konkurs „Podjazd pod przeszkodę” organizowany przez Szkołę Jazdy TOR; 14:30 finał głosowania na najpiękniej przystrojone auto; 15:00 i 15:30 wręczenie nagród.',
      'Punktem kulminacyjnym będzie wspólna świąteczna parada samochodów ulicami Starogardu Gdańskiego w godz. 15:45–16:00.'
    ],
    highlights: [
      '13:30–14:30 — Konkurs precyzyjny „Podjazd pod przeszkodę” (Szkoła Jazdy TOR)',
      'Wybór najbardziej widowiskowo oświetlonego i udekorowanego samochodu',
      '15:45–16:00 — Barwna parada MotoMikołajów ulicami Starogardu Gdańskiego',
      'Całkowity dochód ze zbiórki wspiera podopiecznych Fundacji „Niosę Pomoc”'
    ],
    multimedia: [
      { type: 'source', label: 'Pełny regulamin i opis na Kociewie24.eu', url: 'https://kociewie24.eu/wydarzenie/charytatywne-motomikolajki-2026-w-starogardzie-gdanskim/' }
    ]
  },

  // =========================================================================
  // 9. 05–19.12.2026 — STAROGARD GDAŃSKI (FILMOWE SOBOTY W BIBLIOTECE NA RYNKU)
  // =========================================================================
  {
    id: 'k24-filmowe-soboty-biblioteka-stg-2026',
    title: 'Filmowe soboty w Miejskiej Bibliotece Publicznej na Rynku',
    subtitle: 'Bezpłatne grudniowe poranki filmowe dla dzieci i młodzieży w bibliotece im. ks. Bernarda Sychty',
    townSlug: 'starogard-gdanski',
    townName: 'Starogard Gdański',
    subregion: 'Stolica Kociewia · Rynek',
    category: 'rodzina',
    categoryLabel: 'Poranki filmowe',
    startDate: '2026-12-05',
    endDate: '2026-12-19',
    displayDate: '05, 12 i 19.12.2026 (soboty)',
    time: '10:00 – 11:30',
    venue: 'Miejska Biblioteka Publiczna im. ks. Bernarda Sychty (II piętro)',
    address: 'Rynek, 83-200 Starogard Gdański',
    organizer: 'Miejska Biblioteka Publiczna im. ks. Bernarda Sychty w Starogardzie Gd.',
    priceText: 'Wstęp wolny (bez zapisów)',
    isFree: true,
    sliderFeatured: false,
    sourceId: 'kociewie24',
    sourceName: 'kociewie24.eu',
    sourceUrl: 'https://kociewie24.eu/wydarzenie/filmowe-soboty-w-bibliotece-12/',
    remotePoster: 'https://kociewie24.eu/wp-content/uploads/2026/11/Filmy_biblioteka_grudzien-700x208.jpg',
    localPoster: 'assets/scraped/starogard-rynek-ratusz.jpg',
    posterOrientation: 'landscape',
    gallery: [
      {
        remote: 'https://kociewie24.eu/wp-content/uploads/2026/11/Filmy_biblioteka_grudzien-700x208.jpg',
        local: 'assets/scraped/starogard-rynek-ratusz.jpg',
        caption: 'Grafika grudniowego cyklu Filmowe Soboty w Bibliotece na Rynku'
      }
    ],
    excerpt: 'W każdą grudniową sobotę o 10:00 nowoczesna książnica na starogardzkim Rynku zaprasza najmłodszych na darmowe projekcje filmowe.',
    description: [
      'Miejska Biblioteka Publiczna im. ks. Bernarda Sychty w Starogardzie Gdańskim zaprasza w grudniowe soboty (5, 12 oraz 19 grudnia 2026 r.) w godzinach 10:00–11:30 na seanse filmowe dla dzieci i młodzieży.',
      'Projekcje odbywają się w sali audiowizualnej na II piętrze budynku biblioteki przy Rynku. Wstęp jest całkowicie bezpłatny i nie wymaga wcześniejszych zapisów.'
    ],
    highlights: [
      'Trzy grudniowe soboty: 5, 12 i 19 grudnia w godz. 10:00–11:30',
      'Nowoczesna sala na II piętrze biblioteki na starogardzkim Rynku',
      'Wstęp wolny — bez rezerwacji miejsc'
    ],
    multimedia: [
      { type: 'source', label: 'Informacja na Kociewie24.eu', url: 'https://kociewie24.eu/wydarzenie/filmowe-soboty-w-bibliotece-12/' }
    ]
  },

  // =========================================================================
  // 10. 05.12.2026 — KALISKA (KIERMASZ ŚWIĄTECZNY)
  // =========================================================================
  {
    id: 'k24-kaliska-kiermasz-swiateczny-2026',
    title: 'Kiermasz Świąteczny w Kaliskach 2026',
    subtitle: 'Tradycyjne wyroby Borów Tucholskich i rękodzieło w Gminnym Ośrodku Kultury w Kaliskach',
    townSlug: 'kaliska',
    townName: 'Kaliska',
    subregion: 'Powiat Starogardzki · Kociewie Leśne',
    category: 'jarmarki',
    categoryLabel: 'Kiermasz świąteczny',
    startDate: '2026-12-05',
    endDate: '2026-12-05',
    displayDate: '05.12.2026 (sobota)',
    time: '09:00 – 15:00',
    venue: 'Sala widowiskowa Gminnego Ośrodka Kultury w Kaliskach',
    address: 'ul. Długa 18, 83-260 Kaliska',
    organizer: 'Gminny Ośrodek Kultury w Kaliskach',
    priceText: 'Wstęp wolny',
    isFree: true,
    sliderFeatured: false,
    sourceId: 'kociewie24',
    sourceName: 'kociewie24.eu',
    sourceUrl: 'https://kociewie24.eu/wydarzenie/kiermasz-swiateczny-w-kaliskach-2026/',
    remotePoster: 'https://kociewie24.eu/wp-content/uploads/2026/11/261205-kiermasz-swiateczny-kaliska-849x1200.jpg',
    localPoster: 'assets/scraped/bory-tucholskie-kociewie-las.jpg',
    posterOrientation: 'portrait',
    gallery: [
      {
        remote: 'https://kociewie24.eu/wp-content/uploads/2026/11/261205-kiermasz-swiateczny-kaliska-849x1200.jpg',
        local: 'assets/scraped/bory-tucholskie-kociewie-las.jpg',
        caption: 'Oficjalny plakat Kiermaszu Świątecznego w GOK Kaliska'
      }
    ],
    excerpt: 'Świąteczne stroiki, leśne rękodzieło, domowe wypieki i regionalne smaki w sali widowiskowej GOK w Kaliskach.',
    description: [
      'Gminny Ośrodek Kultury w Kaliskach zaprasza mieszkańców gminy Kaliska i całego powiatu starogardzkiego na sobotni Kiermasz Świąteczny 5 grudnia 2026 r. w godzinach 9:00–15:00.',
      'W sali widowiskowej GOK swoje stoiska prezentują lokalni twórcy ludowi, Koła Gospodyń Wiejskich oraz rękodzielnicy oferujący ozdoby choinkowe, stroiki z żywego igliwia i świąteczne wypieki. Kontakt do biura GOK Kaliska: tel. 58 56 09 245 / 798 565 343.'
    ],
    highlights: [
      'Lokalne rękodzieło i naturalne stroiki z serca Borów Tucholskich',
      'Domowe wypieki i świąteczne specjały Kół Gospodyń Wiejskich',
      'Wstęp bezpłatny w godz. 09:00–15:00'
    ],
    multimedia: [
      { type: 'source', label: 'Ogłoszenie na Kociewie24.eu', url: 'https://kociewie24.eu/wydarzenie/kiermasz-swiateczny-w-kaliskach-2026/' }
    ]
  },

  // =========================================================================
  // 11. 05–06.12.2026 — OSOWO LEŚNE GM. LUBICHOWO (MIKOŁAJKI Z ALPAKAMI)
  // =========================================================================
  {
    id: 'k24-ranczo-zbyroza-alpaki-2026',
    title: 'Mikołajki z Alpakami na Ranczu Zbyroza w Osowie Leśnym',
    subtitle: 'Rodzinne spotkanie ze Świętym Mikołajem, karmienie alpak i pracownia elfów w gminie Lubichowo',
    townSlug: 'lubichowo',
    townName: 'Osowo Leśne (gm. Lubichowo)',
    subregion: 'Powiat Starogardzki · 14 km od Starogardu',
    category: 'rodzina',
    categoryLabel: 'Atrakcja rodzinna',
    startDate: '2026-12-05',
    endDate: '2026-12-06',
    displayDate: '05 – 06.12.2026 (sobota – niedziela)',
    time: '13:00 – 16:00 (tury z alpakami: 13:00, 13:30, 14:00)',
    venue: 'Ranczo Zbyroza — Osowo Leśne',
    address: 'Osowo Leśne, 83-240 Gmina Lubichowo',
    organizer: 'Ranczo Zbyroza Osowo Leśne (rezerwacje: tel. 500 335 200)',
    priceText: '25 zł dzieci · 30 zł dorośli',
    isFree: false,
    sliderFeatured: true,
    sourceId: 'kociewie24',
    sourceName: 'kociewie24.eu',
    sourceUrl: 'https://kociewie24.eu/wydarzenie/mikolajki-z-alpakami-na-ranczu-zbyroza/',
    remotePoster: 'https://kociewie24.eu/wp-content/uploads/2026/11/261205-mikolajki-ranczo-zbyroza-1200x681.jpg',
    localPoster: 'assets/scraped/bory-tucholskie-kociewie-las.jpg',
    posterOrientation: 'landscape',
    gallery: [
      {
        remote: 'https://kociewie24.eu/wp-content/uploads/2026/11/261205-mikolajki-ranczo-zbyroza-1200x681.jpg',
        local: 'assets/scraped/bory-tucholskie-kociewie-las.jpg',
        caption: 'Oficjalny plakat Mikołajek z Alpakami na Ranczu Zbyroza w Osowie Leśnym'
      }
    ],
    excerpt: 'Spotkanie z Mikołajem w świątecznym pokoju, głaskanie i karmienie alpak, warsztaty w pracowni elfów i zimowe ognisko niedaleko Starogardu.',
    description: [
      'Ranczo Zbyroza w Osowie Leśnym (gmina Lubichowo, tuż pod Starogardem Gdańskim) zaprasza w sobotę i niedzielę 5–6 grudnia 2026 r. w godz. 13:00–16:00 na rodzinne Mikołajki pełne świątecznych dekoracji i elfich psot.',
      'W programie: spotkanie ze Świętym Mikołajem w jego świątecznym pokoju, głaskanie i karmienie alpak, warsztaty rękodzieła w pracowni elfów, malowanie buziek, przejażdżki na kucykach (10 zł), świąteczne ścianki zdjęciowe oraz ciepłe napoje i domowe przysmaki.',
      'Aby zapewnić zwierzętom spokój, wejścia do alpak odbywają się w grupach o godz. 13:00, 13:30 i 14:00 — obowiązuje rezerwacja telefoniczna pod numerem 500 335 200.'
    ],
    highlights: [
      'Bezpośredni kontakt i karmienie alpak w kameralnych grupach (13:00, 13:30, 14:00)',
      'Pokój Świętego Mikołaja oraz świąteczne warsztaty w pracowni elfów',
      'Bilety: 25 zł dzieci, 30 zł dorośli (rezerwacja: tel. 500 335 200)'
    ],
    multimedia: [
      { type: 'source', label: 'Pełny opis i rezerwacje na Kociewie24.eu', url: 'https://kociewie24.eu/wydarzenie/mikolajki-z-alpakami-na-ranczu-zbyroza/' }
    ]
  },

  // =========================================================================
  // 12. 05.12.2026 — SMOLĄG GM. BOBOWO & STARA KISZEWA & TCZEW
  // =========================================================================
  {
    id: 'k24-smolag-spotkanie-wigilijne-2026',
    title: 'Uroczyste Spotkanie Wigilijne Mieszkańców w Smolągu',
    subtitle: 'Wspólne kociewskie kolędowanie, opłatek i tradycyjne potrawy wigilijne w gminie Bobowo',
    townSlug: 'bobowo',
    townName: 'Smoląg (gm. Bobowo)',
    subregion: 'Powiat Starogardzki',
    category: 'jarmarki',
    categoryLabel: 'Tradycja kociewska',
    startDate: '2026-12-05',
    endDate: '2026-12-05',
    displayDate: '05.12.2026 (sobota)',
    time: '16:00',
    venue: 'Świetlica Wiejska w Smolągu',
    address: 'Smoląg, 83-212 Gmina Bobowo',
    organizer: 'Sołectwo Smoląg, KGW & Gmina Bobowo',
    priceText: 'Wstęp wolny',
    isFree: true,
    sliderFeatured: false,
    sourceId: 'kociewie24',
    sourceName: 'kociewie24.eu',
    sourceUrl: 'https://kociewie24.eu/kalendarz-wydarzen/',
    remotePoster: 'https://kociewie24.eu/wp-content/uploads/2026/11/261205-wroczyste-spotkanie-wigiljne-smolag-700x208.jpg',
    localPoster: 'assets/scraped/jarmark-swiateczny-kramy.jpg',
    posterOrientation: 'landscape',
    gallery: [
      {
        remote: 'https://kociewie24.eu/wp-content/uploads/2026/11/261205-wroczyste-spotkanie-wigiljne-smolag-700x208.jpg',
        local: 'assets/scraped/jarmark-swiateczny-kramy.jpg',
        caption: 'Zapowiedź Spotkania Wigilijnego w Smolągu (kociewie24.eu)'
      }
    ],
    excerpt: 'Przedświąteczne spotkanie pokoleń w Smolągu pod Starogardem Gdańskim z udziałem KGW, występami dzieci i wspólnym kolędowaniem.',
    description: [
      'Sołectwo Smoląg oraz Gmina Bobowo zapraszają mieszkańców w sobotę 5 grudnia 2026 r. o godz. 16:00 na Uroczyste Spotkanie Wigilijne.',
      'W programie jasełka i występy artystyczne najmłodszych mieszkańców, wspólne śpiewanie kolęd oraz degustacja tradycyjnych kociewskich potraw wigilijnych przygotowanych przez Koło Gospodyń Wiejskich.'
    ],
    highlights: [
      'Tradycyjne kociewskie wypieki i potrawy wigilijne KGW',
      'Występy dzieci i wspólne kolędowanie sąsiedzkie'
    ],
    multimedia: [
      { type: 'source', label: 'Kalendarz Kociewie24.eu', url: 'https://kociewie24.eu/kalendarz-wydarzen/' }
    ]
  },

  {
    id: 'k24-stara-kiszewa-mistrzostwa-tanca-2026',
    title: 'VIII Mikołajkowe Mistrzostwa w Tańcu Nowoczesnym „Roztańczone Pomorze”',
    subtitle: 'Ogólnopolski turniej formacji i solistów w Gminnej Hali Sportowej w Starej Kiszewie',
    townSlug: 'stara-kiszewa',
    townName: 'Stara Kiszewa',
    subregion: 'Pogranicze Kociewsko-Kaszubskie',
    category: 'sport',
    categoryLabel: 'Turniej tańca',
    startDate: '2026-12-05',
    endDate: '2026-12-05',
    displayDate: '05.12.2026 (sobota)',
    time: '09:30 – 19:00',
    venue: 'Gminna Hala Sportowa w Starej Kiszewie',
    address: 'ul. Tysiąclecia, 83-430 Stara Kiszewa',
    organizer: 'Gmina Stara Kiszewa & Organizatorzy cyklu Roztańczone Pomorze',
    priceText: 'Wstęp dla widzów na trybuny',
    isFree: false,
    sliderFeatured: false,
    sourceId: 'kociewie24',
    sourceName: 'kociewie24.eu',
    sourceUrl: 'https://kociewie24.eu/kalendarz-wydarzen/',
    remotePoster: 'https://kociewie24.eu/wp-content/uploads/2026/11/261205-VIII-mikolajowe-ogolnopolskie-mistrzostwa-tanca-stara-kiszewa-700x208.jpg',
    localPoster: 'assets/scraped/dni-starogardu-koncert-1.jpg',
    posterOrientation: 'landscape',
    gallery: [
      {
        remote: 'https://kociewie24.eu/wp-content/uploads/2026/11/261205-VIII-mikolajowe-ogolnopolskie-mistrzostwa-tanca-stara-kiszewa-700x208.jpg',
        local: 'assets/scraped/dni-starogardu-koncert-1.jpg',
        caption: 'Baner VIII Mikołajkowych Mistrzostw „Roztańczone Pomorze” w Starej Kiszewie'
      }
    ],
    excerpt: 'Setki młodych tancerzy hip-hop, modern i jazz zmierzą się w mikołajkowej rywalizacji nad Wierzycą w Starej Kiszewie.',
    description: [
      'Już po raz ósmy Gminna Hala Sportowa w Starej Kiszewie ugości uczestników Mikołajkowych Mistrzostw w Tańcu Nowoczesnym „Roztańczone Pomorze”.',
      'Przez całą sobotę 5 grudnia na parkiecie zaprezentują się soliści, duety i formacje taneczne z Kociewia, Kaszub i całego Pomorza w kategoriach hip-hop, modern, disco dance i street dance.'
    ],
    highlights: [
      'VIII edycja prestiżowego turnieju tanecznego na pograniczu Kociewia',
      'Pokazy formacji dziecięcych i młodzieżowych przez cały dzień'
    ],
    multimedia: [
      { type: 'source', label: 'Kalendarz Kociewie24.eu', url: 'https://kociewie24.eu/kalendarz-wydarzen/' }
    ]
  },

  {
    id: 'k24-tczew-jarmark-bozonarodzeniowy-2026',
    title: 'Jarmark Bożonarodzeniowy w Tczewie 2026',
    subtitle: 'Dwudniowy jarmark świąteczny na placu Hallera i Starym Mieście w Tczewie',
    townSlug: 'tczew',
    townName: 'Tczew',
    subregion: 'Powiat Tczewski · Kociewie Nadwiślańskie',
    category: 'jarmarki',
    categoryLabel: 'Jarmark miejski',
    startDate: '2026-12-05',
    endDate: '2026-12-06',
    displayDate: '05 – 06.12.2026 (sobota – niedziela)',
    time: '11:00 – 19:00',
    venue: 'Plac gen. Józefa Hallera — Stare Miasto w Tczewie',
    address: 'pl. Hallera, 83-110 Tczew',
    organizer: 'Fabryka Sztuk & Urząd Miejski w Tczewie',
    priceText: 'Wstęp wolny',
    isFree: true,
    sliderFeatured: false,
    sourceId: 'kociewie24',
    sourceName: 'kociewie24.eu',
    sourceUrl: 'https://kociewie24.eu/kalendarz-wydarzen/',
    remotePoster: 'https://kociewie24.eu/wp-content/uploads/2025/11/251206-jarmrk-bozonarodzeniowy-tczew-700x208.jpg',
    localPoster: 'assets/scraped/tczew-most-kociewie.jpg',
    posterOrientation: 'landscape',
    gallery: [
      {
        remote: 'https://kociewie24.eu/wp-content/uploads/2025/11/251206-jarmrk-bozonarodzeniowy-tczew-700x208.jpg',
        local: 'assets/scraped/tczew-most-kociewie.jpg',
        caption: 'Jarmark Bożonarodzeniowy na Starym Mieście w Tczewie (kociewie24.eu)'
      }
    ],
    excerpt: 'Świąteczne kramy na zabytkowym placu Hallera w Tczewie, karuzela wenecka, występy kolędników i rozgrzewające specjały.',
    description: [
      'W weekend mikołajkowy 5–6 grudnia 2026 r. zabytkowe kamienice wokół placu Hallera w Tczewie stworzą scenerię corocznego Jarmarku Bożonarodzeniowego organizowanego przez Fabrykę Sztuk oraz Miasto Tczew.',
      'W programie dziesiątki stoisk z rękodziełem, miodami i wędlinami z Kociewia, warsztaty świąteczne dla najmłodszych, wizyta Świętego Mikołaja oraz koncerty na scenie plenerowej.'
    ],
    highlights: [
      'Kramy rękodzielnicze i gastronomiczne na pl. Hallera w Tczewie',
      'Animacje mikołajkowe Fabryki Sztuk dla rodzin z dziećmi'
    ],
    multimedia: [
      { type: 'source', label: 'Kalendarz Kociewie24.eu', url: 'https://kociewie24.eu/kalendarz-wydarzen/' }
    ]
  },

  // =========================================================================
  // 13. 06.12.2026 — OWIDZ (XV OWIDZKI JARMARK BOŻONARODZENIOWY!)
  // =========================================================================
  {
    id: 'owidz-xv-jarmark-bozonarodzeniowy-2026',
    title: 'XV Owidzki Jarmark Bożonarodzeniowy — Wioska Świętego Mikołaja',
    subtitle: 'Jubileuszowa edycja najsłynniejszego jarmarku w drewnianym grodzie słowiańskim pod Starogardem Gdańskim',
    townSlug: 'owidz',
    townName: 'Owidz (gm. Starogard Gd.)',
    subregion: 'Gmina Starogard Gdański · 5 km od centrum',
    category: 'jarmarki',
    categoryLabel: 'Jarmark w grodzie',
    startDate: '2026-12-06',
    endDate: '2026-12-06',
    displayDate: '06.12.2026 (niedziela · Mikołajki)',
    time: '11:00 – 17:00',
    venue: 'GOKiS Grodzisko Owidz',
    address: 'ul. Rycerska 1, 83-211 Owidz (gm. Starogard Gdański)',
    organizer: 'Gminny Ośrodek Kultury i Sportu Grodzisko Owidz & Gmina Starogard Gdański',
    priceText: 'Wstęp wolny',
    isFree: true,
    sliderFeatured: true,
    sourceId: 'owidz',
    sourceName: 'owidz.pl',
    sourceUrl: 'https://owidz.pl/wydarzenie/xv-owidzki-jarmark-bozonarodzeniowy/',
    remotePoster: 'https://kociewie24.eu/wp-content/uploads/2026/11/261206-XV-Owidzki-Jarmark0bozonarodzeniowy-owidz-700x208.jpg',
    localPoster: 'assets/scraped/owidz-jarmark-bozonarodzeniowy.jpg',
    posterOrientation: 'landscape',
    gallery: [
      {
        remote: 'https://owidz.pl/wp-content/uploads/2026/04/Baner-FB.png',
        local: 'assets/scraped/owidz-jarmark-bozonarodzeniowy.jpg',
        caption: 'Oficjalny baner XV Owidzkiego Jarmarku Bożonarodzeniowego (owidz.pl)'
      },
      {
        remote: 'https://owidz.pl/wp-content/uploads/2022/05/01-Widok-z-lotu-ptaka-na-Grodzisko-Owidz-zdj..jpg',
        local: 'assets/scraped/grodzisko-owidz-panorama.jpg',
        caption: 'Widok na zrekonstruowany gród słowiański Grodzisko Owidz'
      },
      {
        remote: 'https://kociewie24.eu/wp-content/uploads/2021/04/DSC0169kadr-1200x572.jpg',
        local: 'assets/scraped/grodzisko-owidz-osada.jpg',
        caption: 'Drewniane chaty osady w Owidzu zamieniają się w Wioskę Świętego Mikołaja'
      }
    ],
    excerpt: 'Owidzka osada słowiańska na jeden dzień zamienia się w bajkową Wioskę Świętego Mikołaja pełną rękodzieła, warsztatów rodzinnych i muzyki na żywo.',
    description: [
      'XV Owidzki Jarmark Bożonarodzeniowy to niepowtarzalne, pełne magii wydarzenie, które od piętnastu lat zachwyca odwiedzających z całego Kociewia i Pomorza. Na tle innych jarmarków wyróżnia się niezwykłą scenerią zrekonstruowanego wczesnośredniowiecznego grodu – owidzka osada przy ul. Rycerskiej 1 na jeden dzień zamienia się w tętniącą życiem Wioskę Świętego Mikołaja.',
      'W programie znajdują się liczne warsztaty rzemieślnicze i świąteczne, gry i zabawy terenowe dla całych rodzin, dziesiątki stoisk lokalnych twórców i gospodyń, a także scena muzyczna dopełniająca całość dźwiękami świątecznych występów.',
      'Partnerem wydarzenia jest Gmina Starogard Gdański, a patronat honorowy sprawuje Marszałek Województwa Pomorskiego Mieczysław Struk. Kontakt do organizatora: tel. 519 849 145, kontakt@owidz.pl.'
    ],
    highlights: [
      'Jubileuszowa XV edycja w unikatowej scenerii drewnianego grodu nad Wierzycą',
      'Wioska Świętego Mikołaja, warsztaty rodzinne, gry terenowe i scena muzyczna',
      'Zaledwie 5 minut jazdy ze Starogardu Gdańskiego (ul. Rycerska 1, Owidz)',
      'Wstęp wolny dla wszystkich odwiedzających w godz. 11:00–17:00'
    ],
    multimedia: [
      { type: 'source', label: 'Oficjalna strona wydarzenia (owidz.pl)', url: 'https://owidz.pl/wydarzenie/xv-owidzki-jarmark-bozonarodzeniowy/' },
      { type: 'video', label: 'Kanał YouTube Grodziska Owidz', url: 'https://www.youtube.com/channel/UCtOiJHzAJ8NVYkEUZ86k63Q' }
    ]
  },

  // =========================================================================
  // 14. 06.12.2026 — SKARSZEWY, PELPLIN, GNIEW, BORZECHOWO, BIELAWKI
  // =========================================================================
  {
    id: 'k24-skarszewy-rozswietlenie-choinki-2026',
    title: 'Rozświetlenie Skarszewskiej Choinki i Przemarsz Mikołajowy 2026',
    subtitle: 'Kolorowy korowód ze Stadionu Miejskiego na zabytkowy Rynek w Skarszewach',
    townSlug: 'skarszewy',
    townName: 'Skarszewy',
    subregion: 'Powiat Starogardzki · 14 km od Starogardu',
    category: 'rodzina',
    categoryLabel: 'Mikołajki miejskie',
    startDate: '2026-12-06',
    endDate: '2026-12-06',
    displayDate: '06.12.2026 (niedziela)',
    time: '15:30',
    venue: 'Start: Stadion Miejski -> Finał: Rynek w Skarszewach',
    address: 'Stadion Miejski / Rynek, 83-250 Skarszewy',
    organizer: 'Burmistrz Skarszew Jacek Pauli & GOSiR Skarszewy',
    priceText: 'Wstęp wolny',
    isFree: true,
    sliderFeatured: true,
    sourceId: 'kociewie24',
    sourceName: 'kociewie24.eu',
    sourceUrl: 'https://kociewie24.eu/wydarzenie/rozswietlenie-skarszewskiej-choinki-2026/',
    remotePoster: 'https://kociewie24.eu/wp-content/uploads/2026/11/261206-rzwsietlenie-skarszewskiej-choinki-849x1200.jpg',
    localPoster: 'assets/scraped/skarszewy-mury-obronne.jpg',
    posterOrientation: 'portrait',
    gallery: [
      {
        remote: 'https://kociewie24.eu/wp-content/uploads/2026/11/261206-rzwsietlenie-skarszewskiej-choinki-849x1200.jpg',
        local: 'assets/scraped/skarszewy-mury-obronne.jpg',
        caption: 'Oficjalny plakat Rozświetlenia Skarszewskiej Choinki 2026'
      },
      {
        remote: 'https://kociewie24.eu/wp-content/uploads/2020/09/200912-GSKA-009-Mury-obronne-skarszewy-JBarszcz-003-1200x800.jpg',
        local: 'assets/scraped/skarszewy-panorama.jpg',
        caption: 'Zabytkowe mury obronne i historyczne centrum Skarszew (fot. J. Barszcz)'
      }
    ],
    excerpt: 'Świąteczna rozgrzewka na Stadionie Miejskim, barwny przemarsz przebierańców na Rynek i uroczyste rozświetlenie choinki w Skarszewach.',
    description: [
      'Burmistrz Skarszew Jacek Pauli wraz z Gminnym Ośrodkiem Sportu i Rekreacji w Skarszewach zapraszają mieszkańców w niedzielę 6 grudnia 2026 r. o godz. 15:30 na uroczyste Rozświetlenie Skarszewskiej Choinki.',
      'Wydarzenie rozpocznie się świąteczną rozgrzewką na Stadionie Miejskim w Skarszewach, skąd ruszy wspólny, kolorowy przemarsz Mikołajowy na zabytkowy Rynek.',
      'Na Rynku nastąpi uroczyste rozświetlenie miejskiej choinki, spotkanie ze Świętym Mikołajem oraz poczęstunek ciepłą herbatą i słodkościami. Mile widziane przebrania Mikołajów, Rudolfów, Elfów i Śnieżynek!'
    ],
    highlights: [
      '15:30 — Świąteczna rozgrzewka i start korowodu ze Stadionu Miejskiego',
      'Uroczyste rozświetlenie choinki na Rynku w Skarszewach',
      'Spotkanie z Mikołajem, gorąca herbata i słodki poczęstunek dla rodzin'
    ],
    multimedia: [
      { type: 'source', label: 'Szczegóły na Kociewie24.eu', url: 'https://kociewie24.eu/wydarzenie/rozswietlenie-skarszewskiej-choinki-2026/' }
    ]
  },

  {
    id: 'k24-pelplin-mikolajki-2026',
    title: 'Mikołajki w Pelplinie 2026 — Rozświetlenie Choinki i Teatr Hals',
    subtitle: 'Świąteczny korowód spod Urzędu Miasta i Gminy na Targowisko Miejskie w Pelplinie',
    townSlug: 'pelplin',
    townName: 'Pelplin',
    subregion: 'Powiat Tczewski · 13 km od Starogardu',
    category: 'rodzina',
    categoryLabel: 'Mikołajki rodzinne',
    startDate: '2026-12-06',
    endDate: '2026-12-06',
    displayDate: '06.12.2026 (niedziela)',
    time: '17:00',
    venue: 'Urząd Miasta i Gminy Pelplin -> Targowisko Miejskie',
    address: 'pl. Grunwaldzki 4, 83-130 Pelplin',
    organizer: 'Miejski Ośrodek Kultury w Pelplinie & Gmina Pelplin',
    priceText: 'Wstęp wolny',
    isFree: true,
    sliderFeatured: false,
    sourceId: 'pelplin',
    sourceName: 'kociewie24.eu / MOK Pelplin',
    sourceUrl: 'https://kociewie24.eu/wydarzenie/mikolajki-w-pelplinie-2026/',
    remotePoster: 'https://kociewie24.eu/wp-content/uploads/2026/11/261206-mikolajki-w-pelplinie.png',
    localPoster: 'assets/scraped/pelplin-jarmark-cysterski.jpg',
    posterOrientation: 'portrait',
    gallery: [
      {
        remote: 'https://kociewie24.eu/wp-content/uploads/2026/11/261206-mikolajki-w-pelplinie.png',
        local: 'assets/scraped/pelplin-jarmark-cysterski.jpg',
        caption: 'Oficjalny plakat Mikołajek w Pelplinie 2026'
      }
    ],
    excerpt: 'Rozświetlenie pelplińskiej choinki o 17:00, przemarsz korowodu, widowisko Teatru Muzycznego Hals i upominki od Świętego Mikołaja.',
    description: [
      'Miejski Ośrodek Kultury w Pelplinie i Gmina Pelplin zapraszają najmłodszych oraz całe rodziny w niedzielę 6 grudnia 2026 r. o godz. 17:00 na wyjątkowe Mikołajki.',
      'Spotkanie rozpocznie się przy Urzędzie Miasta i Gminy w Pelplinie wspólnym rozświetleniem choinki, po czym świąteczny korowód przejdzie na Targowisko Miejskie.',
      'W programie: świąteczny program artystyczny Teatru Muzycznego Hals, zabawa z Meluzyną, wspólne śpiewanie świątecznych piosenek oraz wizyta Świętego Mikołaja z upominkami dla dzieci.'
    ],
    highlights: [
      'Widowisko artystyczne Teatru Muzycznego Hals i animacje z Meluzyną',
      'Rozświetlenie choinki i korowód ulicami Pelplina',
      'Wizyta Świętego Mikołaja i paczki dla najmłodszych'
    ],
    multimedia: [
      { type: 'source', label: 'Karta wydarzenia na Kociewie24.eu', url: 'https://kociewie24.eu/wydarzenie/mikolajki-w-pelplinie-2026/' }
    ]
  },

  {
    id: 'k24-gniew-jarmark-mikolajkowy-2026',
    title: 'Gniewski Jarmark Mikołajkowy na Rynku w Gniewie',
    subtitle: 'Świąteczna atmosfera w cieniu krzyżackiego zamku — kolędowanie, warsztaty i rozświetlenie choinki',
    townSlug: 'gniew',
    townName: 'Gniew',
    subregion: 'Powiat Tczewski · Kociewie Nadwiślańskie',
    category: 'jarmarki',
    categoryLabel: 'Jarmark Mikołajkowy',
    startDate: '2026-12-06',
    endDate: '2026-12-06',
    displayDate: '06.12.2026 (niedziela)',
    time: '11:00 – 17:00',
    venue: 'Rynek Starego Miasta w Gniewie',
    address: 'pl. Grunwaldzki, 83-140 Gniew',
    organizer: 'Centrum Kultury i Biblioteka Publiczna w Gniewie & Gmina Gniew',
    priceText: 'Wstęp wolny',
    isFree: true,
    sliderFeatured: false,
    sourceId: 'kociewie24',
    sourceName: 'kociewie24.eu',
    sourceUrl: 'https://kociewie24.eu/wydarzenie/gnewski-jarmark-mikolajkowy-swiateczna-atmosfera-w-gniewie/',
    remotePoster: 'https://kociewie24.eu/wp-content/uploads/2026/10/261206-gniewski-jarmark-mikalajkowy-gniew.jpg',
    localPoster: 'assets/scraped/zamek-gniew-widok.jpg',
    posterOrientation: 'portrait',
    gallery: [
      {
        remote: 'https://kociewie24.eu/wp-content/uploads/2026/10/261206-gniewski-jarmark-mikalajkowy-gniew.jpg',
        local: 'assets/scraped/zamek-gniew-widok.jpg',
        caption: 'Oficjalny plakat Gniewskiego Jarmarku Mikołajkowego 2026'
      },
      {
        remote: 'https://www.zamkipolskie.com/gniew/101.jpg',
        local: 'assets/scraped/zamek-gniew-dziedziniec.jpg',
        caption: 'Królewskie miasto Gniew i Zamek Krzyżacki nad Wisłą'
      }
    ],
    excerpt: 'Średniowieczny Rynek w Gniewie wypełni się stoiskami świątecznymi, wspólnym kolędowaniem, warsztatami dla dzieci i blaskiem choinki.',
    description: [
      'W niedzielę 6 grudnia 2026 r. od godz. 11:00 historyczny Rynek z podcieniami w Gniewie wypełni się świątecznymi dekoracjami, muzyką, zapachami piernika i atrakcjami dla całych rodzin.',
      'Na uczestników czekają stoiska z kociewskim rękodziełem i przysmakami, spotkanie ze Świętym Mikołajem, warsztaty plastyczne dla dzieci, wspólne kolędowanie oraz uroczyste rozświetlenie miejskiej choinki.'
    ],
    highlights: [
      'Niezwykła sceneria średniowiecznego Rynku tuż obok Zamku w Gniewie',
      'Warsztaty dla dzieci, spotkanie z Mikołajem i rozświetlenie choinki'
    ],
    multimedia: [
      { type: 'source', label: 'Opis wydarzenia na Kociewie24.eu', url: 'https://kociewie24.eu/wydarzenie/gnewski-jarmark-mikolajkowy-swiateczna-atmosfera-w-gniewie/' }
    ]
  },

  {
    id: 'k24-bielawki-bieg-mikolajkowy-2026',
    title: 'Mikołajkowy Charytatywny Bieg i Marsz Nordic Walking w Bielawkach',
    subtitle: 'Sportowe Mikołajki z sercem w gminie Pelplin',
    townSlug: 'pelplin',
    townName: 'Bielawki (gm. Pelplin)',
    subregion: 'Powiat Tczewski · 11 km od Starogardu',
    category: 'sport',
    categoryLabel: 'Bieg charytatywny',
    startDate: '2026-12-06',
    endDate: '2026-12-06',
    displayDate: '06.12.2026 (niedziela)',
    time: '12:00',
    venue: 'Bielawki — trasa rekreacyjna gminy Pelplin',
    address: 'Bielawki, 83-130 Gmina Pelplin',
    organizer: 'Sołectwo Bielawki & Pelplińskie Centrum Sportu',
    priceText: 'Cegiełka charytatywna na starcie',
    isFree: false,
    sliderFeatured: false,
    sourceId: 'kociewie24',
    sourceName: 'kociewie24.eu',
    sourceUrl: 'https://kociewie24.eu/wydarzenie/mikolajkowy-charytatywny-bieg-i-marsz-nordic-walking-w-bielawkach-2026/',
    remotePoster: 'https://kociewie24.eu/wp-content/uploads/2026/11/261206-mikolajkowy-charytatywny-bieg-i-marsz-pelpin-700x208.jpg',
    localPoster: 'assets/scraped/bieg-kociewski-biegacze.jpg',
    posterOrientation: 'landscape',
    gallery: [
      {
        remote: 'https://kociewie24.eu/wp-content/uploads/2026/11/261206-mikolajkowy-charytatywny-bieg-i-marsz-pelpin-700x208.jpg',
        local: 'assets/scraped/bieg-kociewski-biegacze.jpg',
        caption: 'Baner Mikołajkowego Charytatywnego Biegu i Marszu Nordic Walking w Bielawkach'
      }
    ],
    excerpt: 'Biegacze i kijkarze Nordic Walking z całego Kociewia pobiegną w mikołajkowych czapkach w szczytnym celu w Bielawkach koło Pelplina.',
    description: [
      'W niedzielę 6 grudnia 2026 r. o godz. 12:00 w Bielawkach (gmina Pelplin, przy trasie ze Starogardu Gdańskiego do Pelplina) wystartuje Mikołajkowy Charytatywny Bieg oraz Marsz Nordic Walking.',
      'Wydarzenie ma otwarty, rodzinny charakter — mile widziane mikołajkowe czapki i świąteczne akcenty biegowe, a na mecie na uczestników czeka gorący posiłek regeneracyjny i ognisko.'
    ],
    highlights: [
      'Dwie konkurencje: bieg przełajowy oraz marsz Nordic Walking',
      'Gorący poczęstunek na mecie i zbiórka na cel charytatywny'
    ],
    multimedia: [
      { type: 'source', label: 'Szczegóły na Kociewie24.eu', url: 'https://kociewie24.eu/wydarzenie/mikolajkowy-charytatywny-bieg-i-marsz-nordic-walking-w-bielawkach-2026/' }
    ]
  },

  {
    id: 'k24-borzechowo-mikolajki-2026',
    title: 'Mikołajki w Borzechowie 2026',
    subtitle: 'Świąteczne popołudnie dla mieszkańców nad Jeziorem Borzechowskim',
    townSlug: 'zblewo',
    townName: 'Borzechowo (gm. Zblewo)',
    subregion: 'Powiat Starogardzki · Pojezierze Kociewskie',
    category: 'rodzina',
    categoryLabel: 'Spotkanie mikołajkowe',
    startDate: '2026-12-06',
    endDate: '2026-12-06',
    displayDate: '06.12.2026 (niedziela)',
    time: '16:30',
    venue: 'Centrum wsi / Świetlica w Borzechowie',
    address: 'Borzechowo, 83-224 Gmina Zblewo',
    organizer: 'Sołectwo Borzechowo, KGW & Gmina Zblewo',
    priceText: 'Wstęp wolny',
    isFree: true,
    sliderFeatured: false,
    sourceId: 'kociewie24',
    sourceName: 'kociewie24.eu',
    sourceUrl: 'https://kociewie24.eu/wydarzenie/mikolajki-w-borzechowie-2026/',
    remotePoster: 'https://kociewie24.eu/wp-content/uploads/2026/11/261206-mikolajki-w-borzechowie-700x208.jpg',
    localPoster: 'assets/scraped/arboretum-wirty-zblewo.jpg',
    posterOrientation: 'landscape',
    gallery: [
      {
        remote: 'https://kociewie24.eu/wp-content/uploads/2026/11/261206-mikolajki-w-borzechowie-700x208.jpg',
        local: 'assets/scraped/arboretum-wirty-zblewo.jpg',
        caption: 'Zapowiedź Mikołajek w Borzechowie 2026'
      }
    ],
    excerpt: 'Rodzinne spotkanie ze Świętym Mikołajem, animacje dla dzieci i świąteczny poczęstunek w malowniczym Borzechowie.',
    description: [
      'Sołectwo Borzechowo zaprasza wszystkich mieszkańców i gości w niedzielę 6 grudnia 2026 r. o godz. 16:30 na wspólne Mikołajki.',
      'W programie wizyta Świętego Mikołaja z drobnymi upominkami dla najmłodszych, wspólne śpiewanie zimowych piosenek, ognisko i domowe wypieki.'
    ],
    highlights: [
      'Spotkanie z Mikołajem i zabawy dla najmłodszych',
      'Sąsiedzka atmosfera w sercu letniskowego Borzechowa'
    ],
    multimedia: [
      { type: 'source', label: 'Zapowiedź na Kociewie24.eu', url: 'https://kociewie24.eu/wydarzenie/mikolajki-w-borzechowie-2026/' }
    ]
  },

  // =========================================================================
  // 15. 10.12.2026 — STAROGARD GDAŃSKI (MANSOUND MAGIC CHRISTMAS!)
  // =========================================================================
  {
    id: 'k24-mansound-magic-christmas-stg-2026',
    title: 'ManSound Magic Christmas — Świąteczne Widowisko A Cappella w Kinie Sokół',
    subtitle: 'Sześć perfekcyjnych głosów jednego z najbardziej utytułowanych zespołów wokalnych Europy w Starogardzie Gdańskim',
    townSlug: 'starogard-gdanski',
    townName: 'Starogard Gdański',
    subregion: 'Stolica Kociewia · Kino „Sokół”',
    category: 'koncerty',
    categoryLabel: 'Widowisko muzyczne',
    startDate: '2026-12-10',
    endDate: '2026-12-10',
    displayDate: '10.12.2026 (czwartek)',
    time: '19:00',
    venue: 'Kino „Sokół” — Starogardzkie Centrum Kultury',
    address: 'al. Jana Pawła II 2, 83-200 Starogard Gdański',
    organizer: 'Agencja Koncertowa & Kino Sokół Starogard Gdański',
    priceText: 'Bilety online (KupBilecik)',
    isFree: false,
    sliderFeatured: true,
    ticketUrl: 'https://www.kupbilecik.pl/imprezy/210244/Starogard+Gda%C5%84ski/ManSound+Magic+Christmas/',
    sourceId: 'kociewie24',
    sourceName: 'kociewie24.eu',
    sourceUrl: 'https://kociewie24.eu/wydarzenie/mansound-magic-christmas-najpiekniejsze-swiateczne-widowisko-muzyczne-w-starogardzie-gdanskim/',
    remotePoster: 'https://kociewie24.eu/wp-content/uploads/2026/11/261210-koncert-koled-man-soiund-christmas-kino-sokol.jpg',
    localPoster: 'assets/scraped/mansound-magic-christmas.jpg',
    posterOrientation: 'landscape',
    gallery: [
      {
        remote: 'https://kociewie24.eu/wp-content/uploads/2026/11/261210-koncert-koled-man-soiund-christmas-kino-sokol.jpg',
        local: 'assets/scraped/mansound-magic-christmas.jpg',
        caption: 'Oficjalny plakat koncertu ManSound Magic Christmas w Kinie Sokół w Starogardzie Gdańskim'
      },
      {
        remote: 'https://kociewie24.eu/wp-content/uploads/2022/10/221010-MSTA-24414-Kino-Sokol-Starogard-JB-3.jpg',
        local: 'assets/scraped/kino-sokol-starogard.jpg',
        caption: 'Budynek Kina i Sali „Sokół” SCK w Starogardzie Gdańskim'
      }
    ],
    excerpt: 'Polskie i światowe kolędy oraz bożonarodzeniowe klasyki jazzowe wyśpiewane wyłącznie za pomocą sześciu ludzkich głosów bez użycia instrumentów.',
    description: [
      'Są koncerty, których się słucha, i takie, które pozostają w sercu na długo. ManSound Magic Christmas w starogardzkim Kinie „Sokół” przeniesie publiczność w świat bożonarodzeniowej magii, pięknych melodii i niezapomnianych emocji.',
      'Na scenie wystąpi ManSound – jeden z najbardziej utytułowanych sekstetów wokalnych Europy. Artyści zachwycają perfekcyjnymi harmoniami i niezwykłym brzmieniem tworzonym wyłącznie za pomocą sześciu ludzkich głosów – bez instrumentów i elektronicznych efektów.',
      'Podczas koncertu zabrzmią najpiękniejsze polskie i światowe kolędy, amerykańskie klasyki świąteczne oraz znane przeboje w wirtuozerskich aranżacjach a cappella.'
    ],
    highlights: [
      'Europejskiej klasy sekstet wokalny a cappella na scenie Kina „Sokół”',
      'Polskie kolędy i światowe standardy Christmas Jazz w autorskich aranżacjach',
      'Bilety dostępne online na portalu KupBilecik.pl'
    ],
    multimedia: [
      { type: 'ticket', label: 'Kup bilet na KupBilecik.pl', url: 'https://www.kupbilecik.pl/imprezy/210244/Starogard+Gda%C5%84ski/ManSound+Magic+Christmas/' },
      { type: 'source', label: 'Karta wydarzenia na Kociewie24.eu', url: 'https://kociewie24.eu/wydarzenie/mansound-magic-christmas-najpiekniejsze-swiateczne-widowisko-muzyczne-w-starogardzie-gdanskim/' }
    ]
  },

  // =========================================================================
  // 16. 10.12.2026 — ZBLEWO (AKCJA POBORU KRWI)
  // =========================================================================
  {
    id: 'k24-zblewo-krwiodawstwo-2026',
    title: 'XII Akcja Poboru Krwi w Zblewie — Oddaj Krew, Podaruj Życie',
    subtitle: 'Grudniowa zbiórka honorowego krwiodawstwa w ambulansie RCKiK w centrum Zblewa',
    townSlug: 'zblewo',
    townName: 'Zblewo',
    subregion: 'Powiat Starogardzki',
    category: 'rodzina',
    categoryLabel: 'Inicjatywa społeczna',
    startDate: '2026-12-10',
    endDate: '2026-12-10',
    displayDate: '10.12.2026 (czwartek)',
    time: '09:00 – 14:00',
    venue: 'Plac przy GOK / OSP w Zblewie (Krwiobus)',
    address: 'ul. Główna, 83-210 Zblewo',
    organizer: 'Klub HDK & Gmina Zblewo',
    priceText: 'Akcja honorowa',
    isFree: true,
    sliderFeatured: false,
    sourceId: 'kociewie24',
    sourceName: 'kociewie24.eu',
    sourceUrl: 'https://kociewie24.eu/wydarzenie/xii-akcja-poboru-krwi-w-zblewie/',
    remotePoster: 'https://kociewie24.eu/wp-content/uploads/2026/11/261210-XII-akcja-poboru-krwi-w-zblewie-700x208.jpg',
    localPoster: 'assets/scraped/arboretum-wirty-zblewo.jpg',
    posterOrientation: 'landscape',
    gallery: [
      {
        remote: 'https://kociewie24.eu/wp-content/uploads/2026/11/261210-XII-akcja-poboru-krwi-w-zblewie-700x208.jpg',
        local: 'assets/scraped/arboretum-wirty-zblewo.jpg',
        caption: 'Baner XII Akcji Poboru Krwi w Zblewie'
      }
    ],
    excerpt: 'Przedświąteczna akcja krwiodawców w Zblewie — podziel się najcenniejszym darem przed okresem zimowym.',
    description: [
      'W czwartek 10 grudnia 2026 r. od godz. 9:00 w Zblewie odbędzie się XII Akcja Poboru Krwi organizowana dla mieszkańców gminy Zblewo i powiatu starogardzkiego.',
      'Osoby pełnoletnie (18–65 lat) posiadające dokument tożsamości mogą oddać krew w mobilnym punkcie poboru po lekkim śniadaniu.'
    ],
    highlights: [
      'Mobilny punkt poboru krwi dostępny od godz. 9:00',
      'Wsparcie regionalnych banków krwi przed przerwą świąteczną'
    ],
    multimedia: [
      { type: 'source', label: 'Informacja na Kociewie24.eu', url: 'https://kociewie24.eu/wydarzenie/xii-akcja-poboru-krwi-w-zblewie/' }
    ]
  },

  // =========================================================================
  // 17. 11–12.12.2026 — NOCNY MARSZ NA ORIENTACJĘ MALO'26 (KOCIEWSKI KLUB TURYSTYCZNY)
  // =========================================================================
  {
    id: 'k24-malo26-nocny-marsz-kociewie-2026',
    title: 'Nocny Marsz na Orientację MALO’26 — Puchar Starogardzkiego InO',
    subtitle: 'Finałowa, grudniowa runda Kociewskiego Klubu Turystycznego na leśnych szlakach powiatu starogardzkiego',
    townSlug: 'starogard-gdanski',
    townName: 'Lasy Kociewskie · Starogard Gd.',
    subregion: 'Powiat Starogardzki · Kociewski Klub Turystyczny',
    category: 'sport',
    categoryLabel: 'Marsz na orientację',
    startDate: '2026-12-11',
    endDate: '2026-12-12',
    displayDate: '11/12.12.2026 (noc piątek / sobota)',
    time: '20:00 – 08:00',
    venue: 'Baza rajdu w lasach pod Starogardem Gdańskim (KKT)',
    address: 'Powiat Starogardzki — punkt zbiórki publikowany przez KKT',
    organizer: 'Kociewski Klub Turystyczny ze Starogardu Gdańskiego',
    priceText: 'Wpisowe: 20 – 50 zł',
    isFree: false,
    sliderFeatured: true,
    sourceId: 'kociewie24',
    sourceName: 'kociewie24.eu',
    sourceUrl: 'https://kociewie24.eu/wydarzenie/nocny-marsz-na-orientacje-malo26/',
    remotePoster: 'https://kociewie24.eu/wp-content/uploads/2026/02/baner-KKT_2026_doKociewie24-12.26-Malo-1920.jpg',
    localPoster: 'assets/scraped/bory-tucholskie-kociewie-las.jpg',
    posterOrientation: 'landscape',
    gallery: [
      {
        remote: 'https://kociewie24.eu/wp-content/uploads/2026/02/baner-KKT_2026_doKociewie24-12.26-Malo-1920.jpg',
        local: 'assets/scraped/bory-tucholskie-kociewie-las.jpg',
        caption: 'Oficjalny baner Nocnego Marszu na Orientację MALO’26 (Kociewski Klub Turystyczny)'
      },
      {
        remote: 'https://kociewie24.eu/wp-content/uploads/2020/11/00-MSTA-111-Kociewski-Klub-Turystyczny-InO-kajakowe-Starogard-PMalowany-00003-1024x303.jpg',
        local: 'assets/scraped/czarna-woda-splyw-wda.jpg',
        caption: 'Imprezy na orientację organizowane przez Kociewski Klub Turystyczny ze Starogardu Gd.'
      }
    ],
    excerpt: 'Nocna przygoda z mapą, kompasem i czołówką w lasach Kociewia! Trzy trasy piesze: początkujących (6 km), młodzieżowa (9 km) i zaawansowanych (15 km).',
    description: [
      'W noc piątkową z 11 na 12 grudnia 2026 r. Kociewski Klub Turystyczny ze Starogardu Gdańskiego zaprasza na kultowy Nocny Marsz na Orientację MALO’26, zamykający całoroczny cykl 11 imprez Pucharu Starogardzkiego InO.',
      'Po odprawie startowej każdy uczestnik lub zespół otrzymuje mapę oraz kartę startową i wyrusza w nocny las w poszukiwaniu lampionów kontrolnych. Do wyboru są trzy trasy piesze: dla początkujących i rodzin (1–5 osób, ok. 6 km), młodzieżowa (1–5 osób, ok. 9 km) oraz dla zaawansowanych nawigatorów (1–3 osób, ok. 15 km).',
      'Zgłoszenia przyjmowane są przez Facebook Kociewskiego Klubu Turystycznego, mailowo (mieszko1313@op.pl) lub SMS-em pod numerem 506-90-80-42.'
    ],
    highlights: [
      '3 warianty tras: 6 km (rodzinna/początkująca), 9 km (młodzieżowa) oraz 15 km (zaawansowana)',
      '11. finałowa runda całorocznego Pucharu Starogardzkiego InO',
      'Zapisy: mieszko1313@op.pl, tel./SMS 506-90-80-42 lub FB Kociewski Klub Turystyczny'
    ],
    multimedia: [
      { type: 'source', label: 'Opis i zapisy na Kociewie24.eu', url: 'https://kociewie24.eu/wydarzenie/nocny-marsz-na-orientacje-malo26/' },
      { type: 'ticket', label: 'Profil FB Kociewskiego Klubu Turystycznego', url: 'https://www.facebook.com/Kociewskiklubturystyczny' }
    ]
  },

  // =========================================================================
  // 18. 11.12.2026 — TCZEW (ŁYDKA GRUBASA KONCERT)
  // =========================================================================
  {
    id: 'k24-lydka-grubasa-tczew-2026',
    title: 'Łydka Grubasa — Koncert w Tczewie',
    subtitle: 'Rockowa energia i satyryczne teksty na żywo na kociewskiej trasie koncertowej',
    townSlug: 'tczew',
    townName: 'Tczew',
    subregion: 'Powiat Tczewski · Kociewie',
    category: 'koncerty',
    categoryLabel: 'Koncert rockowy',
    startDate: '2026-12-11',
    endDate: '2026-12-11',
    displayDate: '11.12.2026 (piątek)',
    time: '20:00',
    venue: 'Centrum Kultury i Sztuki w Tczewie',
    address: 'ul. Kardynała Stefana Wyszyńskiego 10, 83-110 Tczew',
    organizer: 'CKiS Tczew & Management zespołu Łydka Grubasa',
    priceText: 'Bilety w przedsprzedaży online',
    isFree: false,
    sliderFeatured: false,
    sourceId: 'kociewie24',
    sourceName: 'kociewie24.eu',
    sourceUrl: 'https://kociewie24.eu/wydarzenie/lydka-grubasa-koncert-w-tczewie/',
    remotePoster: 'https://kociewie24.eu/wp-content/uploads/2026/08/261211-konert-lydka-grubasa-tczew-700x208.jpg',
    localPoster: 'assets/scraped/lydka-grubasa-plakat.jpg',
    posterOrientation: 'portrait',
    gallery: [
      {
        remote: 'https://kociewie24.eu/wp-content/uploads/2026/08/261211-konert-lydka-grubasa-tczew-700x208.jpg',
        local: 'assets/scraped/lydka-grubasa-plakat.jpg',
        caption: 'Plakat koncertu zespołu Łydka Grubasa w Tczewie'
      }
    ],
    excerpt: 'Jeden z najbardziej żywiołowych polskich zespołów rockowych przyjeżdża do Tczewa z nową trasą koncertową.',
    description: [
      'Fani mocnego gitarowego brzmienia, bezkompromisowego humoru i koncertowej energii spotkają się w piątek 11 grudnia 2026 r. o godz. 20:00 w Tczewie na występie zespołu Łydka Grubasa.',
      'Grupa znana z wielotysięcznych koncertów na Pol’and’Rock Festival zaprezentuje przekrojowy set największych przebojów oraz premierowy materiał.'
    ],
    highlights: [
      'Pełnowymiarowy piątkowy koncert klubowo-widowiskowy o godz. 20:00',
      'Największe hity zespołu oraz nowy materiał koncertowy'
    ],
    multimedia: [
      { type: 'source', label: 'Zapowiedź na Kociewie24.eu', url: 'https://kociewie24.eu/wydarzenie/lydka-grubasa-koncert-w-tczewie/' }
    ]
  },

  // =========================================================================
  // 19. 13.12.2026 — PELPLIN (CYSTERSKI JARMARK BOŻONARODZENIOWY) & STARA KISZEWA & KOCIEWSKIE DIABŁY
  // =========================================================================
  {
    id: 'k24-pelplin-cysterski-jarmark-bozonarodzeniowy-2026',
    title: 'Cysterski Jarmark Bożonarodzeniowy w Pelplinie 2026',
    subtitle: 'Świąteczne tradycje pocysterskiego opactwa, wyroby klasztorne, rękodzieło i kolędy przy Bazylice Katedralnej',
    townSlug: 'pelplin',
    townName: 'Pelplin',
    subregion: 'Powiat Tczewski · Duchowa Stolica Kociewia',
    category: 'jarmarki',
    categoryLabel: 'Jarmark Cysterski',
    startDate: '2026-12-13',
    endDate: '2026-12-13',
    displayDate: '13.12.2026 (niedziela)',
    time: '09:00 – 15:00',
    venue: 'Zespół Pocysterski i otoczenie Bazyliki Katedralnej w Pelplinie',
    address: 'plac Mariacki 2, 83-130 Pelplin',
    organizer: 'Kociewskie Centrum Kultury, Parafia Katedralna & Gmina Pelplin',
    priceText: 'Wstęp wolny',
    isFree: true,
    sliderFeatured: true,
    sourceId: 'pelplin',
    sourceName: 'kociewie24.eu / bazylika-pelplin.pl',
    sourceUrl: 'https://kociewie24.eu/wydarzenie/cysterski-jarmark-bozonarodzeniowy-2026/',
    remotePoster: 'https://kociewie24.eu/wp-content/uploads/2026/11/261212-cysterski-jarmark-bozonarodzeniowy-pelplin.jpg',
    localPoster: 'assets/scraped/pelplin-jarmark-bozonarodzeniowy-plakat.jpg',
    posterOrientation: 'portrait',
    gallery: [
      {
        remote: 'https://kociewie24.eu/wp-content/uploads/2026/11/261212-cysterski-jarmark-bozonarodzeniowy-pelplin.jpg',
        local: 'assets/scraped/pelplin-jarmark-bozonarodzeniowy-plakat.jpg',
        caption: 'Plakat Cysterskiego Jarmarku Bożonarodzeniowego w Pelplinie'
      },
      {
        remote: 'https://bazylika-pelplin.pl/images/Archival/2024/09/14.09.24/fot_jarmark.jpg',
        local: 'assets/scraped/pelplin-jarmark-cysterski.jpg',
        caption: 'Kramy jarmarczne u stóp gotyckiej Bazyliki Katedralnej w Pelplinie'
      }
    ],
    excerpt: 'Świąteczny jarmark w cieniu monumentalnej gotyckiej katedry w Pelplinie — miody, pierniki, szopka, koncerty chóralne i zwiedzanie opactwa.',
    description: [
      'W niedzielę 13 grudnia 2026 r. w godz. 9:00–15:00 w historycznym otoczeniu dawnego opactwa cystersów w Pelplinie odbędzie się Cysterski Jarmark Bożonarodzeniowy.',
      'Odwiedzający znajdą tu stoiska rękodzielników z całego Kociewia, tradycyjne wypieki, pierniki, miody pitne i pszczele, wędzonki oraz ozdoby świąteczne tworzone przez Koła Gospodyń Wiejskich.',
      'Wizyta na jarmarku to także znakomita okazja do zwiedzenia gotyckiej Bazyliki Katedralnej w Pelplinie oraz Muzeum Diecezjalnego z jedynym w Polsce egzemplarzem Biblii Gutenberga.'
    ],
    highlights: [
      'Jarmark w zabytkowym zespole pocysterskim — 15 minut od Starogardu Gdańskiego',
      'Tradycyjne miody, pierniki, wędzonki i rękodzieło artystyczne Kociewia',
      'Możliwość zwiedzania Bazyliki Katedralnej i Muzeum Diecezjalnego'
    ],
    multimedia: [
      { type: 'source', label: 'Strona wydarzenia na Kociewie24.eu', url: 'https://kociewie24.eu/wydarzenie/cysterski-jarmark-bozonarodzeniowy-2026/' }
    ]
  },

  {
    id: 'k24-stara-kiszewa-jarmark-2026',
    title: 'Kiszewski Jarmark Bożonarodzeniowy i Konkurs Piernikowy 2026',
    subtitle: 'Fabryka Elfów, spotkanie ze Świętym Mikołajem i specjały KGW w Starej Kiszewie',
    townSlug: 'stara-kiszewa',
    townName: 'Stara Kiszewa',
    subregion: 'Pogranicze Kociewsko-Kaszubskie',
    category: 'jarmarki',
    categoryLabel: 'Jarmark rodzinny',
    startDate: '2026-12-13',
    endDate: '2026-12-13',
    displayDate: '13.12.2026 (niedziela)',
    time: '09:00 – 15:00',
    venue: 'Gminna Hala Sportowa w Starej Kiszewie',
    address: 'ul. Tysiąclecia, 83-430 Stara Kiszewa',
    organizer: 'Gmina Stara Kiszewa & GOKSiT Stara Kiszewa',
    priceText: 'Wstęp wolny',
    isFree: true,
    sliderFeatured: false,
    sourceId: 'kociewie24',
    sourceName: 'kociewie24.eu',
    sourceUrl: 'https://kociewie24.eu/wydarzenie/kiszewski-jarmark-bozonarodzeniowy-2026/',
    remotePoster: 'https://kociewie24.eu/wp-content/uploads/2024/11/241208-kiszewski-jarmark-bozonarodzeniowy-700x208.jpg',
    localPoster: 'assets/scraped/jarmark-swiateczny-kramy.jpg',
    posterOrientation: 'landscape',
    gallery: [
      {
        remote: 'https://kociewie24.eu/wp-content/uploads/2024/11/241208-kiszewski-jarmark-bozonarodzeniowy-700x208.jpg',
        local: 'assets/scraped/jarmark-swiateczny-kramy.jpg',
        caption: 'Kiszewski Jarmark Bożonarodzeniowy (kociewie24.eu)'
      }
    ],
    excerpt: 'Fabryka Elfów dla dzieci, rozstrzygnięcie Konkursu Piernikowego o 13:00, mini-sesje zdjęciowe i domowe pierogi, barszcz oraz wędzonki.',
    description: [
      'W niedzielę 13 grudnia 2026 r. w godz. 9:00–15:00 Gminna Hala Sportowa w Starej Kiszewie zaprasza na Kiszewski Jarmark Bożonarodzeniowy.',
      'W programie: spotkanie ze Świętym Mikołajem, Fabryka Elfów (tworzenie ozdób choinkowych i pisanie listów do Mikołaja), stoiska z rękodziełem, pierogi, barszcz, pierniczki i wędzonki KGW, mini-sesja zdjęciowa FOTO Pazda oraz finał Konkursu Piernikowego o godz. 13:00.'
    ],
    highlights: [
      'Fabryka Elfów — warsztaty i animacje dla najmłodszych',
      'Godz. 13:00 — wręczenie nagród w Konkursie Piernikowym'
    ],
    multimedia: [
      { type: 'source', label: 'Szczegóły na Kociewie24.eu', url: 'https://kociewie24.eu/wydarzenie/kiszewski-jarmark-bozonarodzeniowy-2026/' }
    ]
  },

  {
    id: 'diably-mecz-domowy-grudzien-2026',
    title: 'SKS Fulimpex Starogard Gdański „Kociewskie Diabły” — Mecz Domowy 1. Ligi',
    subtitle: 'Koszykarskie emocje w „Kociewskim Kotle” w Miejskiej Hali Sportowej im. Andrzeja Grubby',
    townSlug: 'starogard-gdanski',
    townName: 'Starogard Gdański',
    subregion: 'Stolica Kociewia · Hala OSiR',
    category: 'sport',
    categoryLabel: 'Koszykówka · 1. Liga',
    startDate: '2026-12-13',
    endDate: '2026-12-13',
    displayDate: '13.12.2026 (niedziela)',
    time: '18:00',
    venue: 'Miejska Hala Sportowa im. Andrzeja Grubby (OSiR)',
    address: 'ul. Olimpijczyków Starogardzkich 1, 83-200 Starogard Gdański',
    organizer: 'SKS Sportowa S.A. — Kociewskie Diabły Starogard Gdański',
    priceText: 'Bilety 20–35 zł (EmpikBilety)',
    isFree: false,
    sliderFeatured: false,
    ticketUrl: 'https://empikbilety.pl/wydarzenie/kociewskie-diably-sezon-2026-27',
    sourceId: 'diably',
    sourceName: 'kociewskiediably.pl',
    sourceUrl: 'https://kociewskiediably.pl/games/schedule',
    remotePoster: 'https://kociewie24.eu/wp-content/uploads/2021/10/42487569bb450fa9541ddf2b5688b74b.jpg',
    localPoster: 'assets/scraped/kociewskie-diably-mecz-1.jpg',
    posterOrientation: 'landscape',
    gallery: [
      {
        remote: 'https://kociewie24.eu/wp-content/uploads/2021/10/42487569bb450fa9541ddf2b5688b74b.jpg',
        local: 'assets/scraped/kociewskie-diably-mecz-1.jpg',
        caption: 'Mecz SKS Fulimpex Starogard Gdański w Hali im. Andrzeja Grubby'
      },
      {
        remote: 'https://i.ytimg.com/vi/SY6LpEV0upk/hqdefault.jpg',
        local: 'assets/scraped/kociewskie-diably-hala-grubby.jpg',
        caption: 'Kociewskie Diabły TV — relacje meczowe ze Starogardu Gdańskiego'
      }
    ],
    excerpt: 'Gorący doping na trybunach Hali im. Andrzeja Grubby, oprawa meczowa i walka Kociewskich Diabłów o ligowe punkty w sezonie 2026/2027.',
    description: [
      'Koszykówka to sportowa wizytówka Starogardu Gdańskiego! SKS Fulimpex Starogard Gdański „Kociewskie Diabły” zaprasza kibiców z całego Kociewia na grudniowe spotkanie ligowe sezonu 2026/2027 w Miejskiej Hali Sportowej im. Andrzeja Grubby przy ul. Olimpijczyków Starogardzkich 1.',
      'Oprócz zaciętej rywalizacji na parkiecie na kibiców czeka strefa gastronomiczna, klubowy sklepik z barwami Kociewskich Diabłów oraz konkursy rzutowe w przerwach kwart.',
      'Bilety jednorazowe oraz karnety dostępne są online w serwisie EmpikBilety oraz w kasie hali przed rozpoczęciem spotkania.'
    ],
    highlights: [
      'Niezapomniana atmosfera słynnego starogardzkiego „Kociewskiego Kotła”',
      'Strefa kibica, konkursy dla dzieci w przerwie meczu i sklep klubowy',
      'Materiały wideo i kulisy meczowe dostępne w Kociewskie Diabły TV'
    ],
    multimedia: [
      { type: 'ticket', label: 'Kup bilet online (EmpikBilety)', url: 'https://empikbilety.pl/wydarzenie/kociewskie-diably-sezon-2026-27' },
      { type: 'video', label: 'Oglądaj Kociewskie Diabły TV (YouTube)', url: 'https://www.youtube.com/watch?v=SY6LpEV0upk' },
      { type: 'source', label: 'Terminarz na kociewskiediably.pl', url: 'https://kociewskiediably.pl/games/schedule' }
    ]
  },

  // =========================================================================
  // 20. 15–18.12.2026 — ŚWIECIE, STAROGARD GD. (RUCIŃSKI + ODK), TCZEW
  // =========================================================================
  {
    id: 'k24-swiecie-pubquiz-grudzien-2026',
    title: 'PubQuiz w Świeciu — Grudniowy Turniej Wiedzy z Nagrodami',
    subtitle: 'Drużynowa rywalizacja quizowa w stolicy południowego Kociewia',
    townSlug: 'swiecie',
    townName: 'Świecie',
    subregion: 'Powiat Świecki · Kociewie Południowe',
    category: 'wystawy',
    categoryLabel: 'Quiz i integracja',
    startDate: '2026-12-15',
    endDate: '2026-12-15',
    displayDate: '15.12.2026 (wtorek)',
    time: '19:00',
    venue: 'Klub / Sala spotkań w Świeciu',
    address: 'Centrum, 86-100 Świecie',
    organizer: 'PubQuiz Polska — edycja Świecie',
    priceText: 'Wpisowe drużynowe na miejscu',
    isFree: false,
    sliderFeatured: false,
    sourceId: 'kociewie24',
    sourceName: 'kociewie24.eu',
    sourceUrl: 'https://kociewie24.eu/wydarzenie/pubquiz-w-swieciu-grudzien-2026/',
    remotePoster: 'https://kociewie24.eu/wp-content/uploads/2024/06/240625-pubquiz-swiecie-700x208.jpg',
    localPoster: 'assets/scraped/zamek-swiecie-kociewie.jpg',
    posterOrientation: 'landscape',
    gallery: [
      {
        remote: 'https://kociewie24.eu/wp-content/uploads/2024/06/240625-pubquiz-swiecie-700x208.jpg',
        local: 'assets/scraped/zamek-swiecie-kociewie.jpg',
        caption: 'Grudniowa edycja PubQuizu w Świeciu nad Wdą i Wisłą'
      }
    ],
    excerpt: 'Zbierz ekipę znajomych, sprawdź wiedzę z popkultury, muzyki, geografii i historii regionu oraz powalcz o nagrody w Świeciu.',
    description: [
      'We wtorek 15 grudnia 2026 r. o godz. 19:00 w Świeciu odbędzie się przedświąteczna odsłona drużynowego turnieju wiedzy PubQuiz.',
      'Na graczy czekają rundy multimedialne, muzyczne i filmowe oraz pula nagród dla trzech najlepszych zespołów wieczoru.'
    ],
    highlights: [
      'Rundy tekstowe, filmowe i muzyczne na żywo',
      'Nagrody dla najlepszych drużyn z powiatu świeckiego'
    ],
    multimedia: [
      { type: 'source', label: 'Szczegóły na Kociewie24.eu', url: 'https://kociewie24.eu/wydarzenie/pubquiz-w-swieciu-grudzien-2026/' }
    ]
  },

  {
    id: 'k24-kacper-rucinski-stg-2026',
    title: 'Kacper Ruciński — „Szósty raz ci mówię” | Stand-up w Starogardzie Gdańskim',
    subtitle: 'Premierowy program jednego z pionierów polskiego stand-upu w Kinie „Sokół” (+ support Tomek Skrzypek)',
    townSlug: 'starogard-gdanski',
    townName: 'Starogard Gdański',
    subregion: 'Stolica Kociewia · Kino „Sokół”',
    category: 'teatr',
    categoryLabel: 'Stand-up comedy',
    startDate: '2026-12-16',
    endDate: '2026-12-16',
    displayDate: '16.12.2026 (środa)',
    time: '19:00',
    venue: 'Kino „Sokół” — Starogardzkie Centrum Kultury',
    address: 'al. Jana Pawła II 2, 83-200 Starogard Gdański',
    organizer: 'BKB Bilety & Kino Sokół Starogard Gdański',
    priceText: 'Bilety online (bkb.pl)',
    isFree: false,
    sliderFeatured: true,
    ticketUrl: 'https://bkb.pl/214623-4de65',
    sourceId: 'kociewie24',
    sourceName: 'kociewie24.eu',
    sourceUrl: 'https://kociewie24.eu/wydarzenie/kacper-rucinski-szosty-raz-ci-mowie-nowy-program-stand-up-w-starogardzie-gdanskim/',
    remotePoster: 'https://kociewie24.eu/wp-content/uploads/2026/10/261016-stand-up-kacepr-rucinski-stg.jpg',
    localPoster: 'assets/scraped/kacper-rucinski-plakat.jpg',
    posterOrientation: 'portrait',
    gallery: [
      {
        remote: 'https://kociewie24.eu/wp-content/uploads/2026/10/261016-stand-up-kacepr-rucinski-stg.jpg',
        local: 'assets/scraped/kacper-rucinski-plakat.jpg',
        caption: 'Oficjalny plakat występu Kacpra Rucińskiego w Starogardzie Gdańskim'
      }
    ],
    excerpt: 'Kacper Ruciński powraca do Starogardu Gdańskiego ze swoim szóstym solowym programem komediowym! Jako support wystąpi Tomek Skrzypek.',
    description: [
      'W środę 16 grudnia 2026 r. o godz. 19:00 na scenie Kina „Sokół” w Starogardzie Gdańskim wystąpi Kacper Ruciński z najnowszym programem „Szósty raz ci mówię”. W roli supportu publiczność rozgrzeje Tomek Skrzypek.',
      'Kacper Ruciński to jeden z ojców założycieli polskiej sceny stand-upowej, współtwórca kultowego projektu „Bez Cenzury” (wraz z Katarzyną Piasecką i Abelardem Gizą), scenarzysta, improwizator i aktor.',
      'Wydarzenie przeznaczone wyłącznie dla widzów pełnoletnich (18+). Bilety dostępne online pod adresem bkb.pl/214623-4de65.'
    ],
    highlights: [
      'Premierowy szósty solowy program Kacpra Rucińskiego',
      'Support komediowy: Tomek Skrzypek',
      'Scena Kina „Sokół” w samym centrum Starogardu Gdańskiego'
    ],
    multimedia: [
      { type: 'ticket', label: 'Kup bilet online (bkb.pl)', url: 'https://bkb.pl/214623-4de65' },
      { type: 'source', label: 'Opis wydarzenia na Kociewie24.eu', url: 'https://kociewie24.eu/wydarzenie/kacper-rucinski-szosty-raz-ci-mowie-nowy-program-stand-up-w-starogardzie-gdanskim/' }
    ]
  },

  {
    id: 'stg-warsztaty-kreatywnosc-laczy-2026',
    title: 'Świąteczne Warsztaty Międzypokoleniowe „Kreatywność łączy”',
    subtitle: 'Tworzenie dekoracji bożonarodzeniowych i stroików w Osiedlowym Domu Kultury w Starogardzie Gdańskim',
    townSlug: 'starogard-gdanski',
    townName: 'Starogard Gdański',
    subregion: 'Stolica Kociewia · Os. 60-lecia ONP',
    category: 'rodzina',
    categoryLabel: 'Warsztaty rękodzieła',
    startDate: '2026-12-18',
    endDate: '2026-12-18',
    displayDate: '18.12.2026 (piątek)',
    time: '16:30 – 19:00',
    venue: 'Osiedlowy Dom Kultury SM „Kociewie”',
    address: 'ul. Reymonta 1, 83-200 Starogard Gdański',
    organizer: 'Osiedlowy Dom Kultury SM „Kociewie” & Miasto Starogard Gdański',
    priceText: 'Wstęp wolny (obowiązują zapisy)',
    isFree: true,
    sliderFeatured: false,
    sourceId: 'starogard',
    sourceName: 'starogard.pl',
    sourceUrl: 'https://starogard.pl/',
    remotePoster: 'https://starogard.pl/files/media/news/217/241/Ratusz.-Starogard-Gdanski-1.jpeg',
    localPoster: 'assets/scraped/starogard-rynek-2.jpg',
    posterOrientation: 'landscape',
    gallery: [
      {
        remote: 'https://starogard.pl/files/media/news/217/241/Ratusz.-Starogard-Gdanski-1.jpeg',
        local: 'assets/scraped/starogard-rynek-2.jpg',
        caption: 'Świąteczne inicjatywy sąsiedzkie w Starogardzie Gdańskim'
      }
    ],
    excerpt: 'Rodzinne warsztaty rękodzieła świątecznego łączące dzieci, rodziców i seniorów przy wspólnym stole w ODK SM „Kociewie”.',
    description: [
      'Osiedlowy Dom Kultury Spółdzielni Mieszkaniowej „Kociewie” w Starogardzie Gdańskim zaprasza 18 grudnia 2026 r. na otwarte warsztaty twórcze „Kreatywność łączy”.',
      'Uczestnicy wspólnie wykonają pachnące lasem stroiki na wigilijny stół, tradycyjne ozdoby z opłatka i słomy oraz ręcznie malowane pierniki.'
    ],
    highlights: [
      'Wszystkie materiały plastyczne i gałązki świerkowe zapewnione na miejscu',
      'Spotkanie integrujące dzieci, młodzież i seniorów ze Starogardu'
    ],
    multimedia: [
      { type: 'source', label: 'Serwis miejski starogard.pl', url: 'https://starogard.pl/' }
    ]
  },

  // =========================================================================
  // 21. 20–31.12.2026 — FILHARMONIA W TCZEWIE, CZARNA WODA, SYLWESTER SAN REMO
  // =========================================================================
  {
    id: 'k24-opowiesc-wigilijna-filharmonia-tczew-2026',
    title: '„Opowieść Wigilijna” — Koncert Polskiej Filharmonii Kameralnej Sopot w CKiS',
    subtitle: 'Symfoniczny wieczór wigilijny z muzyką klasyczną i najpiękniejszymi kolędami na Kociewiu',
    townSlug: 'tczew',
    townName: 'Tczew',
    subregion: 'Powiat Tczewski · Kociewie',
    category: 'koncerty',
    categoryLabel: 'Koncert symfoniczny',
    startDate: '2026-12-20',
    endDate: '2026-12-20',
    displayDate: '20.12.2026 (niedziela)',
    time: '17:00',
    venue: 'Sala widowiskowa CKiS w Tczewie',
    address: 'ul. Kardynała Stefana Wyszyńskiego 10, 83-110 Tczew',
    organizer: 'Centrum Kultury i Sztuki w Tczewie & Polska Filharmonia Kameralna Sopot',
    priceText: 'Bilety w kasie CKiS i online',
    isFree: false,
    sliderFeatured: false,
    sourceId: 'kociewie24',
    sourceName: 'kociewie24.eu',
    sourceUrl: 'https://kociewie24.eu/wydarzenie/opowiesc-wigilijna-koncert-polskiej-filharmonii-w-ckis-tczewie/',
    remotePoster: 'https://kociewie24.eu/wp-content/uploads/2026/10/261220-opoweisc-wigiljna-koncert-tczew-700x208.jpg',
    localPoster: 'assets/scraped/sck-koncert-noworoczny.jpg',
    posterOrientation: 'landscape',
    gallery: [
      {
        remote: 'https://kociewie24.eu/wp-content/uploads/2026/10/261220-opoweisc-wigiljna-koncert-tczew-700x208.jpg',
        local: 'assets/scraped/sck-koncert-noworoczny.jpg',
        caption: 'Baner koncertu „Opowieść Wigilijna” Polskiej Filharmonii Kameralnej w CKiS Tczew'
      }
    ],
    excerpt: 'Orkiestra kameralna na żywo wprowadzi słuchaczy z Kociewia w uroczysty klimat Świąt Bożego Narodzenia na cztery dni przed Wigilią.',
    description: [
      'W niedzielę 20 grudnia 2026 r. o godz. 17:00 w Sali widowiskowej Centrum Kultury i Sztuki w Tczewie wystąpi Polska Filharmonia Kameralna Sopot z programem „Opowieść Wigilijna”.',
      'W repertuarze znalazły się arcydzieła muzyki barokowej i romantycznej pisane na Boże Narodzenie oraz tradycyjne polskie kolędy w opracowaniu na orkiestrę smyczkową.'
    ],
    highlights: [
      'Renomowana Polska Filharmonia Kameralna Sopot na scenie CKiS',
      'Uroczysty koncert w ostatnią niedzielę przed Wigilią'
    ],
    multimedia: [
      { type: 'source', label: 'Karta wydarzenia na Kociewie24.eu', url: 'https://kociewie24.eu/wydarzenie/opowiesc-wigilijna-koncert-polskiej-filharmonii-w-ckis-tczewie/' }
    ]
  },

  {
    id: 'cw-koncert-swiateczny-czarna-woda-2026',
    title: 'Koncert Świąteczny i Kolędowanie nad Wdą w Czarnej Wodzie',
    subtitle: 'Poświąteczne spotkanie z kolędą i muzyką na żywo w bramie Borów Tucholskich',
    townSlug: 'czarna-woda',
    townName: 'Czarna Woda',
    subregion: 'Powiat Starogardzki · Dolina Wdy',
    category: 'koncerty',
    categoryLabel: 'Koncert kolęd',
    startDate: '2026-12-27',
    endDate: '2026-12-27',
    displayDate: '27.12.2026 (niedziela)',
    time: '17:00',
    venue: 'Świetlica Miejska „Kultura” / Kościół parafialny w Czarnej Wodzie',
    address: 'ul. Mickiewicza, 83-262 Czarna Woda',
    organizer: 'Świetlica Miejska „Kultura” & Urząd Miejski w Czarnej Wodzie',
    priceText: 'Wstęp wolny',
    isFree: true,
    sliderFeatured: false,
    sourceId: 'czarnawoda',
    sourceName: 'czarna-woda.pl',
    sourceUrl: 'https://www.czarna-woda.pl/wydarzenia/lista',
    remotePoster: 'https://www.naszeszlaki.pl/wp-content/uploads/2024/09/rzeka-wda-splyw-kajakowy-bory-tucholskie-960.webp',
    localPoster: 'assets/scraped/czarna-woda-splyw-wda.jpg',
    posterOrientation: 'landscape',
    gallery: [
      {
        remote: 'https://www.naszeszlaki.pl/wp-content/uploads/2024/09/rzeka-wda-splyw-kajakowy-bory-tucholskie-960.webp',
        local: 'assets/scraped/czarna-woda-splyw-wda.jpg',
        caption: 'Czarna Woda nad rzeką Wdą — zachodnia brama Kociewia'
      }
    ],
    excerpt: 'Wspólne poświąteczne kolędowanie mieszkańców gminy Czarna Woda z udziałem lokalnych zespołów wokalnych i chórów.',
    description: [
      'Samorząd Miasta i Gminy Czarna Woda oraz Świetlica Miejska „Kultura” zapraszają w niedzielę 27 grudnia 2026 r. na tradycyjny Koncert Świąteczny.',
      'W programie najpiękniejsze polskie kolędy, pastorałki kociewskie oraz występy lokalnych solistów i zespołów młodzieżowych działających przy Świetlicy „Kultura”.'
    ],
    highlights: [
      'Tradycyjne kolędy i pastorałki w wykonaniu artystów z Czarnej Wody',
      'Wstęp wolny dla mieszkańców i gości wypoczywających w Borach Tucholskich'
    ],
    multimedia: [
      { type: 'source', label: 'Kalendarz Miejski czarna-woda.pl', url: 'https://www.czarna-woda.pl/wydarzenia/lista' }
    ]
  },

  {
    id: 'k24-sylwester-san-remo-tczew-2026',
    title: 'Koncert Sylwestrowy „Wszystkie drogi prowadzą do Rzymu — San Remo na bis”',
    subtitle: 'Włoska gala sylwestrowa z przebojami festiwalu w San Remo i toastem noworocznym na Kociewiu',
    townSlug: 'tczew',
    townName: 'Tczew',
    subregion: 'Powiat Tczewski · Kociewie',
    category: 'koncerty',
    categoryLabel: 'Gala Sylwestrowa',
    startDate: '2026-12-31',
    endDate: '2026-12-31',
    displayDate: '31.12.2026 (czwartek · Sylwester)',
    time: '18:00',
    venue: 'Sala widowiskowa CKiS w Tczewie',
    address: 'ul. Kardynała Stefana Wyszyńskiego 10, 83-110 Tczew',
    organizer: 'Centrum Kultury i Sztuki w Tczewie',
    priceText: 'Bilety sylwestrowe w CKiS',
    isFree: false,
    sliderFeatured: false,
    sourceId: 'kociewie24',
    sourceName: 'kociewie24.eu',
    sourceUrl: 'https://kociewie24.eu/wydarzenie/koncert-sylwestrowy-wszystkie-drogi-prowadza-do-rzymu-san-remo-na-bis-w-tczewie/',
    remotePoster: 'https://kociewie24.eu/wp-content/uploads/2026/11/261231-koncert-nowowroczny-tczew-600x208.png',
    localPoster: 'assets/scraped/sck-koncert-noworoczny.jpg',
    posterOrientation: 'landscape',
    gallery: [
      {
        remote: 'https://kociewie24.eu/wp-content/uploads/2026/11/261231-koncert-nowowroczny-tczew-600x208.png',
        local: 'assets/scraped/sck-koncert-noworoczny.jpg',
        caption: 'Baner Gali Sylwestrowej „San Remo na bis” w CKiS Tczew'
      }
    ],
    excerpt: 'Słoneczne włoskie przeboje „Felicità”, „Volare”, „L’italiano” z orkiestrą i solistami w sylwestrowy wieczór 31 grudnia.',
    description: [
      'Pożegnaj rok 2026 we włoskim stylu! W czwartek 31 grudnia o godz. 18:00 Centrum Kultury i Sztuki w Tczewie zaprasza na Koncert Sylwestrowy „Wszystkie drogi prowadzą do Rzymu – San Remo na bis”.',
      'Widowisko wypełnią największe przeboje legendarnego włoskiego festiwalu w San Remo, barwne kostiumy oraz wspólny sylwestrowy toast.'
    ],
    highlights: [
      'Największe przeboje włoskiej estrady w wykonaniu solistów i orkiestry',
      'Idealna godzina rozpoczęcia (18:00) pozwalająca kontynuować noc sylwestrową'
    ],
    multimedia: [
      { type: 'source', label: 'Szczegóły na Kociewie24.eu', url: 'https://kociewie24.eu/wydarzenie/koncert-sylwestrowy-wszystkie-drogi-prowadza-do-rzymu-san-remo-na-bis-w-tczewie/' }
    ]
  },

  // =========================================================================
  // 22. STYCZEŃ – MARZEC 2027 — STAROGARD GDAŃSKI, TCZEW, GNIEW
  // =========================================================================
  {
    id: 'sck-koncert-noworoczny-2027',
    title: 'Koncert Noworoczny 2027 — Koncert Wiedeński z Gwiazdami & Gala Kultury',
    subtitle: 'Walce Straussa, operetka Lehára i Kálmána oraz przeboje Broadwayu w Sali „Sokół” SCK w Starogardzie Gdańskim',
    townSlug: 'starogard-gdanski',
    townName: 'Starogard Gdański',
    subregion: 'Stolica Kociewia · Sala „Sokół” SCK',
    category: 'koncerty',
    categoryLabel: 'Gala Noworoczna',
    startDate: '2027-01-06',
    endDate: '2027-01-06',
    displayDate: '06.01.2027 (środa · Trzech Króli)',
    time: '17:00',
    venue: 'Sala „Sokół” — Starogardzkie Centrum Kultury',
    address: 'al. Jana Pawła II 2, 83-200 Starogard Gdański',
    organizer: 'Starogardzkie Centrum Kultury & Prezydent Miasta Starogard Gdański',
    priceText: '90 zł',
    isFree: false,
    sliderFeatured: true,
    ticketUrl: 'https://sck.starogard.pl/kup-bilet/',
    sourceId: 'sck',
    sourceName: 'sck.starogard.pl',
    sourceUrl: 'https://sck.starogard.pl/wydarzenia/koncert-noworoczny/',
    remotePoster: 'https://sck.starogard.pl/wp-content/uploads/2026/10/PLAKAT-2027-scaled.jpg',
    localPoster: 'assets/scraped/sck-koncert-noworoczny.jpg',
    posterOrientation: 'portrait',
    gallery: [
      {
        remote: 'https://sck.starogard.pl/wp-content/uploads/2026/10/PLAKAT-2027-scaled.jpg',
        local: 'assets/scraped/sck-koncert-noworoczny.jpg',
        caption: 'Oficjalny plakat Koncertu Noworocznego 2027 w SCK Starogard Gdański'
      },
      {
        remote: 'https://sck.starogard.pl/wp-content/uploads/2026/10/BILETYNA-1200-1200x540.jpg',
        local: 'assets/scraped/kino-sokol-starogard.jpg',
        caption: 'Baner repertuarowy Koncertu Wiedeńskiego z Gwiazdami (sck.starogard.pl)'
      }
    ],
    excerpt: 'Uroczysta Gala Mecenasów i Przyjaciół Kultury 2026 połączona z Koncertem Wiedeńskim w wykonaniu 8-osobowego zespołu kameralnego i trójki solistów.',
    description: [
      '6 stycznia 2027 r. o godz. 17:00 w Sali „Sokół” Starogardzkiego Centrum Kultury odbędzie się uroczysty Koncert Noworoczny połączony z wręczeniem wyróżnień dla Mecenasów i Przyjaciół Kultury 2026.',
      'Publiczność w Starogardzie Gdańskim usłyszy widowisko „Koncert Wiedeński z Gwiazdami” w wykonaniu 8-osobowego zespołu instrumentalnego oraz trojga znakomitych solistów operetkowych i musicalowych.',
      'W programie porywające walce, polki i czardasze Johanna Straussa, Franza Lehára i Emmericha Kálmána oraz szlagiery z teatrów muzycznych Nowego Jorku i Wiednia.'
    ],
    highlights: [
      'Uroczysta Gala Mecenasów i Przyjaciół Kultury Miasta Starogard Gdański',
      '8-osobowa orkiestra salonowa oraz 3 solistów scen operetkowych',
      'Bilety w cenie 90 zł dostępne w recepcji SCK oraz online'
    ],
    multimedia: [
      { type: 'ticket', label: 'Kup bilet online (SCK Bilety)', url: 'https://sck.starogard.pl/kup-bilet/' },
      { type: 'source', label: 'Oficjalna strona koncertu w SCK', url: 'https://sck.starogard.pl/wydarzenia/koncert-noworoczny/' }
    ]
  },

  {
    id: 'k24-kayah-orkiestra-tczew-2027',
    title: 'Kayah i Harcerska Orkiestra Dęta na scenie CKiS w Tczewie',
    subtitle: 'Wyjątkowy koncert noworoczny gwiazdy polskiej muzyki z tczewską orkiestrą dętą',
    townSlug: 'tczew',
    townName: 'Tczew',
    subregion: 'Powiat Tczewski · Kociewie',
    category: 'koncerty',
    categoryLabel: 'Koncert specjalny',
    startDate: '2027-01-08',
    endDate: '2027-01-08',
    displayDate: '08.01.2027 (piątek)',
    time: '17:00',
    venue: 'Sala widowiskowa CKiS w Tczewie',
    address: 'ul. Kardynała Stefana Wyszyńskiego 10, 83-110 Tczew',
    organizer: 'Centrum Kultury i Sztuki w Tczewie',
    priceText: 'Bilety w kasie CKiS',
    isFree: false,
    sliderFeatured: false,
    sourceId: 'kociewie24',
    sourceName: 'kociewie24.eu',
    sourceUrl: 'https://kociewie24.eu/wydarzenie/kayah-i-harcerska-orkiestra-deta-na-scenie-ckis-w-tczewie/',
    remotePoster: 'https://kociewie24.eu/wp-content/uploads/2026/11/270108-koncert-noworoczny-kayah-tczew-700x208.jpg',
    localPoster: 'assets/scraped/dni-starogardu-koncert-2.jpg',
    posterOrientation: 'landscape',
    gallery: [
      {
        remote: 'https://kociewie24.eu/wp-content/uploads/2026/11/270108-koncert-noworoczny-kayah-tczew-700x208.jpg',
        local: 'assets/scraped/dni-starogardu-koncert-2.jpg',
        caption: 'Baner koncertu Kayah i Harcerskiej Orkiestry Dętej w Tczewie'
      }
    ],
    excerpt: 'Niezwykłe połączenie charyzmatycznego głosu Kayah i potężnego brzmienia tczewskiej Harcerskiej Orkiestry Dętej.',
    description: [
      'W piątek 8 stycznia 2027 r. o godz. 17:00 na scenie Centrum Kultury i Sztuki w Tczewie wystąpi Kayah we wspólnym projekcie z zasłużoną dla regionu Harcerską Orkiestrą Dętą z Tczewa.',
      'To jedno z najgłośniejszych wydarzeń muzycznych zimy 2027 na Kociewiu, łączące ponadczasowe przeboje artystki z symfoniczno-dętymi aranżacjami.'
    ],
    highlights: [
      'Wspólny projekt Kayah z lokalną Harcerską Orkiestrą Dętą',
      'Specjalne noworoczne aranżacje przygotowane dla publiczności na Kociewiu'
    ],
    multimedia: [
      { type: 'source', label: 'Szczegóły na Kociewie24.eu', url: 'https://kociewie24.eu/wydarzenie/kayah-i-harcerska-orkiestra-deta-na-scenie-ckis-w-tczewie/' }
    ]
  },

  {
    id: 'k24-spoko-loko-stg-2027',
    title: 'Spoko Loko — Koncert dla dzieci w Kinie „Sokół” w Starogardzie Gdańskim',
    subtitle: 'Rozśpiewane i roztańczone show rodzinne z hitami znanymi z milionowych odsłon na YouTube',
    townSlug: 'starogard-gdanski',
    townName: 'Starogard Gdański',
    subregion: 'Stolica Kociewia · Kino „Sokół”',
    category: 'rodzina',
    categoryLabel: 'Koncert dla dzieci',
    startDate: '2027-01-16',
    endDate: '2027-01-16',
    displayDate: '16.01.2027 (sobota)',
    time: '16:00',
    venue: 'Kino „Sokół” — Starogardzkie Centrum Kultury',
    address: 'al. Jana Pawła II 2, 83-200 Starogard Gdański',
    organizer: 'Spoko Loko & Kino Sokół Starogard Gdański',
    priceText: 'Bilety rodzinne online',
    isFree: false,
    sliderFeatured: false,
    sourceId: 'kociewie24',
    sourceName: 'kociewie24.eu',
    sourceUrl: 'https://kociewie24.eu/wydarzenie/koncert-dla-dzieci-spoko-loko-kino-sokol-w-starogardzie-gdanskim/',
    remotePoster: 'https://kociewie24.eu/wp-content/uploads/2026/10/270116-koncert-spoko-loko-kino-sokol-stg-700x208.jpg',
    localPoster: 'assets/scraped/spoko-loko-plakat.jpg',
    posterOrientation: 'portrait',
    gallery: [
      {
        remote: 'https://kociewie24.eu/wp-content/uploads/2026/10/270116-koncert-spoko-loko-kino-sokol-stg-700x208.jpg',
        local: 'assets/scraped/spoko-loko-plakat.jpg',
        caption: 'Plakat koncertu dla dzieci Spoko Loko w Kinie Sokół w Starogardzie Gdańskim'
      }
    ],
    excerpt: 'Szalone trio Spoko Loko zaprasza najmłodszych mieszkańców Starogardu Gdańskiego do wspólnego tańca i zabawy pod sceną!',
    description: [
      'W sobotę 16 stycznia 2027 r. o godz. 16:00 scena Kina „Sokół” w Starogardzie Gdańskim należeć będzie do najmłodszych! Zespół Spoko Loko wystąpi z interaktywnym widowiskiem muzyczno-tanecznym.',
      'Dzieci usłyszą na żywo ulubione piosenki („Tańce połamańce”, „Ciu ciu ła”, „Głowa, ramiona, kolana, pięty”), wezmą udział w zagadkach scenicznych i bańkowym finale.'
    ],
    highlights: [
      'Interaktywne widowisko dla dzieci w wieku przedszkolnym i wczesnoszkolnym',
      'Wspólne choreografie taneczne prowadzone ze sceny Kina „Sokół”'
    ],
    multimedia: [
      { type: 'source', label: 'Karta wydarzenia na Kociewie24.eu', url: 'https://kociewie24.eu/wydarzenie/koncert-dla-dzieci-spoko-loko-kino-sokol-w-starogardzie-gdanskim/' }
    ]
  },

  {
    id: 'sck-xi-bal-prezydencki-starogard-2027',
    title: 'XI Dobroczynny Bal Prezydencki w Starogardzie Gdańskim',
    subtitle: 'Charytatywna gala Prezydenta Miasta Janusza Stankowiaka w Sali Słodowej Hotelu REN na rzecz dzieci',
    townSlug: 'starogard-gdanski',
    townName: 'Starogard Gdański',
    subregion: 'Stolica Kociewia · Hotel REN',
    category: 'wystawy',
    categoryLabel: 'Bal charytatywny',
    startDate: '2027-01-23',
    endDate: '2027-01-24',
    displayDate: '23.01.2027 (sobota)',
    time: '18:00',
    venue: 'Sala Słodowa Hotelu REN w Starogardzie Gdańskim',
    address: 'ul. Skarszewska 5, 83-200 Starogard Gdański',
    organizer: 'Prezydent Miasta Starogard Gdański Janusz Stankowiak & SCK',
    priceText: '350 zł / osoba (cegiełka charytatywna)',
    isFree: false,
    sliderFeatured: false,
    sourceId: 'sck',
    sourceName: 'sck.starogard.pl',
    sourceUrl: 'https://sck.starogard.pl/wydarzenia/x-dobroczynny-bal-prezydencki/',
    remotePoster: 'https://sck.starogard.pl/wp-content/uploads/2025/11/Bal-prezydencki-plakat-2027-725x1024.jpg',
    localPoster: 'assets/scraped/bal-prezydencki-starogard.jpg',
    posterOrientation: 'portrait',
    gallery: [
      {
        remote: 'https://sck.starogard.pl/wp-content/uploads/2025/11/Bal-prezydencki-plakat-2027-725x1024.jpg',
        local: 'assets/scraped/bal-prezydencki-starogard.jpg',
        caption: 'Oficjalny plakat XI Dobroczynnego Balu Prezydenckiego 2027 (sck.starogard.pl)'
      },
      {
        remote: 'https://sck.starogard.pl/wp-content/uploads/2025/11/Bal-prezydencki-plakat-2027-1600x540.jpg',
        local: 'assets/scraped/starogard-rynek-ratusz.jpg',
        caption: 'Poprzednia edycja balu przyniosła ponad 181 tys. zł na wsparcie najmłodszych'
      }
    ],
    excerpt: 'Jedenasta edycja prestiżowego balu charytatywnego w Hotelu REN wspierająca starogardzki oddział Fundacji Dajemy Dzieciom Siłę.',
    description: [
      'Prezydent Miasta Starogard Gdański Janusz Stankowiak zaprasza w sobotę 23 stycznia 2027 r. o godz. 18:00 do Sali Słodowej Hotelu REN przy ul. Skarszewskiej 5 na XI Dobroczynny Bal Prezydencki.',
      'Całkowity dochód z licytacji charytatywnych oraz cegiełek zasili działalność Centrum Pomocy Dzieciom w Starogardzie Gdańskim prowadzonego przez Fundację Dajemy Dzieciom Siłę. Oprawę muzyczną wieczoru zapewni zespół Ceremonialni.'
    ],
    highlights: [
      'Cel charytatywny: starogardzki oddział Fundacji Dajemy Dzieciom Siłę',
      'Oprawa muzyczna na żywo: zespół Ceremonialni + licytacje unikatowych darów',
      'Rezerwacje zaproszeń prowadzone przez Starogardzkie Centrum Kultury'
    ],
    multimedia: [
      { type: 'source', label: 'Szczegóły i rezerwacje na sck.starogard.pl', url: 'https://sck.starogard.pl/wydarzenia/x-dobroczynny-bal-prezydencki/' }
    ]
  },

  {
    id: 'k24-klimakterium-starogard-2027',
    title: '„Klimakterium… i już” — Komediowy spektakl teatralny w Starogardzie Gdańskim',
    subtitle: 'Kultowy polski hit teatralny pełen piosenek, dystansu i kobiecego humoru w Kinie „Sokół”',
    townSlug: 'starogard-gdanski',
    townName: 'Starogard Gdański',
    subregion: 'Stolica Kociewia · Kino „Sokół”',
    category: 'teatr',
    categoryLabel: 'Komedia muzyczna',
    startDate: '2027-02-14',
    endDate: '2027-02-14',
    displayDate: '14.02.2027 (niedziela · Walentynki)',
    time: '15:30',
    venue: 'Kino „Sokół” — Starogardzkie Centrum Kultury',
    address: 'al. Jana Pawła II 2, 83-200 Starogard Gdański',
    organizer: 'Impresariat Teatralny M-Bart Gdańsk',
    priceText: 'Bilety online (Biletyna / KupBilecik)',
    isFree: false,
    sliderFeatured: false,
    sourceId: 'kociewie24',
    sourceName: 'kociewie24.eu',
    sourceUrl: 'https://kociewie24.eu/wydarzenie/klimakterium-i-juz-komediowy-spektakl-w-starogardzie-gdanskim/',
    remotePoster: 'https://kociewie24.eu/wp-content/uploads/2026/11/270214-spekatakl-klimakterium-stg-700x208.jpg',
    localPoster: 'assets/scraped/klimakterium-plakat.jpg',
    posterOrientation: 'portrait',
    gallery: [
      {
        remote: 'https://kociewie24.eu/wp-content/uploads/2026/11/270214-spekatakl-klimakterium-stg-700x208.jpg',
        local: 'assets/scraped/klimakterium-plakat.jpg',
        caption: 'Plakat spektaklu „Klimakterium… i już” w Starogardzie Gdańskim'
      }
    ],
    excerpt: 'Walentynkowe popołudnie ze śmiechem do łez! Cztery bohaterki na scenie Kina „Sokół” udowadniają, że o każdym etapie życia można śpiewać z humorem.',
    description: [
      'W walentynkową niedzielę 14 lutego 2027 r. o godz. 15:30 Impresariat Teatralny M-Bart zaprasza widzów ze Starogardu Gdańskiego i Kociewia na kultowy spektakl komediowy „Klimakterium… i już” w reżyserii Cezarego Domagały.',
      'Cztery znakomite aktorki w dowcipny, muzyczny i pełen autoironii sposób opowiadają o kobiecej przyjaźni, dojrzałości i radości życia.'
    ],
    highlights: [
      'Jeden z najpopularniejszych spektakli komediowych w historii polskiego teatru',
      'Specjalny termin walentynkowy: niedziela 14 lutego o godz. 15:30'
    ],
    multimedia: [
      { type: 'source', label: 'Zapowiedź na Kociewie24.eu', url: 'https://kociewie24.eu/wydarzenie/klimakterium-i-juz-komediowy-spektakl-w-starogardzie-gdanskim/' }
    ]
  },

  {
    id: 'k24-tajemnica-16-pietra-stg-2027',
    title: '„Tajemnica 16. Piętra” — Gwiazdorska Komedia Kryminalna w Starogardzie Gdańskim',
    subtitle: 'Michał Żurawski, Tomasz Borkowski, Piotr Miazga i Piotr Ligienza na scenie Kina „Sokół”',
    townSlug: 'starogard-gdanski',
    townName: 'Starogard Gdański',
    subregion: 'Stolica Kociewia · Kino „Sokół”',
    category: 'teatr',
    categoryLabel: 'Komedia kryminalna',
    startDate: '2027-02-20',
    endDate: '2027-02-20',
    displayDate: '20.02.2027 (sobota)',
    time: '18:00',
    venue: 'Kino „Sokół” — Starogardzkie Centrum Kultury',
    address: 'al. Jana Pawła II 2, 83-200 Starogard Gdański',
    organizer: 'Teatr & Biletyna.pl — Kino Sokół Starogard Gd.',
    priceText: 'Bilety online (Biletyna.pl)',
    isFree: false,
    sliderFeatured: false,
    ticketUrl: 'https://biletyna.pl/spektakl/TAJEMNICA-16-pietra/Starogard-Gdanski',
    sourceId: 'kociewie24',
    sourceName: 'kociewie24.eu',
    sourceUrl: 'https://kociewie24.eu/wydarzenie/tajemnica-16-pietra-komedia-na-najwyzszym-poziomie-w-starogardzie-gdanskim/',
    remotePoster: 'https://kociewie24.eu/wp-content/uploads/2026/11/270220-spektakl-tajemnica-16-pietra-stg.jpg',
    localPoster: 'assets/scraped/tajemnica-16-pietra-plakat.jpg',
    posterOrientation: 'landscape',
    gallery: [
      {
        remote: 'https://kociewie24.eu/wp-content/uploads/2026/11/270220-spektakl-tajemnica-16-pietra-stg.jpg',
        local: 'assets/scraped/tajemnica-16-pietra-plakat.jpg',
        caption: 'Oficjalny plakat spektaklu „Tajemnica 16. piętra” w Starogardzie Gdańskim'
      }
    ],
    excerpt: 'Co dzieje się po zmroku na 16. piętrze biurowca? Pełna adrenaliny i zwrotów akcji komedia kryminalna w gwiazdorskiej obsadzie.',
    description: [
      'W sobotę 20 lutego 2027 r. o godz. 18:00 w Kinie „Sokół” w Starogardzie Gdańskim wystawiona zostanie komedia kryminalna „Tajemnica 16. piętra” (scenariusz i reżyseria: Jarosław Grzelka).',
      'Z pozoru niewinne spotkanie dwóch przyjaciół po zmroku na szesnastym piętrze wieżowca przeradza się w historię pełną gangsterów, intryg i komicznych sytuacji.',
      'W obsadzie występują: Michał Żurawski / Mariusz Ostrowski, Tomasz Borkowski, Michał Sitarski / Dominik Bąk, Piotr Miazga oraz Piotr Ligienza / Maciej Mikołajczyk. Czas trwania: 100 minut + 15 minut przerwy (18+).'
    ],
    highlights: [
      'Znakomita obsada aktorska znana z ekranu i warszawskich scen teatralnych',
      '100 minut wartkiej akcji kryminalno-komediowej w Kinie „Sokół”',
      'Bilety w sprzedaży na Biletyna.pl'
    ],
    multimedia: [
      { type: 'ticket', label: 'Kup bilet na Biletyna.pl', url: 'https://biletyna.pl/spektakl/TAJEMNICA-16-pietra/Starogard-Gdanski' },
      { type: 'source', label: 'Karta spektaklu na Kociewie24.eu', url: 'https://kociewie24.eu/wydarzenie/tajemnica-16-pietra-komedia-na-najwyzszym-poziomie-w-starogardzie-gdanskim/' }
    ]
  },

  {
    id: 'k24-gniew-the-beatles-zamek-2027',
    title: 'The Postman — Autentyczny Koncert The Beatles na Zamku w Gniewie',
    subtitle: 'Ponadczasowe przeboje Czwórki z Liverpoolu w historycznych murach Zamku Gniew',
    townSlug: 'gniew',
    townName: 'Gniew',
    subregion: 'Powiat Tczewski · Zamek Gniew',
    category: 'koncerty',
    categoryLabel: 'Koncert tribute',
    startDate: '2027-03-07',
    endDate: '2027-03-07',
    displayDate: '07.03.2027 (niedziela · przed Dniem Kobiet)',
    time: '17:00',
    venue: 'Zamek Gniew Hotel & Spa',
    address: 'ul. Zamkowa 3, 83-140 Gniew',
    organizer: 'Zamek Gniew Hotel',
    priceText: 'Bilety w recepcji Zamku i online',
    isFree: false,
    sliderFeatured: false,
    sourceId: 'kociewie24',
    sourceName: 'kociewie24.eu',
    sourceUrl: 'https://kociewie24.eu/wydarzenie/koncert-the-postman-autentyczny-koncert-the-beatles-w-gniewie/',
    remotePoster: 'https://kociewie24.eu/wp-content/uploads/2026/11/260407-koncert-thebeatels-trubete-to-the-beatels-zamek-gniew-700x208.jpg',
    localPoster: 'assets/scraped/zamek-gniew-dziedziniec.jpg',
    posterOrientation: 'landscape',
    gallery: [
      {
        remote: 'https://kociewie24.eu/wp-content/uploads/2026/11/260407-koncert-thebeatels-trubete-to-the-beatels-zamek-gniew-700x208.jpg',
        local: 'assets/scraped/zamek-gniew-dziedziniec.jpg',
        caption: 'Zapowiedź koncertu The Postman — Tribute to The Beatles na Zamku w Gniewie'
      }
    ],
    excerpt: 'Oryginalne garnitury z lat 60., instrumenty epoki i nieśmiertelne hity „She Loves You”, „Help!” oraz „Hey Jude” w gotyckim Zamku Gniew.',
    description: [
      'Zamek Gniew zaprasza w niedzielę 7 marca 2027 r. o godz. 17:00 (w przeddzień Dnia Kobiet) na energetyczny koncert formacji The Postman – czołowego polskiego zespołu wykonującego repertuar The Beatles w wiernym brzmieniu i wizerunku z lat 60.',
      'Koncert odbywa się w reprezentacyjnych wnętrzach kompleksu zamkowego górującego nad doliną Wisły.'
    ],
    highlights: [
      'Wierne instrumentarium Vox/Hofner/Rickenbacker i stroje z lat 60.',
      'Wyjątkowy prezent muzyczny na Dzień Kobiet w scenerii Zamku w Gniewie'
    ],
    multimedia: [
      { type: 'source', label: 'Szczegóły na Kociewie24.eu', url: 'https://kociewie24.eu/wydarzenie/koncert-the-postman-autentyczny-koncert-the-beatles-w-gniewie/' }
    ]
  },

  // =========================================================================
  // 23. FLAGOWE WYDARZENIA CYKLICZNE & FOTORELACJE 2026 (ARCHIWUM MULTIMEDIALNE)
  // =========================================================================
  {
    id: 'owidz-light-festiwal-2026',
    title: 'O!WIDZ Light Festiwal 2026 — Sztuka | Światło | Dźwięk (Fotorelacja & Wideo)',
    subtitle: 'Wielkoformatowe mappingi, instalacje świetlne ASP w Gdańsku i koncerty w Grodzisku Owidz',
    townSlug: 'owidz',
    townName: 'Owidz (gm. Starogard Gd.)',
    subregion: 'Gmina Starogard Gdański · Wydarzenie flagowe',
    category: 'wystawy',
    categoryLabel: 'Festiwal światła · Relacja',
    startDate: '2026-10-03',
    endDate: '2026-10-04',
    displayDate: '03 – 04.10.2026 (Edycja 2026 · Dostępny reportaż filmowy)',
    time: '17:00 – 23:00',
    venue: 'GOKiS Grodzisko Owidz',
    address: 'ul. Rycerska 1, 83-211 Owidz',
    organizer: 'GOKiS Grodzisko Owidz, Gmina Starogard Gdański & ASP w Gdańsku',
    priceText: 'Wstęp wolny · Obejrzyj reportaż',
    isFree: true,
    isFlagshipArchive: true,
    sliderFeatured: false,
    sourceId: 'owidz',
    sourceName: 'owidz.pl',
    sourceUrl: 'https://owidz.pl/owidz-light-festiwal-reportaz-filmowy/',
    remotePoster: 'https://owidz.pl/wp-content/uploads/2026/09/Plakat_OWIDZ-Light-Festiwal-2026-2.jpg',
    localPoster: 'assets/scraped/owidz-light-festiwal-plakat.jpg',
    posterOrientation: 'portrait',
    gallery: [
      {
        remote: 'https://owidz.pl/wp-content/uploads/2026/09/Plakat_OWIDZ-Light-Festiwal-2026-2.jpg',
        local: 'assets/scraped/owidz-light-festiwal-plakat.jpg',
        caption: 'Oficjalny plakat O!WIDZ Light Festiwal 2026 z pełną listą artystów (owidz.pl)'
      },
      {
        remote: 'https://owidz.pl/wp-content/uploads/2026/10/OwdzLightFestiwal_2026-244-scaled.jpg',
        local: 'assets/scraped/grodzisko-owidz-panorama.jpg',
        caption: 'Kadr z oficjalnego reportażu filmowego O!WIDZ Light Festiwal 2026'
      },
      {
        remote: 'https://owidz.pl/wp-content/uploads/2026/10/OwdzLightFestiwal_2026-207-768x512.jpg',
        local: 'assets/scraped/grodzisko-owidz-osada.jpg',
        caption: 'Iluminacje historycznych wałów i drewnianej osady w Owidzu'
      }
    ],
    excerpt: 'Historyczne wały Grodziska Owidz odmienione przez 18 artystów wizualnych, wielkoformatowe mappingi i 5 koncertów na żywo — zobacz oficjalny reportaż filmowy!',
    description: [
      'Pierwsza edycja O!WIDZ Light Festiwalu w Grodzisku Owidz połączyła słowiańską architekturę obronną z nowoczesną sztuką światła, wielkoformatowymi mappingami oraz muzyką alternatywną na żywo (Haasta, Welur, Abstractkultur, Igor Falecki, Bazgrołki).',
      'W tworzeniu instalacji wzięło udział 18 artystów wizualnych we współpracy z Wydziałem Malarstwa Akademii Sztuk Pięknych w Gdańsku oraz Ogniskiem Pracy Pozaszkolnej w Starogardzie Gdańskim.',
      'Na portalu owidz.pl dostępny jest oficjalny reportaż filmowy zrealizowany przez Wojciecha Kryszajtysa i Krzysztofa Glażewskiego.'
    ],
    highlights: [
      '18 artystów wizualnych i instalacje świetlne na wałach grodziska',
      'Koncerty: Haasta, Welur, Abstractkultur, Igor Falecki, Bazgrołki + pokaz Legio XXI Rapax',
      'Oficjalny reportaż wideo dostępny bezpłatnie na stronie Grodziska Owidz'
    ],
    multimedia: [
      { type: 'video', label: 'Obejrzyj oficjalny reportaż filmowy (owidz.pl)', url: 'https://owidz.pl/owidz-light-festiwal-reportaz-filmowy/' },
      { type: 'video', label: 'Kanał YouTube Grodziska Owidz', url: 'https://www.youtube.com/channel/UCtOiJHzAJ8NVYkEUZ86k63Q' }
    ]
  },

  {
    id: 'osir-34-bieg-kociewski-2026',
    title: '34. Bieg Kociewski z Polpharmą & Biegi Dziecięce w Starogardzie Gdańskim',
    subtitle: 'Najstarszy i największy bieg uliczny Kociewia na dystansie 10 km ze startem na Stadionie im. Kazimierza Deyny',
    townSlug: 'starogard-gdanski',
    townName: 'Starogard Gdański',
    subregion: 'Stolica Kociewia · Stadion OSiR',
    category: 'sport',
    categoryLabel: 'Bieg uliczny · Flagowe',
    startDate: '2026-10-04',
    endDate: '2026-10-04',
    displayDate: '04.10.2026 (34. edycja · Informatory PDF i galeria)',
    time: '10:00 – 15:00',
    venue: 'Stadion Miejski im. Kazimierza Deyny — OSiR Starogard Gdański',
    address: 'ul. Olimpijczyków Starogardzkich 1, 83-200 Starogard Gdański',
    organizer: 'OSiR Starogard Gdański & Zakłady Farmaceutyczne Polpharma S.A.',
    priceText: 'Wydarzenie cykliczne OSiR',
    isFree: false,
    isFlagshipArchive: true,
    sliderFeatured: false,
    sourceId: 'osir',
    sourceName: 'osir.com.pl',
    sourceUrl: 'https://osir.com.pl/34-bieg-kociewski-z-polpharma/',
    remotePoster: 'https://osir.com.pl/wp-content/uploads/2024/10/32.-Bieg-Kociewski-z-Polpharma-1153-1024x683.jpg',
    localPoster: 'assets/scraped/bieg-kociewski-start.jpg',
    posterOrientation: 'landscape',
    gallery: [
      {
        remote: 'https://osir.com.pl/wp-content/uploads/2024/10/32.-Bieg-Kociewski-z-Polpharma-1153-1024x683.jpg',
        local: 'assets/scraped/bieg-kociewski-start.jpg',
        caption: 'Start Biegu Kociewskiego z Polpharmą w Starogardzie Gdańskim (osir.com.pl)'
      },
      {
        remote: 'https://osir.com.pl/bk/assets/images/32.-bieg-kociewski-z-polpharma-1215-1080x720.jpg',
        local: 'assets/scraped/bieg-kociewski-biegacze.jpg',
        caption: 'Setki biegaczy na atestowanej 10-kilometrowej trasie ulicami Starogardu Gdańskiego'
      }
    ],
    excerpt: 'Sportowa duma stolicy Kociewia organizowana przez OSiR Starogard Gdański i Polpharmę — 10 km atestowanej trasy PZLA oraz biegi młodzieżowe.',
    description: [
      'Bieg Kociewski z Polpharmą to jedno z najważniejszych wydarzeń lekkoatletycznych na Pomorzu, gromadzące co roku setki zawodników na Stadionie Miejskim im. Kazimierza Deyny oraz na ulicach Starogardu Gdańskiego.',
      'Imprezie głównej na atestowanym dystansie 10 km towarzyszą Biegi Dziecięce i Młodzieżowe, miasteczko prozdrowotne Polpharmy oraz strefa kibica OSiR.'
    ],
    highlights: [
      'Atestowana trasa 10 km prowadząca przez Rynek i kluczowe aleje Starogardu Gdańskiego',
      'Meta na lekkoatletycznej bieżni Stadionu im. Kazimierza Deyny',
      'Oficjalna strona i komunikaty PDF dostępne na osir.com.pl'
    ],
    multimedia: [
      { type: 'source', label: 'Oficjalna strona 34. Biegu Kociewskiego (osir.com.pl)', url: 'https://osir.com.pl/34-bieg-kociewski-z-polpharma/' }
    ]
  },

  {
    id: 'stg-dni-starogardu-gdanskiego-2026',
    title: 'Dni Starogardu Gdańskiego — Święto Miasta w Parku Miejskim i na Stadionie',
    subtitle: 'Trzydniowy festiwal koncertowy, Korowód Mieszkańców, strefa organizacji pozarządowych i wesołe miasteczko',
    townSlug: 'starogard-gdanski',
    townName: 'Starogard Gdański',
    subregion: 'Stolica Kociewia · Święto Miasta',
    category: 'koncerty',
    categoryLabel: 'Święto Miasta · Flagowe',
    startDate: '2026-06-26',
    endDate: '2026-06-28',
    displayDate: 'Czerwiec (Coroczne Święto Miasta · Fotorelacja)',
    time: 'Cały weekend',
    venue: 'Stadion Miejski im. K. Deyny & Park Miejski w Starogardzie Gdańskim',
    address: 'ul. Olimpijczyków Starogardzkich 1 / Park Miejski, 83-200 Starogard Gdański',
    organizer: 'Miasto Starogard Gdański, SCK & OSiR Starogard Gdański',
    priceText: 'Wstęp wolny',
    isFree: true,
    isFlagshipArchive: true,
    sliderFeatured: false,
    sourceId: 'starogard',
    sourceName: 'starogard.pl',
    sourceUrl: 'https://starogard.pl/miasto/dni-starogardu-gdanskiego-2026.html',
    remotePoster: 'https://osir.com.pl/wp-content/uploads/2025/06/starogard-fsat-02202-1024x683.jpg',
    localPoster: 'assets/scraped/dni-starogardu-koncert-1.jpg',
    posterOrientation: 'landscape',
    gallery: [
      {
        remote: 'https://osir.com.pl/wp-content/uploads/2025/06/starogard-fsat-02202-1024x683.jpg',
        local: 'assets/scraped/dni-starogardu-koncert-1.jpg',
        caption: 'Scena główna Dni Starogardu Gdańskiego (fot. OSiR Starogard)'
      },
      {
        remote: 'https://osir.com.pl/wp-content/uploads/2025/06/Dni-Starogardu-Gdanskiego-01273-683x1024.jpg',
        local: 'assets/scraped/dni-starogardu-koncert-2.jpg',
        caption: 'Wieczorne koncerty gwiazd w Starogardzie Gdańskim'
      },
      {
        remote: 'https://osir.com.pl/wp-content/uploads/2025/06/DSC03636-1024x683.jpg',
        local: 'assets/scraped/dni-starogardu-publicznosc.jpg',
        caption: 'Tysiące mieszkańców Kociewia podczas Dni Starogardu Gdańskiego'
      }
    ],
    excerpt: 'Największe plenerowe wydarzenie lata na Kociewiu: przekazanie kluczy do bram miasta na Rynku, wielkie koncerty i piknik rodzinny nad Wierzycą.',
    description: [
      'Dni Starogardu Gdańskiego to kulminacyjny punkt letniego kalendarza kulturalnego na całym Kociewiu, organizowany wspólnie przez Urząd Miasta, Starogardzkie Centrum Kultury i Ośrodek Sportu i Rekreacji.',
      'Święto otwiera tradycyjny Korowód Mieszkańców prowadzący na Rynek, gdzie Prezydent Miasta przekazuje symboliczne klucze starogardzianom, a wieczorami na scenie głównej występują czołowi artyści polskiej sceny muzycznej.'
    ],
    highlights: [
      'Barwny Korowód Mieszkańców i uroczyste otwarcie na Rynku przy Ratuszu',
      'Dwa dni koncertów plenerowych na Stadionie im. K. Deyny oraz piknik w Parku Miejskim'
    ],
    multimedia: [
      { type: 'source', label: 'Oficjalna strona Dni Starogardu (starogard.pl)', url: 'https://starogard.pl/miasto/dni-starogardu-gdanskiego-2026.html' }
    ]
  }
];
