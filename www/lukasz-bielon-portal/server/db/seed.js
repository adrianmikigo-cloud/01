import bcrypt from 'bcryptjs';
import { migrate, db, run, one, setSetting } from './database.js';

migrate();
const now = new Date();
const iso = (d) => d.toISOString().slice(0, 19).replace('T', ' ');
const days = (n) => { const d = new Date(now); d.setDate(d.getDate() + n); return iso(d); };

if (!one('SELECT id FROM users WHERE email = ?', process.env.ADMIN_EMAIL || 'admin@lukaszbielon.pl')) {
  run('INSERT INTO users(email,password_hash,name,role) VALUES(?,?,?,?)',
    process.env.ADMIN_EMAIL || 'admin@lukaszbielon.pl',
    bcrypt.hashSync(process.env.ADMIN_PASSWORD || 'ZmienMnie123!', 10),
    'Administrator', 'admin');
}

const categories = [
  ['lukasz-bielon', 'Łukasz Bielon', '#e10600'],
  ['tiktok', 'TikTok', '#25F4EE'],
  ['mma', 'MMA', '#f5c518'],
  ['prime', 'PRIME', '#8b5cf6'],
  ['freak-fight', 'Freak Fight', '#ff6b00'],
  ['live', 'LIVE', '#ef4444'],
  ['social-media', 'Social Media', '#3b82f6'],
  ['ciekawostki', 'Ciekawostki', '#22c55e'],
  ['wydarzenia', 'Wydarzenia', '#eab308']
];
for (const [slug, name, color] of categories) {
  run('INSERT OR IGNORE INTO categories(slug,name,color) VALUES(?,?,?)', slug, name, color);
}
const cat = (slug) => one('SELECT id FROM categories WHERE slug=?', slug).id;

