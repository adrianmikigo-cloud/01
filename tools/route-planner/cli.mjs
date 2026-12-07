#!/usr/bin/env node
/* ==========================================================================
   AUTOMATIC ROUTE PLANNER — CLI (Google Maps ready)
   --------------------------------------------------------------------------
   • skanuje cały projekt i zbiera adresy z JSON / JS / HTML (LD+JSON),
   • normalizuje polskie adresy, usuwa duplikaty i scala opisy tych samych miejsc,
   • oznacza adresy niepełne („do weryfikacji”) zamiast je po cichu pomijać,
   • liczy najkrótszą kolejność (NN + 2-opt z www34/js/route-plan.js),
   • porównuje warianty: pętla z powrotem do bazy vs. trasa otwarta vs. kolejność źródłowa,
   • generuje linki Google Maps (max 9 waypointów; dłuższe trasy dzieli na sekcje).

   Przykłady:
     node tools/route-planner/cli.mjs
     node tools/route-planner/cli.mjs --region Kociewie --speed 45
     node tools/route-planner/cli.mjs --start "53.9672,18.5258" --label "Baza: Starogard"
     node tools/route-planner/cli.mjs --project www23 --md out/raport.md --json out/raport.json
   ========================================================================== */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  buildMapsUrl, chooseBase, clusterLocations, estimatePlan, splitRoute,
  formatDuration, gmapsPoint, GMAPS_MAX_WAYPOINTS, optimizeStops, scanProject,
} from './lib.mjs';
import { driveMinutesFor } from '../../www34/js/route-plan.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PROJECT_ROOT = path.resolve(__dirname, '..', '..');

const DEFAULTS = {
  project: null, region: null, start: null, label: '', speed: 50, radius: 40,
  json: 'tools/route-planner/out/route.json',
  md: 'tools/route-planner/out/route.md',
  csv: 'tools/route-planner/out/route.csv',
  html: 'tools/route-planner/index.html',
  demo: false, quiet: false,
};

function parseArgs(argv) {
  const args = { ...DEFAULTS };
  for (let i = 0; i < argv.length; i += 1) {
    const a = argv[i];
    const next = () => argv[i + 1];
    if (a === '--project') { args.project = next(); i += 1; }
    else if (a === '--region') { args.region = next(); i += 1; }
    else if (a === '--start') { args.start = next(); i += 1; }
    else if (a === '--label') { args.label = next(); i += 1; }
    else if (a === '--speed') { args.speed = Number(next()) || 50; i += 1; }
    else if (a === '--radius') { args.radius = Number(next()) || 40; i += 1; }
    else if (a === '--json') { args.json = next(); i += 1; }
    else if (a === '--md') { args.md = next(); i += 1; }
    else if (a === '--csv') { args.csv = next(); i += 1; }
    else if (a === '--html') { args.html = next(); i += 1; }
    else if (a === '--no-files') { args.json = null; args.md = null; args.csv = null; args.html = null; }
    else if (a === '--demo') args.demo = true;
    else if (a === '--quiet') args.quiet = true;
  }
  return args;
}

function parseCoords(raw) {
  if (!raw) return null;
  const m = String(raw).match(/(-?\d{1,2}[.,]\d+)\s*[,; ]\s*(-?\d{1,3}[.,]\d+)/);
  if (!m) return null;
  const lat = Number(m[1].replace(',', '.'));
  const lng = Number(m[2].replace(',', '.'));
  return Number.isFinite(lat) && Number.isFinite(lng) ? { lat, lng } : null;
}

const plural = (n, one, few, many) => {
  const abs = Math.abs(n) % 100;
  const last = abs % 10;
  if (n === 1) return one;
  if (last >= 2 && last <= 4 && !(abs >= 12 && abs <= 14)) return few;
  return many;
};
const stopsLabel = (n) => `${n} ${plural(n, 'przystanek', 'przystanki', 'przystanków')}`;
const pointsLabel = (n) => `${n} ${plural(n, 'punkt', 'punkty', 'punktów')}`;
const LEVEL_LABEL = {
  exact: 'dokładna',
  place: 'plac/rynek (bez numeru)',
  street: 'ulica bez numeru',
  locality: 'tylko miejscowość',
  invalid: 'niepełny adres',
};
const sectionLabel = (sec) => {
  const range = sec.stopFrom === sec.stopTo
    ? `przystanek ${sec.stopFrom}`
    : `przystanki ${sec.stopFrom}–${sec.stopTo}`;
  return `${range}${sec.returnsToBase ? ' + powrót do bazy' : ''}`;
};

const levelLabel = (stop) => (stop.geocoded ? 'przybliżona' : (LEVEL_LABEL[stop.level] || stop.level));

