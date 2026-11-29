/**
 * OKAZJA LOKALNIE (www15) — Kategorie, Typy Promocji oraz 18 Lokalnych Sklepów DEMO.
 * Wszystkie rekordy demonstracyjne posiadają jawne oznaczenie `isDemo: true`.
 */

export const CATEGORIES = [
  {
    id: 'spozywcze',
    name: 'Spożywcze',
    shortDesc: 'Delikatesy, nabiał, oliwy, przetwory i spiżarnia',
    image: 'assets/images/grocery-olive-oils.jpg',
    icon: '🧺'
  },
  {
    id: 'piekarnia',
    name: 'Piekarnia',
    shortDesc: 'Chleby na zakwasie, drożdżówki, ciasta i wypieki dnia',
    image: 'assets/images/bakery-sourdough.jpg',
    icon: '🥐'
  },
  {
    id: 'mieso-wedliny',
    name: 'Mięso i wędliny',
    shortDesc: 'Rzemieślnicze masarnie, wędzonki i wyroby tradycyjne',
    image: 'assets/images/butcher-sausages.jpg',
    icon: '🥩'
  },
  {
    id: 'warzywa-owoce',
    name: 'Warzywa i owoce',
    shortDesc: 'Lokalne warzywniaki, zbiory z sadów i świeże zioła',
    image: 'assets/images/produce-crates.jpg',
    icon: '🍎'
  },
  {
    id: 'odziez',
    name: 'Odzież',
    shortDesc: 'Lokalne butiki, dzianiny, końcówki kolekcji i dodatki',
    image: 'assets/images/fashion-boutique-rack.jpg',
    icon: '🧥'
  },
  {
    id: 'dom-ogrod',
    name: 'Dom i ogród',
    shortDesc: 'Ceramika, wyposażenie kuchni, rośliny i narzędzia',
    image: 'assets/images/garden-terracotta-plants.jpg',
    icon: '🪴'
  },
  {
    id: 'elektronika',
    name: 'Elektronika',
    shortDesc: 'Słuchawki, głośniki, akcesoria GSM i sprzęt powystawowy',
    image: 'assets/images/electronics-speaker-desk.jpg',
    icon: '🎧'
  },
  {
    id: 'drogeria',
    name: 'Drogeria',
    shortDesc: 'Naturalne kosmetyki, pielęgnacja i lokalne mydlarnie',
    image: 'assets/images/drugstore-organic-shelf.jpg',
    icon: '🧴'
  },
  {
    id: 'dla-dzieci',
    name: 'Dla dzieci',
    shortDesc: 'Drewniane zabawki, gry planszowe i wyprawki dziecięce',
    image: 'assets/images/kids-wooden-toys.jpg',
    icon: '🧸'
  },
  {
    id: 'zwierzeta',
    name: 'Zwierzęta',
    shortDesc: 'Karmy, przysmaki, miski i akcesoria z osiedlowych zoo-sklepów',
    image: 'assets/images/pets-treats-bowl.jpg',
    icon: '🐾'
  },
  {
    id: 'pozostale',
    name: 'Pozostałe',
    shortDesc: 'Kwiaciarnie, sklepy budowlane, palarnie kawy i specjalistyczne',
    image: 'assets/images/florist-bouquets.jpg',
    icon: '💐'
  }
];

export const PROMO_TYPES = [
  {
    id: 'krotki-termin',
    label: 'KRÓTKI TERMIN',
    desc: 'Produkty z krótkim terminem przydatności do spożycia — świeże, w świetnej cenie.',
    tone: 'amber'
  },
  {
    id: 'nadwyzki',
    label: 'NADWYŻKI MAGAZYNOWE',
    desc: 'Produkty zalegające na magazynie — obniżka, by zrobić miejsce na nową dostawę.',
    tone: 'blue'
  },
  {
    id: 'wyprzedaz',
    label: 'WYPRZEDAŻ',
    desc: 'Końcówki kolekcji, sezonowe produkty i likwidacje stanów.',
    tone: 'crimson'
  },
  {
    id: 'oferta-dnia',
    label: 'OFERTA DNIA',
    desc: 'Specjalna promocja dostępna przez bardzo ograniczony czas.',
    tone: 'violet'
  },
  {
    id: 'ostatnie-sztuki',
    label: 'OSTATNIE SZTUKI',
    desc: 'Ograniczona liczba produktów pozostałych na półce.',
    tone: 'orange'
  },
  {
    id: 'lokalna-okazja',
    label: 'LOKALNA OKAZJA',
    desc: 'Specjalna oferta sąsiedzka przygotowana przez lokalny sklep.',
    tone: 'emerald'
  },
  {
    id: 'darmowe',
    label: 'DARMOWE',
    desc: 'Produkty, próbki, zakwas lub drobne usługi oferowane bezpłatnie (0 zł).',
    tone: 'teal'
  }
];

