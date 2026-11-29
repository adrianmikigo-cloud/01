/**
 * OKAZJA LOKALNIE (www15) — System lokalizacji:
 * Polska -> 16 Województw -> Miasta i pobliskie miejscowości -> Okolice / dzielnice.
 * Każda miejscowość posiada rzeczywiste współrzędne geograficzne (lat, lng),
 * co pozwala obliczać realny dystans w km (promień 5 / 10 / 20 / 50 km) oraz sortować „Najbliżej mnie”.
 */

export const RADIUS_OPTIONS = [5, 10, 20, 50];

export const LOCATION_STORAGE_KEY = 'okazja_lokalnie_location_v15';

export const POLAND_LOCATIONS = [
  {
    voivodeship: 'Mazowieckie',
    cities: [
      {
        name: 'Warszawa',
        lat: 52.2297,
        lng: 21.0122,
        districts: ['Śródmieście', 'Mokotów', 'Żoliborz', 'Praga-Północ', 'Wola', 'Ursynów']
      },
      {
        name: 'Piaseczno',
        lat: 52.0744,
        lng: 21.0269,
        districts: ['Centrum', 'Józefosław', 'Zalesie Dolne']
      },
      {
        name: 'Pruszków',
        lat: 52.1705,
        lng: 20.8121,
        districts: ['Śródmieście', 'Żbików', 'Ostoja']
      },
      {
        name: 'Radom',
        lat: 51.4027,
        lng: 21.1471,
        districts: ['Śródmieście', 'Ustronie', 'Planty']
      }
    ]
  },
  {
    voivodeship: 'Małopolskie',
    cities: [
      {
        name: 'Kraków',
        lat: 50.0647,
        lng: 19.9450,
        districts: ['Stare Miasto', 'Kazimierz', 'Podgórze', 'Krowodrza', 'Nowa Huta']
      },
      {
        name: 'Wieliczka',
        lat: 49.9871,
        lng: 20.0648,
        districts: ['Centrum', 'Osiedle Szymanowskiego', 'Bogucice']
      },
      {
        name: 'Tarnów',
        lat: 50.0121,
        lng: 20.9858,
        districts: ['Starówka', 'Mościce', 'Strusina']
      }
    ]
  },
  {
    voivodeship: 'Pomorskie',
    cities: [
      {
        name: 'Gdańsk',
        lat: 54.3520,
        lng: 18.6466,
        districts: ['Wrzeszcz', 'Śródmieście', 'Oliwa', 'Przymorze', 'Morena']
      },
      {
        name: 'Sopot',
        lat: 54.4416,
        lng: 18.5601,
        districts: ['Dolny Sopot', 'Górny Sopot', 'Kamienny Potok']
      },
      {
        name: 'Gdynia',
        lat: 54.5189,
        lng: 18.5305,
        districts: ['Śródmieście', 'Orłowo', 'Redłowo', 'Chylonia']
      },
      {
        name: 'Pruszcz Gdański',
        lat: 54.2622,
        lng: 18.6363,
        districts: ['Centrum', 'Osiedle Wschód', 'Komarowo']
      },
      {
        name: 'Starogard Gdański',
        lat: 53.9672,
        lng: 18.5260,
        districts: ['Rynek / Stare Miasto', 'Śródmieście', 'Osiedle 60-lecia ONP']
      }
    ]
  },
  {
    voivodeship: 'Dolnośląskie',
    cities: [
      {
        name: 'Wrocław',
        lat: 51.1079,
        lng: 17.0385,
        districts: ['Stare Miasto', 'Nadodrze', 'Krzyki', 'Biskupin', 'Psie Pole']
      },
      {
        name: 'Oława',
        lat: 50.9460,
        lng: 17.2926,
        districts: ['Rynek', 'Zaodrze', 'Nowy Otok']
      },
      {
        name: 'Jelenia Góra',
        lat: 50.9044,
        lng: 15.7194,
        districts: ['Śródmieście', 'Cieplice', 'Zabobrze']
      }
    ]
  },
  {
    voivodeship: 'Wielkopolskie',
    cities: [
      {
        name: 'Poznań',
        lat: 52.4064,
        lng: 16.9252,
        districts: ['Jeżyce', 'Łazarz', 'Wilda', 'Stare Miasto', 'Rataje']
      },
      {
        name: 'Swarzędz',
        lat: 52.4120,
        lng: 17.0772,
        districts: ['Centrum', 'Nowa Wieś', 'Zalasewo']
      },
      {
        name: 'Kalisz',
        lat: 51.7673,
        lng: 18.0853,
        districts: ['Śródmieście', 'Czaszki', 'Dobrzec']
      }
    ]
  },
  {
    voivodeship: 'Śląskie',
    cities: [
      {
        name: 'Katowice',
        lat: 50.2649,
        lng: 19.0238,
        districts: ['Śródmieście', 'Nikiszowiec', 'Brynów', 'Koszutka']
      },
      {
        name: 'Chorzów',
        lat: 50.2975,
        lng: 18.9546,
        districts: ['Centrum', 'Chorzów Batory', 'Klimzowiec']
      },
      {
        name: 'Gliwice',
        lat: 50.2945,
        lng: 18.6714,
        districts: ['Starówka', 'Zatorze', 'Sośnica']
      },
      {
        name: 'Bielsko-Biała',
        lat: 49.8224,
        lng: 19.0444,
        districts: ['Śródmieście', 'Kamienica', 'Złote Łany']
      }
    ]
  },
  {
    voivodeship: 'Łódzkie',
    cities: [
      {
        name: 'Łódź',
        lat: 51.7592,
        lng: 19.4560,
        districts: ['Śródmieście / Piotrkowska', 'Księży Młyn', 'Bałuty', 'Retkinia']
      },
      {
        name: 'Pabianice',
        lat: 51.6643,
        lng: 19.3547,
        districts: ['Centrum', 'Bugaj', 'Piaski']
      }
    ]
  },
  {
    voivodeship: 'Zachodniopomorskie',
    cities: [
      {
        name: 'Szczecin',
        lat: 53.4285,
        lng: 14.5528,
        districts: ['Śródmieście', 'Pogodno', 'Niebuszewo', 'Prawobrzeże']
      },
      {
        name: 'Koszalin',
        lat: 54.1943,
        lng: 16.1715,
        districts: ['Centrum', 'Rokosowo', 'Przylesie']
      }
    ]
  },
  {
    voivodeship: 'Kujawsko-Pomorskie',
    cities: [
      {
        name: 'Toruń',
        lat: 53.0138,
        lng: 18.5984,
        districts: ['Stare Miasto', 'Bydgoskie Przedmieście', 'Rubinkowo']
      },
      {
        name: 'Bydgoszcz',
        lat: 53.1235,
        lng: 18.0084,
        districts: ['Śródmieście', 'Fordon', 'Bartodzieje']
      }
    ]
  },
  {
    voivodeship: 'Lubelskie',
    cities: [
      {
        name: 'Lublin',
        lat: 51.2465,
        lng: 22.5684,
        districts: ['Stare Miasto', 'Śródmieście', 'Czuby', 'LSM']
      },
      {
        name: 'Świdnik',
        lat: 51.2152,
        lng: 22.6962,
        districts: ['Centrum', 'Adampol']
      }
    ]
  },
  {
    voivodeship: 'Podkarpackie',
    cities: [
      {
        name: 'Rzeszów',
        lat: 50.0412,
        lng: 21.9991,
        districts: ['Śródmieście', 'Nowe Miasto', 'Drabinianka']
      },
      {
        name: 'Przemyśl',
        lat: 49.7839,
        lng: 22.7678,
        districts: ['Rynek', 'Zasanie']
      }
    ]
  },
  {
    voivodeship: 'Podlaskie',
    cities: [
      {
        name: 'Białystok',
        lat: 53.1325,
        lng: 23.1688,
        districts: ['Centrum', 'Bojary', 'Nowe Miasto']
      },
      {
        name: 'Suwałki',
        lat: 54.1115,
        lng: 22.9308,
        districts: ['Centrum', 'Północ']
      }
    ]
  },
  {
    voivodeship: 'Warmińsko-Mazurskie',
    cities: [
      {
        name: 'Olsztyn',
        lat: 53.7784,
        lng: 20.4801,
        districts: ['Stare Miasto', 'Zatorze', 'Jaroty']
      },
      {
        name: 'Elbląg',
        lat: 54.1561,
        lng: 19.4045,
        districts: ['Stare Miasto', 'Zawada']
      }
    ]
  },
  {
    voivodeship: 'Lubuskie',
    cities: [
      {
        name: 'Zielona Góra',
        lat: 51.9356,
        lng: 15.5062,
        districts: ['Deptak / Centrum', 'Winnica', 'Jędrzychów']
      },
      {
        name: 'Gorzów Wielkopolski',
        lat: 52.7325,
        lng: 15.2369,
        districts: ['Śródmieście', 'Górczyn']
      }
    ]
  },
  {
    voivodeship: 'Świętokrzyskie',
    cities: [
      {
        name: 'Kielce',
        lat: 50.8661,
        lng: 20.6286,
        districts: ['Śródmieście / Sienkiewicza', 'Baranówek', 'Szydłówek']
      },
      {
        name: 'Sandomierz',
        lat: 50.6822,
        lng: 21.7490,
        districts: ['Stare Miasto', 'Nadbrzezie']
      }
    ]
  },
  {
    voivodeship: 'Opolskie',
    cities: [
      {
        name: 'Opole',
        lat: 50.6751,
        lng: 17.9213,
        districts: ['Stare Miasto', 'Pasieka', 'Zaodrze']
      },
      {
        name: 'Nysa',
        lat: 50.4738,
        lng: 17.3344,
        districts: ['Rynek', 'Śródmieście']
      }
    ]
  }
];

