export const LICENSES = {
  CC0: {
    id: 'CC0', name: 'CC0 1.0', short: 'CC0', url: 'https://creativecommons.org/publicdomain/zero/1.0/',
    private: 'yes', commercial: 'yes', modification: 'yes', attribution: 'no', licenseNotice: 'no',
    redistribution: 'yes', verified: true, restrictions: 'Nie usuwa praw do znaków towarowych, prywatności ani patentów.'
  },
  CC_BY: {
    id: 'CC_BY', name: 'CC BY 4.0', short: 'CC BY', url: 'https://creativecommons.org/licenses/by/4.0/',
    private: 'yes', commercial: 'yes', modification: 'yes', attribution: 'yes', licenseNotice: 'yes',
    redistribution: 'yes', verified: true, restrictions: 'Wymaga podania autora, źródła, linku do licencji i informacji o zmianach.'
  },
  CC_BY_SA: {
    id: 'CC_BY_SA', name: 'CC BY-SA 4.0', short: 'CC BY-SA', url: 'https://creativecommons.org/licenses/by-sa/4.0/',
    private: 'yes', commercial: 'yes', modification: 'yes', attribution: 'yes', licenseNotice: 'yes',
    redistribution: 'yes', verified: true, restrictions: 'Adaptacje muszą być udostępnione na tej samej lub zgodnej licencji.'
  },
  CC_BY_NC: {
    id: 'CC_BY_NC', name: 'CC BY-NC 4.0', short: 'CC BY-NC', url: 'https://creativecommons.org/licenses/by-nc/4.0/',
    private: 'yes', commercial: 'no', modification: 'yes', attribution: 'yes', licenseNotice: 'yes',
    redistribution: 'yes', verified: true, restrictions: 'Wyłącznie użycie niekomercyjne.'
  },
  CC_BY_ND: {
    id: 'CC_BY_ND', name: 'CC BY-ND 4.0', short: 'CC BY-ND', url: 'https://creativecommons.org/licenses/by-nd/4.0/',
    private: 'yes', commercial: 'yes', modification: 'no', attribution: 'yes', licenseNotice: 'yes',
    redistribution: 'yes', verified: true, restrictions: 'Można redystrybuować bez zmian; adaptacje są zabronione.'
  },
  MIT: {
    id: 'MIT', name: 'MIT', short: 'MIT', url: 'https://opensource.org/license/mit',
    private: 'yes', commercial: 'yes', modification: 'yes', attribution: 'yes', licenseNotice: 'yes',
    redistribution: 'yes', verified: true, restrictions: 'Zachowaj tekst licencji i informację o prawach autorskich.'
  },
  APACHE_2: {
    id: 'APACHE_2', name: 'Apache License 2.0', short: 'Apache-2.0', url: 'https://www.apache.org/licenses/LICENSE-2.0',
    private: 'yes', commercial: 'yes', modification: 'yes', attribution: 'yes', licenseNotice: 'yes',
    redistribution: 'yes', verified: true, restrictions: 'Zachowaj notices, podaj zmiany i uwzględnij warunki dotyczące patentów.'
  },
  GPL_3: {
    id: 'GPL_3', name: 'GNU GPL v3', short: 'GPL-3.0', url: 'https://www.gnu.org/licenses/gpl-3.0.html',
    private: 'yes', commercial: 'yes', modification: 'yes', attribution: 'yes', licenseNotice: 'yes',
    redistribution: 'yes', verified: true, restrictions: 'Dystrybucja pochodnych wymaga udostępnienia kodu źródłowego na GPL.'
  },
  BSD_2: {
    id: 'BSD_2', name: 'BSD 2-Clause', short: 'BSD-2-Clause', url: 'https://opensource.org/license/bsd-2-clause',
    private: 'yes', commercial: 'yes', modification: 'yes', attribution: 'yes', licenseNotice: 'yes',
    redistribution: 'yes', verified: true, restrictions: 'Zachowaj notices w dystrybucji binarnej i źródłowej.'
  },
  BSD_3: {
    id: 'BSD_3', name: 'BSD 3-Clause', short: 'BSD-3-Clause', url: 'https://opensource.org/license/bsd-3-clause',
    private: 'yes', commercial: 'yes', modification: 'yes', attribution: 'yes', licenseNotice: 'yes',
    redistribution: 'yes', verified: true, restrictions: 'Zachowaj notices; nie używaj nazwy projektu do promocji bez zgody.'
  },
  ISC: {
    id: 'ISC', name: 'ISC', short: 'ISC', url: 'https://opensource.org/license/isc-license-txt',
    private: 'yes', commercial: 'yes', modification: 'yes', attribution: 'yes', licenseNotice: 'yes',
    redistribution: 'yes', verified: true, restrictions: 'Zachowaj notice z prawami autorskimi i tekstem licencji.'
  },
  OFL: {
    id: 'OFL', name: 'SIL Open Font License 1.1', short: 'OFL-1.1', url: 'https://openfontlicense.org/',
    private: 'yes', commercial: 'yes', modification: 'yes', attribution: 'yes', licenseNotice: 'yes',
    redistribution: 'yes', verified: true, restrictions: 'Fonty zmodyfikowane nie mogą używać zastrzeżonych nazw; zachowaj licencję.'
  },
  PUBLIC_DOMAIN: {
    id: 'PUBLIC_DOMAIN', name: 'Public Domain', short: 'Public Domain', url: 'https://creativecommons.org/publicdomain/mark/1.0/',
    private: 'yes', commercial: 'yes', modification: 'yes', attribution: 'no', licenseNotice: 'no',
    redistribution: 'yes', verified: true, restrictions: 'Status prawny zależy od jurysdykcji; sprawdź też prywatność i znaki towarowe.'
  },
  OPEN_DATA: {
    id: 'OPEN_DATA', name: 'Open Data / warunki źródła', short: 'Open Data', url: '',
    private: 'yes', commercial: 'conditional', modification: 'conditional', attribution: 'conditional', licenseNotice: 'conditional',
    redistribution: 'conditional', verified: false, restrictions: 'Warunki określa dostawca zbioru; wymagana weryfikacja konkretnego datasetu.'
  },
  CUSTOM_FREE: {
    id: 'CUSTOM_FREE', name: 'Licencja własna / darmowy plan', short: 'Custom', url: '',
    private: 'yes', commercial: 'conditional', modification: 'conditional', attribution: 'conditional', licenseNotice: 'conditional',
    redistribution: 'conditional', verified: false, restrictions: 'Darmowy dostęp nie oznacza automatycznie open source ani pełnych praw komercyjnych.'
  },
  MIXED: {
    id: 'MIXED', name: 'Licencje mieszane — sprawdź obiekt', short: 'Mixed', url: '',
    private: 'conditional', commercial: 'conditional', modification: 'conditional', attribution: 'conditional', licenseNotice: 'conditional',
    redistribution: 'conditional', verified: false, restrictions: 'Każdy plik, wydanie lub rekord może mieć inną licencję.'
  },
  ALL_RIGHTS_RESERVED: {
    id: 'ALL_RIGHTS_RESERVED', name: 'All Rights Reserved', short: 'ARS', url: '',
    private: 'conditional', commercial: 'no', modification: 'no', attribution: 'no', licenseNotice: 'no',
    redistribution: 'no', verified: true, restrictions: 'Wykorzystanie tylko na podstawie wyraźnej zgody lub wyjątku ustawowego.'
  },
  UNKNOWN: {
    id: 'UNKNOWN', name: 'Licencja nieznana', short: 'Unknown', url: '',
    private: 'unknown', commercial: 'unknown', modification: 'unknown', attribution: 'unknown', licenseNotice: 'unknown',
    redistribution: 'unknown', verified: false, restrictions: 'Nie wykorzystuj komercyjnie do czasu potwierdzenia praw.'
  }
};

