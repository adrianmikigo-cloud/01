/**
 * EVENTO — Moduł danych lokalizacyjnych i zarządzania wybraną lokalizacją
 * Poziomy: 1. Polska -> 2. Województwo (16) -> 3. Miasto -> 4. Dzielnica / okolica
 */

export const POLAND_LOCATIONS = [
  {
    id: 'mazowieckie',
    name: 'Mazowieckie',
    cities: [
      {
        name: 'Warszawa',
        featured: true,
        districts: ['Śródmieście', 'Powiśle', 'Praga-Północ', 'Praga-Południe', 'Wola', 'Mokotów', 'Żoliborz']
      },
      {
        name: 'Radom',
        featured: false,
        districts: ['Śródmieście', 'Planty']
      },
      {
        name: 'Płock',
        featured: false,
        districts: ['Stare Miasto', 'Wzgórze Tumskie']
      }
    ]
  },
  {
    id: 'malopolskie',
    name: 'Małopolskie',
    cities: [
      {
        name: 'Kraków',
        featured: true,
        districts: ['Stare Miasto', 'Kazimierz', 'Podgórze', 'Zabłocie', 'Czyżyny', ' Dębniki'.trim()]
      },
      {
        name: 'Zakopane',
        featured: false,
        districts: ['Krupówki', 'Rówień Krupowa']
      },
      {
        name: 'Tarnów',
        featured: false,
        districts: ['Stare Miasto', 'Mościce']
      }
    ]
  },
  {
    id: 'dolnoslaskie',
    name: 'Dolnośląskie',
    cities: [
      {
        name: 'Wrocław',
        featured: true,
        districts: ['Stare Miasto', 'Śródmieście / Hala Stulecia', 'Nadodrze', 'Krzyki', 'Maślice']
      },
      {
        name: 'Jelenia Góra',
        featured: false,
        districts: ['Śródmieście', 'Cieplice']
      },
      {
        name: 'Wałbrzych',
        featured: false,
        districts: ['Stara Kopalnia', 'Książ']
      }
    ]
  },
  {
    id: 'wielkopolskie',
    name: 'Wielkopolskie',
    cities: [
      {
        name: 'Poznań',
        featured: true,
        districts: ['Stare Miasto', 'Jeżyce', 'Łazarz / MTP', 'Malta', 'Grunwald']
      },
      {
        name: 'Kalisz',
        featured: false,
        districts: ['Śródmieście', 'Zawodzie']
      }
    ]
  },
  {
    id: 'pomorskie',
    name: 'Pomorskie',
    cities: [
      {
        name: 'Starogard Gdański',
        featured: true,
        districts: [
          'Śródmieście / SCK',
          'Rynek / Stare Miasto',
          'Stadion / Centrum Deyny',
          'Osiedle 60-lecia ONP / ODK',
          'Park Miejski / Wierzyca'
        ]
      },
      {
        name: 'Gdańsk',
        featured: true,
        districts: ['Śródmieście', 'Stocznia / Młode Miasto', 'Wrzeszcz', 'Oliwa', 'Letnica']
      },
      {
        name: 'Gdynia',
        featured: true,
        districts: ['Śródmieście / Skwer Kościuszki', 'Orłowo', 'Redłowo']
      },
      {
        name: 'Sopot',
        featured: true,
        districts: ['Opera Leśna', 'Dolny Sopot / Molo', 'Hipodrom']
      }
    ]
  },
  {
    id: 'lodzkie',
    name: 'Łódzkie',
    cities: [
      {
        name: 'Łódź',
        featured: true,
        districts: ['Śródmieście / Piotrkowska', 'Księży Młyn', 'Polesie / Atlas Arena', 'Bałuty / Manufaktura']
      }
    ]
  },
  {
    id: 'slaskie',
    name: 'Śląskie',
    cities: [
      {
        name: 'Katowice',
        featured: true,
        districts: ['Strefa Kultury / Śródmieście', 'Dolina Trzech Stawów', 'Nikiszowiec']
      },
      {
        name: 'Gliwice',
        featured: false,
        districts: ['Śródmieście / PreZero Arena', 'Stare Miasto']
      },
      {
        name: 'Chorzów',
        featured: false,
        districts: ['Park Śląski / Stadion Śląski']
      }
    ]
  },
  {
    id: 'zachodniopomorskie',
    name: 'Zachodniopomorskie',
    cities: [
      {
        name: 'Szczecin',
        featured: true,
        districts: ['Stare Miasto / Łasztownia', 'Śródmieście', 'Pogodno']
      },
      {
        name: 'Kołobrzeg',
        featured: false,
        districts: ['Dzielnica Nadmorska', 'Podczele']
      }
    ]
  },
  {
    id: 'lubelskie',
    name: 'Lubelskie',
    cities: [
      {
        name: 'Lublin',
        featured: true,
        districts: ['Stare Miasto', 'Śródmieście / CSK', 'Za Cukrownią']
      },
      {
        name: 'Kazimierz Dolny',
        featured: false,
        districts: ['Rynek', 'Zamek']
      }
    ]
  },
  {
    id: 'kujawsko-pomorskie',
    name: 'Kujawsko-pomorskie',
    cities: [
      {
        name: 'Bydgoszcz',
        featured: true,
        districts: ['Śródmieście / Wyspa Młyńska', 'Myślęcinek']
      },
      {
        name: 'Toruń',
        featured: true,
        districts: ['Stare Miasto / Jordanki', 'Bydgoskie Przedmieście']
      }
    ]
  },
  {
    id: 'warminsko-mazurskie',
    name: 'Warmińsko-mazurskie',
    cities: [
      {
        name: 'Olsztyn',
        featured: true,
        districts: ['Stare Miasto', 'Jezioro Ukiel', 'Kortowo']
      }
    ]
  },
  {
    id: 'podkarpackie',
    name: 'Podkarpackie',
    cities: [
      {
        name: 'Rzeszów',
        featured: true,
        districts: ['Śródmieście / Rynek', 'Bulwary nad Wisłokiem']
      }
    ]
  },
  {
    id: 'podlaskie',
    name: 'Podlaskie',
    cities: [
      {
        name: 'Białystok',
        featured: false,
        districts: ['Centrum / Opera i Filharmonia', 'Planty']
      }
    ]
  },
  {
    id: 'swietokrzyskie',
    name: 'Świętokrzyskie',
    cities: [
      {
        name: 'Kielce',
        featured: false,
        districts: ['Kadzielnia', 'Śródmieście']
      }
    ]
  },
  {
    id: 'opolskie',
    name: 'Opolskie',
    cities: [
      {
        name: 'Opole',
        featured: false,
        districts: ['Wyspa Pasieka / Amfiteatr', 'Stare Miasto']
      }
    ]
  },
  {
    id: 'lubuskie',
    name: 'Lubuskie',
    cities: [
      {
        name: 'Zielona Góra',
        featured: false,
        districts: ['Wzgórze Winne / Centrum', 'CRS']
      },
      {
        name: 'Gorzów Wielkopolski',
        featured: false,
        districts: ['Śródmieście / Filharmonia', 'Zawarcie']
      }
    ]
  }
];