const searchUrl = (loc) => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(gmapsPoint(loc))}`;

/** Kolejność „jak w danych” — punkt odniesienia dla porównania wariantów. */
function sourceOrderKm(cluster, base, speedKmh) {
  const ordered = cluster.filter((l) => l.lat != null);
  let prev = base.lat != null ? { lat: base.lat, lng: base.lng } : null;
  let km = 0;
  let minutes = 0;
  ordered.forEach((loc) => {
    if (prev) {
      const leg = Math.max(1, Math.round(
        (2 * 6371 * Math.asin(Math.sqrt(
          Math.sin(((loc.lat - prev.lat) * Math.PI) / 360) ** 2
          + Math.cos((prev.lat * Math.PI) / 180) * Math.cos((loc.lat * Math.PI) / 180)
          * Math.sin(((loc.lng - prev.lng) * Math.PI) / 360) ** 2,
        ))) * 1.26,
      ));
      km += leg;
      minutes += driveMinutesFor(leg, speedKmh);
    }
    prev = { lat: loc.lat, lng: loc.lng };
  });
  if (prev && base.lat != null) {
    const leg = Math.max(1, Math.round(
      (2 * 6371 * Math.asin(Math.sqrt(
        Math.sin(((base.lat - prev.lat) * Math.PI) / 360) ** 2
        + Math.cos((prev.lat * Math.PI) / 180) * Math.cos((base.lat * Math.PI) / 180)
        * Math.sin(((base.lng - prev.lng) * Math.PI) / 360) ** 2,
      ))) * 1.26,
    ));
    km += leg;
    minutes += driveMinutesFor(leg, speedKmh);
  }
  return { km, minutes };
}

const WORK = { maxDayMinutes: 8 * 60, serviceMin: 30 };

/**
 * Dzieli sekcję na dni pracy. Dzień = przejazdy + 30 min obsługi na przystanek,
 * każdy dzień startuje i wraca do bazy (tak wygląda realny dzień handlowca).
 */
function splitIntoDays(plan, base, { maxDayMinutes = WORK.maxDayMinutes, serviceMin = WORK.serviceMin, speedKmh = 50 } = {}) {
  const baseCoord = base.lat != null ? { lat: base.lat, lng: base.lng } : null;
  const returnKm = (loc) => (baseCoord && loc.lat != null ? Math.max(1, haversine(coordOf(gmapsPoint(loc)), baseCoord)) : 0);

  const days = [];
  let current = [];
  let drive = 0;
  const flush = () => {
    if (!current.length) return;
    const back = returnKm(current[current.length - 1].loc);
    const backMin = driveMinutesFor(back, speedKmh);
    days.push({
      stops: current,
      driveMin: drive + backMin,
      serviceMin: serviceMin * current.length,
      km: current.reduce((sum, s) => sum + (s.legKm || 0), 0) + back,
    });
  };

  plan.stops.ordered.forEach((loc, idx) => {
    const legKm = plan.stops.legs[idx] ?? 0;
    const legMin = driveMinutesFor(legKm, speedKmh);
    if (current.length && drive + legMin + serviceMin * (current.length + 1) > maxDayMinutes) {
      flush();
      current = [];
      drive = 0;
    }
    current.push({ loc, legKm, legMin });
    drive += legMin;
  });
  flush();

  const basePoint = base.lat != null ? `${base.lat.toFixed(6)},${base.lng.toFixed(6)}` : base.label;
  return days.map((day, idx) => {
    const points = [basePoint, ...day.stops.map((s) => gmapsPoint(s.loc)), basePoint];
    const parts = splitRoute(points);
    return {
      index: idx + 1,
      count: day.stops.length,
      driveMinutes: day.driveMin,
      totalMinutes: day.driveMin + day.serviceMin,
      km: day.km,
      url: parts.length === 1 ? buildMapsUrl({ points }) : null,
      sections: parts.map((part) => ({
        index: part.index,
        stops: Math.max(0, part.points.length - 2),
        url: buildMapsUrl({ points: part.points }),
      })),
    };
  });
}

function buildPlan(cluster, base, args, index) {
  const stops = optimizeStops(cluster, base);
  const closed = estimatePlan({ stops, base, speedKmh: args.speed, closed: true, serviceMin: WORK.serviceMin });
  const open = estimatePlan({ stops, base, speedKmh: args.speed, closed: false, serviceMin: WORK.serviceMin });
  const asListed = sourceOrderKm(cluster, base, args.speed);

  const orderedPoints = stops.ordered.map(gmapsPoint);
  const basePoint = base.lat != null ? `${base.lat.toFixed(6)},${base.lng.toFixed(6)}` : base.label;
  const closedPoints = [basePoint, ...orderedPoints, basePoint];
  const openPoints = [basePoint, ...orderedPoints];

  const sections = splitRoute(closedPoints, { closingPoint: basePoint }).map((part) => ({
    index: part.index,
    stops: Math.max(0, part.stopTo - part.stopFrom + 1),
    stopFrom: part.stopFrom,
    stopTo: part.stopTo,
    returnsToBase: part.isLast,
    url: buildMapsUrl({ points: part.points }),
    from: part.points[0],
    to: part.points[part.points.length - 1],
  }));

  const needsSplitting = closedPoints.length > GMAPS_MAX_WAYPOINTS + 2;
  const sectionCost = sections.length > 1
    ? sections.reduce((sum, sec) => sum + approxKmFor(secPoints(sec), base), 0)
    : closed.km;
  const plan = {
    index,
    stops,
    closed,
    open,
    asListed,
    mainUrl: needsSplitting ? null : buildMapsUrl({ points: closedPoints }),
    openUrl: needsSplitting ? null : buildMapsUrl({ points: openPoints }),
    sections,
    needsSplitting,
    sectionCost,
  };
  plan.days = splitIntoDays(plan, base, { speedKmh: args.speed });
  return plan;
}

/** Rozbija sekcję (URL) z powrotem na punkty — do policzenia kosztu wariantu. */
function secPoints(sec) {
  const params = new URL(sec.url).searchParams;
  const origin = params.get('origin');
  const destination = params.get('destination');
  const waypoints = (params.get('waypoints') || '').split('|').filter(Boolean);
  return [origin, ...waypoints, destination].filter(Boolean);
}

function coordOf(point) {
  const m = String(point).match(/^(-?\d+\.\d+),(-?\d+\.\d+)$/);
  return m ? { lat: Number(m[1]), lng: Number(m[2]) } : null;
}

function haversine(a, b) {
  const R = 6371;
  const dLat = ((b.lat - a.lat) * Math.PI) / 180;
  const dLng = ((b.lng - a.lng) * Math.PI) / 180;
  const h = Math.sin(dLat / 2) ** 2
    + Math.cos((a.lat * Math.PI) / 180) * Math.cos((b.lat * Math.PI) / 180) * Math.sin(dLng / 2) ** 2;
  return Math.round(2 * R * Math.asin(Math.sqrt(h)) * 1.26);
}

function approxKmFor(points, base) {
  const coords = points.map(coordOf).filter(Boolean);
  const legs = [];
  for (let i = 1; i < coords.length; i += 1) legs.push(Math.max(1, haversine(coords[i - 1], coords[i])));
  // każda sekcja startuje z bazy (bo Google Maps nie prowadzi dalej bez nowego zapytania)
  const baseC = base.lat != null ? { lat: base.lat, lng: base.lng } : null;
  const first = coords[0];
  const start = baseC && first ? Math.max(1, haversine(baseC, first)) : 0;
  const back = baseC && first ? Math.max(1, haversine(coords[coords.length - 1], baseC)) : 0;
  return legs.reduce((a, b) => a + b, 0) + start + back;
}

function toCsv(rows) {
  const esc = (v) => {
    const s = String(v ?? '');
    return /[;"\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  return `\uFEFF${rows.map((r) => r.map(esc).join(';')).join('\r\n')}`;
}

function num(n) {
  return Number(n).toLocaleString('pl-PL', { maximumFractionDigits: 1 });
}

async function main() {
  const args = parseArgs(process.argv.slice(2));
  if (args.demo) process.env.ROUTE_INCLUDE_DEMO = '1';

  const scan = scanProject(PROJECT_ROOT);
  let locations = scan.locations;
  if (args.project) locations = locations.filter((l) => String(l.project || '').startsWith(args.project));
  if (args.region) locations = locations.filter((l) => l.region === args.region);

  if (!locations.length) {
    console.error('Brak lokalizacji z adresami w wybranym zakresie. Użyj --demo, aby dołączyć dane demonstracyjne.');
    process.exit(2);
  }

  const base = chooseBase(locations, parseCoords(args.start), args.label);

  // Grupowanie logiczne: najpierw regiony, potem klastry geograficzne w regionie.
  const regions = [...new Set(locations.map((l) => l.region))];
  const groups = [];
  const noCoords = [];
  regions.forEach((region) => {
    const inRegion = locations.filter((l) => l.region === region);
    clusterLocations(inRegion, args.radius).forEach((cluster) => {
      const withCoords = cluster.filter((l) => l.lat != null);
      if (withCoords.length) groups.push({ region, cluster: withCoords, pending: cluster.filter((l) => l.lat == null) });
      else noCoords.push(...cluster);
    });
  });
  // regiony z największą liczbą punktów najpierw, potem po odległości od bazy
  groups.sort((a, b) => b.cluster.length - a.cluster.length);

  const plans = groups.map((g, idx) => ({ ...buildPlan(g.cluster, base, args, idx + 1), region: g.region, pending: g.pending }));

  const tot = plans.reduce((acc, p) => {
    acc.km += p.closed.km;
    acc.minutes += p.closed.driveMinutes;
    acc.stops += p.stops.ordered.length;
    acc.openKm += p.open.km;
    acc.listedKm += p.asListed.km;
    return acc;
  }, { km: 0, minutes: 0, stops: 0, openKm: 0, listedKm: 0 });

  const toVerify = locations.filter((l) => !l.verified || l.geocoded);
  const withGps = locations.filter((l) => l.lat != null).length;

  const report = {
    generatedAt: new Date().toISOString(),
    scan: { files: scan.files, addressRecords: scan.stats.withAddress, ignoredDemo: scan.stats.ignoredDemo },
    options: { project: args.project, region: args.region, speedKmh: args.speed, radiusKm: args.radius, includeDemo: args.demo, maxWaypoints: GMAPS_MAX_WAYPOINTS },
    base: { label: base.label, lat: base.lat, lng: base.lng, assumed: base.assumed, kind: base.kind, spreadKm: base.spreadKm ?? null },
    summary: {
      locations: locations.length, withGps, toVerify: toVerify.length,
      regions: [...new Set(plans.map((p) => p.region))],
      sections: plans.length, stops: tot.stops,
      totalKm: tot.km, totalDriveMinutes: tot.minutes,
      openKm: tot.openKm, sourceOrderKm: tot.listedKm,
      mapsLinks: plans.reduce((s, p) => s + (p.needsSplitting ? p.sections.length : 1), 0),
    },
    locations: locations.map((l) => ({
      name: l.name, address: l.addressLine, city: l.city, postal: l.postal,
      lat: l.lat, lng: l.lng, level: l.level, verified: l.verified, note: l.verification,
      geocoded: l.geocoded, geocodeNote: l.geocodeNote, region: l.region,
      project: l.project, sources: l.sources || [l.source], maps: searchUrl(l),
    })),
    plans: plans.map((p) => ({
      index: p.index, region: p.region,
      mainUrl: p.mainUrl, openUrl: p.openUrl,
      closed: p.closed, open: p.open, asListed: p.asListed,
      needsSplitting: p.needsSplitting,
      sectionCost: p.sectionCost,
      sections: p.sections,
      days: p.days,
      stops: p.stops.ordered.map((loc, idx) => ({
        n: idx + 1, name: loc.name, address: loc.addressLine, city: loc.city, postal: loc.postal,
        lat: loc.lat, lng: loc.lng, km: p.stops.legs[idx] ?? null,
        minutes: p.stops.legs[idx] != null ? driveMinutesFor(p.stops.legs[idx], args.speed) : null,
        level: loc.level, geocoded: Boolean(loc.geocoded), maps: searchUrl(loc),
        project: loc.project,
      })),
      pending: p.pending.map((l) => ({ address: l.addressLine, reason: l.verification || 'brak współrzędnych', sources: l.sources || [l.source] })),
    })),
  };

  /* ---------------------------- raport tekstowy ---------------------------- */
  const out = [];
  const line = (s = '') => out.push(s);
  line('═'.repeat(78));
  line('AUTOMATYCZNY PLANER TRASY — GOOGLE MAPS');
  line('═'.repeat(78));
  line(`Przeskanowano ${scan.files} plików · ${scan.stats.withAddress} rekordów adresowych → ${locations.length} unikalnych lokalizacji`);
  if (scan.stats.ignoredDemo) line(`Pominięto ${scan.stats.ignoredDemo} rekordów DEMO (dołącz je flagą --demo).`);
  line(`Z GPS z danych źródłowych: ${withGps} · wymaga weryfikacji: ${toVerify.length}`);
  line('');
  line(`BAZA / START: ${base.label}`);
  line(`  ${base.assumed ? 'wybrana automatycznie' : 'podana w --start'}`
    + (base.kind === 'cluster' ? ` — największe skupisko punktów (mediana dystansu do 3 sąsiadów: ${base.spreadKm} km)` : '')
    + (base.lat != null ? ` · GPS ${base.lat.toFixed(5)}, ${base.lng.toFixed(5)}` : ''));
  line('');
  line(`TRASA: ${tot.stops} przystanków w ${plans.length} sekcjach · ${num(tot.km)} km · czas jazdy ≈ ${formatDuration(tot.minutes)} (przy ${args.speed} km/h)`);
  line(`Warianty: pętla z powrotem do bazy ${num(tot.km)} km · trasa otwarta ${num(tot.openKm)} km · kolejność źródłowa ${num(tot.listedKm)} km`);
  line(`Oszczędność vs. kolejność źródłowa: ${num(Math.max(0, tot.listedKm - tot.km))} km`);
  line('');

  plans.forEach((plan) => {
    line('─'.repeat(78));
    line(`SEKCJA ${plan.index} · ${plan.region} — ${stopsLabel(plan.stops.ordered.length)}`);
    line(`  warianty: pętla ${num(plan.closed.km)} km / ${formatDuration(plan.closed.driveMinutes)}`
      + ` · otwarta ${num(plan.open.km)} km / ${formatDuration(plan.open.driveMinutes)}`
      + ` · źródłowa ${num(plan.asListed.km)} km`
      + (plan.needsSplitting ? ` · podzielona na sekcje ${num(plan.sectionCost)} km` : ''));
    plan.stops.ordered.forEach((loc, idx) => {
      const leg = plan.stops.legs[idx];
      const flags = [];
      if (loc.geocoded) flags.push('GPS przybliżony');
      if (!loc.verified) flags.push(loc.verification);
      line(`  ${String(idx + 1).padStart(2)}. ${loc.addressLine}${leg != null ? ` — ${leg} km` : ''}`
        + `${flags.length ? `  ⚠ ${flags.join(' · ')}` : ''}`);
    });
    if (plan.pending.length) {
      line('  BEZ GPS (pominięte w trasie):');
      plan.pending.forEach((l) => line(`    • ${l.addressLine || l.name} — ${l.verification || 'brak współrzędnych'}`));
    }
    line('');
    line(`  PLAN DNIA (limit czasu jazdy + ${30} min na przystanek):`);
    plan.days.forEach((day) => {
      line(`  ▸ dzień ${plan.index}.${day.index}: ${stopsLabel(day.count)} · ${num(day.km)} km · ≈ ${formatDuration(day.totalMinutes)} (jazda ${formatDuration(day.driveMinutes)} + obsługa)`)
      line(`    ${day.sections.length > 1 ? `linki: ${day.sections.length} sekcje` : 'link'} → ${day.sections.length > 1 ? day.sections.map((s) => s.url).join('\n      ') : day.url}`);
    });
    line('');
    if (plan.mainUrl) {
      line('  ▶ LINK GŁÓWNY (otwiera całą trasę w Google Maps):');
      line(`  ${plan.mainUrl}`);
    }
    if (plan.needsSplitting) {
      line(`  Trasa ma ${plan.stops.ordered.length + 2} punktów — Google Maps obsługuje ${GMAPS_MAX_WAYPOINTS} waypointów,`);
      line('  więc poniżej gotowe sekcje (każda kończy się tam, gdzie zaczyna się następna):');
      plan.sections.forEach((sec) => {
        line(`  ▸ sekcja ${plan.index}.${sec.index} — ${sectionLabel(sec)}: ${sec.url}`);
      });
    }
    line('');
  });

  if (toVerify.length) {
    line('─'.repeat(78));
    line('DO RĘCZNEJ WERYFIKACJI (adres niepełny / pozycja przybliżona):');
    toVerify.forEach((l) => {
      line(`  • ${l.addressLine || l.name}`);
      const reason = l.geocodeNote || l.verification || 'brak potwierdzonych współrzędnych';
      line(`    ${reason} · źródło: ${(l.sources || [l.source])[0]}${l.lat != null ? ' · na trasie' : ' · poza trasą'}`);
    });
    line('');
  }

  line('─'.repeat(78));
  line('LEGENDA:');
  line('  • kilometraż = dystans drogowy szacowany z GPS (×1,26 względem linii prostej);');
  line('  • czas jazdy = dystans / prędkość z --speed (domyślnie 50 km/h) — to nie jest czas z Google Maps;');
  line('  • Google Maps online doliczy korki i faktyczną sieć dróg po otwarciu linku;');
  line('  • kolejność jest policzona algorytmem NN + 2-opt, a nie przepisana z listy źródłowej.');

  const text = out.join('\n');
  if (!args.quiet) console.log(text);

  /* ---------------------------- zapis plików ---------------------------- */
  if (args.json) {
    fs.mkdirSync(path.dirname(path.resolve(PROJECT_ROOT, args.json)), { recursive: true });
    fs.writeFileSync(path.resolve(PROJECT_ROOT, args.json), JSON.stringify(report, null, 2));
    if (!args.quiet) console.log(`\n[zapisano] ${args.json}`);
  }
  if (args.csv) {
    const rows = [['Sekcja', 'Region', 'Lp', 'Adres', 'Miasto', 'Kod', 'GPS', 'Km odcinka', 'Poziom', 'Uwagi', 'Link Google Maps']];
    plans.forEach((plan) => plan.stops.ordered.forEach((loc, idx) => {
      rows.push([
        plan.index, plan.region, idx + 1, loc.addressLine, loc.city, loc.postal,
        loc.lat != null ? `${loc.lat.toFixed(5)},${loc.lng.toFixed(5)}` : '',
        plan.stops.legs[idx] ?? '', loc.level,
        loc.geocoded ? (loc.geocodeNote || 'GPS przybliżony') : (loc.verified ? 'OK' : loc.verification),
        searchUrl(loc),
      ]);
    }));
    fs.mkdirSync(path.dirname(path.resolve(PROJECT_ROOT, args.csv)), { recursive: true });
    fs.writeFileSync(path.resolve(PROJECT_ROOT, args.csv), toCsv(rows));
    if (!args.quiet) console.log(`[zapisano] ${args.csv}`);
  }
  if (args.html) {
    fs.mkdirSync(path.dirname(path.resolve(PROJECT_ROOT, args.html)), { recursive: true });
    fs.writeFileSync(path.resolve(PROJECT_ROOT, args.html), renderHtml(report));
    if (!args.quiet) console.log(`[zapisano] ${args.html}`);
  }
  if (args.md) {
    fs.mkdirSync(path.dirname(path.resolve(PROJECT_ROOT, args.md)), { recursive: true });
    fs.writeFileSync(path.resolve(PROJECT_ROOT, args.md), renderMarkdown(report));
    if (!args.quiet) console.log(`[zapisano] ${args.md}`);
  }
}

function renderMarkdown(report) {
  const s = report.summary;
  const L = [];
  const push = (...rows) => rows.forEach((r) => L.push(r));

  push('# Plan trasy — Google Maps', '');
  push(`> Wygenerowano automatycznie: **${report.generatedAt}**  `);
  push(`> Skan projektu: ${report.scan.files} plików → ${report.scan.addressRecords} rekordów adresowych → **${s.locations} unikalnych lokalizacji**`);
  if (report.scan.ignoredDemo) push(`> Pominięto ${report.scan.ignoredDemo} rekordów demonstracyjnych (fikcyjne dane).`);
  push('');

  /* ---------------- A. trasa ---------------- */
  push('## A. Trasa', '');
  push(`**Start / baza:** ${report.base.label}${report.base.lat != null ? ` (${report.base.lat.toFixed(5)}, ${report.base.lng.toFixed(5)})` : ''}  `);
  push(report.base.assumed
    ? '_W danych nie ma zdefiniowanego punktu startowego — baza została wybrana automatycznie jako środek największego skupiska przystanków (mediana dystansu do 3 najbliższych sąsiadów). Aby jej nie zgadywać, uruchom planer z `--start "lat,lng" --label "Baza"`._'
    : '_Punkt startowy podany ręcznie (parametr `--start`)._');
  push('');
  report.plans.forEach((plan) => {
    push(`### Sekcja ${plan.index} — ${plan.region}`, '');
    push(`**${stopsLabel(plan.stops.length)} · ${plan.closed.km} km · ${formatDuration(plan.closed.driveMinutes)} jazdy**`);
    push('');
    if (plan.mainUrl) {
      push(`▶ **[Otwórz całą trasę w Google Maps](${plan.mainUrl})**`, '');
    } else {
      push(`_Trasa ma ${pointsLabel(plan.stops.length + 2)}, a Google Maps przyjmuje maksymalnie ${GMAPS_MAX_WAYPOINTS} waypointów — użyj gotowych sekcji poniżej (są ciągłe: każda startuje tam, gdzie kończy się poprzednia)._`, '');
    }
    plan.stops.forEach((stop) => {
      push(`${String(stop.n).padStart(2, '0')}. **${stop.address}**`
        + `${stop.km != null ? ` — ${stop.km} km` : ''}`
        + `${stop.minutes != null ? ` · ${stop.minutes} min jazdy` : ''}`
        + `${stop.km == null ? ' _(poza wyliczoną trasą)_' : ''}`);
    });
    push('');
    if (plan.pending.length) {
      push('**Poza trasą (brak współrzędnych w danych):**', '');
      plan.pending.forEach((p) => push(`- ${p.address} — ${p.reason}`));
      push('');
    }
  });

  /* ---------------- B. podsumowanie ---------------- */
  push('## B. Podsumowanie', '');
  push('| Metryka | Wartość |', '| --- | --- |');
  push(`| Unikalne lokalizacje | ${s.locations} (${s.withGps} ze współrzędnymi) |`);
  push(`| Adresy do weryfikacji | ${s.toVerify} |`);
  push(`| Przystanki na trasie | ${s.stops} |`);
  push(`| Dystans — wariant pętla (powrót do bazy) | **${s.totalKm} km** |`);
  push(`| Dystans — wariant otwarty (bez powrotu) | ${s.openKm} km |`);
  push(`| Dystans — kolejność źródłowa (jak w danych) | ${s.sourceOrderKm} km |`);
  push(`| Szacowany czas jazdy | **${formatDuration(s.totalDriveMinutes)}** przy ${report.options.speedKmh} km/h |`);
  push(`| Sebkcje / linki Google Maps | ${s.sections} / ${s.mapsLinks} |`.replace('Sebkcje', 'Sekcje'));
  push('');
  push('**Czasy między przystankami** liczone są z dystansu drogowego (linia prosta × 1,26) i prędkości z parametru `--speed`; ');
  push('Google Maps po otwarciu linku użyje rzeczywistych dróg i ruchu — wartości mogą się różnić.');
  push('');

  report.plans.forEach((plan) => {
    push(`### Plan dni — sekcja ${plan.index} (${plan.region})`, '');
    push('| Dzień | Przystanki | Km | Jazda | Jazda + obsługa (30 min/przystanek) | Link |', '| --- | --- | --- | --- | --- | --- |');
    plan.days.forEach((day) => {
      const links = day.sections.length > 1
        ? day.sections.map((sec) => `[cz. ${sec.index}](${sec.url})`).join(' ')
        : `[otwórz](${day.url ?? day.sections[0].url})`;
      push(`| ${plan.index}.${day.index} | ${day.count} | ${day.km} | ${formatDuration(day.driveMinutes)} | ${formatDuration(day.totalMinutes)} | ${links} |`);
    });
    push('');
  });

  /* ---------------- C. tabela adresów ---------------- */
  push('## C. Tabela adresów', '');
  push('| Sekcja | # | Adres | Miasto | Kod | km | Czas z poprz. | Pozycja | Google Maps |', '| --- | --- | --- | --- | --- | --- | --- | --- | --- |');
  report.plans.forEach((plan) => {
    plan.stops.forEach((stop) => {
      const pos = stop.level === 'exact' && !stop.geocoded ? 'dokładna' : `⚠ ${levelLabel(stop)}`;
      push(`| ${plan.index} | ${stop.n} | ${stop.address} | ${stop.city} | ${stop.postal || '—'} | ${stop.km ?? '—'} |`
        + ` ${stop.minutes != null ? `${stop.minutes} min` : '—'} | ${pos} | [mapa](${stop.maps}) |`);
    });
  });
  push('');

  /* ---------------- D. nawigacja ---------------- */
  push('## D. Nawigacja', '');
  report.plans.forEach((plan) => {
    push(`**Sekcja ${plan.index} — ${plan.region}**`, '');
    if (plan.mainUrl) push(`- ▶ [Cała trasa (${pointsLabel(plan.stops.length + 2)})](${plan.mainUrl})`);
    if (plan.needsSplitting) {
      push(`- Trasa podzielona na ${plan.sections.length} sekcje (limit ${GMAPS_MAX_WAYPOINTS} waypointów):`);
      plan.sections.forEach((sec) => push(`  - [sekcja ${plan.index}.${sec.index} — ${sectionLabel(sec)}](${sec.url})`));
    }
    push('');
  });

  /* ---------------- weryfikacja ---------------- */
  push('## Adresy do ręcznej weryfikacji', '');
  push(`Poniższe ${s.toVerify} pozycji nie ma pełnego adresu (ulica + numer) albo współrzędne są przybliżone. Nie zostały pominięte — są na trasie lub w tabeli, ale wymagają potwierdzenia.`, '');
  push('| Adres | Problem | Źródło | Na trasie |', '| --- | --- | --- | --- |');
  report.locations.filter((l) => !l.verified || l.geocoded).forEach((l) => {
    const problem = l.geocodeNote || l.note || 'brak potwierdzonych współrzędnych';
    push(`| ${l.address || l.name} | ${problem} | ${(l.sources || [])[0] || '—'} | ${l.lat != null ? 'tak' : 'nie (brak GPS)'} |`);
  });
  push('');

  /* ---------------- czego nie da się offline ---------------- */
  push('## Czego nie da się zweryfikować bez internetu', '');
  push('Ten raport powstał w środowisku **bez dostępu do sieci**, więc:');
  push('');
  push('- **Geokodowanie** nowych adresów (Google Geocoding API) było niemożliwe — używamy wyłącznie współrzędnych znalezionych w plikach projektu;');
  push('- **Czasy i dystanse z Google Directions** nie zostały pobrane — km to szacunek (linia prosta × 1,26), a czas to km / prędkość;');
  push('- **Weryfikacja, czy punkt faktycznie istnieje** pod danym adresem wymaga otwarcia linku w przeglądarce;');
  push('- Linki `google.com/maps/dir/?api=1` **działają** w normalnej przeglądarce — tam Google doliczy realne drogi, korki i sprawdzi adresy;');
  push('- Adresy z numerami domów pochodzą z danych projektu — nie zostały wymyślone, ale nie były też potwierdzone geokoderem.');
  push('');

  /* ---------------- metoda ---------------- */
  push('## Metoda i decyzje', '');
  push('1. **Skan** — cały projekt (JSON, JS, HTML z JSON-LD). Filtrowane są: dane DEMO, listy miast, komentarze, katalogi `tests/` i własne raporty.');
  push('2. **Normalizacja** — ujednolicenie ulic (`ul.`, `al.`, `pl.`), kodów pocztowych i nazw miast (`Starogard` → `Starogard Gdański`).');
  push('3. **Scalanie** — ten sam obiekt bywa opisany na kilka sposobów (np. „Park Miejski” / „Plac Hallera / Park Miejski”); łączymy go w jeden punkt z listą aliasów.');
  push('4. **Ocena kompletności** — `exact` (ulica + numer), `place` (plac/rynek/park), `street` (bez numeru), `locality` (tylko miejscowość). Wszystko poniżej `exact` trafia na listę do weryfikacji.');
  push('5. **Baza startowa** — przy braku `--start` wybierany jest punkt centralny największego skupiska; informacja o tym jest w sekcji A.');
  push('6. **Kolejność** — najbliższy sąsiad + 2-opt (silnik `www34/js/route-plan.js`), więc kolejność **nie** jest przepisana z listy źródłowej.');
  push('7. **Porównanie wariantów** — patrz tabela niżej.');
  push('');
  push('| Wariant | Dystans | Uwagi |', '| --- | --- | --- |');
  push(`| Pętla: baza → przystanki → baza | ${s.totalKm} km | domyślny, jeden kierowca wraca do bazy |`);
  push(`| Trasa otwarta (bez powrotu) | ${s.openKm} km | gdy kierowca kończy w ostatnim punkcie |`);
  push(`| Kolejność źródłowa | ${s.sourceOrderKm} km | punkt odniesienia — pokazuje zysk z optymalizacji |`);
  push(`| Podział na sekcje (limit ${GMAPS_MAX_WAYPOINTS} waypointów) | patrz sekcje | konieczny, gdy trasa ma > 11 punktów; każda sekcja startuje z bazy |`);
  push('');
  push(`**Wybrano wariant pętli** — jest kompletny (wraca do bazy), a optymalizacja skraca trasę o **${Math.max(0, s.sourceOrderKm - s.totalKm)} km** względem kolejności źródłowej.`);
  push('');

  return L.join('\n');
}