if (one('SELECT COUNT(*) c FROM articles').c === 0) {
  const articles = [
    ['witamy-na-nowym-portalu', 'Witamy na nowym portalu Łukasza Bielona', 'Nowe centrum newsów, TikToka, MMA, PRIME i transmisji LIVE. Zobacz, co przygotowaliśmy dla społeczności.', 'lukasz-bielon', 'published', -1, 1, 'cover-hero.svg', 'start,portal,społeczność', [
      'To jest demonstracyjny artykuł powitalny. Docelowo w tym miejscu pojawi się oficjalny wpis startowy redakcji portalu.',
      'Portal łączy w jednym miejscu materiały wideo, aktualności, strefę kibica oraz narzędzia kreatywne: generator memów i generator krótkich filmów.',
      'Wszystkie treści oznaczone jako DEMO są przykładowe. Prawdziwe informacje będą publikowane dopiero po weryfikacji redakcyjnej.'
    ]],
    ['jak-powstaja-krotkie-formaty', 'Jak powstają krótkie formaty: kulisy Shorts, Reels i TikToka', 'Od pomysłu, przez scenariusz i montaż, po napisy oraz miniaturę. Praktyczny przewodnik po workflow.', 'tiktok', 'published', -2, 1, 'cover-tiktok.svg', 'tiktok,shorts,reels,montaż', [
      'Krótki film zaczyna się od jednego mocnego zdania. Jeśli widz po sekundzie wie, po co ma zostać, algorytm dostaje czytelny sygnał.',
      'W generatorze Shorts przygotujesz format 9:16, przytniesz fragment, dodasz napisy i logo. Eksport WebM działa lokalnie, a MP4 wymaga integracji z FFmpeg po stronie serwera.',
      'Pamiętaj o prawach do muzyki i wizerunku. Publikuj wyłącznie materiały, do których masz prawa lub licencję.'
    ]],
    ['slownik-pojec-mma', 'MMA od podstaw: rundy, kategorie wagowe i sposoby wygrywania', 'Porządkujemy podstawowe pojęcia, które przydają się podczas oglądania gali i analiz.', 'mma', 'published', -3, 0, 'cover-mma.svg', 'mma,poradnik,zasady', [
      'Walka MMA toczy się zwykle w oktagonie lub ringu, a wynik może zapaść przez nokaut, poddanie albo decyzję sędziów.',
      'Kategorie wagowe porządkują rywalizację. Przed każdą galą warto sprawdzić aktualny regulamin organizacji, ponieważ szczegóły bywają różne.',
      'To materiał edukacyjny DEMO. Nie zawiera wyników ani zapowiedzi konkretnych walk.'
    ]],
    ['prime-jak-czytac-karte-walk', 'PRIME: jak czytać kartę walk i nie dać się clickbaitom', 'Karta walk, statusy zawodników i źródła informacji — checklista świadomego kibica.', 'prime', 'published', -4, 1, 'cover-prime.svg', 'prime,karta walk,fact-checking', [
      'Przed udostępnieniem zestawienia sprawdź, czy pochodzi z oficjalnego komunikatu organizacji lub potwierdzonych profili zawodników.',
      'Zmiany w karcie walk zdarzają się często. Data, waga i kolejność pojedynków powinny mieć źródło oraz datę aktualizacji.',
      'Portal nie publikuje niepotwierdzonych informacji jako faktów. Plotki będą wyraźnie oznaczane albo pomijane.'
    ]],
    ['freak-fight-a-sport', 'Freak fight a sport: gdzie przebiega granica?', 'Format rozrywkowy,medialny i sportowy w jednym. Omawiamy pojęcia bez oceniania konkretnych osób.', 'freak-fight', 'published', -5, 0, 'cover-freak.svg', 'freak fight,media,analiza', [
      'Pojęcie „freak fight” bywa używane na określenie widowiskowych zestawień łączących sport, rozrywkę i storytelling.',
      'Dla widza kluczowe są jasne zasady, bezpieczeństwo zawodników i transparentna komunikacja organizatora.',
      'Artykuł DEMO ma charakter słownikowy i nie odnosi się do konkretnego wydarzenia.'
    ]],
    ['live-checklista', 'LIVE bez wpadek: checklista przed uruchomieniem transmisji', 'Stabilne łącze, światło, dźwięk, moderacja i plan awaryjny — wszystko w jednym miejscu.', 'live', 'published', -2, 0, 'cover-live.svg', 'live,transmisja,checklista', [
      'Przetestuj upload, zasilanie, moderację czatu i zapasowe źródło internetu. Dopiero potem ustaw status LIVE.',
      'W sekcji LIVE portalu możesz osadzać legalnie udostępnione transmisje albo dodawać zwykłe odnośniki do platform.',
      'Harmonogram pomaga społeczności zaplanować obecność, a archiwum pozwala wrócić do najlepszych momentów.'
    ]],
    ['social-media-bez-spamu', 'Social media bez spamu: jak budować społeczność, nie tylko zasięg', 'Komentarze, ankiety, quizy i memy działają najlepiej, gdy sąmoderowane i autentyczne.', 'social-media', 'published', -6, 0, 'cover-social.svg', 'społeczność,moderacja,social media', [
      'Społeczność potrzebuje rytuałów: cotygodniowej ankiety, quizu po gali i wspólnego wybierania tematów na LIVE.',
      'Moderacja ogranicza spam i hejt, a czytelne zasady zwiększają jakość dyskusji. W panelu komentarze domyślnie trafiają do akceptacji.',
      'Reakcje i głosowania w portalu są demonstracyjne, ale w pełni działają i zapisują się w bazie danych.'
    ]],
    ['ciekawostka-format-916', 'Dlaczego 9:16 wygrywa na telefonie?', 'Pionowy kadr wypełnia ekran, a safe zone chroni napisy przed interfejsem aplikacji.', 'ciekawostki', 'published', -7, 0, 'cover-vertical.svg', '9:16,wideo,mobile', [
      'Format 9:16 odpowiada naturalnemu trzymaniu telefonu. Najważniejsze elementy kadru trzymaj z dala od krawędzi.',
      'W generatorze Shorts safe zone jest widoczna podczas edycji napisów. Napisy nie powinny zasłaniać twarzy ani kluczowej akcji.',
      'To ogólna wskazówka produkcyjna, nie gwarancja zasięgu.'
    ]],
    ['wydarzenia-kalendarz-demo', 'Kalendarz wydarzeń: zapowiedzi, archiwum i przypomnienia', 'Jak korzystać z sekcji MMA/PRIME, żeby nie przegapić ważnych terminów.', 'wydarzenia', 'scheduled', 3, 0, 'cover-events.svg', 'wydarzenia,kalendarz,PRIME', [
      'Zaplanowany artykuł DEMO pokaże, jak działają publikacje z datą w przyszłości.',
      'Każde wydarzenie może mieć status: nadchodzące, LIVE albo zakończone. Wyniki wpisuje się dopiero po potwierdzeniu.',
      'W archiwum znajdą się legalne materiały i galerie.'
    ]],
    ['memy-zasady', 'Generator memów: twórz szybko, publikuj z klasą', 'Własne zdjęcia, szablony MMA/PRIME/LIVE, napisy, logo, naklejki i eksport PNG/JPG.', 'tiktok', 'published', -1, 0, 'cover-memes.svg', 'memy,generator,grafika', [
      'Wybierz szablon albo prześlij własne zdjęcie. Tekst możesz przesuwać, skalować i obracać.',
      'Eksport działa w przeglądarce przez Canvas. Gotowe formaty obejmują TikTok, Instagram i Facebook.',
      'Nie używaj wizerunku innych osób bez zgody i nie przedstawiaj memów jako prawdziwych cytatów.'
    ]],
    ['draft-plan-tresci', 'Plan treści na najbliższy tydzień — szkic redakcyjny', 'Szkic demonstracyjny: news, short, ankieta, quiz i LIVE.', 'social-media', 'draft', 0, 0, 'cover-plan.svg', 'plan,redakcja,szkic', [
      'To jest szkic DEMO widoczny tylko w panelu administratora.',
      'Zaplanuj: poniedziałkowy short, środową ankietę, piątkowy news i niedzielny LIVE.'
    ]],
    ['quiz-mma-start', 'Quiz MMA: sprawdź swoją wiedzę i zdobądź miejsce w rankingu', 'Dziesięć pytań demonstracyjnych, instant feedback i tabela wyników.', 'mma', 'published', -1, 0, 'cover-quiz.svg', 'quiz,mma,społeczność', [
      'Quiz zawiera pytania ogólne o zasady i historię MMA. Odpowiedzi DEMO nie dotyczą wyników konkretnych zawodników.',
      'Wyniki można zapisywać w rankingu społeczności. Ranking jest moderowany i nie stanowi oficjalnej rywalizacji.',
      'Masz pomysł na pytanie? Prześlij propozycję tematu w strefie społeczności.'
    ]]
  ];
  for (const [slug, title, excerpt, c, status, offset, featured, cover, tags, paras] of articles) {
    run(`INSERT INTO articles(slug,title,excerpt,content,cover,category_id,tags,status,featured,publish_at,author,views,is_demo)
         VALUES(?,?,?,?,?,?,?,?,?,?,?,?,1)`,
      slug, title, excerpt, paras.map((p) => `<p>${p}</p>`).join('\n'), `/media/${cover}`, cat(c), JSON.stringify(tags.split(',')),
      status, featured, days(offset), 'Redakcja DEMO', 120 + Math.floor(Math.random() * 900));
  }
}