export const LICENSE_LIST = Object.values(LICENSES);

export function getLicense(id) {
  return LICENSES[id] || LICENSES.UNKNOWN;
}

export function licenseBadges(license) {
  if (!license || !license.verified) return [{ label: 'LICENSE UNKNOWN', tone: 'unknown' }];
  const badges = [{ label: 'VERIFIED OPEN LICENSE', tone: 'verified' }];
  if (license.commercial === 'yes') badges.push({ label: 'COMMERCIAL USE ALLOWED', tone: 'success' });
  if (license.commercial === 'no') badges.push({ label: 'NON-COMMERCIAL ONLY', tone: 'danger' });
  if (license.attribution === 'yes') badges.push({ label: 'ATTRIBUTION REQUIRED', tone: 'warning' });
  if (license.modification === 'no' || license.commercial === 'conditional') badges.push({ label: 'RESTRICTIONS', tone: 'warning' });
  return badges;
}

export function generateAttribution(resource, options = {}) {
  if (!resource) return '';
  const license = resource.license || LICENSES.UNKNOWN;
  const title = resource.name || resource.title || 'Zasób bez tytułu';
  const author = resource.author || resource.publisher || resource.sourceName || 'Autor niepodany';
  const source = resource.url || resource.originalUrl || '';
  const changes = options.changes ? ` Zmiany: ${options.changes}.` : '';
  if (license.id === 'CC0' || license.id === 'PUBLIC_DOMAIN') {
    return `${title} — ${author}. Źródło: ${source}${changes}`;
  }
  if (license.id === 'UNKNOWN' || !license.verified) {
    return `${title} — ${author}. Źródło: ${source}. Licencja: wymaga weryfikacji.${changes}`;
  }
  return `${title} — ${author}. Licencja: ${license.name}. ${license.url} Źródło: ${source}.${changes}`;
}
