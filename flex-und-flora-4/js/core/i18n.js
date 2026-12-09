// UI language (interface chrome: menus, buttons, messages, portfolio) — PL / DE / EN.
// Exercise CONTENT stays DE/PL (promptDe/promptPl) and is NOT translated here.
// Dictionary format: 'key': ['pl', 'de', 'en'] — index resolved via LANGS.

export const LANGS = ['pl', 'de', 'en'];

const DICT = {
  // ——— dokument ———
  'doc.title': [
    'Deutsch & Mathe 4 · Lernstudio (Flex & Flora / Flo 4 DE ↔ PL)',
    'Deutsch & Mathe 4 · Lernstudio (Flex & Flora / Flo 4 DE ↔ PL)',
    'German & Maths 4 · Study Studio (Flex & Flora / Flo 4 DE ↔ PL)',
  ],
  'doc.desc': [
    'Interaktywna aplikacja i gra edukacyjna DE↔PL dla 4. klasy Grundschule: Deutsch (Flex und Flora 4) oraz Mathematik (Flex und Flo 4) — quizy, dyktando TTS, Kopfrechnen-Blitz, Stellenwerttafel, fiszki i portfolio.',
    'Interaktive Lern-App DE↔PL für die 4. Klasse der Grundschule: Deutsch (Flex und Flora 4) und Mathematik (Flex und Flo 4) — Quiz, Diktat mit TTS, Kopfrechnen-Blitz, Stellenwerttafel, Karten und Portfolio.',
    'Interactive DE↔PL learning app for grade 4: German (Flex und Flora 4) and Maths (Flex und Flo 4) — quizzes, TTS dictation, speed-arithmetic, place-value table, flashcards and portfolio.',
  ],

  // ——— powłoka: pasek górny, nawigacja, stopka ———
  'shell.skip': ['Przejdź do treści', 'Zum Inhalt springen', 'Skip to content'],
  'shell.brandSub': ['Deutsch & Mathe · DE↔PL', 'Deutsch & Mathe · DE↔PL', 'German & Maths · DE↔PL'],
  'shell.brandAria': ['Deutsch 4 Lernstudio – Strona główna', 'Deutsch 4 Lernstudio – Startseite', 'Deutsch 4 study studio – Home'],
  'shell.navAria': ['Nawigacja główna', 'Hauptnavigation', 'Main navigation'],
  'nav.start': ['Start', 'Start', 'Home'],
  'nav.sprache': ['Sprache', 'Sprache', 'Grammar'],
  'nav.schreiben': ['Schreiben', 'Schreiben', 'Spelling'],
  'nav.lesen': ['Lesen', 'Lesen', 'Reading'],
  'nav.texte': ['Texte', 'Texte', 'Writing'],
  'nav.mathe': ['Mathe', 'Mathe', 'Maths'],
  'nav.fiszki': ['Fiszki', 'Karten', 'Cards'],
  'nav.test': ['Test', 'Test', 'Quiz'],
  'shell.uiLangGroup': ['Język interfejsu', 'Sprache der Oberfläche', 'Interface language'],
  'shell.hintGroup': ['Tryb języka / Sprachmodus', 'Sprachmodus / Hint mode', 'Language / hint mode'],
  'shell.hintOn': ['DE+PL', 'DE+PL', 'DE+PL'],
  'shell.hintOff': ['Tylko DE', 'Nur DE', 'DE only'],
  'shell.hintOnTitle': [
    'Niemiecki + podpowiedzi po polsku włączone',
    'Deutsch + polnische Hinweise eingeschaltet',
    'German + Polish hints enabled',
  ],
  'shell.hintOffTitle': [
    'Tylko niemiecki (tłumaczenie PL po kliknięciu „PL?")',
    'Nur Deutsch (Übersetzung auf „PL?"-Klick)',
    'German only (Polish translation on “PL?” click)',
  ],
  'shell.fontAria': ['Powiększ czcionkę / Große Schrift', 'Große Schrift / Larger text', 'Larger text'],
  'shell.fontTitle': ['Większa czcionka i odstępy (ułatwienie czytania)', 'Größere Schrift und Abstände (Lesehilfe)', 'Bigger font and spacing (reading aid)'],
  'shell.soundAria': ['Dźwięki efektów / Töne', 'Effekt-Töne / Sound effects', 'Sound effects'],
  'shell.starsTitle': ['Twoje gwiazdki / Deine Sterne', 'Deine Sterne / Your stars', 'Your stars'],
  'shell.noscriptH': ['Wymagany JavaScript', 'JavaScript erforderlich', 'JavaScript required'],
  'shell.noscriptP': [
    'Włącz obsługę JavaScript w przeglądarce, aby korzystać z aplikacji Deutsch 4 Lernstudio.',
    'Bitte JavaScript im Browser aktivieren, um die App Deutsch 4 Lernstudio zu nutzen.',
    'Please enable JavaScript in your browser to use the Deutsch 4 study studio app.',
  ],
  'shell.footerNote': [
    '<strong>Klasse 4 Lernstudio · Deutsch &amp; Mathe (DE ↔ PL)</strong> — niezależna aplikacja do nauki z autorskimi zadaniami i tekstami, dopasowana zakresem do <em>Flex und Flora 4 Deutsch</em> oraz <em>Flex und Flo 4 Mathematik</em> (Grundschule, klasa 4). Nie zawiera skanów ani materiałów objętych prawem autorskim wydawnictwa Westermann / Diesterweg.',
    '<strong>Klasse 4 Lernstudio · Deutsch &amp; Mathe (DE ↔ PL)</strong> — unabhängige Lern-App mit eigenen Aufgaben und Texten, abgestimmt auf <em>Flex und Flora 4 Deutsch</em> und <em>Flex und Flo 4 Mathematik</em> (Grundschule, 4. Klasse). Enthält keine Scans oder urheberrechtlich geschützten Materialien des Verlags Westermann / Diesterweg.',
    '<strong>Grade 4 study studio · German &amp; Maths (DE ↔ PL)</strong> — an independent learning app with original exercises and texts, aligned with <em>Flex und Flora 4 German</em> and <em>Flex und Flo 4 Maths</em> (primary school, grade 4). It contains no scans or copyrighted material from Westermann / Diesterweg.',
  ],
  'shell.footerSelf': ['Das kann ich jetzt!', 'Das kann ich jetzt!', 'What I can do now!'],
  'shell.footerGlossary': ['Słowniczek poleceń', 'Befehle-Wörterbuch', 'Command glossary'],
  'shell.footerCatalog': ['← Katalog projektów', '← Projekt-Katalog', '← Project catalogue'],
  'shell.mobileNavAria': ['Nawigacja mobilna', 'Mobile Navigation', 'Mobile navigation'],

  // ——— wspólne przyciski / etykiety ———
  'common.back': ['Zurück', 'Zurück', 'Back'],
  'common.backHome': ['Alle Themenhefte', 'Alle Themenhefte', 'All workbooks'],
  'common.check': ['Prüfen · Sprawdź', 'Prüfen', 'Check'],
  'common.next': ['Weiter · Dalej', 'Weiter', 'Next'],
  'common.result': ['Ergebnis · Wynik', 'Ergebnis', 'Result'],
  'common.close': ['Zamknij', 'Schließen', 'Close'],
  'common.cancel': ['Anuluj', 'Abbrechen', 'Cancel'],
  'common.listen': ['Vorlesen', 'Vorlesen', 'Read aloud'],
  'common.listenSlow': ['Langsam', 'Langsam', 'Slow'],
  'common.rule': ['Regel', 'Regel', 'Rule'],
  'common.practice': ['Üben', 'Üben', 'Practise'],
  'common.nowPractice': ['Jetzt üben →', 'Jetzt üben →', 'Practise now →'],
  'common.niveauAll': ['Alle Niveaus (I–III)', 'Alle Niveaus (I–III)', 'All levels (I–III)'],
  'common.niveau1': ['● Niveau I · Basis', '● Niveau I · Basis', '● Level I · Basics'],
  'common.niveau2': ['●● Niveau II · Standard', '●● Niveau II · Standard', '●● Level II · Standard'],
  'common.niveau3': ['●●● Niveau III · Knobel', '●●● Niveau III · Knobel', '●●● Level III · Puzzle'],
  'common.niveauBadgeTitle': ['Poziom trudności', 'Niveau', 'Difficulty level'],
  'common.niveauIBasis': ['I · Basis', 'I · Basis', 'I · Basics'],
  'common.niveauIStandard': ['II · Standard', 'II · Standard', 'II · Standard'],
  'common.niveauIIKnobel': ['III · Knobel', 'III · Knobel', 'III · Puzzle'],
  'common.progress': ['Postęp', 'Fortschritt', 'Progress'],
  'common.textsCount': ['{N} tekstów', '{N} Texte', '{N} texts'],
  'common.savedCount': ['{N} zapisanych', '{N} gespeichert', '{N} saved'],

  // ——— toasty / modal (app.js) ———
  'toast.hintOn': ['Tryb DE + PL: podpowiedzi polskie włączone.', 'Modus DE+PL: polnische Hinweise eingeschaltet.', 'DE+PL mode: Polish hints on.'],
  'toast.hintOff': ['Modus „Tylko DE“: kliknij „PL?“, gdy potrzebujesz tłumaczenia.', 'Modus „Nur DE“: „PL?“ klicken für die Übersetzung.', 'DE-only mode: click “PL?” for a translation.'],
  'toast.uiPl': ['Język interfejsu: polski.', 'Oberfläche: Polnisch.', 'Interface language: Polish.'],
  'toast.uiDe': ['Język interfejsu: niemiecki.', 'Oberfläche: Deutsch.', 'Interface language: German.'],
  'toast.uiEn': ['Język interfejsu: angielski.', 'Oberfläche: Englisch.', 'Interface language: English.'],
  'toast.fontLarge': ['Powiększona czcionka i większe odstępy włączone.', 'Größere Schrift und Abstände aktiv.', 'Bigger font and spacing on.'],
  'toast.fontNormal': ['Standardowy rozmiar czcionki.', 'Standard-Schriftgröße.', 'Standard font size.'],
  'toast.soundOn': ['Dźwięki efektów włączone.', 'Effekt-Töne eingeschaltet.', 'Sound effects on.'],
  'toast.soundOff': ['Dźwięki efektów wyciszone.', 'Effekt-Töne stumm.', 'Sound effects off.'],
  'tts.unsupported': [
    'Twoja przeglądarka nie obsługuje czytania na głos (Web Speech API).',
    'Dein Browser unterstützt die Vorlesefunktion (Web Speech API) nicht.',
    'Your browser does not support read-aloud (Web Speech API).',
  ],
  'tts.failed': [
    'Nie udało się odtworzyć głosu DE. Sprawdź dźwięk lub głos niemiecki w systemie.',
    'Die deutsche Stimme konnte nicht abgespielt werden. Prüfe Audio oder die deutsche Systemstimme.',
    'The German voice could not be played. Check your audio or the German system voice.',
  ],
  'modal.resetTitle': ['Wyzerować wszystkie postępy?', 'Alle Fortschritte zurücksetzen?', 'Reset all progress?'],
  'modal.resetBody': [
    'Usuniesz zdobyte gwiazdki, wyniki działów, status fiszek i zapisane teksty w tej przeglądarce. Jeśli chcesz, najpierw pobierz kopię JSON.',
    'Du entfernst Sterne, Karten-Fortschritte, Einheiten-Ergebnisse und gespeicherte Texte in diesem Browser. Lade vorher ggf. ein JSON-Backup herunter.',
    'This removes stars, unit results, flashcard status and saved texts from this browser. Download a JSON backup first if you like.',
  ],
  'modal.resetOk': ['Tak, wyzeruj', 'Ja, zurücksetzen', 'Yes, reset'],

  // ——— home ———
  'home.tag': ['Grundschule · 4. Klasse · DE ↔ PL', 'Grundschule · 4. Klasse · DE ↔ PL', 'Primary school · Grade 4 · DE ↔ PL'],
  'home.title1': ['Deutsch & Mathe 4', 'Deutsch & Mathe 4', 'German & Maths 4'],
  'home.title2': ['mit Fiete & Lotta!', 'mit Fiete & Lotta!', 'with Fiete & Lotta!'],
  'home.desc': [
    'Interaktywne Themenhefte według koncepcji <strong>Flex und Flora 4 (Deutsch)</strong> i <strong>Flex und Flo 4 (Mathematik)</strong> — na trzech poziomach trudności (I–III), z lektorem i polską pomocą.',
    'Interaktive Themenhefte nach dem Konzept von <strong>Flex und Flora 4 (Deutsch)</strong> &amp; <strong>Flex und Flo 4 (Mathematik)</strong> — auf drei Niveaustufen (I–III), mit Vorlesefunktion und polnischer Hilfe.',
    'Interactive workbooks modelled on <strong>Flex und Flora 4 (German)</strong> &amp; <strong>Flex und Flo 4 (Maths)</strong> — three difficulty levels (I–III), with read-aloud and Polish support.',
  ],
  'home.descHint': [
    '4 zeszyty z języka niemieckiego oraz pełny dział matematyki dla 4. klasy Grundschule: 108 zadań, dyktando TTS, Kopfrechnen-Blitz, tabela pozycyjna do 1 000 000 i fiszki DE↔PL.',
    '4 Hefte Deutsch und das komplette Mathe-Heft für die 4. Klasse: 108 Aufgaben, Diktat mit TTS, Kopfrechnen-Blitz, Stellenwerttafel bis 1 000 000 und Karten DE↔PL.',
    '4 German workbooks plus the full maths book for grade 4: 108 exercises, TTS dictation, speed arithmetic, place-value table to 1,000,000 and DE↔PL flashcards.',
  ],
  'home.ctaQuick': ['Szybka runda (5)', 'Schnell-Mix (5)', 'Quick round (5)'],
  'home.ctaMathe': ['Matematyka 4 · NOWOŚĆ', 'Mathematik 4 · NEU', 'Maths 4 · NEW'],
  'home.ctaDiktat': ['Dyktando Hör-Diktat (TTS)', 'Hör-Diktat (TTS)', 'Dictation (TTS)'],
  'home.statsAria': ['Twoje statystyki', 'Deine Statistiken', 'Your statistics'],
  'home.goal': ['Tagesziel · Dziś', 'Tagesziel · Heute', 'Daily goal · Today'],
  'home.streakOne': ['seria nauki', 'Tag Serie', 'day streak'],
  'home.streakMany': ['serii nauki', 'Tage Serie', 'day streak'],
  'home.streakLabel': ['Seria nauki', 'Lernserie', 'Learning streak'],
  'home.accuracy': ['Trafność', 'Trefferquote', 'Accuracy'],
  'home.greetNew': ['Hallo{X}! Bereit für Deutsch & Mathe 4?', 'Hallo{X}! Bereit für Deutsch & Mathe 4?', 'Hi{X}! Ready for German & Maths 4?'],
  'home.greetHalf': ['Super Start{X}! Noch {N} bis zum Tagesziel!', 'Super Start{X}! Noch {N} bis zum Tagesziel!', 'Great start{X}! {N} more to reach the daily goal!'],
  'home.greetDone': ['Klasse gemacht{X}! Tagesziel erreicht!', 'Klasse gemacht{X}! Tagesziel erreicht!', 'Well done{X}! Daily goal reached!'],
  'home.eyebrowDe': ['Lernpaket Deutsch 4 · 4 Kompetenzbereiche', 'Lernpaket Deutsch 4 · 4 Kompetenzbereiche', 'German 4 learning pack · 4 skill areas'],
  'home.pickHeft': ['Wybierz swój Themenheft · Wybierz zeszyt', 'Wähle dein Themenheft', 'Choose your workbook'],
  'home.ownPace': ['Ucz się we własnym tempie! (I · II · III)', 'Arbeite in deinem eigenen Tempo! (I · II · III)', 'Work at your own pace! (I · II · III)'],
  'home.eyebrowMathe': ['Lernpaket Mathematik 4 · towarzysz Flex und Flo', 'Lernpaket Mathematik 4 · Flex und Flo Companion', 'Maths 4 learning pack · Flex und Flo companion'],
  'home.matheHead': ['Mathematyka 4 · Klasa 4 (NOWOŚĆ)', 'Mathematik 4 · 4. Klasse (NEU)', 'Maths 4 · Grade 4 (NEW)'],
  'home.matheMeta': ['7 działów (43 zadania) + 3 trenerzy interaktywni', '7 Themen (43 Aufgaben) + 3 interaktive Trainer', '7 topics (43 exercises) + 3 interactive trainers'],
  'home.matheLabel': ['Matematyka 4 · Do 1 000 000', 'Mathematik 4 · Bis 1 000 000', 'Maths 4 · Up to 1,000,000'],
  'home.matheTitle': ['Matematyka 4 · Liczby, rachunki, geometria i wielkości', 'Mathematik 4 · Zahlen, Rechnen, Geometrie &amp; Größen', 'Maths 4 · Numbers, arithmetic, geometry & measures'],
  'home.matheDesc': [
    'Zakres liczbowy do 1 000 000, rachunek pisemny, punkt przed kreską, geometria z rysunkami SVG, zadania z treścią, ułamki i diagramy.',
    'Zahlenraum bis 1 000 000, schriftliches Rechnen, Punkt vor Strich, Geometrie mit SVG-Skizzen, Sachrechnen, Brüche und Diagramme.',
    'Number range to 1,000,000, column arithmetic, order of operations, geometry with SVG sketches, word problems, fractions and charts.',
  ],
  'home.matheHint': [
    'Pełny program matematyki 4. klasy z rysunkami SVG, klawiaturą numeryczną, lektorem niemieckich liczb oraz słowniczkiem pojęć matematycznych DE↔PL.',
    'Kompletter Mathematik-Lehrplan der 4. Klasse mit SVG-Skizzen, Zifferntastatur, Vorlesefunktion für Zahlen und Mathematik-Wörterbuch DE↔PL.',
    'Full grade-4 maths curriculum with SVG sketches, number pad, German number read-aloud and a DE↔PL maths glossary.',
  ],
  'home.matheTopics': [
    ['Do 1 000 000', '+ / − pisemnie', '· / : &amp; punkt przed kreską', 'Geometria i bryły', 'Wielkości i zadania z treścią', 'Ułamki i dane', 'Powtórka: Mathearbeit'],
    ['Bis 1 000 000', '+ / − schriftlich', '· / : &amp; Punkt vor Strich', 'Geometrie &amp; Körper', 'Größen &amp; Sachrechnen', 'Brüche &amp; Daten', 'Prüfung: Mathearbeit'],
    ['To 1,000,000', '+ / − column', '· / : &amp; order of ops', 'Geometry &amp; solids', 'Measures &amp; word problems', 'Fractions & data', 'Test prep: maths exam'],
  ],
  'home.openTopics': ['Otwórz 7 tematów →', '7 Themen öffnen →', 'Open 7 topics →'],
  'home.blitz': ['Kopfrechnen-Blitz', 'Kopfrechnen-Blitz', 'Speed arithmetic'],
  'home.tafel': ['Stellenwerttafel (TTS)', 'Stellenwerttafel (TTS)', 'Place-value table (TTS)'],
  'home.units': ['Kalkulator jednostek', 'Einheiten-Rechner', 'Unit converter'],
  'home.eyebrowBeilagen': ['Cyfrowe dodatki · Pomocniki z pakietu', 'Digitale Beilagen · Begleitmaterial', 'Digital extras · Companion tools'],
  'home.beilagenHead': ['Wachlarz, fiszki i test Stoppschild', 'Wachlarz, Karten und Stoppschild-Test', 'Spelling fan, flashcards & stop-sign test'],
  'home.fiszkiTitle': ['Słówka i fiszki', 'Fachwörter &amp; Karten', 'Terms & flashcards'],
  'home.fiszkiDesc': ['{N} opanowanych · w tym polecenia z książki!', '{N} gemeistert · inkl. Befehle aus dem Buch!', '{N} mastered · incl. textbook commands!'],
  'home.faecherTitle': ['Wachlarz ortograficzny', 'Rechtschreib-Fächer', 'Spelling fan'],
  'home.faecherDesc': ['5 strategii pisowni: kołysanie, wydłużanie, wyprowadzanie…', '5 Rechtschreib-Strategien: Schwingen, Verlängern, Ableiten…', '5 spelling strategies: swing, lengthen, derive…'],
  'home.stopTitle': ['Stoppschild · Test', 'Stoppschild · Test', 'Stop sign · Test'],
  'home.stopDesc': ['Krótki test diagnostyczny z podpowiedzią, co powtórzyć.', 'Kurzer Diagnose-Test mit Tipp, was zu wiederholen ist.', 'Short diagnostic test with revision tips.'],
  'home.portfolioTitle': ['„Das kann ich jetzt!“', '„Das kann ich jetzt!“', '“What I can do now!”'],
  'home.portfolioDesc': ['Portfolio postępów, odznaki i dyplom do wydruku.', 'Fortschritts-Portfolio, Abzeichen und Diplom zum Ausdrucken.', 'Progress portfolio, badges and a printable certificate.'],
  'home.mascotAlt': [
    'Fiete der Fuchs und Lotta die Eule — Twoi pomocnicy do nauki niemieckiego',
    'Fiete der Fuchs und Lotta die Eule — deine Lernbegleiter',
    'Fiete the fox and Lotta the owl — your learning buddies',
  ],

  // ——— heft (views/heft.js) ———
  'heft.mix': ['Heft-Mix (6)', 'Heft-Mix (6)', 'Workbook mix (6)'],
  'heft.mixDesc': ['6 mieszanych zadań z całego zeszytu', '6 gemischte Aufgaben aus dem ganzen Heft', '6 mixed exercises from the whole workbook'],
  'heft.backHeft': ['Zurück zum Heft', 'Zurück zum Heft', 'Back to workbook'],
  'heft.diktatStart': ['Hör-Diktat starten', 'Hör-Diktat starten', 'Start dictation'],
  'heft.diktatBannerH': ['Interaktywne Hör-Diktat (Dyktando ze słuchu DE)', 'Interaktives Hör-Diktat (Diktat aus dem Hören)', 'Interactive dictation (listening)'],
  'heft.diktatBannerP': [
    'Lektor czyta słowo lub zdanie po niemiecku (normalnie i wolno). Wpisujesz z pomocą klawiatury <strong>ä ö ü ß</strong>, a aplikacja podświetla każdą literę!',
    'Die Sprachausgabe liest Wort oder Satz auf Deutsch (normal und langsam). Du tippst mit <strong>ä ö ü ß</strong> — die App markiert jeden Buchstaben!',
    'The voice reads a word or sentence in German (normal and slow). Type using <strong>ä ö ü ß</strong> — the app highlights every letter!',
  ],
  'heft.diktatL1': ['I · Słowa (6)', 'I · Wörter (6)', 'I · Words (6)'],
  'heft.diktatL2': ['II · Trudne (6)', 'II · Schwere (6)', 'II · Tricky (6)'],
  'heft.diktatL3': ['III · Zdania (6)', 'III · Sätze (6)', 'III · Sentences (6)'],
  'heft.savedIn': ['Wynik zapisany w zeszycie i portfolio.', 'Ergebnis im Heft und Portfolio gespeichert.', 'Result saved in the workbook and portfolio.'],
  'heft.newRecord': ['Nowy rekord! Bonus: +{N} ★!', 'Neuer Rekord! Bonus: +{N} ★!', 'New record! Bonus: +{N} ★!'],
  'heft.faecherBtn': ['Wachlarz ortograficzny', 'Rechtschreib-Fächer', 'Spelling fan'],
  'heft.filterAria': ['Filtr poziomu trudności', 'Filter der Niveaustufe', 'Difficulty filter'],
  'heft.bestTitle': ['Najlepszy wynik: {N}%', 'Bestwert: {N}%', 'Best score: {N}%'],
  'heft.closeRuleAria': ['Zamknij ściągawkę', 'Merkkasten schließen', 'Close the key box'],
  'heft.ruleBadge': ['{C} · Merkkasten', '{C} · Merkkasten', '{C} · Key box'],
  'heft.taskCount': ['{N} zadanie', '{N} Aufgabe', '{N} exercise'],
  'heft.tasksCount': ['{N} zadania', '{N} Aufgaben', '{N} exercises'],
  'heft.bestPct': [' · Najlepszy: ', ' · Bestwert: ', ' · Best: '],
  'heft.savedMathe': ['Wynik zapisany w dziale Mathematik 4 i portfolio.', 'Ergebnis in Mathematik 4 und Portfolio gespeichert.', 'Result saved in Maths 4 and portfolio.'],

  // ——— sesja ćwiczeń (views/exercise.js) ———
  'quiz.umlautAria': ['Niemieckie znaki specjalne', 'Deutsche Sonderzeichen', 'German special characters'],
  'quiz.numKeysAria': ['Cyfry i znaki matematyczne', 'Ziffern und Rechenzeichen', 'Digits and math symbols'],
  'quiz.ttsTitle': ['Vorlesen (DE)', 'Vorlesen (DE)', 'Read aloud (German)'],
  'quiz.sylbenLabel': ['Sylaby', 'Silben', 'Syllables'],
  'quiz.answerPh': ['Deine Antwort…', 'Deine Antwort…', 'Your answer…'],
  'quiz.partsCount': ['({N} części)', '({N} Teile)', '({N} parts)'],
  'store.badBackup': [
    'Nieprawidłowy plik kopii zapasowej.',
    'Ungültige Backup-Datei.',
    'Invalid backup file.',
  ],
  // ——— portfolio (views/portfolio.js) ———
  'port.title': ["Diagnoza i „Das kann ich jetzt!“", "Diagnose-Check & „Das kann ich jetzt!“", "Diagnostic check & “What I can do now!”"],
  'port.desc': ["Krótki test jak w <em>Diagnoseheft</em>, lista samooceny, odznaki i dyplom do wydruku.", "Kurzer Test wie im <em>Diagnoseheft</em>, Selbstcheck-Liste, Abzeichen und Diplom zum Ausdrucken.", "A short test like the <em>Diagnoseheft</em>, self-check list, badges and a printable certificate."],
  'port.print': ["Drukuj", "Drucken", "Print"],
  'port.tabDiag': ["🛑 Stoppschild · Test", "🛑 Stoppschild · Test", "🛑 Stop sign · Test"],
  'port.tabPortfolio': ["🏆 „Das kann ich jetzt!“ ({N}/{A})", "🏆 „Das kann ich jetzt!“ ({N}/{A})", "🏆 “What I can do now!” ({N}/{A})"],
  'port.diagH': ["Stoppschild: rozpocznij test diagnostyczny", "Stoppschild: Diagnose-Test starten", "Stop sign: start the diagnostic test"],
  'port.diagP': ["Sprawdź, które działy już świetnie umiesz, a co warto jeszcze poćwiczyć (bez stresującego timera!).", "Sieh, welche Themen du sicher kannst und was du noch üben solltest (ohne stressigen Timer!).", "See which topics you have mastered and what to practise more (no stressful timer!)."],
  'port.diagStep1': ["1. Zakres (działy):", "1. Umfang (Hefte):", "1. Scope (books):"],
  'port.scopeAll': ["Wszystko (niemiecki + matma)", "Alles (Deutsch + Mathe)", "Everything (German + maths)"],
  'port.scopeDe': ["Niemiecki (Sprache + Schreiben)", "Deutsch (Sprache + Schreiben)", "German (grammar + spelling)"],
  'port.scopeMa': ["Matematyka 4", "Mathematik 4", "Maths 4"],
  'port.scopeSp': ["Zeszyt 1: Sprache", "Heft 1: Sprache", "Book 1: Grammar"],
  'port.scopeSc': ["Zeszyt 2: Schreiben", "Heft 2: Schreiben", "Book 2: Spelling"],
  'port.diagStep2': ["2. Poziom trudności (Niveau):", "2. Schwierigkeit (Niveau):", "2. Difficulty (level):"],
  'port.nivMix': ["Mieszane (I–III)", "Gemischt (I–III)", "Mixed (I–III)"],
  'port.diagStep3': ["3. Liczba pytań:", "3. Anzahl der Fragen:", "3. Number of questions:"],
  'port.tasksN': ["{N} zadań", "{N} Aufgaben", "{N} exercises"],
  'port.diagStart': ["Rozpocznij test diagnostyczny ({N})", "Diagnose-Test starten ({N})", "Start the diagnostic test ({N})"],
  'port.lastResults': ["Ostatnie wyniki testów", "Letzte Testergebnisse", "Recent test results"],
  'port.certAria': ["Dyplom postępów", "Fortschritts-Urkunde", "Progress certificate"],
  'port.certEyebrow': ["Klasa 4 · Portfolio: niemiecki i matma", "Klasse 4 · Deutsch & Mathe Portfolio", "Grade 4 · German & maths portfolio"],
  'port.certH': ["Dyplom „Das kann ich jetzt!“", "„Das kann ich jetzt!“ Urkunde", "“What I can do now!” certificate"],
  'port.certSub': ["Klasa 4 Grundschule · towarzysz Flex & Flora / Flo 4", "Klasse 4 Grundschule · Flex & Flora / Flo 4 Companion", "Grade 4 primary school · Flex & Flora / Flo 4 companion"],
  'port.nameLabel': ["Imię ucznia / Name:", "Name:", "Student name:"],
  'port.namePh': ["np. Maja / Kacper", "z. B. Maja / Kacper", "e.g. Maya / Adam"],
  'port.forName': ["Dla", "Für", "For"],
  'port.starsCollected': ["Zebrane gwiazdki", "Gesammelte Sterne", "Stars collected"],
  'port.accuracy': ["Trafność: {N}", "Trefferquote: {N}", "Accuracy: {N}"],
  'port.spracheLabel': ["Badanie języka", "Sprache untersuchen", "Language study"],
  'port.schreibenLabel': ["Poprawne pisanie", "Richtig schreiben", "Correct spelling"],
  'port.lesenLabel': ["Czytanie i teksty", "Lesen & Texte", "Reading & writing"],
  'port.book1': ["Zeszyt 1", "Heft 1", "Book 1"],
  'port.diktate': ["Dyktanda: {N}", "Diktate: {N}", "Dictations: {N}"],
  'port.ownTexts': ["Teksty i prace własne", "Texte und eigene Arbeiten", "Texts and own work"],
  'port.blitz': ["Blitz: {N}", "Blitz: {N}", "Blitz: {N}"],
  'port.badgesEyebrow': ["Odznaki odkrywcy", "Entdecker-Abzeichen", "Explorer badges"],
  'port.badgesTitle': ["Twoje odznaki ({N} / {A})", "Deine Abzeichen ({N} / {A})", "Your badges ({N} / {A})"],
  'port.checklistH': ["Lista kontrolna portfolio: „Das kann ich jetzt!“", "Portfolio-Checkliste: „Das kann ich jetzt!“", "Portfolio checklist: “What I can do now!”"],
  'port.checklistP': ["Zaznacz umiejętności, z którymi czujesz się już pewnie (jak na końcu zeszytu Flex und Flora 4):", "Hake Fähigkeiten ab, die du sicher kannst (wie am Ende von Flex und Flora 4):", "Tick the skills you feel confident about (like at the end of Flex und Flora 4):"],
  'port.backupH': ["Kopia zapasowa postępów (localStorage)", "Fortschritts-Backup (localStorage)", "Progress backup (localStorage)"],
  'port.backupP': ["Wszystkie postępy zapisują się lokalnie w Twojej przeglądarce. Możesz pobrać kopię JSON (np. żeby przenieść na tablet) lub zresetować dane.", "Alle Fortschritte werden lokal in deinem Browser gespeichert. Du kannst ein JSON-Backup herunterladen (z. B. für ein Tablet) oder die Daten zurücksetzen.", "All progress is stored locally in your browser. You can download a JSON backup (e.g. to move to a tablet) or reset the data."],
  'port.exportJson': ["Eksportuj JSON", "JSON exportieren", "Export JSON"],
  'port.importJson': ["Importuj JSON", "JSON importieren", "Import JSON"],
  'port.reset': ["Wyzeruj postępy", "Fortschritte zurücksetzen", "Reset progress"],
  'port.toastNameSaved': ["Zapisano imię na dyplomie!", "Name auf der Urkunde gespeichert!", "Name saved on the certificate!"],
  'port.toastExported': ["Pobrano kopię zapasową JSON.", "JSON-Backup heruntergeladen.", "JSON backup downloaded."],
  'port.toastImported': ["Wczytano postępy z kopii!", "Fortschritte aus dem Backup geladen!", "Progress loaded from the backup!"],
  'port.toastImportErr': ["Błąd odczytu pliku JSON.", "Fehler beim Lesen der JSON-Datei.", "Error reading the JSON file."],
  'port.toastReset': ["Postępy zostały wyzerowane.", "Fortschritte wurden zurückgesetzt.", "Progress has been reset."],

  // ——— fiszki (views/fiszki.js) ———
  'fiszki.title': ["Fiszki, lista słówek i wachlarz ortograficzny", "Fiszki, Wörterliste & Rechtschreib-Fächer", "Flashcards, word list & spelling fan"],
  'fiszki.desc': ["Polecenia z podręcznika (<em>Umkreise! Stelle um! Leite ab!</em>), terminy gramatyczne, Merkwörter i 5 strategii pisowni z lektorem DE.", "Befehle aus dem Buch (<em>Umkreise! Stelle um! Leite ab!</em>), Grammatikbegriffe, Merkwörter und 5 Rechtschreib-Strategien mit deutscher Sprachausgabe.", "Textbook commands (<em>Umkreise! Stelle um! Leite ab!</em>), grammar terms, tricky words and 5 spelling strategies with German audio."],
  'fiszki.knownCount': ["{N} / {A} opanowanych", "{N} / {A} gemeistert", "{N} / {A} mastered"],
  'fiszki.tabCards': ["Fiszki 3D", "3D-Karten", "3D cards"],
  'fiszki.tabList': ["Lista słówek (DE↔PL)", "Wörterliste (DE↔PL)", "Word list (DE↔PL)"],
  'fiszki.searchPh': ["Szukaj DE lub PL (np. Umkreise)…", "Suche DE oder PL (z. B. Umkreise)…", "Search DE or PL (e.g. Umkreise)…"],
  'fiszki.onlyUnlearned': ["Tylko do powtórki", "Nur zum Wiederholen", "Only to revise"],
  'fiszki.allLearnedH': ["Wszystkie fiszki z tego zestawu opanowane!", "Alle Karten in diesem Stapel gelernt!", "All cards in this deck learned!"],
  'fiszki.allLearnedP': ["Wszystkie fiszki z tego zestawu masz oznaczone jako „Umiem!”.", "Alle Karten dieses Stapels sind als „Kann ich!“ markiert.", "All cards in this deck are marked as “I know it!”."],
  'fiszki.showAll': ["Pokaż wszystkie ponownie", "Alle wieder anzeigen", "Show all again"],
  'fiszki.knownBadge': ["· ✓ Umiem", "· ✓ Kann ich", "· ✓ I know it"],
  'fiszki.flipAria': ["Odwróć fiszkę (Spacja)", "Karte umdrehen (Leertaste)", "Flip the card (Space)"],
  'fiszki.german': ["Niemiecki", "Deutsch", "German"],
  'fiszki.polish': ["Polski", "Polski", "Polish"],
  'fiszki.listenDe': ["Odsłuchaj (DE)", "Anhören (DE)", "Listen (German)"],
  'fiszki.frontHint': ["Kliknij lub naciśnij Spację, aby zobaczyć tłumaczenie ↻", "Klicke oder drücke die Leertaste für die Übersetzung ↻", "Click or press Space to see the translation ↻"],
  'fiszki.backChip': ["Polski · Przykład", "Polski · Beispiel", "Polish · Example"],
  'fiszki.example': ["Przykład:", "Beispiel:", "Example:"],
  'fiszki.listenExample': ["Odsłuchaj przykład", "Beispiel hören", "Listen to the example"],
  'fiszki.backHint': ["Klawisze: 1 = powtórz · 2 = umiem · A = odsłuchaj", "Tasten: 1 = nochmal · 2 = kann ich · A = anhören", "Keys: 1 = revise · 2 = I know it · A = listen"],
  'fiszki.practice': ["1 · Jeszcze poćwicz", "1 · Noch üben", "1 · Keep practising"],
  'fiszki.know': ["2 · Umiem! (+1 ★)", "2 · Kann ich! (+1 ★)", "2 · I know it! (+1 ★)"],
  'fiszki.prevAria': ["Poprzednia fiszka", "Vorherige Karte", "Previous card"],
  'fiszki.nextAria': ["Następna fiszka", "Nächste Karte", "Next card"],
  'fiszki.thAudio': ["Audio / Status", "Audio / Status", "Audio / status"],
  'fiszki.sayAria': ["Odsłuchaj: {W}", "Anhören: {W}", "Listen: {W}"],
  'fiszki.markKnown': ["Oznacz jako opanowane", "Als gemeistert markieren", "Mark as mastered"],
  'fiszki.noResults': ["Brak wyników dla „{Q}”.", "Keine Treffer für „{Q}“.", "No results for “{Q}”."],
  'fiszki.faecherH': ["🌈 Twój cyfrowy wachlarz ortograficzny", "🌈 Dein digitaler Rechtschreib-Fächer", "🌈 Your digital spelling fan"],
  'fiszki.faecherP': ["5 najważniejszych strategii z papierowego wachlarza w pakiecie <strong>Flex und Flora 4</strong>. Kliknij dowolny przykład, żeby go odsłuchać!", "Die 5 wichtigsten Strategien aus dem Papier-Fächer von <strong>Flex und Flora 4</strong>. Klicke ein Beispiel, um es anzuhören!", "The 5 key strategies from the paper fan in <strong>Flex und Flora 4</strong>. Click any example to hear it!"],
  'fiszki.clickToListen': ["Kliknij, aby posłuchać", "Klicken zum Anhören", "Click to listen"],

  // ——— mathe (views/mathe.js) ———
  'mathe.crumb': ["Start · Wszystkie działy", "Start · Alle Fächer", "Home · All subjects"],
  'mathe.title': ["Matematyka 4 · Flex & Flo Companion", "Mathematik 4 · Flex & Flo Companion", "Maths 4 · Flex & Flo companion"],
  'mathe.desc': ["Zakres liczbowy do 1 000 000, rachunek pisemny, geometria, wielkości, Kopfrechnen-Blitz i tabela pozycyjna.", "Zahlenraum bis 1 000 000, schriftliches Rechnen, Geometrie, Größen, Kopfrechnen-Blitz und Stellenwerttafel.", "Number range to 1,000,000, column arithmetic, geometry, measures, speed arithmetic and place-value table."],
  'mathe.descHint': ["Dział matematyki dla 4. klasy Grundschule (DE↔PL): 7 tematów, 43 zadania z rysunkami SVG, nieskończony trener rachunku pamięciowego, tabela pozycyjna z lektorem DE i przelicznik jednostek.", "Mathematik für die 4. Klasse (DE↔PL): 7 Themen, 43 Aufgaben mit SVG-Skizzen, unendlicher Kopfrechnen-Trainer, Stellenwerttafel mit deutscher Sprachausgabe und Einheiten-Rechner.", "Grade-4 maths (DE↔PL): 7 topics, 43 exercises with SVG sketches, an endless mental-arithmetic trainer, place-value table with German audio and a unit converter."],
  'mathe.mix': ["Mathe-Mix (7)", "Mathe-Mix (7)", "Maths mix (7)"],
  'mathe.toolsAria': ["Narzędzia matematyki", "Mathe-Werkzeuge", "Maths tools"],
  'mathe.tabThemen': ["📘 Działy (7)", "📘 Themen (7)", "📘 Topics (7)"],
  'mathe.tabBlitz': ["⚡ Kopfrechnen-Blitz", "⚡ Kopfrechnen-Blitz", "⚡ Speed arithmetic"],
  'mathe.tabTafel': ["🔢 Tabela pozycyjna", "🔢 Stellenwerttafel", "🔢 Place-value table"],
  'mathe.tabEinheiten': ["📏 Przelicznik jednostek", "📏 Einheiten-Rechner", "📏 Unit converter"],
  'mathe.niv1': ["● I · Basis", "● I · Basis", "● I · Basics"],
  'mathe.niv2': ["●● II · Standard", "●● II · Standard", "●● II · Standard"],
  'mathe.niv3': ["●●● III · Knobel", "●●● III · Knobel", "●●● III · Puzzle"],
  'mathe.glossaryBtn': ["Słowniczek Mathe DE↔PL", "Mathe-Wörterbuch DE↔PL", "Maths glossary DE↔PL"],
  'mathe.ctaH': ["⚡ Chcesz poćwiczyć tabliczkę i szybkie liczenie?", "⚡ Möchtest du Einmaleins und schnelles Rechnen üben?", "⚡ Want to practise times tables and quick arithmetic?"],
  'mathe.ctaP': ["Uruchom <strong>Kopfrechnen-Blitz</strong> (świeże, losowe zadania z klawiaturą numeryczną) albo sprawdź, jak czytać liczby do 1 000 000 po niemiecku w <strong>Stellenwerttafel</strong>!", "Starte den <strong>Kopfrechnen-Blitz</strong> (frische Zufallsaufgaben mit Zifferntastatur) oder lies Zahlen bis 1 000 000 in der <strong>Stellenwerttafel</strong>!", "Start the <strong>speed arithmetic</strong> trainer (fresh random tasks with a number pad) or read numbers to 1,000,000 in the <strong>place-value table</strong>!"],
  'mathe.blitzH': ["⚡ Kopfrechnen-Blitz (10 zadań)", "⚡ Kopfrechnen-Blitz (10 Aufgaben)", "⚡ Speed arithmetic (10 tasks)"],
  'mathe.blitzHint': ["Nieskończony generator rachunku pamięciowego — za każdym razem nowe przykłady!", "Unendlicher Kopfrechnen-Generator — jedes Mal neue Aufgaben!", "Endless mental-arithmetic generator — new tasks every time!"],
  'mathe.blitzDone': ["Ukończone serie: {N}", "Abgeschlossene Serien: {N}", "Series completed: {N}"],
  'mathe.blitzStep1': ["1. Działanie (Rechenart):", "1. Rechenart:", "1. Operation:"],
  'mathe.blitzMix': ["🎲 Wszystko wymieszane", "🎲 Alles gemischt", "🎲 All mixed"],
  'mathe.blitzAddSub': ["+ / − Plus i minus", "+ / − Plus & Minus", "+ / − Plus & minus"],
  'mathe.blitzMul': ["· Mnożenie (tabliczka)", "· Mal (Einmaleins)", "· Multiplication (times tables)"],
  'mathe.blitzDiv': [": Dzielenie", ": Geteilt", ": Division"],
  'mathe.blitzPvs': ["⭐ Punkt przed kreską", "⭐ Punkt vor Strich", "⭐ Order of operations"],
  'mathe.blitzStep2': ["2. Poziom (Niveau):", "2. Niveau:", "2. Level:"],
  'mathe.blitzLvl1': ["● I · Basis (do 100 / mała tabliczka)", "● I · Basis (bis 100 / kleines 1×1)", "● I · Basics (to 100 / small times tables)"],
  'mathe.blitzLvl2': ["●● II · Standard (do 1 000 / dziesiątki)", "●● II · Standard (bis 1 000 / Zehner)", "●● II · Standard (to 1,000 / tens)"],
  'mathe.blitzLvl3': ["●●● III · Profi (tysiące / 12–24 · n)", "●●● III · Profi (Tausender / 12–24 · n)", "●●● III · Pro (thousands / 12–24 · n)"],
  'mathe.blitzStart': ["Start! · 10 zadań", "Start! · 10 Aufgaben", "Start! · 10 tasks"],
  'mathe.blitzFast': ["Błyskawiczne liczenie!", "Blitzschnell gerechnet!", "Lightning-fast arithmetic!"],
  'mathe.blitzTrained': ["Świetny trening!", "Super trainiert!", "Great training!"],
  'mathe.blitzComboBest': ["Najdłuższa seria bez błędu (Combo):", "Längste Serie ohne Fehler (Combo):", "Longest error-free streak (combo):"],
  'mathe.blitzReplay': ["Nowe 10 zadań!", "Neue 10 Aufgaben!", "10 new tasks!"],
  'mathe.blitzSettings': ["Ustawienia", "Einstellungen", "Settings"],
  'mathe.blitzStop': ["Stop", "Stopp", "Stop"],
  'mathe.blitzCombo': ["🔥 Seria: {N}", "🔥 Combo: {N}", "🔥 Combo: {N}"],
  'mathe.blitzRight': ["★ Richtig! (+1 ★)", "★ Richtig! (+1 ★)", "★ Correct! (+1 ★)"],
  'mathe.blitzClose': ["Prawie! Poprawna odpowiedź: {N}", "Knapp! Richtig ist: {N}", "Close! The correct answer is: {N}"],
  'mathe.blitzFieldLabel': ["Wynik", "Ergebnis", "Result"],
  'mathe.numpadAria': ["Klawiatura numeryczna", "Zifferntastatur", "Number pad"],
  'mathe.blitzDoneToast': ["Kopfrechnen-Blitz ukończony! Bonus +{N} ★!", "Kopfrechnen-Blitz geschafft! Bonus +{N} ★!", "Speed arithmetic complete! Bonus +{N} ★!"],
  'mathe.tafelH': ["🔢 Interaktywna tabela pozycyjna (do 1 000 000)", "🔢 Interaktive Stellenwerttafel (bis 1 000 000)", "🔢 Interactive place-value table (to 1,000,000)"],
  'mathe.tafelHint': ["Klikaj + / − w kolumnach, zobacz jak liczba brzmi po niemiecku i odsłuchaj ją na głos!", "Klicke + / − in den Spalten, sieh die Zahl auf Deutsch und lass sie vorlesen!", "Click + / − in the columns, see the number in German and have it read aloud!"],
  'mathe.tafelChallenge': ["🎯 Zadanie: ułóż liczbę!", "🎯 Aufgabe: Baue die Zahl!", "🎯 Challenge: build the number!"],
  'mathe.tafelRandom': ["🎲 Losuj", "🎲 Zufallszahl", "🎲 Random"],
  'mathe.tafelGoal': ["🎯 Ułóż tę liczbę:", "🎯 Baue diese Zahl!", "🎯 Build this number:"],
  'mathe.tafelOk': ["★ Perfekt! To dokładnie {N}! (+1 ★)", "★ Perfekt! Das ist genau {N}! (+1 ★)", "★ Perfect! That is exactly {N}! (+1 ★)"],
  'mathe.tafelBad': ["Jeszcze nie — masz teraz {N}. Spróbuj dalej!", "Noch nicht ganz – du hast gerade {N}. Probier weiter!", "Not yet – you currently have {N}. Keep trying!"],
  'mathe.tafelGridAria': ["Tabela pozycyjna M do E", "Stellenwerttafel M bis E", "Place-value table M to E"],
  'mathe.tafelIncAria': ["Zwiększ {L}", "{L} erhöhen", "Increase {L}"],
  'mathe.tafelDecAria': ["Zmniejsz {L}", "{L} verringern", "Decrease {L}"],
  'mathe.tafelSpeak': ["Czytaj liczbę (DE)", "Zahl vorlesen (DE)", "Read the number (German)"],
  'mathe.convH': ["📏 Przelicznik jednostek i ściągawka", "📏 Einheiten-Rechner & Spickzettel", "📏 Unit converter & cheat sheet"],
  'mathe.convHint': ["Wpisz liczbę i zobacz przeliczenie na wszystkie jednostki z 4. klasy!", "Tippe eine Zahl und sieh die Umrechnung in alle Einheiten der 4. Klasse!", "Enter a number and see the conversion into all grade-4 units!"],
  'mathe.convValueLabel': ["Wartość / Liczba", "Wert", "Value / number"],
  'mathe.convUnitLabel': ["Jednostka", "Einheit", "Unit"],
  'mathe.convPh': ["np. 2,5", "z. B. 2,5", "e.g. 2.5"],
  'mathe.merkregel': ["💡 Zasada:", "💡 Merkregel:", "💡 Rule of thumb:"],
  'common.checkShort': ["Sprawdź", "Prüfen", "Check"],

  // ——— texte (views/texte.js) ———
  'texte.title': ["Heft 4: Texte schreiben 4", "Heft 4: Texte schreiben 4", "Book 4: Writing texts 4"],
  'texte.desc': ["Planuj → Pisz → Poprawiaj. Twoje teksty trafiają automatycznie do portfolio!", "Planen → Schreiben → Überarbeiten. Deine Texte landen automatisch im Portfolio!", "Plan → write → revise. Your texts land in the portfolio automatically!"],
  'texte.descHint': ["Interaktywny warsztat pisania: Haiku 5-7-5 z licznikiem sylab, opowiadanie, instrukcja, sprawozdanie (W-Fragen) i e-mail.", "Interaktive Schreibwerkstatt: Haiku 5-7-5 mit Silbenzähler, Geschichte, Anleitung, Bericht (W-Fragen) und E-Mail.", "Interactive writing workshop: 5-7-5 haiku with syllable counter, story, instructions, report (W questions) and email."],
  'texte.savedCount': ["{N} zapisanych tekstów", "{N} Texte gespeichert", "{N} texts saved"],
  'texte.tabHaiku': ["🌸 Haiku (5-7-5)", "🌸 Haiku (5-7-5)", "🌸 Haiku (5-7-5)"],
  'texte.tabStory': ["✨ Opowiadanie", "✨ Fantasiegeschichte", "✨ Fantasy story"],
  'texte.tabAnleitung': ["🥣 Instrukcja", "🥣 Anleitung", "🥣 Instructions"],
  'texte.tabBericht': ["📰 Sprawozdanie (W-Fragen)", "📰 Bericht (W-Fragen)", "📰 Report (W questions)"],
  'texte.tabEmail': ["✉️ E-mail", "✉️ E-Mail", "✉️ Email"],
  'texte.collectionEyebrow': ["Twoja kolekcja tekstów", "Deine Textsammlung", "Your text collection"],
  'texte.collectionTitle': ["Zapisane teksty ({N})", "Gespeicherte Texte ({N})", "Saved texts ({N})"],
  'texte.listen': ["Odsłuchaj", "Hören", "Listen"],
  'texte.delAria': ["Usuń tekst", "Text löschen", "Delete text"],
  'texte.headlineLabel': ["Tytuł / Überschrift", "Überschrift", "Title / heading"],
  'texte.haikuH': ["🌸 Warsztat Haiku (5 – 7 – 5 sylab)", "🌸 Haiku-Werkstatt (5 – 7 – 5 Silben)", "🌸 Haiku workshop (5 – 7 – 5 syllables)"],
  'texte.haikuHint': ["Japoński krótki wiersz o przyrodzie — 3 wersy, bez rymów: 5, 7 i 5 sylab!", "Ein kurzer japanischer Naturvers — 3 Zeilen ohne Reim: 5, 7 und 5 Silben!", "A short Japanese nature poem — 3 lines, no rhyme: 5, 7 and 5 syllables!"],
  'texte.line1': ["1. wers (5 sylab)", "1. Zeile (5 Silben)", "Line 1 (5 syllables)"],
  'texte.line2': ["2. wers (7 sylab)", "2. Zeile (7 Silben)", "Line 2 (7 syllables)"],
  'texte.line3': ["3. wers (5 sylab)", "3. Zeile (5 Silben)", "Line 3 (5 syllables)"],
  'texte.ph1': ["np. Leiser Herbstwind weht", "z. B. Leiser Herbstwind weht", "e.g. Leiser Herbstwind weht"],
  'texte.ph2': ["np. bunte Blätter tanzen sacht", "z. B. bunte Blätter tanzen sacht", "e.g. bunte Blätter tanzen sacht"],
  'texte.ph3': ["np. Ruhe im Garten", "z. B. Ruhe im Garten", "e.g. Ruhe im Garten"],
  'texte.haikuPerfect': ["<strong>★ Perfekcyjne Haiku (5 – 7 – 5)!</strong> Posłuchaj i zapisz w portfolio!", "<strong>★ Perfektes Haiku (5 – 7 – 5)!</strong> Jetzt anhören und im Portfolio speichern!", "<strong>★ Perfect haiku (5 – 7 – 5)!</strong> Listen to it and save it in the portfolio!"],
  'texte.haikuSyllableTip': ["<span>Klaszcz każdą sylabę (np. <em>Som-mer-wind</em> = 3 sylaby).</span>", "<span>Klopfe jede Silbe mit der Hand mit (z. B. <em>Som-mer-wind</em> = 3 Silben).</span>", "<span>Clap each syllable (e.g. <em>Som-mer-wind</em> = 3 syllables).</span>"],
  'texte.savePortfolio4': ["Zapisz w portfolio (+4 ★)", "Im Portfolio speichern (+4 ★)", "Save in portfolio (+4 ★)"],
  'texte.example1': ["Przykład 1: Jesień", "Beispiel 1: Herbst", "Example 1: Autumn"],
  'texte.example2': ["Przykład 2: Rzeka", "Beispiel 2: Fluss", "Example 2: River"],
  'texte.treasureH': ["🌿 Skrzynia skarbów słówek (kliknij, aby wstawić!)", "🌿 Wörter-Schatzkiste (klicke zum Einfügen!)", "🌿 Word treasure chest (click to insert!)"],
  'texte.treasureHint': ["Kliknij zwrot, aby dodać go do aktywnego wersu Haiku:", "Klicke einen Ausdruck, um ihn in die aktive Haiku-Zeile einzufügen:", "Click a phrase to add it to the active haiku line:"],
  'texte.syllableNote': ["* Licznik sylab rozpoznaje niemieckie dwugłoski (<em>ei, au, eu, äu, ie</em>) oraz ponad 100 wyrazów przyrodniczych.", "* Der Silbenzähler erkennt deutsche Doppellaute (<em>ei, au, eu, äu, ie</em>) und über 100 Naturwörter.", "* The syllable counter recognises German diphthongs (<em>ei, au, eu, äu, ie</em>) and over 100 nature words."],
  'texte.perfectStatus': ["✓ Perfekt!", "✓ Perfekt!", "✓ Perfect!"],
  'texte.tooMany': ["(za dużo)", "(zu viel)", "(too many)"],
  'texte.storyH': ["✨ Dokończ opowiadanie fantastyczne", "✨ Fantasiegeschichte weiterschreiben", "✨ Continue the fantasy story"],
  'texte.storyHint': ["Wybierz początek historii i dopisz rozwinięcie (Höhepunkt) oraz zakończenie (Schluss) w czasie Präteritum!", "Wähle einen Anfang und schreibe Höhepunkt und Schluss im Präteritum weiter!", "Pick a beginning and continue with the climax and ending in the past tense!"],
  'texte.storyAreaLabel': ["Twoja historia", "Deine Geschichte", "Your story"],
  'texte.save4': ["Zapisz (+4 ★)", "Speichern (+4 ★)", "Save (+4 ★)"],
  'texte.exportTxt': ["Pobierz jako .txt", "Als .txt laden", "Download as .txt"],
  'texte.revisionH': ["🔄 Koło poprawek (kontrola na żywo)", "🔄 Überarbeitungskreis (Live-Check)", "🔄 Revision circle (live check)"],
  'texte.revisionHint': ["Cyfrowa wersja koła sprawdzającego z pakietu Flex und Flora 4:", "Digitale Version des Überarbeitungskreises aus Flex und Flora 4:", "Digital version of the revision circle from Flex und Flora 4:"],
  'texte.check35': ["Co najmniej 35 słów ({N})", "Mindestens 35 Wörter ({N})", "At least 35 words ({N})"],
  'texte.checkUpper': ["Wielkie litery na początku zdań", "Satzanfänge großgeschrieben", "Sentence starts capitalised"],
  'texte.checkPunct': ["Znaki interpunkcyjne na końcu (. ! ?)", "Satzzeichen am Ende (. ! ?)", "End punctuation (. ! ?)"],
  'texte.checkVaried': ["Urozmaicone początki zdań", "Abwechslungsreiche Satzanfänge", "Varied sentence openers"],
  'texte.checkVerbs': ["Trafne czasowniki ({N})", "Treffende Verben genutzt ({N})", "Vivid verbs used ({N})"],
  'texte.wortfeldH': ["💬 Pomocnik słownictwa (kliknij, aby wstawić)", "💬 Wortfeld-Helfer (klicke zum Einfügen)", "💬 Word-field helper (click to insert)"],
  'texte.orderH': ["🥣 Gra w kolejność: {T}", "🥣 Reihenfolge-Spiel: {T}", "🥣 Ordering game: {T}"],
  'texte.upAria': ["W górę", "Nach oben", "Up"],
  'texte.downAria': ["W dół", "Nach unten", "Down"],
  'texte.orderPerfect': ["<strong>★ Perfekcyjna kolejność!</strong> Zwróć uwagę na słowa czasowe: Zuerst → Danach → Anschließend → Dann → Zum Schluss!", "<strong>★ Perfekte Reihenfolge!</strong> Achte auf die Zeitwörter: Zuerst → Danach → Anschließend → Dann → Zum Schluss!", "<strong>★ Perfect order!</strong> Watch the time words: Zuerst → Danach → Anschließend → Dann → Zum Schluss!"],
  'texte.orderNotYet': ["Jeszcze nie do końca — spójrz na czerwone kroki i słowa czasowe na początku zdania!", "Noch nicht ganz – schau genau auf die roten Schritte und die Zeitwörter am Satzanfang!", "Not quite yet – look at the red steps and the time words at the start of each sentence!"],
  'texte.checkOrder': ["Sprawdź kolejność", "Reihenfolge prüfen", "Check the order"],
  'texte.reshuffle': ["Wymieszaj ponownie", "Neu mischen", "Shuffle again"],
  'texte.ownAnleitungH': ["✍️ Napisz własną instrukcję", "✍️ Eigene Anleitung schreiben", "✍️ Write your own instructions"],
  'texte.ownAnleitungHint': ["Napisz własną krótką instrukcję (np. jak zrobić kanapkę lub samolot z papieru):", "Schreibe eine eigene kurze Anleitung (z. B. ein Brot oder einen Papierflieger):", "Write your own short instructions (e.g. how to make a sandwich or a paper plane):"],
  'texte.berichtH': ["📰 Piszemy sprawozdanie (6 pytań W)", "📰 Bericht schreiben (Die 6 W-Fragen)", "📰 Writing a report (the 6 W questions)"],
  'texte.berichtHint': ["W sprawozdaniu piszemy krótko, rzeczowo (bez wymyślania!) i w czasie przeszłym — odpowiedz na 6 pytań na W:", "Ein Bericht ist kurz, sachlich (nichts ausdenken!) und in der Vergangenheit — beantworte die 6 W-Fragen:", "A report is short, factual (nothing invented!) and in the past tense — answer the 6 W questions:"],
  'texte.saveBericht': ["Zapisz sprawozdanie (+4 ★)", "Bericht speichern (+4 ★)", "Save report (+4 ★)"],
  'texte.fillExample': ["Wstaw przykład", "Beispiel einfügen", "Insert example"],
  'texte.previewH': ["Podgląd ({N}/6 W)", "Vorschau ({N}/6 W)", "Preview ({N}/6 W)"],
  'texte.myBericht': ["Moje sprawozdanie", "Mein Bericht", "My report"],
  'texte.fillLeft': ["Wypełnij pola po lewej stronie…", "Fülle die Felder links aus…", "Fill in the fields on the left…"],
  'texte.emailH': ["✉️ Napisz przyjazny e-mail", "✉️ Eine freundliche E-Mail schreiben", "✉️ Write a friendly email"],
  'texte.emailHint': ["Sprawdź części e-maila: Betreff (temat), Anrede (powitanie + przecinek!), Hauptteil (małą literą po przecinku!) i Grußformel (pozdrowienie).", "Prüfe die Teile der E-Mail: Betreff, Anrede (mit Komma!), Hauptteil (klein nach dem Komma!) und Grußformel.", "Check the parts of the email: subject, greeting (with a comma!), body (lower case after the comma!) and closing."],
  'texte.subjectLabel': ["Temat (Betreff)", "Betreff", "Subject"],
  'texte.messageLabel': ["Treść (Nachricht)", "Nachricht", "Message"],
  'texte.saveEmail': ["Zapisz e-mail (+4 ★)", "E-Mail speichern (+4 ★)", "Save email (+4 ★)"],
  'texte.myEmail': ["Mój e-mail", "Meine E-Mail", "My email"],
  'texte.myHaiku': ["Moje Haiku", "Mein Haiku", "My haiku"],
  'texte.myAnleitung': ["Moja instrukcja", "Meine Anleitung", "My instructions"],
  'texte.toastHaikuLine': ["Wpisz najpierw przynajmniej jeden wers Haiku!", "Schreibe zuerst mindestens eine Haiku-Zeile!", "Write at least one haiku line first!"],
  'texte.toastHaikuEmpty': ["Napisz najpierw swoje Haiku!", "Schreibe zuerst dein Haiku!", "Write your haiku first!"],
  'texte.toastHaikuSaved': ["Haiku zapisane w portfolio (+4 ★)!", "Haiku im Portfolio gespeichert (+4 ★)!", "Haiku saved in the portfolio (+4 ★)!"],
  'texte.toastStoryShort': ["Dopisz jeszcze kilka słów!", "Schreibe noch ein paar Wörter!", "Add a few more words!"],
  'texte.toastStorySaved': ["Opowiadanie zapisane (+4 ★)!", "Geschichte gespeichert (+4 ★)!", "Story saved (+4 ★)!"],
  'texte.toastOrderOk': ["Świetnie! Idealna kolejność przepisu!", "Super! Perfekte Reihenfolge!", "Great! Perfect order!"],
  'texte.toastAnlShort': ["Dokończ swoją instrukcję!", "Schreibe deine Anleitung zu Ende!", "Finish your instructions!"],
  'texte.toastAnlSaved': ["Instrukcja zapisana (+4 ★)!", "Anleitung gespeichert (+4 ★)!", "Instructions saved (+4 ★)!"],
  'texte.toastFillW': ["Wypełnij najpierw pola W-Fragen!", "Fülle zuerst die W-Fragen aus!", "Fill in the W questions first!"],
  'texte.toastBerichtSaved': ["Sprawozdanie zapisane (+4 ★)!", "Bericht gespeichert (+4 ★)!", "Report saved (+4 ★)!"],
  'texte.toastEmailSaved': ["E-Mail zapisany (+4 ★)!", "E-Mail gespeichert (+4 ★)!", "Email saved (+4 ★)!"],
  'texte.toastDeleted': ["Tekst usunięty.", "Text gelöscht.", "Text deleted."],

  // ——— lesen (views/lesen.js) ———
  'lesen.title': ['Heft 3: Lesen 4', 'Heft 3: Lesen 4', 'Book 3: Reading 4'],
  'lesen.desc': [
    'Teksty z numeracją wierszy, klikalną pomocą słownikową i lektorem.',
    'Texte mit Zeilenzähler, anklickbaren Wörter-Hilfen und Vorlesefunktion.',
    'Texts with line numbers, clickable vocabulary help and read-aloud.',
  ],
  'lesen.descHint': [
    '5 oryginalnych tekstów z numeracją wierszy (jak w Flex und Flora 4). Klikaj zielone słowa, aby zobaczyć tłumaczenie PL!',
    '5 Originaltexte mit Zeilennummern (wie in Flex und Flora 4). Klicke grüne Wörter für die polnische Übersetzung!',
    '5 original texts with line numbers (like in Flex und Flora 4). Click green words for the translation!',
  ],
  'lesen.textsWord': ['tekstów', 'Texte', 'texts'],
  'lesen.pickAria': ['Wybierz tekst do czytania', 'Text zum Lesen wählen', 'Choose a text to read'],
  'lesen.doneAria': ['ukończono', 'fertig', 'done'],
  'lesen.linesAria': ['Tekst z numeracją wierszy', 'Text mit Zeilennummern', 'Text with line numbers'],
  'lesen.lineAria': ['Wiersz {N}', 'Zeile {N}', 'Line {N}'],
  'lesen.chatAria': ['Podgląd wiadomości w czacie', 'Chat-Vorschau', 'Chat preview'],
  'lesen.listenShort': ['Odsłuchaj', 'Hören', 'Listen'],
  'lesen.closeVocab': ['Zamknij słówko', 'Wort schließen', 'Close word'],
  'lesen.tip': [
    '💡 Wskazówka: kliknij <strong style="color:var(--lesen-dark)">zielone słowo</strong> w tekście, aby zobaczyć tłumaczenie.',
    '💡 Tipp: Klicke ein <strong style="color:var(--lesen-dark)">grün markiertes Wort</strong> im Text an, um die polnische Übersetzung zu sehen.',
    '💡 Tip: click a <strong style="color:var(--lesen-dark)">green word</strong> in the text to see the translation.',
  ],
  'lesen.leporelloAria': ['Lese-Leporello', 'Lese-Leporello', 'Reading fold-out guide'],
  'lesen.questionsAria': ['Pytania do tekstu', 'Fragen zum Text', 'Questions about the text'],
  'lesen.questionsH': ['Pytania do tekstu', 'Fragen zum Text', 'Questions about the text'],
  'lesen.questionsHint': [
    'Pytania sprawdzające zrozumienie tekstu — kliknij „Zeile”, żeby podświetlić odpowiedni wiersz!',
    'Fragen zum Textverständnis — klicke „Zeile“, um die passende Zeile zu markieren!',
    'Comprehension questions — click “line” to highlight the matching line!',
  ],
  'lesen.questionN': ['Pytanie {N}', 'Frage {N}', 'Question {N}'],
  'lesen.jumpLine': ['📍 Wiersz {N}', '📍 Zeile {N}', '📍 Line {N}'],
  'lesen.right': ['★ Richtig!', '★ Richtig!', '★ Correct!'],
  'lesen.lookLine': ['Zajrzyj do wiersza {N}:', 'Schau in Zeile {N}:', 'Look at line {N}:'],
  'lesen.doneTitle': ['🎉 Tekst ukończony: {N} / {A}!', '🎉 Text geschafft: {N} / {A}!', '🎉 Text complete: {N} / {A}!'],
  'lesen.savedPortfolio': [
    'Wynik zapisany w Twoim portfolio „Das kann ich jetzt!“.',
    'Ergebnis im Portfolio „Das kann ich jetzt!“ gespeichert.',
    'Result saved in your “What I can do now!” portfolio.',
  ],
  'lesen.repeatQuestions': ['Powtórz pytania', 'Fragen wiederholen', 'Repeat questions'],
  'lesen.savedToast': [
    'Zapisano wynik czytania: {N}/{A} (+{B} ★ bonus!)',
    'Leseergebnis gespeichert: {N}/{A} (+{B} ★ Bonus!)',
    'Reading result saved: {N}/{A} (+{B} ★ bonus!)',
  ],
  'quiz.diktatPrompt': ['Hör genau zu und schreibe richtig auf!', 'Hör genau zu und schreibe richtig auf!', 'Listen carefully and write it correctly!'],
  'quiz.diktatHint': [
    'Posłuchaj uważnie (normalnie lub wolno) i wpisz poprawnie. Pamiętaj o wielkich literach, rodzajniku i kropce w zdaniach!',
    'Hör genau zu (normal oder langsam) und schreibe korrekt. Achte auf Großschreibung, Artikel und Punkt am Satzende!',
    'Listen carefully (normal or slow) and type it correctly. Watch capital letters, articles and the full stop!',
  ],
  'quiz.diktatNormal': ['Anhören (normal)', 'Anhören (normal)', 'Listen (normal)'],
  'quiz.diktatSlow': ['Langsam · Wolno', 'Langsam · Wolno', 'Slow'],
  'quiz.diktatSilbenShow': ['〰️ Schwing-Tipp (sylaby)', '〰️ Schwing-Tipp (Silben)', '〰️ Syllable tip'],
  'quiz.diktatSilbenHide': ['Silben verstecken', 'Silben verstecken', 'Hide syllables'],
  'quiz.diktatPlShow': ['PL podpowiedź', 'PL-Hinweis', 'PL hint'],
  'quiz.diktatPlHide': ['PL ukryj', 'PL ausblenden', 'Hide PL'],
  'quiz.writeHere': ['Schreibe hier…', 'Schreibe hier…', 'Write here…'],
  'quiz.yourSpelling': ['Twoja pisownia', 'Deine Schreibweise', 'Your spelling'],
  'quiz.yourAnswer': ['Twoja odpowiedź', 'Deine Antwort', 'Your answer'],
  'quiz.charsDE': ['Znaki DE', 'Zeichen DE', 'German chars'],
  'quiz.digits': ['Cyfry', 'Ziffern', 'Digits'],
  'quiz.deleteChar': ['Usuń znak', 'Zeichen löschen', 'Delete character'],
  'quiz.tilePlaceholder': [
    'Klikaj klocki poniżej w odpowiedniej kolejności…',
    'Klicke die Wortkarten unten in der richtigen Reihenfolge an…',
    'Click the word tiles below in the right order…',
  ],
  'quiz.sentenceAria': ['Ułożone zdanie', 'Gesetzter Satz', 'Assembled sentence'],
  'quiz.tilesAria': ['Dostępne klocki', 'Verfügbare Kacheln', 'Available tiles'],
  'quiz.feedbackOk': ['★ Super! Richtig gelöst!', '★ Super! Richtig gelöst!', '★ Super! Correct!'],
  'quiz.feedbackBad': ['Fast! Schau dir die Lösung genau an:', 'Fast! Schau dir die Lösung genau an:', 'Almost! Look at the solution closely:'],
  'quiz.solution': ['Lösung', 'Lösung', 'Solution'],
  'quiz.diffHint': [
    'Porównanie liter (żółte = brakuje, przekreślone = do poprawy):',
    'Buchstabenvergleich (gelb = fehlt, durchgestrichen = falsch):',
    'Letter comparison (yellow = missing, struck out = wrong):',
  ],
  'quiz.letterMissing': ['Brakująca litera', 'Fehlender Buchstabe', 'Missing letter'],
  'quiz.letterWrong': ['Zbędna lub błędna litera', 'Falscher oder zusätzlicher Buchstabe', 'Wrong or extra letter'],
  'quiz.blank': ['luka', 'Lücke', 'blank'],
  'quiz.clear': ['Leeren', 'Leeren', 'Clear'],
  'quiz.super': ['Fantastisch! Vollprofi!', 'Fantastisch! Vollprofi!', 'Fantastic! Total pro!'],
  'quiz.wellDone': ['Super gemacht!', 'Super gemacht!', 'Well done!'],
  'quiz.goodStart': ['Guter Anfang – weiter so!', 'Guter Anfang – weiter so!', 'Good start – keep going!'],
  'quiz.practiceMore': ['Übung macht den Meister!', 'Übung macht den Meister!', 'Practice makes perfect!'],
  'quiz.again': ['Nochmal üben', 'Nochmal üben', 'Practise again'],
  'quiz.starsWon': ['Zdobyto {N} z 3 gwiazdek', '{N} von 3 Sternen erreicht', '{N} of 3 stars earned'],
  'quiz.roundWon': ['+{N} ★ zdobytych w tej rundzie! ({A}/{B})', '+{N} ★ in dieser Runde! ({A}/{B})', '+{N} ★ won this round! ({A}/{B})'],
  'quiz.diktatDone': ['Dyktando ukończone!', 'Diktat geschafft!', 'Dictation complete!'],
  'quiz.bonus': [' Bonus: +{N} ★!', ' Bonus: +{N} ★!', ' Bonus: +{N} ★!'],
  'quiz.quickTitle': ['Szybka runda · Schnell-Mix', 'Schnell-Mix', 'Quick round'],
  'quiz.quickDesc': ['5 losowych zadań (Deutsch & Mathe)', '5 zufällige Aufgaben (Deutsch & Mathe)', '5 random exercises (German & Maths)'],
  'quiz.diagTitle': ['Stoppschild: Diagnose-Check', 'Stoppschild: Diagnose-Check', 'Stop sign: diagnostic check'],
  'quiz.diagLabelAll': ['Deutsch + Mathe', 'Deutsch + Mathe', 'German + Maths'],
  'quiz.diagLabelDe': ['Deutsch 4', 'Deutsch 4', 'German 4'],
  'quiz.diagLabelMa': ['Matematyka 4', 'Mathematik 4', 'Maths 4'],
  'quiz.diagLabelSp': ['Sprache 4', 'Sprache 4', 'Grammar 4'],
  'quiz.diagLabelSc': ['Schreiben 4', 'Schreiben 4', 'Spelling 4'],
  'quiz.diagNiveau': ['Poziom', 'Niveau', 'Level'],
  'quiz.noGaps': ['🎉 Keine Lücken gefunden!', '🎉 Keine Lücken gefunden!', '🎉 No gaps found!'],
  'quiz.noGapsSub': ['Alle getesteten Themen sitzen sicher. Bonus: +6 ★!', 'Alle getesteten Themen sitzen sicher. Bonus: +6 ★!', 'All tested topics are solid. Bonus: +6 ★!'],
  'quiz.recommend': ['📌 Empfehlung · Warto powtórzyć:', '📌 Empfehlung · Was zu wiederholen ist:', '📌 Recommendation · Worth revising:'],
  'quiz.heftMixDe': ['Sprache untersuchen · Mieszanka', 'Sprache untersuchen · Mix', 'Grammar · Mix'],
  'quiz.heftMixSc': ['Richtig schreiben · Mieszanka', 'Richtig schreiben · Mix', 'Spelling · Mix'],
  'quiz.matheMixTitle': ['Matematyka · Mieszanka', 'Mathematik · Mix', 'Maths · mix'],
  'quiz.matheMixDesc': ['6 mieszanych zadań z matematyki', '6 gemischte Mathe-Aufgaben', '6 mixed maths exercises'],
  'quiz.matheMixBack': ['Matematyka 4', 'Mathematik 4', 'Maths 4'],
  'quiz.diktatLevel1': ['Słowa', 'Wörter', 'Words'],
  'quiz.diktatLevel2': ['Trudne słowa', 'Schwere Wörter', 'Tricky words'],
  'quiz.diktatLevel3': ['Zdania', 'Sätze', 'Sentences'],
  'quiz.diktatMixed': ['Mieszane (6)', 'Gemischt (6)', 'Mixed (6)'],
  'quiz.diktatTitle': ['Hör-Diktat (Deutsch 4)', 'Hör-Diktat (Deutsch 4)', 'Dictation (German 4)'],
  'quiz.diktatBack': ['Richtig schreiben', 'Richtig schreiben', 'Spelling'],

  // ——— mini gry / punktacja / avatary ———
  'nav.spiele': ['Mini gry', 'Mini-Spiele', 'Mini games'],
  'punkte.title': ['Twoje punkty i poziom', 'Deine Punkte und dein Level', 'Your points and level'],
  'avatar.title': ['Mój zwierzak', 'Mein Tier', 'My animal'],
  'avatar.pick': ['Wybierz swoje zwierzaczka', 'Wähle dein Tier', 'Pick your animal'],
  'avatar.save': ['Gotowe', 'Fertig', 'Done'],
  'avatar.changed': ['Zwierzak ustawiony: {N}', 'Tier gesetzt: {N}', 'Animal set: {N}'],
  'spiele.title': ['Mini gry · nauka przez zabawę', 'Mini-Spiele · Lernen mit Spaß', 'Mini games · learn by playing'],
  'spiele.desc': ['Zbieraj punkty za poprawne odpowiedzi i wybierz swoje zwierzaczka!', 'Sammle Punkte für richtige Antworten und wähle dein Tier!', 'Earn points for correct answers and pick your animal!'],
  'spiele.subtitle': ['Wybierz grę', 'Wähle ein Spiel', 'Choose a game'],
  'spiele.memoryTitle': ['Memory: Połącz pary DE↔PL', 'Memory: Paare finden DE↔PL', 'Memory: match pairs DE↔PL'],
  'spiele.memoryDesc': ['Odwróć karty i znajdź parę: niemieckie słowo – polskie tłumaczenie.', 'Dreh die Karten um und finde das Paar: deutsches Wort – polnische Übersetzung.', 'Flip the cards and find the pair: German word – Polish translation.'],
  'spiele.snapTitle': ['Szybka główka: tłumacz!', 'Schnell denken: übersetze!', 'Word Snap: translate!'],
  'spiele.snapDesc': ['Wybierz poprawne polskie tłumaczenie niemieckiego słowa przed upływem czasu.', 'Wähle die richtige polnische Übersetzung, bevor die Zeit abläuft.', 'Pick the correct Polish translation before time runs out.'],
  'spiele.missionTitle': ['Misja do miliona', 'Mission bis zur Million', 'Million Mission'],
  'spiele.missionDesc': ['7 losowanych wyzwań z zakresu pracy klasowej: liczby, Stufenzahlen, oś liczbowa i zadanie o przejeździe.', '7 wechselnde Herausforderungen zu den Mathearbeit-Themen: Zahlen, Stufenzahlen, Zahlenstrahl und Fahrtkosten.', '7 fresh challenges on the maths test topics: numbers, place value, number lines, and travel costs.'],
  'spiele.lineTitle': ['Rajd po osi liczbowej', 'Zahlenstrahl-Rallye', 'Number Line Rally'],
  'spiele.lineDesc': ['Przesuwaj znacznik i umieszczaj liczby na osi od 10 000 aż do miliona.', 'Verschiebe den Marker und platziere Zahlen auf dem Zahlenstrahl bis zur Million.', 'Slide the marker to place numbers on scales up to one million.'],
  'spiele.travelTitle': ['Lisek biletowy: tam i z powrotem', 'Fahrkarten-Fuchs: Hin und zurück', 'Ticket Fox: there and back'],
  'spiele.travelDesc': ['Oblicz koszt przejazdu dla rodziny, wpisz kwotę i wybierz pełne zdanie po niemiecku.', 'Berechne den Fahrpreis für die Familie und wähle den vollständigen Antwortsatz.', 'Calculate the family fare, enter the total, then choose the complete answer sentence.'],
  'spiele.play': ['Zagraj', 'Spielen', 'Play'],
  'spiele.back': ['← Gry', '← Spiele', '← Games'],
  'spiele.tapCard': ['Odwróć kartę', 'Karte umdrehen', 'Flip a card'],
  'spiele.pairsFound': ['Pary: {N}/{M}', 'Paare: {N}/{M}', 'Pairs: {N}/{M}'],
  'spiele.moves': ['Ruchy: {N}', 'Züge: {N}', 'Moves: {N}'],
  'spiele.round': ['Runda {N}/{M}', 'Runde {N}/{M}', 'Round {N}/{M}'],
  'spiele.timeLeft': ['Czas', 'Zeit', 'Time'],
  'spiele.win': ['Gratulacje!', 'Geschafft!', 'Well done!'],
  'spiele.winMemory': ['Znalazłeś wszystkie pary!', 'Du hast alle Paare gefunden!', 'You found all the pairs!'],
  'spiele.snapSummary': ['Trafione: {N}/{M} · Najdłuższa seria: {S}', 'Richtig: {N}/{M} · längste Serie: {S}', 'Correct: {N}/{M} · best streak: {S}'],
  'spiele.again': ['Jeszcze raz', 'Nochmal', 'Play again'],
  'spiele.pointsEarned': ['+{N} punktów', '+{N} Punkte', '+{N} points'],
  'spiele.missionProgress': ['Postęp misji', 'Missionsfortschritt', 'Mission progress'],
  'spiele.missionChoices': ['Wybierz odpowiedź', 'Wähle eine Antwort', 'Choose an answer'],
  'spiele.missionCorrectAnswer': ['Poprawna odpowiedź: {A}', 'Richtige Antwort: {A}', 'Correct answer: {A}'],
  'spiele.missionSummary': ['Poprawne: {N}/{M} · najdłuższa seria: {S}', 'Richtig: {N}/{M} · längste Serie: {S}', 'Correct: {N}/{M} · best streak: {S}'],
  'spiele.missionReview': ['Powtórz jeszcze:', 'Noch einmal üben:', 'Review these topics:'],
  'spiele.missionPerfect': ['Świetnie! Wszystkie tematy zaliczone.', 'Super! Alle Themen geschafft.', 'Brilliant! Every topic completed.'],
  'spiele.missionUntimed': ['Spokojnie — w tej misji nie ma limitu czasu. Pomyśl i wybierz odpowiedź.', 'Ganz in Ruhe — diese Mission hat kein Zeitlimit. Überlege und wähle deine Antwort.', 'No rush — this mission has no timer. Take your time and choose an answer.'],
  'spiele.lineProgress': ['Postęp rajdu po osi liczbowej', 'Fortschritt der Zahlenstrahl-Rallye', 'Number line rally progress'],
  'spiele.linePrompt': ['Umieść {N} na osi liczbowej od 0 do {M}.', 'Platziere {N} auf dem Zahlenstrahl von 0 bis {M}.', 'Place {N} on the number line from 0 to {M}.'],
  'spiele.linePromptPl': ['Ustaw liczbę {N} na osi od 0 do {M}.', 'Ustaw liczbę {N} na osi od 0 do {M}.', 'Ustaw liczbę {N} na osi od 0 do {M}.'],
  'spiele.lineInstructions': ['Przesuń niebieski znacznik jak najbliżej szukanej liczby, potem sprawdź wynik.', 'Bewege den blauen Marker möglichst nah an die gesuchte Zahl und prüfe dann.', 'Move the blue marker as close as you can to the target, then check.'],
  'spiele.lineScaleLabel': ['Oś liczbowa od 0 do {M}', 'Zahlenstrahl von 0 bis {M}', 'Number line from 0 to {M}'],
  'spiele.lineLegendGuess': ['Twoje ustawienie', 'Deine Schätzung', 'Your estimate'],
  'spiele.lineLegendTarget': ['Szukana liczba', 'Gesuchte Zahl', 'Target number'],
  'spiele.lineSliderLabel': ['Przesuń znacznik na osi', 'Marker auf dem Zahlenstrahl verschieben', 'Move the marker on the number line'],
  'spiele.lineCheck': ['Sprawdź pozycję', 'Position prüfen', 'Check position'],
  'spiele.lineResult': ['Twoje: {G} · szukane: {T} · +{P} pkt', 'Dein Tipp: {G} · gesucht: {T} · +{P} Punkte', 'Your guess: {G} · target: {T} · +{P} points'],
  'spiele.lineSummary': ['Blisko celu: {N}/{M} · zdobyte punkty: {P}/{T}', 'Nahe am Ziel: {N}/{M} · Punkte: {P}/{T}', 'Close estimates: {N}/{M} · points: {P}/{T}'],
  'spiele.travelProgress': ['Postęp gry z biletami', 'Fortschritt Fahrkarten-Fuchs', 'Ticket Fox progress'],
  'spiele.travelStep': ['Krok {N} z 2', 'Schritt {N} von 2', 'Step {N} of 2'],
  'spiele.travelTopic': ['Zadanie tekstowe o przejeździe', 'Fahrtkosten-Aufgabe', 'Travel fare word problem'],
  'spiele.travelAmountLabel': ['Ile zapłaci cała rodzina za podróż tam i z powrotem?', 'Wie viel bezahlt die ganze Familie für Hin- und Rückfahrt?', 'What is the total round-trip fare for the family?'],
  'spiele.travelAmountPlaceholder': ['np. 124,00', 'z. B. 124,00', 'e.g. 124.00'],
  'spiele.travelAmountHint': ['Wpisz kwotę w euro. Możesz użyć przecinka lub kropki.', 'Gib den Betrag in Euro ein. Komma oder Punkt sind möglich.', 'Enter the amount in euros. A comma or period is accepted.'],
  'spiele.travelAmountCheck': ['Sprawdź kwotę', 'Betrag prüfen', 'Check amount'],
  'spiele.travelAmountCorrect': ['Dobrze! Kwota jest poprawna. Teraz wybierz pełne zdanie.', 'Richtig! Der Betrag stimmt. Wähle jetzt den vollständigen Antwortsatz.', 'Correct amount! Now choose the complete answer sentence.'],
  'spiele.travelAmountReveal': ['Poprawna kwota to {A}. Teraz wybierz pełne zdanie.', 'Der richtige Betrag ist {A}. Wähle jetzt den vollständigen Antwortsatz.', 'The correct amount is {A}. Now choose the complete answer sentence.'],
  'spiele.travelSentencePrompt': ['Wybierz odpowiedź pełnym zdaniem po niemiecku:', 'Wähle den vollständigen Antwortsatz:', 'Choose the complete answer sentence:'],
  'spiele.travelSentenceChoices': ['Możliwe zdania z odpowiedzią', 'Mögliche Antwortsätze', 'Possible answer sentences'],
  'spiele.travelSentenceCorrect': ['Tak! To pełna odpowiedź z kosztem dla całej rodziny.', 'Genau! Das ist der vollständige Gesamtpreis für die Familie.', 'Yes! That sentence gives the full family total.'],
  'spiele.travelSentenceRevealLabel': ['Prawidłowe zdanie:', 'Der richtige Antwortsatz:', 'Correct answer sentence:'],
  'spiele.travelSummary': ['Kwoty: {A}/{M} · pełne zdania: {S}/{M} · punkty: {P}/{T}', 'Beträge: {A}/{M} · vollständige Sätze: {S}/{M} · Punkte: {P}/{T}', 'Amounts: {A}/{M} · full sentences: {S}/{M} · points: {P}/{T}'],
  'spiele.next': ['Dalej', 'Weiter', 'Next'],
  'spiele.reviewMath': ['Powtórz dział Mathe', 'Mathe-Themen wiederholen', 'Review Maths'],
  'home.gamesTitle': ['Mini gry', 'Mini-Spiele', 'Mini games'],
  'home.gamesDesc': ['Memory, Szybka główka i trzy gry matematyczne — zbieraj punkty!', 'Memory, Schnell denken und drei Mathe-Spiele — sammle Punkte!', 'Memory, Word Snap, and three maths games — earn points!'],
};