export const DEMO_SHOPS = [
  {
    id: 'shop-01',
    name: 'Piekarnia Rzemieślnicza „Ziarno i Żar”',
    branch: 'Piekarnia i cukiernia',
    categoryId: 'piekarnia',
    logoText: 'ZŻ',
    image: 'assets/images/shop-front-bakery.jpg',
    address: 'ul. Francuska 24',
    city: 'Warszawa',
    district: 'Praga-Północ',
    voivodeship: 'Mazowieckie',
    lat: 52.2384,
    lng: 21.0528,
    openingHours: 'Pon–Pt 06:30–19:30, Sob 07:00–16:00',
    phone: '+48 22 618 40 12',
    website: 'https://ziarnoizar.example.pl',
    shortDesc: 'Rodzinna piekarnia na naturalnym zakwasie żytnim. Codziennie po 17:00 przeceniamy wypieki dnia nawet o połowę, aby nic się nie zmarnowało.',
    isDemo: true
  },
  {
    id: 'shop-02',
    name: 'Delikatesy Sąsiedzkie „Spiżarnia Mokotów”',
    branch: 'Sklep spożywczy',
    categoryId: 'spozywcze',
    logoText: 'SM',
    image: 'assets/images/grocery-olive-oils.jpg',
    address: 'ul. Puławska 98',
    city: 'Warszawa',
    district: 'Mokotów',
    voivodeship: 'Mazowieckie',
    lat: 52.1981,
    lng: 21.0245,
    openingHours: 'Pon–Sob 07:30–20:30',
    phone: '+48 22 844 19 05',
    website: 'https://spizarniamokotow.example.pl',
    shortDesc: 'Niezależny sklep spożywczy z serami zagrodowymi, oliwami tłoczonymi na zimno i produktami od lokalnych dostawców z Mazowsza.',
    isDemo: true
  },
  {
    id: 'shop-03',
    name: 'Warzywniak „Zielony Koszyk” Piaseczno',
    branch: 'Warzywniak',
    categoryId: 'warzywa-owoce',
    logoText: 'ZK',
    image: 'assets/images/produce-crates.jpg',
    address: 'ul. Kościuszki 15',
    city: 'Piaseczno',
    district: 'Centrum',
    voivodeship: 'Mazowieckie',
    lat: 52.0749,
    lng: 21.0261,
    openingHours: 'Pon–Pt 07:00–18:30, Sob 07:00–14:30',
    phone: '+48 501 320 411',
    website: 'https://zielonykoszyk.example.pl',
    shortDesc: 'Codzienne dostawy jabłek z Grójca, pomidorów malinowych i świeżych ziół prosto od gospodarzy.',
    isDemo: true
  },
  {
    id: 'shop-04',
    name: 'Masarnia Tradycyjna „Bracia Kowalscy”',
    branch: 'Sklep mięsny',
    categoryId: 'mieso-wedliny',
    logoText: 'BK',
    image: 'assets/images/butcher-sausages.jpg',
    address: 'ul. Kalwaryjska 41',
    city: 'Kraków',
    district: 'Podgórze',
    voivodeship: 'Małopolskie',
    lat: 50.0432,
    lng: 19.9462,
    openingHours: 'Wt–Pt 07:00–18:00, Sob 07:00–14:00',
    phone: '+48 12 266 51 80',
    website: 'https://masarniakowalscy.example.pl',
    shortDesc: 'Wędliny z dymu olchowego, kiełbasa lisiecka, dojrzewające szynki i świeże mięso bez konserwantów.',
    isDemo: true
  },
  {
    id: 'shop-05',
    name: 'Kwiaciarnia Autorska „Paproć i Peonia”',
    branch: 'Kwiaciarnia',
    categoryId: 'pozostale',
    logoText: 'PP',
    image: 'assets/images/florist-storefront.jpg',
    address: 'ul. Józefa 17',
    city: 'Kraków',
    district: 'Kazimierz',
    voivodeship: 'Małopolskie',
    lat: 50.0513,
    lng: 19.9457,
    openingHours: 'Pon–Sob 09:00–19:00, Nd 10:00–16:00',
    phone: '+48 512 778 209',
    website: 'https://paprocipeonia.example.pl',
    shortDesc: 'Bukiety sezonowe, kwiaty doniczkowe i weekendowe wyprzedaże kwiatów ciętych w cenach hurtowych.',
    isDemo: true
  },
  {
    id: 'shop-06',
    name: 'Sklep Gospodarstwa Domowego „Domowy Kredens”',
    branch: 'Artykuły gospodarstwa domowego',
    categoryId: 'dom-ogrod',
    logoText: 'DK',
    image: 'assets/images/home-ceramics-floral.jpg',
    address: 'Rynek Górny 8',
    city: 'Wieliczka',
    district: 'Centrum',
    voivodeship: 'Małopolskie',
    lat: 49.9866,
    lng: 20.0641,
    openingHours: 'Pon–Pt 09:00–18:00, Sob 09:00–14:00',
    phone: '+48 12 278 33 14',
    website: 'https://domowykredens.example.pl',
    shortDesc: 'Polska porcelana, garnki emaliowane, słoiki na przetwory i praktyczne dodatki do kuchni i ogrodu.',
    isDemo: true
  },
  {
    id: 'shop-07',
    name: 'Butik Lokalny „Bałtycka Szafa”',
    branch: 'Sklep odzieżowy',
    categoryId: 'odziez',
    logoText: 'BS',
    image: 'assets/images/fashion-boutique-rack.jpg',
    address: 'ul. Wajdeloty 14',
    city: 'Gdańsk',
    district: 'Wrzeszcz',
    voivodeship: 'Pomorskie',
    lat: 54.3806,
    lng: 18.6098,
    openingHours: 'Pon–Pt 10:30–19:00, Sob 10:30–16:00',
    phone: '+48 58 341 92 70',
    website: 'https://baltyckaszafa.example.pl',
    shortDesc: 'Kameralny butik z polską dzianiną wełnianą, płaszczami i lnianymi koszulami z krótkich serii.',
    isDemo: true
  },
  {
    id: 'shop-08',
    name: 'Drogeria Naturalna „Morska Rosa”',
    branch: 'Drogeria',
    categoryId: 'drogeria',
    logoText: 'MR',
    image: 'assets/images/drugstore-organic-shelf.jpg',
    address: 'ul. Bohaterów Monte Cassino 31',
    city: 'Sopot',
    district: 'Dolny Sopot',
    voivodeship: 'Pomorskie',
    lat: 54.4431,
    lng: 18.5648,
    openingHours: 'Pon–Sob 09:30–19:30',
    phone: '+48 58 551 08 44',
    website: 'https://morskarosa.example.pl',
    shortDesc: 'Rzemieślnicze kosmetyki naturalne, hydrolaty, mydła potasowe i ekologiczne środki czystości.',
    isDemo: true
  },
  {
    id: 'shop-09',
    name: 'Sklep Budowlano-Malarski „Majster Kociewski”',
    branch: 'Sklep budowlany',
    categoryId: 'pozostale',
    logoText: 'MK',
    image: 'assets/images/hardware-paint-tools.jpg',
    address: 'Rynek 19',
    city: 'Starogard Gdański',
    district: 'Rynek / Stare Miasto',
    voivodeship: 'Pomorskie',
    lat: 53.9676,
    lng: 18.5268,
    openingHours: 'Pon–Pt 07:00–17:30, Sob 08:00–14:00',
    phone: '+48 58 562 44 90',
    website: 'https://majsterkociewski.example.pl',
    shortDesc: 'Farby mieszane na miejscu, narzędzia malarskie, chemia budowlana i wyprzedaże nadwyżek z mieszalnika.',
    isDemo: true
  },
  {
    id: 'shop-10',
    name: 'Salon Audio i Elektroniki „ElektroPunkt Nadodrze”',
    branch: 'Sklep elektroniczny',
    categoryId: 'elektronika',
    logoText: 'EP',
    image: 'assets/images/electronics-speaker-desk.jpg',
    address: 'ul. Łokietka 9',
    city: 'Wrocław',
    district: 'Nadodrze',
    voivodeship: 'Dolnośląskie',
    lat: 51.1192,
    lng: 17.0345,
    openingHours: 'Pon–Pt 10:00–18:30, Sob 10:00–15:00',
    phone: '+48 71 322 64 18',
    website: 'https://elektropunkt.example.pl',
    shortDesc: 'Lokalny sklep i serwis audio-RTV. Oferujemy sprawdzone egzemplarze powystawowe i końcówki serii z pełną gwarancją.',
    isDemo: true
  },
  {
    id: 'shop-11',
    name: 'Palarnia i Sklep Specjalistyczny „Kawa na Jeżycach”',
    branch: 'Mały sklep specjalistyczny',
    categoryId: 'spozywcze',
    logoText: 'KJ',
    image: 'assets/images/specialty-coffee-jar.jpg',
    address: 'ul. Wawrzyniaka 12',
    city: 'Poznań',
    district: 'Jeżyce',
    voivodeship: 'Wielkopolskie',
    lat: 52.4119,
    lng: 16.9041,
    openingHours: 'Pon–Pt 08:30–18:30, Sob 09:00–15:00',
    phone: '+48 61 847 21 33',
    website: 'https://kawanajezycach.example.pl',
    shortDesc: 'Świeżo wypalana kawa ziarnista, herbaty liściaste i akcesoria do przelewów w sercu poznańskich Jeżyc.',
    isDemo: true
  },
  {
    id: 'shop-12',
    name: 'Sklep Zoologiczny „Cztery Łapy i Ogon”',
    branch: 'Sklep zoologiczny',
    categoryId: 'zwierzeta',
    logoText: 'CŁ',
    image: 'assets/images/pets-treats-bowl.jpg',
    address: 'ul. Poznańska 33',
    city: 'Swarzędz',
    district: 'Centrum',
    voivodeship: 'Wielkopolskie',
    lat: 52.4126,
    lng: 17.0764,
    openingHours: 'Pon–Pt 09:00–19:00, Sob 09:00–15:00',
    phone: '+48 603 891 204',
    website: 'https://czterylapy.example.pl',
    shortDesc: 'Wysokomięsne karmy dla psów i kotów, naturalne gryzaki, legowiska i doradztwo żywieniowe.',
    isDemo: true
  },
  {
    id: 'shop-13',
    name: 'Pracownia i Sklep Zabawkarski „Drewniany Konik”',
    branch: 'Sklep dla dzieci',
    categoryId: 'dla-dzieci',
    logoText: 'DK',
    image: 'assets/images/kids-wooden-toys.jpg',
    address: 'ul. Kościuszki 48',
    city: 'Katowice',
    district: 'Śródmieście',
    voivodeship: 'Śląskie',
    lat: 50.2528,
    lng: 19.0156,
    openingHours: 'Pon–Pt 10:00–18:00, Sob 10:00–14:30',
    phone: '+48 32 251 70 42',
    website: 'https://drewnianykonik.example.pl',
    shortDesc: 'Polskie drewniane zabawki sensoryczne, układanki Montessori i książeczki edukacyjne dla najmłodszych.',
    isDemo: true
  },
  {
    id: 'shop-14',
    name: 'Cukiernia Rodzinna „Słodki Nikisz”',
    branch: 'Piekarnia i cukiernia',
    categoryId: 'piekarnia',
    logoText: 'SN',
    image: 'assets/images/shop-front-window.jpg',
    address: 'Plac Wyzwolenia 6',
    city: 'Katowice',
    district: 'Nikiszowiec',
    voivodeship: 'Śląskie',
    lat: 50.2432,
    lng: 19.0815,
    openingHours: 'Wt–Nd 08:30–19:00',
    phone: '+48 32 209 14 88',
    website: 'https://slodkinikisz.example.pl',
    shortDesc: 'Tradycyjny kołocz śląski, serniki na maśle, drożdżówki z kruszonką i popołudniowe pakiety zero-waste.',
    isDemo: true
  },
  {
    id: 'shop-15',
    name: 'Zielony Zakątek — Rośliny i Ogrodnictwo',
    branch: 'Dom i ogród',
    categoryId: 'dom-ogrod',
    logoText: 'ZZ',
    image: 'assets/images/garden-terracotta-plants.jpg',
    address: 'ul. Piotrkowska 138',
    city: 'Łódź',
    district: 'Śródmieście / Piotrkowska',
    voivodeship: 'Łódzkie',
    lat: 51.7623,
    lng: 19.4578,
    openingHours: 'Pon–Sob 09:30–19:00',
    phone: '+48 42 633 50 29',
    website: 'https://zielonyzakatek.example.pl',
    shortDesc: 'Rośliny kolekcjonerskie, gliniane donice z terakoty, podłoża rzemieślnicze i darmowe porady przesadzania.',
    isDemo: true
  },
  {
    id: 'shop-16',
    name: 'Serowarnia i Spiżarnia „Lubelski Krąg”',
    branch: 'Mały sklep specjalistyczny',
    categoryId: 'spozywcze',
    logoText: 'LK',
    image: 'assets/images/grocery-cheese-honey.jpg',
    address: 'ul. Grodzka 11',
    city: 'Lublin',
    district: 'Stare Miasto',
    voivodeship: 'Lubelskie',
    lat: 51.2484,
    lng: 22.5691,
    openingHours: 'Wt–Sob 09:00–18:30',
    phone: '+48 81 532 40 77',
    website: 'https://lubelskikrag.example.pl',
    shortDesc: 'Sery kozie i krowie z Lubelszczyzny, miody roztoczańskie, oleje lniane i konfitury bez cukru.',
    isDemo: true
  },
  {
    id: 'shop-17',
    name: 'Warzywniak i Sady „Pod Basztą” Toruń',
    branch: 'Warzywniak',
    categoryId: 'warzywa-owoce',
    logoText: 'PB',
    image: 'assets/images/produce-apples.jpg',
    address: 'ul. Szewska 7',
    city: 'Toruń',
    district: 'Stare Miasto',
    voivodeship: 'Kujawsko-Pomorskie',
    lat: 53.0112,
    lng: 18.6042,
    openingHours: 'Pon–Pt 07:00–18:00, Sob 07:00–14:00',
    phone: '+48 56 622 89 15',
    website: 'https://podbaszta.example.pl',
    shortDesc: 'Chrupiące jabłka z kujawskich sadów, kiszonki z beczki, grzyby suszone i soki tłoczone na zimno.',
    isDemo: true
  },
  {
    id: 'shop-18',
    name: 'Pasmanteria i Dzianiny „Podlaska Nitka”',
    branch: 'Sklep odzieżowy i specjalistyczny',
    categoryId: 'odziez',
    logoText: 'PN',
    image: 'assets/images/fashion-knitwear.jpg',
    address: 'ul. Lipowa 22',
    city: 'Białystok',
    district: 'Centrum',
    voivodeship: 'Podlaskie',
    lat: 53.1332,
    lng: 23.1558,
    openingHours: 'Pon–Pt 09:30–17:30, Sob 09:30–14:00',
    phone: '+48 85 742 18 63',
    website: 'https://podlaskanitka.example.pl',
    shortDesc: 'Swetry z wełny merino, szale, czapki z lokalnych dziewiarni oraz motki wełny z końcówek partii.',
    isDemo: true
  }
];

export function getCategoryById(catId) {
  return CATEGORIES.find((c) => c.id === catId) || CATEGORIES[0];
}

export function getPromoTypeById(typeId) {
  return PROMO_TYPES.find((t) => t.id === typeId) || PROMO_TYPES[0];
}