if (one('SELECT COUNT(*) c FROM tiktok_videos').c === 0) {
  const vids = [
    ['TikTok DEMO 01 — dynamiczny montaż 9:16', 128000, 9400, 1],
    ['TikTok DEMO 02 — napis, który zatrzymuje scroll', 84500, 6100, 1],
    ['TikTok DEMO 03 — kulisy przygotowania do LIVE', 53200, 4200, 0],
    ['TikTok DEMO 04 — trzy ujęcia jednego pomysłu', 41700, 3100, 0],
    ['TikTok DEMO 05 — reakcja społeczności', 38900, 2800, 1],
    ['TikTok DEMO 06 — MMA: technika bez tajemnic', 22600, 1900, 0],
    ['TikTok DEMO 07 — PRIME: analiza karty walk', 19800, 1500, 0],
    ['TikTok DEMO 08 — mem z szablonu portalu', 15400, 1200, 0]
  ];
  for (const [i, [title, views, likes, featured]] of vids.entries()) {
    run('INSERT INTO tiktok_videos(url,title,thumbnail,views,likes,featured,is_demo) VALUES(?,?,?,?,?,?,1)',
      'https://www.tiktok.com/', title, `/media/tiktok-${String((i % 6) + 1).padStart(2, '0')}.svg`, views, likes, featured);
  }
}

