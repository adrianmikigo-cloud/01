/**
 * ============================================================================
 * BETBOARD — Konfiguracja platformy analitycznej
 * Bukmacherka, analiza sportowa i zarządzanie kapitałem
 * ============================================================================
 */

const siteConfig = {
  brand: {
    name: 'BETBOARD',
    shortName: 'BB',
    slogan: 'Analiza. Typy. Decyzje.',
    description: 'Platforma analityczna dla świadomych bettorów. Statystyki, tipsterzy, bankroll management i kalkulatory.',
    shopName: 'LSRM',
    shopSlogan: 'Love Sport, Respect Money',
    shopDescription: 'Mały, nowoczesny sklep z odzieżą sportową i streetwearową marki LSRM. Kolekcja demonstracyjna.',
    currency: 'PLN',
    demoNote: 'DANE DEMO'
  }
};

if (typeof module !== 'undefined' && module.exports) {
  module.exports = siteConfig;
}