/* ------------------------------ strona HTML ------------------------------ */
function esc(s) {
  return String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

function renderHtml(report) {
  const s = report.summary;
  const cards = report.plans.map((plan) => {
    const stops = plan.stops.map((stop) => `
        <tr>
          <td class="num">${stop.n}</td>
          <td><strong>${esc(stop.address)}</strong><span class="city">${esc(stop.city)}</span></td>
          <td class="num">${stop.km ?? '—'} km</td>
          <td class="num">${stop.minutes != null ? `${stop.minutes} min` : '—'}</td>
          <td><span class="tag ${stop.level === 'exact' && !stop.geocoded ? 'ok' : 'warn'}">${esc(levelLabel(stop))}</span></td>
          <td><a href="${esc(stop.maps)}" target="_blank" rel="noopener">mapa ↗</a></td>
        </tr>`).join('');

    const links = plan.mainUrl
      ? `<a class="btn primary" href="${esc(plan.mainUrl)}" target="_blank" rel="noopener">▶ Otwórz całą trasę</a>`
      : `<p class="note">Trasa ma ${pointsLabel(plan.stops.length + 2)} — Google Maps przyjmuje maks. ${GMAPS_MAX_WAYPOINTS} waypointów. Użyj sekcji poniżej; są ciągłe.</p>`;

    const sections = plan.sections.map((sec) => `
        <a class="btn" href="${esc(sec.url)}" target="_blank" rel="noopener">sekcja ${plan.index}.${sec.index} — ${esc(sectionLabel(sec))}</a>`).join('');

    const days = plan.days.map((day) => `
        <tr>
          <td>${plan.index}.${day.index}</td>
          <td class="num">${day.count}</td>
          <td class="num">${day.km} km</td>
          <td class="num">${formatDuration(day.driveMinutes)}</td>
          <td class="num">${formatDuration(day.totalMinutes)}</td>
          <td>${day.sections.map((sec) => `<a href="${esc(sec.url)}" target="_blank" rel="noopener">cz. ${sec.index}</a>`).join(' · ')}</td>
        </tr>`).join('');

    return `
      <section class="card">
        <header>
          <h2>Sekcja ${plan.index} — ${esc(plan.region)}</h2>
          <p class="meta">${stopsLabel(plan.stops.length)} · ${plan.closed.km} km · ${formatDuration(plan.closed.driveMinutes)} jazdy</p>
        </header>
        <div class="actions">${links}</div>
        <table>
          <thead><tr><th>#</th><th>Adres</th><th>Odcinek</th><th>Czas</th><th>Pozycja</th><th></th></tr></thead>
          <tbody>${stops}</tbody>
        </table>
        ${plan.sections.length > 1 ? `<h3>Linki sekcji</h3><div class="actions">${sections}</div>` : ''}
        <h3>Plan dni</h3>
        <table>
          <thead><tr><th>Dzień</th><th>Przystanki</th><th>Km</th><th>Jazda</th><th>Jazda + obsługa</th><th>Linki</th></tr></thead>
          <tbody>${days}</tbody>
        </table>
      </section>`;
  }).join('');

  const verify = report.locations.filter((l) => !l.verified || l.geocoded).map((l) => `
      <li><strong>${esc(l.address || l.name)}</strong><span>${esc(l.geocodeNote || l.note || 'brak potwierdzonych współrzędnych')}</span><em>${esc((l.sources || [])[0] || '—')}</em></li>`).join('');

  const stopsCsv = report.plans.flatMap((p) => p.stops.map((st) => ({
    sekcja: p.index, lp: st.n, adres: st.address, miasto: st.city, km: st.km, mapa: st.maps,
  })));

  return `<!DOCTYPE html>
<html lang="pl">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Plan trasy — Google Maps</title>
<meta name="description" content="Automatyczny planer trasy: ${s.stops} przystanków, ${s.totalKm} km, ${s.sections} sekcje.">
<style>
  :root{--bg:#0b0f14;--card:#121922;--line:#22303d;--txt:#e8eef4;--dim:#93a4b5;--acc:#4da3ff;--warn:#f0b429;--ok:#3ecf8e}
  @media (prefers-color-scheme:light){:root{--bg:#f6f8fa;--card:#fff;--line:#dde3ea;--txt:#0e1720;--dim:#5d6b7a}}
  *{box-sizing:border-box}
  body{margin:0;background:var(--bg);color:var(--txt);font:15px/1.55 ui-sans-serif,system-ui,-apple-system,"Segoe UI",Roboto,sans-serif}
  .wrap{max-width:1080px;margin:0 auto;padding:32px 20px 64px}
  h1{font-size:clamp(24px,4vw,38px);margin:0 0 8px;letter-spacing:-.02em}
  h2{font-size:19px;margin:0}
  h3{font-size:14px;text-transform:uppercase;letter-spacing:.08em;color:var(--dim);margin:24px 0 10px}
  .lede{color:var(--dim);margin:0 0 24px}
  .kpis{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:12px;margin:0 0 28px}
  .kpi{background:var(--card);border:1px solid var(--line);border-radius:12px;padding:14px}
  .kpi b{display:block;font-size:22px;letter-spacing:-.01em}
  .kpi span{color:var(--dim);font-size:12px}
  .card{background:var(--card);border:1px solid var(--line);border-radius:14px;padding:20px;margin:0 0 20px}
  .card header{border-bottom:1px solid var(--line);padding-bottom:12px;margin-bottom:14px}
  .meta{color:var(--dim);margin:6px 0 0;font-size:13px}
  .actions{display:flex;flex-wrap:wrap;gap:8px;margin:0 0 8px}
  .btn{display:inline-block;padding:9px 14px;border-radius:9px;border:1px solid var(--line);color:var(--txt);text-decoration:none;font-size:13px;font-weight:600}
  .btn:hover{border-color:var(--acc)}
  .btn.primary{background:var(--acc);border-color:var(--acc);color:#06121f}
  table{width:100%;border-collapse:collapse;font-size:13.5px}
  th,td{text-align:left;padding:8px 10px;border-bottom:1px solid var(--line);vertical-align:top}
  th{color:var(--dim);font-size:11px;text-transform:uppercase;letter-spacing:.07em;font-weight:600}
  td.num{white-space:nowrap;font-variant-numeric:tabular-nums}
  .city{display:block;color:var(--dim);font-size:12px}
  .tag{display:inline-block;padding:2px 8px;border-radius:999px;font-size:11px;font-weight:700;white-space:nowrap}
  .tag.ok{background:rgba(62,207,142,.14);color:var(--ok)}
  .tag.warn{background:rgba(240,180,41,.14);color:var(--warn)}
  .note{color:var(--dim);font-size:13px;margin:0}
  a{color:var(--acc)}
  ul.verify{list-style:none;padding:0;margin:0}
  ul.verify li{border-bottom:1px solid var(--line);padding:10px 0;display:grid;gap:2px}
  ul.verify span{color:var(--warn);font-size:13px}
  ul.verify em{color:var(--dim);font-size:12px;font-style:normal}
  details{margin-top:12px}
  summary{cursor:pointer;color:var(--dim)}
  footer{color:var(--dim);font-size:12px;border-top:1px solid var(--line);padding-top:16px;margin-top:8px}
  .honest{border-left:3px solid var(--warn);padding-left:14px}
  .honest li{margin:6px 0;color:var(--dim);font-size:13.5px}
  @media print{body{background:#fff;color:#000}.btn,.tag{display:none}.card{break-inside:avoid;border-color:#ccc}}
</style>
</head>
<body>
<div class="wrap">
  <h1>Plan trasy — Google Maps</h1>
  <p class="lede">Wygenerowano ${esc(report.generatedAt)} · skan ${report.scan.files} plików → ${report.scan.addressRecords} rekordów adresowych → ${s.locations} unikalnych lokalizacji${report.scan.ignoredDemo ? ` (pominięto ${report.scan.ignoredDemo} DEMO)` : ''}.</p>

  <div class="kpis">
    <div class="kpi"><b>${s.stops}</b><span>przystanków</span></div>
    <div class="kpi"><b>${s.totalKm} km</b><span>pętla z powrotem do bazy</span></div>
    <div class="kpi"><b>${formatDuration(s.totalDriveMinutes)}</b><span>jazdy przy ${report.options.speedKmh} km/h</span></div>
    <div class="kpi"><b>${s.sections}</b><span>sekcje · ${s.mapsLinks} linki Maps</span></div>
    <div class="kpi"><b>${s.toVerify}</b><span>adresy do weryfikacji</span></div>
  </div>

  <section class="card">
    <header>
      <h2>Start / baza</h2>
      <p class="meta">${esc(report.base.label)}${report.base.lat != null ? ` · ${report.base.lat.toFixed(5)}, ${report.base.lng.toFixed(5)}` : ''}</p>
    </header>
    <p class="note">${report.base.assumed
      ? 'W danych nie ma punktu startowego — baza wybrana automatycznie jako środek największego skupiska przystanków (mediana dystansu do 3 najbliższych sąsiadów).'
      : 'Punkt startowy podany ręcznie (parametr <code>--start</code>).'}</p>
    <h3>Warianty trasy</h3>
    <table>
      <thead><tr><th>Wariant</th><th>Dystans</th><th>Uwagi</th></tr></thead>
      <tbody>
        <tr><td><strong>Pętla</strong> (wybrana)</td><td class="num">${s.totalKm} km</td><td>powrót do bazy, optymalizacja NN + 2-opt</td></tr>
        <tr><td>Otwarta (bez powrotu)</td><td class="num">${s.openKm} km</td><td>gdy dzień kończy się w ostatnim punkcie</td></tr>
        <tr><td>Kolejność źródłowa</td><td class="num">${s.sourceOrderKm} km</td><td>zysk z optymalizacji: ${Math.max(0, s.sourceOrderKm - s.totalKm)} km</td></tr>
      </tbody>
    </table>
  </section>

  ${cards}

  <section class="card">
    <header><h2>Adresy do ręcznej weryfikacji</h2><p class="meta">${s.toVerify} pozycji — niepełny adres lub przybliżona pozycja. Nie zostały pominięte.</p></header>
    <ul class="verify">${verify}</ul>
  </section>

  <section class="card">
    <h2>Czego nie da się offline</h2>
    <ul class="honest">
      <li>Geokodowanie (Google Geocoding API) było niemożliwe — współrzędne pochodzą wyłącznie z plików projektu.</li>
      <li>Dystanse i czasy nie pochodzą z Google Directions — km to linia prosta × 1,26, czas = km / prędkość.</li>
      <li>Linki <code>google.com/maps/dir/?api=1</code> działają w przeglądarce — tam Google przelicza realne drogi i ruch.</li>
    </ul>
  </section>

  <details>
    <summary>Dane w formacie CSV (do arkusza)</summary>
    <pre style="overflow:auto;font-size:12px">${esc('sekcja;lp;adres;miasto;km;mapa\n' + stopsCsv.map((r) => [r.sekcja, r.lp, r.adres, r.miasto, r.km, r.mapa].join(';')).join('\n'))}</pre>
  </details>

  <footer>Wygenerowane przez <code>tools/route-planner/cli.mjs</code> · kolejność: NN + 2-opt (silnik www34/js/route-plan.js) · limit Google Maps: ${GMAPS_MAX_WAYPOINTS} waypointów.</footer>
</div>
</body>
</html>`;
}

main().catch((err) => {
  console.error('Błąd planera trasy:', err);
  process.exit(1);
});