if (one('SELECT COUNT(*) c FROM events').c === 0) {
  const events = [
    ['prime-demo-gala-04', 'PRIME DEMO Gala 04', 'PRIME', days(21).slice(0, 10), 'Warszawa (DEMO)', 'event-upcoming.svg', 'Zapowiedź demonstracyjna. Skład i karta walk są fikcyjne i służą wyłącznie prezentacji modułu.', 'upcoming', ''],
    ['prime-demo-gala-03', 'PRIME DEMO Gala 03', 'PRIME', days(-14).slice(0, 10), 'Kraków (DEMO)', 'event-archive.svg', 'Archiwalne wydarzenie demonstracyjne. Wyniki oznaczone DEMO nie są prawdziwymi rezultatami.', 'finished', ''],
    ['prime-demo-gala-02', 'PRIME DEMO Gala 02', 'PRIME', days(-70).slice(0, 10), 'Gdańsk (DEMO)', 'event-archive-2.svg', 'Archiwalne wydarzenie demonstracyjne z galerią i kartą walk.', 'finished', ''],
    ['fight-night-demo-01', 'FIGHT NIGHT DEMO 01', 'Freak Fight', days(-35).slice(0, 10), 'Wrocław (DEMO)', 'event-fight.svg', 'Demonstracyjny format typu fight night. Wszystkie nazwiska i rezultaty są fikcyjne.', 'finished', '']
  ];
  for (const [slug, name, org, date, location, poster, description, status, archive] of events) {
    run(`INSERT INTO events(slug,name,organization,date,location,poster,description,status,archive_url,is_demo)
         VALUES(?,?,?,?,?,?,?,?,?,1)`, slug, name, org, date, location, `/media/${poster}`, description, status, archive);
  }
  const fighters = [
    ['Adam „Młot” Demo', 'Młot', '8-2-0', 'Półśrednia', 'Fikcyjny zawodnik demonstracyjny. Nie przedstawia realnej osoby.', 'fighter-1.svg'],
    ['Bartek „Tytan” Przykładowy', 'Tytan', '6-1-1', 'Średnia', 'Fikcyjna karta zawodnika do prezentacji layoutu.', 'fighter-2.svg'],
    ['Kuba „Błyskawica” Testowy', 'Błyskawica', '5-3-0', 'Lekka', 'Dane DEMO — bez związku z realnymi wynikami.', 'fighter-3.svg'],
    ['Michał „Granit” Fikcyjny', 'Granit', '10-4-0', 'Półciężka', 'Dane DEMO — postać fikcyjna.', 'fighter-4.svg'],
    ['Oskar „Snajper” Demo', 'Snajper', '7-2-0', 'Kogucia', 'Dane DEMO — postać fikcyjna.', 'fighter-5.svg'],
    ['Patryk „Huragan” Test', 'Huragan', '4-1-0', 'Piórkowa', 'Dane DEMO — postać fikcyjna.', 'fighter-6.svg']
  ];
  for (const [name, nickname, record, wc, bio, photo] of fighters) {
    run('INSERT INTO fighters(name,nickname,photo,record,weight_class,bio,is_demo) VALUES(?,?,?,?,?,?,1)',
      name, nickname, `/media/${photo}`, record, wc, bio);
  }
  const ev = (slug) => one('SELECT id FROM events WHERE slug=?', slug).id;
  const fights = [
    ['prime-demo-gala-04', 'Adam „Młot” Demo', 'Bartek „Tytan” Przykładowy', 'Półśrednia', '', '', ''],
    ['prime-demo-gala-04', 'Kuba „Błyskawica” Testowy', 'Oskar „Snajper” Demo', 'Lekka', '', '', ''],
    ['prime-demo-gala-03', 'Adam „Młot” Demo', 'Kuba „Błyskawica” Testowy', 'Półśrednia', 'DEMO: decyzja', 'Adam „Młot” Demo', '3 x 5 min'],
    ['prime-demo-gala-03', 'Michał „Granit” Fikcyjny', 'Patryk „Huragan” Test', 'Półciężka', 'DEMO: TKO', 'Michał „Granit” Fikcyjny', 'Runda 2'],
    ['fight-night-demo-01', 'Bartek „Tytan” Przykładowy', 'Patryk „Huragan” Test', 'Open', 'DEMO: poddanie', 'Bartek „Tytan” Przykładowy', 'Runda 1']
  ];
  for (const [e, a, b, wc, result, winner, round] of fights) {
    run('INSERT INTO fights(event_id,fighter_a,fighter_b,weight_class,result,winner,round,is_demo) VALUES(?,?,?,?,?,?,?,1)',
      ev(e), a, b, wc, result, winner, round);
  }
}