let lang = 'pl';
const listeners = new Set();

export function getLang() {
  return lang;
}

export function setLang(next) {
  if (!LANGS.includes(next) || next === lang) return;
  lang = next;
  document.documentElement.lang = next;
  document.documentElement.dataset.uiLang = next;
  for (const fn of listeners) fn(next);
}

export function onLangChange(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

/** Translate key: t('nav.start') or t('home.greetDone', { X: ', Maja' }) */
export function t(key, vars) {
  const entry = DICT[key];
  if (!entry) {
    if (typeof console !== 'undefined') console.warn(`[i18n] missing key: ${key}`);
    return key;
  }
  let s = entry[LANGS.indexOf(lang)] ?? entry[0];
  if (vars) {
    for (const [k, v] of Object.entries(vars)) s = s.split(`{${k}}`).join(String(v));
  }
  return s;
}

/** Translate a list value (e.g. topic chips): tl('home.matheTopics', 2) */
export function tl(key, index) {
  const entry = DICT[key];
  if (!entry) return key;
  const v = entry[LANGS.indexOf(lang)] ?? entry[0];
  return Array.isArray(v) ? (v[index] ?? '') : v;
}

export function registerStrings(obj) {
  Object.assign(DICT, obj);
}

/** Read-only access to the dictionary (used by tests/i18n-check.mjs). */
export function getDict() {
  return DICT;
}

/**
 * Apply translations to static shell markup:
 *  data-i18n="key"            → textContent
 *  data-i18n-html="key"       → innerHTML
 *  data-i18n-title="key"      → title
 *  data-i18n-aria="key"       → aria-label
 *  data-i18n-placeholder="key"→ placeholder
 */
export function applyStaticI18n(root = document) {
  root.querySelectorAll('[data-i18n]').forEach((el) => {
    el.textContent = t(el.dataset.i18n);
  });
  root.querySelectorAll('[data-i18n-html]').forEach((el) => {
    el.innerHTML = t(el.dataset.i18nHtml);
  });
  root.querySelectorAll('[data-i18n-title]').forEach((el) => {
    el.title = t(el.dataset.i18nTitle);
  });
  root.querySelectorAll('[data-i18n-aria]').forEach((el) => {
    el.setAttribute('aria-label', t(el.dataset.i18nAria));
  });
  root.querySelectorAll('[data-i18n-placeholder]').forEach((el) => {
    el.placeholder = t(el.dataset.i18nPlaceholder);
  });
  document.title = t('doc.title');
  const meta = document.querySelector('meta[name="description"]');
  if (meta) meta.setAttribute('content', t('doc.desc'));
  document.documentElement.lang = lang;
  document.documentElement.dataset.uiLang = lang;
}

/** Initialize UI language from stored settings (called once by app shell). */
export function initI18n(uiLang) {
  lang = LANGS.includes(uiLang) ? uiLang : 'pl';
  document.documentElement.lang = lang;
  document.documentElement.dataset.uiLang = lang;
}