export const FEATURED_CITIES = [
  'Warszawa',
  'Kraków',
  'Gdańsk',
  'Wrocław',
  'Poznań',
  'Katowice',
  'Łódź',
  'Lublin',
  'Toruń',
  'Białystok',
  'Rzeszów',
  'Szczecin'
];

export function getAllVoivodeships() {
  return POLAND_LOCATIONS.map((entry) => entry.voivodeship);
}

export function getAllCitiesFlat() {
  const list = [];
  for (const entry of POLAND_LOCATIONS) {
    for (const city of entry.cities) {
      list.push({
        ...city,
        voivodeship: entry.voivodeship
      });
    }
  }
  return list;
}

export function getCitiesByVoivodeship(voivodeship) {
  if (!voivodeship) return getAllCitiesFlat();
  const found = POLAND_LOCATIONS.find((v) => v.voivodeship === voivodeship);
  return found
    ? found.cities.map((c) => ({ ...c, voivodeship: found.voivodeship }))
    : [];
}

export function getCityMeta(cityName) {
  if (!cityName) return null;
  for (const entry of POLAND_LOCATIONS) {
    const city = entry.cities.find((c) => c.name === cityName);
    if (city) {
      return { ...city, voivodeship: entry.voivodeship };
    }
  }
  return null;
}