if (one('SELECT COUNT(*) c FROM lives').c === 0) {
  run(`INSERT INTO lives(title,platform,url,embed_url,status,starts_at,thumbnail,is_demo) VALUES
    ('LIVE DEMO — rozmowa ze społecznością','TikTok','https://www.tiktok.com/live','','offline',?,?,1)`, days(-2), '/media/live-1.svg');
  run(`INSERT INTO lives(title,platform,url,embed_url,status,starts_at,thumbnail,is_demo) VALUES
    ('LIVE DEMO — Q&A i reakcje na memy','YouTube','https://www.youtube.com/','','scheduled',?,?,1)`, days(2), '/media/live-2.svg');
  run(`INSERT INTO lives(title,platform,url,embed_url,status,starts_at,thumbnail,is_demo) VALUES
    ('LIVE DEMO — analiza karty walk PRIME','TikTok','https://www.tiktok.com/live','','scheduled',?,?,1)`, days(7), '/media/live-3.svg');
}

if (one('SELECT COUNT(*) c FROM gallery').c === 0) {
  const gallery = [
    ['Oktagon — grafika DEMO', 'image', 'gallery-01.svg', 'mma,prime'],
    ['Backstage — grafika DEMO', 'image', 'gallery-02.svg', 'backstage'],
    ['LIVE setup — grafika DEMO', 'image', 'gallery-03.svg', 'live'],
    ['Trening — grafika DEMO', 'image', 'gallery-04.svg', 'mma,trening'],
    ['Neonowy ring — grafika DEMO', 'image', 'gallery-05.svg', 'prime'],
    ['Kadr 9:16 — grafika DEMO', 'image', 'gallery-06.svg', 'tiktok'],
    ['Memy community — grafika DEMO', 'image', 'gallery-07.svg', 'memy'],
    ['Wieczór walki — grafika DEMO', 'image', 'gallery-08.svg', 'freak-fight'],
    ['Korty i ringi — grafika DEMO', 'image', 'gallery-09.svg', 'sport'],
    ['Studio — grafika DEMO', 'image', 'gallery-10.svg', 'studio'],
    ['Złota seria — grafika DEMO', 'image', 'gallery-11.svg', 'prime'],
    ['Shorts lab — grafika DEMO', 'video', 'gallery-12.svg', 'shorts']
  ];
  for (const [title, type, file, tags] of gallery) {
    run('INSERT INTO gallery(title,type,url,thumbnail,tags,is_demo) VALUES(?,?,?,?,?,1)',
      title, type, `/media/${file}`, `/media/${file}`, JSON.stringify(tags.split(',')));
  }
}

if (one('SELECT COUNT(*) c FROM polls').c === 0) {
  const polls = [
    ['Jaki format LIVE chcesz widzieć najczęściej?', ['Q&A ze społecznością', 'Analiza walk', 'Wspólne oglądanie', 'Kulisy treningu']],
    ['Który motyw generatora memów jest najlepszy?', ['PRIME', 'MMA', 'LIVE', 'Klasyczny TikTok']],
    ['Co dodać w pierwszej kolejności?', ['Więcej quizów', 'Ranking memów', 'Więcej shortów', 'Kurs montażu']]
  ];
  for (const [q, opts] of polls) {
    run('INSERT INTO polls(question,options,votes,is_demo) VALUES(?,?,?,1)', q, JSON.stringify(opts), JSON.stringify(opts.map(() => 0)));
  }
}