export const FEATURED_CITIES = [
  'Starogard Gdański',
  'Warszawa',
  'Kraków',
  'Wrocław',
  'Poznań',
  'Gdańsk',
  'Gdynia',
  'Sopot',
  'Łódź',
  'Katowice',
  'Szczecin',
  'Lublin',
  'Bydgoszcz',
  'Toruń',
  'Olsztyn',
  'Rzeszów'
];

const STORAGE_KEY = 'evento_selected_location_v14';

const DEFAULT_LOCATION = {
  country: 'Polska',
  voivodeship: '',
  city: '',
  district: ''
};

export function findVoivodeshipByCity(cityName) {
  if (!cityName) return '';
  for (const voiv of POLAND_LOCATIONS) {
    if (voiv.cities.some((c) => c.name === cityName)) {
      return voiv.name;
    }
  }
  return '';
}

export function getCitiesForVoivodeship(voivodeshipName) {
  if (!voivodeshipName) {
    return POLAND_LOCATIONS.flatMap((v) =>
      v.cities.map((c) => ({ ...c, voivodeship: v.name }))
    );
  }
  const found = POLAND_LOCATIONS.find((v) => v.name === voivodeshipName);
  return found ? found.cities.map((c) => ({ ...c, voivodeship: found.name })) : [];
}

export function getDistrictsForCity(cityName) {
  if (!cityName) return [];
  for (const voiv of POLAND_LOCATIONS) {
    const city = voiv.cities.find((c) => c.name === cityName);
    if (city) return city.districts || [];
  }
  return [];
}

export function formatLocationLabel(loc) {
  if (!loc) return 'Cała Polska';
  if (loc.city && loc.district) return `${loc.city} · ${loc.district}`;
  if (loc.city) return loc.city;
  if (loc.voivodeship) return `Woj. ${loc.voivodeship.toLowerCase()}`;
  return 'Cała Polska';
}

class LocationStore {
  constructor() {
    this.listeners = new Set();
    this.state = this.load();
  }

  load() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return { ...DEFAULT_LOCATION };
      const parsed = JSON.parse(raw);
      return {
        country: 'Polska',
        voivodeship: typeof parsed.voivodeship === 'string' ? parsed.voivodeship : '',
        city: typeof parsed.city === 'string' ? parsed.city : '',
        district: typeof parsed.district === 'string' ? parsed.district : ''
      };
    } catch {
      return { ...DEFAULT_LOCATION };
    }
  }

  save() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this.state));
    } catch {
      // Ignoruj błędy prywatnego trybu przeglądarki
    }
  }

  get() {
    return { ...this.state };
  }

  set(partial) {
    const next = { ...this.state, ...partial, country: 'Polska' };
    if (partial.city && !partial.voivodeship) {
      next.voivodeship = findVoivodeshipByCity(partial.city);
    }
    if (partial.voivodeship !== undefined && partial.voivodeship !== this.state.voivodeship && partial.city === undefined) {
      next.city = '';
      next.district = '';
    }
    if (partial.city !== undefined && partial.city !== this.state.city && partial.district === undefined) {
      next.district = '';
    }
    this.state = next;
    this.save();
    this.notify();
  }

  reset() {
    this.state = { ...DEFAULT_LOCATION };
    this.save();
    this.notify();
  }

  subscribe(fn) {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }

  notify() {
    const snapshot = this.get();
    this.listeners.forEach((fn) => fn(snapshot));
  }
}

export const locationStore = new LocationStore();