export function getDistrictsForCity(cityName) {
  const meta = getCityMeta(cityName);
  return meta ? meta.districts : [];
}

/**
 * Oblicza odległość w linii prostej (km) między dwoma punktami GPS (wzór Haversine).
 */
export function haversineKm(lat1, lng1, lat2, lng2) {
  if (
    typeof lat1 !== 'number' ||
    typeof lng1 !== 'number' ||
    typeof lat2 !== 'number' ||
    typeof lng2 !== 'number'
  ) {
    return Infinity;
  }
  const toRad = (deg) => (deg * Math.PI) / 180;
  const R = 6371;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) *
      Math.cos(toRad(lat2)) *
      Math.sin(dLng / 2) *
      Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.round(R * c * 10) / 10;
}

/**
 * Zwraca pobliskie miejscowości w zadanym promieniu km od wybranego miasta.
 */
export function getNearbyCities(cityName, radiusKm = 25) {
  const origin = getCityMeta(cityName);
  if (!origin) return [];
  return getAllCitiesFlat()
    .filter((c) => c.name !== origin.name)
    .map((c) => ({
      ...c,
      distanceKm: haversineKm(origin.lat, origin.lng, c.lat, c.lng)
    }))
    .filter((c) => c.distanceKm <= radiusKm)
    .sort((a, b) => a.distanceKm - b.distanceKm);
}

/**
 * Przelicza współrzędne geograficzne Polski na procenty (x%, y%) do mapy wektorowej.
 * Granice Polski w przybliżeniu: lat 49.00..54.85, lng 14.12..24.15
 */
export function projectPolandCoords(lat, lng) {
  const minLat = 49.0;
  const maxLat = 54.9;
  const minLng = 14.1;
  const maxLng = 24.2;
  const x = ((lng - minLng) / (maxLng - minLng)) * 84 + 8;
  const y = ((maxLat - lat) / (maxLat - minLat)) * 82 + 9;
  return {
    x: Math.max(5, Math.min(95, Math.round(x * 100) / 100)),
    y: Math.max(6, Math.min(94, Math.round(y * 100) / 100))
  };
}

export function loadSavedLocation() {
  try {
    const raw = localStorage.getItem(LOCATION_STORAGE_KEY);
    if (!raw) {
      return { voivodeship: '', city: '', district: '', radiusKm: 20 };
    }
    const parsed = JSON.parse(raw);
    return {
      voivodeship: parsed.voivodeship || '',
      city: parsed.city || '',
      district: parsed.district || '',
      radiusKm: Number(parsed.radiusKm) || 20
    };
  } catch {
    return { voivodeship: '', city: '', district: '', radiusKm: 20 };
  }
}

export function saveLocationSelection(loc) {
  try {
    localStorage.setItem(
      LOCATION_STORAGE_KEY,
      JSON.stringify({
        voivodeship: loc.voivodeship || '',
        city: loc.city || '',
        district: loc.district || '',
        radiusKm: Number(loc.radiusKm) || 20
      })
    );
  } catch {
    // Ignoruj brak dostępu do LocalStorage w trybie prywatnym
  }
}