if (one('SELECT COUNT(*) c FROM quiz_questions').c === 0) {
  const quiz = [
    ['Ile rund ma standardowo walka mistrzowska w wielu organizacjach MMA?', ['3', '5', '7', '10'], 1, 'W wielu organizacjach walki mistrzowskie i niektóre główne eventy to 5 rund. Zasady zależą od regulaminu.', 'easy'],
    ['Co oznacza skrót TKO?', ['Technical Knockout', 'Total Kick Out', 'Timed Kick Off', 'Technical King Of'], 0, 'TKO to technical knockout — techniczny nokaut.', 'easy'],
    ['Które zagranie polega na zmuszeniu rywala do poddania?', ['Jab', 'Duszenie lub dźwignia', 'Unik', 'Clinch'], 1, 'Duszenia i dźwignie to przykłady technik submission.', 'easy'],
    ['Co to jest „ground and pound”?', ['Stójka bokserska', 'Atakowanie ciosami w parterze', 'Rzut judo', 'Kopnięcie w nogę'], 1, 'To kontrolowanie rywala w parterze i zadawanie ciosów.', 'medium'],
    ['Dlaczego kategorie wagowe są ważne?', ['Porządkują rywalizację', 'Zmieniają kolor ring', 'Skracają rundy', 'Zastępują sędziów'], 0, 'Mają wyrównywać warunki sportowe.', 'easy'],
    ['Co oznacza „southpaw”?', ['Mańkut', 'Sędzia', 'Trener', 'Rodzaj kopnięcia'], 0, 'Southpaw to zawodnik walczący z odwrotnej gardy, zwykle mańkut.', 'medium'],
    ['Co należy sprawdzić przed publikacją wyniku walki?', ['Liczba polubień', 'Oficjalne źródło i komunikat', 'Komentarz losowego widza', 'Długość filmu'], 1, 'Wyniki publikujemy tylko po weryfikacji.', 'easy'],
    ['Co to jest „safe zone” w pionowym wideo?', ['Obszar wolny od interfejsu aplikacji', 'Strefa VIP', 'Rodzaj oświetlenia', 'Nazwa obiektywu'], 0, 'Napisy i logo trzymamy z dala od elementów interfejsu.', 'medium'],
    ['Który format jest natywny dla TikToka i Reels?', ['16:9', '4:3', '9:16', '1:2'], 2, 'Pion 9:16 wypełnia ekran telefonu.', 'easy'],
    ['Co zrobić ze zgłoszeniem komentarza naruszającego zasady?', ['Zignorować', 'Przekazać do moderacji', 'Opublikować', 'Udostępnić'], 1, 'Komentarze można odrzucać lub akceptować w panelu.', 'easy']
  ];
  for (const [q, a, c, e, d] of quiz) {
    run('INSERT INTO quiz_questions(question,answers,correct,explanation,difficulty,is_demo) VALUES(?,?,?,?,?,1)',
      q, JSON.stringify(a), c, e, d);
  }
}

if (one('SELECT COUNT(*) c FROM comments').c === 0) {
  const first = one('SELECT id FROM articles ORDER BY id LIMIT 1');
  if (first) {
    const comments = [
      ['Kibic_DEMO', 'Świetny pomysł na portal. Czekam na więcej quizów!', 'approved'],
      ['MMA_Fan_DEMO', 'Przydałby się ranking najlepszych memów tygodnia.', 'approved'],
      ['Shorts_Lab_DEMO', 'Generator napisów działa szybko i czytelnie.', 'approved'],
      ['Moderator_DEMO', 'Komentarz oczekujący — sprawdź panel moderacji.', 'pending'],
      ['Gość_DEMO', 'Przykładowy komentarz odrzucony przez moderację.', 'rejected']
    ];
    for (const [a, b, s] of comments) run('INSERT INTO comments(article_id,author,body,status,is_demo) VALUES(?,?,?,?,1)', first.id, a, b, s);
  }
}

if (one('SELECT COUNT(*) c FROM library_items').c === 0) {
  run('INSERT INTO library_items(type,title,payload) VALUES(?,?,?)', 'meme', 'Meme DEMO — „GÓRA / DÓŁ”', JSON.stringify({ template: 'mma-impact', top: 'KIEDY MÓWISZ', bottom: 'ŻE TO OSTATNI SHORT' }));
  run('INSERT INTO library_items(type,title,payload) VALUES(?,?,?)', 'shorts-script', 'Scenariusz DEMO — 30 sekund', JSON.stringify({ hook: 'Nie scrolluj — pokażę Ci jeden trik.', scenes: ['Hook 0-3 s', 'Demo 3-20 s', 'CTA 20-30 s'] }));
}

setSetting('appearance', { layout: 'impact', theme: 'black-red', siteName: 'ŁUKASZ BIELON', tagline: 'CREATOR • MEDIA • COMMUNITY' });
setSetting('social', {
  tiktok: 'https://www.tiktok.com/',
  instagram: 'https://www.instagram.com/',
  youtube: 'https://www.youtube.com/',
  facebook: 'https://www.facebook.com/'
});
setSetting('seo', {
  title: 'Łukasz Bielon — oficjalny portal twórcy',
  description: 'Newsy, TikTok, MMA, PRIME, transmisje LIVE, memy, generatory Shorts i strefa społeczności.',
  ogImage: '/media/og-default.svg'
});

console.log('✅ Seed OK — konto admina:', process.env.ADMIN_EMAIL || 'admin@lukaszbielon.pl', '/ hasło:', process.env.ADMIN_PASSWORD || 'ZmienMnie123!');
db.close();
