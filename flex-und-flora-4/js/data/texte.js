// Heft 4: Texte schreiben 4 — 5 Schreibwerkstätten (Haiku, Fantasiegeschichte, Anleitung, Bericht, E-Mail)

export const HAIKU_BANK = [
  { de: 'Goldene Blätter', pl: 'złote liście' },
  { de: 'Leiser Herbstwind weht', pl: 'cichy jesienny wiatr wieje' },
  { de: 'Weiße Möwen ziehen', pl: 'białe mewy lecą' },
  { de: 'Wellen glänzen hell', pl: 'fale jasno lśnią' },
  { de: 'Sonne', pl: 'słońce' },
  { de: 'Elbe', pl: 'Łaba' },
  { de: 'Wolken', pl: 'chmury' },
  { de: 'Schneeflocken', pl: 'płatki śniegu' },
  { de: 'tanzen', pl: 'tańczą' },
  { de: 'leise', pl: 'cicho' },
  { de: 'flüstert', pl: 'szepcze' },
  { de: 'über dem Wald', pl: 'nad lasem' },
  { de: 'am blauen Meer', pl: 'nad niebieskim morzem' },
  { de: 'der Frühling erwacht', pl: 'budzi się wiosna' },
  { de: 'Morgentau', pl: 'poranna rosa' },
  { de: 'Ruhe kehrt ein', pl: 'zapada cisza' },
];

export const HAIKU_EXAMPLES = [
  {
    title: 'Herbstwind',
    l1: 'Leiser Herbstwind weht',       // Lei-ser(2) Herbst-wind(2) weht(1) = 5
    l2: 'bunte Blätter tanzen sacht',  // bun-te(2) Blät-ter(2) tan-zen(2) sacht(1) = 7
    l3: 'Ruhe im Garten',              // Ru-he(2) im(1) Gar-ten(2) = 5
  },
  {
    title: 'Am Fluss',
    l1: 'Kühle Wellen gehen',          // Küh-le(2) Wel-len(2) ge-hen(2) -> wait, use 5: 'Wellen glänzen hell' = 5!
    l2: 'weiße Möwen fliegen hoch',    // wei-ße(2) Mö-wen(2) flie-gen(2) hoch(1) = 7
    l3: 'Sonne wärmt den Strand',      // Son-ne(2) wärmt(1) den(1) Strand(1) = 5
  },
];
// Fix exact 5 syllables on second example:
HAIKU_EXAMPLES[1].l1 = 'Wellen glänzen hell'; // Wel-len(2) glän-zen(2) hell(1) = 5

export const STORY_STARTERS = [
  {
    id: 'st-1',
    title: 'Der geheimnisvolle Schlüssel',
    titlePl: 'Tajemniczy klucz',
    text: 'Als ich am Samstag am Ufer der Elbe spazieren ging, blitzte im Sand plötzlich ein kleiner goldener Schlüssel. Auf dem Anhänger stand: „Nur für mutige Finder!“ Neugierig hob ich ihn auf …',
  },
  {
    id: 'st-2',
    title: 'Die sprechende Schultasche',
    titlePl: 'Mówiący plecak',
    text: 'Mitten in der großen Pause hörte ich ein leises Kichern aus meinem Rucksack. „Hey, gib mir mal meinen Apfel zurück!“, flüsterte eine winzige Stimme. Vorsichtig öffnete ich den Reißverschluss …',
  },
  {
    id: 'st-3',
    title: 'Reise mit dem Papierflugzeug',
    titlePl: 'Podróż papierowym samolotem',
    text: 'Lotta faltete ein blaues Papierflugzeug und malte einen Stern auf den Flügel. Doch als sie es warf, wurde es so groß wie ein kleines Boot und schwebte direkt vor dem Fenster …',
  },
];

export const WORTFELD_HELPERS = [
  {
    group: 'Statt „sagen“ (zamiast mówić)',
    words: ['flüstern', 'rufen', 'fragen', 'staunen', 'kichern', 'antworten', 'warnen', 'jubeln'],
  },
  {
    group: 'Statt „gehen“ (zamiast iść)',
    words: ['schleichen', 'rennen', 'hüpfen', 'stolpern', 'schlendern', 'klettern', 'sausen', 'trampeln'],
  },
  {
    group: 'Spannende Satzanfänge (ciekawe początki)',
    words: ['Plötzlich', 'Auf einmal', 'Neugierig', 'Vorsichtig', 'Kurz darauf', 'Erschrocken', 'Zum Glück', 'Schließlich'],
  },
  {
    group: 'Zeitwörter für Anleitungen (kolejność)',
    words: ['Zuerst', 'Dann', 'Danach', 'Anschließend', 'Währenddessen', 'Zum Schluss'],
  },
];

export const ANLEITUNG_CHALLENGE = {
  titleDe: 'Apfel-Zimt-Quark zubereiten',
  titlePl: 'Ułóż przepis we właściwej kolejności (strzałki ▲ ▼)',
  correctOrder: [
    { id: 'a1', text: 'Zuerst wäschst du deine Hände und legst einen Apfel, Quark, Zimt, Honig und eine Schüssel bereit.' },
    { id: 'a2', text: 'Danach wäschst du den Apfel gründlich und schneidest ihn vorsichtig in kleine Würfel.' },
    { id: 'a3', text: 'Anschließend gibst du den Quark mit einem Löffel Honig in die Schüssel und rührst alles cremig.' },
    { id: 'a4', text: 'Dann hebst du die Apfelwürfel unter den Quark und streust etwas Zimt darüber.' },
    { id: 'a5', text: 'Zum Schluss probierst du deinen Snack und räumst das Brettchen und das Messer wieder auf.' },
  ],
};

export const BERICHT_W_FRAGEN = [
  { key: 'wer', q: 'Wer?', pl: 'Kto brał udział?', sample: 'Die Klasse 4a und Frau Klein' },
  { key: 'was', q: 'Was?', pl: 'Co się wydarzyło?', sample: 'Wir haben einen Fahrrad-Parcours gemacht' },
  { key: 'wann', q: 'Wann?', pl: 'Kiedy?', sample: 'Am Mittwochmorgen um 9 Uhr' },
  { key: 'wo', q: 'Wo?', pl: 'Gdzie?', sample: 'Auf dem großen Schulhof' },
  { key: 'wie', q: 'Wie?', pl: 'Jak to przebiegło?', sample: 'Alle Kinder fuhren vorsichtig im Slalom um die Hütchen' },
  { key: 'warum', q: 'Warum / Ergebnis?', pl: 'Dlaczego / jaki był efekt?', sample: 'Wir übten für die Fahrradprüfung – alle haben es geschafft!' },
];

export const EMAIL_TEMPLATE = {
  subject: 'Einladung zu meinem Geburtstag',
  greeting: 'Liebe/r …,',
  body: 'nächsten Samstag feiere ich meinen zehnten Geburtstag! Wir treffen uns um 15:00 Uhr bei mir zu Hause und machen eine kleine Schatzsuche im Park. Bitte zieh bequeme Schuhe an.\n\nSag mir bis Donnerstag Bescheid, ob du kommen kannst!',
  closing: 'Viele Grüße\nDein/e …',
};
