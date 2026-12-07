import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { scanProject, classifyAddress, splitStreet, buildAddressLine, normalizeStreet, optimizeStops, chooseBase, cityCentroid, regionOf } from './lib.mjs';
import { sequenceKm } from '../../www34/js/route-plan.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..', '..', '..');
let pass = 0;
const fails = [];
const ok = (cond, msg) => { if (cond) pass += 1; else fails.push(msg); };
const eq = (a, b, msg) => ok(JSON.stringify(a) === JSON.stringify(b), `${msg} → oczekiwano ${JSON.stringify(b)}, jest ${JSON.stringify(a)}`);

/* 1. klasyfikacja adresów */
eq(classifyAddress({ street: 'ul. Olimpijczyków Starogardzkich 1', postal: '83-200', city: 'Starogard Gdański' }).level, 'exact', 'pełny adres = exact');
eq(classifyAddress({ street: 'Rynek', postal: '83-200', city: 'Starogard Gdański' }).level, 'place', 'Rynek = place');
eq(classifyAddress({ street: '', postal: '83-130', city: 'Bielawki' }).level, 'locality', 'sam kod + miejscowość = locality');
eq(classifyAddress({ street: 'ul. Długa', postal: '83-260', city: 'Kaliska' }).level, 'street', 'ulica bez numeru = street');
ok(classifyAddress({ street: 'Plac Hallera, ul. Mickiewicza, ul. Krótka', postal: '83-110', city: 'Tczew' }).level === 'street', 'kilka ulic w jednym polu = street (do weryfikacji)');
eq(classifyAddress({ street: '', postal: '', city: 'Skórcz' }).reason, 'tylko miejscowość (bez ulicy i numeru)', 'sama miejscowość');

/* 2. normalizacja i miasto kanoniczne */
eq(buildAddressLine('ul. X 1, 83-200 Starogard', '83-200', 'Starogard'), 'ul. X 1, 83-200 Starogard Gdański', 'pełna nazwa miasta');
eq(buildAddressLine('Rynek', '', 'Starogard'), 'Rynek, Starogard Gdański', 'brak kodu nie blokuje adresu');
ok(normalizeStreet('aleja Jana Pawła II').startsWith('al.'), 'aleja → al.');
eq(splitStreet('ul. Długa 8, 83-200 Starogard').city, 'Starogard Gdański', 'splitStreet zwraca miasto kanoniczne');

/* 3. regiony */
eq(regionOf({ city: 'Starogard Gdański' }), 'Kociewie', 'Starogard ≠ Trójmiasto mimo „Gdański”');
eq(regionOf({ city: 'Gdańsk' }), 'Trójmiasto', 'Gdańsk = Trójmiasto');
ok(cityCentroid('tczew') != null, 'gazetteer ma Tczew');

/* 4. skan projektu — brak duplikatów, brak DEMO */
const scan = scanProject(ROOT);
ok(scan.files > 100, `skan obejmuje projekt (${scan.files} plików)`);
const lines = scan.locations.map((l) => l.addressLine);
eq(lines.length, new Set(lines).size, 'brak duplikatów adresów w wyniku skanu');
ok(scan.locations.every((l) => l.level !== 'invalid'), 'brak niepoprawnych adresów w wyniku');
ok(!scan.locations.some((l) => l.addressLine === 'ul. Długa 10, 80-827 Gdańsk'), 'adres z testów www34 poza skanem');
ok(!scan.locations.some((l) => /(^|[,\s])all$/i.test(l.addressLine)), 'brak pól typu „all”');
ok(scan.locations.some((l) => l.city === 'Tczew'), 'znaleziono Tczew');
ok(scan.stats.ignoredDemo > 0 || process.env.ROUTE_INCLUDE_DEMO === '1', 'DEMO odfiltrowane');

/* 5. optymalizacja: kolejność ≠ źródłowa i bliżej */
const base = chooseBase(scan.locations.filter((l) => l.lat != null), null, '');
ok(base.lat != null, 'baza wyznaczona');
const pool = scan.locations.filter((l) => l.lat != null);
const stops = optimizeStops(pool, base);
ok(stops.ordered.length === pool.length, 'optymalizacja nie gubi przystanków');
eq(stops.legs.length, stops.ordered.length, 'liczba odcinków = liczba przystanków');
ok(stops.openKm > 0 && stops.closedKm > stops.openKm, 'pętla dłuższa niż trasa otwarta');

/* 6. linki Google Maps */
const { gmapsPoint, buildMapsUrl } = await import('./lib.mjs');
eq(gmapsPoint({ lat: 53.123456, lng: 18.654321 }), '53.123456,18.654321', 'punkt GPS');
eq(gmapsPoint({ lat: null, lng: null, addressLine: 'Tczew' }), 'Tczew', 'fallback na adres');
const url = buildMapsUrl({ points: ['a', 'b', 'c'] });
ok(url.startsWith('https://www.google.com/maps/dir/?api=1'), 'format url');
ok(url.includes('travelmode=driving'), 'tryb jazdy');

/* 7. sekcje ≤ 9 waypointów i ciągłość */
const { splitRoute } = await import('./lib.mjs');
const pts = Array.from({ length: 26 }, (_, i) => `p${i}`);
const secs = splitRoute(pts, { closingPoint: 'BASE' });
ok(secs.every((s) => s.points.length - 2 <= 9), 'każda sekcja ≤ 9 waypointów');
ok(secs.every((s, i) => i === 0 || secs[i - 1].points.at(-1) === s.points[0]), 'sekcje są ciągłe');
eq(secs.at(-1).points.at(-1), 'BASE', 'ostatnia sekcja wraca do bazy');
eq(secs.reduce((n, s) => n + (s.stopTo - s.stopFrom + 1), 0), 24, 'suma nowych przystanków = 24 (bez bazy)');

/* 8. silnik www34 nadal działa (brak regresji) */
const fakeClientOf = (visit) => ({ lat: visit.lat, lng: visit.lng });
const km = sequenceKm([{ lat: 53.96, lng: 18.52 }, { lat: 53.97, lng: 18.53 }], fakeClientOf, { lat: 53.96, lng: 18.52 }, false);
ok(km > 0, 'sequenceKm liczy odcinek start → P1');

console.log(`\n${pass} PASS, ${fails.length} FAIL`);
if (fails.length) {
  console.log('BŁĘDY:');
  fails.forEach((f) => console.log(' •', f));
  process.exit(1);
}
