export const THEMES = [
  { id: 'black-red', name: 'Black & Red', colors: ['#080809', '#e10600'] },
  { id: 'black-gold', name: 'Black & Gold', colors: ['#090907', '#d4af37'] },
  { id: 'black-orange', name: 'Black & Orange', colors: ['#0b0908', '#ff6b00'] },
  { id: 'dark-blue-white', name: 'Dark Blue & White', colors: ['#060d18', '#e8f4ff'] },
  { id: 'black-neon-green', name: 'Black & Neon Green', colors: ['#060906', '#39ff14'] },
  { id: 'purple-black', name: 'Purple & Black', colors: ['#09060d', '#a855f7'] },
  { id: 'graphite-silver', name: 'Graphite & Silver', colors: ['#0c0e11', '#c7d0dc'] }
];
export const LAYOUTS = [
  { id: 'impact', name: '01 Impact', desc: 'Dynamiczny hero z portretem i mocnym CTA' },
  { id: 'editorial', name: '02 Editorial', desc: 'Magazynowy układ z okładką i typografią' },
  { id: 'fight-night', name: '03 Fight Night', desc: 'Pełnoekranowa arena, wielka typografia' },
  { id: 'neon-grid', name: '04 Neon Grid', desc: 'Futurystyczna siatka i neonowe karty' },
  { id: 'magazine', name: '05 Magazine', desc: 'Asymetryczna siatka editorial' },
  { id: 'minimal', name: '06 Minimal', desc: 'Czysta forma, dużo oddechu' },
  { id: 'arena', name: '07 Arena', desc: 'Kolisty kadr i klimat wielkiego wydarzenia' },
  { id: 'creator-hub', name: '08 Creator Hub', desc: 'Social-first, ramka kreatora i community' }
];
export const TOOLS = [
  { id: 'meme', path: '/narzedzia/memy', icon: 'Image', title: 'Generator memów', desc: 'Własne zdjęcia, szablony MMA/PRIME/LIVE, napisy, logo, naklejki i eksport PNG/JPG.' },
  { id: 'shorts', path: '/narzedzia/shorts', icon: 'Clapperboard', title: 'Generator Shorts', desc: 'MP4 9:16, przycinanie, napisy, animacje tekstu, miniatura i eksport WebM.' },
  { id: 'tiktok-title', path: '/narzedzia/generatory?tool=tiktok-title', icon: 'Type', title: 'Generator tytułów TikTok', desc: 'Pięć wariantów hooka + hashtagi dopasowane do tematu.' },
  { id: 'description', path: '/narzedzia/generatory?tool=description', icon: 'Hash', title: 'Generator opisów i hashtagów', desc: 'Opis, CTA i zestaw hashtagów do shorta lub rolki.' },
  { id: 'facebook-post', path: '/narzedzia/generatory?tool=facebook-post', icon: 'ThumbsUp', title: 'Generator postów Facebook', desc: 'Post angażujący społeczność + sugestia pory publikacji.' },
  { id: 'thumbnail', path: '/narzedzia/memy?preset=thumbnail', icon: 'MonitorPlay', title: 'Generator miniatur filmów', desc: 'Miniatura 16:9 z mocnym napisem — zbudowana w edytorze memów.' },
  { id: 'quote', path: '/narzedzia/generatory?tool=quote', icon: 'Quote', title: 'Generator cytatów i grafik', desc: 'Autorskie cytaty (nie są wypowiedziami realnych osób).' },
  { id: 'poll', path: '/narzedzia/generatory?tool=poll', icon: 'BarChart3', title: 'Generator ankiet', desc: 'Pytanie + odpowiedzi + follow-up dla Stories.' },
  { id: 'quiz', path: '/narzedzia/generatory?tool=quiz', icon: 'Brain', title: 'Generator quizów MMA', desc: 'Szkielet pytań z poprawnymi odpowiedziami i wyjaśnieniami.' },
  { id: 'news', path: '/narzedzia/generatory?tool=news', icon: 'Newspaper', title: 'Generator newsów', desc: 'Szkic artykułu z polami DO WERYFIKACJI — nie publikuje faktów.' },
  { id: 'script', path: '/narzedzia/generatory?tool=script', icon: 'ScrollText', title: 'Generator scenariuszy', desc: 'Scenariusz 30–45 s: hook, rozwinięcie, CTA i ujęcia.' },
  { id: 'live-ideas', path: '/narzedzia/generatory?tool=live-ideas', icon: 'Radio', title: 'Generator pomysłów na LIVE', desc: 'Cztery formaty transmisji + checklista przed startem.' }
];
