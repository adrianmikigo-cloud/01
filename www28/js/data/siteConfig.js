/**
 * ============================================================================
 *  PRECIZION2026 — PANEL KONFIGURACYJNY STRONY
 * ============================================================================
 *  Jedyny plik, który trzeba edytować, aby zaktualizować treść strony:
 *  nazwa, slogan, opis, linki do YouTube i social media, dane kontaktowe,
 *  kolory marki, widoczność sekcji, wyróżnione filmy, projekty i galeria.
 *
 *  Zasady:
 *   • Umieszczaj wyłącznie zweryfikowane, publiczne linki (patrz README).
 *   • Pozycje z `verified: false` NIE są wyświetlane na stronie — to miejsce
 *     na profile, które twórca potwierdzi w przyszłości.
 *   • Puste `apiKey` / `formEndpoint` oznaczają brak konfiguracji — strona
 *     działa wtedy w trybie awaryjnym (snapshot danych / tryb demo formularza)
 *     i wyraźnie to sygnalizuje.
 * ============================================================================
 */

export const siteConfig = {
  /* ---------------------------------------------------------------- META */
  meta: {
    lang: "pl",
    siteName: "PRECIZION2026",
    brandName: "PRECIZION",
    channelName: "PRECIZION music",
    /** Bazowy adres strony (GitHub Pages). Używany w canonical, OG i sitemap. */
    siteUrl: "https://adrianmikigo-cloud.github.io/01/www28/",
    title: "PRECIZION2026 — oficjalna strona twórcy · utwory, Shorts i projekty",
    description:
      "PRECIZION2026 — niezależny polski projekt muzyczny na YouTube. Najnowsze utwory, Shorts, galeria okładek, projekty i współprace oraz kontakt biznesowy.",
    ogImage: "assets/images/og-image.jpg",
    themeColor: "#070608",
  },

  /* ---------------------------------------------------------------- HERO */
  hero: {
    kicker: "Niezależny projekt muzyczny · YouTube",
    title: "PRECIZION2026",
    slogan: "Grawitacja słów. Precyzja emocji.",
    lead:
      "Utwory, w których każdy wers ma swoje miejsce — od „Grawitacji” po „Czarną dziurę”. Słuchaj, oglądaj i bądź na bieżąco z nowymi premierami.",
    primaryCta: { label: "OBEJRZYJ NAJNOWSZE FILMY", href: "#filmy" },
    secondaryCta: {
      label: "SUBSKRYBUJ NA YOUTUBE",
      href: "https://www.youtube.com/@PRECIZION2026?sub_confirmation=1",
      external: true,
    },
    /** Grafika dekoracyjna (wygenerowana — nie jest oficjalną okładką twórcy). */
    visual: "assets/images/hero-void.webp",
    visualFallback: "assets/images/hero-void.jpg",
    showLatestCard: true,
  },

  /* ------------------------------------------------------------- YOUTUBE */
  youtube: {
    channelId: "UCLDxRYylrh7JhQPiQlcoDlg",
    handle: "PRECIZION2026",
    channelUrl: "https://www.youtube.com/@PRECIZION2026",
    videosUrl: "https://www.youtube.com/@PRECIZION2026/videos",
    shortsUrl: "https://www.youtube.com/@PRECIZION2026/shorts",
    playlistsUrl: "https://www.youtube.com/@PRECIZION2026/playlists",
    subscribeUrl: "https://www.youtube.com/@PRECIZION2026?sub_confirmation=1",
    /** Playlista wszystkich publikacji kanału „PRECIZION - Te Pierwsze”. */
    featuredPlaylistId: "PLP6oD8rQv0To",
    featuredPlaylistName: "Te Pierwsze",
    /**
     * KLUCZ API (opcjonalnie). Wklej klucz YouTube Data API v3, aby strona
     * pobierała filmy, liczby wyświetleń i statystyki NA ŻYWO.
     * Bez klucza strona korzysta z migawki danych (js/data/videosSnapshot.js),
     * którą odświeżasz poleceniem:  npm run sync   (skrypt nie wymaga klucza).
     */
    apiKey: "",
    /** Oficjalna grafika kanału (avatar i baner z publicznego profilu YouTube). */
    avatarUrl:
      "https://yt3.ggpht.com/bW7sh-B2T61dip62W2eMGfW2swSwrHP6-ll0p7whgtH8bAsqpdQtnBqyC9SqfNWSZ99N6OjDcQ=s160-c-k-c0x00ffffff-no-rj",
    bannerUrl:
      "https://yt3.googleusercontent.com/9cVqX_GQwpxJodhMjAiuwgU8iuyDjpnFS_ZO3sgZz2jWS7Fr2Z_wFlzuI8JEZP1A3Y2YmkS2=w1138-fcrop64=1,00005a57ffffa5a8-k-c0xffffffff-no-nd-rj",
    /** ID filmów klasyfikowanych jako Shorts niezależnie od czasu trwania. */
    shortIds: ["d0ZU1f7oaNo"],
    /** Materiały krótsze niż tyle sekund traktowane jako Shorts (tryb API). */
    shortMaxSeconds: 65,
    embedParams: "autoplay=1&rel=0&modestbranding=1&playsinline=1",
  },

  /* --------------------------------------------------------------- STATS */
  /**
   * Statystyki kanału z publicznego profilu YouTube (stan na `snapshotDate`).
   * Przy ustawionym `youtube.apiKey` liczby są pobierane na żywo.
   */
  stats: {
    snapshotDate: "2026-12-01",
    subscribers: 54,
    views: 6520,
    videos: 30,
    shorts: 1,
    since: "2026-05-31",
    showSnapshotNote: true,
  },

  /* --------------------------------------------------------------- ABOUT */
  about: {
    kicker: "O twórcy",
    title: "PRECIZION to projekt o precyzji słowa i ciężarze emocji",
    paragraphs: [
      "PRECIZION (na YouTube: PRECIZION music, @PRECIZION2026) to niezależny polski projekt muzyczny. Premiera pierwszego utworu — „Grawitacji” — odbyła się 31 maja 2026 roku, a od tego czasu kanał regularnie powiększa się o nowe numery.",
      "W utworach przeważają polskie teksty o wewnętrznych stanach: pustce, chaosie, tęsknocie i sile słów. Charakterystyczne są krótkie, mocne tytuły — „Czarna dziura”, „W otchłani pustki”, „Radosny smutek”, „Trzy słowa” — oraz kontrast między ciemnym, refleksyjnym przekazem a energiczną formą.",
      "Kanał prowadzi także playlistę „Te Pierwsze”, która zbiera wszystkie dotychczasowe publikacje, a wśród utworów znajduje się współpraca „KATE & PRECIZION — adieu!”. Materiały opublikowane na kanale są oznaczone przez YouTube jako stworzone z pomocą AI — projekt otwarcie komunikuje sposób powstawania swojej muzyki.",
    ],
    highlights: [
      { label: "Regularne premiery", value: "nowe utwory niemal co tydzień" },
      { label: "Polskie teksty", value: "introspektywne, krótkie, mocne tytuły" },
      { label: "Współprace", value: "KATE × PRECIZION — „adieu!”" },
      { label: "Przejrzystość", value: "materiały oznaczone „Utworzone z AI”" },
    ],
    facts: [
      { label: "Start projektu", value: "31 maja 2026" },
      { label: "Kanał", value: "PRECIZION music" },
      { label: "Playlista", value: "Te Pierwsze · 30 publikacji" },
      { label: "Język", value: "polski" },
    ],
    visual: "assets/images/about-wave.webp",
    visualFallback: "assets/images/about-wave.jpg",
  },

  /* ------------------------------------------------------------ SEKCJE  */
  /** Ustaw `false`, aby ukryć sekcję (nawigacja aktualizuje się automatycznie). */
  sections: {
    hero: true,
    stats: true,
    about: true,
    videos: true,
    shorts: true,
    gallery: true,
    projects: true,
    social: true,
    contact: true,
  },

  /* -------------------------------------------------------------- NAV   */
  nav: [
    { id: "home", label: "Home" },
    { id: "o-mnie", label: "O mnie" },
    { id: "filmy", label: "Filmy" },
    { id: "shorts", label: "Shorts" },
    { id: "galeria", label: "Galeria" },
    { id: "projekty", label: "Projekty" },
    { id: "kontakt", label: "Kontakt" },
  ],

  /* ------------------------------------------------------------- VIDEOS */
  videos: {
    kicker: "Najnowsze filmy",
    title: "Najnowsze utwory",
    lead: "Wszystkie premiery w jednym miejscu. Kliknij miniaturę, aby odtworzyć utwór bezpośrednio na stronie.",
    initialCount: 9,
    pageSize: 6,
    /** ID utworów wyróżnionych (np. w karuzeli „Wybrane”). */
    featuredIds: ["IC96bMLj6Ow", "eumC0nHUt78", "OqJZ98zu6ZY", "CXDAZeso6_o", "WPPDPuiroLY", "MZpLX3_iogM"],
    showViews: true,
    showSort: true,
  },

  /* ------------------------------------------------------------- SHORTS */
  shorts: {
    kicker: "YouTube Shorts",
    title: "Shorts",
    lead: "Krótkie formy w pionowym formacie — odtwarzaj tutaj albo otwórz oryginał na YouTube.",
    linkLabel: "Zobacz wszystkie Shorts",
  },

  /* ------------------------------------------------------------ GALLERY */
  gallery: {
    kicker: "Galeria",
    title: "Okładki i multimedia",
    lead: "Wybrane oprawy wizualne utworów. Kliknij kafelek, aby odtworzyć materiał.",
    items: [
      { videoId: "IC96bMLj6Ow", title: "Grawitacja", caption: "Debiut · 31.05.2026", size: "large" },
      { videoId: "eumC0nHUt78", title: "adieu!", caption: "KATE × PRECIZION", size: "tall" },
      { videoId: "MZpLX3_iogM", title: "Czarna dziura", caption: "Utwór", size: "wide" },
      { videoId: "WPPDPuiroLY", title: "W otchłani pustki", caption: "Utwór", size: "normal" },
      { videoId: "OqJZ98zu6ZY", title: "Kanada", caption: "Utwór", size: "normal" },
      { videoId: "HmkUL_BIPa4", title: "Chaos! 2", caption: "Utwór", size: "wide" },
      { videoId: "CXDAZeso6_o", title: "Gdybym", caption: "Utwór", size: "normal" },
      { videoId: "aATIQIUlbnk", title: "Trzy słowa", caption: "Utwór", size: "normal" },
    ],
  },

  /* ------------------------------------------------------------ PROJECTS */
  projects: {
    kicker: "Projekty i współpraca",
    title: "Projekty, cykle i współprace",
    lead: "Najważniejsze realizacje kanału oraz sposoby, w jakie można nawiązać współpracę.",
    items: [
      {
        id: "te-pierwsze",
        type: "Playlista",
        title: "Te Pierwsze",
        description:
          "Oficjalna playlista zbierająca wszystkie publikacje kanału — od debiutanckiej „Grawitacji” po najnowsze premiery. Najlepszy punkt startowy dla nowych słuchaczy.",
        links: [
          { label: "Otwórz playlistę", href: "https://www.youtube.com/playlist?list=PLP6oD8rQv0To", external: true },
        ],
        videoIds: ["IC96bMLj6Ow", "eumC0nHUt78", "OqJZ98zu6ZY"],
      },
      {
        id: "grawitacja",
        type: "Cykl",
        title: "Grawitacja — część 1 i 2",
        description:
          "Dwuczęściowy cykl, który otworzył kanał. „Grawitacja” to najczęściej oglądany utwór PRECIZION na YouTube.",
        links: [
          { label: "Odsłuchaj cykl", href: "https://www.youtube.com/watch?v=IC96bMLj6Ow", external: true },
        ],
        videoIds: ["IC96bMLj6Ow", "ZK9-Y0hcpzU"],
      },
      {
        id: "kate-adieu",
        type: "Współpraca",
        title: "KATE × PRECIZION — „adieu!”",
        description:
          "Wspólny utwór z artystką KATE — druga najpopularniejsza publikacja kanału i pierwszy gościnny duet w projekcie.",
        links: [
          { label: "Posłuchaj „adieu!”", href: "https://www.youtube.com/watch?v=eumC0nHUt78", external: true },
        ],
        videoIds: ["eumC0nHUt78"],
      },
      {
        id: "intro-outro",
        type: "Rozdział",
        title: "Intro → Outro",
        description:
          "Short „Intro” i utwór „Outro” zamykają pierwszy rozdział projektu opublikowany 1 listopada 2026 roku.",
        links: [
          { label: "Zobacz Intro", href: "https://www.youtube.com/shorts/d0ZU1f7oaNo", external: true },
          { label: "Posłuchaj Outro", href: "https://www.youtube.com/watch?v=-kdGN4_SmQ4", external: true },
        ],
        videoIds: ["-kdGN4_SmQ4"],
      },
    ],
    collaboration: {
      title: "Możliwości współpracy",
      lead: "Zakres i warunki ustalane indywidualnie. Napisz, co planujesz — odpowiemy na każdym etapie.",
      options: [
        { title: "Feat i gościnne partie", description: "Wspólne nagrania, Featuringi i duety." },
        { title: "Produkcja i teksty", description: "Utwory na zamówienie, teksty w języku polskim." },
        { title: "Promocja i playlisty", description: "Umieszczanie utworów w playlistach i materiałach wideo." },
        { title: "Wizualizacje i teledyski", description: "Oprawy wizualne powstające wspólnie z muzyką." },
      ],
      ctaLabel: "KONTAKT",
      ctaHref: "#kontakt",
    },
  },

  /* ------------------------------------------------------------- SOCIAL */
  /**
   * Wyświetlane są TYLKO pozycje z `verified: true` i wypełnionym `url`.
   * Pozostałe to gotowe szablony — uzupełnij adres i zmień `verified` na `true`.
   */
  social: [
    {
      id: "youtube",
      name: "YouTube",
      handle: "@PRECIZION2026",
      url: "https://www.youtube.com/@PRECIZION2026",
      description: "Kanał główny — wszystkie utwory, playlisty i premiery.",
      verified: true,
      primary: true,
    },
    {
      id: "shorts",
      name: "YouTube Shorts",
      handle: "@PRECIZION2026/shorts",
      url: "https://www.youtube.com/@PRECIZION2026/shorts",
      description: "Krótkie formy w pionowym formacie.",
      verified: true,
    },
    {
      id: "playlist",
      name: "Playlista „Te Pierwsze”",
      handle: "youtube.com/playlist",
      url: "https://www.youtube.com/playlist?list=PLP6oD8rQv0To",
      description: "Wszystkie publikacje kanału w jednym odtwarzaniu.",
      verified: true,
    },
    { id: "instagram", name: "Instagram", handle: "", url: "", description: "", verified: false },
    { id: "tiktok", name: "TikTok", handle: "", url: "", description: "", verified: false },
    { id: "facebook", name: "Facebook", handle: "", url: "", description: "", verified: false },
    { id: "x", name: "X (Twitter)", handle: "", url: "", description: "", verified: false },
    { id: "twitch", name: "Twitch", handle: "", url: "", description: "", verified: false },
    { id: "discord", name: "Discord", handle: "", url: "", description: "", verified: false },
    { id: "spotify", name: "Spotify", handle: "", url: "", description: "", verified: false },
    { id: "soundcloud", name: "SoundCloud", handle: "", url: "", description: "", verified: false },
    { id: "email", name: "E-mail", handle: "", url: "", description: "", verified: false },
  ],
  socialSection: {
    kicker: "Social media",
    title: "Znajdź PRECIZION w sieci",
    lead: "Wyłącznie oficjalne, zweryfikowane profile. Nowe kanały pojawią się tutaj, gdy tylko zostaną potwierdzone.",
  },

  /* ------------------------------------------------------------ CONTACT */
  contact: {
    kicker: "Kontakt",
    title: "Napisz do PRECIZION",
    lead: "Współprace, featy, media i inne sprawy — wybierz temat i opisz krótko swój pomysł.",
    /**
     * Publicznie potwierdzony adres e-mail twórcy — pozostaw pusty, dopóki
     * nie zostanie oficjalnie podany. Pusty = sekcja adresu nie jest pokazywana.
     */
    email: "",
    /**
     * Endpoint formularza (np. Formspree / Getform / własny backend).
     * Pusty = tryb demo: formularz waliduje dane i pokazuje instrukcję podłączenia.
     */
    formEndpoint: "",
    topics: ["Współpraca / feat", "Media i wywiad", "Promocja i playlisty", "Inne"],
    consentLabel: "Zgadzam się na przetwarzanie danych w celu odpowiedzi na wiadomość.",
    unconfiguredNotice:
      "Formularz nie ma jeszcze podłączonego backendu. Uzupełnij `contact.formEndpoint` w pliku js/data/siteConfig.js (np. Formspree) albo użyj linków do YouTube poniżej.",
    successMessage: "Dziękujemy! Wiadomość została wysłana.",
    alternativeLabel: "Wolisz YouTube?",
    alternativeHref: "https://www.youtube.com/@PRECIZION2026",
    alternativeText: "Skomentuj dowolny utwór lub napisz na kanale",
  },

  /* -------------------------------------------------------------- BRAND */
  /** Kolory marki — nakładane na zmienne CSS przy starcie (domyślne w css/variables.css). */
  brand: {
    colors: {
      bg: "#070608",
      bgSoft: "#0d0c10",
      surface: "#121116",
      surface2: "#1a181e",
      line: "rgba(255,255,255,0.08)",
      text: "#f4f1ec",
      textMuted: "#a39d96",
      accent: "#ff5a1f",
      accentSoft: "#ffb15c",
      accentGlow: "rgba(255,90,31,0.35)",
    },
    radius: "16px",
    radiusSm: "10px",
  },

  /* ------------------------------------------------------------- FOOTER */
  footer: {
    note: "Strona fanowsko-oficjalna projektu PRECIZION. Wszystkie utwory i miniatury należą do ich autora i są osadzane z YouTube.",
    privacyHref: "polityka-prywatnosci.html",
    privacyLabel: "Polityka prywatności",
  },

  /* ---------------------------------------------------------- ANALYTICS */
  /** Np. { provider: "plausible", id: "precizion2026" } — domyślnie wyłączona. */
  analytics: { provider: "", id: "" },
};

export default siteConfig;
