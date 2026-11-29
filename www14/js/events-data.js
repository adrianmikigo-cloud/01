/**
 * EVENTO (www14) — Katalog 8 kategorii oraz 69 wydarzeń:
 *  - 29 rzeczywistych zescrapowanych wydarzeń ze Starogardu Gdańskiego (starogard.pl + naszemiasto.pl)
 *  - 40 ogólnopolskich wydarzeń demonstracyjnych (DEMO) we wszystkich 16 województwach
 */

import { RAW_STAROGARD_EVENTS, STAROGARD_SOURCES } from './starogard-scraped-data.js';
export { STAROGARD_SOURCES };

export const EVENT_CATEGORIES = [
  {
    id: 'koncerty',
    name: 'Koncerty',
    shortDesc: 'Rock, elektronika, jazz i wielkie sceny filharmoniczne',
    image: 'assets/images/concert-blue.jpg',
    accent: '#FF4D6D',
    icon: 'music'
  },
  {
    id: 'teatr',
    name: 'Teatr',
    shortDesc: 'Premiery dramatyczne, spektakle autorskie, opera i balet',
    image: 'assets/images/theater-curtain.jpg',
    accent: '#C77DFF',
    icon: 'theater'
  },
  {
    id: 'kino',
    name: 'Kino',
    shortDesc: 'Pokazy przedpremierowe, przeglądy kina autorskiego i plener',
    image: 'assets/images/cinema-hall.jpg',
    accent: '#FF9E00',
    icon: 'film'
  },
  {
    id: 'sport',
    name: 'Sport',
    shortDesc: 'Mecze stadionowe, hale widowiskowe i biegi miejskie',
    image: 'assets/images/sport-stadium-match.jpg',
    accent: '#00C896',
    icon: 'trophy'
  },
  {
    id: 'festiwale',
    name: 'Festiwale',
    shortDesc: 'Wielodniowe festiwale muzyczne, światła i miejskie targi',
    image: 'assets/images/festival-sunset.jpg',
    accent: '#FF6B35',
    icon: 'sparkles'
  },
  {
    id: 'stand-up',
    name: 'Stand-up',
    shortDesc: 'Wieczory komediowe, improwizacja sceniczna i ostre puenty',
    image: 'assets/images/standup-comedian.jpg',
    accent: '#FFD166',
    icon: 'mic'
  },
  {
    id: 'dla-dzieci',
    name: 'Dla dzieci',
    shortDesc: 'Rodzinne warsztaty, eksperymenty naukowe i bajkowe widowiska',
    image: 'assets/images/kids-bubbles.jpg',
    accent: '#38BDF8',
    icon: 'family'
  },
  {
    id: 'kultura',
    name: 'Kultura',
    shortDesc: 'Wystawy immersyjne, galerie sztuki współczesnej i wydarzenia lokalne',
    image: 'assets/images/culture-immersive-1.jpg',
    accent: '#8B5CF6',
    icon: 'palette'
  }
];

/**
 * Pomocnik obliczający datę ISO YYYY-MM-DD względem dzisiejszego dnia użytkownika,
 * dzięki czemu widoki Kalendarza (Dzisiaj, Ten tydzień, Weekend, Ten miesiąc) są zawsze żywe.
 */
