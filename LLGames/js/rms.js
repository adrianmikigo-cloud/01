// rms.js — pomieszczenia: tło, hotspoty, wyjścia, dźwięk otoczenia
// Pozycje hotspotów: procenty względem obrazu (x, y, szerokość %) — obraz bazowy 1600×1000.
export const RMS = {
  // ───────────────────────────── DOM
  kuchnia: {
    nazwa: 'Kuchnia', tlo: './rms/kuchnia.svg', obszar: 'dom', otoczenie: 'cieplo',
    hotspoty: [
      { id: 'garnek', ikona: 'garnek', x: 12, y: 34, w: 10, etykieta: 'Garnek na blacie', dzwiek: 'pop' },
      { id: 'lodowka', ikona: 'jablko', x: 66, y: 38, w: 13, etykieta: 'Lodówka', dzwiek: 'door', przedmiot: 'jablko', tekst: 'W lodówce leży jabłko.' },
      { id: 'stol', ikona: 'talerz', x: 64, y: 57, w: 9, etykieta: 'Stół', dzwiek: 'tap' },
      { id: 'zlew', ikona: 'mydlo', x: 9, y: 42, w: 9, etykieta: 'Zlew', dzwiek: 'splash' },
      { id: 'kwiat', ikona: 'kwiat', x: 88, y: 55, w: 8, etykieta: 'Kwiat w doniczce', dzwiek: 'happy' },
    ],
  },
  salon: {
    nazwa: 'Salon', tlo: './rms/salon.svg', obszar: 'dom', otoczenie: 'cieplo',
    hotspoty: [
      { id: 'kanapa', ikona: 'poduszka', x: 58, y: 40, w: 14, etykieta: 'Kanapa', dzwiek: 'happy', tekst: 'Miękka jak chmurka.' },
      { id: 'ksiazka', ikona: 'ksiazka', x: 71, y: 66, w: 9, etykieta: 'Książka na stoliku', dzwiek: 'tap', tekst: 'Dawno, dawno temu…' },
      { id: 'lampa', ikona: 'kwiat', x: 39, y: 58, w: 7, etykieta: 'Lampa', dzwiek: 'tap' },
      { id: 'dywan', ikona: 'pilka', x: 55, y: 78, w: 14, etykieta: 'Dywan', dzwiek: 'pop', tekst: 'Pod dywanem leży piłka!', przedmiot: 'pilka' },
      { id: 'okno', ikona: 'kwiat', x: 9, y: 20, w: 12, etykieta: 'Okno', dzwiek: 'happy', tekst: 'Za oknem świeci słońce.' },
    ],
  },
  sypialnia: {
    nazwa: 'Sypialnia', tlo: './rms/sypialnia.svg', obszar: 'dom', otoczenie: 'sen',
    hotspoty: [
      { id: 'lozko', ikona: 'poduszka', x: 44, y: 36, w: 18, etykieta: 'Łóżko', dzwiek: 'happy', tekst: 'Tutaj się zasypia najszybciej.' },
      { id: 'szafa', ikona: 'buty', x: 74, y: 62, w: 14, etykieta: 'Szafa', dzwiek: 'door', przedmiot: 'recznik', tekst: 'W szafie leży ręcznik.' },
      { id: 'lampka', ikona: 'kwiat', x: 37, y: 57, w: 7, etykieta: 'Lampka', dzwiek: 'tap' },
    ],
  },
  lazienka: {
    nazwa: 'Łazienka', tlo: './rms/lazienka.svg', obszar: 'dom', otoczenie: 'woda',
    hotspoty: [
      { id: 'wanna', ikona: 'mydlo', x: 8, y: 42, w: 22, etykieta: 'Wanna', dzwiek: 'splash', tekst: 'Banieczki, banieczki!' },
      { id: 'umywalka', ikona: 'mydlo', x: 50, y: 40, w: 18, etykieta: 'Umywalka', dzwiek: 'splash' },
      { id: 'lustro', ikona: 'okulary', x: 71, y: 27, w: 16, etykieta: 'Lustro', dzwiek: 'tap', tekst: 'Kto to? To ja!' },
      { id: 'recznik', ikona: 'recznik', x: 30, y: 20, w: 12, etykieta: 'Ręcznik', dzwiek: 'take', przedmiot: 'recznik' },
    ],
  },

  // ───────────────────────────── OGRÓD
  trawnik: {
    nazwa: 'Trawnik', tlo: './rms/trawnik.svg', obszar: 'ogrod', otoczenie: 'ptaki',
    hotspoty: [
      { id: 'jablon', ikona: 'jablko', x: 21, y: 34, w: 15, etykieta: 'Jabłoń', dzwiek: 'take', przedmiot: 'jablko', tekst: 'Zrywamy jabłko!' },
      { id: 'lawka', ikona: 'ksiazka', x: 48, y: 57, w: 16, etykieta: 'Ławka', dzwiek: 'tap' },
      { id: 'kwiaty', ikona: 'kwiat', x: 15, y: 71, w: 12, etykieta: 'Kwiaty', dzwiek: 'happy' },
      { id: 'pilka', ikona: 'pilka', x: 40, y: 68, w: 8, etykieta: 'Piłka w trawie', dzwiek: 'pop', przedmiot: 'pilka', tekst: 'Piłka!' },
      { id: 'konewka', ikona: 'konewka', x: 75, y: 60, w: 9, etykieta: 'Konewka', dzwiek: 'take', przedmiot: 'konewka' },
    ],
  },
  warzywniak: {
    nazwa: 'Warzywniak', tlo: './rms/warzywniak.svg', obszar: 'ogrod', otoczenie: 'ptaki',
    hotspoty: [
      { id: 'grzadka', ikona: 'kwiat', x: 8, y: 60, w: 20, etykieta: 'Grządka', dzwiek: 'happy', tekst: 'Marchewki rosną!' },
      { id: 'dynia', ikona: 'jablko', x: 52, y: 51, w: 10, etykieta: 'Dynia', dzwiek: 'take', przedmiot: 'jablko' },
      { id: 'woda', ikona: 'wiadro', x: 55, y: 63, w: 20, etykieta: 'Beczka z wodą', dzwiek: 'splash' },
      { id: 'konewka', ikona: 'konewka', x: 86, y: 47, w: 9, etykieta: 'Konewka', dzwiek: 'take', przedmiot: 'konewka' },
    ],
  },
  hustawka: {
    nazwa: 'Huśtawka', tlo: './rms/hustawka.svg', obszar: 'ogrod', otoczenie: 'ptaki',
    hotspoty: [
      { id: 'hustawka', ikona: 'pilka', x: 29, y: 46, w: 12, etykieta: 'Huśtawka', dzwiek: 'pop', tekst: 'Wyżej! Jeszcze wyżej!' },
      { id: 'trampolina', ikona: 'pilka', x: 76, y: 60, w: 11, etykieta: 'Trampolina', dzwiek: 'pop', tekst: 'Hop, hop!' },
      { id: 'skrzynia', ikona: 'buty', x: 7, y: 61, w: 14, etykieta: 'Skrzynia z zabawkami', dzwiek: 'door', przedmiot: 'buty' },
      { id: 'kwiaty', ikona: 'kwiat', x: 42, y: 67, w: 8, etykieta: 'Kwiaty', dzwiek: 'happy' },
    ],
  },
  basen: {
    nazwa: 'Basen', tlo: './rms/basen.svg', obszar: 'ogrod', otoczenie: 'woda',
    hotspoty: [
      { id: 'woda', ikona: 'wiadro', x: 10, y: 62, w: 78, etykieta: 'Woda w basenie', dzwiek: 'splash', tekst: 'Chlup!' },
      { id: 'kolo', ikona: 'muszla', x: 77, y: 66, w: 9, etykieta: 'Koło ratunkowe', dzwiek: 'take', przedmiot: 'muszla' },
      { id: 'drabinka', ikona: 'buty', x: 69, y: 55, w: 7, etykieta: 'Drabinka', dzwiek: 'tap' },
      { id: 'lezak', ikona: 'czapeczka', x: 54, y: 50, w: 13, etykieta: 'Leżak', dzwiek: 'happy', przedmiot: 'czapeczka' },
    ],
  },

  // ───────────────────────────── MIASTO
  piekarnia: {
    nazwa: 'Piekarnia', tlo: './rms/piekarnia.svg', obszar: 'miasto', otoczenie: 'sklep',
    hotspoty: [
      { id: 'chleb', ikona: 'ciasto', x: 10, y: 45, w: 14, etykieta: 'Świeży chleb', dzwiek: 'take', przedmiot: 'ciasto', tekst: 'Ciepły bochenek!' },
      { id: 'bulki', ikona: 'ciasto', x: 42, y: 43, w: 12, etykieta: 'Bułeczki', dzwiek: 'tap' },
      { id: 'kasa', ikona: 'talerz', x: 59, y: 42, w: 20, etykieta: 'Kasa', dzwiek: 'tap' },
      { id: 'polka', ikona: 'ksiazka', x: 83, y: 30, w: 12, etykieta: 'Półka', dzwiek: 'take', przedmiot: 'ksiazka' },
    ],
  },
  sklep: {
    nazwa: 'Sklep', tlo: './rms/sklep.svg', obszar: 'miasto', otoczenie: 'sklep',
    hotspoty: [
      { id: 'polka1', ikona: 'lody', x: 7, y: 24, w: 39, etykieta: 'Półki ze słodyczami', dzwiek: 'take', przedmiot: 'lody' },
      { id: 'lada', ikona: 'talerz', x: 55, y: 42, w: 31, etykieta: 'Lada', dzwiek: 'tap', przedmiot: 'miska' },
      { id: 'koszyk', ikona: 'wiadro', x: 11, y: 56, w: 12, etykieta: 'Koszyk', dzwiek: 'pop', przedmiot: 'wiadro' },
      { id: 'witrina', ikona: 'okulary', x: 84, y: 22, w: 13, etykieta: 'Witryna', dzwiek: 'tap' },
    ],
  },
  park: {
    nazwa: 'Park', tlo: './rms/park.svg', obszar: 'miasto', otoczenie: 'ptaki',
    hotspoty: [
      { id: 'fontanna', ikona: 'miska', x: 60, y: 60, w: 22, etykieta: 'Fontanna', dzwiek: 'splash', tekst: 'Woda tryska w górę.' },
      { id: 'lawka', ikona: 'ksiazka', x: 51, y: 64, w: 19, etykieta: 'Ławka', dzwiek: 'tap', przedmiot: 'ksiazka' },
      { id: 'drzewo', ikona: 'jablko', x: 28, y: 40, w: 11, etykieta: 'Drzewo', dzwiek: 'happy' },
      { id: 'zegar', ikona: 'ksiazka', x: 78, y: 34, w: 8, etykieta: 'Zegar parkowy', dzwiek: 'tap' },
    ],
  },
  przystanek: {
    nazwa: 'Przystanek', tlo: './rms/przystanek.svg', obszar: 'miasto', otoczenie: 'miasto',
    hotspoty: [
      { id: 'wiata', ikona: 'ksiazka', x: 18, y: 33, w: 35, etykieta: 'Wiata', dzwiek: 'tap' },
      { id: 'autobus', ikona: 'pilka', x: 71, y: 42, w: 24, etykieta: 'Autobus', dzwiek: 'pop', tekst: 'Autobus odjeżdża za chwilę!' },
      { id: 'znak', ikona: 'ksiazka', x: 60, y: 28, w: 6, etykieta: 'Znak', dzwiek: 'tap' },
      { id: 'kiosk', ikona: 'jablko', x: 6, y: 57, w: 9, etykieta: 'Kiosk', dzwiek: 'take', przedmiot: 'jablko' },
    ],
  },

  // ───────────────────────────── PLAŻA
  piasek: {
    nazwa: 'Piasek', tlo: './rms/piasek.svg', obszar: 'plaza', otoczenie: 'fale',
    hotspoty: [
      { id: 'parasol', ikona: 'poduszka', x: 40, y: 62, w: 24, etykieta: 'Parasol', dzwiek: 'happy' },
      { id: 'zamek', ikona: 'wiadro', x: 70, y: 66, w: 9, etykieta: 'Zamek z piasku', dzwiek: 'pop', przedmiot: 'wiadro' },
      { id: 'piasek', ikona: 'piasek', x: 55, y: 76, w: 12, etykieta: 'Piasek', dzwiek: 'splash', przedmiot: 'piasek' },
      { id: 'muszle', ikona: 'muszla', x: 86, y: 76, w: 9, etykieta: 'Muszelki', dzwiek: 'take', przedmiot: 'muszla' },
      { id: 'palma', ikona: 'jablko', x: 12, y: 36, w: 11, etykieta: 'Palma', dzwiek: 'tap' },
    ],
  },
  woda: {
    nazwa: 'Woda', tlo: './rms/woda.svg', obszar: 'plaza', otoczenie: 'fale',
    hotspoty: [
      { id: 'fala', ikona: 'muszla', x: 8, y: 50, w: 70, etykieta: 'Fale', dzwiek: 'splash', tekst: 'Fala! Uciekaj!' },
      { id: 'kolo', ikona: 'muszla', x: 30, y: 74, w: 12, etykieta: 'Koło ratunkowe', dzwiek: 'take', przedmiot: 'muszla' },
      { id: 'statek', ikona: 'pilka', x: 69, y: 80, w: 12, etykieta: 'Statek z piasku', dzwiek: 'pop' },
      { id: 'patyk', ikona: 'buty', x: 56, y: 52, w: 6, etykieta: 'Patyk', dzwiek: 'tap' },
    ],
  },
  muszle: {
    nazwa: 'Muszle', tlo: './rms/muszle.svg', obszar: 'plaza', otoczenie: 'fale',
    hotspoty: [
      { id: 'muszla1', ikona: 'muszla', x: 16, y: 70, w: 14, etykieta: 'Duża muszla', dzwiek: 'take', przedmiot: 'muszla' },
      { id: 'krab', ikona: 'kwiat', x: 36, y: 84, w: 6, etykieta: 'Krab', dzwiek: 'pop', tekst: 'Krab ucieka bokiem!' },
      { id: 'siatka', ikona: 'wiadro', x: 47, y: 78, w: 11, etykieta: 'Siatka', dzwiek: 'take', przedmiot: 'wiadro' },
      { id: 'kamyk', ikona: 'piasek', x: 78, y: 84, w: 8, etykieta: 'Kamyki', dzwiek: 'tap' },
      { id: 'recznik', ikona: 'recznik', x: 13, y: 50, w: 11, etykieta: 'Ręcznik plażowy', dzwiek: 'take', przedmiot: 'recznik' },
    ],
  },
  lody: {
    nazwa: 'Lody', tlo: './rms/lody.svg', obszar: 'plaza', otoczenie: 'fale',
    hotspoty: [
      { id: 'budka', ikona: 'lody', x: 12, y: 42, w: 30, etykieta: 'Budka z lodami', dzwiek: 'happy', przedmiot: 'lody', tekst: 'Poproszę truskawkowe!' },
      { id: 'parasol', ikona: 'poduszka', x: 70, y: 50, w: 20, etykieta: 'Parasol', dzwiek: 'tap' },
      { id: 'stolik', ikona: 'talerz', x: 71, y: 70, w: 9, etykieta: 'Stolik', dzwiek: 'tap' },
      { id: 'galareta', ikona: 'ciasto', x: 56, y: 61, w: 10, etykieta: 'Wafelek', dzwiek: 'take', przedmiot: 'ciasto' },
    ],
  },
};

// Wyjścia między pomieszczeniami — dwukierunkowy graf sąsiedzki
export const WYJSCIA = {
  kuchnia: ['salon', 'trawnik'],
  salon: ['kuchnia', 'sypialnia', 'trawnik'],
  sypialnia: ['salon', 'lazienka'],
  lazienka: ['sypialnia'],
  trawnik: ['kuchnia', 'salon', 'warzywniak', 'hustawka', 'przystanek'],
  warzywniak: ['trawnik', 'basen'],
  hustawka: ['trawnik', 'piasek'],
  basen: ['warzywniak'],
  piekarnia: ['sklep', 'przystanek'],
  sklep: ['piekarnia', 'przystanek'],
  park: ['przystanek', 'piasek'],
  przystanek: ['trawnik', 'piekarnia', 'sklep', 'park'],
  piasek: ['woda', 'hustawka', 'park', 'lody'],
  woda: ['piasek', 'muszle'],
  muszle: ['woda', 'lody'],
  lody: ['muszle', 'piasek'],
};

export function rms(id) {
  return RMS[id] || RMS.kuchnia;
}
