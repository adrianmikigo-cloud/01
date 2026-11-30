/**
 * WYDARZENIA KOCIEWIE – Rejestr źródeł dla modułu scrapującego Node.js
 * Wykonywany poza przeglądarką użytkownika (CLI / GitHub Actions / cron).
 */

export const SCRAPER_CONFIG = {
  userAgent: 'WydarzeniaKociewieBot/1.0 (+https://adrianmikigo-cloud.github.io/01/www23/; regionalny-kalendarz-informacyjny)',
  requestDelayMs: 900,
  requestTimeoutMs: 15000,
  cacheTtlMs: 1000 * 60 * 60 * 6 // 6 godzin cache HTTP, aby nie obciążać serwerów instytucji
};

export const SCRAPER_SOURCES = [
  {
    id: 'sck-starogard',
    name: 'Starogardzkie Centrum Kultury',
    baseUrl: 'https://sck.starogard.pl',
    endpoints: ['https://sck.starogard.pl/wydarzenia/'],
    parserType: 'sck-html',
    defaultCity: 'Starogard Gdański',
    defaultLocationId: 'starogard-gdanski',
    defaultOrganizer: 'Starogardzkie Centrum Kultury'
  },
  {
    id: 'kociewie24',
    name: 'Kociewie24.eu',
    baseUrl: 'https://kociewie24.eu',
    endpoints: [
      'https://kociewie24.eu/kalendarz-wydarzen/',
      'https://kociewie24.eu/kalendarz-wydarzen/page/2/',
      'https://kociewie24.eu/kalendarz-wydarzen/page/3/',
      'https://kociewie24.eu/kalendarz-wydarzen/page/4/',
      'https://kociewie24.eu/kalendarz-wydarzen/page/5/'
    ],
    parserType: 'kociewie24-html',
    defaultCity: 'Kociewie',
    defaultLocationId: 'starogard-gdanski',
    defaultOrganizer: null
  },
  {
    id: 'owidz',
    name: 'GOKiS Grodzisko Owidz',
    baseUrl: 'https://owidz.pl',
    endpoints: [
      'https://owidz.pl/?post_type=tribe_events&ical=1',
      'https://owidz.pl/wydarzenia/'
    ],
    parserType: 'owidz-ical-or-html',
    defaultCity: 'Owidz',
    defaultLocationId: 'owidz',
    defaultOrganizer: 'Gminny Ośrodek Kultury i Sportu Grodzisko Owidz'
  },
  {
    id: 'um-starogard',
    name: 'Urząd Miasta Starogard Gdański',
    baseUrl: 'https://starogard.pl',
    endpoints: ['https://starogard.pl/kalendarz-wydarzen/?view=list'],
    parserType: 'starogard-list-html',
    defaultCity: 'Starogard Gdański',
    defaultLocationId: 'starogard-gdanski',
    defaultOrganizer: 'Gmina Miejska Starogard Gdański'
  },
  {
    id: 'osir-starogard',
    name: 'OSiR Starogard Gdański',
    baseUrl: 'https://osir.com.pl',
    endpoints: ['https://osir.com.pl/wydarzenia/'],
    parserType: 'osir-html',
    defaultCity: 'Starogard Gdański',
    defaultLocationId: 'starogard-gdanski',
    defaultOrganizer: 'Ośrodek Sportu i Rekreacji w Starogardzie Gdańskim'
  },
  {
    id: 'mok-pelplin',
    name: 'Miejski Ośrodek Kultury w Pelplinie',
    baseUrl: 'https://mok.pelplin.pl',
    endpoints: ['https://mok.pelplin.pl/aktualnosci.xml'],
    parserType: 'pelplin-rss',
    defaultCity: 'Pelplin',
    defaultLocationId: 'pelplin',
    defaultOrganizer: 'Miejski Ośrodek Kultury w Pelplinie'
  },
  {
    id: 'czarna-woda',
    name: 'Gmina Czarna Woda',
    baseUrl: 'https://czarna-woda.pl',
    endpoints: ['https://czarna-woda.pl/'],
    parserType: 'czarnawoda-html',
    defaultCity: 'Czarna Woda',
    defaultLocationId: 'czarna-woda',
    defaultOrganizer: 'Urząd Miejski / Świetlica „Kulturalni” w Czarnej Wodzie'
  }
];