function buildDateFromOffset(dayOffset) {
  const base = new Date();
  base.setHours(12, 0, 0, 0);
  base.setDate(base.getDate() + dayOffset);
  const y = base.getFullYear();
  const m = String(base.getMonth() + 1).padStart(2, '0');
  const d = String(base.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

/**
 * Zwraca offset do najbliższej soboty lub niedzieli (0..7)
 */
function nextWeekdayOffset(targetDayOfWeek, weekShift = 0) {
  const now = new Date();
  now.setHours(12, 0, 0, 0);
  const current = now.getDay(); // 0 = niedziela, 6 = sobota
  let diff = (targetDayOfWeek - current + 7) % 7;
  return diff + weekShift * 7;
}

const sat0 = nextWeekdayOffset(6, 0);
const sun0 = nextWeekdayOffset(0, 0);
const fri1 = nextWeekdayOffset(5, 1);
const sat1 = nextWeekdayOffset(6, 1);
const sun1 = nextWeekdayOffset(0, 1);
const sat2 = nextWeekdayOffset(6, 2);
const sun2 = nextWeekdayOffset(0, 2);
const sat3 = nextWeekdayOffset(6, 3);
const sat4 = nextWeekdayOffset(6, 4);

const RAW_DEMO_EVENTS = [
  // ===================== 1. KONCERTY (5) =====================
  {
    id: 'ev-01',
    title: 'Nocny Puls: Symfonia Światła i Elektroniki',
    subtitle: 'Widowisko audiowizualne z udziałem 45-osobowej orkiestry kameralnej i producentów live-act',
    category: 'koncerty',
    dayOffset: sat0,
    time: '20:30',
    city: 'Warszawa',
    voivodeship: 'Mazowieckie',
    district: 'Śródmieście',
    venue: 'Sala Wielka — Centrum Sceniczne Pasaż (DEMO)',
    address: 'ul. Marszałkowska 114, 00-026 Warszawa',
    price: 149,
    priceMax: 249,
    isFree: false,
    forKids: false,
    featured: true,
    popularity: 98,
    createdDaysAgo: 2,
    image: 'assets/images/hero-concert.jpg',
    organizer: 'Kolektyw Scena Północ (profil pokazowy)',
    duration: '2 godz. 15 min',
    ageRating: '12+',
    tags: ['Muzyka elektroniczna', 'Orkiestra na żywo', 'Oprawa laserowa'],
    highlights: [
      'Połączenie analogowych syntezatorów z pełną sekcją smyczkową i dętą',
      'Trójwymiarowa instalacja świetlna zaprojektowana specjalnie dla przestrzeni scenicznej',
      'Strefa rozmów z twórcami oprawy wizualnej w foyer przed koncertem'
    ],
    description:
      'Autorski projekt koncertowy łączący brzmienie współczesnej elektroniki z akustyczną głębią orkiestry kameralnej. Program wieczoru prowadzi słuchaczy od minimalistycznych pejzaży ambientowych aż po dynamiczny finał zsynchronizowany z architekturą świetlną sali. Wydarzenie prezentowane w portalu EVENTO jako rozbudowany przykład karty koncertowej.'
  },
  {
    id: 'ev-02',
    title: 'Bałtyckie Brzmienia: Kwintet Jazzowy nad Motławą',
    subtitle: 'Kameralny wieczór improwizacji saksofonowej i kontrabasu przy świecach',
    category: 'koncerty',
    dayOffset: 0,
    time: '19:30',
    city: 'Gdańsk',
    voivodeship: 'Pomorskie',
    district: 'Śródmieście',
    venue: 'Klub Muzyczny Stara Stocznia (DEMO)',
    address: 'ul. Długie Pobrzeże 28, 80-888 Gdańsk',
    price: 89,
    priceMax: 129,
    isFree: false,
    forKids: false,
    featured: false,
    popularity: 87,
    createdDaysAgo: 5,
    image: 'assets/images/concert-jazz.jpg',
    organizer: 'Pomorska Scena Jazzu (DEMO)',
    duration: '1 godz. 50 min',
    ageRating: 'Bez ograniczeń',
    tags: ['Jazz', 'Muzyka kameralna', 'Koncert klubowy'],
    highlights: [
      'Premierowy materiał inspirowany akustyką portowych przestrzeni Trójmiasta',
      'Kameralna widownia z miejscami siedzącymi przy stolikach',
      'Jam session otwarte dla lokalnych instrumentalistów w drugiej części wieczoru'
    ],
    description:
      'Nastrojowy koncert kwintetu jazzowego łączącego klasyczną szkołę polskiego jazzu ze skandynawską przestrzenią dźwiękową. Idealna propozycja na wieczorne wyjście w sercu Gdańska.'
  },
  {
    id: 'ev-03',
    title: 'Wielka Gala Muzyki Filmowej przy Świecach',
    subtitle: 'Najpiękniejsze tematy współczesnego kina w wykonaniu Orkiestry Symfonicznej',
    category: 'koncerty',
    dayOffset: sun1,
    time: '18:00',
    city: 'Wrocław',
    voivodeship: 'Dolnośląskie',
    district: 'Śródmieście / Hala Stulecia',
    venue: 'Audytorium Nadodrzańskie (DEMO)',
    address: 'ul. Wystawowa 3, 51-618 Wrocław',
    price: 129,
    priceMax: 219,
    isFree: false,
    forKids: true,
    featured: true,
    popularity: 95,
    createdDaysAgo: 4,
    image: 'assets/images/concert-symphony-2.jpg',
    organizer: 'Dolnośląskie Impresariat Muzyczny (DEMO)',
    duration: '2 godz. 10 min (z przerwą)',
    ageRating: '7+',
    tags: ['Muzyka filmowa', 'Orkiestra symfoniczna', 'Chór'],
    highlights: [
      'Ponad 70 muzyków i solistów na jednej scenie koncertowej',
      'Nastrojowa iluminacja tysiąca bezpiecznych świec LED wokół estrady',
      'Program przyjazny również dla młodszych melomanów i całych rodzin'
    ],
    description:
      'Podniosły wieczór symfoniczny wypełniony epickimi suitami z kina science-fiction, dramatów historycznych oraz klasyki animacji. Doskonała akustyka sali pozwala usłyszeć każdy detal partii smyczkowych i instrumentów perkusyjnych.'
  },
  {
    id: 'ev-04',
    title: 'Sub-Bass Laboratory: Nocna Scena Klubowa 360°',
    subtitle: 'Scena ustawiona w centrum parkietu, 6 godzin selekcji house, breakbeat i melodic techno',
    category: 'koncerty',
    dayOffset: fri1,
    time: '22:00',
    city: 'Katowice',
    voivodeship: 'Śląskie',
    district: 'Strefa Kultury / Śródmieście',
    venue: 'Hala Postindustrialna Szyb IV (DEMO)',
    address: 'ul. Olimpijska 14, 40-202 Katowice',
    price: 79,
    priceMax: 110,
    isFree: false,
    forKids: false,
    featured: false,
    popularity: 84,
    createdDaysAgo: 1,
    image: 'assets/images/concert-laser-wide.jpg',
    organizer: 'Silesia Sound System (DEMO)',
    duration: '6 godz.',
    ageRating: '18+',
    tags: ['Techno', 'Scena 360°', 'Klub'],
    highlights: [
      'Stanowisko artystów w samym środku hali z nagłośnieniem kwadrofonicznym',
      'Surowa postindustrialna architektura z instalacją laserową',
      'Strefa chillout z wizualizacjami generatywnymi'
    ],
    description:
      'Energetyczna noc dla miłośników precyzyjnego nagłośnienia i nowoczesnej scenografii świetlnej w sercu katowickiej przestrzeni postindustrialnej.'
  },
  {
    id: 'ev-05',
    title: 'Indie & Alt-Rock Showcase: Młode Brzmienia Wschodu',
    subtitle: 'Cztery zespoły gitarowe i synth-popowe podczas jednego energetycznego wieczoru',
    category: 'koncerty',
    dayOffset: 16,
    time: '19:00',
    city: 'Białystok',
    voivodeship: 'Podlaskie',
    district: 'Centrum / Opera i Filharmonia',
    venue: 'Scena Kameralna Ratuszowa (DEMO)',
    address: 'ul. Podleśna 9, 15-227 Białystok',
    price: 49,
    priceMax: 69,
    isFree: false,
    forKids: false,
    featured: false,
    popularity: 76,
    createdDaysAgo: 7,
    image: 'assets/images/concert-amber.jpg',
    organizer: 'Podlaska Fundacja Muzyki Niezależnej (DEMO)',
    duration: '3 godz.',
    ageRating: '13+',
    tags: ['Indie rock', 'Alternatywa', 'Młode zespoły'],
    highlights: [
      'Cztery pełnowymiarowe sety koncertowe bez długich przerw technicznych',
      'Targi winyli i wydawnictw niezależnych w holu wejściowym',
      'Specjalna pula tańszych biletów studenckich'
    ],
    description:
      'Przegląd najciekawszych gitarowych i elektroniczno-alternatywnych projektów z północno-wschodniej Polski w kameralnej, świetnie nagłośnionej przestrzeni.'
  },

  // ===================== 2. TEATR (5) =====================
  {
    id: 'ev-06',
    title: ' „Ostatni Pociąg o Świcie” — Premiera Dramatyczna'.trim(),
    subtitle: 'Współczesna opowieść o przypadkowym spotkaniu sześciorga pasażerów na uśpionym dworcu',
    category: 'teatr',
    dayOffset: sun0,
    time: '19:00',
    city: 'Kraków',
    voivodeship: 'Małopolskie',
    district: 'Stare Miasto',
    venue: 'Teatr Kamienica pod Sukiennicami (DEMO)',
    address: 'ul. Św. Jana 18, 31-018 Kraków',
    price: 110,
    priceMax: 165,
    isFree: false,
    forKids: false,
    featured: true,
    popularity: 94,
    createdDaysAgo: 3,
    image: 'assets/images/theater-curtain.jpg',
    organizer: 'Scena Autorska Kraków (DEMO)',
    duration: '2 godz. 05 min (1 przerwa)',
    ageRating: '15+',
    tags: ['Premiera', 'Dramat współczesny', 'Muzyka na żywo'],
    highlights: [
      'Obrotowa scenografia budująca filmową perspektywę wnętrza nocnego pociągu',
      'Muzyka wykonywana na żywo na wiolonczeli i preparowanym pianinie',
      'Spotkanie z reżyserem i zespołem aktorskim po niedzielnym pokazie'
    ],
    description:
      'Poruszający, pełen subtelnego humoru i napięcia spektakl autorski o wyborach, których dokonujemy w chwilach zawieszenia między przeszłością a nowym początkiem.'
  },
  {
    id: 'ev-07',
    title: 'Balet Współczesny „Światłocień”',
    subtitle: 'Neoklasyczna choreografia łącząca taniec klasyczny z teatrem ruchu',
    category: 'teatr',
    dayOffset: 4,
    time: '19:30',
    city: 'Poznań',
    voivodeship: 'Wielkopolskie',
    district: 'Stare Miasto',
    venue: 'Scena Wielka przy Placu Wolności (DEMO)',
    address: 'pl. Wolności 11, 61-738 Poznań',
    price: 95,
    priceMax: 170,
    isFree: false,
    forKids: false,
    featured: false,
    popularity: 88,
    createdDaysAgo: 8,
    image: 'assets/images/theater-ballet-1.jpg',
    organizer: 'Wielkopolski Teatr Tańca Pokazowego (DEMO)',
    duration: '1 godz. 35 min',
    ageRating: '10+',
    tags: ['Balet', 'Taniec współczesny', 'Choreografia'],
    highlights: [
      'Dwudziestoosobowy zespół tancerzy w minimalistycznej oprawie świetlnej',
      'Inspirowane malarstwem barokowym kontrasty światła i przestrzeni',
      'Doskonała widoczność z amfiteatralnej widowni'
    ],
    description:
      'Hipnotyzujące widowisko taneczne, w którym precyzja baletu spotyka się z ekspresją współczesnego teatru formy.'
  },
  {
    id: 'ev-08',
    title: 'Komedia Teatralna „Kolacja na Cztery Klucze”',
    subtitle: 'Błyskotliwa farsa sytuacyjna pełna nagłych zwrotów akcji i inteligentnych dialogów',
    category: 'teatr',
    dayOffset: sat1,
    time: '17:30',
    city: 'Łódź',
    voivodeship: 'Łódzkie',
    district: 'Śródmieście / Piotrkowska',
    venue: 'Scena Pasażu Fabrycznego (DEMO)',
    address: 'ul. Piotrkowska 138, 90-062 Łódź',
    price: 85,
    priceMax: 130,
    isFree: false,
    forKids: false,
    featured: false,
    popularity: 90,
    createdDaysAgo: 6,
    image: 'assets/images/theater-spotlight.jpg',
    organizer: 'Łódzka Scena Komedii (DEMO)',
    duration: '2 godz.',
    ageRating: '14+',
    tags: ['Komedia', 'Farsa', 'Wieczór w teatrze'],
    highlights: [
      'Dynamiczne tempo i gwiazdorska obsada komediowa',
      'Dwa pokazy w sobotnie popołudnie i wieczór',
      'Kawiarnia teatralna czynna na godzinę przed spektaklem'
    ],
    description:
      'Jedno mieszkanie, cztery komplety kluczy i weekend, który miał być oazą spokoju. Lekka, znakomicie zagrana komedia pomyłek w samym centrum Łodzi.'
  },
  {
    id: 'ev-09',
    title: 'Gala Operowa i Baletowa: Najpiękniejsze Arie Świata',
    subtitle: 'Wieczór z klasyką włoskiej i francuskiej opery w pełnej oprawie kostiumowej',
    category: 'teatr',
    dayOffset: sat2,
    time: '18:30',
    city: 'Bydgoszcz',
    voivodeship: 'Kujawsko-pomorskie',
    district: 'Śródmieście / Wyspa Młyńska',
    venue: 'Nadbrzeżna Sala Operowa (DEMO)',
    address: 'ul. Marszałka Focha 7, 85-070 Bydgoszcz',
    price: 115,
    priceMax: 190,
    isFree: false,
    forKids: false,
    featured: false,
    popularity: 85,
    createdDaysAgo: 11,
    image: 'assets/images/theater-ballet-2.jpg',
    organizer: 'Kujawska Scena Klasyczna (DEMO)',
    duration: '2 godz. 20 min',
    ageRating: '10+',
    tags: ['Opera', 'Arie klasyczne', 'Orkiestra'],
    highlights: [
      'Soliści sopranowi, tenorowi i barytonowi z towarzyszeniem orkiestry',
      'Polskie napisy nadscenne ułatwiające śledzenie libretta',
      'Malownicze położenie gmachu tuż nad wodą w centrum Bydgoszczy'
    ],
    description:
      'Przekrojowy program najsłynniejszych arii, duetów i uwertur operowych przeplatany choreografią zespołu baletowego.'
  },
  {
    id: 'ev-10',
    title: 'Monodram Muzyczny „Listy z Miasta Mgieł”',
    subtitle: 'Intymna forma teatralna na głos, kontrabas i taśmę analogową',
    category: 'teatr',
    dayOffset: 24,
    time: '19:15',
    city: 'Opole',
    voivodeship: 'Opolskie',
    district: 'Stare Miasto',
    venue: 'Mała Scena Rynkowa (DEMO)',
    address: 'ul. Koraszewskiego 12, 45-011 Opole',
    price: 55,
    priceMax: 70,
    isFree: false,
    forKids: false,
    featured: false,
    popularity: 73,
    createdDaysAgo: 9,
    image: 'assets/images/theater-curtain.jpg',
    organizer: 'Opolskie Studio Teatralne (DEMO)',
    duration: '1 godz. 15 min',
    ageRating: '14+',
    tags: ['Monodram', 'Teatr kameralny', 'Piosenka aktorska'],
    highlights: [
      'Widownia ograniczona do 90 miejsc tuż przy scenie',
      'Autorskie aranżacje muzyczne grane na żywo',
      'Kameralny klimat studyjnego teatru w centrum Opola'
    ],
    description:
      'Poetycki monodram łączący teatr słowa z nastrojową piosenką aktorską w bezpośrednim kontakcie z widzem.'
  },

  // ===================== 3. KINO (5) =====================
  {
    id: 'ev-11',
    title: 'Pokaz Przedpremierowy: „Horyzont Północy” + Q&A z Twórcami',
    subtitle: 'Specjalna projekcja na wielkim ekranie z udziałem operatora i kompozytora ścieżki dźwiękowej',
    category: 'kino',
    dayOffset: 1,
    time: '20:00',
    city: 'Warszawa',
    voivodeship: 'Mazowieckie',
    district: 'Śródmieście',
    venue: 'Kino Studyjne Iluzjon Pasaż (DEMO)',
    address: 'ul. Złota 44, 00-120 Warszawa',
    price: 38,
    priceMax: 45,
    isFree: false,
    forKids: false,
    featured: false,
    popularity: 89,
    createdDaysAgo: 2,
    image: 'assets/images/cinema-hall.jpg',
    organizer: 'Stowarzyszenie Kina Autorskiego (DEMO)',
    duration: '2 godz. 35 min (z dyskusją)',
    ageRating: '15+',
    tags: ['Przedpremiera', 'Spotkanie z twórcami', 'Kino europejskie'],
    highlights: [
      'Projekcja w formacie 4K Laser z dźwiękiem przestrzennym',
      '45-minutowa rozmowa z twórcami po zakończeniu seansu',
      'Każdy uczestnik otrzymuje pamiątkowy plakat filmowy z edycji limitowanej'
    ],
    description:
      'Przedpremierowy pokaz wizualnie hipnotyzującego dramatu skandynawsko-polskiej koprodukcji połączony z otwartą rozmową z publicznością.'
  },
  {
    id: 'ev-12',
    title: 'Nocny Maraton Klasyki Sci-Fi w Technologii IMAX',
    subtitle: 'Trzy kultowe widowiska science-fiction na jednej całonocnej karcie kinowej',
    category: 'kino',
    dayOffset: fri1,
    time: '22:30',
    city: 'Katowice',
    voivodeship: 'Śląskie',
    district: 'Strefa Kultury / Śródmieście',
    venue: 'Multisala Kinowa Silesia Ekran (DEMO)',
    address: 'ul. Chorzowska 105, 40-101 Katowice',
    price: 59,
    priceMax: 69,
    isFree: false,
    forKids: false,
    featured: false,
    popularity: 91,
    createdDaysAgo: 3,
    image: 'assets/images/cinema-hall.jpg',
    organizer: 'Nocne Przeglądy Filmowe (DEMO)',
    duration: '7 godz. 30 min',
    ageRating: '16+',
    tags: ['Maraton filmowy', 'Sci-Fi', 'Wielki ekran'],
    highlights: [
      'Trzy pełnometrażowe klasyki gatunku po cyfrowej rekonstrukcji obrazu',
      'Darmowa dolewka kawy przelewowej w przerwach między seansami',
      'Krótka prelekcja krytyka filmowego przed pierwszym pokazem'
    ],
    description:
      'Całonocna uczta dla fanów kina science-fiction — monumentalny obraz, potężne nagłośnienie i niepowtarzalna atmosfera nocnej sali kinowej.'
  },
  {
    id: 'ev-13',
    title: 'Zimowe Kino pod Gwiazdami i Kopułą Cieplną',
    subtitle: 'Bezpłatny pokaz klasyki kina przygodowego na leżakach w ogrzewanym pawilonie parkowym',
    category: 'kino',
    dayOffset: sun0,
    time: '18:00',
    city: 'Sopot',
    voivodeship: 'Pomorskie',
    district: 'Dolny Sopot / Molo',
    venue: 'Pawilon Plenerowy przy Skwerze Kuracyjnym (DEMO)',
    address: 'pl. Zdrojowy 4, 81-720 Sopot',
    price: 0,
    priceMax: 0,
    isFree: true,
    forKids: true,
    featured: false,
    popularity: 86,
    createdDaysAgo: 4,
    image: 'assets/images/cinema-outdoor.jpg',
    organizer: 'Nadbałtycki Projekt Kulturalny (DEMO)',
    duration: '2 godz.',
    ageRating: '7+',
    tags: ['Darmowe', 'Kino plenerowe', 'Rodzinne'],
    highlights: [
      'Wstęp wolny — liczba leżaków i ciepłych koców gwarantowana dla pierwszych 180 osób',
      'Przezroczysta ogrzewana kopuła z widokiem na nadmorską iluminację',
      'Seans familijny z polskimi napisami i audiodeskrypcją'
    ],
    description:
      'Nadmorski wieczór filmowy łączący klimat kina plenerowego z komfortem ogrzewanego pawilonu sferycznego tuż przy sopockim deptaku.'
  },
  {
    id: 'ev-14',
    title: 'Przegląd Kina Górskiego i Podróżniczego „Szczyty Świata”',
    subtitle: 'Filmy dokumentalne o wyprawach wysokogórskich i prelekcje himalaistów',
    category: 'kino',
    dayOffset: 11,
    time: '17:30',
    city: 'Rzeszów',
    voivodeship: 'Podkarpackie',
    district: 'Śródmieście / Rynek',
    venue: 'Kino Studyjne Zorza Centrum (DEMO)',
    address: 'ul. 3 Maja 22, 35-030 Rzeszów',
    price: 35,
    priceMax: 45,
    isFree: false,
    forKids: true,
    featured: false,
    popularity: 79,
    createdDaysAgo: 10,
    image: 'assets/images/cinema-outdoor.jpg',
    organizer: 'Podkarpacki Klub Podróżnika (DEMO)',
    duration: '3 godz. 15 min',
    ageRating: '10+',
    tags: ['Dokument', 'Góry i podróże', 'Prelekcja'],
    highlights: [
      'Cztery nagradzane krótkie i średniometrażowe dokumenty górskie',
      'Pokaz fotografii wielkoformatowej z Karakorum i Andów',
      'Panel pytań i odpowiedzi z ratownikami górskimi'
    ],
    description:
      'Inspirujące popołudnie i wieczór z kinem dokumentalnym poświęconym pasji odkrywania, wspinaczce i dzikiej przyrodzie.'
  },
  {
    id: 'ev-15',
    title: 'Kino Nieme z Muzyką Elektroniczną na Żywo',
    subtitle: 'Odrestaurowane arcydzieło ekspresjonizmu z autorską ścieżką dźwiękową graną pod ekranem',
    category: 'kino',
    dayOffset: 21,
    time: '19:45',
    city: 'Toruń',
    voivodeship: 'Kujawsko-pomorskie',
    district: 'Stare Miasto / Jordanki',
    venue: 'Sala Kinowo-Koncertowa Starówka (DEMO)',
    address: 'al. Solidarności 6, 87-100 Toruń',
    price: 45,
    priceMax: 60,
    isFree: false,
    forKids: false,
    featured: false,
    popularity: 82,
    createdDaysAgo: 6,
    image: 'assets/images/cinema-hall.jpg',
    organizer: 'Toruńska Inicjatywa Audiowizualna (DEMO)',
    duration: '1 godz. 50 min',
    ageRating: '12+',
    tags: ['Kino nieme', 'Muzyka na żywo', 'Klasyka kina'],
    highlights: [
      'Projekcja odrestaurowanej kopii 4K z lat 20. XX wieku',
      'Duet multiinstrumentalistów wykonujący partyturę na żywo',
      'Wprowadzenie historyka filmu przed seansem'
    ],
    description:
      'Wyjątkowe spotkanie stuletniej historii kina ze współczesnym brzmieniem syntezatorów modularnych i instrumentów akustycznych.'
  },

  // ===================== 4. SPORT (5) =====================
  {
    id: 'ev-16',
    title: 'Wielki Mecz przy Jupitery: Puchar Metropolii — Finał Wieczorny',
    subtitle: 'Widowisko piłkarskie przy pełnych trybunach i oprawie świetlnej przed pierwszym gwizdkiem',
    category: 'sport',
    dayOffset: sat0,
    time: '20:00',
    city: 'Gdańsk',
    voivodeship: 'Pomorskie',
    district: 'Letnica',
    venue: 'Bursztynowa Arena Stadionowa (DEMO)',
    address: 'ul. Pokoleń 1, 80-560 Gdańsk',
    price: 55,
    priceMax: 160,
    isFree: false,
    forKids: true,
    featured: true,
    popularity: 97,
    createdDaysAgo: 1,
    image: 'assets/images/sport-stadium-match.jpg',
    organizer: 'Liga Metropolitalna Polska (DEMO)',
    duration: '2 godz. 15 min',
    ageRating: 'Bez ograniczeń',
    tags: ['Piłka nożna', 'Mecz wieczorny', 'Sektor rodzinny'],
    highlights: [
      'Dedykowany Sektor Rodzinny z animacjami sportowymi od godz. 18:00',
      'Pokaz świateł stadionowych na 15 minut przed rozpoczęciem spotkania',
      'Bezpłatna komunikacja szynowa na podstawie biletu meczowego (wersja pokazowa)'
    ],
    description:
      'Wieczorne emocje piłkarskie pod rzęsistym światłem jupiterów. Strefa kibica przed stadionem, sektor familijny oraz pełna infrastruktura gastronomiczna czynią z finału wydarzenie dla każdego fana sportu.'
  },
  {
    id: 'ev-17',
    title: 'Nocny Bieg Świateł Nad Wisłą — Dystans 5 km i 10 km',
    subtitle: 'Uliczny bieg rekreacyjny przez iluminowane bulwary i mosty stolicy (kibicowanie bezpłatne)',
    category: 'sport',
    dayOffset: sat1,
    time: '19:30',
    city: 'Warszawa',
    voivodeship: 'Mazowieckie',
    district: 'Powiśle',
    venue: 'Skwer nad Bulwarami Wiślanymi (DEMO)',
    address: 'Wybrzeże Kościuszkowskie 35, 00-379 Warszawa',
    price: 0,
    priceMax: 79,
    isFree: true,
    forKids: true,
    featured: false,
    popularity: 92,
    createdDaysAgo: 4,
    image: 'assets/images/sport-marathon-1.jpg',
    organizer: 'Warszawski Ruch Biegowy (DEMO)',
    duration: '2 godz. 30 min',
    ageRating: 'Bez ograniczeń',
    tags: ['Bieg uliczny', 'Strefa kibica 0 zł', '5 km / 10 km'],
    highlights: [
      'Wstęp do strefy kibica, miasteczka biegowego i rozgrzewki całkowicie darmowy',
      'Atestowana płaska trasa wzdłuż nadwiślańskich bulwarów',
      'Bieg towarzyszący na 600 m dla najmłodszych przed startem głównym'
    ],
    description:
      'Tysiące biegaczy z czołówkami LED przemierzających wieczorną trasę nad Wisłą oraz otwarte dla wszystkich miasteczko sportowe z muzyką na żywo.'
  },
  {
    id: 'ev-18',
    title: 'Mecz Gwiazd Koszykówki Halowej + Konkurs Wsadów',
    subtitle: 'Widowisko sportowo-rozrywkowe w pełnej oprawie koncertowej',
    category: 'sport',
    dayOffset: sun1,
    time: '17:00',
    city: 'Gliwice',
    voivodeship: 'Śląskie',
    district: 'Śródmieście / PreZero Arena',
    venue: 'Hala Widowiskowo-Sportowa Arena Południe (DEMO)',
    address: 'ul. Akademicka 50, 44-100 Gliwice',
    price: 69,
    priceMax: 149,
    isFree: false,
    forKids: true,
    featured: false,
    popularity: 88,
    createdDaysAgo: 5,
    image: 'assets/images/sport-arena.jpg',
    organizer: 'Polska Scena Basketu (DEMO)',
    duration: '3 godz.',
    ageRating: 'Bez ograniczeń',
    tags: ['Koszykówka', 'Konkurs wsadów', 'Widowisko halowe'],
    highlights: [
      'Widowiskowy konkurs rzutów za 3 punkty oraz akrobatycznych wsadów',
      'Oprawa muzyczna DJ-a i konkursy dla publiczności na parkiecie',
      'Bilety ulgowe dla dzieci i młodzieży szkolnej'
    ],
    description:
      'Trzy godziny dynamicznej koszykówki, efektownych akcji pod koszem i rodzinnej atmosfery w jednej z najnowocześniejszych hal widowiskowych w Polsce.'
  },
  {
    id: 'ev-19',
    title: 'Derby Siatkarskie pod Kopułą: Turniej Mistrzów Hali',
    subtitle: 'Czołowe drużyny siatkarskie w walce o Puchar Zachodniej Polski',
    category: 'sport',
    dayOffset: 17,
    time: '18:00',
    city: 'Zielona Góra',
    voivodeship: 'Lubuskie',
    district: 'CRS',
    venue: 'Hala Sportowa Sulechowska (DEMO)',
    address: 'ul. Sulechowska 41, 65-022 Zielona Góra',
    price: 45,
    priceMax: 95,
    isFree: false,
    forKids: true,
    featured: false,
    popularity: 80,
    createdDaysAgo: 8,
    image: 'assets/images/sport-stadium-pitch.jpg',
    organizer: 'Lubuski Związek Widowisk Sportowych (DEMO)',
    duration: '2 godz. 30 min',
    ageRating: 'Bez ograniczeń',
    tags: ['Siatkówka', 'Turniej halowy', 'Kibicowanie'],
    highlights: [
      'Gorący, kulturalny doping i oprawa bębniarska na trybunach',
      'Strefa autografów i zdjęć z zawodnikami po zakończeniu meczu',
      'Wygodny bezpłatny parking bezpośrednio przy hali'
    ],
    description:
      'Polska siatkówka w najlepszym wydaniu — emocjonujące wymiany, szybka gra i rodzinna atmosfera na trybunach w Zielonej Górze.'
  },
  {
    id: 'ev-20',
    title: 'Mazurski Półmaraton Przełajowy nad Jeziorem Ukiel',
    subtitle: 'Malownicza trasa brzegiem jeziora, nordic walking i piknik regeneracyjny',
    category: 'sport',
    dayOffset: sat3,
    time: '10:00',
    city: 'Olsztyn',
    voivodeship: 'Warmińsko-mazurskie',
    district: 'Jezioro Ukiel',
    venue: 'Centrum Żeglarsko-Sportowe Plaża Miejska (DEMO)',
    address: 'ul. Kapitańska 23, 10-804 Olsztyn',
    price: 0,
    priceMax: 89,
    isFree: true,
    forKids: true,
    featured: false,
    popularity: 83,
    createdDaysAgo: 12,
    image: 'assets/images/sport-marathon-2.jpg',
    organizer: 'Aktywne Warmia i Mazury (DEMO)',
    duration: '4 godz.',
    ageRating: 'Bez ograniczeń',
    tags: ['Półmaraton', 'Nordic walking', 'Wstęp wolny dla kibiców'],
    highlights: [
      'Bezpłatny wstęp na teren pikniku sportowego i zajęć rozciągających nad wodą',
      'Trasy na 5 km (nordic walking), 10 km oraz 21,097 km wokół jeziora',
      'Gorący posiłek regeneracyjny i strefa saun mobilnych na mecie'
    ],
    description:
      'Sportowy poranek nad jednym z najpiękniejszych miejskich jezior w Polsce — zarówno dla startujących zawodników, jak i kibicujących rodzin.'
  },

  // ===================== 5. FESTIWALE (5) =====================
  {
    id: 'ev-21',
    title: 'Lumina & Sound: Zimowy Festiwal Światła i Muzyki Miejskiej',
    subtitle: 'Trzy sceny muzyczne, kilkanaście instalacji świetlnych i nocna strefa kulinarna',
    category: 'festiwale',
    dayOffset: sat0,
    endOffset: sun0,
    time: '17:00',
    city: 'Poznań',
    voivodeship: 'Wielkopolskie',
    district: 'Łazarz / MTP',
    venue: 'Pawilony i Dziedziniec Targowy Iglica (DEMO)',
    address: 'ul. Głogowska 14, 60-734 Poznań',
    price: 139,
    priceMax: 239,
    isFree: false,
    forKids: true,
    featured: true,
    popularity: 99,
    createdDaysAgo: 1,
    image: 'assets/images/festival-sunset.jpg',
    organizer: 'Fundacja Festiwali Miejskich (DEMO)',
    duration: 'Dwudniowy (17:00 – 01:00)',
    ageRating: 'Bez ograniczeń (po 22:00 16+)',
    tags: ['Festiwal muzyczny', 'Instalacje świetlne', '3 sceny'],
    highlights: [
      'Ponad 18 wykonawców alternatywnych, elektronicznych i soulowych na 3 scenach pod dachem',
      'Zewnętrzny szlak wielkoformatowego mappingu 3D na fasadach pawilonów',
      'Rozbudowana strefa rzemieślniczej gastronomii i designu'
    ],
    description:
      'Flagowy dwudniowy festiwal miejski łączący koncerty w przestronnych halach z plenerową galerią światła i dźwięku w samym sercu Poznania.'
  },
  {
    id: 'ev-22',
    title: 'Jarmark Rzemiosła, Smaków i Iluminacji Staromiejskich',
    subtitle: 'Ponad 90 wystawców rzemiosła, regionalne wypieki, koncerty kolęd i karuzela wiedeńska',
    category: 'festiwale',
    dayOffset: 0,
    endOffset: 14,
    time: '12:00',
    city: 'Wrocław',
    voivodeship: 'Dolnośląskie',
    district: 'Stare Miasto',
    venue: 'Rynek i Plac Solny — Strefa Targowa (DEMO)',
    address: 'Rynek 1, 50-101 Wrocław',
    price: 0,
    priceMax: 0,
    isFree: true,
    forKids: true,
    featured: true,
    popularity: 96,
    createdDaysAgo: 3,
    image: 'assets/images/festival-market.jpg',
    organizer: 'Wrocławska Scena Plenerowa (DEMO)',
    duration: 'Codziennie 12:00 – 21:30',
    ageRating: 'Bez ograniczeń',
    tags: ['Darmowe', 'Jarmark miejski', 'Rzemiosło i kuchnia'],
    highlights: [
      'Całkowicie bezpłatny wstęp na wszystkie alejki targowe i koncerty plenerowe',
      'Wyselekcjonowana ceramika, szkło artystyczne i regionalne przetwory z Dolnego Śląska',
      'Wieczorne parady świetlne w piątki, soboty i niedziele o godz. 18:30'
    ],
    description:
      'Tętniące życiem święto rzemiosła, zapachów korzennych wypieków i tysiąca ciepłych światełek w historycznym sercu Wrocławia.'
  },
  {
    id: 'ev-23',
    title: 'Lubelski Festiwal Sztuk Ulicznych i Ognia „Żar Nocy”',
    subtitle: 'Teatry plenerowe, akrobacje powietrzne i nocne pokazy pirotechniki scenicznej',
    category: 'festiwale',
    dayOffset: sat1,
    endOffset: sun1,
    time: '18:00',
    city: 'Lublin',
    voivodeship: 'Lubelskie',
    district: 'Stare Miasto',
    venue: 'Błonia pod Zamkiem i Zaułki Starówki (DEMO)',
    address: 'ul. Zamkowa 9, 20-117 Lublin',
    price: 0,
    priceMax: 0,
    isFree: true,
    forKids: true,
    featured: false,
    popularity: 91,
    createdDaysAgo: 2,
    image: 'assets/images/festival-fireworks-2.jpg',
    organizer: 'Wschodnie Centrum Sztuki Ulicy (DEMO)',
    duration: '2 dni (18:00 – 22:30)',
    ageRating: 'Bez ograniczeń',
    tags: ['Darmowe', 'Teatr ognia', 'Widowisko plenerowe'],
    highlights: [
      'Spektakularny finał z muzyką na żywo u podnóża wzgórza zamkowego',
      'Pokazy kuglarstwa, slackline i akrobacji na szarfach',
      'Wstęp wolny na wszystkie pokazy w przestrzeni miejskiej'
    ],
    description:
      'Historyczne uliczki i błonia Lublina zamieniają się w wielką plenerową scenę dla artystów nowego cyrku, teatrów ruchu i mistrzów choreografii ognia.'
  },
  {
    id: 'ev-24',
    title: 'Portowy Festiwal Street Foodu i Rzemieślniczej Kawy',
    subtitle: '40 kuchni świata pod dachem historycznej hali nad Odrą + scena DJ vinyl set',
    category: 'festiwale',
    dayOffset: sat2,
    endOffset: sun2,
    time: '11:00',
    city: 'Szczecin',
    voivodeship: 'Zachodniopomorskie',
    district: 'Stare Miasto / Łasztownia',
    venue: 'Hala Nabrzeżna Łasztownia (DEMO)',
    address: 'ul. Wendy 14, 70-655 Szczecin',
    price: 0,
    priceMax: 0,
    isFree: true,
    forKids: true,
    featured: false,
    popularity: 85,
    createdDaysAgo: 7,
    image: 'assets/images/festival-lights.jpg',
    organizer: 'Szczeciński Szlak Kulinarny (DEMO)',
    duration: '11:00 – 21:00',
    ageRating: 'Bez ograniczeń',
    tags: ['Darmowe', 'Street food', 'Kawa specialty'],
    highlights: [
      'Wstęp bezpłatny — ogrzewana hala z widokiem na dźwigi portowe',
      'Mistrzostwa baristów latte art oraz degustacje palarni rzemieślniczych',
      'Kącik warsztatów kulinarnych dla najmłodszych'
    ],
    description:
      'Aromatyczny weekend nad Odrą pełen autorskiej kuchni ulicznej, rzemieślniczych wypieków, kawy specialty i winylowych setów muzycznych.'
  },
  {
    id: 'ev-25',
    title: 'Tatrzański Festiwal Folkloru Współczesnego i Elektroniki',
    subtitle: 'Spotkanie tradycyjnych instrumentów pasterskich z nowoczesną produkcją sceniczną',
    category: 'festiwale',
    dayOffset: sat4,
    time: '18:30',
    city: 'Zakopane',
    voivodeship: 'Małopolskie',
    district: 'Rówień Krupowa',
    venue: 'Namiot Koncertowy pod Giewontem (DEMO)',
    address: 'ul. Kościuszki 21, 34-500 Zakopane',
    price: 99,
    priceMax: 159,
    isFree: false,
    forKids: false,
    featured: false,
    popularity: 84,
    createdDaysAgo: 10,
    image: 'assets/images/festival-fireworks-1.jpg',
    organizer: 'Podhalańska Scena Fuzji (DEMO)',
    duration: '4 godz. 30 min',
    ageRating: '12+',
    tags: ['Etno-elektronika', 'Festiwal zimowy', 'Góry'],
    highlights: [
      'Pięć projektów łączących kwartety góralskie z muzyką elektroniczną i jazzem',
      'Ogrzewana hala namiotowa z panoramą Tatr ze strefy wejściowej',
      'Targi wzornictwa drewnianego i wełnianego z Podhala'
    ],
    description:
      'Świeże spojrzenie na kulturę górską — żywiołowe smyczki, białe głosy i głębokie syntezatorowe brzmienia pod jednym dachem.'
  },

  // ===================== 6. STAND-UP (5) =====================
  {
    id: 'ev-26',
    title: 'Gala Polskiego Stand-upu: „Bez Filtra — Nowy Program”',
    subtitle: 'Pięcioro czołowych komików na jednej scenie z premierowymi monologami sezonu',
    category: 'stand-up',
    dayOffset: 2,
    time: '20:00',
    city: 'Warszawa',
    voivodeship: 'Mazowieckie',
    district: 'Wola',
    venue: 'Scena Komediowa Browary Zachodnie (DEMO)',
    address: 'ul. Grzybowska 62, 00-844 Warszawa',
    price: 99,
    priceMax: 139,
    isFree: false,
    forKids: false,
    featured: true,
    popularity: 96,
    createdDaysAgo: 1,
    image: 'assets/images/standup-comedian.jpg',
    organizer: 'Polska Liga Stand-upu (DEMO)',
    duration: '2 godz. 15 min',
    ageRating: '18+',
    tags: ['Stand-up', '5 komików', 'Premierowy materiał'],
    highlights: [
      '100% nowego, niepublikowanego w sieci materiału komediowego',
      'Prowadzenie wieczoru z improwizowanym crowd-workiem z publicznością',
      'Układ klubowo-amfiteatralny z barem dostępnym przed spektaklem'
    ],
    description:
      'Intensywna dawka błyskotliwej obserwacji codzienności, autoironii i bezkompromisowego humoru podczas flagowej gali stand-upowej w Warszawie.'
  },
  {
    id: 'ev-27',
    title: 'Wieczór Improwizacji Komediowej „Wymyślone na Żywo”',
    subtitle: 'Spektakl tworzony w 100% na oczach widzów na podstawie haseł rzucanych z widowni',
    category: 'stand-up',
    dayOffset: 0,
    time: '20:15',
    city: 'Kraków',
    voivodeship: 'Małopolskie',
    district: 'Kazimierz',
    venue: 'Piwnica Komediowa Szeroka (DEMO)',
    address: 'ul. Szeroka 14, 31-053 Kraków',
    price: 49,
    priceMax: 59,
    isFree: false,
    forKids: false,
    featured: false,
    popularity: 87,
    createdDaysAgo: 3,
    image: 'assets/images/standup-mic.jpg',
    organizer: 'Krakowski Kolektyw Impro (DEMO)',
    duration: '1 godz. 40 min',
    ageRating: '16+',
    tags: ['Improwizacja', 'Klub na Kazimierzu', 'Interakcja'],
    highlights: [
      'Brak scenariusza — publiczność decyduje o miejscu akcji i bohaterach',
      'Akompaniament pianisty improwizującego piosenki w czasie rzeczywistym',
      'Niepowtarzalny klimat ceglanej piwnicy krakowskiego Kazimierza'
    ],
    description:
      'Wieczór, który wydarzy się dokładnie raz i nigdy się nie powtórzy — szybkie gry improwizacyjne, muzyczne skecze i salwy śmiechu.'
  },
  {
    id: 'ev-28',
    title: 'Trójmiejski Roast & Open-Mic: Pojedynek na Puenty',
    subtitle: 'Ośmioro komików w dynamicznym formacie 10-minutowych setów i finałowego pojedynku',
    category: 'stand-up',
    dayOffset: 5,
    time: '19:30',
    city: 'Gdynia',
    voivodeship: 'Pomorskie',
    district: 'Śródmieście / Skwer Kościuszki',
    venue: 'Klub Sceniczny Port (DEMO)',
    address: 'al. Jana Pawła II 9, 81-345 Gdynia',
    price: 45,
    priceMax: 55,
    isFree: false,
    forKids: false,
    featured: false,
    popularity: 81,
    createdDaysAgo: 5,
    image: 'assets/images/standup-comedian.jpg',
    organizer: 'Zatoka Komedii (DEMO)',
    duration: '2 godz.',
    ageRating: '18+',
    tags: ['Open-mic', 'Pojedynek komików', 'Głosowanie publiczności'],
    highlights: [
      'Publiczność wybiera zwycięzcę wieczoru za pomocą głośności oklasków',
      'Gościnny 25-minutowy występ doświadczonego headlinera na finał',
      'Lokalizacja tuż przy gdyńskim nabrzeżu'
    ],
    description:
      'Świeża energia trójmiejskiej sceny stand-upowej — szybkie tempo, różnorodne style komediowe i bezpośredni kontakt z widownią.'
  },
  {
    id: 'ev-29',
    title: 'Stand-up Solo: „Dorosłość w Wersji Demo” — Trasa Jesień/Zima',
    subtitle: 'Godzinny autorski program o kredytach, remontach, aplikacjach i współczesnych relacjach',
    category: 'stand-up',
    dayOffset: 13,
    time: '19:00',
    city: 'Kielce',
    voivodeship: 'Świętokrzyskie',
    district: 'Śródmieście',
    venue: 'Sala Widowiskowa Sienkiewicza (DEMO)',
    address: 'ul. Sienkiewicza 34, 25-507 Kielce',
    price: 69,
    priceMax: 85,
    isFree: false,
    forKids: false,
    featured: false,
    popularity: 78,
    createdDaysAgo: 9,
    image: 'assets/images/standup-mic.jpg',
    organizer: 'Agencja Trasa Komediowa (DEMO)',
    duration: '1 godz. 35 min (z supportem)',
    ageRating: '16+',
    tags: ['Program autorski', 'Stand-up solo', 'Support'],
    highlights: [
      'Celne i bezpretensjonalne spojrzenie na codzienne absurdy współczesnego życia',
      '20-minutowy występ otwierający młodego komika z regionu',
      'Numerowane miejsca siedzące na całej widowni'
    ],
    description:
      'Pełnowymiarowy wieczór autorskiego stand-upu, w którym każdy dorosły odnajdzie własne codzienne rozterki podane w przezabawnej formie.'
  },
  {
    id: 'ev-30',
    title: 'Wieczór Satyry i Kabaretu Literackiego „Z przymrużeniem oka”',
    subtitle: 'Inteligentny humor słowny, piosenka kabaretowa i skecze w klasycznym wydaniu',
    category: 'stand-up',
    dayOffset: 25,
    time: '18:30',
    city: 'Gorzów Wielkopolski',
    voivodeship: 'Lubuskie',
    district: 'Śródmieście / Filharmonia',
    venue: 'Sala Kameralna Nadwarciańska (DEMO)',
    address: 'ul. Dziewięciu Muz 6, 66-400 Gorzów Wielkopolski',
    price: 65,
    priceMax: 90,
    isFree: false,
    forKids: false,
    featured: false,
    popularity: 75,
    createdDaysAgo: 13,
    image: 'assets/images/standup-comedian.jpg',
    organizer: 'Lubuska Scena Rozrywki (DEMO)',
    duration: '1 godz. 50 min',
    ageRating: '13+',
    tags: ['Kabaret literacki', 'Piosenka satyryczna', 'Humor bez wulgaryzmów'],
    highlights: [
      'Elegancki wieczór satyryczny pozbawiony wulgaryzmów',
      'Zespół muzyczny grający na żywo na scenie',
      'Świetna propozycja na wyjście wielopokoleniowe'
    ],
    description:
      'Spotkanie z tradycją polskiego kabaretu literackiego odświeżoną o współczesne obserwacje obyczajowe.'
  },

  // ===================== 7. DLA DZIECI (5) =====================
  {
    id: 'ev-31',
    title: 'Wielkie Laboratorium Baniek, Światła i Eksperymentów',
    subtitle: 'Interaktywne widowisko naukowe i warsztaty rodzinne dla dzieci w wieku 4–12 lat',
    category: 'dla-dzieci',
    dayOffset: sun0,
    time: '11:30',
    city: 'Warszawa',
    voivodeship: 'Mazowieckie',
    district: 'Powiśle',
    venue: 'Rodzinne Centrum Odkryć Nadwiślańskich (DEMO)',
    address: 'ul. Wybrzeże Kościuszkowskie 18, 00-390 Warszawa',
    price: 45,
    priceMax: 65,
    isFree: false,
    forKids: true,
    featured: true,
    popularity: 94,
    createdDaysAgo: 2,
    image: 'assets/images/kids-bubbles.jpg',
    organizer: 'Akademia Młodych Odkrywców (DEMO)',
    duration: '1 godz. 45 min',
    ageRating: '4–12 lat + opiekunowie',
    tags: ['Dla dzieci', 'Eksperymenty naukowe', 'Warsztaty rodzinne'],
    highlights: [
      'Pokazy ciekłego azotu, gigantycznych baniek mydlanych i bezpiecznych wyładowań plazmowych',
      'Każde dziecko wykonuje własne doświadczenie przy stanowisku warsztatowym',
      'Bilet rodzinny 2+2 z rabatem w symulatorze rezerwacji'
    ],
    description:
      'Pełne kolorów, śmiechu i naukowych zachwytów niedzielne przedpołudnie, podczas którego fizyka i chemia zamieniają się w fascynującą przygodę dla całej rodziny.'
  },
  {
    id: 'ev-32',
    title: 'Bajkowy Lunapark Świateł i Karuzela Wiedeńska',
    subtitle: 'Rodzinny ogród iluminacji z muzycznymi opowieściami, grą terenową i gorącą czekoladą',
    category: 'dla-dzieci',
    dayOffset: sat0,
    endOffset: 20,
    time: '16:00',
    city: 'Kraków',
    voivodeship: 'Małopolskie',
    district: 'Podgórze',
    venue: 'Ogród Doświadczeń i Iluminacji Parkowej (DEMO)',
    address: 'al. Pokoju 66, 31-580 Kraków',
    price: 39,
    priceMax: 55,
    isFree: false,
    forKids: true,
    featured: false,
    popularity: 92,
    createdDaysAgo: 4,
    image: 'assets/images/kids-carousel.jpg',
    organizer: 'Krakowskie Ogrody Światła (DEMO)',
    duration: 'Spacer ok. 1 godz. 30 min',
    ageRating: 'Bez ograniczeń (dzieci do 3 lat 0 zł)',
    tags: ['Ogród świateł', 'Karuzela', 'Gra terenowa dla dzieci'],
    highlights: [
      'Ponad kilometr baśniowej ścieżki świetlnej z interaktywnymi instalacjami dźwiękowymi',
      'Bezpłatna książeczka z zagadkami terenowymi dla każdego dziecka na wejściu',
      'Dzieci poniżej 3. roku życia wchodzą bezpłatnie'
    ],
    description:
      'Magiczny wieczorny spacer wśród świetlnych rzeźb, wirującej karuzeli wiedeńskiej i dźwiękowych bajek ukrytych między alejkami parku.'
  },
  {
    id: 'ev-33',
    title: 'Musical Familijny „Zegar z Zaginionej Wieży”',
    subtitle: 'Rozśpiewane widowisko teatralne z lalkami wielkoformatowymi i orkiestrą na żywo',
    category: 'dla-dzieci',
    dayOffset: sat1,
    time: '12:00',
    city: 'Łódź',
    voivodeship: 'Łódzkie',
    district: 'Bałuty / Manufaktura',
    venue: 'Teatr Familijny Stara Przędzalnia (DEMO)',
    address: 'ul. Drewnowska 58, 91-002 Łódź',
    price: 55,
    priceMax: 75,
    isFree: false,
    forKids: true,
    featured: false,
    popularity: 86,
    createdDaysAgo: 6,
    image: 'assets/images/theater-spotlight.jpg',
    organizer: 'Scena Młodego Widza Łódź (DEMO)',
    duration: '1 godz. 20 min',
    ageRating: '5+',
    tags: ['Musical familijny', 'Teatr dla dzieci', 'Piosenki na żywo'],
    highlights: [
      'Barwne kostiumy, ruchoma scenografia zegarowa i chwytliwe piosenki',
      'Krótkie spotkanie z aktorami i lalkami scenicznymi po spektaklu',
      'Podwyższające poduszki na fotele dostępne dla najmłodszych widzów'
    ],
    description:
      'Mądra i pełna przygód historia o przyjaźni, odwadze i wartości wspólnie spędzanego czasu — przygotowana z rozmachem broadwayowskiego widowiska familijnego.'
  },
  {
    id: 'ev-34',
    title: 'Rodzinna Niedziela Twórcza: Budujemy Miasto Przyszłości z Klocków',
    subtitle: 'Otwarte bezpłatne warsztaty architektoniczno-konstrukcyjne i robotyki dla dzieci',
    category: 'dla-dzieci',
    dayOffset: sun1,
    time: '11:00',
    city: 'Bydgoszcz',
    voivodeship: 'Kujawsko-pomorskie',
    district: 'Śródmieście / Wyspa Młyńska',
    venue: 'Młyny Kultury i Nauki — Strefa Edukacji (DEMO)',
    address: 'ul. Mennica 10, 85-112 Bydgoszcz',
    price: 0,
    priceMax: 0,
    isFree: true,
    forKids: true,
    featured: false,
    popularity: 88,
    createdDaysAgo: 3,
    image: 'assets/images/kids-bubbles.jpg',
    organizer: 'Centrum Edukacji Kreatywnej (DEMO)',
    duration: '3 godz. (wejście dowolne 11:00–14:00)',
    ageRating: '4–13 lat',
    tags: ['Darmowe', 'Warsztaty kreatywne', 'Robotyka i architektura'],
    highlights: [
      'Wstęp całkowicie bezpłatny bez wcześniejszej rejestracji',
      ' Ponad 100 000 klocków konstrukcyjnych i strefa prostego programowania robotów'.trim(),
      'Kącik czytelniczy i kawiarnia dla rodziców tuż obok sali warsztatowej'
    ],
    description:
      'Twórcza rodzinna niedziela na Wyspie Młyńskiej, podczas której najmłodsi projektują mosty, zielone dachy i ruchome pojazdy przyszłości.'
  },
  {
    id: 'ev-35',
    title: 'Podróż przez Układ Słoneczny — Seans Familijny w Planetarium 360°',
    subtitle: 'Projekcja na pełnej kopule sferycznej z prowadzeniem astronoma na żywo',
    category: 'dla-dzieci',
    dayOffset: 18,
    time: '13:00',
    city: 'Olsztyn',
    voivodeship: 'Warmińsko-mazurskie',
    district: 'Stare Miasto',
    venue: 'Kopuła Astronomiczna Kopernik (DEMO)',
    address: 'al. Piłsudskiego 38, 10-450 Olsztyn',
    price: 28,
    priceMax: 38,
    isFree: false,
    forKids: true,
    featured: false,
    popularity: 84,
    createdDaysAgo: 8,
    image: 'assets/images/culture-immersive-2.jpg',
    organizer: 'Warmińskie Planetarium Edukacyjne (DEMO)',
    duration: '1 godz. 10 min',
    ageRating: '6+',
    tags: ['Planetarium', 'Kosmos dla dzieci', 'Projekcja 360°'],
    highlights: [
      'Wspólne wyszukiwanie gwiazdozbiorów zimowego nieba na kopule 360°',
      'Pokaz prawdziwych meteorytów po zakończeniu projekcji',
      ' przystępna narracja dostosowana do dzieci i dorosłych'.trim()
    ],
    description:
      'Kosmiczna wyprawa od pierścieni Saturna aż po odległe mgławice prowadzona na żywo przez popularyzatora astronomii.'
  },

  // ===================== 8. KULTURA (5) =====================
  {
    id: 'ev-36',
    title: 'Wystawa Immersyjna 360°: „Architektura Snów i Światła”',
    subtitle: 'Wielkoformatowe projekcje generatywne, dźwięk przestrzenny i lustrzana sala nieskończoności',
    category: 'kultura',
    dayOffset: 0,
    endOffset: 30,
    time: '10:00',
    city: 'Wrocław',
    voivodeship: 'Dolnośląskie',
    district: 'Nadodrze',
    venue: 'Centrum Sztuki Cyfrowej Zajezdnia Północ (DEMO)',
    address: 'ul. Łokietka 15, 50-243 Wrocław',
    price: 55,
    priceMax: 75,
    isFree: false,
    forKids: true,
    featured: true,
    popularity: 96,
    createdDaysAgo: 1,
    image: 'assets/images/culture-immersive-1.jpg',
    organizer: 'Instytut Sztuki Nowych Mediów (DEMO)',
    duration: 'Zwiedzanie ok. 75 min (wejścia co 30 min)',
    ageRating: 'Bez ograniczeń',
    tags: ['Wystawa immersyjna', 'Sztuka cyfrowa', 'Projekcje 360°'],
    highlights: [
      '1200 m² przestrzeni projekcyjnej reagującej na ruch zwiedzających',
      'Autorska ścieżka dźwiękowa skomponowana w systemie wielokanałowym',
      'Osobna strefa warsztatowa i sala lustrzana przyjazna rodzinom'
    ],
    description:
      'Nowoczesna wystawa immersyjna zanurzająca widza w ruchomych obrazach inspirowanych naturą, geometrią i architekturą światła.'
  },
  {
    id: 'ev-37',
    title: 'Wieczorne Oprowadzanie Kuratorskie: „Nowa Polska Abstrakcja”',
    subtitle: 'Spotkanie z artystami i kuratorami przy kieliszku bezalkoholowego cydru rzemieślniczego',
    category: 'kultura',
    dayOffset: 3,
    time: '18:30',
    city: 'Poznań',
    voivodeship: 'Wielkopolskie',
    district: 'Jeżyce',
    venue: 'Galeria Sztuki Współczesnej Stara Drukarnia (DEMO)',
    address: 'ul. Wawrzyniaka 19, 60-506 Poznań',
    price: 0,
    priceMax: 0,
    isFree: true,
    forKids: false,
    featured: false,
    popularity: 85,
    createdDaysAgo: 2,
    image: 'assets/images/culture-gallery-1.jpg',
    organizer: 'Fundacja Sztuki Jeżyce (DEMO)',
    duration: '1 godz. 30 min',
    ageRating: 'Bez ograniczeń',
    tags: ['Darmowe', 'Galeria sztuki', 'Oprowadzanie kuratorskie'],
    highlights: [
      'Wstęp wolny w ramach czwartkowych otwartych wieczorów ze sztuką',
      'Ponad 50 prac malarskich i rzeźbiarskich twórców młodego pokolenia',
      'Bezpośrednia rozmowa z autorami prezentowanych obiektów'
    ],
    description:
      'Kameralny wieczór w postindustrialnej przestrzeni dawnej drukarni na poznańskich Jeżycach poświęcony najnowszym nurtom polskiej sztuki współczesnej.'
  },
  {
    id: 'ev-38',
    title: 'Targi Polskiego Plakatu, Ilustracji i Ceramiki Autorskiej',
    subtitle: 'Ponad 110 niezależnych twórców, warsztaty sitodruku i strefa książki artystycznej',
    category: 'kultura',
    dayOffset: sun0,
    time: '11:00',
    city: 'Gdańsk',
    voivodeship: 'Pomorskie',
    district: 'Stocznia / Młode Miasto',
    venue: 'Hala Designu Żuraw Morski (DEMO)',
    address: 'ul. Elektryków 4, 80-863 Gdańsk',
    price: 15,
    priceMax: 20,
    isFree: false,
    forKids: true,
    featured: false,
    popularity: 90,
    createdDaysAgo: 3,
    image: 'assets/images/culture-gallery-2.jpg',
    organizer: ' Bałtyckie Targi Ilustracji (DEMO)'.trim(),
    duration: '11:00 – 19:00',
    ageRating: 'Bez ograniczeń (dzieci do 12 lat 0 zł)',
    tags: ['Design i plakat', 'Ceramika', 'Wydarzenie lokalne'],
    highlights: [
      'Bezpośrednie zakupy u polskich ilustratorów, grafików i ceramików',
      'Otwarte stanowisko sitodruku — odbij pamiątkową grafikę na własnej torbie',
      'Dzieci do 12. roku życia wchodzą bezpłatnie'
    ],
    description:
      'Inspirujące niedzielne spotkanie z polskim wzornictwem użytkowym, grafiką warsztatową i autorską ceramiką w industrialnych wnętrzach gdańskiej stoczni.'
  },
  {
    id: 'ev-39',
    title: 'Noc Muzeów Techniki i Rzemiosła: Zwiedzanie z Latarkami',
    subtitle: 'Bezpłatne wieczorne wejście do zabytkowych hal maszyn i pokaz pracy stuletniej kuźni',
    category: 'kultura',
    dayOffset: 9,
    time: '18:00',
    city: 'Szczecin',
    voivodeship: 'Zachodniopomorskie',
    district: 'Śródmieście',
    venue: 'Zajezdnia Dziedzictwa Techniki (DEMO)',
    address: 'ul. Niemierzyńska 18, 71-441 Szczecin',
    price: 0,
    priceMax: 0,
    isFree: true,
    forKids: true,
    featured: false,
    popularity: 83,
    createdDaysAgo: 6,
    image: 'assets/images/culture-immersive-2.jpg',
    organizer: 'Zachodniopomorski Szlak Techniki (DEMO)',
    duration: '18:00 – 22:00',
    ageRating: 'Bez ograniczeń',
    tags: ['Darmowe', 'Muzeum techniki', 'Zwiedzanie wieczorne'],
    highlights: [
      'Bezpłatny wstęp na wszystkie ekspozycje stałe i czasowe w godzinach 18:00–22:00',
      'Uruchomienie zabytkowych maszyn parowych i historycznych tramwajów',
      'Rodzinna ścieżka zagadek inżynieryjnych z drobnymi upominkami'
    ],
    description:
      'Niecodzienna okazja do odkrycia historii techniki i motoryzacji w nastrojowym wieczornym oświetleniu z przewodnikami-pasjonatami.'
  },
  {
    id: 'ev-40',
    title: 'Spotkanie Autorskie i Wystawa Fotografii „Miasta Środkowej Europy”',
    subtitle: 'Wernisaż reportażu architektonicznego połączony z dyskusją o przestrzeni miejskiej',
    category: 'kultura',
    dayOffset: 15,
    time: '18:00',
    city: 'Lublin',
    voivodeship: 'Lubelskie',
    district: 'Śródmieście / CSK',
    venue: 'Galeria Spotkań Miejskich (DEMO)',
    address: 'pl. Teatralny 2, 20-029 Lublin',
    price: 0,
    priceMax: 0,
    isFree: true,
    forKids: false,
    featured: false,
    popularity: 77,
    createdDaysAgo: 5,
    image: 'assets/images/culture-gallery-1.jpg',
    organizer: 'Lubelskie Forum Architektury (DEMO)',
    duration: '2 godz.',
    ageRating: 'Bez ograniczeń',
    tags: ['Darmowe', 'Fotografia', 'Wernisaż i debata'],
    highlights: [
      'Wstęp wolny na wernisaż oraz debatę urbanistyczną',
      'Wielkoformatowe odbitki analogowe prezentowane po raz pierwszy w Polsce',
      'Możliwość zakupu albumu fotograficznego z podpisem autora'
    ],
    description:
      'Wernisaż wystawy dokumentującej przemiany współczesnych polskich i środkowoeuropejskich miast oczami cenionych fotografów architektury.'
  }
];

const categoryMap = new Map(EVENT_CATEGORIES.map((c) => [c.id, c]));

const MAPPED_STAROGARD_EVENTS = RAW_STAROGARD_EVENTS.map((ev) => {
  const cat = categoryMap.get(ev.category);
  return {
    ...ev,
    endDate: ev.endDate || ev.date,
    categoryLabel: cat ? cat.name : ev.category,
    categoryAccent: cat ? cat.accent : '#FF4D6D',
    ticketUrl: `event.html?id=${encodeURIComponent(ev.id)}`,
    isDemo: false,
    isScraped: true
  };
});

const MAPPED_DEMO_EVENTS = RAW_DEMO_EVENTS.map((ev) => {
  const cat = categoryMap.get(ev.category);
  const startDate = buildDateFromOffset(ev.dayOffset);
  const endDate = ev.endOffset !== undefined ? buildDateFromOffset(ev.endOffset) : startDate;
  return {
    ...ev,
    date: startDate,
    endDate,
    categoryLabel: cat ? cat.name : ev.category,
    categoryAccent: cat ? cat.accent : '#FF4D6D',
    ticketUrl: `event.html?id=${encodeURIComponent(ev.id)}`,
    isDemo: true,
    isScraped: false
  };
});

export const EVENTS_DATA = [...MAPPED_STAROGARD_EVENTS, ...MAPPED_DEMO_EVENTS];

/**
 * Konfiguracja gotowa pod zewnętrzne REST API w kolejnej wersji (np. /api/v1/events).
 * Gdy API_CONFIG.endpoint jest pusty, aplikacja korzysta z lokalnego zbioru demonstracyjnego.
 */
export const API_CONFIG = {
  endpoint: '',
  isDemoMode: true
};

export async function loadEventsCatalog() {
  if (API_CONFIG.endpoint) {
    const response = await fetch(API_CONFIG.endpoint, {
      headers: { Accept: 'application/json' }
    });
    if (!response.ok) {
      throw new Error(`Błąd pobierania wydarzeń z API (${response.status})`);
    }
    return response.json();
  }
  return EVENTS_DATA;
}

export function getEventById(eventId) {
  return EVENTS_DATA.find((e) => e.id === eventId) || null;
}

export function getSimilarEvents(targetEvent, limit = 3) {
  if (!targetEvent) return [];
  return EVENTS_DATA.filter((e) => e.id !== targetEvent.id)
    .map((candidate) => {
      let score = 0;
      if (candidate.category === targetEvent.category) score += 5;
      if (candidate.city === targetEvent.city) score += 4;
      else if (candidate.voivodeship === targetEvent.voivodeship) score += 2;
      if (candidate.isFree === targetEvent.isFree) score += 1;
      return { candidate, score };
    })
    .sort((a, b) => b.score - a.score || a.candidate.date.localeCompare(b.candidate.date))
    .slice(0, limit)
    .map((item) => item.candidate);
}
