/* ==========================================================================
   ANNA MIKULEWICZ — EKSPOZYCJA FOTOGRAFICZNA I PRZESTRZEŃ UWAŻNOŚCI
   Centralna baza treści i ekspozycji zdjęć (www07/js/data.js)
   - Mocno wyeksponowane, przesłane fotografie na stronie głównej (0 grafik AI)
   - Pełnoekranowa scena Hero (5 panoram 3-kadrowych) + interaktywna wstęga 7 zdjęć
   - 5 palet galeryjnych, 3 tryby ekspozycji zdjęć i wybór koncepcji na dole
   ========================================================================== */

"use strict";

window.AM_SPACE_DATA = {
  meta: {
    name: "Anna Mikulewicz",
    brandSubtitle: "Psychologia · Spotkania · Natura · Joga i Ciało",
    location: "Polska · Spotkania stacjonarne, plenerowe i online",
    guidePdf: "assets/Anna-Mikulewicz-Przewodnik-Uwaznosci-DEMO.pdf",
    demoNote:
      "Wersja fotograficzno-wystawowa z pełnoekranową ekspozycją przesłanych zdjęć na stronie głównej i wyborem koncepcji na dole.",
  },

  themes: [
    {
      id: "gallery-dark",
      name: "Ciemnia Galeryjna",
      desc: "Aksamitna czerń ekspozycyjna wydobywająca głębię fotografii",
      bg: "#0d100f",
      accent: "#a6cbb7",
      warm: "#ddb084",
    },
    {
      id: "ivory-museum",
      name: "Muzealne Passe-Partout",
      desc: "Jasna galeryjna kość słoniowa i botaniczna zieleń",
      bg: "#f6f3ee",
      accent: "#274f40",
      warm: "#a86144",
    },
    {
      id: "amber-film",
      name: "Analogowy Bursztyn",
      desc: "Ciepły brąz kliszy analogowej i złocisty bursztyn",
      bg: "#14110f",
      accent: "#deb07c",
      warm: "#9ec0a9",
    },
    {
      id: "nordic-mist",
      name: "Bałtyckie Światło",
      desc: "Nadmorska mgła, stalowy błękit i piasek wydm",
      bg: "#eff4f6",
      accent: "#1f4d63",
      warm: "#b07848",
    },
    {
      id: "botanical-linen",
      name: "Naturalny Len",
      desc: "Ciepły organiczny pergamin, oliwkowa szałwia i terakota",
      bg: "#f5efe5",
      accent: "#3f5d47",
      warm: "#a6573b",
    },
  ],

  layouts: [
    {
      id: "cinema",
      name: "Panorama Pełnoekranowa",
      desc: "Pełnoekranowa ekspozycja 3 kadrów 100svh i plakaty fotograficzne",
      icon: "fa-solid fa-film",
    },
    {
      id: "cover",
      name: "Okładka Magazynu",
      desc: "Wielkoformatowy portret okładkowy z ramami passe-partout",
      icon: "fa-solid fa-book-open",
    },
    {
      id: "exhibition",
      name: "Ściana Galeryjna",
      desc: "Bezramkowa ekspozycja fotografii od krawędzi do krawędzi",
      icon: "fa-solid fa-images",
    },
  ],

  transitions: [
    {
      id: "cinema-fade",
      name: "Przenikanie Kinowe",
      desc: "Płynne wyłonienie światła z powolnym oddechem skali",
    },
    {
      id: "curtain",
      name: "Kurtyna Galeryjna",
      desc: "Odsłanianie fotografii przez maskę clip-path",
    },
    {
      id: "ken-burns",
      name: "Żywy Kadr",
      desc: "Subtelny, organiczny ruch kamery na fotografiach",
    },
  ],

  /* 5 pełnoekranowych scen fotograficznych na stronie głównej (każda z 3 kadrów pełnej wysokości) */
  heroScenes: [
    {
      id: "scene-sea",
      index: "01",
      tag: "NADMORSKA OBECNOŚĆ · ODDECH",
      titleMain: "Przestrzeń, w której obraz, oddech i rozmowa",
      titleItalic: "przywracają wewnętrzny spokój",
      subtitle:
        "Psychologia wspierająca, uważne spotkania 1:1, spacery w naturze oraz łagodna joga powięziowa — w rytmie bliskim ciału i przyrodzie.",
      leftPhoto: "assets/photos/sunset-grounding.jpg",
      leftAlt: "Spacer boso brzegiem Bałtyku o zachodzie słońca",
      centerPhoto: "assets/photos/coastal-portrait.jpg",
      centerAlt: "Anna Mikulewicz — naturalny portret na nadmorskiej plaży",
      rightPhoto: "assets/photos/dune-breath.jpg",
      rightAlt: "Anna Mikulewicz wśród nadmorskich wydm i traw",
      thumb: "assets/photos/coastal-portrait.jpg",
      thumbLabel: "Brzeg morza",
    },
    {
      id: "scene-forest",
      index: "02",
      tag: "SHINRIN-YOKU · EKOPSYCHOLOGIA",
      titleMain: "Zanurzenie w zieleni lasu i łąki,",
      titleItalic: "gdzie układ nerwowy odpoczywa",
      subtitle:
        "Kąpiele leśne, spacery rozwojowe Walk & Talk i uważny kontakt z przyrodą, który naturalnie wycisza przebodźcowany umysł.",
      leftPhoto: "assets/photos/forest-bench.jpg",
      leftAlt: "Chwila ciszy na drewnianej ławce na skraju lasu",
      centerPhoto: "assets/photos/forest-bathing.jpg",
      centerAlt: "Anna Mikulewicz podczas kąpieli leśnej wśród drzew",
      rightPhoto: "assets/photos/meadow-reflection.jpg",
      rightAlt: "Odpoczynek pośród zielonej łąki",
      thumb: "assets/photos/forest-bathing.jpg",
      thumbLabel: "Las i łąka",
    },
    {
      id: "scene-yoga",
      index: "03",
      tag: "ŁAGODNA JOGA · MEDYTACJA · CIAŁO",
      titleMain: "Powrót do czucia ciała poprzez",
      titleItalic: "łagodny ruch, oddech i ciszę",
      subtitle:
        "Joga powięziowa i regeneracyjna przy świetle świec, świadoma praca z przeponą oraz uwalnianie napięć nagromadzonych w barkach i klatce piersiowej.",
      leftPhoto: "assets/photos/yoga-mudra-close.jpg",
      leftAlt: "Dłonie złożone w geście uważności przy sercu",
      centerPhoto: "assets/photos/yoga-meditation.jpg",
      centerAlt: "Anna Mikulewicz podczas medytacji i praktyki jogi",
      rightPhoto: "assets/photos/seaside-balance.jpg",
      rightAlt: "Równowaga i lekkość ruchu na plaży",
      thumb: "assets/photos/yoga-meditation.jpg",
      thumbLabel: "Joga i cisza",
    },
    {
      id: "scene-talk",
      index: "04",
      tag: "PSYCHOLOGIA · SPOTKANIA 1:1 · CZUŁOŚĆ",
      titleMain: "Bezpieczna rozmowa, w której",
      titleItalic: "nie musisz niczego udowadniać",
      subtitle:
        "Indywidualne spotkania wspierające, praca z emocjami, wewnętrznym krytykiem i samowspółczuciem w atmosferze autentycznej życzliwości.",
      leftPhoto: "assets/photos/heart-stone.jpg",
      leftAlt: "Naturalny kamień w kształcie serca na otwartej dłoni",
      centerPhoto: "assets/photos/tea-conversation.jpg",
      centerAlt: "Anna Mikulewicz przy ciepłej filiżance naparu",
      rightPhoto: "assets/photos/mindful-joy.jpg",
      rightAlt: "Ciepły uśmiech i uważne celebrowanie chwili",
      thumb: "assets/photos/tea-conversation.jpg",
      thumbLabel: "Rozmowa 1:1",
    },
    {
      id: "scene-seasons",
      index: "05",
      tag: "CZTERY PORY ROKU · KRĘGI I WARSZTATY",
      titleMain: "Życie w zgodzie z własną cyklicznością",
      titleItalic: "od wiosennego rozkwitu po zimową ciszę",
      subtitle:
        "Kameralne kręgi kobiet, sezonowe warsztaty uważności i spacery, które uczą szacunku do własnych granic oraz naturalnego rytmu energii.",
      leftPhoto: "assets/photos/magnolia-bloom.jpg",
      leftAlt: "Anna Mikulewicz przy kwitnącej magnolii",
      centerPhoto: "assets/photos/cherry-blossom-walk.jpg",
      centerAlt: "Wiosenny spacer wśród kwitnących drzew",
      rightPhoto: "assets/photos/winter-stillness.jpg",
      rightAlt: "Spokojny spacer w słonecznym zimowym lesie",
      thumb: "assets/photos/magnolia-bloom.jpg",
      thumbLabel: "Pory roku",
    },
  ],

  /* 7 wielkoformatowych kart akordeonu wizualnego tuż pod Hero */
  visualStrip: [
    {
      photo: "assets/photos/coastal-portrait.jpg",
      alt: "Anna Mikulewicz nad morzem",
      kicker: "01 · OBECNOŚĆ",
      title: "Spotkania indywidualne",
      caption: "Uważna rozmowa 1:1 w gabinecie, online lub nad wodą",
      target: "#sessions",
    },
    {
      photo: "assets/photos/yoga-meditation.jpg",
      alt: "Medytacja i joga przy świecach",
      kicker: "02 · JOGA I ODDECH",
      title: "Praktyka na macie",
      caption: "Łagodna joga powięziowa, mudra i praca z nerwem błędnym",
      target: "#practices",
    },
    {
      photo: "assets/photos/forest-bathing.jpg",
      alt: "Kąpiel leśna Shinrin-yoku",
      kicker: "03 · LAS",
      title: "Kąpiele leśne",
      caption: "Zmysłowe zanurzenie wśród drzew i kojącej zieleni",
      target: "#sessions",
    },
    {
      photo: "assets/photos/forest-bench.jpg",
      alt: "Odpoczynek na ławce na skraju lasu",
      kicker: "04 · PRZESTRZEŃ",
      title: "Zatrzymanie w naturze",
      caption: "Szeroki oddech pod otwartym niebem z dala od pośpiechu",
      target: "#journal",
    },
    {
      photo: "assets/photos/magnolia-bloom.jpg",
      alt: "Kwitnąca magnolia",
      kicker: "05 · ROZKWIT",
      title: "Kręgi i warsztaty",
      caption: "Kameralne spotkania pełne życzliwości i uważnego słuchania",
      target: "#sessions",
    },
    {
      photo: "assets/photos/dune-breath.jpg",
      alt: "Nadmorskie wydmy",
      kicker: "06 · REGULACJA",
      title: "Plenery oddechowe",
      caption: "Uziemienie, wiatr i powrót do równowagi somatycznej",
      target: "#practices",
    },
    {
      photo: "assets/photos/heart-stone.jpg",
      alt: "Kamień w kształcie serca na dłoni",
      kicker: "07 · CZUŁOŚĆ",
      title: "Samowspółczucie",
      caption: "Psychologia łagodności wobec siebie i własnych emocji",
      target: "#pillars",
    },
  ],

  contentVariants: [
    {
      id: "psychologia",
      shortLabel: "I. Psychologia i Bliskość",
      badge: "PRZESTRZEŃ ROZMOWY, UWAŻNOŚCI I REGULACJI EMOCJI",
      titleMain: "Miejsce, w którym możesz",
      titleItalic: "odetchnąć i usłyszeć siebie",
      lead:
        "Łączę wiedzę psychologiczną, uważną rozmowę, pracę z układem nerwowym oraz łagodne praktyki ciała i kontaktu z naturą. Bez pośpiechu, bez oceniania i bez gotowych schematów — w tempie, które służy Twojej wewnętrznej równowadze.",
      quote:
        "„Prawdziwa zmiana zaczyna się nie wtedy, gdy zmuszamy się do działania, lecz wtedy, gdy czujemy się wystarczająco bezpiecznie, by się zatrzymać.”",
      primaryCta: "Umów rozmowę lub spotkanie",
      secondaryCta: "Poznaj praktyki i ćwiczenia",
      heroMainPhoto: "assets/photos/coastal-portrait.jpg",
      heroMainAlt: "Anna Mikulewicz — spokojny portret na plaży o zmierzchu",
      heroMainCaption: "Uważna obecność · Bezpieczna relacja",
      heroDetailPhoto: "assets/photos/tea-conversation.jpg",
      heroDetailAlt: "Anna Mikulewicz z filiżanką ciepłego napoju podczas rozmowy",
      heroDetailCaption: "Spotkania 1:1 w atmosferze ciepła",
      heroThirdPhoto: "assets/photos/heart-stone-close.jpg",
      heroThirdAlt: "Kamień w kształcie serca na otwartej dłoni",
      aboutHeading: "Bliskość, psychologia codzienności i czuła praca z emocjami",
      aboutBody: [
        "Wierzę, że człowiek nie składa się wyłącznie z myśli i listy zadań do wykonania. Nasze emocje żyją w oddechu, w napięciu ramion, w jakości snu i w tym, czy potrafimy pobyć ze sobą w ciszy przez kilka minut bez sięgania po bodźce.",
        "Dlatego w mojej przestrzeni łączę perspektywę psychologiczną z doświadczeniem ciała i przyrody. Spotykamy się przy ciepłej herbacie, na spacerze wśród drzew, na macie podczas łagodnej jogi lub w kameralnym kręgu, w którym każde słowo ma swoje miejsce."
      ],
      aboutHighlights: [
        "Empatyczny dialog oparty na psychologii uważności i samowspółczucia",
        "Łagodna regulacja układu nerwowego i redukcja przewlekłego napięcia",
        "Praktyczne narzędzia oddechowe i somatyczne do stosowania na co dzień"
      ]
    },
    {
      id: "natura",
      shortLabel: "II. Natura i Ekopsychologia",
      badge: "EKOPSYCHOLOGIA · SPACERY UWAŻNOŚCI · KĄPIELE LEŚNE",
      titleMain: "Powrót do spokoju",
      titleItalic: "w naturalnym rytmie przyrody",
      lead:
        "Las, szum fal, przestrzeń łąki i światło pór roku to najstarsze środowisko regulacji ludzkiego układu nerwowego. Zapraszam Cię na spotkania plenerowe, spacery psychologiczne Walk & Talk oraz warsztaty uważności w naturze.",
      quote:
        "„W naturze nic nie kwitnie przez cały rok. Pozwól również sobie na czas wzrostu, czas owocowania i czas cichej regeneracji.”",
      primaryCta: "Zobacz spacery i plenery",
      secondaryCta: "Czytaj dziennik natury",
      heroMainPhoto: "assets/photos/forest-bathing.jpg",
      heroMainAlt: "Anna Mikulewicz siedząca na leśnej ścieżce w promieniach słońca",
      heroMainCaption: "Shinrin-yoku · Ukojenie wśród drzew",
      heroDetailPhoto: "assets/photos/meadow-reflection.jpg",
      heroDetailAlt: "Anna Mikulewicz na drewnianej ławce wśród zielonej łąki",
      heroDetailCaption: "Przestrzeń oddechu i szerokiego horyzontu",
      heroThirdPhoto: "assets/photos/dune-breath.jpg",
      heroThirdAlt: "Anna Mikulewicz wśród nadmorskich traw i wydm",
      aboutHeading: "Dlaczego zabieram rozmowę i uważność pod otwarte niebo?",
      aboutBody: [
        "Współczesne przebodźcowanie zamyka naszą uwagę w czterech ścianach i małych ekranach. Kiedy wychodzimy do lasu, parku czy nad brzeg morza, wzrok naturalnie odpoczywa na szerokim horyzoncie, a oddech pogłębia się bez wysiłku.",
        "Podczas spotkań w plenerze ruch kroków pomaga uporządkować myśli, które w gabinecie bywają trudne do wypowiedzenia. Natura staje się cichym współtowarzyszem procesu — uczy cierpliwości, uziemienia i akceptacji zmienności."
      ],
      aboutHighlights: [
        "Spacery psychologiczne Walk & Talk w parkach, lasach i nad wodą",
        "Praktyki zmysłowego zakorzenienia inspirowane japońskim Shinrin-yoku",
        "Sezonowe warsztaty wyjazdowe: wydmy, las i poranny oddech nad Bałtykiem"
      ]
    },
    {
      id: "cialo",
      shortLabel: "III. Joga, Oddech i Kręgi",
      badge: "JOGA POWIĘZIOWA · RUCH SOMATYCZNY · KRĘGI UWAŻNOŚCI",
      titleMain: "Rozluźnij ciało,",
      titleItalic: "aby umysł odzyskał przejrzystość",
      lead:
        "Łagodna joga bez rywalizacji, świadomy oddech przeponowy, ćwiczenia uziemiające i kameralne spotkania w kręgu. Praktyki stworzone dla osób zmęczonych presją, szukających miękkości, siły i życzliwego kontaktu z własnym ciałem.",
      quote:
        "„Nie praktykujemy po to, by dotknąć palcami podłogi — praktykujemy po to, by poczuć, co dzieje się w nas po drodze.”",
      primaryCta: "Rozpocznij praktykę oddechu",
      secondaryCta: "Sprawdź zajęcia i kręgi",
      heroMainPhoto: "assets/photos/yoga-meditation.jpg",
      heroMainAlt: "Anna Mikulewicz w pozycji medytacyjnej z dłońmi przy sercu",
      heroMainCaption: "Joga łagodna · Medytacja i oddech",
      heroDetailPhoto: "assets/photos/sunset-barefoot-detail.jpg",
      heroDetailAlt: "Stopy na ciepłym piasku o zachodzie słońca nad morzem",
      heroDetailCaption: "Somatyczne uziemienie i lekkość ruchu",
      heroThirdPhoto: "assets/photos/magnolia-bloom.jpg",
      heroThirdAlt: "Anna Mikulewicz wśród kwitnących magnolii",
      aboutHeading: "Praca z ciałem, w której nie musisz niczego udowadniać",
      aboutBody: [
        "Ciało zapisuje każdy pośpiech, niewypowiedzianą złość i długotrwały stres — w zaciśniętej żuchwie, uniesionych barkach czy płytkim oddechu. Zamiast forsować organizm kolejnym reżimem treningowym, proponuję ruch oparty na ciekawości i łagodności.",
        "Na zajęciach łączymy powolne sekwencje jogi powięziowej, ćwiczenia somatyczne uwalniające napięcie z klatki piersiowej i bioder oraz techniki oddechowe, które przywracają poczucie osadzenia we własnym ciele."
      ],
      aboutHighlights: [
        "Kameralne sesje łagodnej jogi, rozciągania powięziowego i relaksacji",
        "Ćwiczenia oddechowe wspierające nerw błędny i spokojny sen",
        "Wieczorne kręgi uważności, wdzięczności i głębokiego odpoczynku"
      ]
    }
  ],

  stats: [
    { value: 4, suffix: "", label: "Holistyczne filary: psychologia, spotkania, natura i ruch" },
    { value: 8, suffix: "", label: "Praktyk jogi, oddechu i ćwiczeń gotowych do wypróbowania" },
    { value: 8, suffix: "", label: "Autorskich artykułów w Dzienniku Uważności" },
    { value: 100, suffix: "%", label: "Kameralnej atmosfery, autentyczności i uważnej obecności" }
  ],

  aboutPhotos: {
    primary: "assets/photos/magnolia-bloom.jpg",
    primaryAlt: "Anna Mikulewicz przy kwitnącym drzewie magnolii",
    secondary: "assets/photos/mindful-joy.jpg",
    secondaryAlt: "Anna Mikulewicz celebrująca spokojną chwilę przy kawie",
  },

  pillars: [
    {
      id: "p-psychologia",
      number: "01",
      tag: "Rozmowa i Emocje",
      title: "Psychologia bliskości i uważności",
      description:
        "Indywidualne rozmowy wspierające w momentach przeciążenia, zmian życiowych, spadku energii i poszukiwania własnych granic. Zrozumienie emocji bez surowego oceniania siebie.",
      bullets: ["Regulacja stresu i lęku", "Praca z wewnętrznym krytykiem", "Budowanie zdrowych granic"],
      image: "assets/photos/tea-conversation.jpg",
      imageAlt: "Anna Mikulewicz trzymająca ciepłą filiżankę podczas rozmowy"
    },
    {
      id: "p-spotkania",
      number: "02",
      tag: "Wspólnota i Dialog",
      title: "Spotkania, kręgi i warsztaty",
      description:
        "Kameralne spotkania rozwojowe, kręgi kobiet oraz tematyczne warsztaty weekendowe, podczas których doświadczenie bycia wysłuchaną daje poczucie ulgi i autentycznej wspólnoty.",
      bullets: ["Kameralne grupy 6–10 osób", "Uważne słuchanie bez radzenia", "Ciepłe rytuały zatrzymania"],
      image: "assets/photos/cherry-blossom-walk.jpg",
      imageAlt: "Anna Mikulewicz w wiosennym parku pod kwitnącą wiśnią"
    },
    {
      id: "p-natura",
      number: "03",
      tag: "Ekopsychologia",
      title: "Kontakt z naturą i spacery",
      description:
        "Sesje Walk & Talk w parkach i lasach, kąpiele leśne Shinrin-yoku oraz wyjazdy nad morze. Wykorzystujemy kojący wpływ zieleni, światła i otwartej przestrzeni na układ nerwowy.",
      bullets: ["Spacery uważności bez telefonu", "Zmysłowe zakorzenienie w lesie", "Plenery nadmorskie o zachodzie"],
      image: "assets/photos/forest-bathing.jpg",
      imageAlt: "Anna Mikulewicz odpoczywająca na leśnym poszyciu w słońcu"
    },
    {
      id: "p-joga",
      number: "04",
      tag: "Ciało i Oddech",
      title: "Joga, oddech i ćwiczenia somatyczne",
      description:
        "Łagodny ruch przywracający elastyczność powięzi, głęboki oddech przeponowy oraz mikro-ćwiczenia uziemiające, które rozpuszczają napięcie zgromadzone w barkach, karku i brzuchu.",
      bullets: ["Joga powięziowa i yin", "Praca z oddechem 4–2–6", "Relaksacja i świadomość ciała"],
      image: "assets/photos/yoga-meditation.jpg",
      imageAlt: "Anna Mikulewicz w siadzie medytacyjnym na drewnianej podłodze"
    }
  ],

  sessions: [
    {
      id: "sesja-indywidualna",
      format: "1:1 · Stacjonarnie lub Online",
      duration: "55 minut",
      category: "Psychologia i wsparcie",
      title: "Uważna Rozmowa Indywidualna",
      subtitle: "Bezpieczna przestrzeń na Twoje emocje, dylematy i odzyskanie spokoju",
      description:
        "Spotkanie jeden na jeden w ciepłej, nieoceniającej atmosferze. Przyglądamy się temu, co dziś najbardziej obciąża Twój układ nerwowy, porządkujemy myśli i dobieramy małe, realne kroki wspierające codzienną równowagę.",
      forWhom: "Dla osób czujących przebodźcowanie, zmęczenie ciągłą presją, trudność w stawianiu granic lub stojących przed ważną zmianą.",
      includes: [
        "Uważna rozmowa w stałym, spokojnym rytmie bez pośpiechu",
        "Elementy psychoedukacji o emocjach i regulacji napięcia",
        "Krótka karta praktyki domowej dopasowana do Twojej sytuacji"
      ],
      scheduleNote: "Wtorki i czwartki · możliwość spotkania online (propozycja DEMO)",
      image: "assets/photos/tea-conversation.jpg",
      imageAlt: "Anna Mikulewicz z filiżanką herbaty w ciepłym świetle"
    },
    {
      id: "spacer-walk-talk",
      format: "1:1 w Plenerze · Park / Las",
      duration: "60–75 minut",
      category: "Ekopsychologia",
      title: "Spacer Psychologiczny „Walk & Talk”",
      subtitle: "Rozmowa w ruchu wśród drzew, która pomaga naturalnie uwolnić napięcie",
      description:
        "Alternatywa dla tradycyjnego gabinetu. Idziemy ramię w ramię spokojnymi alejkami parku lub leśną ścieżką. Naturalny rytm kroków i obecność zieleni ułatwiają mówienie o trudnych sprawach i przynoszą natychmiastową ulgę ciału.",
      forWhom: "Dla osób pracujących dużo przed ekranem, które najlepiej myślą w ruchu i tęsknią za świeżym powietrzem.",
      includes: [
        "5-minutowe wprowadzenie oddechowe przed rozpoczęciem rozmowy",
        "Płynna rozmowa wspierająca połączona z uważnym zatrzymaniem",
        "Ćwiczenie uziemienia zmysłów na zakończenie spaceru"
      ],
      scheduleNote: "Środy i piątki w godzinach porannych lub popołudniowych (DEMO)",
      image: "assets/photos/cherry-blossom-walk.jpg",
      imageAlt: "Anna Mikulewicz na drewnianej ławce w kwitnącym ogrodzie"
    },
    {
      id: "kregi-uwaznosci",
      format: "Grupa kameralna · 6–10 osób",
      duration: "2,5 godziny",
      category: "Spotkania i wspólnota",
      title: "Wieczorne Kręgi Kobiet i Uważności",
      subtitle: "Ciepła herbata, uważne słuchanie, praca z intencją i głęboka relaksacja",
      description:
        "Kameralne spotkania, podczas których zdejmujemy codzienne maski i presję bycia niezawodną. W kręgu każda osoba ma przestrzeń na wypowiedzenie tego, z czym przychodzi — bez przerywania, oceniania i nieproszonych rad.",
      forWhom: "Dla kobiet szukających autentycznych relacji, zatrzymania w biegu tygodnia i życzliwego wsparcia grupy.",
      includes: [
        "Rytuał otwarcia z ziołowym naparem i medytacją osadzenia",
        "Runda dzielenia się wokół tematu miesiąca (np. granice, czułość, odpoczynek)",
        "20-minutowa prowadzona relaksacja ciała w pozycji leżącej"
      ],
      scheduleNote: "Raz w miesiącu — piątkowy wieczór (propozycja cyklu DEMO)",
      image: "assets/photos/magnolia-bloom.jpg",
      imageAlt: "Anna Mikulewicz wśród delikatnych kwiatów magnolii"
    },
    {
      id: "joga-powieziowa",
      format: "Na macie · Kameralnie / Online",
      duration: "75 minut",
      category: "Joga i ruch",
      title: "Łagodna Joga Powięziowa i Oddech",
      subtitle: "Miękki ruch dla kręgosłupa, bioder i klatki piersiowej połączony z pranajamą",
      description:
        "Zajęcia dalekie od sportowej akrobatyki. Poruszamy się powoli, z zamkniętymi oczami lub miękkim wzrokiem, wsłuchując się w sygnały z ciała. Rozklejamy napięte taśmy powięziowe, otwieramy oddech i kończymy długą Savasaną.",
      forWhom: "Dla początkujących i praktykujących — szczególnie przy sztywności karku, siedzącym trybie pracy i trudnościach z wyciszeniem.",
      includes: [
        "Rozgrzewka somatyczna uwalniająca barki, kark i żuchwę",
        "45 minut płynnych pozycji yin i jogi powięziowej z pomocami",
        "Praktyka wydłużonego wydechu i prowadzony skan ciała"
      ],
      scheduleNote: "Wtorki 19:00 oraz sobotnie poranki 9:30 (harmonogram DEMO)",
      image: "assets/photos/yoga-mudra-close.jpg",
      imageAlt: "Anna Mikulewicz z zamkniętymi oczami i dłońmi ułożonymi przy sercu"
    },
    {
      id: "kapiele-lesne",
      format: "Warsztat w naturze · Las",
      duration: "3 godziny",
      category: "Natura i cisza",
      title: "Kąpiel Leśna Shinrin-yoku i Dzień Ciszy",
      subtitle: "Zmysłowa wyprawa do lasu obniżająca poziom kortyzolu i gonitwę myśli",
      description:
        "Trzygodzinne zanurzenie w lesie prowadzone w bardzo wolnym tempie. Poprzez serię łagodnych zaproszeń sensorycznych uczymy się patrzeć na światło w liściach, czuć zapach żywicy i mchu oraz doświadczać kojącej ciszy.",
      forWhom: "Dla osób przemęczonych informacyjnie, potrzebujących głębokiego resetu układu nerwowego w weekend.",
      includes: [
        "Przejście krótkiej leśnej trasy (ok. 2 km) z 5 przystankami uważności",
        "Indywidualny czas w ciszy na polanie (tzw. sit-spot)",
        "Wspólne zakończenie z ciepłym naparem w termosach i rozmową"
      ],
      scheduleNote: "Wybrane soboty wiosną, latem, jesienią i zimą (DEMO)",
      image: "assets/photos/forest-serenity-wide.jpg",
      imageAlt: "Anna Mikulewicz ciesząca się słońcem na leśnej polanie"
    },
    {
      id: "plener-nadmorski",
      format: "Warsztat wyjazdowy · Wybrzeże",
      duration: "Weekend (2 dni)",
      category: "Wyjazdy rozwojowe",
      title: "Plener Nadmorski: Wydmy, Oddech i Uziemienie",
      subtitle: "Weekend psychologii uważności, porannej jogi i spacerów boso brzegiem Bałtyku",
      description:
        "Autorski kameralny wyjazd nad morze łączący warsztaty psychologiczne o odporności emocjonalnej z porannymi sesjami oddechowymi wśród wydm i wieczornym uziemieniem o zachodzie słońca.",
      forWhom: "Dla osób pragnących połączyć wypoczynek blisko morza z głęboką pracą rozwojową i regeneracją ciała.",
      includes: [
        "2 poranne praktyki oddechu i łagodnego ruchu z widokiem na naturę",
        "2 warsztaty psychologiczne: samowspółczucie i regulacja energii",
        "Wieczorny spacer uważności boso brzegiem morza o zachodzie słońca"
      ],
      scheduleNote: "Edycja wiosenna i późnoletnia · lista zainteresowanych (DEMO)",
      image: "assets/photos/seaside-balance.jpg",
      imageAlt: "Anna Mikulewicz siedząca boso na wyrzuconym przez morze pniu na plaży"
    }
  ],

  practiceCategories: [
    { id: "all", label: "Wszystkie praktyki (8)" },
    { id: "psychologia", label: "Psychologia i emocje" },
    { id: "joga", label: "Joga i ciało" },
    { id: "oddech", label: "Oddech i somatyka" },
    { id: "natura", label: "Praktyki w naturze" },
  ],

  practices: [
    {
      id: "praktyka-mudra",
      category: "joga",
      categoryLabel: "Joga i ciało",
      time: "7 minut",
      intensity: "Bardzo łagodna",
      title: "Siad Skrzyżny i Oddech w Centrum Serca",
      summary:
        "Poranna lub wieczorna praktyka skupienia w pozycji Sukhasana z dłońmi w Anjali Mudra, wyrównująca rytm oddechu i zbierająca rozproszoną uwagę.",
      mechanism:
        "Delikatny docisk dłoni do dłoni na wysokości mostka daje mózgowi czytelny sygnał proprioceptywny (czucia głębokiego), który natychmiast zmniejsza chaotyczny strumień myśli.",
      steps: [
        "Usiądź wygodnie na macie, złożonym kocu lub krześle tak, aby biodra znajdowały się nieco wyżej niż kolana.",
        "Wydłuż czubek głowy ku górze, jednocześnie pozwalając barkom i łopatkom miękko opaść w dół.",
        "Złącz dłonie na wysokości serca, przymknij powieki i przez 10 spokojnych cykli obserwuj ruch żeber na boki."
      ],
      image: "assets/photos/yoga-meditation.jpg",
      imageAlt: "Anna Mikulewicz w pozycji medytacyjnej z dłońmi w geście Anjali Mudra"
    },
    {
      id: "praktyka-las",
      category: "natura",
      categoryLabel: "Praktyki w naturze",
      time: "15–20 minut",
      intensity: "Regenerująca",
      title: "Zmysłowe Zakorzenienie 5–4–3–2–1 w Zieleni",
      summary:
        "Ćwiczenie ekopsychologiczne wyprowadzające uwagę z pętli zamartwiania się bezpośrednio do żywego kontaktu z otoczeniem.",
      mechanism:
        "Przełączenie z sieci stanu spoczynkowego (odpowiedzialnej za ruminacje) na percepcję zmysłową obniża napięcie współczulne już po kilkunastu minutach wśród drzew.",
      steps: [
        "Zatrzymaj się na ścieżce lub usiądź blisko drzewa i wycisz powiadomienia w telefonie.",
        "Nazwij w myślach 5 odcieni zieleni lub światła, które widzisz, oraz 4 dźwięki dobiegające z różnej odległości.",
        "Dotknij kory drzewa, trawy lub własnych dłoni i weź 3 głębokie wdechy powietrza nosem."
      ],
      image: "assets/photos/forest-bathing.jpg",
      imageAlt: "Anna Mikulewicz z zamkniętymi oczami wśród wiosennego lasu"
    },
    {
      id: "praktyka-samowspolczucie",
      category: "psychologia",
      categoryLabel: "Psychologia i emocje",
      time: "5 minut",
      intensity: "Kojąca emocje",
      title: "Kotwica Samowspółczucia w Trudnej Chwili",
      summary:
        "Krótka interwencja psychologiczna inspirowana badaniami nad self-compassion, pomocna w momentach samokrytyki, wstydu lub poczucia przytłoczenia.",
      mechanism:
        "Życzliwy ton wewnętrzny i ciepły dotyk obniżają poziom kortyzolu i uruchamiają system opieki ssaków oparty na oksytocynie zamiast reakcji walki lub ucieczki.",
      steps: [
        "Zauważ moment napięcia i powiedz w myślach prosto: „To jest trudna chwila. Mam prawo czuć zmęczenie.”",
        "Weź do dłoni gładki kamyk lub połóż otwartą dłoń na klatce piersiowej, czując jej naturalne ciepło.",
        "Zapytaj siebie tak, jak zapytałabyś bliską przyjaciółkę: „Jakiego małego gestu wsparcia teraz potrzebuję?”"
      ],
      image: "assets/photos/heart-stone.jpg",
      imageAlt: "Kamień w kształcie serca spoczywający na dłoni na tle plaży"
    },
    {
      id: "praktyka-oddech-wydmowy",
      category: "oddech",
      categoryLabel: "Oddech i somatyka",
      time: "4 minuty",
      intensity: "Wyciszająca",
      title: "Oddech Falowy 4–2–6 (Tonizacja Nerwu Błędnego)",
      summary:
        "Płynna technika oddechowa przypominająca ruch morskiej fali — z miękkim wdechem, chwilą zawieszenia i długim, uwalniającym wydechem.",
      mechanism:
        "Podczas wydłużonego wydechu baroreceptory wysyłają sygnał do pnia mózgu, spowalniając akcję serca i przełączając organizm w stan odpoczynku i trawienia.",
      steps: [
        "Rozluźnij język na podniebieniu i pozostaw milimetrową przestrzeń między górnymi a dolnymi zębami.",
        "Wciągaj powietrze nosem do dolnych żeber przez 4 sekundy, zatrzymaj łagodnie na 2 sekundy.",
        "Wypuszczaj powietrze powoli przez 6 sekund, wyobrażając sobie falę cofającą się po piasku. Powtórz 8–12 razy."
      ],
      image: "assets/photos/dune-breath.jpg",
      imageAlt: "Anna Mikulewicz wśród nadmorskich wydm i wiatru"
    },
    {
      id: "praktyka-uziemienie-boso",
      category: "oddech",
      categoryLabel: "Oddech i somatyka",
      time: "6 minut",
      intensity: "Uziemiająca",
      title: "Somatyczne Uziemienie Stóp i Puszczanie Ciężaru",
      summary:
        "Praktyka powrotu do ciała, gdy masz wrażenie, że cała Twoja energia uwięzła w głowie, analizowaniu i pośpiechu.",
      mechanism:
        "Skierowanie uwagi do podeszw stóp i mikroruchów stawów skokowych przywraca poczucie stabilnego oparcia i redukuje uczucie wewnętrznego rozedrgania.",
      steps: [
        "Stań boso na macie, drewnianej podłodze, trawie lub piasku ze stopami rozstawionymi na szerokość bioder.",
        "Ugnij minimalnie kolana i przenieś ciężar ciała powoli na przody stóp, pięty oraz zewnętrzne krawędzie.",
        "Z każdym wydechem wyobrażaj sobie, że oddajesz nadmiar napięcia z ramion w dół przez stopy do podłoża."
      ],
      image: "assets/photos/sunset-barefoot-detail.jpg",
      imageAlt: "Bose stopy na złotym piasku nad brzegiem morza"
    },
    {
      id: "praktyka-horyzont",
      category: "natura",
      categoryLabel: "Praktyki w naturze",
      time: "10 minut",
      intensity: "Odświeżająca umysł",
      title: "Spojrzenie Panoramiczne — Reset po Pracy przy Ekranie",
      summary:
        "Ćwiczenie neurobiologiczne poszerzające pole widzenia na otwartej przestrzeni łąki, parku lub z okna z widokiem na niebo.",
      mechanism:
        "Wąskie, tunelowe skupienie wzroku na ekranie pobudza układ stresu. Przejście w widzenie peryferyjne (panoramiczne) fizjologicznie wyhamowuje pobudzenie układu nerwowego.",
      steps: [
        "Usiądź na ławce w naturze i spójrz daleko przed siebie na linię drzew lub chmur.",
        "Bez poruszania gałkami ocznymi rozszerz świadomość na to, co znajduje się po prawej i lewej krawędzi pola widzenia.",
        "Pozostań w miękkim, szerokim spojrzeniu przez 5–10 minut, pozwalając myślom przepływać jak chmurom."
      ],
      image: "assets/photos/meadow-reflection.jpg",
      imageAlt: "Anna Mikulewicz odpoczywająca na ławce na tle zielonej łąki i drzew"
    },
    {
      id: "praktyka-wieczorna-powiez",
      category: "joga",
      categoryLabel: "Joga i ciało",
      time: "12 minut",
      intensity: "Wieczorne wyciszenie",
      title: "Wieczorne Uwolnienie Barków, Karku i Taśmy Tylnej",
      summary:
        "Sekwencja powolnych ruchów powięziowych wykonywana o zmierzchu, przygotowująca ciało do głębokiego, regenerującego snu.",
      mechanism:
        "Powolne kołysanie i utrzymywanie łagodnych skłonów przez 90–120 sekund nawadnia tkankę łączną (powięź) i rozładowuje napięcie mięśni czworobocznych.",
      steps: [
        "Wykonaj 5 bardzo powolnych krążeń barkami w tył, synchronizując uniesienie z wdechem, a opuszczenie z westchnieniem.",
        "Pochyl prawe ucho do prawego barku na 6 spokojnych oddechów, a następnie zmień stronę bez siłowego dociskania.",
        "Przejdź do pozycji dziecka (Balasana) z poduszką pod klatką piersiową i oddychaj do dolnych pleców przez 3 minuty."
      ],
      image: "assets/photos/sunset-grounding.jpg",
      imageAlt: "Anna Mikulewicz na brzegu morza w ciepłym świetle zachodu słońca"
    },
    {
      id: "praktyka-wdziecznosc",
      category: "psychologia",
      categoryLabel: "Psychologia i emocje",
      time: "5 minut",
      intensity: "Wzmacniająca dobrostan",
      title: "Smakowanie Dobra — Uważna Celebracja Codzienności",
      summary:
        "Praktyka psychologii pozytywnej (savoring) ucząca układ nerwowy zauważania i utrwalania drobnych, przyjemnych momentów dnia.",
      mechanism:
        "Ludzki mózg ma ewolucyjne skrzywienie na zagrożenia. Zatrzymanie uwagi na przyjemnym doznaniu przez minimum 20 sekund pozwala zapisać je w pamięci trwałej.",
      steps: [
        "Wybierz jedną zwykłą chwilę dnia: pierwszy łyk kawy, ciepło słońca na twarzy lub uśmiech bliskiej osoby.",
        "Zatrzymaj się na 20–30 sekund, zauważając smak, zapach i miejsce w ciele, w którym pojawia się przyjemne rozluźnienie.",
        "Wieczorem zapisz w notatniku jedno zdanie o tej chwili — bez presji pisania długich stron."
      ],
      image: "assets/photos/mindful-joy.jpg",
      imageAlt: "Anna Mikulewicz uśmiechająca się podczas spokojnego popołudnia"
    }
  ],

  breathModes: [
    {
      id: "calm-426",
      name: "Ukojenie 4–2–6",
      subtitle: "Wydłużony wydech wyciszający napięcie i gonitwę myśli",
      phases: [
        { label: "Wdech nosem", seconds: 4, scale: 1.24 },
        { label: "Miękka pauza", seconds: 2, scale: 1.24 },
        { label: "Długi wydech", seconds: 6, scale: 0.88 }
      ]
    },
    {
      id: "box-4444",
      name: "Równowaga 4–4–4–4",
      subtitle: "Oddech pudełkowy przywracający koncentrację i stabilność",
      phases: [
        { label: "Wdech", seconds: 4, scale: 1.22 },
        { label: "Zatrzymaj", seconds: 4, scale: 1.22 },
        { label: "Wydech", seconds: 4, scale: 0.88 },
        { label: "Spokój", seconds: 4, scale: 0.88 }
      ]
    },
    {
      id: "coherence-55",
      name: "Koherencja Serca 5–5",
      subtitle: "Harmonijny, równy rytm wspierający równowagę emocjonalną",
      phases: [
        { label: "Płynny wdech", seconds: 5, scale: 1.24 },
        { label: "Płynny wydech", seconds: 5, scale: 0.88 }
      ]
    }
  ],

  journalCategories: [
    { id: "all", label: "Wszystkie wpisy (8)" },
    { id: "psychologia", label: "Psychologia bliskości" },
    { id: "uklad-nerwowy", label: "Układ nerwowy i oddech" },
    { id: "joga-cialo", label: "Joga i ciało" },
    { id: "rytm-natury", label: "Rytm natury" },
  ],

  journal: [
    {
      id: "wpis-cisza-uklad-nerwowy",
      category: "uklad-nerwowy",
      categoryLabel: "Układ nerwowy i oddech",
      readTime: "5 min czytania",
      season: "Refleksja przewodnia",
      title: "Dlaczego zmęczony układ nerwowy potrzebuje ciszy bardziej niż kolejnych porad?",
      excerpt:
        "Kiedy czujemy przeciążenie, często szukamy jeszcze jednego planu naprawczego. Tymczasem pierwszy krok do odzyskania jasności nie polega na dodawaniu bodźców, lecz na stworzeniu bezpiecznej przestrzeni zatrzymania.",
      quote:
        "„Odpoczynek nie jest nagrodą za wyczerpanie — jest biologicznym warunkiem tego, byśmy w ogóle mogli czuć, wybierać i budować bliskie relacje.”",
      image: "assets/photos/meadow-sky-wide.jpg",
      imageAlt: "Anna Mikulewicz spoglądająca w stronę zielonej łąki i błękitnego nieba",
      paragraphs: [
        "Żyjemy w kulturze, która nawet regenerację potrafi zamienić w projekt do zoptymalizowania. Czytamy kolejne poradniki, zapisujemy listy nawyków i zastanawiamy się, dlaczego mimo dobrych chęci nadal budzimy się z uczuciem wewnętrznego pośpiechu.",
        "Z perspektywy psychologii i neurobiologii odpowiedź bywa zaskakująco prosta: przebodźcowany układ nerwowy nie ma już przestrzeni na przetwarzanie nowych instrukcji. Dopóki ciało pozostaje w subtelnym trybie czuwania, każda dodatkowa powinność jest odbierana jak kolejne zadanie do udźwignięcia.",
        "Dlatego tak wielką wartość ma zwykła, niezagospodarowana cisza. Piętnaście minut na ławce z widokiem na drzewa, spacer bez słuchawek w uszach albo kilka głębokich wydechów przy otwartym oknie obniżają poziom czujności i pozwalają, by odpowiedzi ułożyły się same.",
        "Zanim zapytasz siebie „co powinnam dziś poprawić?”, spróbuj zapytać: „co mogę dziś odłożyć, żeby zrobić w sobie trochę miejsca na oddech?”."
      ],
      practiceTip:
        "Mikro-praktyka po lekturze: Przez najbliższe 3 minuty nie otwieraj nowej karty. Spójrz za okno w najdalszy widoczny punkt i rozluźnij mięśnie wokół oczu oraz żuchwy."
    },
    {
      id: "wpis-cialo-pamieta-joga",
      category: "joga-cialo",
      categoryLabel: "Joga i ciało",
      readTime: "6 min czytania",
      season: "Praktyka somatyczna",
      title: "Ciało pamięta pośpiech — jak łagodna joga i ruch somatyczny przywracają spokój",
      excerpt:
        "Nie każde zmęczenie znika po przespanej nocy. Gdy napięcie odkłada się w powięzi, barkach i przeponie, najkrótszą drogą do ukojenia umysłu staje się powolny, uważny ruch na macie.",
      quote:
        "„W łagodnej jodze nie dopasowujemy ciała do idealnego kształtu pozycji — dopasowujemy pozycję do tego, jak czuje się dziś nasze ciało.”",
      image: "assets/photos/yoga-meditation.jpg",
      imageAlt: "Anna Mikulewicz w siadzie skrzyżnym podczas medytacji na drewnianej podłodze",
      paragraphs: [
        "Wielu z nas traktuje ciało jak niezawodny środek transportu dla głowy — dopóki nie odezwie się sztywnością karku, bólem lędźwi albo płytkim oddechem. Przez cały dzień wstrzymujemy emocje, napinamy brzuch i unosimy ramiona przy klawiaturze.",
        "Kiedy wieczorem próbujemy od razu usiąść w bezruchu i „wyłączyć myśli”, często napotykamy opór. To zupełnie naturalne: w napiętym ciele umysł nadal odbiera sygnał mobilizacji. Łagodna joga powięziowa i ćwiczenia somatyczne działają jak tłumacz między ciałem a emocjami.",
        "Powolne kołysanie, miękkie skłony podparte poduszką i niespieszne rozciąganie klatki piersiowej dają receptorom w powięzi informację: niebezpieczeństwo minęło, można puścić kontrolę.",
        "Już dziesięć minut wieczornej praktyki na dywanie lub macie potrafi zmienić jakość snu bardziej niż godzina przewijania wiadomości w poszukiwaniu relaksu."
      ],
      practiceTip:
        "Mikro-praktyka po lekturze: Unieś barki wysoko do uszu na wdechu, przytrzymaj przez 2 sekundy i z głośnym westchnieniem opuść je swobodnie w dół. Powtórz trzykrotnie."
    },
    {
      id: "wpis-samowspolczucie-krytyk",
      category: "psychologia",
      categoryLabel: "Psychologia bliskości",
      readTime: "5 min czytania",
      season: "Psychologia emocji",
      title: "Samowspółczucie zamiast perfekcjonizmu: sztuka bycia po własnej stronie",
      excerpt:
        "Wielu osobom wydaje się, że bez surowego wewnętrznego krytyka stracą motywację. Badania psychologiczne pokazują dokładnie odwrotną zależność: to życzliwość wobec siebie buduje najtrwalszą odporność.",
      quote:
        "„Spróbuj mówić do siebie w chwilach potknięcia takim głosem, jakim mówisz do osoby, którą naprawdę kochasz.”",
      image: "assets/photos/heart-stone-close.jpg",
      imageAlt: "Zbliżenie na kamień w kształcie serca trzymany w otwartej dłoni",
      paragraphs: [
        "Wewnętrzny krytyk zwykle powstał kiedyś po to, by nas chronić — przed oceną, porażką lub odrzuceniem. Problem polega na tym, że jego jedynym narzędziem jest zawstydzanie i podnoszenie poprzeczki coraz wyżej.",
        "Perfekcjonizm obiecuje spokój po osiągnięciu celu, ale w praktyce nigdy nie pozwala poczuć satysfakcji. Na dłuższą metę prowadzi do prokrastynacji, wypalenia i poczucia osamotnienia nawet wśród ludzi.",
        "Samowspółczucie (self-compassion) nie jest pobłażaniem sobie ani rezygnacją z rozwoju. To dojrzała postawa, która mówi: widzę swój błąd, biorę za niego odpowiedzialność, a jednocześnie nie odbieram sobie szacunku i troski.",
        "Kiedy zamieniamy bicz samokrytyki na uważne wsparcie, przestajemy bać się próbowania nowych rzeczy — bo wiemy, że w razie trudności nie zostaniemy własnym wrogiem."
      ],
      practiceTip:
        "Mikro-praktyka po lekturze: Zauważ dziś jedno zdanie zaczynające się od „Znowu nie zdążyłam…” i zamień je na: „Zrobiłam tyle, na ile starczyło mi dziś zasobów”."
    },
    {
      id: "wpis-ekopsychologia-las",
      category: "rytm-natury",
      categoryLabel: "Rytm natury",
      readTime: "6 min czytania",
      season: "Ekopsychologia",
      title: "Co dzieje się z naszą uwagą po dwudziestu minutach wśród drzew?",
      excerpt:
        "Kąpiele leśne Shinrin-yoku to nie ezoteryka, lecz dobrze udokumentowana praktyka wspierająca odporność, koncentrację i równowagę emocjonalną. Sprawdź, jak praktykować uważny spacer.",
      quote:
        "„Drzewa nie wymagają od nas żadnej roli. W ich obecności możemy na chwilę przestać się spieszyć i po prostu być częścią większej całości.”",
      image: "assets/photos/forest-bathing.jpg",
      imageAlt: "Anna Mikulewicz siedząca na leśnej ścieżce wśród zielonych drzew",
      paragraphs: [
        "W psychologii środowiskowej istnieje pojęcie Teorii Odbudowy Uwagi (Attention Restoration Theory). Praca umysłowa wymaga od nas tzw. uwagi ukierunkowanej — zasobu, który wyczerpuje się jak bateria i rodzi drażliwość oraz trudności z podejmowaniem decyzji.",
        "Naturalny krajobraz — ruch liści na wietrze, odbicia słońca na wodzie, nieregularne kształty gałęzi — angażuje zupełnie inny rodzaj percepcji: łagodną fascynację. Nasz umysł jest zaciekawiony, ale nie musi niczego filtrować ani kontrolować.",
        "Dodatkowo olejki eteryczne wydzielane przez drzewa (fitoncydy) realnie wspierają układ odpornościowy i obniżają poziom hormonów stresu. Wystarczy dwadzieścia minut spokojnego marszu bez telefonu w dłoni, aby odczuć wyraźną zmianę w napięciu mięśniowym.",
        "Podczas spaceru nie musisz pokonywać wielu kilometrów. Czasem najbardziej regenerujący okazuje się przystanek na jednej leśnej polanie i dziesięć minut cichego patrzenia w korony drzew."
      ],
      practiceTip:
        "Mikro-praktyka po lekturze: Na najbliższym spacerze przejdź pierwsze 300 metrów dwukrotnie wolniej niż zazwyczaj, synchronizując krok ze spokojnym wdechem nosem."
    },
    {
      id: "wpis-uwazna-rozmowa",
      category: "psychologia",
      categoryLabel: "Psychologia bliskości",
      readTime: "5 min czytania",
      season: "Spotkania i relacje",
      title: "Sztuka uważnej rozmowy — co naprawdę przynosi ulgę w spotkaniu z drugim człowiekiem",
      excerpt:
        "Często kiedy ktoś bliski mówi nam o trudności, odruchowo szukamy szybkiego rozwiązania. Tymczasem najbardziej kojącym darem bywa pełna, nieprzerywająca obecność.",
      quote:
        "„Bycie naprawdę wysłuchanym jest tak bliskie byciu kochanym, że dla większości z nas te dwa doświadczenia są niemal nie do odróżnienia.”",
      image: "assets/photos/tea-conversation.jpg",
      imageAlt: "Anna Mikulewicz trzymająca filiżankę podczas spokojnej rozmowy",
      paragraphs: [
        "W codziennych rozmowach często słuchamy tylko po to, by odpowiedzieć: doradzić, pocieszyć słowami „nie martw się, będzie dobrze” albo opowiedzieć własną podobną historię. Robimy to z dobrej intencji, ale rozmówca nierzadko zostaje z poczuciem, że jego emocja była niewygodna.",
        "Uważne spotkanie — zarówno w relacji pomocowej, w kręgu, jak i przy domowym stole — opiera się na innej jakości. Zamiast natychmiast naprawiać sytuację, robimy miejsce na to, co trudne, niejasne lub dopiero szukające słów.",
        "Paradoksalnie właśnie wtedy, gdy nikt nie naciska na szybkie wnioski, układ nerwowy rozmówcy uspokaja się w ko-regulacji, a dostęp do własnej mądrości i rozwiązań wraca naturalnie.",
        "W następnej ważnej rozmowie spróbuj wytrzymać dwie sekundy ciszy po tym, jak druga osoba skończy mówić. Zobaczysz, ile głębi mieści się w tej krótkiej pauzie."
      ],
      practiceTip:
        "Mikro-praktyka po lekturze: Zamiast dawać szybką radę bliskiej osobie, zapytaj dziś: „Czy potrzebujesz teraz wspólnego poszukania rozwiązań, czy po prostu tego, żebym pobyła obok i posłuchała?”."
    },
    {
      id: "wpis-oddech-pomost",
      category: "uklad-nerwowy",
      categoryLabel: "Układ nerwowy i oddech",
      readTime: "4 min czytania",
      season: "Praca z oddechem",
      title: "Oddech jako pomost między myślą a emocją. Przewodnik po miękkiej pracy z przeponą",
      excerpt:
        "Oddech to jedyna funkcja autonomicznego układu nerwowego, która dzieje się sama, a jednocześnie w każdej sekundzie możemy objąć ją świadomą, łagodną troską.",
      quote:
        "„Nie musisz brać ogromnego wdechu, aby się uspokoić. Prawdziwe ukojenie mieszka w miękkim, niespiesznym wydechu.”",
      image: "assets/photos/dune-breath.jpg",
      imageAlt: "Anna Mikulewicz wśród traw na nadmorskich wydmach",
      paragraphs: [
        "Kiedy słyszymy radę „weź głęboki oddech”, wielu z nas nabiera gwałtownie powietrza do górnej części klatki piersiowej, unosząc obojczyki. Taki oddech paradoksalnie przypomina ciału reakcję przestrachu i może nasilać napięcie.",
        "Fizjologiczny, regulujący oddech jest cichy, dolnożebrowy i oparty na swobodnej pracy przepony. Na wdechu dolne żebra rozszerzają się subtelnie na boki i do tyłu, a na wydechu bez wysiłku wracają do centrum.",
        "Kluczem do szybkiego wyciszenia jest proporcja: wydech nieco dłuższy niż wdech (na przykład 4 sekundy wdechu i 6 sekund wydechu). Już dwie minuty takiego rytmu wysyłają poprzez nerw błędny sygnał bezpieczeństwa do serca.",
        "Możesz wypróbować tę praktykę od razu w interaktywnym zegarze oddechu dostępnym wyżej na tej stronie."
      ],
      practiceTip:
        "Mikro-praktyka po lekturze: Połóż dłonie po bokach dolnych żeber i weź 5 spokojnych wdechów nosem tak, aby poczuć delikatny ruch żeber pod palcami, bez unoszenia ramion."
    },
    {
      id: "wpis-sezonowosc-zima",
      category: "rytm-natury",
      categoryLabel: "Rytm natury",
      readTime: "5 min czytania",
      season: "Psychologia sezonowości",
      title: "Sezonowość energii: jak pozwolić sobie zwolnić jesienią i zimą bez poczucia winy",
      excerpt:
        "Oczekujemy od siebie identycznej produktywności w czerwcu i w listopadzie. Przyjęcie naturalnej cykliczności pór roku pomaga chronić zasoby psychiczne przed zimowym wypaleniem.",
      quote:
        "„Zima w przyrodzie nie jest brakiem życia — jest cichą pracą korzeni pod powierzchnią śniegu.”",
      image: "assets/photos/winter-stillness.jpg",
      imageAlt: "Anna Mikulewicz siedząca w słonecznym śniegu w zimowym lesie",
      paragraphs: [
        "Przez większą część historii człowiek żył w ścisłej synchronizacji z długością dnia świetlnego. Kiedy dni stawały się krótsze, rytm pracy naturalnie zwalniał, a więcej czasu przeznaczano na sen, ciepłe posiłki i bycie blisko domowego ogniska.",
        "Sztuczne światło i całoroczne kalendarze sprawiły, że zapomnieliśmy o biologii. Gdy późną jesienią i zimą czujemy większą potrzebę snu czy spokoju, często interpretujemy to jako lenistwo lub spadek formy.",
        "Tymczasem zimowe światło — zwłaszcza poranny spacer w mroźny, słoneczny dzień — w połączeniu ze zgodą na nieco wolniejsze wieczory potrafi stać się pięknym czasem porządkowania priorytetów i głębokiej regeneracji.",
        "Szacunek dla własnej sezonowości to jedna z najdojrzalszych form profilaktyki zdrowia psychicznego."
      ],
      practiceTip:
        "Mikro-praktyka po lekturze: Zaplanuj w tym tygodniu jeden wieczór ze stłumionym, ciepłym światłem lampki lub świecy na godzinę przed snem — bez ekranów i wiadomości."
    },
    {
      id: "wpis-lekkosc-codziennosc",
      category: "joga-cialo",
      categoryLabel: "Joga i ciało",
      readTime: "4 min czytania",
      season: "Dobrostan na co dzień",
      title: "Lekkość bez perfekcjonizmu — dlaczego zdrowy styl życia potrzebuje uśmiechu i swobody",
      excerpt:
        "Uważność, joga i dbanie o psychikę nie mają stać się kolejną sztywną dyscypliną. Prawdziwa równowaga mieści w sobie zarówno poranną praktykę na macie, jak i spontaniczną radość lata.",
      quote:
        "„Zdrowa relacja ze sobą poznaje się po tym, że jest w niej miejsce na dyscyplinę z miłości oraz na pełną lekkości spontaniczność.”",
      image: "assets/photos/summer-lightness.jpg",
      imageAlt: "Anna Mikulewicz uśmiechająca się w słoneczne letnie popołudnie",
      paragraphs: [
        "W świecie rozwoju osobistego i wellness łatwo wpaść w pułapkę nadmiernej powagi: idealnych porannych rutyn, wyliczonych minut medytacji i poczucia winy, gdy życie napisze własny scenariusz.",
        "W mojej pracy bardzo bliskie jest mi podejście elastyczne, ludzkie i ciepłe. Uważność ma wspierać życie, a nie zastępować je sterylnym harmonogramem. Czasem najbardziej terapeutyczną rzeczą jest śmiech ze znajomymi, kawałek ulubionej pizzy w słońcu czy spontaniczny wyjazd nad wodę.",
        "Kiedy budujemy równowagę na fundamencie ciekawości zamiast rygoru, nasze zdrowe nawyki stają się naturalne i zostają z nami na lata — bo kojarzą się z ulgą i przyjemnością, a nie przymusem.",
        "Pozwól sobie na praktykę, która oddycha razem z Twoją codziennością."
      ],
      practiceTip:
        "Mikro-praktyka po lekturze: Zrób dziś jedną drobną rzecz wyłącznie dla czystej, niespiesznej przyjemności — bez sprawdzania, czy jest „produktywna”."
    }
  ],

  journeySteps: [
    {
      step: "Krok 01",
      title: "Pierwszy kontakt i intencja",
      text: "Piszesz krótką wiadomość przez formularz lub e-mail — wystarczy kilka zdań o tym, czego dziś najbardziej potrzebujesz: rozmowy, ruchu czy wyciszenia.",
      image: "assets/photos/coastal-portrait.jpg",
      imageAlt: "Anna Mikulewicz — spokojny portret powitalny"
    },
    {
      step: "Krok 02",
      title: "Dobór łagodnej ścieżki",
      text: "Wspólnie wybieramy formę najlepiej dopasowaną do Twojego rytmu: spotkanie indywidualne 1:1, spacer Walk & Talk, kameralny krąg lub praktykę jogi i oddechu.",
      image: "assets/photos/tea-conversation.jpg",
      imageAlt: "Anna Mikulewicz podczas rozmowy przy ciepłym napoju"
    },
    {
      step: "Krok 03",
      title: "Doświadczenie w bezpiecznym tempie",
      text: "Spotykamy się bez presji i gotowych ocen. Pracujemy z rozmową, uważnością, oddechem i sygnałami płynącymi z ciała — dokładnie tyle, ile jest w danym momencie wspierające.",
      image: "assets/photos/magnolia-touch-wide.jpg",
      imageAlt: "Dłoń dotykająca kwiatów magnolii — uważność i delikatność"
    },
    {
      step: "Krok 04",
      title: "Narzędzia na Twoją codzienność",
      text: "Po spotkaniu zabierasz ze sobą proste mikro-praktyki oddechowe, somatyczne i refleksyjne, które pomagają utrzymać spokój między kolejnymi spotkaniami.",
      image: "assets/photos/sunset-grounding.jpg",
      imageAlt: "Anna Mikulewicz nad morzem o zachodzie słońca"
    }
  ],

  gallery: [
    {
      src: "assets/photos/coastal-portrait.jpg",
      alt: "Anna Mikulewicz — naturalny portret nad brzegiem morza",
      caption: "Spokojna obecność i światło złotej godziny nad Bałtykiem",
      tag: "Portret",
      span: "tall",
    },
    {
      src: "assets/photos/yoga-meditation.jpg",
      alt: "Medytacja i łagodna joga w domowym cieple",
      caption: "Uważny oddech i wyciszenie w siadzie skrzyżnym",
      tag: "Joga i medytacja",
      span: "wide",
    },
    {
      src: "assets/photos/forest-bathing.jpg",
      alt: "Kąpiel leśna Shinrin-yoku w wiosennym słońcu",
      caption: "Zanurzenie w zieleni i świetle lasu",
      tag: "Shinrin-yoku",
      span: "tall",
    },
    {
      src: "assets/photos/forest-bench.jpg",
      alt: "Odpoczynek na drewnianej ławce na skraju lasu pod błękitnym niebem",
      caption: "Zatrzymanie pod otwartym niebem na skraju lasu",
      tag: "Przestrzeń",
      span: "normal",
    },
    {
      src: "assets/photos/tea-conversation.jpg",
      alt: "Ciepła rozmowa przy filiżance",
      caption: "Bezpieczna przestrzeń rozmowy indywidualnej 1:1",
      tag: "Spotkania",
      span: "normal",
    },
    {
      src: "assets/photos/magnolia-bloom.jpg",
      alt: "Anna Mikulewicz przy kwitnącej magnolii",
      caption: "Łagodność i rozkwit we własnym tempie",
      tag: "Uważność",
      span: "tall",
    },
    {
      src: "assets/photos/heart-stone.jpg",
      alt: "Kamień w kształcie serca na otwartej dłoni",
      caption: "Samowspółczucie i czuła obecność wobec emocji",
      tag: "Psychologia",
      span: "normal",
    },
    {
      src: "assets/photos/dune-breath.jpg",
      alt: "Wiatr i trawy na nadmorskich wydmach",
      caption: "Praca z oddechem i puszczaniem napięcia na wydmach",
      tag: "Oddech",
      span: "normal",
    },
    {
      src: "assets/photos/sunset-grounding.jpg",
      alt: "Spacer boso brzegiem morza o zachodzie słońca",
      caption: "Wieczorne uziemienie boso u brzegu fal",
      tag: "Somatyka",
      span: "wide",
    },
    {
      src: "assets/photos/meadow-reflection.jpg",
      alt: "Odpoczynek na ławce wśród zielonej łąki",
      caption: "Szeroki horyzont i oddech od nadmiaru bodźców",
      tag: "Ekopsychologia",
      span: "normal",
    },
    {
      src: "assets/photos/cherry-blossom-walk.jpg",
      alt: "Wiosenny spacer wśród kwitnących drzew",
      caption: "Spacery rozwojowe Walk & Talk w parku",
      tag: "Plener",
      span: "normal",
    },
    {
      src: "assets/photos/winter-stillness.jpg",
      alt: "Słoneczny dzień w zimowym lesie",
      caption: "Akceptacja sezonowości i kojącej zimowej ciszy",
      tag: "Rytm pór roku",
      span: "normal",
    },
    {
      src: "assets/photos/seaside-balance.jpg",
      alt: "Równowaga i uśmiech na nadmorskiej plaży",
      caption: "Plenery nadmorskie i równowaga układu nerwowego",
      tag: "Warsztaty",
      span: "normal",
    },
    {
      src: "assets/photos/yoga-mudra-close.jpg",
      alt: "Zbliżenie dłoni w geście Anjali Mudra",
      caption: "Skupienie uwagi w centrum klatki piersiowej",
      tag: "Detal uważności",
      span: "normal",
    },
    {
      src: "assets/photos/mindful-joy.jpg",
      alt: "Celebrowanie spokojnej chwili w ciągu dnia",
      caption: "Radość drobnych codziennych rytuałów",
      tag: "Dobrostan",
      span: "normal",
    },
    {
      src: "assets/photos/summer-lightness.jpg",
      alt: "Letnie słońce i swobodny odpoczynek",
      caption: "Naturalna lekkość i regeneracja w słońcu",
      tag: "Lato",
      span: "normal",
    }
  ],

  faqs: [
    {
      q: "Czy muszę mieć wcześniejsze doświadczenie z jogą lub medytacją?",
      a: "Zupełnie nie. Wszystkie proponowane praktyki ruchu, oddechu i uważności są łagodne, pozbawione rywalizacji i dostosowane również dla osób stawiających pierwsze kroki na macie lub wracających do kontaktu z ciałem po długiej przerwie.",
      image: "assets/photos/yoga-mudra-close.jpg",
      imageAlt: "Spokojna medytacja z dłońmi przy sercu"
    },
    {
      q: "Jak wygląda pierwsze spotkanie indywidualne lub spacer Walk & Talk?",
      a: "Pierwsze spotkanie służy spokojnemu poznaniu się i nazwaniu tego, z czym przychodzisz. Nie musisz się specjalnie przygotowywać — rozmawiamy w Twoim tempie przy herbacie, online lub podczas spokojnego spaceru wśród zieleni.",
      image: "assets/photos/cherry-blossom-walk.jpg",
      imageAlt: "Spacer i rozmowa w wiosennym parku"
    },
    {
      q: "Czy spotkania mają charakter psychoterapii medycznej?",
      a: "Przestrzeń obejmuje konsultacje wspierające, psychoedukację, trening uważności (mindfulness), pracę z oddechem, jogę łagodną oraz warsztaty rozwojowe (treści na stronie stanowią autorską propozycję układu i zakresu DEMO do dokładnego dopasowania do kwalifikacji i oferty).",
      image: "assets/photos/tea-conversation.jpg",
      imageAlt: "Uważna rozmowa w ciepłej przestrzeni"
    },
    {
      q: "Co zabrać na kąpiel leśną lub plener nadmorski?",
      a: "Wystarczą wygodne, warstwowe ubrania dopasowane do pogody, obuwie pozwalające swobodnie chodzić po leśnych ścieżkach oraz mały termos z ciepłym napojem. Wszystkie wskazówki przesyłam przed spotkaniem.",
      image: "assets/photos/seaside-balance.jpg",
      imageAlt: "Spotkanie plenerowe nad morzem"
    },
    {
      q: "Czy mogę przełączać koncepcję treści, tryb ekspozycji zdjęć i paletę kolorów?",
      a: "Tak — na dole strony (w sekcji Studio Koncepcji oraz na dyskretnym dolnym pasku) możesz na żywo wybierać spośród 3 koncepcji narracji, 3 trybów ekspozycji fotografii oraz 5 palet kolorystycznych.",
      image: "assets/photos/magnolia-bloom.jpg",
      imageAlt: "Anna Mikulewicz wśród kwiatów magnolii"
    },
    {
      q: "Jak mogę zapisać się na spotkanie, zajęcia lub krąg?",
      a: "Skorzystaj z formularza kontaktowego — możesz od razu wybrać interesujący Cię obszar (np. rozmowa 1:1, spacer w naturze, joga i oddech lub krąg uważności) albo napisać bezpośrednio wiadomość e-mail.",
      image: "assets/photos/coastal-portrait.jpg",
      imageAlt: "Anna Mikulewicz — kontakt i zapisy"
    }
  ],

  socialLinks: [
    {
      platform: "Instagram",
      handle: "@annamikulewicz",
      desc: "Codzienne kadry z natury, mikro-praktyki oddechu i zapowiedzi kameralnych kręgów.",
      url: "https://www.instagram.com/",
      icon: "fa-brands fa-instagram",
      image: "assets/photos/magnolia-touch-wide.jpg",
      imageAlt: "Kadr z kwitnącą magnolią"
    },
    {
      platform: "Facebook",
      handle: "Anna Mikulewicz · Przestrzeń Uważności",
      desc: "Wydarzenia plenerowe, warsztaty weekendowe i artykuły z Dziennika Uważności.",
      url: "https://www.facebook.com/",
      icon: "fa-brands fa-facebook-f",
      image: "assets/photos/forest-serenity-wide.jpg",
      imageAlt: "Słoneczny poranek w lesie"
    },
    {
      platform: "YouTube / Nagrania",
      handle: "Praktyki Oddechu i Relaksacji",
      desc: "Prowadzone medytacje, skan ciała przed snem i krótkie sekwencje łagodnej jogi.",
      url: "https://www.youtube.com/",
      icon: "fa-brands fa-youtube",
      image: "assets/photos/yoga-meditation.jpg",
      imageAlt: "Praktyka medytacji i jogi"
    },
    {
      platform: "LinkedIn",
      handle: "Anna Mikulewicz",
      desc: "Współpraca warsztatowa, wellbeing, prelekcje o redukcji stresu i uważności w pracy.",
      url: "https://www.linkedin.com/",
      icon: "fa-brands fa-linkedin-in",
      image: "assets/photos/coastal-portrait.jpg",
      imageAlt: "Portret Anny Mikulewicz"
    }
  ],

  contact: {
    email: "kontakt@annamikulewicz.pl",
    phone: "+48 600 000 000",
    phoneHref: "+48600000000",
    location: "Trójmiasto / Pomorze · Sesje w plenerze, stacjonarne oraz Online",
    hours: "Wtorek – Sobota · w spokojnym rytmie po wcześniejszym umówieniu",
    /* Pozostaw puste dla uczciwego trybu statycznego (mailto + schowek) lub wklej URL Formspree/Web3Forms */
    formEndpoint: "",
    portrait: "assets/photos/coastal-portrait.jpg",
    portraitAlt: "Anna Mikulewicz — zaproszenie do kontaktu"
  }
};
