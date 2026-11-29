/* ==========================================================================
   KOMPENDIUM WIEDZY O JODZE + ENCYKLOPEDIA POJĘĆ A–Ż Z WYSZUKIWARKĄ
   (www09/js/compendium-data.js)
   - 4 rozdziały Kompendium (8 Członów, 8 Stylów, Biomechanika & Bandhy, 7 Czakr)
   - 62 hasła Encyklopedii Pojęć Jogi z morfologią sanskrytu i powiązaniami z asanami
   ========================================================================== */

"use strict";

window.AM_YOGA_V9_KNOWLEDGE = {
  compendiumTabs: [
    { id: "eight-limbs", label: "I · 8 Członów Patańdżalego", icon: "fa-solid fa-compass" },
    { id: "styles", label: "II · 8 Stylów i Ścieżek Jogi", icon: "fa-solid fa-layer-group" },
    { id: "biomechanics", label: "III · Bandhy, Drishti i Biomechanika", icon: "fa-solid fa-diagram-project" },
    { id: "chakras", label: "IV · 7 Czakr i Anatomia Subtelna", icon: "fa-solid fa-circle-nodes" }
  ],

  eightLimbs: [
    {
      num: "01",
      name: "Yama — Etyka wobec świata",
      sanskrit: "Yama · यम",
      pillars: "Ahimsa (niekrzywdzenie) · Satya (prawda) · Asteya (niekradzenie) · Brahmacharya (umiar energii) · Aparigraha (niezachłanność)",
      desc: "Pierwszy fundament Jogasutr regulujący relację ze światem i własnym ciałem. Na macie zaczyna się od Ahimsy: rezygnacji z agresywnego forsowania zakresów kosztem więzadeł.",
      practiceTip: "W wymagających pozycjach jak Hanumanasana czy Sirsasana wybierz wariant, w którym oddech pozostaje miękki i niespieszny."
    },
    {
      num: "02",
      name: "Niyama — Dyscyplina wewnętrzna",
      sanskrit: "Niyama · नियम",
      pillars: "Saucha (czystość) · Santosha (wdzięczność i zgoda) · Tapas (żar praktyki) · Svadhyaya (samopoznanie) · Ishvara Pranidhana (zaufanie)",
      desc: "Pięć codziennych postaw budujących wewnętrzną higienę psychiczną. Łączy wytrwałość Tapasu z łagodnością Santoshy — akceptacją tego, gdzie ciało jest dzisiaj.",
      practiceTip: "Obserwuj różnicę między prawą a lewą stroną ciała z ciekawością badacza (Svadhyaya), bez oceniania."
    },
    {
      num: "03",
      name: "Asana — Stabilna i wygodna pozycja",
      sanskrit: "Āsana · आसन",
      pillars: "Sutra II.46: „Sthira Sukham Āsanam” — równowaga siły (Sthira) i lekkości (Sukha)",
      desc: "W tradycji klasycznej asana przygotowuje układ nerwowy, powięź i kręgosłup do długotrwałego, bezbolesnego siedzenia w medytacji oraz swobodnego przepływu Prany.",
      practiceTip: "Nawet w Kruku (Bakasana) lub Wojowniku III rozluźnij mięśnie twarzy, szczęki i oczu — tam mieszka Sukha."
    },
    {
      num: "04",
      name: "Pranayama — Regulacja oddechu i energii",
      sanskrit: "Prāṇāyāma · प्राणायाम",
      pillars: "Puraka (wdech) · Antara Kumbhaka (zatrzymanie po wdechu) · Rechaka (wydech) · Bahya Kumbhaka (cisza po wydechu)",
      desc: "Świadome wydłużanie i subtelne kierowanie oddechem, stanowiące bezpośredni pomost pomiędzy autonomicznym układem nerwowym a aktywnością umysłu.",
      practiceTip: "Stosuj oddech Ujjayi podczas przejść siłowych, a wydłużony wydech lub Nadi Shodhana na zakończenie sesji."
    },
    {
      num: "05",
      name: "Pratyahara — Wycofanie zmysłów do wewnątrz",
      sanskrit: "Pratyāhāra · प्रत्याहार",
      pillars: "Odwrotność przebodźcowania · Przejście od jogi zewnętrznej (Bahiranga) do wewnętrznej (Antaranga)",
      desc: "Zdolność odłączenia uwagi od bodźców zewnętrznych niczym żółw chowający kończyny pod pancerz — zmysły przestają biec za każdym dźwiękiem i powiadomieniem.",
      practiceTip: "Skłony i pozycje takie jak Halasana (Pług) naturalnie indukują stan Pratyahary."
    },
    {
      num: "06",
      name: "Dharana — Jednopunktowe skupienie",
      sanskrit: "Dhāraṇā · धारणा",
      pillars: "Utrzymanie uwagi na jednym obiekcie: punkcie Drishti, dźwięku oddechu lub centrum serca",
      desc: "Trening uwagi kierowanej. Gdy umysł odpływa w planowanie lub wspomnienia, praktyk łagodnie sprowadza go z powrotem do wybranej kotwicy.",
      practiceTip: "Balanse jednonóż (Natarajasana, Garudasana, Ardha Chandrasana) natychmiast pokazują jakość Twojej Dharany."
    },
    {
      num: "07",
      name: "Dhyana — Nieprzerwany strumień medytacji",
      sanskrit: "Dhyāna · ध्यान",
      pillars: "Ciągłość uważności jak nieprzerwana struga przelewanego oliwnego oleju (Tailadhara)",
      desc: "Gdy wysiłek koncentracji (Dharana) ustępuje naturalnemu, bezwysiłkowemu trwaniu uwagi przy obiekcie bez rozproszeń.",
      practiceTip: "Stabilny siad w Padmasanie lub Sukhasanie z odciążonymi kolanami tworzy fizyczną bazę dla Dhyany."
    },
    {
      num: "08",
      name: "Samadhi — Pełna integracja i cisza umysłu",
      sanskrit: "Samādhi · समाधि",
      pillars: "Sutra I.2: „Yogaś Citta-Vṛtti-Nirodhaḥ” — ustanie poruszeń pola świadomości",
      desc: "Stan głębokiego wglądu, jedności i wewnętrznego pokoju, w którym znika podział na zestresowanego obserwatora i doświadczenie.",
      practiceTip: "Każda świadoma Savasana po rzetelnej praktyce daje przedsmak głębokiej integracji i ciszy."
    }
  ],

  styles: [
    {
      name: "Hatha Joga Klasyczna",
      sanskrit: "Haṭha Yoga (Ha = Słońce · Tha = Księżyc)",
      intensity: 2,
      tempo: "Spokojne, statyczne utrzymanie pozycji (5–10 oddechów)",
      lineage: "Swatmarama (Hatha Yoga Pradipika, XV w.) · Krishnamacharya",
      desc: "Korzeń wszystkich współczesnych szkół pracy z ciałem. Łączy dłuższe trwanie w asanach z Bandhami, Mudrami i Pranajamą, równoważąc pobudzenie słoneczne (Pingala) z wyciszeniem księżycowym (Ida).",
      samplePoses: ["sirsasana", "padmasana", "ardha-matsyendrasana", "dhanurasana"]
    },
    {
      name: "Ashtanga Vinyasa (Tradycja Mysore)",
      sanskrit: "Aṣṭāṅga Vinyāsa Yoga",
      intensity: 5,
      tempo: "Dynamiczne, stałe serie z oddechem Ujjayi i liczeniem Vinyas",
      lineage: "Sri K. Pattabhi Jois & T. Krishnamacharya (Mysore, Indie)",
      desc: "Zdyscyplinowany system sześciu ustalonych serii (Pierwsza: Yoga Chikitsa — terapia ciała; Druga: Nadi Shodhana — oczyszczanie układu nerwowego) oparty na Tristhanie: oddechu, asanie i punkcie Drishti.",
      samplePoses: ["chaturanga", "urdhva-mukha-svanasana", "navasana", "bakasana"]
    },
    {
      name: "Vinyasa Flow",
      sanskrit: "Vinyāsa Krama (układanie w szczególny, świadomy sposób)",
      intensity: 4,
      tempo: "Płynne, choreograficzne przejścia: 1 ruch = 1 oddech",
      lineage: "Współczesna ewolucja linii Krishnamacharyi",
      desc: "Kreatywna praktyka łącząca pozycje w płynne sekwencje prowadzące do tzw. pozycji szczytowej (Peak Pose), np. Króla Tańca, Półksiężyca czy Ośmiu Kątów.",
      samplePoses: ["virabhadrasana-iii", "ardha-chandrasana", "natarajasana", "astavakrasana"]
    },
    {
      name: "Joga Metodą B.K.S. Iyengara",
      sanskrit: "Iyengar Yoga · Precyzja i Terapia",
      intensity: 3,
      tempo: "Długie, analityczne trwanie z użyciem pomocy (klocki, paski, koce, krzesła)",
      lineage: "B.K.S. Iyengar (Pune, autor „Światła Jogi”)",
      desc: "Mistrzowska szkoła geometrii anatomicznej. Wprowadziła pomoce jogiczne, dzięki którym każda osoba — niezależnie od wieku i ograniczeń — może doświadczyć idealnej osi w Trikonasanie czy Sarvangasanie.",
      samplePoses: ["trikonasana", "virabhadrasana-ii", "sarvangasana", "halasana"]
    },
    {
      name: "Yin Joga Powięziowa",
      sanskrit: "Yin Yoga · Głęboka Tkanka Łączna",
      intensity: 1,
      tempo: "3 do 7 minut pasywnego trwania na chłodnych mięśniach",
      lineage: "Paul Grilley, Sarah Powers & Bernie Clark (synteza jogi i meridianów TCM)",
      desc: "Praktyka skierowana nie do mięśni (tkanek Yang), lecz do powięzi, więzadeł, torebek stawowych i meridianów poprzez łagodne, długotrwałe obciążenie grawitacyjne.",
      samplePoses: ["malasana", "gomukhasana", "anjaneyasana", "prasarita-padottanasana"]
    },
    {
      name: "Rocket & Power Arm-Balance Yoga",
      sanskrit: "Dynamiczna szkoła inwersji i balansów",
      intensity: 5,
      tempo: "Energetyzujące, progresywne budowanie siły obręczy barkowej i centrum",
      lineage: "Larry Schultz (San Francisco — adaptacja I, II i III serii Ashtangi)",
      desc: "Nowoczesne podejście odczarowujące trudne balanse na rękach i stanie na przedramionach poprzez inteligentne modyfikacje i wzmacnianie mięśnia zębatego przedniego.",
      samplePoses: ["pincha-mayurasana", "vasisthasana", "urdhva-dhanurasana", "hanumanasana"]
    },
    {
      name: "Kundalini i Kriya Joga",
      sanskrit: "Kuṇḍalinī Yoga · Praca z Praną, Mantrą i Mudrą",
      intensity: 3,
      tempo: "Rytmiczne zestawy ruchowo-oddechowe (Kriye), Bandhy i medytacja",
      lineage: "Tradycja tantryczno-jogiczna Indii",
      desc: "Skupia się na regulacji układu dokrewnego i nerwowego poprzez precyzyjne połączenie rytmicznego oddechu, zamków energetycznych (Mula, Uddiyana, Jalandhara), mudr dłoni oraz dźwięku.",
      samplePoses: ["padmasana", "ustrasana", "parivrtta-utkatasana", "vrksasana"]
    },
    {
      name: "Joga Restoratywna i Joga Nidra",
      sanskrit: "Restorative & Yoga Nidrā (Jogiczny Sen Świadomy)",
      intensity: 1,
      tempo: "Całkowite podparcie ciała wałkami i kocami (10–30 min)",
      lineage: "Judith Hanson Lasater · Swami Satyananda Saraswati",
      desc: "Głęboka regeneracja układu przywspółczulnego obniżająca poziom kortyzolu i wprowadzająca fale mózgowe alfa/theta pomiędzy czuwaniem a snem.",
      samplePoses: ["adho-mukha-svanasana", "vrksasana", "padmasana"]
    }
  ],

  biomechanics: [
    {
      title: "Hasta Bandha — Zamek Dłoni i Ochrona Nadgarstków",
      tag: "BALANSE NA RĘKACH",
      desc: "W pozycjach takich jak Bakasana, Vasisthasana, Chaturanga czy Pies z Głową w Dół nigdy nie opieraj ciężaru wyłącznie na pięcie dłoni przy nadgarstku. Rozczapierz palce, dociśnij opuszki oraz nasadę palca wskazującego i kciuka — środek dłoni lekko unosi się jak przyssawka, odciążając nerw pośrodkowy."
    },
    {
      title: "Pada Bandha — Trójkąt Podparcia Stopy",
      tag: "POZYCJE STOJĄCE",
      desc: "Stabilność w Drzewie (Vrksasana), Wojowniku III i Półksiężycu zaczyna się od trzech punktów na podeszwie: nasady palucha, nasady małego palca i środka pięty. Równomierny docisk tych punktów unosi łuk podłużny stopy i ustawia kolano dokładnie w osi biodra."
    },
    {
      title: "Maha Bandha — Trzy Główne Zamki Wewnętrzne",
      tag: "STABILIZACJA RDZENIA",
      desc: "1) Mula Bandha: subtelne uniesienie mięśni dna miednicy dające lekkość w przeskokach i balansach. 2) Uddiyana Bandha: zassanie dołu brzucha ku górze i w stronę kręgosłupa chroniące odcinek lędźwiowy. 3) Jalandhara Bandha: cofnięcie podbródka ku wcięciu szyjnemu regulujące zatokę szyjną w Świecy i Pranajamie."
    },
    {
      title: "Dziewięć Punktów Drishti — Dokąd patrzysz, tam podąża równowaga",
      tag: "NEUROFIZJOLOGIA WZROKU",
      desc: "Układ przedsionkowy i mięśnie podpotyliczne są bezpośrednio sprzężone z gałkami ocznymi. Rozbiegany wzrok natychmiast destabilizuje balans; miękkie zawieszenie spojrzenia w jednym punkcie (Nasagrai — czubek nosa, Hastagrai — dłoń, Padhayoragrai — palce stóp, Urdhva — niebo) wycisza korę przedczołową."
    },
    {
      title: "Bezpieczne Wygięcia w Tył — Wydłużenie przed Wygięciem",
      tag: "BIOMECHANIKA KRĘGOSŁUPA",
      desc: "Odcinek lędźwiowy (L1–L5) z natury zgina się łatwo, podczas gdy klatka piersiowa jest usztywniona żebrami. Dlatego w Urdhva Dhanurasanie, Ustrasanie i Królu Tańca najpierw wydłuż kość ogonową, otwórz zginacze bioder (psoas) i kieruj łuk wygięcia do odcinka piersiowego i mostka."
    },
    {
      title: "Zasada Pratikriyasany — Sztuka Pozycji Równoważącej",
      tag: "ARCHITEKTURA SEKWENCJI",
      desc: "Po głębokich wygięciach w tył nigdy nie przechodź gwałtownie do maksymalnego skłonu — najpierw zneutralizuj kręgosłup łagodnym skrętem lub Apanasaną. Po staniu na głowie (Sirsasana) zawsze pozostań w pozycji dziecka, aby ciśnienie krwi w naczyniach mózgowych wyrównało się bezpiecznie."
    }
  ],

  chakras: [
    {
      num: "01",
      name: "Muladhara — Czakra Podstawy (Korzenia)",
      sanskrit: "Mūlādhāra · Bija: LAM · Żywioł: Ziemia",
      color: "#a84b3e",
      plexus: "Splot krzyżowy i nadnercza · Poczucie bezpieczeństwa, uziemienia i stabilności w ciele",
      relatedPoses: ["vrksasana", "malasana", "virabhadrasana-ii", "prasarita-padottanasana"]
    },
    {
      num: "02",
      name: "Svadhisthana — Czakra Sakralna",
      sanskrit: "Svādhiṣṭhāna · Bija: VAM · Żywioł: Woda",
      color: "#c8763e",
      plexus: "Miednica i stawy biodrowe · Płynność ruchu, kreatywność, uwalnianie zamrożonych emocji",
      relatedPoses: ["anjaneyasana", "eka-pada-rajakapotasana", "ardha-chandrasana", "gomukhasana"]
    },
    {
      num: "03",
      name: "Manipura — Czakra Splotu Słonecznego",
      sanskrit: "Maṇipūra · Bija: RAM · Żywioł: Ogień (Agni)",
      color: "#b89232",
      plexus: "Splot trzewny i przepona · Wola, sprawczość, siła centrum i odwaga przekraczania barier",
      relatedPoses: ["bakasana", "navasana", "chaturanga", "vasisthasana", "parivrtta-utkatasana"]
    },
    {
      num: "04",
      name: "Anahata — Czakra Serca",
      sanskrit: "Anāhata · Bija: YAM · Żywioł: Powietrze",
      color: "#3d7a5a",
      plexus: "Splot sercowy, płuca i grasica · Współczucie, otwartość mostka, równowaga dawania i przyjmowania",
      relatedPoses: ["urdhva-dhanurasana", "natarajasana", "ustrasana", "dhanurasana", "urdhva-mukha-svanasana"]
    },
    {
      num: "05",
      name: "Vishuddha — Czakra Gardła",
      sanskrit: "Viśuddha · Bija: HAM · Żywioł: Przestrzeń (Akasha)",
      color: "#356b82",
      plexus: "Splot szyjny, krtań i tarczyca · Autentyczna ekspresja, oddech Ujjayi i zamek Jalandhara",
      relatedPoses: ["sarvangasana", "halasana", "ardha-matsyendrasana"]
    },
    {
      num: "06",
      name: "Ajna — Czakra Trzeciego Oka",
      sanskrit: "Ājñā · Bija: OM · Światło intuicji",
      color: "#4e4d82",
      plexus: "Szyszynka, przysadka i skrzyżowanie wzrokowe · Klarowność umysłu, wgląd i skupienie Drishti",
      relatedPoses: ["garudasana", "pincha-mayurasana", "adho-mukha-svanasana"]
    },
    {
      num: "07",
      name: "Sahasrara — Czakra Korony",
      sanskrit: "Sahasrāra · Cisza poza dźwiękiem · Lotos tysiąca płatków",
      color: "#7a4968",
      plexus: "Kora mózgowa · Pełna integracja, cisza medytacyjna i przekroczenie dualizmu",
      relatedPoses: ["sirsasana", "padmasana"]
    }
  ],

  encyclopediaDomains: [
    { id: "all", label: "Wszystkie hasła (64)" },
    { id: "sanskryt-asan", label: "Morfologia Sanskrytu i Asan" },
    { id: "filozofia", label: "Filozofia i Jogasutry" },
    { id: "pranajama", label: "Pranajama i Oddech" },
    { id: "anatomia-bandhy", label: "Bandhy, Drishti i Biomechanika" },
    { id: "mudry-medytacja", label: "Mudry, Mantry i Medytacja" },
    { id: "energetyka", label: "Czakry, Nadi i Prana" }
  ],

  encyclopedia: [
    {
      term: "Adho",
      sanskrit: "Adho · अधो",
      letter: "A",
      domain: "sanskryt-asan",
      domainLabel: "Morfologia Sanskrytu",
      definition: "Rdzeń sanskrycki oznaczający kierunek „w dół” lub „skierowany ku ziemi”. Przeciwieństwo słowa Urdhva (w górę).",
      etymology: "Przykład: Adho Mukha Svanasana — Pies z Głową (Twarzą) Skierowaną w Dół.",
      relatedPoses: ["adho-mukha-svanasana"]
    },
    {
      term: "Agni",
      sanskrit: "Agni · अग्नि",
      letter: "A",
      domain: "energetyka",
      domainLabel: "Czakry i Prana",
      definition: "Wewnętrzny ogień metaboliczny, trawienny i transformacyjny w jodze oraz Ajurwedzie, zlokalizowany w rejonie splotu słonecznego (Manipura).",
      etymology: "Pobudzają go balanse na rękach, Navasana, skręty oraz oddech Kapalabhati.",
      relatedPoses: ["navasana", "parivrtta-utkatasana", "bakasana"]
    },
    {
      term: "Ahimsa",
      sanskrit: "Ahiṃsā · अहिंसा",
      letter: "A",
      domain: "filozofia",
      domainLabel: "Filozofia i Jogasutry",
      definition: "Pierwsza i najważniejsza zasada Yamy: niekrzywdzenie w myśli, słowie i działaniu. W praktyce asan oznacza głęboki szacunek dla anatomicznych granic własnego ciała.",
      etymology: "A = brak + Himsa = przemoc, ranienie.",
      relatedPoses: []
    },
    {
      term: "Anahata",
      sanskrit: "Anāhata Cakra · अनाहत",
      letter: "A",
      domain: "energetyka",
      domainLabel: "Czakry i Prana",
      definition: "Czwarte centrum energetyczne położone na wysokości mostka i serca; dosłownie oznacza „dźwięk nieuderzony” (pierwotny rytm życia). Odpowiada za empatię i odwagę otwartości.",
      etymology: "Harmonizowana przez wygięcia piersiowe i pracę z ramionami.",
      relatedPoses: ["urdhva-dhanurasana", "ustrasana", "natarajasana"]
    },
    {
      term: "Anjali Mudra",
      sanskrit: "Añjali Mudrā · अञ्जलि मुद्रा",
      letter: "A",
      domain: "mudry-medytacja",
      domainLabel: "Mudry i Medytacja",
      definition: "Gest złączenia wnętrz dłoni na wysokości mostka wyrażający szacunek, skupienie oraz harmonijne połączenie prawej i lewej strony układu nerwowego.",
      etymology: "Towarzyszy pozdrowieniu Namaste, rozpoczyna Powitania Słońca i stabilizuje skręty.",
      relatedPoses: ["parivrtta-utkatasana", "malasana", "vrksasana"]
    },
    {
      term: "Antara Kumbhaka",
      sanskrit: "Antara Kumbhaka · अन्तर कुम्भक",
      letter: "A",
      domain: "pranajama",
      domainLabel: "Pranajama i Oddech",
      definition: "Świadome, bezwysiłkowe zatrzymanie oddechu po pełnym wdechu (Puraka), zwiększające tolerancję na dwutlenek węgla i wyostrzające uwagę.",
      etymology: "Antara = wewnętrzny · Kumbhaka = pełne naczynie / dzban.",
      relatedPoses: ["padmasana"]
    },
    {
      term: "Apana Vayu",
      sanskrit: "Apāna Vāyu · अपान वायु",
      letter: "A",
      domain: "energetyka",
      domainLabel: "Czakry i Prana",
      definition: "Jeden z pięciu głównych nurtów energii życiowej (Prana Vayus) działający od pępka w dół — odpowiada za uziemienie, eliminację napięć, wydech i stabilność miednicy.",
      etymology: "Wzmacniany w przysiadzie Malasana i pozycjach stojących.",
      relatedPoses: ["malasana", "virabhadrasana-ii"]
    },
    {
      term: "Aparigraha",
      sanskrit: "Aparigraha · अपरिग्रह",
      letter: "A",
      domain: "filozofia",
      domainLabel: "Filozofia i Jogasutry",
      definition: "Piąta Yama oznaczająca niezachłanność, niegromadzenie i wolność od kurczowego przywiązania — również do ambicji „perfekcyjnego” wyglądu asany.",
      etymology: "Uczy odpuszczania napięcia na każdym wydechu.",
      relatedPoses: []
    },
    {
      term: "Ardha",
      sanskrit: "Ardha · अर्ध",
      letter: "A",
      domain: "sanskryt-asan",
      domainLabel: "Morfologia Sanskrytu",
      definition: "Przedrostek sanskrycki oznaczający „połowę” lub „częściowy wariant” pozycji — wcale nie łatwiejszy, często wymagający niezwykłej precyzji asymetrycznej.",
      etymology: "Przykłady: Ardha Chandrasana (Półksiężyc), Ardha Matsyendrasana (Pół-Władca Ryb).",
      relatedPoses: ["ardha-chandrasana", "ardha-matsyendrasana"]
    },
    {
      term: "Asana",
      sanskrit: "Āsana · आसन",
      letter: "A",
      domain: "filozofia",
      domainLabel: "Filozofia i Jogasutry",
      definition: "Trzeci człon ośmiostopniowej jogi Patańdżalego. Pierwotnie oznaczał „sposób siedzenia” do medytacji; w Hatha Jodze rozwinął się w bogaty system pozycji kształtujących siłę, elastyczność i równowagę.",
      etymology: "Rdzeń Ās = siedzieć, przebywać z obecnością.",
      relatedPoses: ["padmasana", "sirsasana"]
    },
    {
      term: "Ashtanga",
      sanskrit: "Aṣṭāṅga · अष्टाङ्ग",
      letter: "A",
      domain: "filozofia",
      domainLabel: "Filozofia i Jogasutry",
      definition: "Dosłownie „osiem członów” (Ashta = osiem, Anga = kończyna/gałąź). Określa zarówno klasyczną ścieżkę filozoficzną Patańdżalego, jak i dynamiczną metodę Ashtanga Vinyasa z Mysore.",
      etymology: "Yama, Niyama, Asana, Pranayama, Pratyahara, Dharana, Dhyana, Samadhi.",
      relatedPoses: ["chaturanga", "urdhva-mukha-svanasana"]
    },
    {
      term: "Avidya",
      sanskrit: "Avidyā · अविद्या",
      letter: "A",
      domain: "filozofia",
      domainLabel: "Filozofia i Jogasutry",
      definition: "Błędne postrzeganie rzeczywistości i brak wglądu — pierwsza z pięciu uciążliwości umysłu (Klesha), polegająca na myleniu tego, co zmienne i chwilowe, z naszą prawdziwą naturą.",
      etymology: "A = nie + Vidya = wiedza, jasne widzenie.",
      relatedPoses: []
    },
    {
      term: "Baddha",
      sanskrit: "Baddha · बद्ध",
      letter: "B",
      domain: "sanskryt-asan",
      domainLabel: "Morfologia Sanskrytu",
      definition: "Słowo oznaczający „związany”, „zamknięty” lub „spleciony” (bind). Wskazuje na chwyt dłoni za plecami, wokół uda lub stopy domykający obieg energii w pozycji.",
      etymology: "Przykłady: Baddha Konasana (Związany Kąt), Baddha Padmasana.",
      relatedPoses: ["gomukhasana", "padmasana"]
    },
    {
      term: "Bahya Kumbhaka",
      sanskrit: "Bāhya Kumbhaka · बाह्य कुम्भक",
      letter: "B",
      domain: "pranajama",
      domainLabel: "Pranajama i Oddech",
      definition: "Zatrzymanie oddechu na pustych płucach po pełnym wydechu. Stanowi bazę do założenia pełnego zamka brzusznego Uddiyana Bandha.",
      etymology: "Bahya = zewnętrzny.",
      relatedPoses: []
    },
    {
      term: "Bandha",
      sanskrit: "Bandha · बन्ध",
      letter: "B",
      domain: "anatomia-bandhy",
      domainLabel: "Bandhy i Biomechanika",
      definition: "Wewnętrzny „zamek” lub pieczęć mięśniowo-powięziowa i energetyczna stabilizująca oś ciała od stóp i dłoni po dno miednicy, przeponę i gardło.",
      etymology: "Główne zamki: Mula, Uddiyana, Jalandhara (razem: Maha Bandha) oraz Hasta i Pada Bandha.",
      relatedPoses: ["bakasana", "sirsasana", "pincha-mayurasana"]
    },
    {
      term: "Bhakti Joga",
      sanskrit: "Bhakti Yoga · भक्ति योग",
      letter: "B",
      domain: "filozofia",
      domainLabel: "Filozofia i Jogasutry",
      definition: "Jedna z czterech klasycznych ścieżek jogi (obok Jnana, Karma i Raja Jogi) — ścieżka serca, wdzięczności, śpiewu mantr (Kirtan) i bezinteresownej miłości.",
      etymology: "Symbolem oddania Bhakti jest postać Hanumana.",
      relatedPoses: ["hanumanasana", "anjaneyasana"]
    },
    {
      term: "Bhastrika",
      sanskrit: "Bhastrikā · भस्त्रिका",
      letter: "B",
      domain: "pranajama",
      domainLabel: "Pranajama i Oddech",
      definition: "„Oddech Miecha Kowalskiego” — energiczna pranajama, w której zarówno wdech, jak i wydech są równe, dynamiczne i napędzane pracą przepony.",
      etymology: "Silnie dotlenia i rozgrzewa; niezalecana tuż przed snem oraz przy nadciśnieniu.",
      relatedPoses: ["padmasana"]
    },
    {
      term: "Bhramari",
      sanskrit: "Bhrāmarī · भ्रामरी",
      letter: "B",
      domain: "pranajama",
      domainLabel: "Pranajama i Oddech",
      definition: "„Oddech Czarnego Trzmiela” — technika polegająca na wydawaniu niskiego, mruczącego dźwięku podczas długiego wydechu. Wibracja krtani i czaszki błyskawicznie uspokaja układ limbiczny.",
      etymology: "Zwiększa endogenną produkcję tlenku azotu aż kilkunastokrotnie.",
      relatedPoses: ["padmasana"]
    },
    {
      term: "Bija Mantra",
      sanskrit: "Bīja Mantra · बीज मन्त्र",
      letter: "B",
      domain: "mudry-medytacja",
      domainLabel: "Mudry i Medytacja",
      definition: "Jednosylabowa „mantra nasienna” (LAM, VAM, RAM, YAM, HAM, OM), której wibracja akustyczna odpowiada poszczególnym czakrom.",
      etymology: "Bija = ziarno, nasienie.",
      relatedPoses: []
    },
    {
      term: "Chakra (Czakra)",
      sanskrit: "Cakra · चक्र",
      letter: "C",
      domain: "energetyka",
      domainLabel: "Czakry i Prana",
      definition: "Dosłownie „koło” lub „wir”. W anatomii subtelnej jogi siedem głównych ośrodków leżących wzdłuż osi kręgosłupa (Sushumna), odpowiadających głównym splotom nerwowym i gruczołom dokrewnym.",
      etymology: "Od Muladhary u podstawy miednicy po Sahasrarę na szczycie głowy.",
      relatedPoses: ["sirsasana", "urdhva-dhanurasana"]
    },
    {
      term: "Chaturanga",
      sanskrit: "Caturaṅga · चतुरङ्ग",
      letter: "C",
      domain: "sanskryt-asan",
      domainLabel: "Morfologia Sanskrytu",
      definition: "„Cztery człony / podpory”. W asanie Chaturanga Dandasana oznacza podparcie na dwóch dłoniach i dwóch stopach z łokciami zgiętymi pod kątem 90 stopni przy żebrach.",
      etymology: "Od tego słowa wywodzi się również starożytny indyjski przodek szachów.",
      relatedPoses: ["chaturanga"]
    },
    {
      term: "Chin Mudra / Jnana Mudra",
      sanskrit: "Cin Mudrā · चिन्मुद्रा",
      letter: "C",
      domain: "mudry-medytacja",
      domainLabel: "Mudry i Medytacja",
      definition: "Klasyczna pieczęć medytacyjna dłoni łącząca opuszkę kciuka i palca wskazującego przy wyprostowanych pozostałych trzech palcach (wnętrzem dłoni w górę = Chin, w dół = Jnana).",
      etymology: "Subtelnie domyka obwód czuciowy dłoni i pogłębia oddech przeponowy.",
      relatedPoses: ["padmasana", "natarajasana"]
    },
    {
      term: "Chitta Vritti",
      sanskrit: "Citta Vṛtti · चित्त वृत्ति",
      letter: "C",
      domain: "filozofia",
      domainLabel: "Filozofia i Jogasutry",
      definition: "Wirujące poruszenia, fale i nawykowe narracje pola świadomości (Chitta). Według Patańdżalego celem jogi jest ich wyciszenie (Nirodhah), niczym tafli jeziora, przez którą widać dno.",
      etymology: "Kluczowa definicja z Jogasutry I.2.",
      relatedPoses: []
    },
    {
      term: "Dandasana",
      sanskrit: "Daṇḍāsana · दण्डासन",
      letter: "D",
      domain: "sanskryt-asan",
      domainLabel: "Morfologia Sanskrytu",
      definition: "„Pozycja Kija” — bazowy siad prosty pod kątem 90 stopni między nogami a kręgosłupem, będący punktem wyjścia dla wszystkich skłonów siedzących i Okrętu.",
      etymology: "Danda = laska, pionowa podpora kręgosłupa.",
      relatedPoses: ["navasana", "chaturanga"]
    },
    {
      term: "Dharana",
      sanskrit: "Dhāraṇā · धारणा",
      letter: "D",
      domain: "filozofia",
      domainLabel: "Filozofia i Jogasutry",
      definition: "Szósty człon jogi: umiejętność zakotwiczenia uwagi w jednym wybranym punkcie bez rozpraszania, poprzedzająca medytację Dhyana.",
      etymology: "Rdzeń Dhṛ = utrzymywać, podtrzymywać.",
      relatedPoses: ["virabhadrasana-iii", "garudasana"]
    },
    {
      term: "Dhyana",
      sanskrit: "Dhyāna · ध्यान",
      letter: "D",
      domain: "mudry-medytacja",
      domainLabel: "Mudry i Medytacja",
      definition: "Siódmy człon jogi — medytacja właściwa, stan nieprzerwanego, spokojnego i bezwysiłkowego kontaktu świadomości z chwilą obecną. Z sanskryckiego Dhyana wywodzą się chińskie Chan i japońskie Zen.",
      etymology: "Ciągły strumień uważności.",
      relatedPoses: ["padmasana"]
    },
    {
      term: "Drishti",
      sanskrit: "Dṛṣṭi · दृष्टि",
      letter: "D",
      domain: "anatomia-bandhy",
      domainLabel: "Bandhy i Biomechanika",
      definition: "Skoncentrowany, lecz pozbawiony napięcia punkt zawieszenia wzroku podczas praktyki asan. Stabilizuje równowagę fizyczną i zapobiega rozproszeniu umysłu.",
      etymology: "W Ashtanga Jodze wyróżnia się 9 kanonicznych punktów Drishti.",
      relatedPoses: ["bakasana", "natarajasana", "virabhadrasana-ii", "trikonasana"]
    },
    {
      term: "Eka Pada",
      sanskrit: "Eka Pāda · एक पाद",
      letter: "E",
      domain: "sanskryt-asan",
      domainLabel: "Morfologia Sanskrytu",
      definition: "Określenie sanskryckie oznaczające „jednonóż” (Eka = jeden, Pada = stopa/noga). Sygnalizuje warianty asymetryczne wymagające stabilizacji miednicy.",
      etymology: "Przykład: Eka Pada Rajakapotasana (Jednonogi Król Gołębi).",
      relatedPoses: ["eka-pada-rajakapotasana"]
    },
    {
      term: "Guny (Sattva, Rajas, Tamas)",
      sanskrit: "Triguṇa · त्रिगुण",
      letter: "G",
      domain: "filozofia",
      domainLabel: "Filozofia i Jogasutry",
      definition: "Trzy fundamentalne jakości natury (Prakriti): Tamas (bezwładność, ciężkość, senność), Rajas (pobudzenie, niepokój, pośpiech) oraz Sattva (przejrzystość, harmonia i lekkość). Praktyka jogi przekształca Tamas i Rajas w Sattvę.",
      etymology: "Guna = nić lub powróz splatający świat zjawisk.",
      relatedPoses: []
    },
    {
      term: "Hatha",
      sanskrit: "Haṭha · हठ",
      letter: "H",
      domain: "filozofia",
      domainLabel: "Filozofia i Jogasutry",
      definition: "W ujęciu ezoterycznym unia sylab „Ha” (energia słoneczna, wdech, ciepło) i „Tha” (energia księżycowa, wydech, chłód); dosłownie także „zdecydowany wysiłek”.",
      etymology: "Zjednoczenie biegunów pobudzenia i regeneracji w układzie nerwowym.",
      relatedPoses: ["sirsasana", "sarvangasana"]
    },
    {
      term: "Hasta Bandha",
      sanskrit: "Hasta Bandha · हस्त बन्ध",
      letter: "H",
      domain: "anatomia-bandhy",
      domainLabel: "Bandhy i Biomechanika",
      definition: "Aktywne ukorzenienie dłoni na macie poprzez dociśnięcie obwodu śródręcza i opuszek palców, chroniące stawy nadgarstkowe we wszystkich podporach i balansach.",
      etymology: "Hasta = dłoń.",
      relatedPoses: ["bakasana", "astavakrasana", "vasisthasana", "adho-mukha-svanasana"]
    },
    {
      term: "Ida i Pingala Nadi",
      sanskrit: "Iḍā & Piṅgalā Nāḍī",
      letter: "I",
      domain: "energetyka",
      domainLabel: "Czakry i Prana",
      definition: "Dwa spiralne kanały energetyczne oplatające kręgosłup: Ida kończy się w lewym nozdrzu i odpowiada za układ przywspółczulny (chłód, odpoczynek), a Pingala w prawym nozdrzu za układ współczulny (działanie, ciepło).",
      etymology: "Równoważone oddechem naprzemiennym Nadi Shodhana.",
      relatedPoses: ["padmasana"]
    },
    {
      term: "Jalandhara Bandha",
      sanskrit: "Jālandhara Bandha · जालन्धर बन्ध",
      letter: "J",
      domain: "anatomia-bandhy",
      domainLabel: "Bandhy i Biomechanika",
      definition: "„Zamek Gardła” — uniesienie mostka przy jednoczesnym delikatnym cofnięciu i opuszczeniu podbródka ku wcięciu jarzmowemu. Stosowany podczas zatrzymań oddechu oraz naturalnie obecny w Świecy i Pługu.",
      etymology: "Stymuluje zatokę szyjną i zwalnia rytm serca.",
      relatedPoses: ["sarvangasana", "halasana"]
    },
    {
      term: "Kapalabhati",
      sanskrit: "Kapālabhāti · कपालभाति",
      letter: "K",
      domain: "pranajama",
      domainLabel: "Pranajama i Oddech",
      definition: "„Lśniąca Czaszka” — oczyszczająca technika (Kriya i Pranajama) oparta na krótkich, sprężystych wydechach przez nos przy aktywnym podciąganiu dołu brzucha oraz całkowicie biernych, odruchowych wdechach.",
      etymology: "Kapala = czaszka · Bhati = światło, jasność.",
      relatedPoses: ["padmasana"]
    },
    {
      term: "Karuna i Maitri",
      sanskrit: "Karuṇā & Maitrī · करुणा मैत्री",
      letter: "K",
      domain: "filozofia",
      domainLabel: "Filozofia i Jogasutry",
      definition: "Współczucie (Karuna) oraz życzliwość pełna przyjaźni (Maitri) wymienione w Jogasutrze I.33 jako klucze do zachowania pogodnego umysłu wobec siebie i innych.",
      etymology: "Psychologiczne antidotum na surowy wewnętrzny krytycyzm.",
      relatedPoses: []
    },
    {
      term: "Klesha (Pięć Uciążliwości)",
      sanskrit: "Kleśa · क्लेश",
      letter: "K",
      domain: "filozofia",
      domainLabel: "Filozofia i Jogasutry",
      definition: "Pięć korzeni cierpienia psychologicznego wg Patańdżalego: Avidya (niewiedza), Asmita (nadmierne ego), Raga (przywiązanie do przyjemności), Dvesha (awersja/lęk przed dyskomfortem) i Abhinivesha (lęk egzystencjalny).",
      etymology: "Rozpuszczane przez uważną praktykę i samopoznanie.",
      relatedPoses: []
    },
    {
      term: "Kona",
      sanskrit: "Koṇa · कोण",
      letter: "K",
      domain: "sanskryt-asan",
      domainLabel: "Morfologia Sanskrytu",
      definition: "Słowo sanskryckie oznaczające „kąt”. Pojawia się w wielu geometrycznych nazwach asan.",
      etymology: "Przykłady: Trikonasana (Trzy Kąty / Trójkąt), Baddha Konasana (Związany Kąt), Upavistha Konasana.",
      relatedPoses: ["trikonasana"]
    },
    {
      term: "Kosha (Pięć Powłok Istoty)",
      sanskrit: "Pañca Maya Kośa · कोश",
      letter: "K",
      domain: "filozofia",
      domainLabel: "Filozofia i Jogasutry",
      definition: "Model pięciu warstw człowieka z Taittiriya Upaniszady: Annamaya (ciało fizyczne), Pranamaya (oddech i energia), Manomaya (myśli i emocje), Vijnanamaya (mądrość i intuicja) oraz Anandamaya (głęboki spokój).",
      etymology: "Joga oddziałuje jednocześnie na wszystkie pięć powłok.",
      relatedPoses: []
    },
    {
      term: "Kumbhaka",
      sanskrit: "Kumbhaka · कुम्भक",
      letter: "K",
      domain: "pranajama",
      domainLabel: "Pranajama i Oddech",
      definition: "Faza zatrzymania oddechu w Pranajamie — serce klasycznych praktyk Hatha Jogi. Wykonywana zawsze bez zaciskania gardła i bez napięcia w skroniach.",
      etymology: "Kumbha = gliniany dzban utrzymujący energię.",
      relatedPoses: ["padmasana"]
    },
    {
      term: "Mala",
      sanskrit: "Mālā · माला",
      letter: "M",
      domain: "mudry-medytacja",
      domainLabel: "Mudry i Medytacja",
      definition: "Tradycyjny sznur 108 koralików zakończony koralikiem Guru (Meru), służący do odliczania powtórzeń mantry (Japa) lub cykli oddechowych. Również rdzeń nazwy Malasana.",
      etymology: "Przesuwany kciukiem i palcem środkowym (z pominięciem wskazującego).",
      relatedPoses: ["malasana"]
    },
    {
      term: "Mula Bandha",
      sanskrit: "Mūla Bandha · मूल बन्ध",
      letter: "M",
      domain: "anatomia-bandhy",
      domainLabel: "Bandhy i Biomechanika",
      definition: "„Zamek Korzenia” — subtelna aktywacja mięśni dna miednicy (środka krocza), dająca stabilizację kości krzyżowej i poczucie lekkości w unoszeniu ciała nad ziemię.",
      etymology: "Mula = korzeń, podstawa. Nie jest to twarde zaciskanie pośladków!",
      relatedPoses: ["bakasana", "sirsasana", "hanumanasana"]
    },
    {
      term: "Mudra",
      sanskrit: "Mudrā · मुद्रा",
      letter: "M",
      domain: "mudry-medytacja",
      domainLabel: "Mudry i Medytacja",
      definition: "Symboliczny i neurosensoryczny „gest” lub „pieczęć” (najczęściej dłoni, oczu lub całego ciała), kierujący uwagę oraz pobudzający bogate reprezentacje czuciowe dłoni w korze mózgowej.",
      etymology: "Przykłady: Anjali, Chin, Jnana, Hakini, Viparita Karani Mudra.",
      relatedPoses: ["padmasana", "natarajasana"]
    },
    {
      term: "Mukha",
      sanskrit: "Mukha · मुख",
      letter: "M",
      domain: "sanskryt-asan",
      domainLabel: "Morfologia Sanskrytu",
      definition: "Słowo sanskryckie oznaczające „twarz”, „oblicze” lub „pysk”. Pomaga natychmiast odczytać kierunek ustawienia ciała w asanie.",
      etymology: "Adho Mukha (twarzą w dół), Urdhva Mukha (twarzą w górę), Gomukhasana (Głowa Krowy).",
      relatedPoses: ["adho-mukha-svanasana", "urdhva-mukha-svanasana", "gomukhasana"]
    },
    {
      term: "Nadi Shodhana",
      sanskrit: "Nāḍī Śodhana · नाडी शोधन",
      letter: "N",
      domain: "pranajama",
      domainLabel: "Pranajama i Oddech",
      definition: "Naprzemienne oddychanie nozdrzami przy użyciu gestu dłoni Vishnu Mudra (wdech lewym → wydech prawym → wdech prawym → wydech lewym). Harmonizuje układ autonomiczny.",
      etymology: "Nadi = kanał subtelny · Shodhana = oczyszczanie.",
      relatedPoses: ["padmasana"]
    },
    {
      term: "Namaste",
      sanskrit: "Namaste · नमस्ते",
      letter: "N",
      domain: "filozofia",
      domainLabel: "Filozofia i Jogasutry",
      definition: "Tradycyjne pozdrowienie oznaczające dosłownie „kłaniam się Tobie” (Namah + Te) — wyraz wzajemnego szacunku i uznania wspólnego światła świadomości w drugim człowieku.",
      etymology: "Wypowiadane z dłońmi w Anjali Mudra.",
      relatedPoses: []
    },
    {
      term: "Om (AUM)",
      sanskrit: "Oṃ / Praṇava · ॐ",
      letter: "O",
      domain: "mudry-medytacja",
      domainLabel: "Mudry i Medytacja",
      definition: "Pierwotna sylaba dźwiękowa (Pranava) składająca się z czterech elementów: A (czuwanie, wibracja w brzuchu), U (śnienie, wibracja w klatce), M (głęboki sen, rezonans w czaszce) oraz ciszy po wybrzmieniu (Turiya).",
      etymology: "Opisana szczegółowo w Mandukya Upaniszadzie.",
      relatedPoses: ["padmasana"]
    },
    {
      term: "Pada",
      sanskrit: "Pāda · पाद",
      letter: "P",
      domain: "sanskryt-asan",
      domainLabel: "Morfologia Sanskrytu",
      definition: "W nazwach asan oznacza „stopę” lub „nogę”, a w strukturze księgi Jogasutr — jeden z czterech „rozdziałów” (Samadhi Pada, Sadhana Pada, Vibhuti Pada, Kaivalya Pada).",
      etymology: "Przykłady: Prasarita Padottanasana, Eka Pada Rajakapotasana.",
      relatedPoses: ["prasarita-padottanasana", "eka-pada-rajakapotasana"]
    },
    {
      term: "Paripurna",
      sanskrit: "Paripūrṇa · परिपूर्ण",
      letter: "P",
      domain: "sanskryt-asan",
      domainLabel: "Morfologia Sanskrytu",
      definition: "Określenie oznaczające „pełny”, „kompletny” lub „całkowity” wyraz danej pozycji (w odróżnieniu od wariantu Ardha — częściowego).",
      etymology: "Przykład: Paripurna Navasana (Pełny Okręt z prostymi nogami).",
      relatedPoses: ["navasana"]
    },
    {
      term: "Parivrtta",
      sanskrit: "Parivṛtta · परिवृत्त",
      letter: "P",
      domain: "sanskryt-asan",
      domainLabel: "Morfologia Sanskrytu",
      definition: "Kluczowy termin oznaczający „skręcony” lub „odwrócony wokół osi” (revolved). Wskazuje rotację klatki piersiowej w stronę przeciwną do otwartego wariantu Utthita.",
      etymology: "Przykład: Parivrtta Utkatasana (Odwrócone / Skręcone Krzesło).",
      relatedPoses: ["parivrtta-utkatasana"]
    },
    {
      term: "Prana",
      sanskrit: "Prāṇa · प्राण",
      letter: "P",
      domain: "energetyka",
      domainLabel: "Czakry i Prana",
      definition: "Siła witalna i subtelna energia życiowa przenikająca oddech, zmysły i procesy fizjologiczne. W węższym znaczeniu (Prana Vayu) — nurt energii wznoszącej w obszarze klatki piersiowej.",
      etymology: "Pra = naprzód + An = oddychać, ożywiać.",
      relatedPoses: ["urdhva-dhanurasana", "padmasana"]
    },
    {
      term: "Prasarita",
      sanskrit: "Prasārita · प्रसारित",
      letter: "P",
      domain: "sanskryt-asan",
      domainLabel: "Morfologia Sanskrytu",
      definition: "„Szeroko rozpostarty” lub „rozciągnięty wszerz” — odnosi się do szerokiego rozstawu stóp lub ramion.",
      etymology: "Przykład: Prasarita Padottanasana.",
      relatedPoses: ["prasarita-padottanasana"]
    },
    {
      term: "Pratikriyasana",
      sanskrit: "Pratikriyāsana · प्रतिक्रियासन",
      letter: "P",
      domain: "anatomia-bandhy",
      domainLabel: "Bandhy i Biomechanika",
      definition: "„Pozycja równoważąca / kontr-pozycja” wykonywana po intensywnej asanie w celu zneutralizowania napięć osiowych w kręgosłupie i powięzi (np. Balasana po Sirsasanie).",
      etymology: "Fundament mądrego układania sekwencji Vinyasa Krama.",
      relatedPoses: ["sirsasana", "urdhva-dhanurasana"]
    },
    {
      term: "Psoas (Mięsień Duszy)",
      sanskrit: "Musculus Iliopsoas",
      letter: "P",
      domain: "anatomia-bandhy",
      domainLabel: "Bandhy i Biomechanika",
      definition: "Mięsień biodrowo-lędźwiowy — jedyny mięsień łączący bezpośrednio kręgosłup lędźwiowy (Th12–L5) z kośćmi udowymi i powięziowo z przeponą. Kurczy się odruchowo w reakcji stresu „walcz lub uciekaj”.",
      etymology: "Uwalniany w Niskim Wykroku, Wielbłądzie, Królu Gołębi i Hanumanasanie.",
      relatedPoses: ["anjaneyasana", "ustrasana", "hanumanasana", "eka-pada-rajakapotasana"]
    },
    {
      term: "Puraka i Rechaka",
      sanskrit: "Pūraka & Recaka",
      letter: "P",
      domain: "pranajama",
      domainLabel: "Pranajama i Oddech",
      definition: "Techniczne nazwy dwóch aktywnych faz cyklu oddechowego w Pranajamie: Puraka oznacza płynny, kontrolowany wdech, natomiast Rechaka — powolny, całkowity wydech.",
      etymology: "Wydłużenie Rechaki względem Puraki (np. 1:2) wycisza układ współczulny.",
      relatedPoses: []
    },
    {
      term: "Salamba i Niralamba",
      sanskrit: "Sālamba & Nirālamba",
      letter: "S",
      domain: "sanskryt-asan",
      domainLabel: "Morfologia Sanskrytu",
      definition: "Para przeciwstawnych przedrostków: Salamba oznacza „z podparciem” (ramion, dłoni lub pomocy), a Niralamba — „bez podparcia”, utrzymywany wyłącznie siłą mięśni głębokich.",
      etymology: "Przykłady: Salamba Sirsasana i Salamba Sarvangasana.",
      relatedPoses: ["sirsasana", "sarvangasana"]
    },
    {
      term: "Samadhi",
      sanskrit: "Samādhi · समाधि",
      letter: "S",
      domain: "filozofia",
      domainLabel: "Filozofia i Jogasutry",
      definition: "Ósmy, najwyższy człon ścieżki Patańdżalego: stan pełnego skupienia, harmonii i niedualnego wglądu, będący zwieńczeniem medytacji Dhyana.",
      etymology: "Sama = razem, całkowicie + Dha = położyć, zintegrować.",
      relatedPoses: ["padmasana"]
    },
    {
      term: "Samskara",
      sanskrit: "Saṃskāra · संस्कार",
      letter: "S",
      domain: "filozofia",
      domainLabel: "Filozofia i Jogasutry",
      definition: "Subtelny ślad pamięciowy, nawykowy wzorzec emocjonalny lub somatyczny zapisany w układzie nerwowym i ciele wskutek powtarzanych doświadczeń.",
      etymology: "Uważna praktyka pozwala zauważyć nawykowe reakcje i zastąpić je nowymi ścieżkami.",
      relatedPoses: []
    },
    {
      term: "Santosha",
      sanskrit: "Santoṣa · सन्तोष",
      letter: "S",
      domain: "filozofia",
      domainLabel: "Filozofia i Jogasutry",
      definition: "Druga Niyama: wewnętrzne zadowolenie, spokój i głęboka wdzięczność za chwilę obecną, nieuzależniona od zewnętrznych osiągnięć.",
      etymology: "Chroni praktykującego przed pułapką perfekcjonizmu na macie.",
      relatedPoses: []
    },
    {
      term: "Savasana",
      sanskrit: "Śavāsana · शवासन",
      letter: "S",
      domain: "mudry-medytacja",
      domainLabel: "Mudry i Medytacja",
      definition: "Końcowa pozycja głębokiego relaksu w leżeniu na wznak. Fizycznie najprostsza, lecz mentalnie jedna z najtrudniejszych — integruje neuroplastyczne efekty całej praktyki.",
      etymology: "Śava = nieruchome ciało; sztuka świadomego odpuszczania kontroli.",
      relatedPoses: []
    },
    {
      term: "Supta",
      sanskrit: "Supta · सुप्त",
      letter: "S",
      domain: "sanskryt-asan",
      domainLabel: "Morfologia Sanskrytu",
      definition: "Określenie sanskryckie oznaczające „leżący na plecach” lub „spoczywający” (reclined / supine).",
      etymology: "Przykłady: Supta Baddha Konasana (Leżący Motyl), Supta Virasana.",
      relatedPoses: []
    },
    {
      term: "Surya Namaskar",
      sanskrit: "Sūrya Namaskāra · सूर्य नमस्कार",
      letter: "S",
      domain: "sanskryt-asan",
      domainLabel: "Morfologia Sanskrytu",
      definition: "„Powitanie Słońca” — kanoniczna sekwencja 12 połączonych oddechem pozycji (skłonów, deski Chaturanga, Psa z Głową w Górę i w Dół), rozgrzewająca wszystkie łańcuchy mięśniowo-powięziowe.",
      etymology: "Surya = Słońce · Namaskara = pokłon pełen szacunku.",
      relatedPoses: ["chaturanga", "urdhva-mukha-svanasana", "adho-mukha-svanasana"]
    },
    {
      term: "Uddiyana Bandha",
      sanskrit: "Uḍḍīyana Bandha · उड्डीयान बन्ध",
      letter: "U",
      domain: "anatomia-bandhy",
      domainLabel: "Bandhy i Biomechanika",
      definition: "„Wzlatujący Zamek” — uniesienie przepony i cofnięcie dolnej ściany brzucha w głąb i ku górze. W wersji subtelnej stabilizuje kręgosłup podczas balansów, inwersji i przeskoków.",
      etymology: "Uddiyana = wznosić się, lecieć w górę.",
      relatedPoses: ["pincha-mayurasana", "bakasana", "virabhadrasana-iii", "navasana"]
    },
    {
      term: "Ujjayi",
      sanskrit: "Ujjāyī · उज्जायी",
      letter: "U",
      domain: "pranajama",
      domainLabel: "Pranajama i Oddech",
      definition: "„Zwycięski Oddech” — technika oddychania przez nos z delikatnym zwężeniem głośni w gardle, dająca cichy, kojący dźwięk podobny do szumu fal morskich. Reguluje ciśnienie wewnątrzbrzuszne i rytm praktyki.",
      etymology: "Podstawowy oddech w Vinyasie i Ashtanga Jodze.",
      relatedPoses: ["virabhadrasana-ii", "chaturanga", "sirsasana"]
    },
    {
      term: "Urdhva i Utthita",
      sanskrit: "Ūrdhva & Utthita",
      letter: "U",
      domain: "sanskryt-asan",
      domainLabel: "Morfologia Sanskrytu",
      definition: "Dwa kluczowe określenia kierunkowe: Urdhva oznacza „wzniesiony ku górze” (np. Urdhva Dhanurasana, Urdhva Mukha Svanasana), natomiast Utthita — „wydłużony / rozciągnięty” (np. Utthita Trikonasana).",
      etymology: "Wskazują aktywną ekspansję i uniesienie przeciw grawitacji.",
      relatedPoses: ["urdhva-dhanurasana", "urdhva-mukha-svanasana", "trikonasana"]
    }
  ]
};
