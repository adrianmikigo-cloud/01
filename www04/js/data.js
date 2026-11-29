/* ==========================================================================
   ANNA MIKULEWICZ — CENTRALNY PLIK DANYCH (js/data.js)
   Wszystkie treści osobowe, umiejętności, oś czasu CV (DEMO), projekty,
   galeria fotografii, linki społecznościowe oraz dane kontaktowe znajdują się
   w tym jednym pliku — gotowe do szybkiej edycji bez ingerencji w HTML/CSS.
   ========================================================================== */

"use strict";

window.AM_DATA = {
  meta: {
    fullName: "Anna Mikulewicz",
    monogram: "AM",
    roleTagline: "Creative Vision · Digital Presence · Modern Workflow",
    statusText: "AVAILABLE FOR OPPORTUNITIES",
    cvUrl: "assets/Anna-Mikulewicz-CV-DEMO.pdf",
    cvFileName: "Anna-Mikulewicz-CV-DEMO.pdf",
    demoNotice:
      "Dane doświadczenia, wykształcenia, projektów oraz wskaźników mają charakter przykładowy (DEMO) i zostały przygotowane do łatwej podmiany w pliku js/data.js.",
  },

  themes: [
    {
      id: "dark",
      name: "Dark",
      desc: "Czarne tło, biała typografia",
      swatchBg: "#09090b",
      swatchAccent: "#dfc08f",
    },
    {
      id: "light",
      name: "Light",
      desc: "Białe tło, czarne napisy",
      swatchBg: "#fafafa",
      swatchAccent: "#18181b",
    },
    {
      id: "midnight",
      name: "Midnight Blue",
      desc: "Granat i jasne elementy",
      swatchBg: "#070e1c",
      swatchAccent: "#60a5fa",
    },
    {
      id: "warm",
      name: "Warm Minimal",
      desc: "Krem, beż i ciepła czerń",
      swatchBg: "#f5efe6",
      swatchAccent: "#9a5234",
    },
    {
      id: "electric",
      name: "Electric",
      desc: "Grafit z elektrycznym akcentem",
      swatchBg: "#0d0f13",
      swatchAccent: "#c8ff2e",
    },
  ],

  stats: [
    { value: 5, suffix: "+", label: "Obszarów kompetencji (DEMO)" },
    { value: 24, suffix: "+", label: "Zrealizowanych koncepcji (DEMO)" },
    { value: 100, suffix: "%", label: "Zaangażowania i terminowości" },
    { value: 5, suffix: "", label: "Motywów wizualnych portfolio" },
  ],

  about: {
    kicker: "01 / ABOUT ME",
    heading: "ESTETYKA, UWAŻNOŚĆ I NOWOCZESNE PODEJŚCIE DO PRACY",
    lead:
      "Nazywam się Anna Mikulewicz. Tworzę przemyślane projekty, spójną komunikację wizualną i uporządkowane procesy cyfrowe, w których minimalizm spotyka się z autentycznym charakterem.",
    paragraphs: [
      "W pracy stawiam na klarowność, wyczucie proporcji oraz partnerską komunikację. Lubię łączyć kreatywną koncepcję z praktyczną organizacją — od pierwszego pomysłu, przez dobór estetyki i treści, aż po dopracowany w detalach efekt końcowy.",
      "Poza światem cyfrowym inspiruje mnie naturalne światło, nadmorskie przestrzenie, fotografia lifestyle, ruch na świeżym powietrzu oraz praktyka uważności, która pomaga zachować spokój i precyzję w dynamicznych projektach.",
    ],
    pillars: [
      {
        icon: "fa-solid fa-compass-drafting",
        title: "Indywidualne podejście",
        text: "Każdy projekt traktuję jak osobną historię — dopasowaną do odbiorcy, tonu marki i realnego celu.",
      },
      {
        icon: "fa-solid fa-eye",
        title: "Wyczucie estetyki",
        text: "Minimalizm premium, czysta typografia, światło i dbałość o detale budujące profesjonalne pierwsze wrażenie.",
      },
      {
        icon: "fa-solid fa-bolt",
        title: "Cele i rozwój",
        text: "Poszukuję ambitnych wyzwań projektowych i współpracy z zespołami ceniącymi jakość, komunikację oraz nowoczesne narzędzia.",
      },
    ],
    interests: [
      "Visual Storytelling",
      "Fotografia naturalna",
      "Minimal Premium Design",
      "Digital Branding",
      "Mindfulness & Balance",
      "Nowe technologie",
    ],
  },

  skillCategories: [
    { id: "all", label: "Wszystkie" },
    { id: "professional", label: "Professional Skills" },
    { id: "technical", label: "Technical Skills" },
    { id: "creative", label: "Creative Skills" },
    { id: "communication", label: "Communication" },
    { id: "personal", label: "Personal Skills" },
    { id: "tools", label: "Tools & Software" },
  ],

  skills: [
    {
      category: "professional",
      categoryLabel: "Professional Skills",
      icon: "fa-solid fa-diagram-project",
      name: "Koordynacja Projektów",
      level: 90,
      note: "DEMO",
      description:
        "Planowanie harmonogramów, priorytetyzacja zadań i dbanie o płynny przebieg realizacji od briefu po wdrożenie.",
    },
    {
      category: "professional",
      categoryLabel: "Professional Skills",
      icon: "fa-solid fa-bullseye",
      name: "Strategia Wizerunkowa",
      level: 86,
      note: "DEMO",
      description:
        "Budowanie spójnego przekazu marki osobistej i firmowej w kanałach cyfrowych oraz materiałach prezentacyjnych.",
    },
    {
      category: "technical",
      categoryLabel: "Technical Skills",
      icon: "fa-solid fa-code",
      name: "HTML5 / CSS3 & Web Basics",
      level: 82,
      note: "DEMO",
      description:
        "Rozumienie nowoczesnej struktury stron WWW, responsywnych układów, dostępności i współpracy z developerami.",
    },
    {
      category: "technical",
      categoryLabel: "Technical Skills",
      icon: "fa-solid fa-chart-line",
      name: "Analityka & SEO Content",
      level: 80,
      note: "DEMO",
      description:
        "Optymalizacja treści pod wyszukiwarki, analiza zachowań odbiorców i wyciąganie wniosków z danych.",
    },
    {
      category: "creative",
      categoryLabel: "Creative Skills",
      icon: "fa-solid fa-camera-retro",
      name: "Art Direction & Fotografia",
      level: 92,
      note: "DEMO",
      description:
        "Tworzenie spójnych kadrów editorial/lifestyle, praca ze światłem naturalnym i budowanie nastroju wizualnego.",
    },
    {
      category: "creative",
      categoryLabel: "Creative Skills",
      icon: "fa-solid fa-pen-nib",
      name: "Typografia & Kompozycja UI",
      level: 88,
      note: "DEMO",
      description:
        "Projektowanie przejrzystych układów z wyraźną hierarchią nagłówków, kontrastem i oddechem między sekcjami.",
    },
    {
      category: "communication",
      categoryLabel: "Communication",
      icon: "fa-solid fa-comments",
      name: "Relacje z Klientem i Zespołem",
      level: 94,
      note: "DEMO",
      description:
        "Jasne formułowanie myśli, aktywne słuchanie, prowadzenie spotkań projektowych oraz prezentacji koncepcyjnych.",
    },
    {
      category: "communication",
      categoryLabel: "Communication",
      icon: "fa-solid fa-feather-pointed",
      name: "Copywriting & Redakcja",
      level: 89,
      note: "DEMO",
      description:
        "Pisanie lekkich, angażujących tekstów dopasowanych do charakteru marki, odbiorcy i medium publikacji.",
    },
    {
      category: "personal",
      categoryLabel: "Personal Skills",
      icon: "fa-solid fa-seedling",
      name: "Uważność i Odporność na Stres",
      level: 93,
      note: "DEMO",
      description:
        "Spokojne, konstruktywne podejście do zmian, umiejętność utrzymania skupienia i wysokiej kultury pracy.",
    },
    {
      category: "personal",
      categoryLabel: "Personal Skills",
      icon: "fa-solid fa-sparkles",
      name: "Samodzielność i Dokładność",
      level: 95,
      note: "DEMO",
      description:
        "Odpowiedzialność za powierzony obszar, inicjatywa w szukaniu usprawnień i dbałość o każdy detal.",
    },
    {
      category: "tools",
      categoryLabel: "Tools & Software",
      icon: "fa-brands fa-figma",
      name: "Figma · Canva Pro · Adobe CC",
      level: 88,
      note: "DEMO",
      description:
        "Przygotowywanie makiet, systemów wizualnych, prezentacji, kreacji social media oraz edycja fotografii.",
    },
    {
      category: "tools",
      categoryLabel: "Tools & Software",
      icon: "fa-solid fa-layer-group",
      name: "Notion · Slack · AI Workflows",
      level: 91,
      note: "DEMO",
      description:
        "Sprawne zarządzanie bazą wiedzy, dokumentacją projektową i wspomaganie pracy nowoczesnymi narzędziami AI.",
    },
  ],

  experience: [
    {
      period: "2024 — OBECNIE",
      role: "Creative & Digital Project Specialist",
      company: "Studio Projektowe Aurora",
      location: "Gdańsk / Hybrid · DEMO",
      isDemo: true,
      summary:
        "Prowadzenie projektów wizerunkowych i cyfrowych od etapu koncepcji kreatywnej po finalną publikację materiałów.",
      responsibilities: [
        "Koordynacja prac projektowych na styku designu, fotografii, contentu oraz wdrożeń webowych.",
        "Tworzenie spójnych koncepcji wizualnych w estetyce minimal premium i editorial.",
        "Bezpośrednia komunikacja z klientami, prezentowanie makiet oraz dbanie o harmonogramy.",
      ],
      achievements: [
        "Usprawnienie procesu akceptacji materiałów kreatywnych o 35% dzięki wdrożeniu ustrukturyzowanych tablic w Notion i Figmie (DEMO).",
        "Zrealizowanie 14 kompleksowych kampanii wizerunkowych z pełną satysfakcją klientów (DEMO).",
      ],
    },
    {
      period: "2022 — 2024",
      role: "Brand & Content Coordinator",
      company: "Forma Collective",
      location: "Trójmiasto / Remote · DEMO",
      isDemo: true,
      summary:
        "Rozwijanie identyfikacji komunikacyjnej marek lifestyle oraz nadzór nad jakością publikowanych materiałów cyfrowych.",
      responsibilities: [
        "Planowanie kalendarza wydawniczego, sesji zdjęciowych oraz materiałów wizerunkowych.",
        "Redagowanie treści na strony internetowe, landing page oraz kanały społecznościowe.",
        "Współpraca z grafikami, fotografami i zespołem technicznym.",
      ],
      achievements: [
        "Wzrost zaangażowania organicznego na prowadzonych profilach o 62% w skali roku (DEMO).",
        "Stworzenie szablonów prezentacji ofertowych skracających czas przygotowania propozycji o połowę (DEMO).",
      ],
    },
    {
      period: "2020 — 2022",
      role: "Junior Creative & Operations Assistant",
      company: "Nordic Concept Lab",
      location: "Polska · DEMO",
      isDemo: true,
      summary:
        "Wsparcie operacyjne i kreatywne zespołu projektowego przy realizacji kampanii cyfrowych i wydarzeń.",
      responsibilities: [
        "Przygotowywanie zestawień projektowych, moodboardów oraz dokumentacji dla klientów.",
        "Dbanie o spójność wizualną prezentacji oraz archiwizację zasobów marki.",
      ],
      achievements: [
        "Wyróżnienie wewnętrzne za wzorową organizację pracy i komunikację międzyzespołową (DEMO).",
      ],
    },
  ],

  education: [
    {
      period: "2018 — 2023",
      type: "Studia Wyższe · DEMO",
      title: "Komunikacja Wizerunkowa i Projektowanie Mediów",
      institution: "Uniwersytet [Nazwa Uczelni do uzupełnienia]",
      details:
        "Przykładowy wpis edukacyjny (DEMO) — specjalizacja z zakresu komunikacji wizualnej, brandingu oraz mediów cyfrowych.",
    },
    {
      period: "2024",
      type: "Certyfikat · DEMO",
      title: "UX / UI Foundations & Modern Design Systems",
      institution: "Design Practice Academy [DEMO]",
      details:
        "Projektowanie czytelnych interfejsów, praca z typografią, siatkami responsywnymi, dostępnością i komponentami w Figmie.",
    },
    {
      period: "2023",
      type: "Kurs Specjalistyczny · DEMO",
      title: "Agile Project Management & Digital Storytelling",
      institution: "Creative Workflow Institute [DEMO]",
      details:
        "Nowoczesne metodyki prowadzenia projektów kreatywnych, komunikacja w zespole rozproszonym i budowanie narracji marki.",
    },
  ],

  projects: [
    {
      id: "baltic-light",
      number: "01",
      title: "Baltic Golden Hour — Editorial Series",
      category: "Art Direction · Visual Storytelling · DEMO",
      image: "assets/photos/editorial-sunset.jpg",
      imageAlt: "Anna Mikulewicz na brzegu morza o zachodzie słońca — projekt editorial",
      description:
        "Autorska koncepcja wizerunkowa oparta na naturalnym świetle zachodu słońca, miękkiej palecie barw i minimalistycznej kompozycji kadrów nad Bałtykiem.",
      scope: ["Art Direction", "Koncepcja Wizualna", "Selekcja i Kolorystyka", "Storytelling"],
      deliverables: "Koncepcja serii 12 fotografii wizerunkowych + layout lookbooka online (dane przykładowe DEMO).",
      linkLabel: "Zobacz kartę projektu",
      externalUrl: "#contact",
    },
    {
      id: "noir-minimal",
      number: "02",
      title: "Monolith & Coast — Dark Editorial Identity",
      category: "Brand Aesthetics · Minimal Premium · DEMO",
      image: "assets/photos/editorial-driftwood.jpg",
      imageAlt: "Anna Mikulewicz w czarnej sukience na nadmorskim wybrzeżu — Dark Editorial",
      description:
        "Projekt identyfikacji wizualnej łączący surową, nadmorską przestrzeń z kontrastem czerni, wyrazistą typografią uppercase i spokojnym rytmem układu.",
      scope: ["Identyfikacja Wizualna", "Typografia Editorial", "Moodboard", "Kierunek Kreatywny"],
      deliverables: "Księga stylu, system typograficzny oraz szablony kart prezentacyjnych (dane przykładowe DEMO).",
      linkLabel: "Zobacz kartę projektu",
      externalUrl: "#contact",
    },
    {
      id: "wind-motion",
      number: "03",
      title: "Dune Motion — Kampania Wizerunkowa Digital",
      category: "Digital Campaign · Social & Web · DEMO",
      image: "assets/photos/editorial-dunes.jpg",
      imageAlt: "Artystyczny portret Anny Mikulewicz wśród wydm w złotym świetle",
      description:
        "Nowoczesna kampania cyfrowa zaprojektowana z myślą o pierwszym wrażeniu na urządzeniach mobilnych i ekranach panoramicznych — ruch, światło i autentyczność.",
      scope: ["Strategia Contentowa", "Projekt Landing Page", "Kreacje Social Media", "Copywriting"],
      deliverables: "Projekt sekcji Hero, zestaw formatów pionowych 4:5 oraz spójna narracja tekstowa (dane przykładowe DEMO).",
      linkLabel: "Zobacz kartę projektu",
      externalUrl: "#contact",
    },
    {
      id: "organic-balance",
      number: "04",
      title: "Mindful Form — Koncept Marki Lifestyle",
      category: "Concept & Strategy · UX Layout · DEMO",
      image: "assets/photos/editorial-stone.jpg",
      imageAlt: "Dłoń trzymająca naturalny kamień w kształcie serca na plaży — detal koncepcyjny",
      description:
        "Minimalistyczny projekt strony i komunikacji dla marki z obszaru wellbeing & slow life — oparty na naturalnych detalach, harmonii i przejrzystej architekturze informacji.",
      scope: ["Architektura Informacji", "UX Copywriting", "System Kolorów", "Prototyp"],
      deliverables: "Makieta one-page z pięcioma wariantami kolorystycznymi oraz przewodnik komunikacji (dane przykładowe DEMO).",
      linkLabel: "Zobacz kartę projektu",
      externalUrl: "#contact",
    },
  ],

  lookbook: [
    {
      src: "assets/photos/hero-portrait.jpg",
      alt: "Anna Mikulewicz — portret nad Bałtykiem w ciepłym świetle",
      caption: "Baltic Horizon · Natural Light Portrait",
      span: "bento-5",
    },
    {
      src: "assets/photos/about-mindfulness.jpg",
      alt: "Anna Mikulewicz podczas praktyki uważności w jasnym wnętrzu",
      caption: "Calm & Focus · Mindful Space",
      span: "bento-7",
    },
    {
      src: "assets/photos/about-magnolia.jpg",
      alt: "Anna Mikulewicz wśród kwitnących magnolii",
      caption: "Spring Magnolia · Editorial Frame",
      span: "bento-4",
    },
    {
      src: "assets/photos/editorial-meadow.jpg",
      alt: "Anna Mikulewicz na drewnianej ławce w słonecznym plenerze",
      caption: "Open Air · Minimal Lifestyle",
      span: "bento-4",
    },
    {
      src: "assets/photos/editorial-winter.jpg",
      alt: "Anna Mikulewicz w zimowym słońcu",
      caption: "Winter Sun · Pure Contrast",
      span: "bento-4",
    },
    {
      src: "assets/photos/editorial-forest.jpg",
      alt: "Anna Mikulewicz w wiosennym lesie brzozowym",
      caption: "Forest Light · Quiet Moment",
      span: "bento-6",
    },
    {
      src: "assets/photos/editorial-summer.jpg",
      alt: "Anna Mikulewicz — letni portret lifestyle",
      caption: "Summer Daylight · Candid Portrait",
      span: "bento-6",
    },
  ],

  socialLinks: [
    {
      platform: "LinkedIn",
      handle: "linkedin.com/in/anna-mikulewicz",
      description: "Profil zawodowy, sieć kontaktów i doświadczenie (DEMO)",
      icon: "fa-brands fa-linkedin-in",
      url: "https://www.linkedin.com/",
      badge: "PRO",
    },
    {
      platform: "GitHub",
      handle: "github.com/anna-mikulewicz",
      description: "Repozytoria, projekty webowe i eksperymenty cyfrowe (DEMO)",
      icon: "fa-brands fa-github",
      url: "https://github.com/",
      badge: "CODE",
    },
    {
      platform: "Instagram",
      handle: "@anna.mikulewicz",
      description: "Fotografia lifestyle, kadry editorial i codzienne inspiracje (DEMO)",
      icon: "fa-brands fa-instagram",
      url: "https://www.instagram.com/",
      badge: "VISUAL",
    },
    {
      platform: "Facebook",
      handle: "fb.com/anna.mikulewicz",
      description: "Bezpośredni kontakt społecznościowy i aktualności (DEMO)",
      icon: "fa-brands fa-facebook-f",
      url: "https://www.facebook.com/",
      badge: "SOCIAL",
    },
    {
      platform: "TikTok",
      handle: "@anna.mikulewicz",
      description: "Krótkie formy wideo, kulisy projektów i estetyka dnia (DEMO)",
      icon: "fa-brands fa-tiktok",
      url: "https://www.tiktok.com/",
      badge: "VIDEO",
    },
    {
      platform: "YouTube",
      handle: "youtube.com/@annamikulewicz",
      description: "Materiały wideo, prezentacje i dłuższe formaty (DEMO)",
      icon: "fa-brands fa-youtube",
      url: "https://www.youtube.com/",
      badge: "CHANNEL",
    },
    {
      platform: "E-mail",
      handle: "kontakt@annamikulewicz.pl",
      description: "Napisz bezpośrednio lub kliknij, aby otworzyć wiadomość (DEMO)",
      icon: "fa-regular fa-envelope",
      url: "mailto:kontakt@annamikulewicz.pl",
      badge: "DIRECT",
    },
    {
      platform: "Inne profile / Behance",
      handle: "behance.net/annamikulewicz",
      description: "Dodatkowe portfolio wizualne, moodboardy i kolekcje (DEMO)",
      icon: "fa-brands fa-behance",
      url: "https://www.behance.net/",
      badge: "PORTFOLIO",
    },
  ],

  contact: {
    email: "kontakt@annamikulewicz.pl",
    phone: "+48 500 000 000",
    phoneHref: "+48500000000",
    location: "Polska · Trójmiasto / Praca zdalna i hybrydowa",
    responseNote: "Odpowiadam zazwyczaj w ciągu 24 godzin w dni robocze.",
    /* Wpisz tutaj adres endpointu (np. Formspree / Web3Forms), aby włączyć bezpośrednią wysyłkę HTTP POST.
       Gdy pole jest puste (""), formularz po walidacji działa uczciwie bez udawania wysyłki na serwer:
       przygotowuje gotową wiadomość do otwarcia w kliencie pocztowym (mailto:) lub skopiowania jednym kliknięciem. */
    formEndpoint: "",
  },
};
